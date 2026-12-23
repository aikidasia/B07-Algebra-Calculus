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

  // src/missions.ts
  var PI_APPROX = 3.14;
  var MISSIONS = [
    {
      id: "aurora-1",
      index: 0,
      codeName: "AURORA-1",
      subtitle: "Community Weather Micro-Sat",
      // Stage 1: y = 600x + 12000 = 42000 => x = 50 kg
      stage1: {
        budgetCap: 42e3,
        ratePerKg: 600,
        fixedFee: 12e3,
        targetMass: 50,
        minX: 10,
        maxX: 90,
        startX: 20
      },
      // Stage 2: Chained from 50 kg => target altitude h(5) = 20 * 50 = 1000 ft, h0 = 0
      // 1000 = -16(25) + 5*v0 => 1400 = 5*v0 => v0 = 280 ft/s
      stage2: {
        checkTime: 5,
        padHeight: 0,
        targetHeight: 1e3,
        targetV0: 280,
        minV0: 120,
        maxV0: 380,
        stepV0: 5,
        startV0: 160
      },
      // Stage 3: Chained from v0 = 280 ft/s => V = 282.6 ft^3 (3.14 * 3^2 * 10 = 282.6)
      stage3: {
        targetVolume: 282.6,
        hintRadius: 3,
        hintHeight: 10,
        minR: 1,
        maxR: 6,
        startR: 2,
        minH: 2,
        maxH: 18,
        startH: 5,
        tolerancePct: 0.015
      },
      // Stage 4: Mean of [94, 98, 102, 96, 110] = 500 / 5 = 100 kPa
      stage4: {
        metric: "mean",
        unit: "kPa",
        readings: [94, 98, 102, 96, 110],
        targetValue: 100,
        minVal: 80,
        maxVal: 120,
        startVal: 85
      }
    },
    {
      id: "harbor-net",
      index: 1,
      codeName: "HARBOR-NET",
      subtitle: "Coastal Relay Micro-Sat",
      // Stage 1: y = 750x + 15000 = 60000 => x = 60 kg
      stage1: {
        budgetCap: 6e4,
        ratePerKg: 750,
        fixedFee: 15e3,
        targetMass: 60,
        minX: 10,
        maxX: 100,
        startX: 25
      },
      // Stage 2: Chained from 60 kg => target altitude h(4) = 16 * 60 + 20 = 980 ft, h0 = 20 ft
      // 980 = -16(16) + 4*v0 + 20 => 980 = -236 + 4*v0 => 1216 = 4*v0 => v0 = 304 -> let's use crisp multiple of 5!
      // Let checkTime = 4, h0 = 16, targetHeight = 1000 => 1000 = -256 + 4*v0 + 16 => 1240 = 4*v0 => v0 = 310 ft/s!
      stage2: {
        checkTime: 4,
        padHeight: 16,
        targetHeight: 1e3,
        targetV0: 310,
        minV0: 140,
        maxV0: 400,
        stepV0: 5,
        startV0: 180
      },
      // Stage 3: Chained from v0 = 310 ft/s => V = 401.92 ft^3 (3.14 * 4^2 * 8 = 401.92)
      stage3: {
        targetVolume: 401.92,
        hintRadius: 4,
        hintHeight: 8,
        minR: 1,
        maxR: 6,
        startR: 2,
        minH: 2,
        maxH: 18,
        startH: 4,
        tolerancePct: 0.015
      },
      // Stage 4: Median of [112, 88, 104, 96, 120] -> sorted [88, 96, 104, 112, 120] => Median = 104 kPa
      stage4: {
        metric: "median",
        unit: "kPa",
        readings: [112, 88, 104, 96, 120],
        targetValue: 104,
        minVal: 80,
        maxVal: 130,
        startVal: 88
      }
    },
    {
      id: "helios-7",
      index: 2,
      codeName: "HELIOS-7",
      subtitle: "Solar Science Capstone Sat",
      // Stage 1: y = 800x + 18000 = 78000 => x = 75 kg
      stage1: {
        budgetCap: 78e3,
        ratePerKg: 800,
        fixedFee: 18e3,
        targetMass: 75,
        minX: 20,
        maxX: 110,
        startX: 30
      },
      // Stage 2: checkTime = 6, h0 = 24, targetHeight = 1560
      // 1560 = -16(36) + 6*v0 + 24 => 1560 = -552 + 6*v0 => 2112 = 6*v0 => v0 = 352 -> let's use crisp multiple of 5!
      // checkTime = 5, h0 = 25, targetHeight = 1425 => 1425 = -400 + 5*v0 + 25 => 1800 = 5*v0 => v0 = 360 ft/s!
      stage2: {
        checkTime: 5,
        padHeight: 25,
        targetHeight: 1425,
        targetV0: 360,
        minV0: 180,
        maxV0: 440,
        stepV0: 5,
        startV0: 210
      },
      // Stage 3: V = 3.14 * 5^2 * 7 = 549.5 ft^3
      stage3: {
        targetVolume: 549.5,
        hintRadius: 5,
        hintHeight: 7,
        minR: 1,
        maxR: 6,
        startR: 2,
        minH: 2,
        maxH: 18,
        startH: 4,
        tolerancePct: 0.015
      },
      // Stage 4: Range of [74, 118, 92, 105, 86] => Max 118 - Min 74 = 44 kPa
      stage4: {
        metric: "range",
        unit: "kPa",
        readings: [74, 118, 92, 105, 86],
        targetValue: 44,
        minVal: 10,
        maxVal: 80,
        startVal: 20
      }
    }
  ];
  function computeLinearCost(m, x, b) {
    return m * x + b;
  }
  function computeQuadraticHeight(t, v0, h0) {
    return -16 * t * t + v0 * t + h0;
  }
  function computeCylinderVolume(r, h) {
    return Math.round(PI_APPROX * r * r * h * 100) / 100;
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
  var MissionAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        defaultSfxMinGapMs: 32,
        muteStorageKey: "orbital_formula_muted"
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_mission_control.mp3",
        click: "assets/audio/sfx_click.wav",
        tick: "assets/audio/sfx_tick.wav",
        drawer: "assets/audio/sfx_drawer.wav",
        lock: "assets/audio/sfx_lock.wav",
        error: "assets/audio/sfx_error.wav",
        victory: "assets/audio/sfx_victory.wav",
        liftoff: "assets/audio/sfx_liftoff.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.65, jitter: 0.04 });
    }
    playTick() {
      this.manager.playSfx("tick", { volume: 0.35, jitter: 0.05, minGapMs: 42 });
    }
    playDrawer() {
      this.manager.playSfx("drawer", { volume: 0.55 });
    }
    playLock() {
      this.manager.playSfx("lock", { volume: 0.8 });
    }
    playError() {
      this.manager.playSfx("error", { volume: 0.78 });
    }
    playVictory() {
      this.manager.playSfx("victory", { volume: 0.85 });
    }
    playLiftoff() {
      this.manager.playSfx("liftoff", { volume: 0.85 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/launchpad.ts
  var LaunchpadRenderer = class {
    canvas;
    ctx;
    width = 360;
    height = 480;
    dpr = 1;
    bgImg = null;
    gantryImg = null;
    rocketImg = null;
    satImg = null;
    time = 0;
    vaporAcc = 0;
    particles = [];
    stars = [];
    stageStatus = [
      "active",
      "locked",
      "locked",
      "locked"
    ];
    launchActive = false;
    launchTime = 0;
    // seconds since liftoff sequence started
    onLaunchComplete;
    launchCompleteFired = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for launchpad canvas");
      }
      this.ctx = ctx;
      for (let i = 0; i < 42; i++) {
        const seed = (i * 9301 + 49297) % 233280;
        const u = seed % 1e3 / 1e3;
        const v = seed * 7 % 520 / 1e3;
        this.stars.push({
          u,
          v,
          r: 0.8 + i % 3 * 0.55,
          phase: i * 1.37 % (Math.PI * 2),
          speed: 1.2 + i % 4 * 0.45
        });
      }
      this.loadImages();
      this.resize();
    }
    loadImages() {
      const load = (src, assign) => {
        const img = new Image();
        img.onload = () => assign(img);
        img.src = src;
      };
      load("assets/backgrounds/launchpad_bg.png", (img) => {
        this.bgImg = img;
      });
      load("assets/sprites/gantry_tower.png", (img) => {
        this.gantryImg = img;
      });
      load("assets/sprites/microsat_rocket.png", (img) => {
        this.rocketImg = img;
      });
      load("assets/sprites/orbital_satellite.png", (img) => {
        this.satImg = img;
      });
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.max(1, Math.round(rect.width * this.dpr));
      this.canvas.height = Math.max(1, Math.round(rect.height * this.dpr));
    }
    setStageStatus(status) {
      this.stageStatus = [...status];
    }
    startLaunch(onComplete) {
      this.launchActive = true;
      this.launchTime = 0;
      this.launchCompleteFired = false;
      this.onLaunchComplete = onComplete;
    }
    resetForMission() {
      this.launchActive = false;
      this.launchTime = 0;
      this.launchCompleteFired = false;
      this.particles = [];
    }
    getLaunchProgress() {
      if (!this.launchActive) return 0;
      return Math.min(1, this.launchTime / 4.8);
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      const padY = this.height * 0.84;
      const rocketX = this.width * 0.56;
      const rocketH = Math.min(this.height * 0.44, this.width * 0.68);
      const fuelLoaded = this.stageStatus[2] === "verified";
      this.vaporAcc += clampedDt * (fuelLoaded ? 14 : 4);
      if (!this.launchActive || this.launchTime < 1.2) {
        while (this.vaporAcc >= 1) {
          this.vaporAcc -= 1;
          this.particles.push({
            x: rocketX + (Math.random() - 0.5) * 14,
            y: padY - rocketH * (0.35 + Math.random() * 0.25),
            vx: 14 + Math.random() * 20,
            vy: -6 - Math.random() * 10,
            size: fuelLoaded ? 5 + Math.random() * 7 : 3 + Math.random() * 4,
            alpha: fuelLoaded ? 0.36 : 0.16,
            life: 0,
            maxLife: 1.1 + Math.random() * 0.7,
            kind: "vapor"
          });
        }
      }
      if (this.launchActive) {
        this.launchTime += clampedDt;
        const liftT = Math.max(0, this.launchTime - 0.9);
        const liftY = padY - Math.pow(liftT, 2.35) * (this.height * 0.26);
        if (this.launchTime >= 0.4 && liftY > -rocketH) {
          const intensity = this.launchTime < 0.9 ? 14 : 28;
          for (let i = 0; i < intensity * clampedDt * 2.5; i++) {
            this.particles.push({
              x: rocketX + (Math.random() - 0.5) * 16,
              y: Math.min(padY, liftY + 2),
              vx: (Math.random() - 0.5) * (this.launchTime < 1.2 ? 90 : 34),
              vy: 85 + Math.random() * 110,
              size: 6 + Math.random() * 10,
              alpha: 0.95,
              life: 0,
              maxLife: 0.32 + Math.random() * 0.24,
              kind: "flame"
            });
          }
          if (this.launchTime < 2.2) {
            for (let i = 0; i < 12 * clampedDt * 2; i++) {
              const side = Math.random() < 0.5 ? -1 : 1;
              this.particles.push({
                x: rocketX + side * (8 + Math.random() * 20),
                y: padY - 4 + Math.random() * 8,
                vx: side * (35 + Math.random() * 65),
                vy: -12 - Math.random() * 22,
                size: 10 + Math.random() * 16,
                alpha: 0.48,
                life: 0,
                maxLife: 1 + Math.random() * 0.8,
                kind: "smoke"
              });
            }
          }
        }
        if (this.launchTime >= 4.4 && !this.launchCompleteFired) {
          this.launchCompleteFired = true;
          this.onLaunchComplete?.();
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        if (p.kind === "smoke" || p.kind === "vapor") {
          p.size += clampedDt * 12;
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (this.launchActive && this.launchTime > 0.45 && this.launchTime < 2.7) {
        const mag = (1 - Math.abs(this.launchTime - 1.35) / 1.4) * 4.5;
        if (mag > 0) {
          ctx.translate(
            Math.sin(this.time * 73) * mag,
            Math.cos(this.time * 61) * mag
          );
        }
      }
      if (this.bgImg) {
        const imgAspect = this.bgImg.width / this.bgImg.height;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let ox = 0;
        let oy = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          oy = (h - drawH) * 0.72;
        } else {
          drawW = h * imgAspect;
          ox = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#070e1c");
        grad.addColorStop(0.75, "#11243f");
        grad.addColorStop(1, "#182b44");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      for (const st of this.stars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * st.speed + st.phase));
        ctx.fillStyle = `rgba(218, 240, 255, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.u * w, st.v * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const padY = h * 0.84;
      const rocketX = w * 0.56;
      const rocketH = Math.min(h * 0.44, w * 0.68);
      const rocketW = rocketH * 0.25;
      if (this.stageStatus[1] === "verified") {
        ctx.save();
        ctx.strokeStyle = this.stageStatus[3] === "verified" ? "rgba(34, 229, 138, 0.55)" : "rgba(56, 217, 245, 0.48)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -this.time * 24;
        ctx.beginPath();
        ctx.moveTo(rocketX, padY - rocketH * 0.85);
        ctx.quadraticCurveTo(rocketX + w * 0.08, h * 0.14, w * 0.88, h * 0.12);
        ctx.stroke();
        ctx.restore();
      }
      const gantryH = rocketH * 1.05;
      const gantryW = gantryH * 0.5;
      const gantryX = rocketX - rocketW * 0.55 - gantryW * 0.72;
      const gantryY = padY - gantryH + 4;
      if (this.gantryImg) {
        ctx.drawImage(this.gantryImg, gantryX, gantryY, gantryW, gantryH);
      }
      const allGreen = this.stageStatus[3] === "verified";
      const beaconPulse = 0.5 + 0.5 * Math.sin(this.time * (allGreen ? 8 : 3.2));
      ctx.fillStyle = allGreen ? `rgba(34, 229, 138, ${(0.35 + beaconPulse * 0.55).toFixed(2)})` : `rgba(247, 181, 56, ${(0.3 + beaconPulse * 0.5).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(gantryX + gantryW * 0.38, gantryY + 6, 7 + beaconPulse * 3, 0, Math.PI * 2);
      ctx.fill();
      let liftOffset = 0;
      let tilt = 0;
      if (this.launchActive && this.launchTime > 0.9) {
        const liftT = this.launchTime - 0.9;
        liftOffset = Math.pow(liftT, 2.35) * (h * 0.26);
        tilt = Math.min(0.16, liftT * 0.045);
      }
      if (this.launchActive && this.launchTime >= 0.4 && liftOffset < h * 0.8) {
        const glowR = 55 + Math.sin(this.time * 40) * 10;
        const g = ctx.createRadialGradient(rocketX, padY, 4, rocketX, padY, glowR);
        g.addColorStop(0, "rgba(255, 225, 130, 0.85)");
        g.addColorStop(0.45, "rgba(255, 130, 45, 0.35)");
        g.addColorStop(1, "rgba(255, 100, 20, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(rocketX, padY, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of this.particles) {
        const t = p.life / p.maxLife;
        const a = p.alpha * (1 - t);
        if (p.kind === "flame") {
          ctx.fillStyle = t < 0.35 ? `rgba(255, 248, 205, ${a.toFixed(2)})` : t < 0.7 ? `rgba(255, 155, 48, ${a.toFixed(2)})` : `rgba(220, 68, 36, ${a.toFixed(2)})`;
        } else if (p.kind === "smoke") {
          ctx.fillStyle = `rgba(195, 212, 232, ${a.toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(165, 232, 255, ${a.toFixed(2)})`;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      const rCenterY = padY - liftOffset - rocketH * 0.5;
      if (rCenterY + rocketH > -40 && this.rocketImg) {
        ctx.save();
        ctx.translate(rocketX + liftOffset * 0.08, rCenterY);
        ctx.rotate(tilt);
        ctx.drawImage(this.rocketImg, -rocketW * 0.5, -rocketH * 0.5, rocketW, rocketH);
        if (this.stageStatus[0] === "verified" && !this.launchActive) {
          const scan = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(this.time * 4));
          ctx.strokeStyle = `rgba(56, 217, 245, ${(scan * 0.75).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(-rocketW * 0.32, -rocketH * 0.34, rocketW * 0.64, rocketH * 0.12);
        }
        ctx.restore();
      }
      if (this.launchActive && this.launchTime > 2.4 && this.satImg) {
        const deployT = Math.min(1, (this.launchTime - 2.4) / 1.4);
        const ease = 1 - Math.pow(1 - deployT, 3);
        const satW = Math.min(w * 0.54, 190);
        const satH = satW * (this.satImg.height / this.satImg.width);
        const satX = w * 0.5;
        const satY = h * 0.28 + Math.sin(this.time * 2.4) * 5;
        ctx.save();
        ctx.strokeStyle = `rgba(34, 229, 138, ${(0.55 * ease).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        const ringR = 26 + this.time * 32 % 46;
        ctx.beginPath();
        ctx.arc(satX, satY, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = ease;
        ctx.drawImage(this.satImg, satX - satW * 0.5, satY - satH * 0.5, satW, satH);
        ctx.restore();
      }
      if (this.launchActive && this.launchTime < 1.8) {
        let label = "IGNITION";
        if (this.launchTime < 0.35) label = "T - 3";
        else if (this.launchTime < 0.65) label = "T - 2";
        else if (this.launchTime < 0.92) label = "T - 1";
        else label = "LIFTOFF!";
        ctx.save();
        ctx.font = '700 22px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(7, 13, 24, 0.72)";
        ctx.fillRect(w * 0.5 - 78, h * 0.18 - 22, 156, 32);
        ctx.strokeStyle = "#22e58a";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w * 0.5 - 78, h * 0.18 - 22, 156, 32);
        ctx.fillStyle = "#22e58a";
        ctx.fillText(label, w * 0.5, h * 0.18 + 2);
        ctx.restore();
      }
      ctx.restore();
    }
  };

  // src/charts.ts
  function prepCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 4 || rect.height <= 4) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    return { ctx, w: rect.width, h: rect.height };
  }
  function drawLinearChart(canvas, mission, currentX, verified) {
    const prep = prepCanvas(canvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const cfg = mission.stage1;
    const padL = 34;
    const padR = 12;
    const padT = 12;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxY = computeLinearCost(cfg.ratePerKg, cfg.maxX, cfg.fixedFee);
    const mapX = (x) => padL + (x - cfg.minX) / (cfg.maxX - cfg.minX) * plotW;
    const mapY = (y) => padT + plotH - y / maxY * plotH;
    ctx.strokeStyle = "rgba(94, 165, 224, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const gy = padT + plotH * i / 3;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(w - padR, gy);
      ctx.stroke();
    }
    const capY = mapY(cfg.budgetCap);
    ctx.save();
    ctx.strokeStyle = "#f7b538";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, capY);
    ctx.lineTo(w - padR, capY);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = verified ? "#22e58a" : "#38d9f5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mapX(cfg.minX), mapY(computeLinearCost(cfg.ratePerKg, cfg.minX, cfg.fixedFee)));
    ctx.lineTo(mapX(cfg.maxX), mapY(maxY));
    ctx.stroke();
    const curY = computeLinearCost(cfg.ratePerKg, currentX, cfg.fixedFee);
    const px = mapX(currentX);
    const py = mapY(curY);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, padT + plotH);
    ctx.lineTo(px, py);
    ctx.lineTo(padL, py);
    ctx.stroke();
    ctx.fillStyle = verified ? "#22e58a" : "#38d9f5";
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8ea7c7";
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText("BUDGET", padL + 4, Math.max(padT + 9, capY - 3));
    ctx.fillText(`${cfg.minX}kg`, padL, h - 4);
    ctx.textAlign = "right";
    ctx.fillText(`${cfg.maxX}kg`, w - padR, h - 4);
    ctx.textAlign = "left";
  }
  function drawQuadraticChart(canvas, mission, currentV0, verified) {
    const prep = prepCanvas(canvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const cfg = mission.stage2;
    const padL = 28;
    const padR = 12;
    const padT = 14;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxT = cfg.checkTime * 1.65;
    const maxH = cfg.targetHeight * 1.35;
    const mapX = (t) => padL + t / maxT * plotW;
    const mapY = (alt) => padT + plotH - Math.max(0, Math.min(1.1, alt / maxH)) * plotH;
    ctx.strokeStyle = "rgba(94, 165, 224, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(w - padR, padT + plotH);
    ctx.stroke();
    const gx = mapX(cfg.checkTime);
    const gy = mapY(cfg.targetHeight);
    ctx.strokeStyle = "#f7b538";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 8, gy);
    ctx.lineTo(gx + 8, gy);
    ctx.stroke();
    ctx.fillStyle = "rgba(247, 181, 56, 0.25)";
    ctx.fillRect(gx - 6, gy - 6, 12, 12);
    ctx.strokeStyle = verified ? "#22e58a" : "#38d9f5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 40; i++) {
      const t = maxT * i / 40;
      const alt = computeQuadraticHeight(t, currentV0, cfg.padHeight);
      if (alt < 0 && started) break;
      const px = mapX(t);
      const py = mapY(Math.max(0, alt));
      if (!started) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
    const curAlt = computeQuadraticHeight(cfg.checkTime, currentV0, cfg.padHeight);
    ctx.fillStyle = verified ? "#22e58a" : "#38d9f5";
    ctx.beginPath();
    ctx.arc(gx, mapY(Math.max(0, curAlt)), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8ea7c7";
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText(`t=${cfg.checkTime}s`, gx - 14, h - 4);
    ctx.fillStyle = "#f7b538";
    ctx.fillText(`TARGET`, padL + 4, padT + 9);
  }
  function drawCylinderChart(canvas, mission, r, hVal, verified) {
    const prep = prepCanvas(canvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const cfg = mission.stage3;
    const vol = computeCylinderVolume(r, hVal);
    const ratio = Math.min(1.4, vol / cfg.targetVolume);
    const cx = w * 0.34;
    const maxCylW = Math.min(w * 0.36, 96);
    const maxCylH = h - 22;
    const cylW = maxCylW * (0.35 + 0.65 * ((r - cfg.minR) / (cfg.maxR - cfg.minR)));
    const cylH = Math.max(18, maxCylH * (0.28 + 0.72 * ((hVal - cfg.minH) / (cfg.maxH - cfg.minH))));
    const rx = cylW * 0.5;
    const ry = Math.max(4, rx * 0.24);
    const bottomY = h - 10;
    const topY = bottomY - cylH;
    const fillColor = verified ? "rgba(34, 229, 138, 0.42)" : "rgba(56, 217, 245, 0.36)";
    const strokeColor = verified ? "#22e58a" : "#38d9f5";
    ctx.fillStyle = fillColor;
    ctx.fillRect(cx - rx, topY, cylW, cylH);
    ctx.beginPath();
    ctx.ellipse(cx, bottomY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - rx, topY);
    ctx.lineTo(cx - rx, bottomY);
    ctx.moveTo(cx + rx, topY);
    ctx.lineTo(cx + rx, bottomY);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, bottomY, rx, ry, 0, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = verified ? "rgba(34, 229, 138, 0.25)" : "rgba(56, 217, 245, 0.22)";
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const barX = w * 0.66;
    const barW = 22;
    const barTop = 24;
    const barH = Math.max(24, h - 32);
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    ctx.fillRect(barX, barTop, barW, barH);
    const fillFrac = Math.min(1, ratio / 1.25);
    const fH = barH * fillFrac;
    ctx.fillStyle = verified ? "#22e58a" : "#38d9f5";
    ctx.fillRect(barX, barTop + barH - fH, barW, fH);
    const targetY = barTop + barH * (1 - 1 / 1.25);
    ctx.strokeStyle = "#f7b538";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(barX - 5, targetY);
    ctx.lineTo(barX + barW + 5, targetY);
    ctx.stroke();
    ctx.fillStyle = "#f7b538";
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText("REQ", barX + barW + 8, targetY + 3);
  }
  function drawStatsChart(canvas, mission, playerVal, verified) {
    const prep = prepCanvas(canvas);
    if (!prep) return;
    const { ctx, w, h } = prep;
    const cfg = mission.stage4;
    const readings = cfg.readings;
    const padL = 16;
    const padR = 16;
    const padT = 16;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const minR = Math.min(...readings) - 12;
    const maxR = Math.max(...readings) + 12;
    const mapY = (v) => padT + plotH - Math.max(0, Math.min(1, (v - minR) / (maxR - minR))) * plotH;
    const slotW = plotW / readings.length;
    const barW = Math.min(28, slotW * 0.56);
    readings.forEach((val, idx) => {
      const bx = padL + idx * slotW + (slotW - barW) * 0.5;
      const by = mapY(val);
      const bh = padT + plotH - by;
      ctx.fillStyle = verified ? "rgba(34, 229, 138, 0.35)" : "rgba(56, 217, 245, 0.32)";
      ctx.fillRect(bx, by, barW, bh);
      ctx.strokeStyle = verified ? "#22e58a" : "#38d9f5";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, barW, bh);
      ctx.fillStyle = "#eaf3ff";
      ctx.font = '10px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(String(val), bx + barW * 0.5, by - 3);
      ctx.fillStyle = "#8ea7c7";
      ctx.fillText(`S${idx + 1}`, bx + barW * 0.5, h - 4);
    });
    ctx.textAlign = "left";
    if (cfg.metric !== "range") {
      const ly = mapY(playerVal);
      ctx.strokeStyle = "#f7b538";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padL, ly);
      ctx.lineTo(w - padR, ly);
      ctx.stroke();
    } else {
      const minVal = Math.min(...readings);
      const yMin = mapY(minVal);
      const ySpan = mapY(minVal + playerVal);
      ctx.strokeStyle = "#f7b538";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(padL - 6, yMin);
      ctx.lineTo(padL - 6, ySpan);
      ctx.stroke();
    }
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    missionsCleared: 0,
    currentMissionIndex: 0
  };
  var OrbitalFormulaGame = class {
    audio = new MissionAudio();
    launchpad;
    saveData = { ...DEFAULT_SAVE };
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    missionElapsed = 0;
    mobileFocusedStage = 0;
    errorResetTimer = null;
    prevGamepadConfirm = false;
    gamepadNudgeCooldown = 0;
    state = {
      screen: "title",
      missionIndex: 0,
      missionCode: MISSIONS[0].codeName,
      activeStage: 0,
      stageStatus: ["active", "locked", "locked", "locked"],
      score: 0,
      highScore: 0,
      lives: 3,
      attempts: 0,
      errors: 0,
      drawerOpen: false,
      launchProgress: 0,
      player: {
        x: MISSIONS[0].stage1.startX,
        v0: MISSIONS[0].stage2.startV0,
        r: MISSIONS[0].stage3.startR,
        h: MISSIONS[0].stage3.startH,
        stat: MISSIONS[0].stage4.startVal
      }
    };
    // DOM References
    els = {
      titleOverlay: document.getElementById("title-overlay"),
      startBtn: document.getElementById("start-btn"),
      titleBestLine: document.getElementById("title-best-line"),
      completeOverlay: document.getElementById("complete-overlay"),
      completeHeading: document.getElementById("complete-heading"),
      statScore: document.getElementById("stat-score"),
      statAcc: document.getElementById("stat-acc"),
      statBest: document.getElementById("stat-best"),
      nextMissionBtn: document.getElementById("next-mission-btn"),
      replayMissionBtn: document.getElementById("replay-mission-btn"),
      consoleDeck: document.getElementById("console-deck"),
      launchpadFrame: document.getElementById("launchpad-frame"),
      globalStatusDot: document.getElementById("global-status-dot"),
      missionHeaderName: document.getElementById("mission-header-name"),
      scorePill: document.getElementById("score-pill"),
      muteBtn: document.getElementById("mute-btn"),
      formulaToggleBtn: document.getElementById("formula-toggle-btn"),
      drawerCloseBtn: document.getElementById("drawer-close-btn"),
      formulaDrawer: document.getElementById("formula-drawer"),
      padStatusBadge: document.getElementById("pad-status-badge"),
      padMissionBadge: document.getElementById("pad-mission-badge"),
      padValMass: document.getElementById("pad-val-mass"),
      padValVel: document.getElementById("pad-val-vel"),
      padValVol: document.getElementById("pad-val-vol"),
      padValQa: document.getElementById("pad-val-qa"),
      telemetryLog: document.getElementById("telemetry-log"),
      logTag: document.getElementById("log-tag"),
      logMessage: document.getElementById("log-message"),
      panels: [0, 1, 2, 3].map((i) => document.getElementById(`panel-${i}`)),
      statuses: [0, 1, 2, 3].map((i) => document.getElementById(`status-${i}`)),
      briefs: [0, 1, 2, 3].map((i) => document.getElementById(`brief-${i}`)),
      outputs: [0, 1, 2, 3].map((i) => document.getElementById(`out-${i}`)),
      verifyBtns: [0, 1, 2, 3].map((i) => document.getElementById(`verify-${i}`)),
      vizCanvases: [0, 1, 2, 3].map((i) => document.getElementById(`viz-${i}`)),
      slider0x: document.getElementById("slider-0-x"),
      val0x: document.getElementById("val-0-x"),
      slider1v0: document.getElementById("slider-1-v0"),
      val1v0: document.getElementById("val-1-v0"),
      slider2r: document.getElementById("slider-2-r"),
      val2r: document.getElementById("val-2-r"),
      slider2h: document.getElementById("slider-2-h"),
      val2h: document.getElementById("val-2-h"),
      slider3s: document.getElementById("slider-3-s"),
      val3s: document.getElementById("val-3-s"),
      label3Stat: document.getElementById("label-3-stat"),
      pin3: document.getElementById("pin-3")
    };
    constructor() {
      const canvas = document.getElementById("launchpad-canvas");
      this.launchpad = new LaunchpadRenderer(canvas);
      this.bindEvents();
      this.exposeWindowHandle();
    }
    async boot() {
      await document.fonts.ready.catch(() => void 0);
      void this.audio.init();
      this.updateMuteButton();
      const loaded = await loadState("orbital_formula_save", DEFAULT_SAVE);
      this.saveData = {
        ...DEFAULT_SAVE,
        ...loaded,
        highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore : 0,
        missionsCleared: Number.isFinite(loaded?.missionsCleared) ? loaded.missionsCleared : 0,
        currentMissionIndex: Number.isFinite(loaded?.currentMissionIndex) ? Math.max(0, Math.min(MISSIONS.length - 1, loaded.currentMissionIndex)) : 0
      };
      this.state.highScore = this.saveData.highScore;
      this.updateTitleBest();
      registerAutoSave(() => ({ orbital_formula_save: this.saveData }), { intervalMs: 12e3 });
      this.loadMission(0);
      this.launchpad.resize();
      this.renderAllCharts();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    getMission() {
      return MISSIONS[this.state.missionIndex] ?? MISSIONS[0];
    }
    bindEvents() {
      this.els.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.startFromTitle();
      });
      this.els.titleOverlay.addEventListener("click", () => {
        if (this.state.screen === "title") {
          this.startFromTitle();
        }
      });
      this.els.nextMissionBtn.addEventListener("click", () => {
        this.audio.playClick();
        const nextIdx = (this.state.missionIndex + 1) % MISSIONS.length;
        this.els.completeOverlay.classList.remove("visible");
        this.loadMission(nextIdx);
        this.state.screen = "playing";
      });
      this.els.replayMissionBtn.addEventListener("click", () => {
        this.audio.playClick();
        this.els.completeOverlay.classList.remove("visible");
        this.loadMission(this.state.missionIndex);
        this.state.screen = "playing";
      });
      this.els.muteBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.els.formulaToggleBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.toggleDrawer();
      });
      this.els.drawerCloseBtn.addEventListener("click", () => {
        this.toggleDrawer(false);
      });
      document.querySelectorAll(".formula-card").forEach((card) => {
        card.addEventListener("click", () => {
          this.audio.playClick();
          document.querySelectorAll(".formula-card").forEach((c) => c.classList.remove("highlighted"));
          card.classList.add("highlighted");
        });
      });
      document.querySelectorAll(".mobile-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          const idx = Number(tab.dataset.tab);
          this.audio.playClick();
          this.focusMobileStage(idx);
        });
      });
      this.els.slider0x.addEventListener("input", () => {
        this.onSliderInput(0, "x", Number(this.els.slider0x.value));
      });
      this.els.slider1v0.addEventListener("input", () => {
        this.onSliderInput(1, "v0", Number(this.els.slider1v0.value));
      });
      this.els.slider2r.addEventListener("input", () => {
        this.onSliderInput(2, "r", Number(this.els.slider2r.value));
      });
      this.els.slider2h.addEventListener("input", () => {
        this.onSliderInput(2, "h", Number(this.els.slider2h.value));
      });
      this.els.slider3s.addEventListener("input", () => {
        this.onSliderInput(3, "stat", Number(this.els.slider3s.value));
      });
      document.querySelectorAll(".nudge-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const raw = btn.dataset.nudge;
          if (!raw) return;
          const [target, deltaStr] = raw.split(":");
          const delta = Number(deltaStr);
          if (target === "0-x" && this.state.stageStatus[0] === "active") {
            this.nudgeSlider(this.els.slider0x, delta, 0, "x");
          } else if (target === "1-v0" && this.state.stageStatus[1] === "active") {
            this.nudgeSlider(this.els.slider1v0, delta, 1, "v0");
          } else if (target === "2-r" && this.state.stageStatus[2] === "active") {
            this.nudgeSlider(this.els.slider2r, delta, 2, "r");
          } else if (target === "2-h" && this.state.stageStatus[2] === "active") {
            this.nudgeSlider(this.els.slider2h, delta, 2, "h");
          } else if (target === "3-s" && this.state.stageStatus[3] === "active") {
            this.nudgeSlider(this.els.slider3s, delta, 3, "stat");
          }
        });
      });
      this.els.verifyBtns.forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.verifyStage(idx);
        });
      });
      window.addEventListener("keydown", (e) => {
        if (this.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startFromTitle();
          return;
        }
        if (e.key === "f" || e.key === "F") {
          e.preventDefault();
          this.toggleDrawer();
        } else if (e.key === "Escape" && this.state.drawerOpen) {
          this.toggleDrawer(false);
        } else if (this.state.screen === "playing" && e.key === "Enter") {
          this.verifyStage(this.state.activeStage);
        }
      });
      window.addEventListener("resize", () => {
        this.launchpad.resize();
        this.renderAllCharts();
      });
    }
    startFromTitle() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      document.body.classList.remove("on-title");
      this.els.titleOverlay.classList.add("hidden");
      this.state.screen = "playing";
      this.launchpad.resize();
      this.renderAllCharts();
    }
    updateMuteButton() {
      this.els.muteBtn.textContent = this.audio.isMuted() ? "AUDIO OFF" : "AUDIO ON";
    }
    updateTitleBest() {
      this.els.titleBestLine.textContent = `MISSIONS CLEARED: ${this.saveData.missionsCleared}  |  HIGH SCORE: ${this.saveData.highScore}`;
    }
    nudgeSlider(input, delta, stage, key) {
      const min = Number(input.min);
      const max = Number(input.max);
      const next = Math.max(min, Math.min(max, Number(input.value) + delta));
      input.value = String(next);
      this.onSliderInput(stage, key, next);
    }
    setSliderValue(stage, key, value) {
      if (key === "x") this.els.slider0x.value = String(value);
      if (key === "v0") this.els.slider1v0.value = String(value);
      if (key === "r") this.els.slider2r.value = String(value);
      if (key === "h") this.els.slider2h.value = String(value);
      if (key === "stat") this.els.slider3s.value = String(value);
      this.onSliderInput(stage, key, value, true);
    }
    onSliderInput(stage, key, val, silent = false) {
      if (!silent) {
        this.audio.unlockAndStartBgm();
        this.audio.playTick();
      }
      this.state.player[key] = val;
      this.refreshPanelReadouts();
      this.renderStageChart(stage);
    }
    toggleDrawer(force) {
      const next = typeof force === "boolean" ? force : !this.state.drawerOpen;
      this.state.drawerOpen = next;
      this.els.formulaDrawer.classList.toggle("open", next);
      this.els.formulaToggleBtn.classList.toggle("open", next);
      this.audio.playDrawer();
      document.querySelectorAll(".formula-card").forEach((card) => {
        card.classList.toggle("highlighted", Number(card.dataset.formulaStage) === this.state.activeStage);
      });
    }
    focusMobileStage(stage) {
      this.mobileFocusedStage = stage;
      this.els.panels.forEach((p, i) => {
        p.classList.toggle("mobile-focused", i === stage);
      });
      document.querySelectorAll(".mobile-tab").forEach((tab, i) => {
        tab.classList.toggle("active", i === stage);
      });
      requestAnimationFrame(() => this.renderStageChart(stage));
    }
    setLog(tag, message, tone = "sys") {
      this.els.logTag.textContent = tag;
      this.els.logMessage.textContent = message;
      this.els.telemetryLog.classList.remove("ok", "error");
      if (tone === "ok") this.els.telemetryLog.classList.add("ok");
      if (tone === "error") this.els.telemetryLog.classList.add("error");
    }
    loadMission(index) {
      const m = MISSIONS[index % MISSIONS.length];
      this.state.missionIndex = m.index;
      this.state.missionCode = m.codeName;
      this.state.activeStage = 0;
      this.state.stageStatus = ["active", "locked", "locked", "locked"];
      this.state.score = 0;
      this.state.attempts = 0;
      this.state.errors = 0;
      this.state.launchProgress = 0;
      this.missionElapsed = 0;
      this.state.player = {
        x: m.stage1.startX,
        v0: m.stage2.startV0,
        r: m.stage3.startR,
        h: m.stage3.startH,
        stat: m.stage4.startVal
      };
      this.els.slider0x.min = String(m.stage1.minX);
      this.els.slider0x.max = String(m.stage1.maxX);
      this.els.slider0x.value = String(m.stage1.startX);
      this.els.slider1v0.min = String(m.stage2.minV0);
      this.els.slider1v0.max = String(m.stage2.maxV0);
      this.els.slider1v0.step = String(m.stage2.stepV0);
      this.els.slider1v0.value = String(m.stage2.startV0);
      this.els.slider2r.min = String(m.stage3.minR);
      this.els.slider2r.max = String(m.stage3.maxR);
      this.els.slider2r.value = String(m.stage3.startR);
      this.els.slider2h.min = String(m.stage3.minH);
      this.els.slider2h.max = String(m.stage3.maxH);
      this.els.slider2h.value = String(m.stage3.startH);
      this.els.slider3s.min = String(m.stage4.minVal);
      this.els.slider3s.max = String(m.stage4.maxVal);
      this.els.slider3s.value = String(m.stage4.startVal);
      const metricCap = m.stage4.metric.toUpperCase();
      this.els.label3Stat.textContent = `Target ${metricCap} (${m.stage4.unit})`;
      this.els.pin3.textContent = m.stage4.metric === "mean" ? "Mean = \u03A3x / n" : m.stage4.metric === "median" ? "Median = Middle (Sorted)" : "Range = Max - Min";
      this.els.consoleDeck.classList.remove("all-green");
      this.els.launchpadFrame.classList.remove("ready-green");
      this.els.globalStatusDot.classList.remove("green");
      this.els.padStatusBadge.classList.remove("green");
      this.els.padStatusBadge.textContent = "PAD-04 // PRE-FLIGHT";
      this.els.padMissionBadge.textContent = `M${m.index + 1} / ${MISSIONS.length}`;
      this.els.missionHeaderName.textContent = `MISSION 0${m.index + 1}: ${m.codeName}`;
      this.launchpad.resetForMission();
      this.launchpad.setStageStatus(this.state.stageStatus);
      this.refreshPanelBriefs();
      this.refreshStageLocks();
      this.refreshPanelReadouts();
      this.focusMobileStage(0);
      this.setLog("SYS", `Mission ${m.codeName} ready. Solve Stage 1 using y = mx + b.`, "sys");
      this.renderAllCharts();
    }
    refreshPanelBriefs() {
      const m = this.getMission();
      const s1Done = this.state.stageStatus[0] === "verified";
      const s2Done = this.state.stageStatus[1] === "verified";
      const s3Done = this.state.stageStatus[2] === "verified";
      this.els.briefs[0].innerHTML = `Budget <strong>$${m.stage1.budgetCap.toLocaleString()}</strong> | Pad fee b = <strong>$${m.stage1.fixedFee.toLocaleString()}</strong> | Rate m = <strong>$${m.stage1.ratePerKg}/kg</strong>. Solve for mass <strong>x</strong>.`;
      this.els.briefs[1].innerHTML = s1Done ? `<span class="chain-tag">FROM S1: ${m.stage1.targetMass}kg</span>Reach <strong>h(${m.stage2.checkTime}) = ${m.stage2.targetHeight} ft</strong> from pad <strong>h\u2080 = ${m.stage2.padHeight} ft</strong>. Solve for <strong>v\u2080</strong>.` : `Awaiting verified payload mass from Stage 1 to compute required burn velocity <strong>v\u2080</strong>.`;
      this.els.briefs[2].innerHTML = s2Done ? `<span class="chain-tag">FROM S2: ${m.stage2.targetV0} ft/s</span>Target cylinder volume <strong>V = ${m.stage3.targetVolume} ft\xB3</strong>. Adjust <strong>r</strong> and <strong>h</strong>.` : `Awaiting verified launch velocity from Stage 2 to size cylindrical fuel tank volume <strong>V</strong>.`;
      this.els.briefs[3].innerHTML = s3Done ? `<span class="chain-tag">FROM S3: ${m.stage3.targetVolume} ft\xB3</span>Readings (${m.stage4.unit}): <strong>[${m.stage4.readings.join(", ")}]</strong>. Verify the <strong>${m.stage4.metric.toUpperCase()}</strong>.` : `Awaiting fuel load from Stage 3 to run statistical sensor QA before liftoff.`;
    }
    refreshStageLocks() {
      const statuses = this.state.stageStatus;
      statuses.forEach((st, idx) => {
        const panel = this.els.panels[idx];
        panel.classList.remove("locked", "active", "verified");
        panel.classList.add(st);
        const chip = this.els.statuses[idx];
        chip.textContent = st === "verified" ? "VERIFIED" : st === "active" ? "ACTIVE" : "LOCKED";
        const btn = this.els.verifyBtns[idx];
        btn.disabled = st !== "active";
        if (st === "verified") {
          btn.textContent = "LOCKED \u2713";
        } else {
          btn.textContent = idx === 3 ? "CLEAR FOR LIFTOFF" : `VERIFY STAGE ${idx + 1}`;
        }
      });
      const setInputsEnabled = (stageIdx, enabled) => {
        const panel = this.els.panels[stageIdx];
        panel.querySelectorAll('input[type="range"]').forEach((el) => {
          el.disabled = !enabled;
        });
        panel.querySelectorAll(".nudge-btn").forEach((el) => {
          el.disabled = !enabled;
        });
      };
      [0, 1, 2, 3].forEach((id) => {
        setInputsEnabled(id, statuses[id] === "active");
      });
      document.querySelectorAll(".stage-led").forEach((led) => {
        const i = Number(led.dataset.stage);
        led.classList.remove("active", "verified");
        if (statuses[i] === "active") led.classList.add("active");
        if (statuses[i] === "verified") led.classList.add("verified");
      });
      document.querySelectorAll(".mobile-tab").forEach((tab) => {
        const i = Number(tab.dataset.tab);
        tab.classList.toggle("verified", statuses[i] === "verified");
      });
      this.els.scorePill.textContent = `PTS ${this.state.score}`;
    }
    refreshPanelReadouts() {
      const m = this.getMission();
      const p = this.state.player;
      const cost = computeLinearCost(m.stage1.ratePerKg, p.x, m.stage1.fixedFee);
      this.els.val0x.textContent = `${p.x} kg`;
      this.els.outputs[0].innerHTML = `Cost y: <b>$${cost.toLocaleString()}</b>`;
      const alt = computeQuadraticHeight(m.stage2.checkTime, p.v0, m.stage2.padHeight);
      this.els.val1v0.textContent = `${p.v0} ft/s`;
      this.els.outputs[1].innerHTML = this.state.stageStatus[1] === "locked" ? `Height h(t): <b>-- ft</b>` : `h(${m.stage2.checkTime}): <b>${alt} ft</b>`;
      const vol = computeCylinderVolume(p.r, p.h);
      this.els.val2r.textContent = `${p.r} ft`;
      this.els.val2h.textContent = `${p.h} ft`;
      this.els.outputs[2].innerHTML = this.state.stageStatus[2] === "locked" ? `Tank Vol V: <b>-- ft\xB3</b>` : `Tank Vol V: <b>${vol.toFixed(2)} ft\xB3</b>`;
      this.els.val3s.textContent = `${p.stat} ${m.stage4.unit}`;
      this.els.outputs[3].innerHTML = this.state.stageStatus[3] === "locked" ? `QA Status: <b>PENDING</b>` : this.state.stageStatus[3] === "verified" ? `QA Status: <b>CLEARED</b>` : `Dialed ${m.stage4.metric.toUpperCase()}: <b>${p.stat}</b>`;
      this.els.padValMass.textContent = this.state.stageStatus[0] === "verified" ? `${m.stage1.targetMass} kg` : "-- kg";
      this.els.padValVel.textContent = this.state.stageStatus[1] === "verified" ? `${m.stage2.targetV0} ft/s` : "-- ft/s";
      this.els.padValVol.textContent = this.state.stageStatus[2] === "verified" ? `${m.stage3.targetVolume} ft\xB3` : "-- ft\xB3";
      this.els.padValQa.textContent = this.state.stageStatus[3] === "verified" ? "GO!" : "WAIT";
    }
    verifyStage(stage) {
      if (this.state.screen !== "playing") return false;
      if (this.state.stageStatus[stage] !== "active") return false;
      const m = this.getMission();
      const p = this.state.player;
      this.state.attempts += 1;
      let ok = false;
      let errorHint = "";
      if (stage === 0) {
        ok = Math.abs(p.x - m.stage1.targetMass) < 0.01;
        if (!ok) {
          const curCost = computeLinearCost(m.stage1.ratePerKg, p.x, m.stage1.fixedFee);
          errorHint = `Cost $${curCost.toLocaleString()} \u2260 $${m.stage1.budgetCap.toLocaleString()}. Formula reset \u2014 try x = (y - b) / m.`;
        }
      } else if (stage === 1) {
        ok = Math.abs(p.v0 - m.stage2.targetV0) < 0.01;
        if (!ok) {
          const curH = computeQuadraticHeight(m.stage2.checkTime, p.v0, m.stage2.padHeight);
          errorHint = `h(${m.stage2.checkTime}) = ${curH} ft \u2260 ${m.stage2.targetHeight} ft. Formula reset \u2014 check v\u2080 = (h(t) + 16t\xB2 - h\u2080) / t.`;
        }
      } else if (stage === 2) {
        const vol = computeCylinderVolume(p.r, p.h);
        const diffPct = Math.abs(vol - m.stage3.targetVolume) / m.stage3.targetVolume;
        ok = diffPct <= m.stage3.tolerancePct;
        if (!ok) {
          errorHint = `Volume ${vol.toFixed(2)} ft\xB3 \u2260 ${m.stage3.targetVolume} ft\xB3. Formula reset \u2014 match V = 3.14 \xD7 r\xB2 \xD7 h.`;
        }
      } else if (stage === 3) {
        ok = Math.abs(p.stat - m.stage4.targetValue) < 0.01;
        if (!ok) {
          errorHint = `Sensor ${m.stage4.metric.toUpperCase()} mismatch (${p.stat} ${m.stage4.unit}). Formula reset \u2014 re-check readings [${m.stage4.readings.join(", ")}].`;
        }
      }
      if (ok) {
        this.state.stageStatus[stage] = "verified";
        this.state.score += 250;
        if (this.state.errors === 0) this.state.score += 50;
        if (stage < 3) {
          const nextStage = stage + 1;
          this.state.activeStage = nextStage;
          this.state.stageStatus[nextStage] = "active";
          this.audio.playLock();
          this.setLog("LOCK", `Stage ${stage + 1} verified! Chained parameters transferred to Stage ${nextStage + 1}.`, "ok");
          this.focusMobileStage(nextStage);
        } else {
          this.triggerLaunchSequence();
        }
        this.launchpad.setStageStatus(this.state.stageStatus);
        this.refreshPanelBriefs();
        this.refreshStageLocks();
        this.refreshPanelReadouts();
        this.renderAllCharts();
        return true;
      }
      this.state.errors += 1;
      this.audio.playError();
      this.setLog("ERR", errorHint, "error");
      const panel = this.els.panels[stage];
      panel.classList.remove("error-shake");
      void panel.offsetWidth;
      panel.classList.add("error-shake");
      if (this.errorResetTimer !== null) {
        window.clearTimeout(this.errorResetTimer);
      }
      this.errorResetTimer = window.setTimeout(() => {
        panel.classList.remove("error-shake");
        this.resetStageSliders(stage);
        this.errorResetTimer = null;
      }, 520);
      return false;
    }
    resetStageSliders(stage) {
      const m = this.getMission();
      if (stage === 0) {
        this.setSliderValue(0, "x", m.stage1.startX);
      } else if (stage === 1) {
        this.setSliderValue(1, "v0", m.stage2.startV0);
      } else if (stage === 2) {
        this.setSliderValue(2, "r", m.stage3.startR);
        this.setSliderValue(2, "h", m.stage3.startH);
      } else if (stage === 3) {
        this.setSliderValue(3, "stat", m.stage4.startVal);
      }
    }
    triggerLaunchSequence() {
      this.state.screen = "launching";
      this.toggleDrawer(false);
      this.els.consoleDeck.classList.add("all-green");
      this.els.launchpadFrame.classList.add("ready-green");
      this.els.globalStatusDot.classList.add("green");
      this.els.padStatusBadge.classList.add("green");
      this.els.padStatusBadge.textContent = "PAD-04 // ALL GREEN \u2014 LIFTOFF!";
      this.audio.playVictory();
      window.setTimeout(() => this.audio.playLiftoff(), 380);
      this.setLog("GO!", "ALL TELEMETRY GREEN! Main engine ignition \u2014 launching micro-satellite into orbit!", "ok");
      const accuracy = Math.max(
        25,
        Math.round(4 / Math.max(4, this.state.attempts) * 100)
      );
      this.state.score += Math.round(accuracy * 2);
      this.saveData.missionsCleared += 1;
      if (this.state.score > this.saveData.highScore) {
        this.saveData.highScore = this.state.score;
      }
      this.state.highScore = this.saveData.highScore;
      void saveState("orbital_formula_save", this.saveData);
      this.updateTitleBest();
      this.launchpad.startLaunch(() => {
        this.state.screen = "gameover";
        this.els.completeHeading.textContent = `${this.getMission().codeName} IN ORBIT!`;
        this.els.statScore.textContent = String(this.state.score);
        this.els.statAcc.textContent = `${accuracy}%`;
        this.els.statBest.textContent = String(this.state.highScore);
        this.els.completeOverlay.classList.add("visible");
      });
    }
    renderStageChart(stage) {
      const m = this.getMission();
      const p = this.state.player;
      const verified = this.state.stageStatus[stage] === "verified";
      if (stage === 0) drawLinearChart(this.els.vizCanvases[0], m, p.x, verified);
      if (stage === 1) drawQuadraticChart(this.els.vizCanvases[1], m, p.v0, verified);
      if (stage === 2) drawCylinderChart(this.els.vizCanvases[2], m, p.r, p.h, verified);
      if (stage === 3) drawStatsChart(this.els.vizCanvases[3], m, p.stat, verified);
    }
    renderAllCharts() {
      [0, 1, 2, 3].forEach((s) => this.renderStageChart(s));
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const confirm = Boolean(pad.buttons[0]?.pressed);
      if (confirm && !this.prevGamepadConfirm) {
        if (this.state.screen === "title") {
          this.startFromTitle();
        } else if (this.state.screen === "playing") {
          this.verifyStage(this.state.activeStage);
        }
      }
      this.prevGamepadConfirm = confirm;
      if (this.state.screen !== "playing") return;
      this.gamepadNudgeCooldown = Math.max(0, this.gamepadNudgeCooldown - dt);
      if (this.gamepadNudgeCooldown > 0) return;
      const axisX = pad.axes[0] ?? 0;
      const left = axisX < -0.45 || Boolean(pad.buttons[14]?.pressed);
      const right = axisX > 0.45 || Boolean(pad.buttons[15]?.pressed);
      if (!left && !right) return;
      const dir = right ? 1 : -1;
      const st = this.state.activeStage;
      if (st === 0) this.nudgeSlider(this.els.slider0x, dir, 0, "x");
      else if (st === 1) this.nudgeSlider(this.els.slider1v0, dir * 5, 1, "v0");
      else if (st === 2) this.nudgeSlider(this.els.slider2h, dir, 2, "h");
      else if (st === 3) this.nudgeSlider(this.els.slider3s, dir, 3, "stat");
      this.gamepadNudgeCooldown = 0.14;
    }
    step(dt) {
      if (this.paused) return;
      if (this.state.screen === "playing") {
        this.missionElapsed += dt;
      }
      this.pollGamepad(dt);
      this.launchpad.step(dt);
      this.state.launchProgress = this.launchpad.getLaunchProgress();
      this.launchpad.render();
    }
    loop = (timestamp) => {
      const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastTimestamp) / 1e3));
      this.lastTimestamp = timestamp;
      this.step(dt);
      this.rafId = requestAnimationFrame(this.loop);
    };
    exposeWindowHandle() {
      const handle = {
        state: this.state,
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
        },
        toggleDrawer: (force) => this.toggleDrawer(force),
        verifyStage: (stage) => this.verifyStage(stage),
        setSliderValue: (stage, key, value) => this.setSliderValue(stage, key, value)
      };
      window.game = handle;
    }
  };
  var game = new OrbitalFormulaGame();
  void game.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvbWlzc2lvbnMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2xhdW5jaHBhZC50cyIsICIuLi9zcmMvY2hhcnRzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IE1pc3Npb25Db25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBJX0FQUFJPWCA9IDMuMTQ7XG5cbi8qKlxuICogVGhyZWUgaGFuZGNyYWZ0ZWQgR0VEL1NBVCBDYXBzdG9uZSBNaXNzaW9ucyB3aGVyZSBldmVyeSBzdGFnZSdzIHZlcmlmaWVkXG4gKiBvdXRwdXQgZmVlZHMgY2xlYW5seSBpbnRvIHRoZSBuZXh0IHN0YWdlJ3MgcGFyYW1ldGVycyB3aXRoIGV4YWN0IGludGVnZXJcbiAqIG9yIGNsZWFuIGRlY2ltYWwgdGFyZ2V0cy5cbiAqL1xuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ2F1cm9yYS0xJyxcbiAgICBpbmRleDogMCxcbiAgICBjb2RlTmFtZTogJ0FVUk9SQS0xJyxcbiAgICBzdWJ0aXRsZTogJ0NvbW11bml0eSBXZWF0aGVyIE1pY3JvLVNhdCcsXG4gICAgLy8gU3RhZ2UgMTogeSA9IDYwMHggKyAxMjAwMCA9IDQyMDAwID0+IHggPSA1MCBrZ1xuICAgIHN0YWdlMToge1xuICAgICAgYnVkZ2V0Q2FwOiA0MjAwMCxcbiAgICAgIHJhdGVQZXJLZzogNjAwLFxuICAgICAgZml4ZWRGZWU6IDEyMDAwLFxuICAgICAgdGFyZ2V0TWFzczogNTAsXG4gICAgICBtaW5YOiAxMCxcbiAgICAgIG1heFg6IDkwLFxuICAgICAgc3RhcnRYOiAyMCxcbiAgICB9LFxuICAgIC8vIFN0YWdlIDI6IENoYWluZWQgZnJvbSA1MCBrZyA9PiB0YXJnZXQgYWx0aXR1ZGUgaCg1KSA9IDIwICogNTAgPSAxMDAwIGZ0LCBoMCA9IDBcbiAgICAvLyAxMDAwID0gLTE2KDI1KSArIDUqdjAgPT4gMTQwMCA9IDUqdjAgPT4gdjAgPSAyODAgZnQvc1xuICAgIHN0YWdlMjoge1xuICAgICAgY2hlY2tUaW1lOiA1LFxuICAgICAgcGFkSGVpZ2h0OiAwLFxuICAgICAgdGFyZ2V0SGVpZ2h0OiAxMDAwLFxuICAgICAgdGFyZ2V0VjA6IDI4MCxcbiAgICAgIG1pblYwOiAxMjAsXG4gICAgICBtYXhWMDogMzgwLFxuICAgICAgc3RlcFYwOiA1LFxuICAgICAgc3RhcnRWMDogMTYwLFxuICAgIH0sXG4gICAgLy8gU3RhZ2UgMzogQ2hhaW5lZCBmcm9tIHYwID0gMjgwIGZ0L3MgPT4gViA9IDI4Mi42IGZ0XjMgKDMuMTQgKiAzXjIgKiAxMCA9IDI4Mi42KVxuICAgIHN0YWdlMzoge1xuICAgICAgdGFyZ2V0Vm9sdW1lOiAyODIuNixcbiAgICAgIGhpbnRSYWRpdXM6IDMsXG4gICAgICBoaW50SGVpZ2h0OiAxMCxcbiAgICAgIG1pblI6IDEsXG4gICAgICBtYXhSOiA2LFxuICAgICAgc3RhcnRSOiAyLFxuICAgICAgbWluSDogMixcbiAgICAgIG1heEg6IDE4LFxuICAgICAgc3RhcnRIOiA1LFxuICAgICAgdG9sZXJhbmNlUGN0OiAwLjAxNSxcbiAgICB9LFxuICAgIC8vIFN0YWdlIDQ6IE1lYW4gb2YgWzk0LCA5OCwgMTAyLCA5NiwgMTEwXSA9IDUwMCAvIDUgPSAxMDAga1BhXG4gICAgc3RhZ2U0OiB7XG4gICAgICBtZXRyaWM6ICdtZWFuJyxcbiAgICAgIHVuaXQ6ICdrUGEnLFxuICAgICAgcmVhZGluZ3M6IFs5NCwgOTgsIDEwMiwgOTYsIDExMF0sXG4gICAgICB0YXJnZXRWYWx1ZTogMTAwLFxuICAgICAgbWluVmFsOiA4MCxcbiAgICAgIG1heFZhbDogMTIwLFxuICAgICAgc3RhcnRWYWw6IDg1LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hhcmJvci1uZXQnLFxuICAgIGluZGV4OiAxLFxuICAgIGNvZGVOYW1lOiAnSEFSQk9SLU5FVCcsXG4gICAgc3VidGl0bGU6ICdDb2FzdGFsIFJlbGF5IE1pY3JvLVNhdCcsXG4gICAgLy8gU3RhZ2UgMTogeSA9IDc1MHggKyAxNTAwMCA9IDYwMDAwID0+IHggPSA2MCBrZ1xuICAgIHN0YWdlMToge1xuICAgICAgYnVkZ2V0Q2FwOiA2MDAwMCxcbiAgICAgIHJhdGVQZXJLZzogNzUwLFxuICAgICAgZml4ZWRGZWU6IDE1MDAwLFxuICAgICAgdGFyZ2V0TWFzczogNjAsXG4gICAgICBtaW5YOiAxMCxcbiAgICAgIG1heFg6IDEwMCxcbiAgICAgIHN0YXJ0WDogMjUsXG4gICAgfSxcbiAgICAvLyBTdGFnZSAyOiBDaGFpbmVkIGZyb20gNjAga2cgPT4gdGFyZ2V0IGFsdGl0dWRlIGgoNCkgPSAxNiAqIDYwICsgMjAgPSA5ODAgZnQsIGgwID0gMjAgZnRcbiAgICAvLyA5ODAgPSAtMTYoMTYpICsgNCp2MCArIDIwID0+IDk4MCA9IC0yMzYgKyA0KnYwID0+IDEyMTYgPSA0KnYwID0+IHYwID0gMzA0IC0+IGxldCdzIHVzZSBjcmlzcCBtdWx0aXBsZSBvZiA1IVxuICAgIC8vIExldCBjaGVja1RpbWUgPSA0LCBoMCA9IDE2LCB0YXJnZXRIZWlnaHQgPSAxMDAwID0+IDEwMDAgPSAtMjU2ICsgNCp2MCArIDE2ID0+IDEyNDAgPSA0KnYwID0+IHYwID0gMzEwIGZ0L3MhXG4gICAgc3RhZ2UyOiB7XG4gICAgICBjaGVja1RpbWU6IDQsXG4gICAgICBwYWRIZWlnaHQ6IDE2LFxuICAgICAgdGFyZ2V0SGVpZ2h0OiAxMDAwLFxuICAgICAgdGFyZ2V0VjA6IDMxMCxcbiAgICAgIG1pblYwOiAxNDAsXG4gICAgICBtYXhWMDogNDAwLFxuICAgICAgc3RlcFYwOiA1LFxuICAgICAgc3RhcnRWMDogMTgwLFxuICAgIH0sXG4gICAgLy8gU3RhZ2UgMzogQ2hhaW5lZCBmcm9tIHYwID0gMzEwIGZ0L3MgPT4gViA9IDQwMS45MiBmdF4zICgzLjE0ICogNF4yICogOCA9IDQwMS45MilcbiAgICBzdGFnZTM6IHtcbiAgICAgIHRhcmdldFZvbHVtZTogNDAxLjkyLFxuICAgICAgaGludFJhZGl1czogNCxcbiAgICAgIGhpbnRIZWlnaHQ6IDgsXG4gICAgICBtaW5SOiAxLFxuICAgICAgbWF4UjogNixcbiAgICAgIHN0YXJ0UjogMixcbiAgICAgIG1pbkg6IDIsXG4gICAgICBtYXhIOiAxOCxcbiAgICAgIHN0YXJ0SDogNCxcbiAgICAgIHRvbGVyYW5jZVBjdDogMC4wMTUsXG4gICAgfSxcbiAgICAvLyBTdGFnZSA0OiBNZWRpYW4gb2YgWzExMiwgODgsIDEwNCwgOTYsIDEyMF0gLT4gc29ydGVkIFs4OCwgOTYsIDEwNCwgMTEyLCAxMjBdID0+IE1lZGlhbiA9IDEwNCBrUGFcbiAgICBzdGFnZTQ6IHtcbiAgICAgIG1ldHJpYzogJ21lZGlhbicsXG4gICAgICB1bml0OiAna1BhJyxcbiAgICAgIHJlYWRpbmdzOiBbMTEyLCA4OCwgMTA0LCA5NiwgMTIwXSxcbiAgICAgIHRhcmdldFZhbHVlOiAxMDQsXG4gICAgICBtaW5WYWw6IDgwLFxuICAgICAgbWF4VmFsOiAxMzAsXG4gICAgICBzdGFydFZhbDogODgsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVsaW9zLTcnLFxuICAgIGluZGV4OiAyLFxuICAgIGNvZGVOYW1lOiAnSEVMSU9TLTcnLFxuICAgIHN1YnRpdGxlOiAnU29sYXIgU2NpZW5jZSBDYXBzdG9uZSBTYXQnLFxuICAgIC8vIFN0YWdlIDE6IHkgPSA4MDB4ICsgMTgwMDAgPSA3ODAwMCA9PiB4ID0gNzUga2dcbiAgICBzdGFnZTE6IHtcbiAgICAgIGJ1ZGdldENhcDogNzgwMDAsXG4gICAgICByYXRlUGVyS2c6IDgwMCxcbiAgICAgIGZpeGVkRmVlOiAxODAwMCxcbiAgICAgIHRhcmdldE1hc3M6IDc1LFxuICAgICAgbWluWDogMjAsXG4gICAgICBtYXhYOiAxMTAsXG4gICAgICBzdGFydFg6IDMwLFxuICAgIH0sXG4gICAgLy8gU3RhZ2UgMjogY2hlY2tUaW1lID0gNiwgaDAgPSAyNCwgdGFyZ2V0SGVpZ2h0ID0gMTU2MFxuICAgIC8vIDE1NjAgPSAtMTYoMzYpICsgNip2MCArIDI0ID0+IDE1NjAgPSAtNTUyICsgNip2MCA9PiAyMTEyID0gNip2MCA9PiB2MCA9IDM1MiAtPiBsZXQncyB1c2UgY3Jpc3AgbXVsdGlwbGUgb2YgNSFcbiAgICAvLyBjaGVja1RpbWUgPSA1LCBoMCA9IDI1LCB0YXJnZXRIZWlnaHQgPSAxNDI1ID0+IDE0MjUgPSAtNDAwICsgNSp2MCArIDI1ID0+IDE4MDAgPSA1KnYwID0+IHYwID0gMzYwIGZ0L3MhXG4gICAgc3RhZ2UyOiB7XG4gICAgICBjaGVja1RpbWU6IDUsXG4gICAgICBwYWRIZWlnaHQ6IDI1LFxuICAgICAgdGFyZ2V0SGVpZ2h0OiAxNDI1LFxuICAgICAgdGFyZ2V0VjA6IDM2MCxcbiAgICAgIG1pblYwOiAxODAsXG4gICAgICBtYXhWMDogNDQwLFxuICAgICAgc3RlcFYwOiA1LFxuICAgICAgc3RhcnRWMDogMjEwLFxuICAgIH0sXG4gICAgLy8gU3RhZ2UgMzogViA9IDMuMTQgKiA1XjIgKiA3ID0gNTQ5LjUgZnReM1xuICAgIHN0YWdlMzoge1xuICAgICAgdGFyZ2V0Vm9sdW1lOiA1NDkuNSxcbiAgICAgIGhpbnRSYWRpdXM6IDUsXG4gICAgICBoaW50SGVpZ2h0OiA3LFxuICAgICAgbWluUjogMSxcbiAgICAgIG1heFI6IDYsXG4gICAgICBzdGFydFI6IDIsXG4gICAgICBtaW5IOiAyLFxuICAgICAgbWF4SDogMTgsXG4gICAgICBzdGFydEg6IDQsXG4gICAgICB0b2xlcmFuY2VQY3Q6IDAuMDE1LFxuICAgIH0sXG4gICAgLy8gU3RhZ2UgNDogUmFuZ2Ugb2YgWzc0LCAxMTgsIDkyLCAxMDUsIDg2XSA9PiBNYXggMTE4IC0gTWluIDc0ID0gNDQga1BhXG4gICAgc3RhZ2U0OiB7XG4gICAgICBtZXRyaWM6ICdyYW5nZScsXG4gICAgICB1bml0OiAna1BhJyxcbiAgICAgIHJlYWRpbmdzOiBbNzQsIDExOCwgOTIsIDEwNSwgODZdLFxuICAgICAgdGFyZ2V0VmFsdWU6IDQ0LFxuICAgICAgbWluVmFsOiAxMCxcbiAgICAgIG1heFZhbDogODAsXG4gICAgICBzdGFydFZhbDogMjAsXG4gICAgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTGluZWFyQ29zdChtOiBudW1iZXIsIHg6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIG0gKiB4ICsgYjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVRdWFkcmF0aWNIZWlnaHQodDogbnVtYmVyLCB2MDogbnVtYmVyLCBoMDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIC0xNiAqIHQgKiB0ICsgdjAgKiB0ICsgaDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQ3lsaW5kZXJWb2x1bWUocjogbnVtYmVyLCBoOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZChQSV9BUFBST1ggKiByICogciAqIGggKiAxMDApIC8gMTAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVN0YXRWYWx1ZShyZWFkaW5nczogbnVtYmVyW10sIG1ldHJpYzogJ21lYW4nIHwgJ21lZGlhbicgfCAncmFuZ2UnKTogbnVtYmVyIHtcbiAgaWYgKG1ldHJpYyA9PT0gJ21lYW4nKSB7XG4gICAgY29uc3Qgc3VtID0gcmVhZGluZ3MucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHN1bSAvIHJlYWRpbmdzLmxlbmd0aCkgKiAxMCkgLyAxMDtcbiAgfVxuICBjb25zdCBzb3J0ZWQgPSBbLi4ucmVhZGluZ3NdLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgaWYgKG1ldHJpYyA9PT0gJ21lZGlhbicpIHtcbiAgICBjb25zdCBtaWQgPSBNYXRoLmZsb29yKHNvcnRlZC5sZW5ndGggLyAyKTtcbiAgICByZXR1cm4gc29ydGVkLmxlbmd0aCAlIDIgPT09IDEgPyBzb3J0ZWRbbWlkXSA6IChzb3J0ZWRbbWlkIC0gMV0gKyBzb3J0ZWRbbWlkXSkgLyAyO1xuICB9XG4gIHJldHVybiBzb3J0ZWRbc29ydGVkLmxlbmd0aCAtIDFdIC0gc29ydGVkWzBdO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE1pc3Npb25BdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDMyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdvcmJpdGFsX2Zvcm11bGFfbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9taXNzaW9uX2NvbnRyb2wubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgZHJhd2VyOiAnYXNzZXRzL2F1ZGlvL3NmeF9kcmF3ZXIud2F2JyxcbiAgICAgIGxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2sud2F2JyxcbiAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICAgICAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICAgICAgbGlmdG9mZjogJ2Fzc2V0cy9hdWRpby9zZnhfbGlmdG9mZi53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuMzUsIGppdHRlcjogMC4wNSwgbWluR2FwTXM6IDQyIH0pO1xuICB9XG5cbiAgcGxheURyYXdlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZHJhd2VyJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gIH1cblxuICBwbGF5TG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnbG9jaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwbGF5RXJyb3IoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2Vycm9yJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgndmljdG9yeScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheUxpZnRvZmYoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2xpZnRvZmYnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTdGFnZVN0YXR1cyB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAga2luZDogJ3ZhcG9yJyB8ICdmbGFtZScgfCAnc21va2UnIHwgJ3NwYXJrJztcbn1cblxuaW50ZXJmYWNlIFN0YXIge1xuICB1OiBudW1iZXI7XG4gIHY6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTGF1bmNocGFkUmVuZGVyZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAzNjA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNDgwO1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGdhbnRyeUltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJvY2tldEltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNhdEltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgdmFwb3JBY2MgPSAwO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YXJzOiBTdGFyW10gPSBbXTtcblxuICBwcml2YXRlIHN0YWdlU3RhdHVzOiBbU3RhZ2VTdGF0dXMsIFN0YWdlU3RhdHVzLCBTdGFnZVN0YXR1cywgU3RhZ2VTdGF0dXNdID0gW1xuICAgICdhY3RpdmUnLFxuICAgICdsb2NrZWQnLFxuICAgICdsb2NrZWQnLFxuICAgICdsb2NrZWQnLFxuICBdO1xuICBwcml2YXRlIGxhdW5jaEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGxhdW5jaFRpbWUgPSAwOyAvLyBzZWNvbmRzIHNpbmNlIGxpZnRvZmYgc2VxdWVuY2Ugc3RhcnRlZFxuICBwcml2YXRlIG9uTGF1bmNoQ29tcGxldGU/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGxhdW5jaENvbXBsZXRlRmlyZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCBmb3IgbGF1bmNocGFkIGNhbnZhcycpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIC8vIERldGVybWluaXN0aWMgdHdpbmtsaW5nIHN0YXJmaWVsZFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgY29uc3Qgc2VlZCA9IChpICogOTMwMSArIDQ5Mjk3KSAlIDIzMzI4MDtcbiAgICAgIGNvbnN0IHUgPSAoc2VlZCAlIDEwMDApIC8gMTAwMDtcbiAgICAgIGNvbnN0IHYgPSAoKHNlZWQgKiA3KSAlIDUyMCkgLyAxMDAwO1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgdSxcbiAgICAgICAgdixcbiAgICAgICAgcjogMC44ICsgKGkgJSAzKSAqIDAuNTUsXG4gICAgICAgIHBoYXNlOiAoaSAqIDEuMzcpICUgKE1hdGguUEkgKiAyKSxcbiAgICAgICAgc3BlZWQ6IDEuMiArIChpICUgNCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sb2FkSW1hZ2VzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBsb2FkID0gKHNyYzogc3RyaW5nLCBhc3NpZ246IChpbWc6IEhUTUxJbWFnZUVsZW1lbnQpID0+IHZvaWQpID0+IHtcbiAgICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IGFzc2lnbihpbWcpO1xuICAgICAgaW1nLnNyYyA9IHNyYztcbiAgICB9O1xuICAgIGxvYWQoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYXVuY2hwYWRfYmcucG5nJywgKGltZykgPT4geyB0aGlzLmJnSW1nID0gaW1nOyB9KTtcbiAgICBsb2FkKCdhc3NldHMvc3ByaXRlcy9nYW50cnlfdG93ZXIucG5nJywgKGltZykgPT4geyB0aGlzLmdhbnRyeUltZyA9IGltZzsgfSk7XG4gICAgbG9hZCgnYXNzZXRzL3Nwcml0ZXMvbWljcm9zYXRfcm9ja2V0LnBuZycsIChpbWcpID0+IHsgdGhpcy5yb2NrZXRJbWcgPSBpbWc7IH0pO1xuICAgIGxvYWQoJ2Fzc2V0cy9zcHJpdGVzL29yYml0YWxfc2F0ZWxsaXRlLnBuZycsIChpbWcpID0+IHsgdGhpcy5zYXRJbWcgPSBpbWc7IH0pO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8PSAwIHx8IHJlY3QuaGVpZ2h0IDw9IDApIHJldHVybjtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSByZWN0LndpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gcmVjdC5oZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGggKiB0aGlzLmRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQocmVjdC5oZWlnaHQgKiB0aGlzLmRwcikpO1xuICB9XG5cbiAgc2V0U3RhZ2VTdGF0dXMoc3RhdHVzOiBbU3RhZ2VTdGF0dXMsIFN0YWdlU3RhdHVzLCBTdGFnZVN0YXR1cywgU3RhZ2VTdGF0dXNdKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZVN0YXR1cyA9IFsuLi5zdGF0dXNdIGFzIFtTdGFnZVN0YXR1cywgU3RhZ2VTdGF0dXMsIFN0YWdlU3RhdHVzLCBTdGFnZVN0YXR1c107XG4gIH1cblxuICBzdGFydExhdW5jaChvbkNvbXBsZXRlOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5sYXVuY2hBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMubGF1bmNoVGltZSA9IDA7XG4gICAgdGhpcy5sYXVuY2hDb21wbGV0ZUZpcmVkID0gZmFsc2U7XG4gICAgdGhpcy5vbkxhdW5jaENvbXBsZXRlID0gb25Db21wbGV0ZTtcbiAgfVxuXG4gIHJlc2V0Rm9yTWlzc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLmxhdW5jaEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMubGF1bmNoVGltZSA9IDA7XG4gICAgdGhpcy5sYXVuY2hDb21wbGV0ZUZpcmVkID0gZmFsc2U7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgfVxuXG4gIGdldExhdW5jaFByb2dyZXNzKCk6IG51bWJlciB7XG4gICAgaWYgKCF0aGlzLmxhdW5jaEFjdGl2ZSkgcmV0dXJuIDA7XG4gICAgcmV0dXJuIE1hdGgubWluKDEsIHRoaXMubGF1bmNoVGltZSAvIDQuOCk7XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIGNvbnN0IHBhZFkgPSB0aGlzLmhlaWdodCAqIDAuODQ7XG4gICAgY29uc3Qgcm9ja2V0WCA9IHRoaXMud2lkdGggKiAwLjU2O1xuICAgIGNvbnN0IHJvY2tldEggPSBNYXRoLm1pbih0aGlzLmhlaWdodCAqIDAuNDQsIHRoaXMud2lkdGggKiAwLjY4KTtcblxuICAgIC8vIENyeW8gdmFwb3Igd2lzcHMgb25jZSBTdGFnZSAzIChmdWVsIHRhbmspIGlzIHZlcmlmaWVkLCBvciBsaWdodGx5IGR1cmluZyBpZGxlXG4gICAgY29uc3QgZnVlbExvYWRlZCA9IHRoaXMuc3RhZ2VTdGF0dXNbMl0gPT09ICd2ZXJpZmllZCc7XG4gICAgdGhpcy52YXBvckFjYyArPSBjbGFtcGVkRHQgKiAoZnVlbExvYWRlZCA/IDE0IDogNCk7XG4gICAgaWYgKCF0aGlzLmxhdW5jaEFjdGl2ZSB8fCB0aGlzLmxhdW5jaFRpbWUgPCAxLjIpIHtcbiAgICAgIHdoaWxlICh0aGlzLnZhcG9yQWNjID49IDEpIHtcbiAgICAgICAgdGhpcy52YXBvckFjYyAtPSAxO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiByb2NrZXRYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgICAgeTogcGFkWSAtIHJvY2tldEggKiAoMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjI1KSxcbiAgICAgICAgICB2eDogMTQgKyBNYXRoLnJhbmRvbSgpICogMjAsXG4gICAgICAgICAgdnk6IC02IC0gTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICAgIHNpemU6IGZ1ZWxMb2FkZWQgPyA1ICsgTWF0aC5yYW5kb20oKSAqIDcgOiAzICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgICAgYWxwaGE6IGZ1ZWxMb2FkZWQgPyAwLjM2IDogMC4xNixcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDEuMSArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICAgICAga2luZDogJ3ZhcG9yJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGF1bmNoQWN0aXZlKSB7XG4gICAgICB0aGlzLmxhdW5jaFRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgICAvLyBJZ25pdGlvbiAmIGxpZnRvZmYgZXhoYXVzdCBwYXJ0aWNsZXNcbiAgICAgIGNvbnN0IGxpZnRUID0gTWF0aC5tYXgoMCwgdGhpcy5sYXVuY2hUaW1lIC0gMC45KTtcbiAgICAgIGNvbnN0IGxpZnRZID0gcGFkWSAtIE1hdGgucG93KGxpZnRULCAyLjM1KSAqICh0aGlzLmhlaWdodCAqIDAuMjYpO1xuXG4gICAgICBpZiAodGhpcy5sYXVuY2hUaW1lID49IDAuNCAmJiBsaWZ0WSA+IC1yb2NrZXRIKSB7XG4gICAgICAgIGNvbnN0IGludGVuc2l0eSA9IHRoaXMubGF1bmNoVGltZSA8IDAuOSA/IDE0IDogMjg7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgaW50ZW5zaXR5ICogY2xhbXBlZER0ICogMi41OyBpKyspIHtcbiAgICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICAgIHg6IHJvY2tldFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNixcbiAgICAgICAgICAgIHk6IE1hdGgubWluKHBhZFksIGxpZnRZICsgMiksXG4gICAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogKHRoaXMubGF1bmNoVGltZSA8IDEuMiA/IDkwIDogMzQpLFxuICAgICAgICAgICAgdnk6IDg1ICsgTWF0aC5yYW5kb20oKSAqIDExMCxcbiAgICAgICAgICAgIHNpemU6IDYgKyBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjMyICsgTWF0aC5yYW5kb20oKSAqIDAuMjQsXG4gICAgICAgICAgICBraW5kOiAnZmxhbWUnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIC8vIEJpbGxvd2luZyBwYWQgc21va2VcbiAgICAgICAgaWYgKHRoaXMubGF1bmNoVGltZSA8IDIuMikge1xuICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTIgKiBjbGFtcGVkRHQgKiAyOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHNpZGUgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gLTEgOiAxO1xuICAgICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICAgIHg6IHJvY2tldFggKyBzaWRlICogKDggKyBNYXRoLnJhbmRvbSgpICogMjApLFxuICAgICAgICAgICAgICB5OiBwYWRZIC0gNCArIE1hdGgucmFuZG9tKCkgKiA4LFxuICAgICAgICAgICAgICB2eDogc2lkZSAqICgzNSArIE1hdGgucmFuZG9tKCkgKiA2NSksXG4gICAgICAgICAgICAgIHZ5OiAtMTIgLSBNYXRoLnJhbmRvbSgpICogMjIsXG4gICAgICAgICAgICAgIHNpemU6IDEwICsgTWF0aC5yYW5kb20oKSAqIDE2LFxuICAgICAgICAgICAgICBhbHBoYTogMC40OCxcbiAgICAgICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICAgICAgbWF4TGlmZTogMS4wICsgTWF0aC5yYW5kb20oKSAqIDAuOCxcbiAgICAgICAgICAgICAga2luZDogJ3Ntb2tlJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5sYXVuY2hUaW1lID49IDQuNCAmJiAhdGhpcy5sYXVuY2hDb21wbGV0ZUZpcmVkKSB7XG4gICAgICAgIHRoaXMubGF1bmNoQ29tcGxldGVGaXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMub25MYXVuY2hDb21wbGV0ZT8uKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWREdDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKHAua2luZCA9PT0gJ3Ntb2tlJyB8fCBwLmtpbmQgPT09ICd2YXBvcicpIHtcbiAgICAgICAgcC5zaXplICs9IGNsYW1wZWREdCAqIDEyO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIFN1YnRsZSBjYW1lcmEgc2hha2UgZHVyaW5nIGlnbml0aW9uICYgbGlmdG9mZlxuICAgIGlmICh0aGlzLmxhdW5jaEFjdGl2ZSAmJiB0aGlzLmxhdW5jaFRpbWUgPiAwLjQ1ICYmIHRoaXMubGF1bmNoVGltZSA8IDIuNykge1xuICAgICAgY29uc3QgbWFnID0gKDEgLSBNYXRoLmFicyh0aGlzLmxhdW5jaFRpbWUgLSAxLjM1KSAvIDEuNCkgKiA0LjU7XG4gICAgICBpZiAobWFnID4gMCkge1xuICAgICAgICBjdHgudHJhbnNsYXRlKFxuICAgICAgICAgIChNYXRoLnNpbih0aGlzLnRpbWUgKiA3MykgKiBtYWcpLFxuICAgICAgICAgIChNYXRoLmNvcyh0aGlzLnRpbWUgKiA2MSkgKiBtYWcpXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBpbWFnZSAoY292ZXIgZml0KVxuICAgIGlmICh0aGlzLmJnSW1nKSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1nLndpZHRoIC8gdGhpcy5iZ0ltZy5oZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdyAvIGg7XG4gICAgICBsZXQgZHJhd1cgPSB3O1xuICAgICAgbGV0IGRyYXdIID0gaDtcbiAgICAgIGxldCBveCA9IDA7XG4gICAgICBsZXQgb3kgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nQXNwZWN0O1xuICAgICAgICBveSA9IChoIC0gZHJhd0gpICogMC43MjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gaCAqIGltZ0FzcGVjdDtcbiAgICAgICAgb3ggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgb3gsIG95LCBkcmF3VywgZHJhd0gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwNzBlMWMnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICcjMTEyNDNmJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzE4MmI0NCcpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gMi4gVHdpbmtsaW5nIHN0YXJzIGluIHVwcGVyIHNreVxuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuMzUgKyAwLjY1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZSAqIHN0LnNwZWVkICsgc3QucGhhc2UpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTgsIDI0MCwgMjU1LCAke3R3aW5rbGUudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3QudSAqIHcsIHN0LnYgKiBoLCBzdC5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGNvbnN0IHBhZFkgPSBoICogMC44NDtcbiAgICBjb25zdCByb2NrZXRYID0gdyAqIDAuNTY7XG4gICAgY29uc3Qgcm9ja2V0SCA9IE1hdGgubWluKGggKiAwLjQ0LCB3ICogMC42OCk7XG4gICAgY29uc3Qgcm9ja2V0VyA9IHJvY2tldEggKiAwLjI1O1xuXG4gICAgLy8gMy4gU3RhZ2UgMiB2ZXJpZmllZDogUGFyYWJvbGljIHRyYWplY3RvcnkgZ3VpZGFuY2UgYXJjIGluIHNreVxuICAgIGlmICh0aGlzLnN0YWdlU3RhdHVzWzFdID09PSAndmVyaWZpZWQnKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5zdGFnZVN0YXR1c1szXSA9PT0gJ3ZlcmlmaWVkJ1xuICAgICAgICA/ICdyZ2JhKDM0LCAyMjksIDEzOCwgMC41NSknXG4gICAgICAgIDogJ3JnYmEoNTYsIDIxNywgMjQ1LCAwLjQ4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA2XSk7XG4gICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy50aW1lICogMjQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHJvY2tldFgsIHBhZFkgLSByb2NrZXRIICogMC44NSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhyb2NrZXRYICsgdyAqIDAuMDgsIGggKiAwLjE0LCB3ICogMC44OCwgaCAqIDAuMTIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBHYW50cnkgdG93ZXIgb24gdGhlIGxlZnQgb2YgdGhlIHJvY2tldFxuICAgIGNvbnN0IGdhbnRyeUggPSByb2NrZXRIICogMS4wNTtcbiAgICBjb25zdCBnYW50cnlXID0gZ2FudHJ5SCAqIDAuNTtcbiAgICBjb25zdCBnYW50cnlYID0gcm9ja2V0WCAtIHJvY2tldFcgKiAwLjU1IC0gZ2FudHJ5VyAqIDAuNzI7XG4gICAgY29uc3QgZ2FudHJ5WSA9IHBhZFkgLSBnYW50cnlIICsgNDtcbiAgICBpZiAodGhpcy5nYW50cnlJbWcpIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5nYW50cnlJbWcsIGdhbnRyeVgsIGdhbnRyeVksIGdhbnRyeVcsIGdhbnRyeUgpO1xuICAgIH1cblxuICAgIC8vIEdhbnRyeSB0b3AgYmVhY29uIGdsb3dcbiAgICBjb25zdCBhbGxHcmVlbiA9IHRoaXMuc3RhZ2VTdGF0dXNbM10gPT09ICd2ZXJpZmllZCc7XG4gICAgY29uc3QgYmVhY29uUHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAoYWxsR3JlZW4gPyA4IDogMy4yKSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGFsbEdyZWVuXG4gICAgICA/IGByZ2JhKDM0LCAyMjksIDEzOCwgJHsoMC4zNSArIGJlYWNvblB1bHNlICogMC41NSkudG9GaXhlZCgyKX0pYFxuICAgICAgOiBgcmdiYSgyNDcsIDE4MSwgNTYsICR7KDAuMyArIGJlYWNvblB1bHNlICogMC41KS50b0ZpeGVkKDIpfSlgO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGdhbnRyeVggKyBnYW50cnlXICogMC4zOCwgZ2FudHJ5WSArIDYsIDcgKyBiZWFjb25QdWxzZSAqIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gNS4gUm9ja2V0IHBvc2l0aW9uIChzdGFuZGluZyBvbiBwYWQgb3IgYWNjZWxlcmF0aW5nIGludG8gc2t5KVxuICAgIGxldCBsaWZ0T2Zmc2V0ID0gMDtcbiAgICBsZXQgdGlsdCA9IDA7XG4gICAgaWYgKHRoaXMubGF1bmNoQWN0aXZlICYmIHRoaXMubGF1bmNoVGltZSA+IDAuOSkge1xuICAgICAgY29uc3QgbGlmdFQgPSB0aGlzLmxhdW5jaFRpbWUgLSAwLjk7XG4gICAgICBsaWZ0T2Zmc2V0ID0gTWF0aC5wb3cobGlmdFQsIDIuMzUpICogKGggKiAwLjI2KTtcbiAgICAgIHRpbHQgPSBNYXRoLm1pbigwLjE2LCBsaWZ0VCAqIDAuMDQ1KTtcbiAgICB9XG5cbiAgICAvLyBJZ25pdGlvbiBhbWJpZW50IGdsb3cgb24gcGFkXG4gICAgaWYgKHRoaXMubGF1bmNoQWN0aXZlICYmIHRoaXMubGF1bmNoVGltZSA+PSAwLjQgJiYgbGlmdE9mZnNldCA8IGggKiAwLjgpIHtcbiAgICAgIGNvbnN0IGdsb3dSID0gNTUgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiA0MCkgKiAxMDtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocm9ja2V0WCwgcGFkWSwgNCwgcm9ja2V0WCwgcGFkWSwgZ2xvd1IpO1xuICAgICAgZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMjUsIDEzMCwgMC44NSknKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDAuNDUsICdyZ2JhKDI1NSwgMTMwLCA0NSwgMC4zNSknKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTAwLCAyMCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhyb2NrZXRYLCBwYWRZLCBnbG93UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyA2LiBQYXJ0aWNsZXMgYmVoaW5kL2Fyb3VuZCByb2NrZXRcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBjb25zdCBhID0gcC5hbHBoYSAqICgxIC0gdCk7XG4gICAgICBpZiAocC5raW5kID09PSAnZmxhbWUnKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB0IDwgMC4zNVxuICAgICAgICAgID8gYHJnYmEoMjU1LCAyNDgsIDIwNSwgJHthLnRvRml4ZWQoMil9KWBcbiAgICAgICAgICA6IHQgPCAwLjdcbiAgICAgICAgICAgID8gYHJnYmEoMjU1LCAxNTUsIDQ4LCAke2EudG9GaXhlZCgyKX0pYFxuICAgICAgICAgICAgOiBgcmdiYSgyMjAsIDY4LCAzNiwgJHthLnRvRml4ZWQoMil9KWA7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ3Ntb2tlJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTk1LCAyMTIsIDIzMiwgJHthLnRvRml4ZWQoMil9KWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTY1LCAyMzIsIDI1NSwgJHthLnRvRml4ZWQoMil9KWA7XG4gICAgICB9XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gNy4gUm9ja2V0IFNwcml0ZVxuICAgIGNvbnN0IHJDZW50ZXJZID0gcGFkWSAtIGxpZnRPZmZzZXQgLSByb2NrZXRIICogMC41O1xuICAgIGlmIChyQ2VudGVyWSArIHJvY2tldEggPiAtNDAgJiYgdGhpcy5yb2NrZXRJbWcpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHJvY2tldFggKyBsaWZ0T2Zmc2V0ICogMC4wOCwgckNlbnRlclkpO1xuICAgICAgY3R4LnJvdGF0ZSh0aWx0KTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5yb2NrZXRJbWcsIC1yb2NrZXRXICogMC41LCAtcm9ja2V0SCAqIDAuNSwgcm9ja2V0Vywgcm9ja2V0SCk7XG5cbiAgICAgIC8vIFN0YWdlIDEgdmVyaWZpZWQ6IHN1YnRsZSBwYXlsb2FkIGZhaXJpbmcgdGVsZW1ldHJ5IHJpbmdcbiAgICAgIGlmICh0aGlzLnN0YWdlU3RhdHVzWzBdID09PSAndmVyaWZpZWQnICYmICF0aGlzLmxhdW5jaEFjdGl2ZSkge1xuICAgICAgICBjb25zdCBzY2FuID0gMC40ICsgMC42ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDQpKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNTYsIDIxNywgMjQ1LCAkeyhzY2FuICogMC43NSkudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KC1yb2NrZXRXICogMC4zMiwgLXJvY2tldEggKiAwLjM0LCByb2NrZXRXICogMC42NCwgcm9ja2V0SCAqIDAuMTIpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA4LiBPcmJpdGFsIFNhdGVsbGl0ZSBEZXBsb3ltZW50IEJhbm5lciBpbiB1cHBlciBza3kgYWZ0ZXIgcm9ja2V0IGNsaW1icyBhd2F5XG4gICAgaWYgKHRoaXMubGF1bmNoQWN0aXZlICYmIHRoaXMubGF1bmNoVGltZSA+IDIuNCAmJiB0aGlzLnNhdEltZykge1xuICAgICAgY29uc3QgZGVwbG95VCA9IE1hdGgubWluKDEsICh0aGlzLmxhdW5jaFRpbWUgLSAyLjQpIC8gMS40KTtcbiAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIGRlcGxveVQsIDMpO1xuICAgICAgY29uc3Qgc2F0VyA9IE1hdGgubWluKHcgKiAwLjU0LCAxOTApO1xuICAgICAgY29uc3Qgc2F0SCA9IHNhdFcgKiAodGhpcy5zYXRJbWcuaGVpZ2h0IC8gdGhpcy5zYXRJbWcud2lkdGgpO1xuICAgICAgY29uc3Qgc2F0WCA9IHcgKiAwLjU7XG4gICAgICBjb25zdCBzYXRZID0gaCAqIDAuMjggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjQpICogNTtcblxuICAgICAgLy8gUHVsc2luZyBlbWVyYWxkIG9yYml0YWwgdGVsZW1ldHJ5IHJpbmdzXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMzQsIDIyOSwgMTM4LCAkeygwLjU1ICogZWFzZSkudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjb25zdCByaW5nUiA9IDI2ICsgKCh0aGlzLnRpbWUgKiAzMikgJSA0Nik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHNhdFgsIHNhdFksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGVhc2U7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuc2F0SW1nLCBzYXRYIC0gc2F0VyAqIDAuNSwgc2F0WSAtIHNhdEggKiAwLjUsIHNhdFcsIHNhdEgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA5LiBJZ25pdGlvbiBDb3VudGRvd24gY2FsbG91dCBvbiBsYXVuY2hwYWQgY2FudmFzXG4gICAgaWYgKHRoaXMubGF1bmNoQWN0aXZlICYmIHRoaXMubGF1bmNoVGltZSA8IDEuOCkge1xuICAgICAgbGV0IGxhYmVsID0gJ0lHTklUSU9OJztcbiAgICAgIGlmICh0aGlzLmxhdW5jaFRpbWUgPCAwLjM1KSBsYWJlbCA9ICdUIC0gMyc7XG4gICAgICBlbHNlIGlmICh0aGlzLmxhdW5jaFRpbWUgPCAwLjY1KSBsYWJlbCA9ICdUIC0gMic7XG4gICAgICBlbHNlIGlmICh0aGlzLmxhdW5jaFRpbWUgPCAwLjkyKSBsYWJlbCA9ICdUIC0gMSc7XG4gICAgICBlbHNlIGxhYmVsID0gJ0xJRlRPRkYhJztcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAyMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDEzLCAyNCwgMC43MiknO1xuICAgICAgY3R4LmZpbGxSZWN0KHcgKiAwLjUgLSA3OCwgaCAqIDAuMTggLSAyMiwgMTU2LCAzMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzIyZTU4YSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnN0cm9rZVJlY3QodyAqIDAuNSAtIDc4LCBoICogMC4xOCAtIDIyLCAxNTYsIDMyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzIyZTU4YSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIHcgKiAwLjUsIGggKiAwLjE4ICsgMik7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IE1pc3Npb25Db25maWcgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGNvbXB1dGVDeWxpbmRlclZvbHVtZSwgY29tcHV0ZUxpbmVhckNvc3QsIGNvbXB1dGVRdWFkcmF0aWNIZWlnaHQgfSBmcm9tICcuL21pc3Npb25zJztcblxuZnVuY3Rpb24gcHJlcENhbnZhcyhjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KTogeyBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB8IG51bGwge1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBpZiAocmVjdC53aWR0aCA8PSA0IHx8IHJlY3QuaGVpZ2h0IDw9IDQpIHJldHVybiBudWxsO1xuICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgY29uc3QgdGFyZ2V0VyA9IE1hdGgucm91bmQocmVjdC53aWR0aCAqIGRwcik7XG4gIGNvbnN0IHRhcmdldEggPSBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0ICogZHByKTtcbiAgaWYgKGNhbnZhcy53aWR0aCAhPT0gdGFyZ2V0VyB8fCBjYW52YXMuaGVpZ2h0ICE9PSB0YXJnZXRIKSB7XG4gICAgY2FudmFzLndpZHRoID0gdGFyZ2V0VztcbiAgICBjYW52YXMuaGVpZ2h0ID0gdGFyZ2V0SDtcbiAgfVxuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybiBudWxsO1xuICBjdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCByZWN0LndpZHRoLCByZWN0LmhlaWdodCk7XG4gIHJldHVybiB7IGN0eCwgdzogcmVjdC53aWR0aCwgaDogcmVjdC5oZWlnaHQgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRyYXdMaW5lYXJDaGFydChcbiAgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyxcbiAgY3VycmVudFg6IG51bWJlcixcbiAgdmVyaWZpZWQ6IGJvb2xlYW5cbik6IHZvaWQge1xuICBjb25zdCBwcmVwID0gcHJlcENhbnZhcyhjYW52YXMpO1xuICBpZiAoIXByZXApIHJldHVybjtcbiAgY29uc3QgeyBjdHgsIHcsIGggfSA9IHByZXA7XG4gIGNvbnN0IGNmZyA9IG1pc3Npb24uc3RhZ2UxO1xuXG4gIGNvbnN0IHBhZEwgPSAzNDtcbiAgY29uc3QgcGFkUiA9IDEyO1xuICBjb25zdCBwYWRUID0gMTI7XG4gIGNvbnN0IHBhZEIgPSAxODtcbiAgY29uc3QgcGxvdFcgPSB3IC0gcGFkTCAtIHBhZFI7XG4gIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gIGNvbnN0IG1heFkgPSBjb21wdXRlTGluZWFyQ29zdChjZmcucmF0ZVBlcktnLCBjZmcubWF4WCwgY2ZnLmZpeGVkRmVlKTtcbiAgY29uc3QgbWFwWCA9ICh4OiBudW1iZXIpID0+IHBhZEwgKyAoKHggLSBjZmcubWluWCkgLyAoY2ZnLm1heFggLSBjZmcubWluWCkpICogcGxvdFc7XG4gIGNvbnN0IG1hcFkgPSAoeTogbnVtYmVyKSA9PiBwYWRUICsgcGxvdEggLSAoeSAvIG1heFkpICogcGxvdEg7XG5cbiAgLy8gR3JpZCBsaW5lc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5NCwgMTY1LCAyMjQsIDAuMTQpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IDM7IGkrKykge1xuICAgIGNvbnN0IGd5ID0gcGFkVCArIChwbG90SCAqIGkpIC8gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCBneSk7XG4gICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgZ3kpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEJ1ZGdldCBjYXAgaG9yaXpvbnRhbCBkYXNoZWQgbGluZVxuICBjb25zdCBjYXBZID0gbWFwWShjZmcuYnVkZ2V0Q2FwKTtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyNmN2I1MzgnO1xuICBjdHgubGluZVdpZHRoID0gMS40O1xuICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHBhZEwsIGNhcFkpO1xuICBjdHgubGluZVRvKHcgLSBwYWRSLCBjYXBZKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIExpbmVhciBjb3N0IGxpbmUgeSA9IG14ICsgYlxuICBjdHguc3Ryb2tlU3R5bGUgPSB2ZXJpZmllZCA/ICcjMjJlNThhJyA6ICcjMzhkOWY1JztcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhtYXBYKGNmZy5taW5YKSwgbWFwWShjb21wdXRlTGluZWFyQ29zdChjZmcucmF0ZVBlcktnLCBjZmcubWluWCwgY2ZnLmZpeGVkRmVlKSkpO1xuICBjdHgubGluZVRvKG1hcFgoY2ZnLm1heFgpLCBtYXBZKG1heFkpKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEN1cnJlbnQgcGxheWVyIHBvaW50XG4gIGNvbnN0IGN1clkgPSBjb21wdXRlTGluZWFyQ29zdChjZmcucmF0ZVBlcktnLCBjdXJyZW50WCwgY2ZnLmZpeGVkRmVlKTtcbiAgY29uc3QgcHggPSBtYXBYKGN1cnJlbnRYKTtcbiAgY29uc3QgcHkgPSBtYXBZKGN1clkpO1xuXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMjUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhweCwgcGFkVCArIHBsb3RIKTtcbiAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICBjdHgubGluZVRvKHBhZEwsIHB5KTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSB2ZXJpZmllZCA/ICcjMjJlNThhJyA6ICcjMzhkOWY1JztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKHB4LCBweSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gQ29tcGFjdCBsYWJlbHNcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOGVhN2M3JztcbiAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgY3R4LmZpbGxUZXh0KCdCVURHRVQnLCBwYWRMICsgNCwgTWF0aC5tYXgocGFkVCArIDksIGNhcFkgLSAzKSk7XG4gIGN0eC5maWxsVGV4dChgJHtjZmcubWluWH1rZ2AsIHBhZEwsIGggLSA0KTtcbiAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gIGN0eC5maWxsVGV4dChgJHtjZmcubWF4WH1rZ2AsIHcgLSBwYWRSLCBoIC0gNCk7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkcmF3UXVhZHJhdGljQ2hhcnQoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIG1pc3Npb246IE1pc3Npb25Db25maWcsXG4gIGN1cnJlbnRWMDogbnVtYmVyLFxuICB2ZXJpZmllZDogYm9vbGVhblxuKTogdm9pZCB7XG4gIGNvbnN0IHByZXAgPSBwcmVwQ2FudmFzKGNhbnZhcyk7XG4gIGlmICghcHJlcCkgcmV0dXJuO1xuICBjb25zdCB7IGN0eCwgdywgaCB9ID0gcHJlcDtcbiAgY29uc3QgY2ZnID0gbWlzc2lvbi5zdGFnZTI7XG5cbiAgY29uc3QgcGFkTCA9IDI4O1xuICBjb25zdCBwYWRSID0gMTI7XG4gIGNvbnN0IHBhZFQgPSAxNDtcbiAgY29uc3QgcGFkQiA9IDE4O1xuICBjb25zdCBwbG90VyA9IHcgLSBwYWRMIC0gcGFkUjtcbiAgY29uc3QgcGxvdEggPSBoIC0gcGFkVCAtIHBhZEI7XG5cbiAgY29uc3QgbWF4VCA9IGNmZy5jaGVja1RpbWUgKiAxLjY1O1xuICBjb25zdCBtYXhIID0gY2ZnLnRhcmdldEhlaWdodCAqIDEuMzU7XG4gIGNvbnN0IG1hcFggPSAodDogbnVtYmVyKSA9PiBwYWRMICsgKHQgLyBtYXhUKSAqIHBsb3RXO1xuICBjb25zdCBtYXBZID0gKGFsdDogbnVtYmVyKSA9PiBwYWRUICsgcGxvdEggLSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLjEsIGFsdCAvIG1heEgpKSAqIHBsb3RIO1xuXG4gIC8vIEhvcml6b24gYXhpc1xuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5NCwgMTY1LCAyMjQsIDAuMiknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHBhZEwsIHBhZFQgKyBwbG90SCk7XG4gIGN0eC5saW5lVG8odyAtIHBhZFIsIHBhZFQgKyBwbG90SCk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBUYXJnZXQgYWx0aXR1ZGUgZ2F0ZSBhdCB0ID0gY2hlY2tUaW1lXG4gIGNvbnN0IGd4ID0gbWFwWChjZmcuY2hlY2tUaW1lKTtcbiAgY29uc3QgZ3kgPSBtYXBZKGNmZy50YXJnZXRIZWlnaHQpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y3YjUzOCc7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oZ3ggLSA4LCBneSk7XG4gIGN0eC5saW5lVG8oZ3ggKyA4LCBneSk7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NywgMTgxLCA1NiwgMC4yNSknO1xuICBjdHguZmlsbFJlY3QoZ3ggLSA2LCBneSAtIDYsIDEyLCAxMik7XG5cbiAgLy8gUGFyYWJvbGljIGN1cnZlIGgodClcbiAgY3R4LnN0cm9rZVN0eWxlID0gdmVyaWZpZWQgPyAnIzIyZTU4YScgOiAnIzM4ZDlmNSc7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGxldCBzdGFydGVkID0gZmFsc2U7XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IDQwOyBpKyspIHtcbiAgICBjb25zdCB0ID0gKG1heFQgKiBpKSAvIDQwO1xuICAgIGNvbnN0IGFsdCA9IGNvbXB1dGVRdWFkcmF0aWNIZWlnaHQodCwgY3VycmVudFYwLCBjZmcucGFkSGVpZ2h0KTtcbiAgICBpZiAoYWx0IDwgMCAmJiBzdGFydGVkKSBicmVhaztcbiAgICBjb25zdCBweCA9IG1hcFgodCk7XG4gICAgY29uc3QgcHkgPSBtYXBZKE1hdGgubWF4KDAsIGFsdCkpO1xuICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gIH1cbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIE1hcmtlciBhdCB0ID0gY2hlY2tUaW1lXG4gIGNvbnN0IGN1ckFsdCA9IGNvbXB1dGVRdWFkcmF0aWNIZWlnaHQoY2ZnLmNoZWNrVGltZSwgY3VycmVudFYwLCBjZmcucGFkSGVpZ2h0KTtcbiAgY3R4LmZpbGxTdHlsZSA9IHZlcmlmaWVkID8gJyMyMmU1OGEnIDogJyMzOGQ5ZjUnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoZ3gsIG1hcFkoTWF0aC5tYXgoMCwgY3VyQWx0KSksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbCgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSAnIzhlYTdjNyc7XG4gIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gIGN0eC5maWxsVGV4dChgdD0ke2NmZy5jaGVja1RpbWV9c2AsIGd4IC0gMTQsIGggLSA0KTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjZjdiNTM4JztcbiAgY3R4LmZpbGxUZXh0KGBUQVJHRVRgLCBwYWRMICsgNCwgcGFkVCArIDkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZHJhd0N5bGluZGVyQ2hhcnQoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIG1pc3Npb246IE1pc3Npb25Db25maWcsXG4gIHI6IG51bWJlcixcbiAgaFZhbDogbnVtYmVyLFxuICB2ZXJpZmllZDogYm9vbGVhblxuKTogdm9pZCB7XG4gIGNvbnN0IHByZXAgPSBwcmVwQ2FudmFzKGNhbnZhcyk7XG4gIGlmICghcHJlcCkgcmV0dXJuO1xuICBjb25zdCB7IGN0eCwgdywgaCB9ID0gcHJlcDtcbiAgY29uc3QgY2ZnID0gbWlzc2lvbi5zdGFnZTM7XG5cbiAgY29uc3Qgdm9sID0gY29tcHV0ZUN5bGluZGVyVm9sdW1lKHIsIGhWYWwpO1xuICBjb25zdCByYXRpbyA9IE1hdGgubWluKDEuNCwgdm9sIC8gY2ZnLnRhcmdldFZvbHVtZSk7XG5cbiAgLy8gRHJhdyBzdHlsaXplZCBjdXRhd2F5IGN5bGluZGVyIG9uIGxlZnQgaGFsZlxuICBjb25zdCBjeCA9IHcgKiAwLjM0O1xuICBjb25zdCBtYXhDeWxXID0gTWF0aC5taW4odyAqIDAuMzYsIDk2KTtcbiAgY29uc3QgbWF4Q3lsSCA9IGggLSAyMjtcbiAgY29uc3QgY3lsVyA9IG1heEN5bFcgKiAoMC4zNSArIDAuNjUgKiAoKHIgLSBjZmcubWluUikgLyAoY2ZnLm1heFIgLSBjZmcubWluUikpKTtcbiAgY29uc3QgY3lsSCA9IE1hdGgubWF4KDE4LCBtYXhDeWxIICogKDAuMjggKyAwLjcyICogKChoVmFsIC0gY2ZnLm1pbkgpIC8gKGNmZy5tYXhIIC0gY2ZnLm1pbkgpKSkpO1xuICBjb25zdCByeCA9IGN5bFcgKiAwLjU7XG4gIGNvbnN0IHJ5ID0gTWF0aC5tYXgoNCwgcnggKiAwLjI0KTtcbiAgY29uc3QgYm90dG9tWSA9IGggLSAxMDtcbiAgY29uc3QgdG9wWSA9IGJvdHRvbVkgLSBjeWxIO1xuXG4gIC8vIEZ1ZWwgZmlsbCBpbnNpZGUgY3lsaW5kZXJcbiAgY29uc3QgZmlsbENvbG9yID0gdmVyaWZpZWQgPyAncmdiYSgzNCwgMjI5LCAxMzgsIDAuNDIpJyA6ICdyZ2JhKDU2LCAyMTcsIDI0NSwgMC4zNiknO1xuICBjb25zdCBzdHJva2VDb2xvciA9IHZlcmlmaWVkID8gJyMyMmU1OGEnIDogJyMzOGQ5ZjUnO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBmaWxsQ29sb3I7XG4gIGN0eC5maWxsUmVjdChjeCAtIHJ4LCB0b3BZLCBjeWxXLCBjeWxIKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZShjeCwgYm90dG9tWSwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG5cbiAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlQ29sb3I7XG4gIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeCAtIHJ4LCB0b3BZKTtcbiAgY3R4LmxpbmVUbyhjeCAtIHJ4LCBib3R0b21ZKTtcbiAgY3R4Lm1vdmVUbyhjeCArIHJ4LCB0b3BZKTtcbiAgY3R4LmxpbmVUbyhjeCArIHJ4LCBib3R0b21ZKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoY3gsIGJvdHRvbVksIHJ4LCByeSwgMCwgMCwgTWF0aC5QSSk7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguZmlsbFN0eWxlID0gdmVyaWZpZWQgPyAncmdiYSgzNCwgMjI5LCAxMzgsIDAuMjUpJyA6ICdyZ2JhKDU2LCAyMTcsIDI0NSwgMC4yMiknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKGN4LCB0b3BZLCByeCwgcnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFJpZ2h0IHNpZGU6IFZvbHVtZSBtZXRlciB2cyBUYXJnZXQgKHBvc2l0aW9uZWQgY2xlYXIgb2YgdG9wLXJpZ2h0IGZvcm11bGEgcGluKVxuICBjb25zdCBiYXJYID0gdyAqIDAuNjY7XG4gIGNvbnN0IGJhclcgPSAyMjtcbiAgY29uc3QgYmFyVG9wID0gMjQ7XG4gIGNvbnN0IGJhckggPSBNYXRoLm1heCgyNCwgaCAtIDMyKTtcblxuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4wNiknO1xuICBjdHguZmlsbFJlY3QoYmFyWCwgYmFyVG9wLCBiYXJXLCBiYXJIKTtcblxuICBjb25zdCBmaWxsRnJhYyA9IE1hdGgubWluKDEsIHJhdGlvIC8gMS4yNSk7XG4gIGNvbnN0IGZIID0gYmFySCAqIGZpbGxGcmFjO1xuICBjdHguZmlsbFN0eWxlID0gdmVyaWZpZWQgPyAnIzIyZTU4YScgOiAnIzM4ZDlmNSc7XG4gIGN0eC5maWxsUmVjdChiYXJYLCBiYXJUb3AgKyBiYXJIIC0gZkgsIGJhclcsIGZIKTtcblxuICAvLyBUYXJnZXQgdGljayBhdCAxLjAgLyAxLjI1ID0gODAlIGhlaWdodFxuICBjb25zdCB0YXJnZXRZID0gYmFyVG9wICsgYmFySCAqICgxIC0gMSAvIDEuMjUpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y3YjUzOCc7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oYmFyWCAtIDUsIHRhcmdldFkpO1xuICBjdHgubGluZVRvKGJhclggKyBiYXJXICsgNSwgdGFyZ2V0WSk7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguZmlsbFN0eWxlID0gJyNmN2I1MzgnO1xuICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICBjdHguZmlsbFRleHQoJ1JFUScsIGJhclggKyBiYXJXICsgOCwgdGFyZ2V0WSArIDMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZHJhd1N0YXRzQ2hhcnQoXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gIG1pc3Npb246IE1pc3Npb25Db25maWcsXG4gIHBsYXllclZhbDogbnVtYmVyLFxuICB2ZXJpZmllZDogYm9vbGVhblxuKTogdm9pZCB7XG4gIGNvbnN0IHByZXAgPSBwcmVwQ2FudmFzKGNhbnZhcyk7XG4gIGlmICghcHJlcCkgcmV0dXJuO1xuICBjb25zdCB7IGN0eCwgdywgaCB9ID0gcHJlcDtcbiAgY29uc3QgY2ZnID0gbWlzc2lvbi5zdGFnZTQ7XG4gIGNvbnN0IHJlYWRpbmdzID0gY2ZnLnJlYWRpbmdzO1xuXG4gIGNvbnN0IHBhZEwgPSAxNjtcbiAgY29uc3QgcGFkUiA9IDE2O1xuICBjb25zdCBwYWRUID0gMTY7XG4gIGNvbnN0IHBhZEIgPSAxODtcbiAgY29uc3QgcGxvdFcgPSB3IC0gcGFkTCAtIHBhZFI7XG4gIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gIGNvbnN0IG1pblIgPSBNYXRoLm1pbiguLi5yZWFkaW5ncykgLSAxMjtcbiAgY29uc3QgbWF4UiA9IE1hdGgubWF4KC4uLnJlYWRpbmdzKSArIDEyO1xuICBjb25zdCBtYXBZID0gKHY6IG51bWJlcikgPT4gcGFkVCArIHBsb3RIIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHYgLSBtaW5SKSAvIChtYXhSIC0gbWluUikpKSAqIHBsb3RIO1xuXG4gIGNvbnN0IHNsb3RXID0gcGxvdFcgLyByZWFkaW5ncy5sZW5ndGg7XG4gIGNvbnN0IGJhclcgPSBNYXRoLm1pbigyOCwgc2xvdFcgKiAwLjU2KTtcblxuICByZWFkaW5ncy5mb3JFYWNoKCh2YWwsIGlkeCkgPT4ge1xuICAgIGNvbnN0IGJ4ID0gcGFkTCArIGlkeCAqIHNsb3RXICsgKHNsb3RXIC0gYmFyVykgKiAwLjU7XG4gICAgY29uc3QgYnkgPSBtYXBZKHZhbCk7XG4gICAgY29uc3QgYmggPSBwYWRUICsgcGxvdEggLSBieTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSB2ZXJpZmllZCA/ICdyZ2JhKDM0LCAyMjksIDEzOCwgMC4zNSknIDogJ3JnYmEoNTYsIDIxNywgMjQ1LCAwLjMyKSc7XG4gICAgY3R4LmZpbGxSZWN0KGJ4LCBieSwgYmFyVywgYmgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHZlcmlmaWVkID8gJyMyMmU1OGEnIDogJyMzOGQ5ZjUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZVJlY3QoYngsIGJ5LCBiYXJXLCBiaCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNlYWYzZmYnO1xuICAgIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dChTdHJpbmcodmFsKSwgYnggKyBiYXJXICogMC41LCBieSAtIDMpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzhlYTdjNyc7XG4gICAgY3R4LmZpbGxUZXh0KGBTJHtpZHggKyAxfWAsIGJ4ICsgYmFyVyAqIDAuNSwgaCAtIDQpO1xuICB9KTtcblxuICAvLyBSZWZlcmVuY2UgbGluZSBmb3IgTWVhbi9NZWRpYW4sIG9yIHNwcmVhZCBiYXIgZm9yIFJhbmdlXG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGlmIChjZmcubWV0cmljICE9PSAncmFuZ2UnKSB7XG4gICAgY29uc3QgbHkgPSBtYXBZKHBsYXllclZhbCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmN2I1MzgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZEwsIGx5KTtcbiAgICBjdHgubGluZVRvKHcgLSBwYWRSLCBseSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG1pblZhbCA9IE1hdGgubWluKC4uLnJlYWRpbmdzKTtcbiAgICBjb25zdCB5TWluID0gbWFwWShtaW5WYWwpO1xuICAgIGNvbnN0IHlTcGFuID0gbWFwWShtaW5WYWwgKyBwbGF5ZXJWYWwpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjdiNTM4JztcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZEwgLSA2LCB5TWluKTtcbiAgICBjdHgubGluZVRvKHBhZEwgLSA2LCB5U3Bhbik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgR2FtZVJ1bnRpbWVTdGF0ZSwgTWlzc2lvbkNvbmZpZywgU2F2ZURhdGEsIFN0YWdlSWQsIFN0YWdlU3RhdHVzIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBNSVNTSU9OUyxcbiAgY29tcHV0ZUN5bGluZGVyVm9sdW1lLFxuICBjb21wdXRlTGluZWFyQ29zdCxcbiAgY29tcHV0ZVF1YWRyYXRpY0hlaWdodCxcbn0gZnJvbSAnLi9taXNzaW9ucyc7XG5pbXBvcnQgeyBNaXNzaW9uQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IExhdW5jaHBhZFJlbmRlcmVyIH0gZnJvbSAnLi9sYXVuY2hwYWQnO1xuaW1wb3J0IHsgZHJhd0N5bGluZGVyQ2hhcnQsIGRyYXdMaW5lYXJDaGFydCwgZHJhd1F1YWRyYXRpY0NoYXJ0LCBkcmF3U3RhdHNDaGFydCB9IGZyb20gJy4vY2hhcnRzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBtaXNzaW9uc0NsZWFyZWQ6IDAsXG4gIGN1cnJlbnRNaXNzaW9uSW5kZXg6IDAsXG59O1xuXG5jbGFzcyBPcmJpdGFsRm9ybXVsYUdhbWUge1xuICBwcml2YXRlIHJlYWRvbmx5IGF1ZGlvID0gbmV3IE1pc3Npb25BdWRpbygpO1xuICBwcml2YXRlIHJlYWRvbmx5IGxhdW5jaHBhZDogTGF1bmNocGFkUmVuZGVyZXI7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcblxuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSBtaXNzaW9uRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbW9iaWxlRm9jdXNlZFN0YWdlOiBTdGFnZUlkID0gMDtcbiAgcHJpdmF0ZSBlcnJvclJlc2V0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQ29uZmlybSA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWROdWRnZUNvb2xkb3duID0gMDtcblxuICByZWFkb25seSBzdGF0ZTogR2FtZVJ1bnRpbWVTdGF0ZSA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgbWlzc2lvbkluZGV4OiAwLFxuICAgIG1pc3Npb25Db2RlOiBNSVNTSU9OU1swXS5jb2RlTmFtZSxcbiAgICBhY3RpdmVTdGFnZTogMCxcbiAgICBzdGFnZVN0YXR1czogWydhY3RpdmUnLCAnbG9ja2VkJywgJ2xvY2tlZCcsICdsb2NrZWQnXSxcbiAgICBzY29yZTogMCxcbiAgICBoaWdoU2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgYXR0ZW1wdHM6IDAsXG4gICAgZXJyb3JzOiAwLFxuICAgIGRyYXdlck9wZW46IGZhbHNlLFxuICAgIGxhdW5jaFByb2dyZXNzOiAwLFxuICAgIHBsYXllcjoge1xuICAgICAgeDogTUlTU0lPTlNbMF0uc3RhZ2UxLnN0YXJ0WCxcbiAgICAgIHYwOiBNSVNTSU9OU1swXS5zdGFnZTIuc3RhcnRWMCxcbiAgICAgIHI6IE1JU1NJT05TWzBdLnN0YWdlMy5zdGFydFIsXG4gICAgICBoOiBNSVNTSU9OU1swXS5zdGFnZTMuc3RhcnRILFxuICAgICAgc3RhdDogTUlTU0lPTlNbMF0uc3RhZ2U0LnN0YXJ0VmFsLFxuICAgIH0sXG4gIH07XG5cbiAgLy8gRE9NIFJlZmVyZW5jZXNcbiAgcHJpdmF0ZSByZWFkb25seSBlbHMgPSB7XG4gICAgdGl0bGVPdmVybGF5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50LFxuICAgIHN0YXJ0QnRuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgdGl0bGVCZXN0TGluZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QtbGluZScpIGFzIEhUTUxEaXZFbGVtZW50LFxuICAgIGNvbXBsZXRlT3ZlcmxheTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudCxcbiAgICBjb21wbGV0ZUhlYWRpbmc6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1oZWFkaW5nJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50LFxuICAgIHN0YXRTY29yZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgc3RhdEFjYzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYWNjJykgYXMgSFRNTFNwYW5FbGVtZW50LFxuICAgIHN0YXRCZXN0OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1iZXN0JykgYXMgSFRNTFNwYW5FbGVtZW50LFxuICAgIG5leHRNaXNzaW9uQnRuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dC1taXNzaW9uLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHJlcGxheU1pc3Npb25CdG46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBsYXktbWlzc2lvbi1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBjb25zb2xlRGVjazogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtZGVjaycpIGFzIEhUTUxFbGVtZW50LFxuICAgIGxhdW5jaHBhZEZyYW1lOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGF1bmNocGFkLWZyYW1lJykgYXMgSFRNTERpdkVsZW1lbnQsXG4gICAgZ2xvYmFsU3RhdHVzRG90OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvYmFsLXN0YXR1cy1kb3QnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgbWlzc2lvbkhlYWRlck5hbWU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLWhlYWRlci1uYW1lJykgYXMgSFRNTFNwYW5FbGVtZW50LFxuICAgIHNjb3JlUGlsbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLXBpbGwnKSBhcyBIVE1MRGl2RWxlbWVudCxcbiAgICBtdXRlQnRuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBmb3JtdWxhVG9nZ2xlQnRuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9ybXVsYS10b2dnbGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgZHJhd2VyQ2xvc2VCdG46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmF3ZXItY2xvc2UtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgZm9ybXVsYURyYXdlcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zvcm11bGEtZHJhd2VyJykgYXMgSFRNTEVsZW1lbnQsXG4gICAgcGFkU3RhdHVzQmFkZ2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYWQtc3RhdHVzLWJhZGdlJykgYXMgSFRNTFNwYW5FbGVtZW50LFxuICAgIHBhZE1pc3Npb25CYWRnZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhZC1taXNzaW9uLWJhZGdlJykgYXMgSFRNTFNwYW5FbGVtZW50LFxuICAgIHBhZFZhbE1hc3M6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYWQtdmFsLW1hc3MnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgcGFkVmFsVmVsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFkLXZhbC12ZWwnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgcGFkVmFsVm9sOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFkLXZhbC12b2wnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgcGFkVmFsUWE6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYWQtdmFsLXFhJykgYXMgSFRNTFNwYW5FbGVtZW50LFxuICAgIHRlbGVtZXRyeUxvZzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVtZXRyeS1sb2cnKSBhcyBIVE1MRGl2RWxlbWVudCxcbiAgICBsb2dUYWc6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2ctdGFnJykgYXMgSFRNTFNwYW5FbGVtZW50LFxuICAgIGxvZ01lc3NhZ2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2ctbWVzc2FnZScpIGFzIEhUTUxTcGFuRWxlbWVudCxcbiAgICBwYW5lbHM6IFswLCAxLCAyLCAzXS5tYXAoKGkpID0+IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGBwYW5lbC0ke2l9YCkgYXMgSFRNTEVsZW1lbnQpLFxuICAgIHN0YXR1c2VzOiBbMCwgMSwgMiwgM10ubWFwKChpKSA9PiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgc3RhdHVzLSR7aX1gKSBhcyBIVE1MU3BhbkVsZW1lbnQpLFxuICAgIGJyaWVmczogWzAsIDEsIDIsIDNdLm1hcCgoaSkgPT4gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYGJyaWVmLSR7aX1gKSBhcyBIVE1MRGl2RWxlbWVudCksXG4gICAgb3V0cHV0czogWzAsIDEsIDIsIDNdLm1hcCgoaSkgPT4gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYG91dC0ke2l9YCkgYXMgSFRNTFNwYW5FbGVtZW50KSxcbiAgICB2ZXJpZnlCdG5zOiBbMCwgMSwgMiwgM10ubWFwKChpKSA9PiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChgdmVyaWZ5LSR7aX1gKSBhcyBIVE1MQnV0dG9uRWxlbWVudCksXG4gICAgdml6Q2FudmFzZXM6IFswLCAxLCAyLCAzXS5tYXAoKGkpID0+IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGB2aXotJHtpfWApIGFzIEhUTUxDYW52YXNFbGVtZW50KSxcbiAgICBzbGlkZXIweDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci0wLXgnKSBhcyBIVE1MSW5wdXRFbGVtZW50LFxuICAgIHZhbDB4OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLTAteCcpIGFzIEhUTUxTcGFuRWxlbWVudCxcbiAgICBzbGlkZXIxdjA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItMS12MCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQsXG4gICAgdmFsMXYwOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLTEtdjAnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgc2xpZGVyMnI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItMi1yJykgYXMgSFRNTElucHV0RWxlbWVudCxcbiAgICB2YWwycjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC0yLXInKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgc2xpZGVyMmg6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItMi1oJykgYXMgSFRNTElucHV0RWxlbWVudCxcbiAgICB2YWwyaDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC0yLWgnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgc2xpZGVyM3M6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItMy1zJykgYXMgSFRNTElucHV0RWxlbWVudCxcbiAgICB2YWwzczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC0zLXMnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gICAgbGFiZWwzU3RhdDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYmVsLTMtc3RhdCcpIGFzIEhUTUxTcGFuRWxlbWVudCxcbiAgICBwaW4zOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGluLTMnKSBhcyBIVE1MU3BhbkVsZW1lbnQsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhdW5jaHBhZC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmxhdW5jaHBhZCA9IG5ldyBMYXVuY2hwYWRSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXQoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ29yYml0YWxfZm9ybXVsYV9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgLi4ubG9hZGVkLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSA6IDAsXG4gICAgICBtaXNzaW9uc0NsZWFyZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/Lm1pc3Npb25zQ2xlYXJlZCkgPyBsb2FkZWQubWlzc2lvbnNDbGVhcmVkIDogMCxcbiAgICAgIGN1cnJlbnRNaXNzaW9uSW5kZXg6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmN1cnJlbnRNaXNzaW9uSW5kZXgpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oTUlTU0lPTlMubGVuZ3RoIC0gMSwgbG9hZGVkLmN1cnJlbnRNaXNzaW9uSW5kZXgpKVxuICAgICAgICA6IDAsXG4gICAgfTtcbiAgICB0aGlzLnN0YXRlLmhpZ2hTY29yZSA9IHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlO1xuICAgIHRoaXMudXBkYXRlVGl0bGVCZXN0KCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IG9yYml0YWxfZm9ybXVsYV9zYXZlOiB0aGlzLnNhdmVEYXRhIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gICAgdGhpcy5sb2FkTWlzc2lvbigwKTtcbiAgICB0aGlzLmxhdW5jaHBhZC5yZXNpemUoKTtcbiAgICB0aGlzLnJlbmRlckFsbENoYXJ0cygpO1xuXG4gICAgdGhpcy5sYXN0VGltZXN0YW1wID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRNaXNzaW9uKCk6IE1pc3Npb25Db25maWcge1xuICAgIHJldHVybiBNSVNTSU9OU1t0aGlzLnN0YXRlLm1pc3Npb25JbmRleF0gPz8gTUlTU0lPTlNbMF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5lbHMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVscy5uZXh0TWlzc2lvbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuc3RhdGUubWlzc2lvbkluZGV4ICsgMSkgJSBNSVNTSU9OUy5sZW5ndGg7XG4gICAgICB0aGlzLmVscy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5sb2FkTWlzc2lvbihuZXh0SWR4KTtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbHMucmVwbGF5TWlzc2lvbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVscy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5sb2FkTWlzc2lvbih0aGlzLnN0YXRlLm1pc3Npb25JbmRleCk7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9KTtcblxuICAgIHRoaXMuZWxzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbHMuZm9ybXVsYVRvZ2dsZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudG9nZ2xlRHJhd2VyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVscy5kcmF3ZXJDbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudG9nZ2xlRHJhd2VyKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEZvcm11bGEgY2FyZCBjbGljayBoaWdobGlnaHRzIGNvcnJlc3BvbmRpbmcgc3RhZ2VcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLmZvcm11bGEtY2FyZCcpLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5mb3JtdWxhLWNhcmQnKS5mb3JFYWNoKChjKSA9PiBjLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodGVkJykpO1xuICAgICAgICBjYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZ2hsaWdodGVkJyk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIE1vYmlsZSB0YWJzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2JpbGUtdGFiJykuZm9yRWFjaCgodGFiKSA9PiB7XG4gICAgICB0YWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcih0YWIuZGF0YXNldC50YWIpIGFzIFN0YWdlSWQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuZm9jdXNNb2JpbGVTdGFnZShpZHgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy5lbHMuc2xpZGVyMHguYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLm9uU2xpZGVySW5wdXQoMCwgJ3gnLCBOdW1iZXIodGhpcy5lbHMuc2xpZGVyMHgudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLmVscy5zbGlkZXIxdjAuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLm9uU2xpZGVySW5wdXQoMSwgJ3YwJywgTnVtYmVyKHRoaXMuZWxzLnNsaWRlcjF2MC52YWx1ZSkpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxzLnNsaWRlcjJyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5vblNsaWRlcklucHV0KDIsICdyJywgTnVtYmVyKHRoaXMuZWxzLnNsaWRlcjJyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5lbHMuc2xpZGVyMmguYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLm9uU2xpZGVySW5wdXQoMiwgJ2gnLCBOdW1iZXIodGhpcy5lbHMuc2xpZGVyMmgudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLmVscy5zbGlkZXIzcy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMub25TbGlkZXJJbnB1dCgzLCAnc3RhdCcsIE51bWJlcih0aGlzLmVscy5zbGlkZXIzcy52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgLy8gTnVkZ2UgKy8tIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm51ZGdlLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCByYXcgPSBidG4uZGF0YXNldC5udWRnZTtcbiAgICAgICAgaWYgKCFyYXcpIHJldHVybjtcbiAgICAgICAgY29uc3QgW3RhcmdldCwgZGVsdGFTdHJdID0gcmF3LnNwbGl0KCc6Jyk7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gTnVtYmVyKGRlbHRhU3RyKTtcbiAgICAgICAgaWYgKHRhcmdldCA9PT0gJzAteCcgJiYgdGhpcy5zdGF0ZS5zdGFnZVN0YXR1c1swXSA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgICAgICB0aGlzLm51ZGdlU2xpZGVyKHRoaXMuZWxzLnNsaWRlcjB4LCBkZWx0YSwgMCwgJ3gnKTtcbiAgICAgICAgfSBlbHNlIGlmICh0YXJnZXQgPT09ICcxLXYwJyAmJiB0aGlzLnN0YXRlLnN0YWdlU3RhdHVzWzFdID09PSAnYWN0aXZlJykge1xuICAgICAgICAgIHRoaXMubnVkZ2VTbGlkZXIodGhpcy5lbHMuc2xpZGVyMXYwLCBkZWx0YSwgMSwgJ3YwJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGFyZ2V0ID09PSAnMi1yJyAmJiB0aGlzLnN0YXRlLnN0YWdlU3RhdHVzWzJdID09PSAnYWN0aXZlJykge1xuICAgICAgICAgIHRoaXMubnVkZ2VTbGlkZXIodGhpcy5lbHMuc2xpZGVyMnIsIGRlbHRhLCAyLCAncicpO1xuICAgICAgICB9IGVsc2UgaWYgKHRhcmdldCA9PT0gJzItaCcgJiYgdGhpcy5zdGF0ZS5zdGFnZVN0YXR1c1syXSA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgICAgICB0aGlzLm51ZGdlU2xpZGVyKHRoaXMuZWxzLnNsaWRlcjJoLCBkZWx0YSwgMiwgJ2gnKTtcbiAgICAgICAgfSBlbHNlIGlmICh0YXJnZXQgPT09ICczLXMnICYmIHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXNbM10gPT09ICdhY3RpdmUnKSB7XG4gICAgICAgICAgdGhpcy5udWRnZVNsaWRlcih0aGlzLmVscy5zbGlkZXIzcywgZGVsdGEsIDMsICdzdGF0Jyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gVmVyaWZ5IGJ1dHRvbnNcbiAgICB0aGlzLmVscy52ZXJpZnlCdG5zLmZvckVhY2goKGJ0biwgaWR4KSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy52ZXJpZnlTdGFnZShpZHggYXMgU3RhZ2VJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnZicgfHwgZS5rZXkgPT09ICdGJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudG9nZ2xlRHJhd2VyKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiB0aGlzLnN0YXRlLmRyYXdlck9wZW4pIHtcbiAgICAgICAgdGhpcy50b2dnbGVEcmF3ZXIoZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIHRoaXMudmVyaWZ5U3RhZ2UodGhpcy5zdGF0ZS5hY3RpdmVTdGFnZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5sYXVuY2hwYWQucmVzaXplKCk7XG4gICAgICB0aGlzLnJlbmRlckFsbENoYXJ0cygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEZyb21UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ29uLXRpdGxlJyk7XG4gICAgdGhpcy5lbHMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGF1bmNocGFkLnJlc2l6ZSgpO1xuICAgIHRoaXMucmVuZGVyQWxsQ2hhcnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5lbHMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUaXRsZUJlc3QoKTogdm9pZCB7XG4gICAgdGhpcy5lbHMudGl0bGVCZXN0TGluZS50ZXh0Q29udGVudCA9XG4gICAgICBgTUlTU0lPTlMgQ0xFQVJFRDogJHt0aGlzLnNhdmVEYXRhLm1pc3Npb25zQ2xlYXJlZH0gIHwgIEhJR0ggU0NPUkU6ICR7dGhpcy5zYXZlRGF0YS5oaWdoU2NvcmV9YDtcbiAgfVxuXG4gIHByaXZhdGUgbnVkZ2VTbGlkZXIoXG4gICAgaW5wdXQ6IEhUTUxJbnB1dEVsZW1lbnQsXG4gICAgZGVsdGE6IG51bWJlcixcbiAgICBzdGFnZTogU3RhZ2VJZCxcbiAgICBrZXk6ICd4JyB8ICd2MCcgfCAncicgfCAnaCcgfCAnc3RhdCdcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbWluID0gTnVtYmVyKGlucHV0Lm1pbik7XG4gICAgY29uc3QgbWF4ID0gTnVtYmVyKGlucHV0Lm1heCk7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCBOdW1iZXIoaW5wdXQudmFsdWUpICsgZGVsdGEpKTtcbiAgICBpbnB1dC52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICB0aGlzLm9uU2xpZGVySW5wdXQoc3RhZ2UsIGtleSwgbmV4dCk7XG4gIH1cblxuICBzZXRTbGlkZXJWYWx1ZShzdGFnZTogU3RhZ2VJZCwga2V5OiAneCcgfCAndjAnIHwgJ3InIHwgJ2gnIHwgJ3N0YXQnLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGtleSA9PT0gJ3gnKSB0aGlzLmVscy5zbGlkZXIweC52YWx1ZSA9IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKGtleSA9PT0gJ3YwJykgdGhpcy5lbHMuc2xpZGVyMXYwLnZhbHVlID0gU3RyaW5nKHZhbHVlKTtcbiAgICBpZiAoa2V5ID09PSAncicpIHRoaXMuZWxzLnNsaWRlcjJyLnZhbHVlID0gU3RyaW5nKHZhbHVlKTtcbiAgICBpZiAoa2V5ID09PSAnaCcpIHRoaXMuZWxzLnNsaWRlcjJoLnZhbHVlID0gU3RyaW5nKHZhbHVlKTtcbiAgICBpZiAoa2V5ID09PSAnc3RhdCcpIHRoaXMuZWxzLnNsaWRlcjNzLnZhbHVlID0gU3RyaW5nKHZhbHVlKTtcbiAgICB0aGlzLm9uU2xpZGVySW5wdXQoc3RhZ2UsIGtleSwgdmFsdWUsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblNsaWRlcklucHV0KFxuICAgIHN0YWdlOiBTdGFnZUlkLFxuICAgIGtleTogJ3gnIHwgJ3YwJyB8ICdyJyB8ICdoJyB8ICdzdGF0JyxcbiAgICB2YWw6IG51bWJlcixcbiAgICBzaWxlbnQgPSBmYWxzZVxuICApOiB2b2lkIHtcbiAgICBpZiAoIXNpbGVudCkge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljaygpO1xuICAgIH1cbiAgICB0aGlzLnN0YXRlLnBsYXllcltrZXldID0gdmFsO1xuICAgIHRoaXMucmVmcmVzaFBhbmVsUmVhZG91dHMoKTtcbiAgICB0aGlzLnJlbmRlclN0YWdlQ2hhcnQoc3RhZ2UpO1xuICB9XG5cbiAgdG9nZ2xlRHJhd2VyKGZvcmNlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSB0eXBlb2YgZm9yY2UgPT09ICdib29sZWFuJyA/IGZvcmNlIDogIXRoaXMuc3RhdGUuZHJhd2VyT3BlbjtcbiAgICB0aGlzLnN0YXRlLmRyYXdlck9wZW4gPSBuZXh0O1xuICAgIHRoaXMuZWxzLmZvcm11bGFEcmF3ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnb3BlbicsIG5leHQpO1xuICAgIHRoaXMuZWxzLmZvcm11bGFUb2dnbGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnb3BlbicsIG5leHQpO1xuICAgIHRoaXMuYXVkaW8ucGxheURyYXdlcigpO1xuXG4gICAgLy8gSGlnaGxpZ2h0IGFjdGl2ZSBzdGFnZSBmb3JtdWxhIGF1dG9tYXRpY2FsbHlcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLmZvcm11bGEtY2FyZCcpLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaGxpZ2h0ZWQnLCBOdW1iZXIoY2FyZC5kYXRhc2V0LmZvcm11bGFTdGFnZSkgPT09IHRoaXMuc3RhdGUuYWN0aXZlU3RhZ2UpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmb2N1c01vYmlsZVN0YWdlKHN0YWdlOiBTdGFnZUlkKTogdm9pZCB7XG4gICAgdGhpcy5tb2JpbGVGb2N1c2VkU3RhZ2UgPSBzdGFnZTtcbiAgICB0aGlzLmVscy5wYW5lbHMuZm9yRWFjaCgocCwgaSkgPT4ge1xuICAgICAgcC5jbGFzc0xpc3QudG9nZ2xlKCdtb2JpbGUtZm9jdXNlZCcsIGkgPT09IHN0YWdlKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1vYmlsZS10YWInKS5mb3JFYWNoKCh0YWIsIGkpID0+IHtcbiAgICAgIHRhYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpID09PSBzdGFnZSk7XG4gICAgfSk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMucmVuZGVyU3RhZ2VDaGFydChzdGFnZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRMb2codGFnOiBzdHJpbmcsIG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ3N5cycgfCAnb2snIHwgJ2Vycm9yJyA9ICdzeXMnKTogdm9pZCB7XG4gICAgdGhpcy5lbHMubG9nVGFnLnRleHRDb250ZW50ID0gdGFnO1xuICAgIHRoaXMuZWxzLmxvZ01lc3NhZ2UudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZWxzLnRlbGVtZXRyeUxvZy5jbGFzc0xpc3QucmVtb3ZlKCdvaycsICdlcnJvcicpO1xuICAgIGlmICh0b25lID09PSAnb2snKSB0aGlzLmVscy50ZWxlbWV0cnlMb2cuY2xhc3NMaXN0LmFkZCgnb2snKTtcbiAgICBpZiAodG9uZSA9PT0gJ2Vycm9yJykgdGhpcy5lbHMudGVsZW1ldHJ5TG9nLmNsYXNzTGlzdC5hZGQoJ2Vycm9yJyk7XG4gIH1cblxuICBsb2FkTWlzc2lvbihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IE1JU1NJT05TW2luZGV4ICUgTUlTU0lPTlMubGVuZ3RoXTtcbiAgICB0aGlzLnN0YXRlLm1pc3Npb25JbmRleCA9IG0uaW5kZXg7XG4gICAgdGhpcy5zdGF0ZS5taXNzaW9uQ29kZSA9IG0uY29kZU5hbWU7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVTdGFnZSA9IDA7XG4gICAgdGhpcy5zdGF0ZS5zdGFnZVN0YXR1cyA9IFsnYWN0aXZlJywgJ2xvY2tlZCcsICdsb2NrZWQnLCAnbG9ja2VkJ107XG4gICAgdGhpcy5zdGF0ZS5zY29yZSA9IDA7XG4gICAgdGhpcy5zdGF0ZS5hdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5lcnJvcnMgPSAwO1xuICAgIHRoaXMuc3RhdGUubGF1bmNoUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMubWlzc2lvbkVsYXBzZWQgPSAwO1xuXG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICB4OiBtLnN0YWdlMS5zdGFydFgsXG4gICAgICB2MDogbS5zdGFnZTIuc3RhcnRWMCxcbiAgICAgIHI6IG0uc3RhZ2UzLnN0YXJ0UixcbiAgICAgIGg6IG0uc3RhZ2UzLnN0YXJ0SCxcbiAgICAgIHN0YXQ6IG0uc3RhZ2U0LnN0YXJ0VmFsLFxuICAgIH07XG5cbiAgICAvLyBDb25maWd1cmUgc2xpZGVyc1xuICAgIHRoaXMuZWxzLnNsaWRlcjB4Lm1pbiA9IFN0cmluZyhtLnN0YWdlMS5taW5YKTtcbiAgICB0aGlzLmVscy5zbGlkZXIweC5tYXggPSBTdHJpbmcobS5zdGFnZTEubWF4WCk7XG4gICAgdGhpcy5lbHMuc2xpZGVyMHgudmFsdWUgPSBTdHJpbmcobS5zdGFnZTEuc3RhcnRYKTtcblxuICAgIHRoaXMuZWxzLnNsaWRlcjF2MC5taW4gPSBTdHJpbmcobS5zdGFnZTIubWluVjApO1xuICAgIHRoaXMuZWxzLnNsaWRlcjF2MC5tYXggPSBTdHJpbmcobS5zdGFnZTIubWF4VjApO1xuICAgIHRoaXMuZWxzLnNsaWRlcjF2MC5zdGVwID0gU3RyaW5nKG0uc3RhZ2UyLnN0ZXBWMCk7XG4gICAgdGhpcy5lbHMuc2xpZGVyMXYwLnZhbHVlID0gU3RyaW5nKG0uc3RhZ2UyLnN0YXJ0VjApO1xuXG4gICAgdGhpcy5lbHMuc2xpZGVyMnIubWluID0gU3RyaW5nKG0uc3RhZ2UzLm1pblIpO1xuICAgIHRoaXMuZWxzLnNsaWRlcjJyLm1heCA9IFN0cmluZyhtLnN0YWdlMy5tYXhSKTtcbiAgICB0aGlzLmVscy5zbGlkZXIyci52YWx1ZSA9IFN0cmluZyhtLnN0YWdlMy5zdGFydFIpO1xuXG4gICAgdGhpcy5lbHMuc2xpZGVyMmgubWluID0gU3RyaW5nKG0uc3RhZ2UzLm1pbkgpO1xuICAgIHRoaXMuZWxzLnNsaWRlcjJoLm1heCA9IFN0cmluZyhtLnN0YWdlMy5tYXhIKTtcbiAgICB0aGlzLmVscy5zbGlkZXIyaC52YWx1ZSA9IFN0cmluZyhtLnN0YWdlMy5zdGFydEgpO1xuXG4gICAgdGhpcy5lbHMuc2xpZGVyM3MubWluID0gU3RyaW5nKG0uc3RhZ2U0Lm1pblZhbCk7XG4gICAgdGhpcy5lbHMuc2xpZGVyM3MubWF4ID0gU3RyaW5nKG0uc3RhZ2U0Lm1heFZhbCk7XG4gICAgdGhpcy5lbHMuc2xpZGVyM3MudmFsdWUgPSBTdHJpbmcobS5zdGFnZTQuc3RhcnRWYWwpO1xuXG4gICAgY29uc3QgbWV0cmljQ2FwID0gbS5zdGFnZTQubWV0cmljLnRvVXBwZXJDYXNlKCk7XG4gICAgdGhpcy5lbHMubGFiZWwzU3RhdC50ZXh0Q29udGVudCA9IGBUYXJnZXQgJHttZXRyaWNDYXB9ICgke20uc3RhZ2U0LnVuaXR9KWA7XG4gICAgdGhpcy5lbHMucGluMy50ZXh0Q29udGVudCA9XG4gICAgICBtLnN0YWdlNC5tZXRyaWMgPT09ICdtZWFuJ1xuICAgICAgICA/ICdNZWFuID0gXHUwM0EzeCAvIG4nXG4gICAgICAgIDogbS5zdGFnZTQubWV0cmljID09PSAnbWVkaWFuJ1xuICAgICAgICAgID8gJ01lZGlhbiA9IE1pZGRsZSAoU29ydGVkKSdcbiAgICAgICAgICA6ICdSYW5nZSA9IE1heCAtIE1pbic7XG5cbiAgICAvLyBSZXNldCBkZWNrIGFlc3RoZXRpY3NcbiAgICB0aGlzLmVscy5jb25zb2xlRGVjay5jbGFzc0xpc3QucmVtb3ZlKCdhbGwtZ3JlZW4nKTtcbiAgICB0aGlzLmVscy5sYXVuY2hwYWRGcmFtZS5jbGFzc0xpc3QucmVtb3ZlKCdyZWFkeS1ncmVlbicpO1xuICAgIHRoaXMuZWxzLmdsb2JhbFN0YXR1c0RvdC5jbGFzc0xpc3QucmVtb3ZlKCdncmVlbicpO1xuICAgIHRoaXMuZWxzLnBhZFN0YXR1c0JhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ2dyZWVuJyk7XG4gICAgdGhpcy5lbHMucGFkU3RhdHVzQmFkZ2UudGV4dENvbnRlbnQgPSAnUEFELTA0IC8vIFBSRS1GTElHSFQnO1xuICAgIHRoaXMuZWxzLnBhZE1pc3Npb25CYWRnZS50ZXh0Q29udGVudCA9IGBNJHttLmluZGV4ICsgMX0gLyAke01JU1NJT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxzLm1pc3Npb25IZWFkZXJOYW1lLnRleHRDb250ZW50ID0gYE1JU1NJT04gMCR7bS5pbmRleCArIDF9OiAke20uY29kZU5hbWV9YDtcblxuICAgIHRoaXMubGF1bmNocGFkLnJlc2V0Rm9yTWlzc2lvbigpO1xuICAgIHRoaXMubGF1bmNocGFkLnNldFN0YWdlU3RhdHVzKHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXMpO1xuXG4gICAgdGhpcy5yZWZyZXNoUGFuZWxCcmllZnMoKTtcbiAgICB0aGlzLnJlZnJlc2hTdGFnZUxvY2tzKCk7XG4gICAgdGhpcy5yZWZyZXNoUGFuZWxSZWFkb3V0cygpO1xuICAgIHRoaXMuZm9jdXNNb2JpbGVTdGFnZSgwKTtcbiAgICB0aGlzLnNldExvZygnU1lTJywgYE1pc3Npb24gJHttLmNvZGVOYW1lfSByZWFkeS4gU29sdmUgU3RhZ2UgMSB1c2luZyB5ID0gbXggKyBiLmAsICdzeXMnKTtcbiAgICB0aGlzLnJlbmRlckFsbENoYXJ0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoUGFuZWxCcmllZnMoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIGNvbnN0IHMxRG9uZSA9IHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXNbMF0gPT09ICd2ZXJpZmllZCc7XG4gICAgY29uc3QgczJEb25lID0gdGhpcy5zdGF0ZS5zdGFnZVN0YXR1c1sxXSA9PT0gJ3ZlcmlmaWVkJztcbiAgICBjb25zdCBzM0RvbmUgPSB0aGlzLnN0YXRlLnN0YWdlU3RhdHVzWzJdID09PSAndmVyaWZpZWQnO1xuXG4gICAgdGhpcy5lbHMuYnJpZWZzWzBdLmlubmVySFRNTCA9XG4gICAgICBgQnVkZ2V0IDxzdHJvbmc+JCR7bS5zdGFnZTEuYnVkZ2V0Q2FwLnRvTG9jYWxlU3RyaW5nKCl9PC9zdHJvbmc+IHwgUGFkIGZlZSBiID0gPHN0cm9uZz4kJHttLnN0YWdlMS5maXhlZEZlZS50b0xvY2FsZVN0cmluZygpfTwvc3Ryb25nPiB8IFJhdGUgbSA9IDxzdHJvbmc+JCR7bS5zdGFnZTEucmF0ZVBlcktnfS9rZzwvc3Ryb25nPi4gU29sdmUgZm9yIG1hc3MgPHN0cm9uZz54PC9zdHJvbmc+LmA7XG5cbiAgICB0aGlzLmVscy5icmllZnNbMV0uaW5uZXJIVE1MID0gczFEb25lXG4gICAgICA/IGA8c3BhbiBjbGFzcz1cImNoYWluLXRhZ1wiPkZST00gUzE6ICR7bS5zdGFnZTEudGFyZ2V0TWFzc31rZzwvc3Bhbj5SZWFjaCA8c3Ryb25nPmgoJHttLnN0YWdlMi5jaGVja1RpbWV9KSA9ICR7bS5zdGFnZTIudGFyZ2V0SGVpZ2h0fSBmdDwvc3Ryb25nPiBmcm9tIHBhZCA8c3Ryb25nPmhcdTIwODAgPSAke20uc3RhZ2UyLnBhZEhlaWdodH0gZnQ8L3N0cm9uZz4uIFNvbHZlIGZvciA8c3Ryb25nPnZcdTIwODA8L3N0cm9uZz4uYFxuICAgICAgOiBgQXdhaXRpbmcgdmVyaWZpZWQgcGF5bG9hZCBtYXNzIGZyb20gU3RhZ2UgMSB0byBjb21wdXRlIHJlcXVpcmVkIGJ1cm4gdmVsb2NpdHkgPHN0cm9uZz52XHUyMDgwPC9zdHJvbmc+LmA7XG5cbiAgICB0aGlzLmVscy5icmllZnNbMl0uaW5uZXJIVE1MID0gczJEb25lXG4gICAgICA/IGA8c3BhbiBjbGFzcz1cImNoYWluLXRhZ1wiPkZST00gUzI6ICR7bS5zdGFnZTIudGFyZ2V0VjB9IGZ0L3M8L3NwYW4+VGFyZ2V0IGN5bGluZGVyIHZvbHVtZSA8c3Ryb25nPlYgPSAke20uc3RhZ2UzLnRhcmdldFZvbHVtZX0gZnRcdTAwQjM8L3N0cm9uZz4uIEFkanVzdCA8c3Ryb25nPnI8L3N0cm9uZz4gYW5kIDxzdHJvbmc+aDwvc3Ryb25nPi5gXG4gICAgICA6IGBBd2FpdGluZyB2ZXJpZmllZCBsYXVuY2ggdmVsb2NpdHkgZnJvbSBTdGFnZSAyIHRvIHNpemUgY3lsaW5kcmljYWwgZnVlbCB0YW5rIHZvbHVtZSA8c3Ryb25nPlY8L3N0cm9uZz4uYDtcblxuICAgIHRoaXMuZWxzLmJyaWVmc1szXS5pbm5lckhUTUwgPSBzM0RvbmVcbiAgICAgID8gYDxzcGFuIGNsYXNzPVwiY2hhaW4tdGFnXCI+RlJPTSBTMzogJHttLnN0YWdlMy50YXJnZXRWb2x1bWV9IGZ0XHUwMEIzPC9zcGFuPlJlYWRpbmdzICgke20uc3RhZ2U0LnVuaXR9KTogPHN0cm9uZz5bJHttLnN0YWdlNC5yZWFkaW5ncy5qb2luKCcsICcpfV08L3N0cm9uZz4uIFZlcmlmeSB0aGUgPHN0cm9uZz4ke20uc3RhZ2U0Lm1ldHJpYy50b1VwcGVyQ2FzZSgpfTwvc3Ryb25nPi5gXG4gICAgICA6IGBBd2FpdGluZyBmdWVsIGxvYWQgZnJvbSBTdGFnZSAzIHRvIHJ1biBzdGF0aXN0aWNhbCBzZW5zb3IgUUEgYmVmb3JlIGxpZnRvZmYuYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFN0YWdlTG9ja3MoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdHVzZXMgPSB0aGlzLnN0YXRlLnN0YWdlU3RhdHVzO1xuXG4gICAgc3RhdHVzZXMuZm9yRWFjaCgoc3QsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcGFuZWwgPSB0aGlzLmVscy5wYW5lbHNbaWR4XTtcbiAgICAgIHBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2xvY2tlZCcsICdhY3RpdmUnLCAndmVyaWZpZWQnKTtcbiAgICAgIHBhbmVsLmNsYXNzTGlzdC5hZGQoc3QpO1xuXG4gICAgICBjb25zdCBjaGlwID0gdGhpcy5lbHMuc3RhdHVzZXNbaWR4XTtcbiAgICAgIGNoaXAudGV4dENvbnRlbnQgPSBzdCA9PT0gJ3ZlcmlmaWVkJyA/ICdWRVJJRklFRCcgOiBzdCA9PT0gJ2FjdGl2ZScgPyAnQUNUSVZFJyA6ICdMT0NLRUQnO1xuXG4gICAgICBjb25zdCBidG4gPSB0aGlzLmVscy52ZXJpZnlCdG5zW2lkeF07XG4gICAgICBidG4uZGlzYWJsZWQgPSBzdCAhPT0gJ2FjdGl2ZSc7XG4gICAgICBpZiAoc3QgPT09ICd2ZXJpZmllZCcpIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ0xPQ0tFRCBcdTI3MTMnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gaWR4ID09PSAzID8gJ0NMRUFSIEZPUiBMSUZUT0ZGJyA6IGBWRVJJRlkgU1RBR0UgJHtpZHggKyAxfWA7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTbGlkZXIgJiBudWRnZSBlbmFibGVtZW50XG4gICAgY29uc3Qgc2V0SW5wdXRzRW5hYmxlZCA9IChzdGFnZUlkeDogU3RhZ2VJZCwgZW5hYmxlZDogYm9vbGVhbikgPT4ge1xuICAgICAgY29uc3QgcGFuZWwgPSB0aGlzLmVscy5wYW5lbHNbc3RhZ2VJZHhdO1xuICAgICAgcGFuZWwucXVlcnlTZWxlY3RvckFsbDxIVE1MSW5wdXRFbGVtZW50PignaW5wdXRbdHlwZT1cInJhbmdlXCJdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgICAgZWwuZGlzYWJsZWQgPSAhZW5hYmxlZDtcbiAgICAgIH0pO1xuICAgICAgcGFuZWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5udWRnZS1idG4nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgICBlbC5kaXNhYmxlZCA9ICFlbmFibGVkO1xuICAgICAgfSk7XG4gICAgfTtcblxuICAgIChbMCwgMSwgMiwgM10gYXMgU3RhZ2VJZFtdKS5mb3JFYWNoKChpZCkgPT4ge1xuICAgICAgc2V0SW5wdXRzRW5hYmxlZChpZCwgc3RhdHVzZXNbaWRdID09PSAnYWN0aXZlJyk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3AgTEVEcyAmIG1vYmlsZSB0YWJzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5zdGFnZS1sZWQnKS5mb3JFYWNoKChsZWQpID0+IHtcbiAgICAgIGNvbnN0IGkgPSBOdW1iZXIobGVkLmRhdGFzZXQuc3RhZ2UpIGFzIFN0YWdlSWQ7XG4gICAgICBsZWQuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJywgJ3ZlcmlmaWVkJyk7XG4gICAgICBpZiAoc3RhdHVzZXNbaV0gPT09ICdhY3RpdmUnKSBsZWQuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAoc3RhdHVzZXNbaV0gPT09ICd2ZXJpZmllZCcpIGxlZC5jbGFzc0xpc3QuYWRkKCd2ZXJpZmllZCcpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2JpbGUtdGFiJykuZm9yRWFjaCgodGFiKSA9PiB7XG4gICAgICBjb25zdCBpID0gTnVtYmVyKHRhYi5kYXRhc2V0LnRhYikgYXMgU3RhZ2VJZDtcbiAgICAgIHRhYi5jbGFzc0xpc3QudG9nZ2xlKCd2ZXJpZmllZCcsIHN0YXR1c2VzW2ldID09PSAndmVyaWZpZWQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxzLnNjb3JlUGlsbC50ZXh0Q29udGVudCA9IGBQVFMgJHt0aGlzLnN0YXRlLnNjb3JlfWA7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hQYW5lbFJlYWRvdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLmdldE1pc3Npb24oKTtcbiAgICBjb25zdCBwID0gdGhpcy5zdGF0ZS5wbGF5ZXI7XG5cbiAgICAvLyBTdGFnZSAxXG4gICAgY29uc3QgY29zdCA9IGNvbXB1dGVMaW5lYXJDb3N0KG0uc3RhZ2UxLnJhdGVQZXJLZywgcC54LCBtLnN0YWdlMS5maXhlZEZlZSk7XG4gICAgdGhpcy5lbHMudmFsMHgudGV4dENvbnRlbnQgPSBgJHtwLnh9IGtnYDtcbiAgICB0aGlzLmVscy5vdXRwdXRzWzBdLmlubmVySFRNTCA9IGBDb3N0IHk6IDxiPiQke2Nvc3QudG9Mb2NhbGVTdHJpbmcoKX08L2I+YDtcblxuICAgIC8vIFN0YWdlIDJcbiAgICBjb25zdCBhbHQgPSBjb21wdXRlUXVhZHJhdGljSGVpZ2h0KG0uc3RhZ2UyLmNoZWNrVGltZSwgcC52MCwgbS5zdGFnZTIucGFkSGVpZ2h0KTtcbiAgICB0aGlzLmVscy52YWwxdjAudGV4dENvbnRlbnQgPSBgJHtwLnYwfSBmdC9zYDtcbiAgICB0aGlzLmVscy5vdXRwdXRzWzFdLmlubmVySFRNTCA9XG4gICAgICB0aGlzLnN0YXRlLnN0YWdlU3RhdHVzWzFdID09PSAnbG9ja2VkJ1xuICAgICAgICA/IGBIZWlnaHQgaCh0KTogPGI+LS0gZnQ8L2I+YFxuICAgICAgICA6IGBoKCR7bS5zdGFnZTIuY2hlY2tUaW1lfSk6IDxiPiR7YWx0fSBmdDwvYj5gO1xuXG4gICAgLy8gU3RhZ2UgM1xuICAgIGNvbnN0IHZvbCA9IGNvbXB1dGVDeWxpbmRlclZvbHVtZShwLnIsIHAuaCk7XG4gICAgdGhpcy5lbHMudmFsMnIudGV4dENvbnRlbnQgPSBgJHtwLnJ9IGZ0YDtcbiAgICB0aGlzLmVscy52YWwyaC50ZXh0Q29udGVudCA9IGAke3AuaH0gZnRgO1xuICAgIHRoaXMuZWxzLm91dHB1dHNbMl0uaW5uZXJIVE1MID1cbiAgICAgIHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXNbMl0gPT09ICdsb2NrZWQnXG4gICAgICAgID8gYFRhbmsgVm9sIFY6IDxiPi0tIGZ0XHUwMEIzPC9iPmBcbiAgICAgICAgOiBgVGFuayBWb2wgVjogPGI+JHt2b2wudG9GaXhlZCgyKX0gZnRcdTAwQjM8L2I+YDtcblxuICAgIC8vIFN0YWdlIDRcbiAgICB0aGlzLmVscy52YWwzcy50ZXh0Q29udGVudCA9IGAke3Auc3RhdH0gJHttLnN0YWdlNC51bml0fWA7XG4gICAgdGhpcy5lbHMub3V0cHV0c1szXS5pbm5lckhUTUwgPVxuICAgICAgdGhpcy5zdGF0ZS5zdGFnZVN0YXR1c1szXSA9PT0gJ2xvY2tlZCdcbiAgICAgICAgPyBgUUEgU3RhdHVzOiA8Yj5QRU5ESU5HPC9iPmBcbiAgICAgICAgOiB0aGlzLnN0YXRlLnN0YWdlU3RhdHVzWzNdID09PSAndmVyaWZpZWQnXG4gICAgICAgICAgPyBgUUEgU3RhdHVzOiA8Yj5DTEVBUkVEPC9iPmBcbiAgICAgICAgICA6IGBEaWFsZWQgJHttLnN0YWdlNC5tZXRyaWMudG9VcHBlckNhc2UoKX06IDxiPiR7cC5zdGF0fTwvYj5gO1xuXG4gICAgLy8gUGFkIEhVRCByZWFkb3V0c1xuICAgIHRoaXMuZWxzLnBhZFZhbE1hc3MudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zdGF0ZS5zdGFnZVN0YXR1c1swXSA9PT0gJ3ZlcmlmaWVkJyA/IGAke20uc3RhZ2UxLnRhcmdldE1hc3N9IGtnYCA6ICctLSBrZyc7XG4gICAgdGhpcy5lbHMucGFkVmFsVmVsLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXNbMV0gPT09ICd2ZXJpZmllZCcgPyBgJHttLnN0YWdlMi50YXJnZXRWMH0gZnQvc2AgOiAnLS0gZnQvcyc7XG4gICAgdGhpcy5lbHMucGFkVmFsVm9sLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXNbMl0gPT09ICd2ZXJpZmllZCcgPyBgJHttLnN0YWdlMy50YXJnZXRWb2x1bWV9IGZ0XHUwMEIzYCA6ICctLSBmdFx1MDBCMyc7XG4gICAgdGhpcy5lbHMucGFkVmFsUWEudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zdGF0ZS5zdGFnZVN0YXR1c1szXSA9PT0gJ3ZlcmlmaWVkJyA/ICdHTyEnIDogJ1dBSVQnO1xuICB9XG5cbiAgdmVyaWZ5U3RhZ2Uoc3RhZ2U6IFN0YWdlSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnN0YXRlLnN0YWdlU3RhdHVzW3N0YWdlXSAhPT0gJ2FjdGl2ZScpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IG0gPSB0aGlzLmdldE1pc3Npb24oKTtcbiAgICBjb25zdCBwID0gdGhpcy5zdGF0ZS5wbGF5ZXI7XG4gICAgdGhpcy5zdGF0ZS5hdHRlbXB0cyArPSAxO1xuXG4gICAgbGV0IG9rID0gZmFsc2U7XG4gICAgbGV0IGVycm9ySGludCA9ICcnO1xuXG4gICAgaWYgKHN0YWdlID09PSAwKSB7XG4gICAgICBvayA9IE1hdGguYWJzKHAueCAtIG0uc3RhZ2UxLnRhcmdldE1hc3MpIDwgMC4wMTtcbiAgICAgIGlmICghb2spIHtcbiAgICAgICAgY29uc3QgY3VyQ29zdCA9IGNvbXB1dGVMaW5lYXJDb3N0KG0uc3RhZ2UxLnJhdGVQZXJLZywgcC54LCBtLnN0YWdlMS5maXhlZEZlZSk7XG4gICAgICAgIGVycm9ySGludCA9IGBDb3N0ICQke2N1ckNvc3QudG9Mb2NhbGVTdHJpbmcoKX0gXHUyMjYwICQke20uc3RhZ2UxLmJ1ZGdldENhcC50b0xvY2FsZVN0cmluZygpfS4gRm9ybXVsYSByZXNldCBcdTIwMTQgdHJ5IHggPSAoeSAtIGIpIC8gbS5gO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3RhZ2UgPT09IDEpIHtcbiAgICAgIG9rID0gTWF0aC5hYnMocC52MCAtIG0uc3RhZ2UyLnRhcmdldFYwKSA8IDAuMDE7XG4gICAgICBpZiAoIW9rKSB7XG4gICAgICAgIGNvbnN0IGN1ckggPSBjb21wdXRlUXVhZHJhdGljSGVpZ2h0KG0uc3RhZ2UyLmNoZWNrVGltZSwgcC52MCwgbS5zdGFnZTIucGFkSGVpZ2h0KTtcbiAgICAgICAgZXJyb3JIaW50ID0gYGgoJHttLnN0YWdlMi5jaGVja1RpbWV9KSA9ICR7Y3VySH0gZnQgXHUyMjYwICR7bS5zdGFnZTIudGFyZ2V0SGVpZ2h0fSBmdC4gRm9ybXVsYSByZXNldCBcdTIwMTQgY2hlY2sgdlx1MjA4MCA9IChoKHQpICsgMTZ0XHUwMEIyIC0gaFx1MjA4MCkgLyB0LmA7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzdGFnZSA9PT0gMikge1xuICAgICAgY29uc3Qgdm9sID0gY29tcHV0ZUN5bGluZGVyVm9sdW1lKHAuciwgcC5oKTtcbiAgICAgIGNvbnN0IGRpZmZQY3QgPSBNYXRoLmFicyh2b2wgLSBtLnN0YWdlMy50YXJnZXRWb2x1bWUpIC8gbS5zdGFnZTMudGFyZ2V0Vm9sdW1lO1xuICAgICAgb2sgPSBkaWZmUGN0IDw9IG0uc3RhZ2UzLnRvbGVyYW5jZVBjdDtcbiAgICAgIGlmICghb2spIHtcbiAgICAgICAgZXJyb3JIaW50ID0gYFZvbHVtZSAke3ZvbC50b0ZpeGVkKDIpfSBmdFx1MDBCMyBcdTIyNjAgJHttLnN0YWdlMy50YXJnZXRWb2x1bWV9IGZ0XHUwMEIzLiBGb3JtdWxhIHJlc2V0IFx1MjAxNCBtYXRjaCBWID0gMy4xNCBcdTAwRDcgclx1MDBCMiBcdTAwRDcgaC5gO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3RhZ2UgPT09IDMpIHtcbiAgICAgIG9rID0gTWF0aC5hYnMocC5zdGF0IC0gbS5zdGFnZTQudGFyZ2V0VmFsdWUpIDwgMC4wMTtcbiAgICAgIGlmICghb2spIHtcbiAgICAgICAgZXJyb3JIaW50ID0gYFNlbnNvciAke20uc3RhZ2U0Lm1ldHJpYy50b1VwcGVyQ2FzZSgpfSBtaXNtYXRjaCAoJHtwLnN0YXR9ICR7bS5zdGFnZTQudW5pdH0pLiBGb3JtdWxhIHJlc2V0IFx1MjAxNCByZS1jaGVjayByZWFkaW5ncyBbJHttLnN0YWdlNC5yZWFkaW5ncy5qb2luKCcsICcpfV0uYDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAob2spIHtcbiAgICAgIHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXNbc3RhZ2VdID0gJ3ZlcmlmaWVkJztcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMjUwO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuZXJyb3JzID09PSAwKSB0aGlzLnN0YXRlLnNjb3JlICs9IDUwOyAvLyBwcmVjaXNpb24gYm9udXNcblxuICAgICAgaWYgKHN0YWdlIDwgMykge1xuICAgICAgICBjb25zdCBuZXh0U3RhZ2UgPSAoc3RhZ2UgKyAxKSBhcyBTdGFnZUlkO1xuICAgICAgICB0aGlzLnN0YXRlLmFjdGl2ZVN0YWdlID0gbmV4dFN0YWdlO1xuICAgICAgICB0aGlzLnN0YXRlLnN0YWdlU3RhdHVzW25leHRTdGFnZV0gPSAnYWN0aXZlJztcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5TG9jaygpO1xuICAgICAgICB0aGlzLnNldExvZygnTE9DSycsIGBTdGFnZSAke3N0YWdlICsgMX0gdmVyaWZpZWQhIENoYWluZWQgcGFyYW1ldGVycyB0cmFuc2ZlcnJlZCB0byBTdGFnZSAke25leHRTdGFnZSArIDF9LmAsICdvaycpO1xuICAgICAgICB0aGlzLmZvY3VzTW9iaWxlU3RhZ2UobmV4dFN0YWdlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckxhdW5jaFNlcXVlbmNlKCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMubGF1bmNocGFkLnNldFN0YWdlU3RhdHVzKHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXMpO1xuICAgICAgdGhpcy5yZWZyZXNoUGFuZWxCcmllZnMoKTtcbiAgICAgIHRoaXMucmVmcmVzaFN0YWdlTG9ja3MoKTtcbiAgICAgIHRoaXMucmVmcmVzaFBhbmVsUmVhZG91dHMoKTtcbiAgICAgIHRoaXMucmVuZGVyQWxsQ2hhcnRzKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBGYWlsdXJlIC0+IEluc3RhbnQgRm9ybXVsYSBSZXNldCB3aXRoIHNoYWtlICYgY2xlYXIgZGlhZ25vc3RpYyBmZWVkYmFja1xuICAgIHRoaXMuc3RhdGUuZXJyb3JzICs9IDE7XG4gICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICB0aGlzLnNldExvZygnRVJSJywgZXJyb3JIaW50LCAnZXJyb3InKTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5lbHMucGFuZWxzW3N0YWdlXTtcbiAgICBwYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdlcnJvci1zaGFrZScpO1xuICAgIHZvaWQgcGFuZWwub2Zmc2V0V2lkdGg7XG4gICAgcGFuZWwuY2xhc3NMaXN0LmFkZCgnZXJyb3Itc2hha2UnKTtcblxuICAgIGlmICh0aGlzLmVycm9yUmVzZXRUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmVycm9yUmVzZXRUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuZXJyb3JSZXNldFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgcGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnZXJyb3Itc2hha2UnKTtcbiAgICAgIHRoaXMucmVzZXRTdGFnZVNsaWRlcnMoc3RhZ2UpO1xuICAgICAgdGhpcy5lcnJvclJlc2V0VGltZXIgPSBudWxsO1xuICAgIH0sIDUyMCk7XG5cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0U3RhZ2VTbGlkZXJzKHN0YWdlOiBTdGFnZUlkKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIGlmIChzdGFnZSA9PT0gMCkge1xuICAgICAgdGhpcy5zZXRTbGlkZXJWYWx1ZSgwLCAneCcsIG0uc3RhZ2UxLnN0YXJ0WCk7XG4gICAgfSBlbHNlIGlmIChzdGFnZSA9PT0gMSkge1xuICAgICAgdGhpcy5zZXRTbGlkZXJWYWx1ZSgxLCAndjAnLCBtLnN0YWdlMi5zdGFydFYwKTtcbiAgICB9IGVsc2UgaWYgKHN0YWdlID09PSAyKSB7XG4gICAgICB0aGlzLnNldFNsaWRlclZhbHVlKDIsICdyJywgbS5zdGFnZTMuc3RhcnRSKTtcbiAgICAgIHRoaXMuc2V0U2xpZGVyVmFsdWUoMiwgJ2gnLCBtLnN0YWdlMy5zdGFydEgpO1xuICAgIH0gZWxzZSBpZiAoc3RhZ2UgPT09IDMpIHtcbiAgICAgIHRoaXMuc2V0U2xpZGVyVmFsdWUoMywgJ3N0YXQnLCBtLnN0YWdlNC5zdGFydFZhbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTGF1bmNoU2VxdWVuY2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnbGF1bmNoaW5nJztcbiAgICB0aGlzLnRvZ2dsZURyYXdlcihmYWxzZSk7XG4gICAgdGhpcy5lbHMuY29uc29sZURlY2suY2xhc3NMaXN0LmFkZCgnYWxsLWdyZWVuJyk7XG4gICAgdGhpcy5lbHMubGF1bmNocGFkRnJhbWUuY2xhc3NMaXN0LmFkZCgncmVhZHktZ3JlZW4nKTtcbiAgICB0aGlzLmVscy5nbG9iYWxTdGF0dXNEb3QuY2xhc3NMaXN0LmFkZCgnZ3JlZW4nKTtcbiAgICB0aGlzLmVscy5wYWRTdGF0dXNCYWRnZS5jbGFzc0xpc3QuYWRkKCdncmVlbicpO1xuICAgIHRoaXMuZWxzLnBhZFN0YXR1c0JhZGdlLnRleHRDb250ZW50ID0gJ1BBRC0wNCAvLyBBTEwgR1JFRU4gXHUyMDE0IExJRlRPRkYhJztcblxuICAgIHRoaXMuYXVkaW8ucGxheVZpY3RvcnkoKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB0aGlzLmF1ZGlvLnBsYXlMaWZ0b2ZmKCksIDM4MCk7XG4gICAgdGhpcy5zZXRMb2coJ0dPIScsICdBTEwgVEVMRU1FVFJZIEdSRUVOISBNYWluIGVuZ2luZSBpZ25pdGlvbiBcdTIwMTQgbGF1bmNoaW5nIG1pY3JvLXNhdGVsbGl0ZSBpbnRvIG9yYml0IScsICdvaycpO1xuXG4gICAgLy8gVXBkYXRlIHBlcnNpc3RlbnQgcmVjb3Jkc1xuICAgIGNvbnN0IGFjY3VyYWN5ID0gTWF0aC5tYXgoXG4gICAgICAyNSxcbiAgICAgIE1hdGgucm91bmQoKDQgLyBNYXRoLm1heCg0LCB0aGlzLnN0YXRlLmF0dGVtcHRzKSkgKiAxMDApXG4gICAgKTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IE1hdGgucm91bmQoYWNjdXJhY3kgKiAyKTtcbiAgICB0aGlzLnNhdmVEYXRhLm1pc3Npb25zQ2xlYXJlZCArPSAxO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zdGF0ZS5zY29yZTtcbiAgICB9XG4gICAgdGhpcy5zdGF0ZS5oaWdoU2NvcmUgPSB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnb3JiaXRhbF9mb3JtdWxhX3NhdmUnLCB0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnVwZGF0ZVRpdGxlQmVzdCgpO1xuXG4gICAgdGhpcy5sYXVuY2hwYWQuc3RhcnRMYXVuY2goKCkgPT4ge1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5lbHMuY29tcGxldGVIZWFkaW5nLnRleHRDb250ZW50ID0gYCR7dGhpcy5nZXRNaXNzaW9uKCkuY29kZU5hbWV9IElOIE9SQklUIWA7XG4gICAgICB0aGlzLmVscy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgICB0aGlzLmVscy5zdGF0QWNjLnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgICB0aGlzLmVscy5zdGF0QmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnN0YXRlLmhpZ2hTY29yZSk7XG4gICAgICB0aGlzLmVscy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGFnZUNoYXJ0KHN0YWdlOiBTdGFnZUlkKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIGNvbnN0IHAgPSB0aGlzLnN0YXRlLnBsYXllcjtcbiAgICBjb25zdCB2ZXJpZmllZCA9IHRoaXMuc3RhdGUuc3RhZ2VTdGF0dXNbc3RhZ2VdID09PSAndmVyaWZpZWQnO1xuICAgIGlmIChzdGFnZSA9PT0gMCkgZHJhd0xpbmVhckNoYXJ0KHRoaXMuZWxzLnZpekNhbnZhc2VzWzBdLCBtLCBwLngsIHZlcmlmaWVkKTtcbiAgICBpZiAoc3RhZ2UgPT09IDEpIGRyYXdRdWFkcmF0aWNDaGFydCh0aGlzLmVscy52aXpDYW52YXNlc1sxXSwgbSwgcC52MCwgdmVyaWZpZWQpO1xuICAgIGlmIChzdGFnZSA9PT0gMikgZHJhd0N5bGluZGVyQ2hhcnQodGhpcy5lbHMudml6Q2FudmFzZXNbMl0sIG0sIHAuciwgcC5oLCB2ZXJpZmllZCk7XG4gICAgaWYgKHN0YWdlID09PSAzKSBkcmF3U3RhdHNDaGFydCh0aGlzLmVscy52aXpDYW52YXNlc1szXSwgbSwgcC5zdGF0LCB2ZXJpZmllZCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFsbENoYXJ0cygpOiB2b2lkIHtcbiAgICAoWzAsIDEsIDIsIDNdIGFzIFN0YWdlSWRbXSkuZm9yRWFjaCgocykgPT4gdGhpcy5yZW5kZXJTdGFnZUNoYXJ0KHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbmZpcm0gPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICBpZiAoY29uZmlybSAmJiAhdGhpcy5wcmV2R2FtZXBhZENvbmZpcm0pIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy52ZXJpZnlTdGFnZSh0aGlzLnN0YXRlLmFjdGl2ZVN0YWdlKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5wcmV2R2FtZXBhZENvbmZpcm0gPSBjb25maXJtO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmdhbWVwYWROdWRnZUNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkTnVkZ2VDb29sZG93biAtIGR0KTtcbiAgICBpZiAodGhpcy5nYW1lcGFkTnVkZ2VDb29sZG93biA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBsZWZ0ID0gYXhpc1ggPCAtMC40NSB8fCBCb29sZWFuKHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCk7XG4gICAgY29uc3QgcmlnaHQgPSBheGlzWCA+IDAuNDUgfHwgQm9vbGVhbihwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpO1xuICAgIGlmICghbGVmdCAmJiAhcmlnaHQpIHJldHVybjtcblxuICAgIGNvbnN0IGRpciA9IHJpZ2h0ID8gMSA6IC0xO1xuICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZS5hY3RpdmVTdGFnZTtcbiAgICBpZiAoc3QgPT09IDApIHRoaXMubnVkZ2VTbGlkZXIodGhpcy5lbHMuc2xpZGVyMHgsIGRpciwgMCwgJ3gnKTtcbiAgICBlbHNlIGlmIChzdCA9PT0gMSkgdGhpcy5udWRnZVNsaWRlcih0aGlzLmVscy5zbGlkZXIxdjAsIGRpciAqIDUsIDEsICd2MCcpO1xuICAgIGVsc2UgaWYgKHN0ID09PSAyKSB0aGlzLm51ZGdlU2xpZGVyKHRoaXMuZWxzLnNsaWRlcjJoLCBkaXIsIDIsICdoJyk7XG4gICAgZWxzZSBpZiAoc3QgPT09IDMpIHRoaXMubnVkZ2VTbGlkZXIodGhpcy5lbHMuc2xpZGVyM3MsIGRpciwgMywgJ3N0YXQnKTtcbiAgICB0aGlzLmdhbWVwYWROdWRnZUNvb2xkb3duID0gMC4xNDtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLm1pc3Npb25FbGFwc2VkICs9IGR0O1xuICAgIH1cbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcbiAgICB0aGlzLmxhdW5jaHBhZC5zdGVwKGR0KTtcbiAgICB0aGlzLnN0YXRlLmxhdW5jaFByb2dyZXNzID0gdGhpcy5sYXVuY2hwYWQuZ2V0TGF1bmNoUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmxhdW5jaHBhZC5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVhZG9ubHkgbG9vcCA9ICh0aW1lc3RhbXA6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRpbWVzdGFtcCAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VGltZXN0YW1wID0gdGltZXN0YW1wO1xuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLnN0YXRlLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlRHJhd2VyOiAoZm9yY2U/OiBib29sZWFuKSA9PiB0aGlzLnRvZ2dsZURyYXdlcihmb3JjZSksXG4gICAgICB2ZXJpZnlTdGFnZTogKHN0YWdlOiBTdGFnZUlkKSA9PiB0aGlzLnZlcmlmeVN0YWdlKHN0YWdlKSxcbiAgICAgIHNldFNsaWRlclZhbHVlOiAoc3RhZ2UsIGtleSwgdmFsdWUpID0+IHRoaXMuc2V0U2xpZGVyVmFsdWUoc3RhZ2UsIGtleSwgdmFsdWUpLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cblxuY29uc3QgZ2FtZSA9IG5ldyBPcmJpdGFsRm9ybXVsYUdhbWUoKTtcbnZvaWQgZ2FtZS5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxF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
