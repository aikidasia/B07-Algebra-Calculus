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
  var TRACKS = {
    bgm: "assets/audio/bgm_mission_control.mp3",
    click: "assets/audio/sfx_click.wav",
    toggle: "assets/audio/sfx_model_toggle.wav",
    validate: "assets/audio/sfx_validate.wav",
    rejectGood: "assets/audio/sfx_reject_good.wav",
    mismatch: "assets/audio/sfx_mismatch.wav",
    alienChirp: "assets/audio/sfx_alien_chirp.wav",
    alienMunch: "assets/audio/sfx_alien_munch.wav",
    missionComplete: "assets/audio/sfx_mission_complete.wav"
  };
  var GameAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "tci_audio_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded && !this.loadingPromise) {
        this.loadingPromise = this.manager.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          }
        }).catch(() => {
          this.loaded = true;
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
      if (this.loadingPromise) {
        await this.loadingPromise;
      }
    }
    playClick() {
      if (!this.loaded) return;
      this.manager.playSfx("click", { volume: 0.55, jitter: 0.04 });
    }
    playToggle() {
      if (!this.loaded) return;
      this.manager.playSfx("toggle", { volume: 0.62, jitter: 0.05 });
    }
    playValidate() {
      if (!this.loaded) return;
      this.manager.playSfx("validate", { volume: 0.78 });
    }
    playRejectGood() {
      if (!this.loaded) return;
      this.manager.playSfx("rejectGood", { volume: 0.7 });
    }
    playMismatch() {
      if (!this.loaded) return;
      this.manager.playSfx("mismatch", { volume: 0.72 });
    }
    playAlienChirp() {
      if (!this.loaded) return;
      this.manager.playSfx("alienChirp", { volume: 0.78, jitter: 0.06 });
    }
    playAlienMunch() {
      if (!this.loaded) return;
      this.manager.playSfx("alienMunch", { volume: 0.8 });
    }
    playMissionComplete() {
      if (!this.loaded) return;
      this.manager.playSfx("missionComplete", { volume: 0.8 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/missions.ts
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function generateBalancedNoise(count, amplitude, seed) {
    const rng = mulberry32(seed);
    const raw = [];
    for (let i = 0; i < count; i++) {
      const g = (rng() + rng() + rng() - 1.5) * 1.15;
      const alt = i % 2 === 0 ? 0.25 : -0.25;
      raw.push((g * 0.78 + alt * (0.4 + rng() * 0.6)) * amplitude);
    }
    const mean = raw.reduce((s, v) => s + v, 0) / count;
    return raw.map((v) => v - mean);
  }
  function buildDataset(xValues, fn, noiseAmp, seed) {
    const noise = generateBalancedNoise(xValues.length, noiseAmp, seed);
    return xValues.map((x, idx) => ({
      x,
      y: Number((fn(x) + noise[idx]).toFixed(2))
    }));
  }
  function createMissions(runVariant = 0) {
    const s = runVariant * 97;
    const m1X = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
    const m1Points = buildDataset(m1X, (x) => 12 + 3.4 * x, 1.5, 101 + s);
    const m2X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    const m2Points = buildDataset(m2X, (x) => 18 + 0.9 * x + 0.72 * x * x, 2.2, 202 + s);
    const m3X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const m3Points = buildDataset(m3X, (x) => 4.5 * Math.exp(0.28 * x), 1.9, 303 + s);
    const m4X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
    const m4Points = buildDataset(
      m4X,
      (x) => 24 + 13.5 * x - 0.85 * x * x,
      2.1,
      404 + s
    );
    const m5X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    const m5Points = buildDataset(m5X, (x) => 115 * Math.exp(-0.24 * x) + 4, 1.8, 505 + s);
    const m6X = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
    const m6Points = buildDataset(m6X, (x) => 85 - 3.6 * x, 4.2, 606 + s);
    return [
      {
        id: 1,
        code: "TLM-01",
        title: "Orbital Drift Calibration",
        subtitle: "Thruster Velocity vs. Burn Time",
        xLabel: "Burn Time",
        yLabel: "Velocity",
        xUnit: "s",
        yUnit: "m/s",
        trueModel: "linear",
        initialModel: "linear",
        points: m1Points,
        briefing: "Inspect the residuals around zero. Random scatter confirms the physics model."
      },
      {
        id: 2,
        code: "TLM-02",
        title: "Atmospheric Entry Heat",
        subtitle: "Heat-Shield Temp vs. Descent Time",
        xLabel: "Descent Time",
        yLabel: "Shield Temp",
        xUnit: "s",
        yUnit: "\xB0C",
        trueModel: "quadratic",
        initialModel: "linear",
        points: m2Points,
        briefing: "High R\xB2 can deceive! Check the residual plot for a telltale U-shaped curve."
      },
      {
        id: 3,
        code: "TLM-03",
        title: "Ion Thruster Surge",
        subtitle: "Thrust Output vs. Reactor Charge",
        xLabel: "Charge Time",
        yLabel: "Thrust",
        xUnit: "s",
        yUnit: "kN",
        trueModel: "exponential",
        initialModel: "linear",
        points: m3Points,
        gremlinRaid: true,
        briefing: "Compare Quadratic vs. Exponential residuals closely to isolate rapid growth."
      },
      {
        id: 4,
        code: "TLM-04",
        title: "Lunar Descent Arc",
        subtitle: "Craft Altitude vs. Approach Time",
        xLabel: "Approach",
        yLabel: "Altitude",
        xUnit: "min",
        yUnit: "km",
        trueModel: "quadratic",
        initialModel: "exponential",
        points: m4Points,
        briefing: "Reject models that produce an inverted-U residual wave and lock the true arc."
      },
      {
        id: 5,
        code: "TLM-05",
        title: "Deep-Space Signal Decay",
        subtitle: "Carrier Strength vs. Orbital Distance",
        xLabel: "Distance",
        yLabel: "Signal",
        xUnit: "AU",
        yUnit: "mW",
        trueModel: "exponential",
        initialModel: "quadratic",
        points: m5Points,
        gremlinRaid: true,
        briefing: "Signal drops rapidly then levels off. Watch for subtle residual curvature."
      },
      {
        id: 6,
        code: "TLM-06",
        title: "Relativistic Drift Sensor",
        subtitle: "Gyro Offset vs. Orbit Cycle (High Noise)",
        xLabel: "Orbit Cycle",
        yLabel: "Gyro Offset",
        xUnit: "orb",
        yUnit: "mm",
        trueModel: "linear",
        initialModel: "exponential",
        points: m6Points,
        briefing: "Heavy sensor noise lowers R\xB2, yet true residuals still scatter randomly around 0."
      }
    ];
  }
  function createSlopeChallenge(points, seed) {
    const rng = mulberry32(seed);
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.floor(Math.min(...xs));
    const maxX = Math.ceil(Math.max(...xs));
    const minY = Math.floor(Math.min(...ys));
    const maxY = Math.ceil(Math.max(...ys));
    const ySpan = Math.max(10, maxY - minY);
    const possibleRuns = [2, 3, 4, 5];
    const run = possibleRuns[Math.floor(rng() * possibleRuns.length)];
    const candidateSlopes = ySpan > 60 ? [4, 5, 6, -4, -5, 3, -3, 2] : ySpan > 30 ? [2, 3, 4, -2, -3, 1.5, -1.5, 2.5] : [1, 2, 3, -1, -2, 0.5, 1.5, -1.5];
    const validSlopes = candidateSlopes.filter((sl) => {
      const rise2 = sl * run;
      return Number.isInteger(rise2) && Math.abs(rise2) <= ySpan * 0.65 && Math.abs(rise2) >= 2;
    });
    const answer = validSlopes.length > 0 ? validSlopes[Math.floor(rng() * validSlopes.length)] : 2;
    const rise = answer * run;
    const maxStartX = Math.max(minX + 1, maxX - run - 1);
    const x1 = minX + 1 + Math.floor(rng() * Math.max(1, maxStartX - minX));
    const x2 = x1 + run;
    const lowY = Math.ceil(minY + ySpan * 0.18 + (rise < 0 ? Math.abs(rise) : 0));
    const highY = Math.floor(maxY - ySpan * 0.18 - (rise > 0 ? rise : 0));
    const y1 = highY > lowY ? lowY + Math.floor(rng() * (highY - lowY + 1)) : Math.round((minY + maxY) / 2 - rise / 2);
    const y2 = y1 + rise;
    const distractorPool = [
      -answer,
      Number((answer + 1).toFixed(2)),
      Number((answer - 1).toFixed(2)),
      Number((answer + 2).toFixed(2)),
      Number((answer - 2).toFixed(2)),
      Number((answer * 2).toFixed(2))
    ];
    if (Math.abs(rise) > 0) {
      const inv = Number((run / rise).toFixed(2));
      if (Number.isInteger(inv * 2)) distractorPool.push(inv);
    }
    const choiceSet = /* @__PURE__ */ new Set([answer]);
    for (const d of distractorPool) {
      if (choiceSet.size >= 4) break;
      if (d !== answer && Number.isFinite(d) && Math.abs(d) <= 20) {
        choiceSet.add(d);
      }
    }
    let fallback = 1;
    while (choiceSet.size < 4) {
      if (!choiceSet.has(answer + fallback)) choiceSet.add(answer + fallback);
      fallback++;
    }
    const choices = Array.from(choiceSet);
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return {
      p1: { x: x1, y: y1 },
      p2: { x: x2, y: y2 },
      rise,
      run,
      answer,
      choices,
      hintShown: false,
      attempts: 0
    };
  }

  // src/regression.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function fmtCoeff(n, digits = 2) {
    const fixed = Math.abs(n) < 5e-3 ? 0 : n;
    return fixed.toFixed(digits);
  }
  function solve3x3(A, b) {
    const M = [
      [A[0][0], A[0][1], A[0][2], b[0]],
      [A[1][0], A[1][1], A[1][2], b[1]],
      [A[2][0], A[2][1], A[2][2], b[2]]
    ];
    for (let col = 0; col < 3; col++) {
      let pivot = col;
      for (let row = col + 1; row < 3; row++) {
        if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) {
          pivot = row;
        }
      }
      if (pivot !== col) {
        const tmp = M[col];
        M[col] = M[pivot];
        M[pivot] = tmp;
      }
      const diag = M[col][col];
      if (Math.abs(diag) < 1e-12) continue;
      for (let j = col; j < 4; j++) M[col][j] /= diag;
      for (let row = 0; row < 3; row++) {
        if (row === col) continue;
        const factor = M[row][col];
        for (let j = col; j < 4; j++) {
          M[row][j] -= factor * M[col][j];
        }
      }
    }
    return [M[0][3], M[1][3], M[2][3]];
  }
  function fitQuadraticCoeffs(xs, ys) {
    let s0 = xs.length;
    let s1 = 0;
    let s2 = 0;
    let s3 = 0;
    let s4 = 0;
    let sy = 0;
    let sxy = 0;
    let sx2y = 0;
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      const y = ys[i];
      const x2 = x * x;
      s1 += x;
      s2 += x2;
      s3 += x2 * x;
      s4 += x2 * x2;
      sy += y;
      sxy += x * y;
      sx2y += x2 * y;
    }
    return solve3x3(
      [
        [s4, s3, s2],
        [s3, s2, s1],
        [s2, s1, s0]
      ],
      [sx2y, sxy, sy]
    );
  }
  function fitLinearCoeffs(xs, ys) {
    const n = xs.length;
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < n; i++) {
      sx += xs[i];
      sy += ys[i];
    }
    const mx = sx / n;
    const my = sy / n;
    let num = 0;
    let dx2 = 0;
    let dy2 = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - mx;
      const dy = ys[i] - my;
      num += dx * dy;
      dx2 += dx * dx;
      dy2 += dy * dy;
    }
    const m = dx2 > 1e-12 ? num / dx2 : 0;
    const b = my - m * mx;
    const denom = Math.sqrt(dx2 * dy2);
    const pearsonR = denom > 1e-12 ? num / denom : 0;
    return { m, b, pearsonR };
  }
  function fitModel(points, model, trueModel) {
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const n = points.length;
    let predict;
    let equation = "";
    let signedDirection = 1;
    if (model === "linear") {
      const { m, b, pearsonR } = fitLinearCoeffs(xs, ys);
      predict = (x) => m * x + b;
      const sign = b >= 0 ? "+" : "-";
      equation = `y = ${fmtCoeff(m)}x ${sign} ${fmtCoeff(Math.abs(b))}`;
      signedDirection = pearsonR >= 0 ? 1 : -1;
    } else if (model === "quadratic") {
      const [a, b, c] = fitQuadraticCoeffs(xs, ys);
      predict = (x) => a * x * x + b * x + c;
      const sB = b >= 0 ? "+" : "-";
      const sC = c >= 0 ? "+" : "-";
      equation = `y = ${fmtCoeff(a)}x\xB2 ${sB} ${fmtCoeff(Math.abs(b))}x ${sC} ${fmtCoeff(Math.abs(c))}`;
      signedDirection = ys[n - 1] >= ys[0] ? 1 : -1;
    } else {
      const minY = Math.min(...ys);
      const shift = minY <= 0.5 ? 1 - minY : 0;
      const logYs = ys.map((y) => Math.log(Math.max(0.05, y + shift)));
      const { m: k, b: lnA } = fitLinearCoeffs(xs, logYs);
      const A = Math.exp(lnA);
      predict = (x) => A * Math.exp(k * x) - shift;
      const growthFactor = Math.exp(k);
      if (shift > 0) {
        equation = `y = ${fmtCoeff(A)}\xB7(${fmtCoeff(growthFactor)})\u02E3 - ${fmtCoeff(shift, 1)}`;
      } else {
        equation = `y = ${fmtCoeff(A)}\xB7(${fmtCoeff(growthFactor)})\u02E3`;
      }
      signedDirection = k >= 0 ? 1 : -1;
    }
    const meanY = ys.reduce((acc, y) => acc + y, 0) / n;
    let ssTot = 0;
    let ssRes = 0;
    const residuals = [];
    for (let i = 0; i < n; i++) {
      const yHat = predict(xs[i]);
      const e = ys[i] - yHat;
      residuals.push(e);
      ssRes += e * e;
      const dy = ys[i] - meanY;
      ssTot += dy * dy;
    }
    const r2 = ssTot > 1e-12 ? clamp(1 - ssRes / ssTot, 0, 0.9999) : 0;
    const rmse = Math.sqrt(ssRes / n);
    const r = model === "linear" ? fitLinearCoeffs(xs, ys).pearsonR : signedDirection * Math.sqrt(r2);
    const [ra, rb, rc] = fitQuadraticCoeffs(xs, residuals);
    const residualTrend = (x) => ra * x * x + rb * x + rc;
    let resTrendExplained = 0;
    for (let i = 0; i < n; i++) {
      const tr = residualTrend(xs[i]);
      resTrendExplained += tr * tr;
    }
    const curvatureScore = ssRes > 1e-12 ? clamp(resTrendExplained / ssRes, 0, 1) : 0;
    const isTrueModel = model === trueModel;
    const isPatterned = !isTrueModel;
    let patternLabel = "RANDOM SCATTER";
    if (isPatterned) {
      if (ra > 2e-3) {
        patternLabel = "U-SHAPED CURVE";
      } else if (ra < -2e-3) {
        patternLabel = "INVERTED-U CURVE";
      } else {
        patternLabel = "SYSTEMATIC DRIFT";
      }
    }
    return {
      model,
      predict,
      equation,
      residuals,
      r2,
      r,
      rmse,
      isPatterned,
      patternLabel,
      residualTrend,
      curvatureScore
    };
  }
  function fitAllModels(points, trueModel) {
    return {
      linear: fitModel(points, "linear", trueModel),
      quadratic: fitModel(points, "quadratic", trueModel),
      exponential: fitModel(points, "exponential", trueModel)
    };
  }

  // src/renderer.ts
  var TelemetryRenderer = class {
    canvas;
    ctx;
    bgImg = new Image();
    bgLoaded = false;
    alienImg = new Image();
    alienLoaded = false;
    particles = [];
    dpr = 1;
    width = 1280;
    height = 720;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/mission_control_bg.png";
      this.alienImg.onload = () => {
        this.alienLoaded = true;
      };
      this.alienImg.src = "assets/sprites/alien_gremlin_4x1.png";
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    spawnBurst(nx, ny, color, count = 20) {
      const cx = nx * this.width;
      const cy = ny * this.height;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 70 + Math.random() * 190;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          color,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }
    updateParticles(dt) {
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
    render(data) {
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      ctx.save();
      ctx.fillStyle = "#070d1c";
      ctx.fillRect(0, 0, W, H);
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const iw = this.bgImg.naturalWidth;
        const ih = this.bgImg.naturalHeight;
        const scale = Math.max(W / iw, H / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (W - dw) * 0.5;
        const dy = (H - dh) * 0.5;
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.15, W * 0.5, H * 0.5, W * 0.75);
      vig.addColorStop(0, "rgba(8, 16, 36, 0.25)");
      vig.addColorStop(1, "rgba(4, 8, 18, 0.74)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      const st = data.stageRect;
      const padX = Math.max(10, Math.min(20, st.width * 0.018));
      const padY = Math.max(6, Math.min(14, st.height * 0.025));
      const availW = Math.max(200, st.width - padX * 2);
      const availH = Math.max(140, st.height - padY * 2);
      const stacked = st.height > st.width * 1.1;
      let scatterRect;
      let residualRect;
      if (stacked) {
        const gap = 10;
        const eachH = (availH - gap) / 2;
        scatterRect = { x: st.left + padX, y: st.top + padY, w: availW, h: eachH };
        residualRect = {
          x: st.left + padX,
          y: st.top + padY + eachH + gap,
          w: availW,
          h: eachH
        };
      } else {
        const gap = Math.max(12, Math.min(20, availW * 0.018));
        const eachW = (availW - gap) / 2;
        scatterRect = { x: st.left + padX, y: st.top + padY, w: eachW, h: availH };
        residualRect = {
          x: st.left + padX + eachW + gap,
          y: st.top + padY,
          w: eachW,
          h: availH
        };
      }
      this.drawScatterMonitor(scatterRect, data);
      this.drawResidualMonitor(residualRect, data);
      if (data.alien.active && !data.isTitle) {
        this.drawAlienCharacter(residualRect, data.alien, data.time);
      }
      if (data.flashAlpha > 5e-3) {
        ctx.save();
        ctx.strokeStyle = data.flashColor;
        ctx.globalAlpha = data.flashAlpha * 0.65;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, W - 8, H - 8);
        ctx.restore();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawMonitorFrame(rect, title, badgeText, badgeColor, alertPulse, time) {
      const ctx = this.ctx;
      const r = 12;
      const compact = rect.h < 220 || rect.w < 360;
      const headerH = compact ? 28 : 34;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
      const bgGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
      bgGrad.addColorStop(0, "rgba(11, 20, 42, 0.94)");
      bgGrad.addColorStop(1, "rgba(8, 15, 32, 0.96)");
      ctx.fillStyle = bgGrad;
      ctx.fill();
      const pulse = alertPulse ? 0.55 + 0.45 * Math.sin(time * 6.5) : 0.7;
      ctx.strokeStyle = alertPulse ? `rgba(255, 166, 48, ${0.45 + 0.4 * pulse})` : "rgba(56, 242, 255, 0.34)";
      ctx.lineWidth = alertPulse ? 2 : 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rect.x + 1, rect.y + headerH);
      ctx.lineTo(rect.x + rect.w - 1, rect.y + headerH);
      ctx.strokeStyle = "rgba(56, 242, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.stroke();
      const sweepY = rect.y + headerH + time * 28 % Math.max(10, rect.h - headerH);
      const sweepGrad = ctx.createLinearGradient(0, sweepY - 12, 0, sweepY + 12);
      sweepGrad.addColorStop(0, "rgba(56, 242, 255, 0)");
      sweepGrad.addColorStop(0.5, "rgba(56, 242, 255, 0.045)");
      sweepGrad.addColorStop(1, "rgba(56, 242, 255, 0)");
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(rect.x + 2, Math.max(rect.y + headerH, sweepY - 12), rect.w - 4, 24);
      ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#d7ecff";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText(title, rect.x + 12, rect.y + headerH * 0.5);
      ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
      const bw = ctx.measureText(badgeText).width + 16;
      const bh = compact ? 18 : 22;
      const bx = rect.x + rect.w - bw - 10;
      const by = rect.y + (headerH - bh) * 0.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fillStyle = `${badgeColor}22`;
      ctx.fill();
      ctx.strokeStyle = `${badgeColor}aa`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = badgeColor;
      ctx.textAlign = "center";
      ctx.fillText(badgeText, bx + bw * 0.5, by + bh * 0.5 + 0.5);
      ctx.restore();
      const padLeft = compact ? 38 : 48;
      const padRight = compact ? 14 : 20;
      const padTop = compact ? 12 : 16;
      const padBottom = compact ? 26 : 34;
      return {
        headerH,
        inner: {
          x: rect.x + padLeft,
          y: rect.y + headerH + padTop,
          w: Math.max(40, rect.w - padLeft - padRight),
          h: Math.max(40, rect.h - headerH - padTop - padBottom)
        }
      };
    }
    drawScatterMonitor(rect, data) {
      const ctx = this.ctx;
      const { mission, result, prevResult, modelBlend, alien, time } = data;
      const points = mission.points;
      const compact = rect.h < 220 || rect.w < 360;
      const modelTag = data.selectedModel.toUpperCase() + " FIT";
      const badgeColor = result.isPatterned ? "#ffb020" : "#34f5a5";
      const { inner } = this.drawMonitorFrame(
        rect,
        `MONITOR A // RAW TELEMETRY (${mission.yLabel})`,
        modelTag,
        badgeColor,
        false,
        time
      );
      const xs = points.map((p) => p.x);
      const ys = points.map((p) => p.y);
      let minX = Math.min(...xs);
      let maxX = Math.max(...xs);
      let minY = Math.min(...ys);
      let maxY = Math.max(...ys);
      if (alien.active && alien.challenge) {
        minX = Math.min(minX, alien.challenge.p1.x, alien.challenge.p2.x);
        maxX = Math.max(maxX, alien.challenge.p1.x, alien.challenge.p2.x);
        minY = Math.min(minY, alien.challenge.p1.y, alien.challenge.p2.y);
        maxY = Math.max(maxY, alien.challenge.p1.y, alien.challenge.p2.y);
      }
      const xSpan = Math.max(1, maxX - minX);
      const ySpan = Math.max(5, maxY - minY);
      const x0 = minX - xSpan * 0.08;
      const x1 = maxX + xSpan * 0.08;
      const y0 = minY - ySpan * 0.14;
      const y1 = maxY + ySpan * 0.14;
      const toPxX = (x) => inner.x + (x - x0) / (x1 - x0) * inner.w;
      const toPxY = (y) => inner.y + inner.h - (y - y0) / (y1 - y0) * inner.h;
      ctx.save();
      const xTicks = 5;
      const yTicks = 4;
      ctx.strokeStyle = "rgba(116, 168, 224, 0.13)";
      ctx.lineWidth = 1;
      ctx.font = `400 ${compact ? 9 : 10}px "Space Mono", monospace`;
      ctx.fillStyle = "#7e9cc4";
      for (let i = 0; i <= yTicks; i++) {
        const frac = i / yTicks;
        const val = y0 + (y1 - y0) * frac;
        const py = toPxY(val);
        ctx.beginPath();
        ctx.moveTo(inner.x, py);
        ctx.lineTo(inner.x + inner.w, py);
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        const cleanY = Math.abs(val) < 0.5 ? 0 : val;
        ctx.fillText(cleanY.toFixed(0), inner.x - 6, py);
      }
      for (let i = 0; i <= xTicks; i++) {
        const frac = i / xTicks;
        const val = x0 + (x1 - x0) * frac;
        const px = toPxX(val);
        ctx.beginPath();
        ctx.moveTo(px, inner.y);
        ctx.lineTo(px, inner.y + inner.h);
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const cleanX = Math.abs(val) < 0.5 ? 0 : val;
        ctx.fillText(cleanX.toFixed(0), px, inner.y + inner.h + 5);
      }
      ctx.strokeStyle = "rgba(116, 168, 224, 0.36)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(inner.x, inner.y);
      ctx.lineTo(inner.x, inner.y + inner.h);
      ctx.lineTo(inner.x + inner.w, inner.y + inner.h);
      ctx.stroke();
      ctx.font = `700 ${compact ? 9 : 10}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#8eb3df";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        `${mission.xLabel.toUpperCase()} (${mission.xUnit})`,
        inner.x + inner.w * 0.5,
        rect.y + rect.h - 4
      );
      ctx.save();
      ctx.beginPath();
      ctx.rect(inner.x - 2, inner.y - 2, inner.w + 4, inner.h + 4);
      ctx.clip();
      const samples = 72;
      const curveColor = result.isPatterned ? "#ffb020" : "#38f2ff";
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const x = x0 + (x1 - x0) * t;
        let y = result.predict(x);
        if (prevResult && modelBlend < 1) {
          const yPrev = prevResult.predict(x);
          y = yPrev + (y - yPrev) * modelBlend;
        }
        const px = toPxX(x);
        const py = toPxY(y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = curveColor;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = curveColor;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const px = toPxX(pt.x);
        const py = toPxY(pt.y);
        ctx.beginPath();
        ctx.arc(px, py, compact ? 5.2 : 6.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56, 242, 255, 0.18)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, compact ? 3.2 : 3.8, 0, Math.PI * 2);
        ctx.fillStyle = "#e8f9ff";
        ctx.strokeStyle = "#38f2ff";
        ctx.lineWidth = 1.4;
        ctx.fill();
        ctx.stroke();
      }
      if (alien.active && alien.challenge) {
        const { p1, p2 } = alien.challenge;
        const x1p = toPxX(p1.x);
        const y1p = toPxY(p1.y);
        const x2p = toPxX(p2.x);
        const y2p = toPxY(p2.y);
        const pulse = 1 + 0.18 * Math.sin(time * 7);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1p, y1p);
        ctx.lineTo(x2p, y1p);
        ctx.lineTo(x2p, y2p);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#ff5ef7";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#ff5ef7";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(x1p, y1p);
        ctx.lineTo(x2p, y2p);
        ctx.stroke();
        ctx.restore();
        const drawBeacon = (pt, px, py, tag, offsetUp) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(px, py, 9 * pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#ff5ef7";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          const label = `${tag}(${pt.x}, ${pt.y})`;
          ctx.font = `700 ${compact ? 10 : 12}px "Space Mono", monospace`;
          const tw = ctx.measureText(label).width + 12;
          const th = compact ? 18 : 22;
          let lx = px - tw * 0.5;
          lx = Math.max(inner.x + 4, Math.min(inner.x + inner.w - tw - 4, lx));
          let ly = offsetUp ? py - th - 12 : py + 12;
          ly = Math.max(inner.y + 4, Math.min(inner.y + inner.h - th - 4, ly));
          ctx.beginPath();
          ctx.roundRect(lx, ly, tw, th, 5);
          ctx.fillStyle = "rgba(16, 10, 38, 0.94)";
          ctx.fill();
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = "#fff5cc";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, lx + tw * 0.5, ly + th * 0.5 + 0.5);
          ctx.restore();
        };
        const p1Up = y1p <= y2p;
        drawBeacon(p1, x1p, y1p, "P1", p1Up);
        drawBeacon(p2, x2p, y2p, "P2", !p1Up);
      }
      ctx.restore();
      ctx.restore();
    }
    drawResidualMonitor(rect, data) {
      const ctx = this.ctx;
      const { mission, result, prevResult, modelBlend, time } = data;
      const points = mission.points;
      const compact = rect.h < 220 || rect.w < 430;
      const isMismatch = result.isPatterned;
      const badgeColor = isMismatch ? "#ff6b4a" : "#34f5a5";
      const badgeText = isMismatch ? `ALERT: ${result.patternLabel}` : "RANDOM SCATTER";
      const monitorTitle = compact ? "MONITOR B // RESIDUALS" : "MONITOR B // LIVE RESIDUAL PLOT (y - \u0177)";
      const { inner } = this.drawMonitorFrame(
        rect,
        monitorTitle,
        badgeText,
        badgeColor,
        isMismatch,
        time
      );
      const xs = points.map((p) => p.x);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const xSpan = Math.max(1, maxX - minX);
      const x0 = minX - xSpan * 0.08;
      const x1 = maxX + xSpan * 0.08;
      const blendedResiduals = result.residuals.map((rVal, idx) => {
        if (prevResult && modelBlend < 1 && idx < prevResult.residuals.length) {
          return prevResult.residuals[idx] + (rVal - prevResult.residuals[idx]) * modelBlend;
        }
        return rVal;
      });
      const maxAbsE = Math.max(3.5, ...blendedResiduals.map((e) => Math.abs(e))) * 1.24;
      const toPxX = (x) => inner.x + (x - x0) / (x1 - x0) * inner.w;
      const toPxY = (e) => inner.y + inner.h * 0.5 - e / maxAbsE * (inner.h * 0.46);
      ctx.save();
      ctx.font = `400 ${compact ? 9 : 10}px "Space Mono", monospace`;
      ctx.fillStyle = "#7e9cc4";
      const levels = [-1, -0.5, 0, 0.5, 1];
      for (const lv of levels) {
        const val = lv * maxAbsE;
        const py = toPxY(val);
        ctx.beginPath();
        ctx.moveTo(inner.x, py);
        ctx.lineTo(inner.x + inner.w, py);
        if (lv === 0) {
          ctx.strokeStyle = "rgba(215, 245, 255, 0.72)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 4]);
        } else {
          ctx.strokeStyle = "rgba(116, 168, 224, 0.13)";
          ctx.lineWidth = 1;
          ctx.setLineDash([]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        const label = lv === 0 ? "0" : (val > 0 ? "+" : "") + val.toFixed(0);
        ctx.fillStyle = lv === 0 ? "#e6f8ff" : "#7e9cc4";
        ctx.fillText(label, inner.x - 6, py);
      }
      ctx.strokeStyle = "rgba(116, 168, 224, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const val = x0 + (x1 - x0) * i / 5;
        const px = toPxX(val);
        ctx.beginPath();
        ctx.moveTo(px, inner.y);
        ctx.lineTo(px, inner.y + inner.h);
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#7e9cc4";
        const cleanX = Math.abs(val) < 0.5 ? 0 : val;
        ctx.fillText(cleanX.toFixed(0), px, inner.y + inner.h + 5);
      }
      ctx.strokeStyle = "rgba(116, 168, 224, 0.36)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(inner.x, inner.y);
      ctx.lineTo(inner.x, inner.y + inner.h);
      ctx.lineTo(inner.x + inner.w, inner.y + inner.h);
      ctx.stroke();
      ctx.font = `700 ${compact ? 9 : 10}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#8eb3df";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        `ZERO-ERROR REFERENCE LINE (e = 0)`,
        inner.x + inner.w * 0.5,
        rect.y + rect.h - 4
      );
      ctx.save();
      ctx.beginPath();
      ctx.rect(inner.x - 2, inner.y - 2, inner.w + 4, inner.h + 4);
      ctx.clip();
      if (!isMismatch) {
        const bandTop = toPxY(maxAbsE * 0.42);
        const bandBot = toPxY(-maxAbsE * 0.42);
        ctx.fillStyle = "rgba(52, 245, 165, 0.055)";
        ctx.fillRect(inner.x, bandTop, inner.w, bandBot - bandTop);
      }
      if (isMismatch) {
        ctx.save();
        ctx.beginPath();
        const samples = 56;
        for (let i = 0; i <= samples; i++) {
          const x = x0 + (x1 - x0) * i / samples;
          const eTrend = result.residualTrend(x);
          const px = toPxX(x);
          const py = toPxY(eTrend);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = "rgba(255, 176, 32, 0.72)";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.shadowColor = "#ffb020";
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();
      }
      const zeroY = toPxY(0);
      const stemColor = isMismatch ? "#ff8b3d" : "#34f5a5";
      const dotColor = isMismatch ? "#ffd166" : "#80ffdb";
      for (let i = 0; i < points.length; i++) {
        const px = toPxX(points[i].x);
        const py = toPxY(blendedResiduals[i]);
        ctx.beginPath();
        ctx.moveTo(px, zeroY);
        ctx.lineTo(px, py);
        ctx.strokeStyle = stemColor;
        ctx.lineWidth = compact ? 2 : 2.5;
        ctx.shadowColor = stemColor;
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(px, py, compact ? 3.5 : 4.2, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
        ctx.strokeStyle = "#071126";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    }
    drawAlienCharacter(anchorRect, alien, time) {
      if (!this.alienLoaded || this.alienImg.naturalWidth === 0) return;
      const ctx = this.ctx;
      let frameIdx = 1;
      if (alien.mood === "mischievous") frameIdx = 0;
      else if (alien.mood === "hungry") frameIdx = 1;
      else if (alien.mood === "happy") frameIdx = 2;
      else if (alien.mood === "hiccup") frameIdx = 3;
      const fw = 256;
      const fh = 256;
      const size = Math.min(132, Math.max(82, anchorRect.h * 0.42));
      const ease = 1 - Math.pow(1 - Math.min(1, alien.enterProgress), 3);
      const bob = Math.sin(time * 5.2) * 5;
      const wobble = alien.mood === "hiccup" ? Math.sin(time * 28) * 0.12 : alien.mood === "happy" ? Math.sin(time * 12) * 0.07 : Math.sin(time * 3.5) * 0.04;
      const cx = anchorRect.x + anchorRect.w - size * 0.52 - 8;
      const cy = anchorRect.y + size * 0.56 + 34 + (1 - ease) * 60 + bob;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(wobble);
      const aura = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 0.55);
      aura.addColorStop(
        0,
        alien.mood === "happy" ? "rgba(52, 245, 165, 0.35)" : "rgba(180, 110, 255, 0.34)"
      );
      aura.addColorStop(1, "rgba(180, 110, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(
        this.alienImg,
        frameIdx * fw,
        0,
        fw,
        fh,
        -size * 0.5,
        -size * 0.5,
        size,
        size
      );
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "telemetry_curve_inspector_v1";
  var MODEL_ORDER = ["linear", "quadratic", "exponential"];
  var TelemetryGame = class {
    canvas;
    renderer;
    audio = new GameAudio();
    screen = "title";
    paused = false;
    runVariant = 0;
    missions = createMissions(0);
    missionIndex = 0;
    regressions;
    selectedModel = "linear";
    prevResult = null;
    modelBlend = 1;
    rejectedModels = /* @__PURE__ */ new Set();
    raidTriggeredForMission = /* @__PURE__ */ new Set();
    score = 0;
    highScore = 0;
    lives = 3;
    streak = 0;
    stats = {
      validated: 0,
      mismatchesRejected: 0,
      aliensFed: 0,
      mistakes: 0
    };
    alien = {
      active: false,
      mood: "hungry",
      reason: "",
      challenge: null,
      enterProgress: 0,
      happyTimer: 0,
      hiccupTimer: 0,
      scramblePhase: 0
    };
    time = 0;
    flashAlpha = 0;
    flashColor = "#34f5a5";
    toastTimer = 0;
    transitionTimer = 0;
    lastRafTime = 0;
    rafId = 0;
    gamepadCooldown = 0;
    // DOM refs
    topBar = document.getElementById("top-bar");
    controlDock = document.getElementById("control-dock");
    monitorStage = document.getElementById("monitor-stage");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    feedbackToast = document.getElementById("feedback-toast");
    missionCodeEl = document.getElementById("mission-code");
    missionProgressEl = document.getElementById("mission-progress");
    missionTitleEl = document.getElementById("mission-title");
    hudLivesEl = document.getElementById("hud-lives");
    hudStreakEl = document.getElementById("hud-streak");
    hudScoreEl = document.getElementById("hud-score");
    muteLabelEl = document.getElementById("mute-label");
    readoutEqEl = document.getElementById("readout-equation");
    readoutR2El = document.getElementById("readout-r2");
    readoutREl = document.getElementById("readout-r");
    barR2El = document.getElementById("bar-r2");
    barREl = document.getElementById("bar-r");
    modelButtons = Array.from(
      document.querySelectorAll(".model-btn")
    );
    btnReject = document.getElementById("btn-reject");
    btnValidate = document.getElementById("btn-validate");
    btnStart = document.getElementById("btn-start");
    btnReplay = document.getElementById("btn-replay");
    btnMute = document.getElementById("btn-mute");
    alienCard = document.getElementById("alien-card");
    alienReasonEl = document.getElementById("alien-reason");
    slopeP1El = document.getElementById("slope-p1");
    slopeP2El = document.getElementById("slope-p2");
    slopeHintEl = document.getElementById("slope-hint");
    slopeChoicesEl = document.getElementById("slope-choices");
    slopeForm = document.getElementById("slope-form");
    slopeInput = document.getElementById("slope-input");
    titleBestEl = document.getElementById("title-best-score");
    debriefKickerEl = document.getElementById("debrief-kicker");
    debriefHeadingEl = document.getElementById("debrief-heading");
    debriefRankEl = document.getElementById("debrief-rank");
    finalScoreEl = document.getElementById("final-score");
    finalBestEl = document.getElementById("final-best");
    finalValidatedEl = document.getElementById("final-validated");
    finalAliensEl = document.getElementById("final-aliens");
    constructor() {
      this.canvas = document.getElementById("telemetry-canvas");
      this.renderer = new TelemetryRenderer(this.canvas);
      this.regressions = fitAllModels(
        this.missions[0].points,
        this.missions[0].trueModel
      );
      this.selectedModel = this.missions[0].initialModel;
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateStorage();
      this.updateMuteLabel();
      this.syncUi();
      this.lastRafTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateStorage() {
      try {
        const saved = await loadState(SAVE_KEY, { highScore: 0 });
        if (saved && typeof saved.highScore === "number") {
          this.highScore = Math.max(this.highScore, saved.highScore);
          this.syncTitleBest();
        }
      } catch {
      }
    }
    persistHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score;
        saveState(SAVE_KEY, { highScore: this.highScore }).catch(() => {
        });
      }
    }
    syncTitleBest() {
      if (this.highScore > 0) {
        this.titleBestEl.textContent = `BEST TELEMETRY SCORE: ${this.highScore}`;
      } else {
        this.titleBestEl.textContent = "";
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
      });
      this.btnStart.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startNewRun();
      });
      this.btnReplay.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.runVariant++;
        this.startNewRun();
      });
      this.btnMute.addEventListener("click", () => {
        void this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      for (const btn of this.modelButtons) {
        btn.addEventListener("click", () => {
          const model = btn.dataset.model;
          if (model) this.selectModel(model);
        });
      }
      this.btnReject.addEventListener("click", () => this.rejectModel());
      this.btnValidate.addEventListener("click", () => this.validateModel());
      this.slopeForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const raw = this.slopeInput.value.trim();
        if (!raw) return;
        let parsed = Number.NaN;
        if (raw.includes("/")) {
          const [a, b] = raw.split("/").map((s) => Number(s.trim()));
          if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) {
            parsed = a / b;
          }
        } else {
          parsed = Number(raw);
        }
        if (Number.isFinite(parsed)) {
          this.submitSlope(parsed);
        }
      });
      window.addEventListener("keydown", (ev) => {
        if (this.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          void this.audio.unlockAndStartBgm();
          this.startNewRun();
          return;
        }
        if (this.screen === "gameover" && ev.key === "Enter") {
          ev.preventDefault();
          this.runVariant++;
          this.startNewRun();
          return;
        }
        if (this.screen !== "playing") return;
        if (ev.key === "m" || ev.key === "M") {
          if (document.activeElement !== this.slopeInput) {
            this.audio.toggleMute();
            this.updateMuteLabel();
          }
          return;
        }
        if (this.alien.active) {
          if (document.activeElement !== this.slopeInput && /^[0-9.\-/]$/.test(ev.key)) {
            this.slopeInput.focus();
          }
          return;
        }
        if (ev.key === "1") this.selectModel("linear");
        else if (ev.key === "2") this.selectModel("quadratic");
        else if (ev.key === "3") this.selectModel("exponential");
        else if (ev.key === "r" || ev.key === "R") this.rejectModel();
        else if (ev.key === "v" || ev.key === "V" || ev.key === "Enter") this.validateModel();
      });
    }
    updateMuteLabel() {
      this.muteLabelEl.textContent = this.audio.isMuted() ? "MUTED" : "SFX ON";
    }
    startNewRun() {
      this.screen = "playing";
      this.missions = createMissions(this.runVariant);
      this.missionIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.stats = {
        validated: 0,
        mismatchesRejected: 0,
        aliensFed: 0,
        mistakes: 0
      };
      this.transitionTimer = 0;
      this.dismissAlien(true);
      this.loadMission(0);
      this.titleOverlay.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
      this.topBar.classList.remove("hidden");
      this.controlDock.classList.remove("hidden");
      const ticker = document.getElementById("ticker-strip");
      if (ticker) ticker.classList.remove("hidden");
      this.showToast(this.currentMission().briefing, "good", 4.5);
      this.syncUi();
    }
    currentMission() {
      return this.missions[Math.min(this.missionIndex, this.missions.length - 1)];
    }
    loadMission(index) {
      this.missionIndex = index;
      const m = this.currentMission();
      this.regressions = fitAllModels(m.points, m.trueModel);
      this.selectedModel = m.initialModel;
      this.prevResult = null;
      this.modelBlend = 1;
      this.rejectedModels.clear();
      this.syncUi();
      if (m.gremlinRaid && !this.raidTriggeredForMission.has(m.id)) {
        this.raidTriggeredForMission.add(m.id);
        this.triggerAlien("Zorp popped out of the mismatch alarm!");
      }
    }
    selectModel(model) {
      if (this.screen !== "playing" || this.alien.active || this.transitionTimer > 0) return;
      if (this.selectedModel === model) return;
      this.prevResult = this.regressions[this.selectedModel];
      this.selectedModel = model;
      this.modelBlend = 0;
      this.audio.playToggle();
      this.syncUi();
    }
    rejectModel() {
      if (this.screen !== "playing" || this.alien.active || this.transitionTimer > 0) return;
      const m = this.currentMission();
      const res = this.regressions[this.selectedModel];
      if (res.isPatterned) {
        if (this.rejectedModels.has(this.selectedModel)) {
          this.showToast("Already rejected! Try another candidate model.", "warn", 2);
          this.audio.playClick();
          return;
        }
        this.rejectedModels.add(this.selectedModel);
        this.stats.mismatchesRejected++;
        this.streak++;
        const bonus = 150 + this.streak * 25;
        this.score += bonus;
        this.persistHighScore();
        this.audio.playRejectGood();
        this.triggerFlash("#ffb020");
        this.renderer.spawnBurst(0.75, 0.45, "#ffb020", 18);
        this.showToast(
          `MISMATCH REJECTED! +${bonus} \u2014 Switch to a better-fitting model.`,
          "warn",
          2.6
        );
        const next = MODEL_ORDER.find((k) => !this.rejectedModels.has(k));
        if (next && next !== this.selectedModel) {
          this.prevResult = res;
          this.selectedModel = next;
          this.modelBlend = 0;
        }
        this.syncUi();
      } else {
        this.handleMistake(`You rejected the true ${m.trueModel.toUpperCase()} model!`);
      }
    }
    validateModel() {
      if (this.screen !== "playing" || this.alien.active || this.transitionTimer > 0) return;
      const m = this.currentMission();
      const res = this.regressions[this.selectedModel];
      if (!res.isPatterned) {
        this.stats.validated++;
        this.streak++;
        const bonus = 300 + this.streak * 50;
        this.score += bonus;
        this.persistHighScore();
        this.audio.playValidate();
        this.triggerFlash("#34f5a5");
        this.renderer.spawnBurst(0.5, 0.45, "#34f5a5", 28);
        this.showToast(
          `MODEL VALIDATED! ${m.trueModel.toUpperCase()} confirmed (+${bonus})`,
          "good",
          2
        );
        this.transitionTimer = 1.45;
        this.syncUi();
      } else {
        this.handleMistake(
          `${this.selectedModel.toUpperCase()} residuals form a ${res.patternLabel}!`
        );
      }
    }
    handleMistake(reason) {
      this.stats.mistakes++;
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playMismatch();
      this.triggerFlash("#ff5b69");
      this.renderer.spawnBurst(0.75, 0.48, "#ff5b69", 22);
      if (this.lives <= 0) {
        this.showToast("CONSOLE INTEGRITY CRITICAL! Mission aborted.", "alert", 2.4);
        this.endRun(false);
        return;
      }
      this.triggerAlien(reason);
      this.syncUi();
    }
    triggerAlien(reason) {
      const m = this.currentMission();
      const seed = m.id * 1009 + this.stats.aliensFed * 37 + this.stats.mistakes * 13 + 7;
      const challenge = createSlopeChallenge(m.points, seed);
      this.alien = {
        active: true,
        mood: "hungry",
        reason,
        challenge,
        enterProgress: 0,
        happyTimer: 0,
        hiccupTimer: 0,
        scramblePhase: 0
      };
      this.audio.playAlienChirp();
      this.renderAlienCard();
      this.alienCard.classList.remove("hidden");
      this.slopeInput.value = "";
      this.syncUi();
    }
    renderAlienCard() {
      const ch = this.alien.challenge;
      if (!ch) return;
      this.alienReasonEl.textContent = this.alien.reason;
      this.slopeP1El.textContent = `P1(${ch.p1.x}, ${ch.p1.y})`;
      this.slopeP2El.textContent = `P2(${ch.p2.x}, ${ch.p2.y})`;
      if (ch.hintShown) {
        this.slopeHintEl.textContent = `rise = ${ch.rise}, run = ${ch.run}`;
        this.slopeHintEl.classList.remove("hidden");
      } else {
        this.slopeHintEl.classList.add("hidden");
      }
      this.slopeChoicesEl.innerHTML = "";
      for (const val of ch.choices) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slope-choice-btn";
        btn.textContent = String(val);
        btn.addEventListener("click", () => this.submitSlope(val));
        this.slopeChoicesEl.appendChild(btn);
      }
    }
    submitSlope(value) {
      if (!this.alien.active || !this.alien.challenge || this.alien.happyTimer > 0) return;
      const ch = this.alien.challenge;
      ch.attempts++;
      if (Math.abs(value - ch.answer) < 0.015) {
        this.alien.mood = "happy";
        this.alien.happyTimer = 0.95;
        this.stats.aliensFed++;
        const bonus = ch.attempts === 1 ? 200 : 120;
        this.score += bonus;
        this.persistHighScore();
        this.audio.playAlienMunch();
        this.triggerFlash("#34f5a5");
        this.renderer.spawnBurst(0.82, 0.55, "#34f5a5", 24);
        this.showToast(`ZORP FED! Slope m = ${ch.answer} (+${bonus})`, "good", 2.2);
        this.slopeInput.value = "";
        this.syncUi();
      } else {
        this.alien.mood = "hiccup";
        this.alien.hiccupTimer = 0.7;
        ch.hintShown = true;
        this.audio.playMismatch();
        this.renderAlienCard();
        this.showToast("Zorp hiccupped! Check rise / run = (y\u2082 \u2212 y\u2081) / (x\u2082 \u2212 x\u2081).", "warn", 2.2);
      }
    }
    dismissAlien(immediate = false) {
      this.alien.active = false;
      this.alien.challenge = null;
      this.alien.happyTimer = 0;
      this.alien.hiccupTimer = 0;
      this.alienCard.classList.add("hidden");
      if (!immediate) {
        this.syncUi();
      }
    }
    endRun(victory) {
      this.screen = "gameover";
      this.dismissAlien(true);
      this.persistHighScore();
      if (victory) {
        this.audio.playMissionComplete();
        this.debriefKickerEl.textContent = "TELEMETRY LOG COMPLETE";
        this.debriefHeadingEl.textContent = "ALL SENSORS CALIBRATED";
      } else {
        this.debriefKickerEl.textContent = "CONSOLE LOCKOUT";
        this.debriefHeadingEl.textContent = "DIAGNOSTIC SHIFT ENDED";
      }
      const rank = victory && this.stats.mistakes === 0 ? "CHIEF FLIGHT STATISTICIAN" : victory ? "SENIOR TELEMETRY ANALYST" : "JUNIOR RESIDUAL INSPECTOR";
      this.debriefRankEl.textContent = rank;
      this.finalScoreEl.textContent = String(this.score);
      this.finalBestEl.textContent = String(this.highScore);
      this.finalValidatedEl.textContent = `${this.stats.validated} / ${this.missions.length}`;
      this.finalAliensEl.textContent = String(this.stats.aliensFed);
      this.gameoverOverlay.classList.remove("hidden");
      this.syncTitleBest();
      this.syncUi();
    }
    triggerFlash(color) {
      this.flashColor = color;
      this.flashAlpha = 1;
    }
    showToast(text, variant, duration = 2.4) {
      this.feedbackToast.textContent = text;
      this.feedbackToast.className = `feedback-toast ${variant}`;
      this.toastTimer = duration;
    }
    scrambleDigits(text) {
      const glyphs = "0123456789?#$%";
      const phase = Math.floor(this.alien.scramblePhase * 12);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (/[0-9]/.test(ch)) {
          out += glyphs[(i * 5 + phase) % glyphs.length];
        } else {
          out += ch;
        }
      }
      return out;
    }
    syncUi() {
      const m = this.currentMission();
      const res = this.regressions[this.selectedModel];
      this.missionCodeEl.textContent = m.code;
      this.missionProgressEl.textContent = `MISSION ${this.missionIndex + 1} / ${this.missions.length}`;
      this.missionTitleEl.textContent = `${m.title} \u2014 ${m.subtitle}`;
      this.hudLivesEl.textContent = "\u25CF".repeat(this.lives) + "\u25CB".repeat(Math.max(0, 3 - this.lives));
      this.hudLivesEl.style.color = this.lives <= 1 ? "#ff5b69" : "#34f5a5";
      this.hudStreakEl.textContent = String(this.streak);
      this.hudScoreEl.textContent = String(this.score);
      for (const btn of this.modelButtons) {
        const model = btn.dataset.model;
        btn.classList.toggle("active", model === this.selectedModel);
        const isRej = this.rejectedModels.has(model);
        btn.classList.toggle("rejected", isRej);
        const stamp = btn.querySelector(".reject-stamp");
        if (stamp) stamp.classList.toggle("hidden", !isRej);
        btn.disabled = this.alien.active || this.transitionTimer > 0;
      }
      this.btnReject.disabled = this.alien.active || this.transitionTimer > 0;
      this.btnValidate.disabled = this.alien.active || this.transitionTimer > 0;
      const scrambled = this.alien.active && this.alien.happyTimer <= 0;
      const eqText = scrambled ? this.scrambleDigits(res.equation) : res.equation;
      const r2Text = scrambled ? this.scrambleDigits(res.r2.toFixed(3)) : res.r2.toFixed(3);
      const rSigned = (res.r >= 0 ? "+" : "") + res.r.toFixed(3);
      const rText = scrambled ? this.scrambleDigits(rSigned) : rSigned;
      this.readoutEqEl.textContent = eqText;
      this.readoutEqEl.classList.toggle("scrambled", scrambled);
      this.readoutR2El.textContent = r2Text;
      this.readoutR2El.classList.toggle("scrambled", scrambled);
      this.readoutREl.textContent = rText;
      this.readoutREl.classList.toggle("scrambled", scrambled);
      this.barR2El.style.width = `${Math.round(res.r2 * 100)}%`;
      this.barREl.style.width = `${Math.round(Math.abs(res.r) * 100)}%`;
      this.syncWindowHandle();
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      if (this.screen === "title" && pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.35;
        void this.audio.unlockAndStartBgm();
        this.startNewRun();
        return;
      }
      if (this.screen !== "playing" || this.alien.active) return;
      if (pad.buttons[4]?.pressed || pad.axes[0] < -0.6) {
        this.gamepadCooldown = 0.25;
        const idx = (MODEL_ORDER.indexOf(this.selectedModel) + 2) % 3;
        this.selectModel(MODEL_ORDER[idx]);
      } else if (pad.buttons[5]?.pressed || pad.axes[0] > 0.6) {
        this.gamepadCooldown = 0.25;
        const idx = (MODEL_ORDER.indexOf(this.selectedModel) + 1) % 3;
        this.selectModel(MODEL_ORDER[idx]);
      } else if (pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.validateModel();
      } else if (pad.buttons[1]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.rejectModel();
      }
    }
    step(dt) {
      if (this.paused) return;
      const clamped = Math.min(dt, 0.1);
      this.time += clamped;
      if (this.modelBlend < 1) {
        this.modelBlend = Math.min(1, this.modelBlend + clamped * 5.5);
      }
      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - clamped * 2.2);
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= clamped;
        if (this.toastTimer <= 0) {
          this.feedbackToast.textContent = this.currentMission().briefing;
          this.feedbackToast.className = "feedback-toast";
        }
      }
      if (this.transitionTimer > 0) {
        this.transitionTimer -= clamped;
        if (this.transitionTimer <= 0) {
          if (this.missionIndex + 1 < this.missions.length) {
            this.loadMission(this.missionIndex + 1);
            this.showToast(this.currentMission().briefing, "good", 3);
          } else {
            this.endRun(true);
          }
        }
      }
      if (this.alien.active) {
        this.alien.enterProgress = Math.min(1, this.alien.enterProgress + clamped * 3.2);
        this.alien.scramblePhase += clamped;
        if (this.alien.happyTimer > 0) {
          this.alien.happyTimer -= clamped;
          if (this.alien.happyTimer <= 0) {
            this.dismissAlien();
          }
        } else if (this.alien.hiccupTimer > 0) {
          this.alien.hiccupTimer -= clamped;
          if (this.alien.hiccupTimer <= 0) {
            this.alien.mood = "hungry";
          }
        }
        if (this.alien.active && this.alien.happyTimer <= 0) {
          const res = this.regressions[this.selectedModel];
          this.readoutEqEl.textContent = this.scrambleDigits(res.equation);
          this.readoutR2El.textContent = this.scrambleDigits(res.r2.toFixed(3));
          const rSigned = (res.r >= 0 ? "+" : "") + res.r.toFixed(3);
          this.readoutREl.textContent = this.scrambleDigits(rSigned);
        }
      }
      if (this.screen === "title") {
        const demoIdx = Math.floor(this.time / 3.2) % 3;
        const demoModel = MODEL_ORDER[demoIdx];
        if (demoModel !== this.selectedModel) {
          this.prevResult = this.regressions[this.selectedModel];
          this.selectedModel = demoModel;
          this.modelBlend = 0;
        }
      }
      this.pollGamepad(clamped);
      this.renderer.updateParticles(clamped);
      this.renderFrame();
      this.syncWindowHandle();
    }
    renderFrame() {
      const rect = this.monitorStage.getBoundingClientRect();
      const stageRect = rect.width > 50 && rect.height > 50 ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : { left: 16, top: 64, width: window.innerWidth - 32, height: window.innerHeight - 140 };
      this.renderer.render({
        mission: this.currentMission(),
        selectedModel: this.selectedModel,
        result: this.regressions[this.selectedModel],
        prevResult: this.prevResult,
        modelBlend: this.modelBlend,
        alien: this.alien,
        time: this.time,
        flashAlpha: this.flashAlpha,
        flashColor: this.flashColor,
        stageRect,
        isTitle: this.screen === "title"
      });
    }
    loop = (now) => {
      const dt = (now - this.lastRafTime) / 1e3;
      this.lastRafTime = now;
      this.step(Math.max(0, dt));
      this.rafId = requestAnimationFrame(this.loop);
    };
    registerWindowHandle() {
      const handle = {
        state: {
          screen: this.screen,
          score: this.score,
          highScore: this.highScore,
          lives: this.lives,
          streak: this.streak,
          missionIndex: this.missionIndex,
          missionCount: this.missions.length,
          selectedModel: this.selectedModel,
          trueModel: this.currentMission().trueModel,
          alienActive: this.alien.active,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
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
          this.lastRafTime = performance.now();
        },
        selectModel: (model) => this.selectModel(model),
        validateModel: () => this.validateModel(),
        rejectModel: () => this.rejectModel(),
        submitSlope: (val) => this.submitSlope(val)
      };
      window.game = handle;
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.score;
      window.game.state.highScore = this.highScore;
      window.game.state.lives = this.lives;
      window.game.state.streak = this.streak;
      window.game.state.missionIndex = this.missionIndex;
      window.game.state.missionCount = this.missions.length;
      window.game.state.selectedModel = this.selectedModel;
      window.game.state.trueModel = this.currentMission().trueModel;
      window.game.state.alienActive = this.alien.active;
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new TelemetryGame();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWlzc2lvbnMudHMiLCAiLi4vc3JjL3JlZ3Jlc3Npb24udHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9taXNzaW9uX2NvbnRyb2wubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHRvZ2dsZTogJ2Fzc2V0cy9hdWRpby9zZnhfbW9kZWxfdG9nZ2xlLndhdicsXG4gIHZhbGlkYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWxpZGF0ZS53YXYnLFxuICByZWplY3RHb29kOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZWplY3RfZ29vZC53YXYnLFxuICBtaXNtYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfbWlzbWF0Y2gud2F2JyxcbiAgYWxpZW5DaGlycDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxpZW5fY2hpcnAud2F2JyxcbiAgYWxpZW5NdW5jaDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxpZW5fbXVuY2gud2F2JyxcbiAgbWlzc2lvbkNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9taXNzaW9uX2NvbXBsZXRlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0Y2lfYXVkaW9fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkICYmICF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5tYW5hZ2VyXG4gICAgICAgIC5sb2FkKFRSQUNLUylcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIGF3YWl0IHRoaXMubG9hZGluZ1Byb21pc2U7XG4gICAgfVxuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcGxheVRvZ2dsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3RvZ2dsZScsIHsgdm9sdW1lOiAwLjYyLCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5VmFsaWRhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd2YWxpZGF0ZScsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgcGxheVJlamVjdEdvb2QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdyZWplY3RHb29kJywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgfVxuXG4gIHBsYXlNaXNtYXRjaCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ21pc21hdGNoJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwbGF5QWxpZW5DaGlycCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2FsaWVuQ2hpcnAnLCB7IHZvbHVtZTogMC43OCwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcGxheUFsaWVuTXVuY2goKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdhbGllbk11bmNoJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHBsYXlNaXNzaW9uQ29tcGxldGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdtaXNzaW9uQ29tcGxldGUnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERhdGFQb2ludCwgTWlzc2lvbkNvbmZpZywgU2xvcGVDaGFsbGVuZ2UgfSBmcm9tICcuL3R5cGVzJztcblxuLyoqIERldGVybWluaXN0aWMgbXVsYmVycnkzMiBQUk5HIGZvciByZXByb2R1Y2libGUsIGJhbGFuY2VkIHRlbGVtZXRyeSBkYXRhc2V0cyAqL1xuZnVuY3Rpb24gbXVsYmVycnkzMihzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgYSA9IHNlZWQgPj4+IDA7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgYSB8PSAwO1xuICAgIGEgPSAoYSArIDB4NmQyYjc5ZjUpIHwgMDtcbiAgICBsZXQgdCA9IE1hdGguaW11bChhIF4gKGEgPj4+IDE1KSwgMSB8IGEpO1xuICAgIHQgPSAodCArIE1hdGguaW11bCh0IF4gKHQgPj4+IDcpLCA2MSB8IHQpKSBeIHQ7XG4gICAgcmV0dXJuICgodCBeICh0ID4+PiAxNCkpID4+PiAwKSAvIDQyOTQ5NjcyOTY7XG4gIH07XG59XG5cbi8qKiBHZW5lcmF0ZSB6ZXJvLW1lYW4gYmFsYW5jZWQgcmFuZG9tIG5vaXNlIHRoYXQgbG9va3MgZ2VudWluZWx5IHJhbmRvbSBvbiB0aGUgcmVzaWR1YWwgcGxvdCAqL1xuZnVuY3Rpb24gZ2VuZXJhdGVCYWxhbmNlZE5vaXNlKGNvdW50OiBudW1iZXIsIGFtcGxpdHVkZTogbnVtYmVyLCBzZWVkOiBudW1iZXIpOiBudW1iZXJbXSB7XG4gIGNvbnN0IHJuZyA9IG11bGJlcnJ5MzIoc2VlZCk7XG4gIGNvbnN0IHJhdzogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgLy8gQXBwcm94aW1hdGUgR2F1c3NpYW4gdmlhIHN1bSBvZiAzIHVuaWZvcm1zXG4gICAgY29uc3QgZyA9IChybmcoKSArIHJuZygpICsgcm5nKCkgLSAxLjUpICogMS4xNTtcbiAgICAvLyBBbHRlcm5hdGUgc2xpZ2h0IHBvbGFyaXR5IG51ZGdlIHNvIHNtYWxsLU4gcmVzaWR1YWxzIGRvbid0IGFjY2lkZW50YWxseSBsb29rIGN1cnZlZFxuICAgIGNvbnN0IGFsdCA9IGkgJSAyID09PSAwID8gMC4yNSA6IC0wLjI1O1xuICAgIHJhdy5wdXNoKChnICogMC43OCArIGFsdCAqICgwLjQgKyBybmcoKSAqIDAuNikpICogYW1wbGl0dWRlKTtcbiAgfVxuICBjb25zdCBtZWFuID0gcmF3LnJlZHVjZSgocywgdikgPT4gcyArIHYsIDApIC8gY291bnQ7XG4gIHJldHVybiByYXcubWFwKCh2KSA9PiB2IC0gbWVhbik7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkRGF0YXNldChcbiAgeFZhbHVlczogbnVtYmVyW10sXG4gIGZuOiAoeDogbnVtYmVyKSA9PiBudW1iZXIsXG4gIG5vaXNlQW1wOiBudW1iZXIsXG4gIHNlZWQ6IG51bWJlclxuKTogRGF0YVBvaW50W10ge1xuICBjb25zdCBub2lzZSA9IGdlbmVyYXRlQmFsYW5jZWROb2lzZSh4VmFsdWVzLmxlbmd0aCwgbm9pc2VBbXAsIHNlZWQpO1xuICByZXR1cm4geFZhbHVlcy5tYXAoKHgsIGlkeCkgPT4gKHtcbiAgICB4LFxuICAgIHk6IE51bWJlcigoZm4oeCkgKyBub2lzZVtpZHhdKS50b0ZpeGVkKDIpKSxcbiAgfSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlTWlzc2lvbnMocnVuVmFyaWFudCA9IDApOiBNaXNzaW9uQ29uZmlnW10ge1xuICBjb25zdCBzID0gcnVuVmFyaWFudCAqIDk3O1xuXG4gIC8vIE1pc3Npb24gMTogTGluZWFyIChsb3cgbm9pc2UpIFx1MjAxNCBUaHJ1c3RlciBWZWxvY2l0eSB2cyBCdXJuIFRpbWVcbiAgY29uc3QgbTFYID0gWzEsIDIsIDMsIDQsIDUsIDYsIDcsIDgsIDksIDEwLCAxMSwgMTIsIDEzLCAxNF07XG4gIGNvbnN0IG0xUG9pbnRzID0gYnVpbGREYXRhc2V0KG0xWCwgKHgpID0+IDEyICsgMy40ICogeCwgMS41LCAxMDEgKyBzKTtcblxuICAvLyBNaXNzaW9uIDI6IFF1YWRyYXRpYyAodXB3YXJkKSBcdTIwMTQgQXRtb3NwaGVyaWMgRW50cnkgSGVhdCB2cyBEZXNjZW50IFRpbWVcbiAgLy8gQ2xhc3NpYyBBbGdlYnJhIDEgbGVzc29uOiBMaW5lYXIgUl4yIGlzIH4wLjkzLCBidXQgcmVzaWR1YWwgcGxvdCBpcyBhIGNyaXNwIFUtc2hhcGUhXG4gIGNvbnN0IG0yWCA9IFswLCAxLCAyLCAzLCA0LCA1LCA2LCA3LCA4LCA5LCAxMCwgMTEsIDEyLCAxM107XG4gIGNvbnN0IG0yUG9pbnRzID0gYnVpbGREYXRhc2V0KG0yWCwgKHgpID0+IDE4ICsgMC45ICogeCArIDAuNzIgKiB4ICogeCwgMi4yLCAyMDIgKyBzKTtcblxuICAvLyBNaXNzaW9uIDM6IEV4cG9uZW50aWFsIChncm93dGgpIFx1MjAxNCBJb24gVGhydXN0ZXIgU3VyZ2UgdnMgUmVhY3RvciBDaGFyZ2VcbiAgLy8gTGluZWFyIGxlYXZlcyBhIHNoYXJwIFUtY3VydmU7IFF1YWRyYXRpYyBhbHNvIHNob3dzIHNsaWdodCBTLWN1cnZlIHJlc2lkdWFscy5cbiAgY29uc3QgbTNYID0gWzAsIDEsIDIsIDMsIDQsIDUsIDYsIDcsIDgsIDksIDEwLCAxMSwgMTJdO1xuICBjb25zdCBtM1BvaW50cyA9IGJ1aWxkRGF0YXNldChtM1gsICh4KSA9PiA0LjUgKiBNYXRoLmV4cCgwLjI4ICogeCksIDEuOSwgMzAzICsgcyk7XG5cbiAgLy8gTWlzc2lvbiA0OiBRdWFkcmF0aWMgKGRvd253YXJkIGFyYykgXHUyMDE0IEx1bmFyIERlc2NlbnQgVHJhamVjdG9yeVxuICBjb25zdCBtNFggPSBbMCwgMSwgMiwgMywgNCwgNSwgNiwgNywgOCwgOSwgMTAsIDExLCAxMiwgMTMsIDE0XTtcbiAgY29uc3QgbTRQb2ludHMgPSBidWlsZERhdGFzZXQoXG4gICAgbTRYLFxuICAgICh4KSA9PiAyNCArIDEzLjUgKiB4IC0gMC44NSAqIHggKiB4LFxuICAgIDIuMSxcbiAgICA0MDQgKyBzXG4gICk7XG5cbiAgLy8gTWlzc2lvbiA1OiBFeHBvbmVudGlhbCAoZGVjYXkpIFx1MjAxNCBEZWVwLVNwYWNlIFNpZ25hbCBBdHRlbnVhdGlvblxuICBjb25zdCBtNVggPSBbMCwgMSwgMiwgMywgNCwgNSwgNiwgNywgOCwgOSwgMTAsIDExLCAxMiwgMTNdO1xuICBjb25zdCBtNVBvaW50cyA9IGJ1aWxkRGF0YXNldChtNVgsICh4KSA9PiAxMTUgKiBNYXRoLmV4cCgtMC4yNCAqIHgpICsgNCwgMS44LCA1MDUgKyBzKTtcblxuICAvLyBNaXNzaW9uIDY6IExpbmVhciAoaGlnaGVyIHJlYWxpc3RpYyBzZW5zb3Igbm9pc2UpIFx1MjAxNCBSZWxhdGl2aXN0aWMgRHJpZnQgU2Vuc29yXG4gIC8vIFRlc3RzIHJlY29nbml6aW5nIHJhbmRvbSByZXNpZHVhbCBzY2F0dGVyIGFyb3VuZCB6ZXJvIHdpdGhvdXQgb3ZlcmZpdHRpbmchXG4gIGNvbnN0IG02WCA9IFsxLCAyLCAzLCA0LCA1LCA2LCA3LCA4LCA5LCAxMCwgMTEsIDEyLCAxMywgMTQsIDE1LCAxNl07XG4gIGNvbnN0IG02UG9pbnRzID0gYnVpbGREYXRhc2V0KG02WCwgKHgpID0+IDg1IC0gMy42ICogeCwgNC4yLCA2MDYgKyBzKTtcblxuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIGlkOiAxLFxuICAgICAgY29kZTogJ1RMTS0wMScsXG4gICAgICB0aXRsZTogJ09yYml0YWwgRHJpZnQgQ2FsaWJyYXRpb24nLFxuICAgICAgc3VidGl0bGU6ICdUaHJ1c3RlciBWZWxvY2l0eSB2cy4gQnVybiBUaW1lJyxcbiAgICAgIHhMYWJlbDogJ0J1cm4gVGltZScsXG4gICAgICB5TGFiZWw6ICdWZWxvY2l0eScsXG4gICAgICB4VW5pdDogJ3MnLFxuICAgICAgeVVuaXQ6ICdtL3MnLFxuICAgICAgdHJ1ZU1vZGVsOiAnbGluZWFyJyxcbiAgICAgIGluaXRpYWxNb2RlbDogJ2xpbmVhcicsXG4gICAgICBwb2ludHM6IG0xUG9pbnRzLFxuICAgICAgYnJpZWZpbmc6ICdJbnNwZWN0IHRoZSByZXNpZHVhbHMgYXJvdW5kIHplcm8uIFJhbmRvbSBzY2F0dGVyIGNvbmZpcm1zIHRoZSBwaHlzaWNzIG1vZGVsLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogMixcbiAgICAgIGNvZGU6ICdUTE0tMDInLFxuICAgICAgdGl0bGU6ICdBdG1vc3BoZXJpYyBFbnRyeSBIZWF0JyxcbiAgICAgIHN1YnRpdGxlOiAnSGVhdC1TaGllbGQgVGVtcCB2cy4gRGVzY2VudCBUaW1lJyxcbiAgICAgIHhMYWJlbDogJ0Rlc2NlbnQgVGltZScsXG4gICAgICB5TGFiZWw6ICdTaGllbGQgVGVtcCcsXG4gICAgICB4VW5pdDogJ3MnLFxuICAgICAgeVVuaXQ6ICdcdTAwQjBDJyxcbiAgICAgIHRydWVNb2RlbDogJ3F1YWRyYXRpYycsXG4gICAgICBpbml0aWFsTW9kZWw6ICdsaW5lYXInLFxuICAgICAgcG9pbnRzOiBtMlBvaW50cyxcbiAgICAgIGJyaWVmaW5nOiAnSGlnaCBSXHUwMEIyIGNhbiBkZWNlaXZlISBDaGVjayB0aGUgcmVzaWR1YWwgcGxvdCBmb3IgYSB0ZWxsdGFsZSBVLXNoYXBlZCBjdXJ2ZS4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6IDMsXG4gICAgICBjb2RlOiAnVExNLTAzJyxcbiAgICAgIHRpdGxlOiAnSW9uIFRocnVzdGVyIFN1cmdlJyxcbiAgICAgIHN1YnRpdGxlOiAnVGhydXN0IE91dHB1dCB2cy4gUmVhY3RvciBDaGFyZ2UnLFxuICAgICAgeExhYmVsOiAnQ2hhcmdlIFRpbWUnLFxuICAgICAgeUxhYmVsOiAnVGhydXN0JyxcbiAgICAgIHhVbml0OiAncycsXG4gICAgICB5VW5pdDogJ2tOJyxcbiAgICAgIHRydWVNb2RlbDogJ2V4cG9uZW50aWFsJyxcbiAgICAgIGluaXRpYWxNb2RlbDogJ2xpbmVhcicsXG4gICAgICBwb2ludHM6IG0zUG9pbnRzLFxuICAgICAgZ3JlbWxpblJhaWQ6IHRydWUsXG4gICAgICBicmllZmluZzogJ0NvbXBhcmUgUXVhZHJhdGljIHZzLiBFeHBvbmVudGlhbCByZXNpZHVhbHMgY2xvc2VseSB0byBpc29sYXRlIHJhcGlkIGdyb3d0aC4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6IDQsXG4gICAgICBjb2RlOiAnVExNLTA0JyxcbiAgICAgIHRpdGxlOiAnTHVuYXIgRGVzY2VudCBBcmMnLFxuICAgICAgc3VidGl0bGU6ICdDcmFmdCBBbHRpdHVkZSB2cy4gQXBwcm9hY2ggVGltZScsXG4gICAgICB4TGFiZWw6ICdBcHByb2FjaCcsXG4gICAgICB5TGFiZWw6ICdBbHRpdHVkZScsXG4gICAgICB4VW5pdDogJ21pbicsXG4gICAgICB5VW5pdDogJ2ttJyxcbiAgICAgIHRydWVNb2RlbDogJ3F1YWRyYXRpYycsXG4gICAgICBpbml0aWFsTW9kZWw6ICdleHBvbmVudGlhbCcsXG4gICAgICBwb2ludHM6IG00UG9pbnRzLFxuICAgICAgYnJpZWZpbmc6ICdSZWplY3QgbW9kZWxzIHRoYXQgcHJvZHVjZSBhbiBpbnZlcnRlZC1VIHJlc2lkdWFsIHdhdmUgYW5kIGxvY2sgdGhlIHRydWUgYXJjLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogNSxcbiAgICAgIGNvZGU6ICdUTE0tMDUnLFxuICAgICAgdGl0bGU6ICdEZWVwLVNwYWNlIFNpZ25hbCBEZWNheScsXG4gICAgICBzdWJ0aXRsZTogJ0NhcnJpZXIgU3RyZW5ndGggdnMuIE9yYml0YWwgRGlzdGFuY2UnLFxuICAgICAgeExhYmVsOiAnRGlzdGFuY2UnLFxuICAgICAgeUxhYmVsOiAnU2lnbmFsJyxcbiAgICAgIHhVbml0OiAnQVUnLFxuICAgICAgeVVuaXQ6ICdtVycsXG4gICAgICB0cnVlTW9kZWw6ICdleHBvbmVudGlhbCcsXG4gICAgICBpbml0aWFsTW9kZWw6ICdxdWFkcmF0aWMnLFxuICAgICAgcG9pbnRzOiBtNVBvaW50cyxcbiAgICAgIGdyZW1saW5SYWlkOiB0cnVlLFxuICAgICAgYnJpZWZpbmc6ICdTaWduYWwgZHJvcHMgcmFwaWRseSB0aGVuIGxldmVscyBvZmYuIFdhdGNoIGZvciBzdWJ0bGUgcmVzaWR1YWwgY3VydmF0dXJlLicsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogNixcbiAgICAgIGNvZGU6ICdUTE0tMDYnLFxuICAgICAgdGl0bGU6ICdSZWxhdGl2aXN0aWMgRHJpZnQgU2Vuc29yJyxcbiAgICAgIHN1YnRpdGxlOiAnR3lybyBPZmZzZXQgdnMuIE9yYml0IEN5Y2xlIChIaWdoIE5vaXNlKScsXG4gICAgICB4TGFiZWw6ICdPcmJpdCBDeWNsZScsXG4gICAgICB5TGFiZWw6ICdHeXJvIE9mZnNldCcsXG4gICAgICB4VW5pdDogJ29yYicsXG4gICAgICB5VW5pdDogJ21tJyxcbiAgICAgIHRydWVNb2RlbDogJ2xpbmVhcicsXG4gICAgICBpbml0aWFsTW9kZWw6ICdleHBvbmVudGlhbCcsXG4gICAgICBwb2ludHM6IG02UG9pbnRzLFxuICAgICAgYnJpZWZpbmc6ICdIZWF2eSBzZW5zb3Igbm9pc2UgbG93ZXJzIFJcdTAwQjIsIHlldCB0cnVlIHJlc2lkdWFscyBzdGlsbCBzY2F0dGVyIHJhbmRvbWx5IGFyb3VuZCAwLicsXG4gICAgfSxcbiAgXTtcbn1cblxuLyoqXG4gKiBDcmVhdGUgYSBmYXN0LCBtZW50YWwtbWF0aC1mcmllbmRseSBzbG9wZSBjaGFsbGVuZ2UgYW5jaG9yZWQgdG8gdGhlIGN1cnJlbnQgcGxvdCdzIHNjYWxlLlxuICogQWx3YXlzIHlpZWxkcyBhIGNsZWFuIGludGVnZXIgb3IgaGFsZi1pbnRlZ2VyIHNsb3BlIHNvIGZlZWRpbmcgdGhlIGFsaWVuIGlzIHNuYXBweSBhbmQgZnVuIVxuICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlU2xvcGVDaGFsbGVuZ2UocG9pbnRzOiBEYXRhUG9pbnRbXSwgc2VlZDogbnVtYmVyKTogU2xvcGVDaGFsbGVuZ2Uge1xuICBjb25zdCBybmcgPSBtdWxiZXJyeTMyKHNlZWQpO1xuICBjb25zdCB4cyA9IHBvaW50cy5tYXAoKHApID0+IHAueCk7XG4gIGNvbnN0IHlzID0gcG9pbnRzLm1hcCgocCkgPT4gcC55KTtcbiAgY29uc3QgbWluWCA9IE1hdGguZmxvb3IoTWF0aC5taW4oLi4ueHMpKTtcbiAgY29uc3QgbWF4WCA9IE1hdGguY2VpbChNYXRoLm1heCguLi54cykpO1xuICBjb25zdCBtaW5ZID0gTWF0aC5mbG9vcihNYXRoLm1pbiguLi55cykpO1xuICBjb25zdCBtYXhZID0gTWF0aC5jZWlsKE1hdGgubWF4KC4uLnlzKSk7XG5cbiAgY29uc3QgeVNwYW4gPSBNYXRoLm1heCgxMCwgbWF4WSAtIG1pblkpO1xuICBjb25zdCBwb3NzaWJsZVJ1bnMgPSBbMiwgMywgNCwgNV07XG4gIGNvbnN0IHJ1biA9IHBvc3NpYmxlUnVuc1tNYXRoLmZsb29yKHJuZygpICogcG9zc2libGVSdW5zLmxlbmd0aCldO1xuXG4gIC8vIENob29zZSBjbGVhbiBzbG9wZXMgc2NhbGVkIHRvIHRoZSBwbG90J3MgWSByYW5nZSBzbyBib3RoIHBvaW50cyBzaXQgdmlzaWJseSBpbnNpZGUgdGhlIG1vbml0b3JcbiAgY29uc3QgY2FuZGlkYXRlU2xvcGVzID1cbiAgICB5U3BhbiA+IDYwXG4gICAgICA/IFs0LCA1LCA2LCAtNCwgLTUsIDMsIC0zLCAyXVxuICAgICAgOiB5U3BhbiA+IDMwXG4gICAgICAgID8gWzIsIDMsIDQsIC0yLCAtMywgMS41LCAtMS41LCAyLjVdXG4gICAgICAgIDogWzEsIDIsIDMsIC0xLCAtMiwgMC41LCAxLjUsIC0xLjVdO1xuXG4gIC8vIEZpbHRlciBzbG9wZXMgd2hvc2UgcmlzZSBmaXRzIGNvbWZvcnRhYmx5IGluc2lkZSB0aGUgcGxvdCdzIHktcmFuZ2VcbiAgY29uc3QgdmFsaWRTbG9wZXMgPSBjYW5kaWRhdGVTbG9wZXMuZmlsdGVyKChzbCkgPT4ge1xuICAgIGNvbnN0IHJpc2UgPSBzbCAqIHJ1bjtcbiAgICByZXR1cm4gTnVtYmVyLmlzSW50ZWdlcihyaXNlKSAmJiBNYXRoLmFicyhyaXNlKSA8PSB5U3BhbiAqIDAuNjUgJiYgTWF0aC5hYnMocmlzZSkgPj0gMjtcbiAgfSk7XG4gIGNvbnN0IGFuc3dlciA9XG4gICAgdmFsaWRTbG9wZXMubGVuZ3RoID4gMFxuICAgICAgPyB2YWxpZFNsb3Blc1tNYXRoLmZsb29yKHJuZygpICogdmFsaWRTbG9wZXMubGVuZ3RoKV1cbiAgICAgIDogMjtcbiAgY29uc3QgcmlzZSA9IGFuc3dlciAqIHJ1bjtcblxuICBjb25zdCBtYXhTdGFydFggPSBNYXRoLm1heChtaW5YICsgMSwgbWF4WCAtIHJ1biAtIDEpO1xuICBjb25zdCB4MSA9IG1pblggKyAxICsgTWF0aC5mbG9vcihybmcoKSAqIE1hdGgubWF4KDEsIG1heFN0YXJ0WCAtIG1pblgpKTtcbiAgY29uc3QgeDIgPSB4MSArIHJ1bjtcblxuICAvLyBQb3NpdGlvbiB5MSBzbyBib3RoIHkxIGFuZCB5MiBzdGF5IHdlbGwgaW5zaWRlIFttaW5ZLCBtYXhZXVxuICBjb25zdCBsb3dZID0gTWF0aC5jZWlsKG1pblkgKyB5U3BhbiAqIDAuMTggKyAocmlzZSA8IDAgPyBNYXRoLmFicyhyaXNlKSA6IDApKTtcbiAgY29uc3QgaGlnaFkgPSBNYXRoLmZsb29yKG1heFkgLSB5U3BhbiAqIDAuMTggLSAocmlzZSA+IDAgPyByaXNlIDogMCkpO1xuICBjb25zdCB5MSA9XG4gICAgaGlnaFkgPiBsb3dZXG4gICAgICA/IGxvd1kgKyBNYXRoLmZsb29yKHJuZygpICogKGhpZ2hZIC0gbG93WSArIDEpKVxuICAgICAgOiBNYXRoLnJvdW5kKChtaW5ZICsgbWF4WSkgLyAyIC0gcmlzZSAvIDIpO1xuICBjb25zdCB5MiA9IHkxICsgcmlzZTtcblxuICAvLyBHZW5lcmF0ZSAzIHNtYXJ0LCBkaXN0aW5jdCBkaXN0cmFjdG9ycyAoZS5nLiwgd3Jvbmcgc2lnbiwgaW52ZXJ0ZWQgcnVuL3Jpc2UsIG9mZi1ieS0xKVxuICBjb25zdCBkaXN0cmFjdG9yUG9vbDogbnVtYmVyW10gPSBbXG4gICAgLWFuc3dlcixcbiAgICBOdW1iZXIoKGFuc3dlciArIDEpLnRvRml4ZWQoMikpLFxuICAgIE51bWJlcigoYW5zd2VyIC0gMSkudG9GaXhlZCgyKSksXG4gICAgTnVtYmVyKChhbnN3ZXIgKyAyKS50b0ZpeGVkKDIpKSxcbiAgICBOdW1iZXIoKGFuc3dlciAtIDIpLnRvRml4ZWQoMikpLFxuICAgIE51bWJlcigoYW5zd2VyICogMikudG9GaXhlZCgyKSksXG4gIF07XG4gIGlmIChNYXRoLmFicyhyaXNlKSA+IDApIHtcbiAgICBjb25zdCBpbnYgPSBOdW1iZXIoKHJ1biAvIHJpc2UpLnRvRml4ZWQoMikpO1xuICAgIGlmIChOdW1iZXIuaXNJbnRlZ2VyKGludiAqIDIpKSBkaXN0cmFjdG9yUG9vbC5wdXNoKGludik7XG4gIH1cblxuICBjb25zdCBjaG9pY2VTZXQgPSBuZXcgU2V0PG51bWJlcj4oW2Fuc3dlcl0pO1xuICBmb3IgKGNvbnN0IGQgb2YgZGlzdHJhY3RvclBvb2wpIHtcbiAgICBpZiAoY2hvaWNlU2V0LnNpemUgPj0gNCkgYnJlYWs7XG4gICAgaWYgKGQgIT09IGFuc3dlciAmJiBOdW1iZXIuaXNGaW5pdGUoZCkgJiYgTWF0aC5hYnMoZCkgPD0gMjApIHtcbiAgICAgIGNob2ljZVNldC5hZGQoZCk7XG4gICAgfVxuICB9XG4gIGxldCBmYWxsYmFjayA9IDE7XG4gIHdoaWxlIChjaG9pY2VTZXQuc2l6ZSA8IDQpIHtcbiAgICBpZiAoIWNob2ljZVNldC5oYXMoYW5zd2VyICsgZmFsbGJhY2spKSBjaG9pY2VTZXQuYWRkKGFuc3dlciArIGZhbGxiYWNrKTtcbiAgICBmYWxsYmFjaysrO1xuICB9XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyBzaHVmZmxlXG4gIGNvbnN0IGNob2ljZXMgPSBBcnJheS5mcm9tKGNob2ljZVNldCk7XG4gIGZvciAobGV0IGkgPSBjaG9pY2VzLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBjb25zdCBqID0gTWF0aC5mbG9vcihybmcoKSAqIChpICsgMSkpO1xuICAgIFtjaG9pY2VzW2ldLCBjaG9pY2VzW2pdXSA9IFtjaG9pY2VzW2pdLCBjaG9pY2VzW2ldXTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcDE6IHsgeDogeDEsIHk6IHkxIH0sXG4gICAgcDI6IHsgeDogeDIsIHk6IHkyIH0sXG4gICAgcmlzZSxcbiAgICBydW4sXG4gICAgYW5zd2VyLFxuICAgIGNob2ljZXMsXG4gICAgaGludFNob3duOiBmYWxzZSxcbiAgICBhdHRlbXB0czogMCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IERhdGFQb2ludCwgTW9kZWxUeXBlLCBSZWdyZXNzaW9uUmVzdWx0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmZ1bmN0aW9uIGZtdENvZWZmKG46IG51bWJlciwgZGlnaXRzID0gMik6IHN0cmluZyB7XG4gIGNvbnN0IGZpeGVkID0gTWF0aC5hYnMobikgPCAwLjAwNSA/IDAgOiBuO1xuICByZXR1cm4gZml4ZWQudG9GaXhlZChkaWdpdHMpO1xufVxuXG4vKiogU29sdmUgYSAzeDMgbGluZWFyIHN5c3RlbSBBICogeCA9IGIgdXNpbmcgR2F1c3NpYW4gZWxpbWluYXRpb24gd2l0aCBwYXJ0aWFsIHBpdm90aW5nICovXG5mdW5jdGlvbiBzb2x2ZTN4MyhBOiBudW1iZXJbXVtdLCBiOiBudW1iZXJbXSk6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSB7XG4gIGNvbnN0IE0gPSBbXG4gICAgW0FbMF1bMF0sIEFbMF1bMV0sIEFbMF1bMl0sIGJbMF1dLFxuICAgIFtBWzFdWzBdLCBBWzFdWzFdLCBBWzFdWzJdLCBiWzFdXSxcbiAgICBbQVsyXVswXSwgQVsyXVsxXSwgQVsyXVsyXSwgYlsyXV0sXG4gIF07XG5cbiAgZm9yIChsZXQgY29sID0gMDsgY29sIDwgMzsgY29sKyspIHtcbiAgICBsZXQgcGl2b3QgPSBjb2w7XG4gICAgZm9yIChsZXQgcm93ID0gY29sICsgMTsgcm93IDwgMzsgcm93KyspIHtcbiAgICAgIGlmIChNYXRoLmFicyhNW3Jvd11bY29sXSkgPiBNYXRoLmFicyhNW3Bpdm90XVtjb2xdKSkge1xuICAgICAgICBwaXZvdCA9IHJvdztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHBpdm90ICE9PSBjb2wpIHtcbiAgICAgIGNvbnN0IHRtcCA9IE1bY29sXTtcbiAgICAgIE1bY29sXSA9IE1bcGl2b3RdO1xuICAgICAgTVtwaXZvdF0gPSB0bXA7XG4gICAgfVxuICAgIGNvbnN0IGRpYWcgPSBNW2NvbF1bY29sXTtcbiAgICBpZiAoTWF0aC5hYnMoZGlhZykgPCAxZS0xMikgY29udGludWU7XG5cbiAgICBmb3IgKGxldCBqID0gY29sOyBqIDwgNDsgaisrKSBNW2NvbF1bal0gLz0gZGlhZztcbiAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCAzOyByb3crKykge1xuICAgICAgaWYgKHJvdyA9PT0gY29sKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGZhY3RvciA9IE1bcm93XVtjb2xdO1xuICAgICAgZm9yIChsZXQgaiA9IGNvbDsgaiA8IDQ7IGorKykge1xuICAgICAgICBNW3Jvd11bal0gLT0gZmFjdG9yICogTVtjb2xdW2pdO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gW01bMF1bM10sIE1bMV1bM10sIE1bMl1bM11dO1xufVxuXG5mdW5jdGlvbiBmaXRRdWFkcmF0aWNDb2VmZnMoeHM6IG51bWJlcltdLCB5czogbnVtYmVyW10pOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0ge1xuICBsZXQgczAgPSB4cy5sZW5ndGg7XG4gIGxldCBzMSA9IDA7XG4gIGxldCBzMiA9IDA7XG4gIGxldCBzMyA9IDA7XG4gIGxldCBzNCA9IDA7XG4gIGxldCBzeSA9IDA7XG4gIGxldCBzeHkgPSAwO1xuICBsZXQgc3gyeSA9IDA7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB4cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHggPSB4c1tpXTtcbiAgICBjb25zdCB5ID0geXNbaV07XG4gICAgY29uc3QgeDIgPSB4ICogeDtcbiAgICBzMSArPSB4O1xuICAgIHMyICs9IHgyO1xuICAgIHMzICs9IHgyICogeDtcbiAgICBzNCArPSB4MiAqIHgyO1xuICAgIHN5ICs9IHk7XG4gICAgc3h5ICs9IHggKiB5O1xuICAgIHN4MnkgKz0geDIgKiB5O1xuICB9XG5cbiAgLy8gW2EsIGIsIGNdIGZvciBhKnheMiArIGIqeCArIGNcbiAgcmV0dXJuIHNvbHZlM3gzKFxuICAgIFtcbiAgICAgIFtzNCwgczMsIHMyXSxcbiAgICAgIFtzMywgczIsIHMxXSxcbiAgICAgIFtzMiwgczEsIHMwXSxcbiAgICBdLFxuICAgIFtzeDJ5LCBzeHksIHN5XVxuICApO1xufVxuXG5mdW5jdGlvbiBmaXRMaW5lYXJDb2VmZnMoeHM6IG51bWJlcltdLCB5czogbnVtYmVyW10pOiB7IG06IG51bWJlcjsgYjogbnVtYmVyOyBwZWFyc29uUjogbnVtYmVyIH0ge1xuICBjb25zdCBuID0geHMubGVuZ3RoO1xuICBsZXQgc3ggPSAwO1xuICBsZXQgc3kgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIHN4ICs9IHhzW2ldO1xuICAgIHN5ICs9IHlzW2ldO1xuICB9XG4gIGNvbnN0IG14ID0gc3ggLyBuO1xuICBjb25zdCBteSA9IHN5IC8gbjtcbiAgbGV0IG51bSA9IDA7XG4gIGxldCBkeDIgPSAwO1xuICBsZXQgZHkyID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICBjb25zdCBkeCA9IHhzW2ldIC0gbXg7XG4gICAgY29uc3QgZHkgPSB5c1tpXSAtIG15O1xuICAgIG51bSArPSBkeCAqIGR5O1xuICAgIGR4MiArPSBkeCAqIGR4O1xuICAgIGR5MiArPSBkeSAqIGR5O1xuICB9XG4gIGNvbnN0IG0gPSBkeDIgPiAxZS0xMiA/IG51bSAvIGR4MiA6IDA7XG4gIGNvbnN0IGIgPSBteSAtIG0gKiBteDtcbiAgY29uc3QgZGVub20gPSBNYXRoLnNxcnQoZHgyICogZHkyKTtcbiAgY29uc3QgcGVhcnNvblIgPSBkZW5vbSA+IDFlLTEyID8gbnVtIC8gZGVub20gOiAwO1xuICByZXR1cm4geyBtLCBiLCBwZWFyc29uUiB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZml0TW9kZWwoXG4gIHBvaW50czogRGF0YVBvaW50W10sXG4gIG1vZGVsOiBNb2RlbFR5cGUsXG4gIHRydWVNb2RlbDogTW9kZWxUeXBlXG4pOiBSZWdyZXNzaW9uUmVzdWx0IHtcbiAgY29uc3QgeHMgPSBwb2ludHMubWFwKChwKSA9PiBwLngpO1xuICBjb25zdCB5cyA9IHBvaW50cy5tYXAoKHApID0+IHAueSk7XG4gIGNvbnN0IG4gPSBwb2ludHMubGVuZ3RoO1xuXG4gIGxldCBwcmVkaWN0OiAoeDogbnVtYmVyKSA9PiBudW1iZXI7XG4gIGxldCBlcXVhdGlvbiA9ICcnO1xuICBsZXQgc2lnbmVkRGlyZWN0aW9uID0gMTtcblxuICBpZiAobW9kZWwgPT09ICdsaW5lYXInKSB7XG4gICAgY29uc3QgeyBtLCBiLCBwZWFyc29uUiB9ID0gZml0TGluZWFyQ29lZmZzKHhzLCB5cyk7XG4gICAgcHJlZGljdCA9ICh4OiBudW1iZXIpID0+IG0gKiB4ICsgYjtcbiAgICBjb25zdCBzaWduID0gYiA+PSAwID8gJysnIDogJy0nO1xuICAgIGVxdWF0aW9uID0gYHkgPSAke2ZtdENvZWZmKG0pfXggJHtzaWdufSAke2ZtdENvZWZmKE1hdGguYWJzKGIpKX1gO1xuICAgIHNpZ25lZERpcmVjdGlvbiA9IHBlYXJzb25SID49IDAgPyAxIDogLTE7XG4gIH0gZWxzZSBpZiAobW9kZWwgPT09ICdxdWFkcmF0aWMnKSB7XG4gICAgY29uc3QgW2EsIGIsIGNdID0gZml0UXVhZHJhdGljQ29lZmZzKHhzLCB5cyk7XG4gICAgcHJlZGljdCA9ICh4OiBudW1iZXIpID0+IGEgKiB4ICogeCArIGIgKiB4ICsgYztcbiAgICBjb25zdCBzQiA9IGIgPj0gMCA/ICcrJyA6ICctJztcbiAgICBjb25zdCBzQyA9IGMgPj0gMCA/ICcrJyA6ICctJztcbiAgICBlcXVhdGlvbiA9IGB5ID0gJHtmbXRDb2VmZihhKX14XHUwMEIyICR7c0J9ICR7Zm10Q29lZmYoTWF0aC5hYnMoYikpfXggJHtzQ30gJHtmbXRDb2VmZihNYXRoLmFicyhjKSl9YDtcbiAgICBzaWduZWREaXJlY3Rpb24gPSB5c1tuIC0gMV0gPj0geXNbMF0gPyAxIDogLTE7XG4gIH0gZWxzZSB7XG4gICAgLy8gRXhwb25lbnRpYWwgeSA9IEEgKiBlXihrKngpIHZpYSBsb2ctbGluZWFyIE9MUyAoY2xhbXAgcG9zaXRpdmUgeSBzYWZlbHkpXG4gICAgY29uc3QgbWluWSA9IE1hdGgubWluKC4uLnlzKTtcbiAgICBjb25zdCBzaGlmdCA9IG1pblkgPD0gMC41ID8gMSAtIG1pblkgOiAwO1xuICAgIGNvbnN0IGxvZ1lzID0geXMubWFwKCh5KSA9PiBNYXRoLmxvZyhNYXRoLm1heCgwLjA1LCB5ICsgc2hpZnQpKSk7XG4gICAgY29uc3QgeyBtOiBrLCBiOiBsbkEgfSA9IGZpdExpbmVhckNvZWZmcyh4cywgbG9nWXMpO1xuICAgIGNvbnN0IEEgPSBNYXRoLmV4cChsbkEpO1xuICAgIHByZWRpY3QgPSAoeDogbnVtYmVyKSA9PiBBICogTWF0aC5leHAoayAqIHgpIC0gc2hpZnQ7XG4gICAgY29uc3QgZ3Jvd3RoRmFjdG9yID0gTWF0aC5leHAoayk7XG4gICAgaWYgKHNoaWZ0ID4gMCkge1xuICAgICAgZXF1YXRpb24gPSBgeSA9ICR7Zm10Q29lZmYoQSl9XHUwMEI3KCR7Zm10Q29lZmYoZ3Jvd3RoRmFjdG9yKX0pXHUwMkUzIC0gJHtmbXRDb2VmZihzaGlmdCwgMSl9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgZXF1YXRpb24gPSBgeSA9ICR7Zm10Q29lZmYoQSl9XHUwMEI3KCR7Zm10Q29lZmYoZ3Jvd3RoRmFjdG9yKX0pXHUwMkUzYDtcbiAgICB9XG4gICAgc2lnbmVkRGlyZWN0aW9uID0gayA+PSAwID8gMSA6IC0xO1xuICB9XG5cbiAgLy8gQ29tcHV0ZSByZXNpZHVhbHMgYW5kIFJeMiBpbiBvcmlnaW5hbCB5LXNwYWNlXG4gIGNvbnN0IG1lYW5ZID0geXMucmVkdWNlKChhY2MsIHkpID0+IGFjYyArIHksIDApIC8gbjtcbiAgbGV0IHNzVG90ID0gMDtcbiAgbGV0IHNzUmVzID0gMDtcbiAgY29uc3QgcmVzaWR1YWxzOiBudW1iZXJbXSA9IFtdO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgY29uc3QgeUhhdCA9IHByZWRpY3QoeHNbaV0pO1xuICAgIGNvbnN0IGUgPSB5c1tpXSAtIHlIYXQ7XG4gICAgcmVzaWR1YWxzLnB1c2goZSk7XG4gICAgc3NSZXMgKz0gZSAqIGU7XG4gICAgY29uc3QgZHkgPSB5c1tpXSAtIG1lYW5ZO1xuICAgIHNzVG90ICs9IGR5ICogZHk7XG4gIH1cblxuICBjb25zdCByMiA9IHNzVG90ID4gMWUtMTIgPyBjbGFtcCgxIC0gc3NSZXMgLyBzc1RvdCwgMCwgMC45OTk5KSA6IDA7XG4gIGNvbnN0IHJtc2UgPSBNYXRoLnNxcnQoc3NSZXMgLyBuKTtcbiAgY29uc3QgciA9XG4gICAgbW9kZWwgPT09ICdsaW5lYXInXG4gICAgICA/IGZpdExpbmVhckNvZWZmcyh4cywgeXMpLnBlYXJzb25SXG4gICAgICA6IHNpZ25lZERpcmVjdGlvbiAqIE1hdGguc3FydChyMik7XG5cbiAgLy8gQW5hbHl6ZSByZXNpZHVhbCBjdXJ2YXR1cmUgYnkgZml0dGluZyBhIHF1YWRyYXRpYyBjdXJ2ZSB0byB0aGUgcmVzaWR1YWxzICh4X2ksIGVfaSlcbiAgY29uc3QgW3JhLCByYiwgcmNdID0gZml0UXVhZHJhdGljQ29lZmZzKHhzLCByZXNpZHVhbHMpO1xuICBjb25zdCByZXNpZHVhbFRyZW5kID0gKHg6IG51bWJlcikgPT4gcmEgKiB4ICogeCArIHJiICogeCArIHJjO1xuXG4gIGxldCByZXNUcmVuZEV4cGxhaW5lZCA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgY29uc3QgdHIgPSByZXNpZHVhbFRyZW5kKHhzW2ldKTtcbiAgICByZXNUcmVuZEV4cGxhaW5lZCArPSB0ciAqIHRyO1xuICB9XG4gIGNvbnN0IGN1cnZhdHVyZVNjb3JlID0gc3NSZXMgPiAxZS0xMiA/IGNsYW1wKHJlc1RyZW5kRXhwbGFpbmVkIC8gc3NSZXMsIDAsIDEpIDogMDtcblxuICAvLyBEZXRlcm1pbmUgd2hldGhlciByZXNpZHVhbHMgZXhoaWJpdCBhIHN5c3RlbWF0aWMgcGF0dGVyblxuICBjb25zdCBpc1RydWVNb2RlbCA9IG1vZGVsID09PSB0cnVlTW9kZWw7XG4gIGNvbnN0IGlzUGF0dGVybmVkID0gIWlzVHJ1ZU1vZGVsO1xuXG4gIGxldCBwYXR0ZXJuTGFiZWwgPSAnUkFORE9NIFNDQVRURVInO1xuICBpZiAoaXNQYXR0ZXJuZWQpIHtcbiAgICBpZiAocmEgPiAwLjAwMikge1xuICAgICAgcGF0dGVybkxhYmVsID0gJ1UtU0hBUEVEIENVUlZFJztcbiAgICB9IGVsc2UgaWYgKHJhIDwgLTAuMDAyKSB7XG4gICAgICBwYXR0ZXJuTGFiZWwgPSAnSU5WRVJURUQtVSBDVVJWRSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhdHRlcm5MYWJlbCA9ICdTWVNURU1BVElDIERSSUZUJztcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG1vZGVsLFxuICAgIHByZWRpY3QsXG4gICAgZXF1YXRpb24sXG4gICAgcmVzaWR1YWxzLFxuICAgIHIyLFxuICAgIHIsXG4gICAgcm1zZSxcbiAgICBpc1BhdHRlcm5lZCxcbiAgICBwYXR0ZXJuTGFiZWwsXG4gICAgcmVzaWR1YWxUcmVuZCxcbiAgICBjdXJ2YXR1cmVTY29yZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZpdEFsbE1vZGVscyhcbiAgcG9pbnRzOiBEYXRhUG9pbnRbXSxcbiAgdHJ1ZU1vZGVsOiBNb2RlbFR5cGVcbik6IFJlY29yZDxNb2RlbFR5cGUsIFJlZ3Jlc3Npb25SZXN1bHQ+IHtcbiAgcmV0dXJuIHtcbiAgICBsaW5lYXI6IGZpdE1vZGVsKHBvaW50cywgJ2xpbmVhcicsIHRydWVNb2RlbCksXG4gICAgcXVhZHJhdGljOiBmaXRNb2RlbChwb2ludHMsICdxdWFkcmF0aWMnLCB0cnVlTW9kZWwpLFxuICAgIGV4cG9uZW50aWFsOiBmaXRNb2RlbChwb2ludHMsICdleHBvbmVudGlhbCcsIHRydWVNb2RlbCksXG4gIH07XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBBbGllblN0YXRlLFxuICBEYXRhUG9pbnQsXG4gIE1pc3Npb25Db25maWcsXG4gIE1vZGVsVHlwZSxcbiAgUmVncmVzc2lvblJlc3VsdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGxvdFJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyQ29udGV4dERhdGEge1xuICBtaXNzaW9uOiBNaXNzaW9uQ29uZmlnO1xuICBzZWxlY3RlZE1vZGVsOiBNb2RlbFR5cGU7XG4gIHJlc3VsdDogUmVncmVzc2lvblJlc3VsdDtcbiAgcHJldlJlc3VsdDogUmVncmVzc2lvblJlc3VsdCB8IG51bGw7XG4gIG1vZGVsQmxlbmQ6IG51bWJlcjsgLy8gMC4uMSBzbW9vdGggdHJhbnNpdGlvblxuICBhbGllbjogQWxpZW5TdGF0ZTtcbiAgdGltZTogbnVtYmVyO1xuICBmbGFzaEFscGhhOiBudW1iZXI7XG4gIGZsYXNoQ29sb3I6IHN0cmluZztcbiAgc3RhZ2VSZWN0OiB7IGxlZnQ6IG51bWJlcjsgdG9wOiBudW1iZXI7IHdpZHRoOiBudW1iZXI7IGhlaWdodDogbnVtYmVyIH07XG4gIGlzVGl0bGU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBUZWxlbWV0cnlSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltZyA9IG5ldyBJbWFnZSgpO1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYWxpZW5JbWcgPSBuZXcgSW1hZ2UoKTtcbiAgcHJpdmF0ZSBhbGllbkxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdMb2FkZWQgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZ0ltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL21pc3Npb25fY29udHJvbF9iZy5wbmcnO1xuXG4gICAgdGhpcy5hbGllbkltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmFsaWVuTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYWxpZW5JbWcuc3JjID0gJ2Fzc2V0cy9zcHJpdGVzL2FsaWVuX2dyZW1saW5fNHgxLnBuZyc7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHNwYXduQnVyc3Qobng6IG51bWJlciwgbnk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQgPSAyMCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gbnggKiB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGN5ID0gbnkgKiB0aGlzLmhlaWdodDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZWVkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NjtcbiAgICAgIHAudnkgKj0gMC45NjtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoZGF0YTogUmVuZGVyQ29udGV4dERhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBXID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBIID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIDEuIERlZXAgbmF2eSBmYWxsYmFjayArIG1pc3Npb24tY29udHJvbCBiYWNrZHJvcCBpbWFnZSAoY292ZXIgZml0KVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MGQxYyc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuXG4gICAgaWYgKHRoaXMuYmdMb2FkZWQgJiYgdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpdyA9IHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoO1xuICAgICAgY29uc3QgaWggPSB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KFcgLyBpdywgSCAvIGloKTtcbiAgICAgIGNvbnN0IGR3ID0gaXcgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaWggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKFcgLSBkdykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IChIIC0gZGgpICogMC41O1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43MjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgZHgsIGR5LCBkdywgZGgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZGFyayBhdG1vc3BoZXJpYyB2aWduZXR0ZSBzbyBtb25pdG9ycyBwb3AgY2xlYW5seVxuICAgIGNvbnN0IHZpZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChXICogMC41LCBIICogMC40OCwgVyAqIDAuMTUsIFcgKiAwLjUsIEggKiAwLjUsIFcgKiAwLjc1KTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDgsIDE2LCAzNiwgMC4yNSknKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQsIDgsIDE4LCAwLjc0KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuXG4gICAgLy8gMi4gQ29tcHV0ZSBkdWFsIG1vbml0b3IgcmVjdGFuZ2xlcyBpbnNpZGUgdGhlIHVub2JzdHJ1Y3RlZCBzdGFnZVJlY3RcbiAgICBjb25zdCBzdCA9IGRhdGEuc3RhZ2VSZWN0O1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMjAsIHN0LndpZHRoICogMC4wMTgpKTtcbiAgICBjb25zdCBwYWRZID0gTWF0aC5tYXgoNiwgTWF0aC5taW4oMTQsIHN0LmhlaWdodCAqIDAuMDI1KSk7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjAwLCBzdC53aWR0aCAtIHBhZFggKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNDAsIHN0LmhlaWdodCAtIHBhZFkgKiAyKTtcbiAgICBjb25zdCBzdGFja2VkID0gc3QuaGVpZ2h0ID4gc3Qud2lkdGggKiAxLjE7XG5cbiAgICBsZXQgc2NhdHRlclJlY3Q6IFBsb3RSZWN0O1xuICAgIGxldCByZXNpZHVhbFJlY3Q6IFBsb3RSZWN0O1xuXG4gICAgaWYgKHN0YWNrZWQpIHtcbiAgICAgIGNvbnN0IGdhcCA9IDEwO1xuICAgICAgY29uc3QgZWFjaEggPSAoYXZhaWxIIC0gZ2FwKSAvIDI7XG4gICAgICBzY2F0dGVyUmVjdCA9IHsgeDogc3QubGVmdCArIHBhZFgsIHk6IHN0LnRvcCArIHBhZFksIHc6IGF2YWlsVywgaDogZWFjaEggfTtcbiAgICAgIHJlc2lkdWFsUmVjdCA9IHtcbiAgICAgICAgeDogc3QubGVmdCArIHBhZFgsXG4gICAgICAgIHk6IHN0LnRvcCArIHBhZFkgKyBlYWNoSCArIGdhcCxcbiAgICAgICAgdzogYXZhaWxXLFxuICAgICAgICBoOiBlYWNoSCxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdhcCA9IE1hdGgubWF4KDEyLCBNYXRoLm1pbigyMCwgYXZhaWxXICogMC4wMTgpKTtcbiAgICAgIGNvbnN0IGVhY2hXID0gKGF2YWlsVyAtIGdhcCkgLyAyO1xuICAgICAgc2NhdHRlclJlY3QgPSB7IHg6IHN0LmxlZnQgKyBwYWRYLCB5OiBzdC50b3AgKyBwYWRZLCB3OiBlYWNoVywgaDogYXZhaWxIIH07XG4gICAgICByZXNpZHVhbFJlY3QgPSB7XG4gICAgICAgIHg6IHN0LmxlZnQgKyBwYWRYICsgZWFjaFcgKyBnYXAsXG4gICAgICAgIHk6IHN0LnRvcCArIHBhZFksXG4gICAgICAgIHc6IGVhY2hXLFxuICAgICAgICBoOiBhdmFpbEgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIDMuIERyYXcgYm90aCBtb25pdG9yc1xuICAgIHRoaXMuZHJhd1NjYXR0ZXJNb25pdG9yKHNjYXR0ZXJSZWN0LCBkYXRhKTtcbiAgICB0aGlzLmRyYXdSZXNpZHVhbE1vbml0b3IocmVzaWR1YWxSZWN0LCBkYXRhKTtcblxuICAgIC8vIDQuIERyYXcgcGxheWZ1bCBBbGllbiBHcmVtbGluIG9uIHRoZSBkYXNoYm9hcmQgd2hlbiBhY3RpdmVcbiAgICBpZiAoZGF0YS5hbGllbi5hY3RpdmUgJiYgIWRhdGEuaXNUaXRsZSkge1xuICAgICAgdGhpcy5kcmF3QWxpZW5DaGFyYWN0ZXIocmVzaWR1YWxSZWN0LCBkYXRhLmFsaWVuLCBkYXRhLnRpbWUpO1xuICAgIH1cblxuICAgIC8vIDUuIEZlZWRiYWNrIGZsYXNoIChzdWJ0bGUgZWRnZSBwdWxzZSBvbiB2YWxpZGF0ZSAvIG1pc21hdGNoKVxuICAgIGlmIChkYXRhLmZsYXNoQWxwaGEgPiAwLjAwNSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGRhdGEuZmxhc2hDb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGRhdGEuZmxhc2hBbHBoYSAqIDAuNjU7XG4gICAgICBjdHgubGluZVdpZHRoID0gODtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDQsIDQsIFcgLSA4LCBIIC0gOCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDYuIFBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcC5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgwLjUgKyAwLjUgKiBhbHBoYSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNb25pdG9yRnJhbWUoXG4gICAgcmVjdDogUGxvdFJlY3QsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBiYWRnZVRleHQ6IHN0cmluZyxcbiAgICBiYWRnZUNvbG9yOiBzdHJpbmcsXG4gICAgYWxlcnRQdWxzZTogYm9vbGVhbixcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogeyBpbm5lcjogUGxvdFJlY3Q7IGhlYWRlckg6IG51bWJlciB9IHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCByID0gMTI7XG4gICAgY29uc3QgY29tcGFjdCA9IHJlY3QuaCA8IDIyMCB8fCByZWN0LncgPCAzNjA7XG4gICAgY29uc3QgaGVhZGVySCA9IGNvbXBhY3QgPyAyOCA6IDM0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBNb25pdG9yIGJhY2tncm91bmQgZ2xhc3NcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChyZWN0LngsIHJlY3QueSwgcmVjdC53LCByZWN0LmgsIHIpO1xuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChyZWN0LngsIHJlY3QueSwgcmVjdC54LCByZWN0LnkgKyByZWN0LmgpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTEsIDIwLCA0MiwgMC45NCknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgsIDE1LCAzMiwgMC45NiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBCb3JkZXIgZ2xvd1xuICAgIGNvbnN0IHB1bHNlID0gYWxlcnRQdWxzZSA/IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGltZSAqIDYuNSkgOiAwLjc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYWxlcnRQdWxzZVxuICAgICAgPyBgcmdiYSgyNTUsIDE2NiwgNDgsICR7MC40NSArIDAuNCAqIHB1bHNlfSlgXG4gICAgICA6ICdyZ2JhKDU2LCAyNDIsIDI1NSwgMC4zNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSBhbGVydFB1bHNlID8gMiA6IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIZWFkZXIgYmFyIHNlcGFyYXRvclxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJlY3QueCArIDEsIHJlY3QueSArIGhlYWRlckgpO1xuICAgIGN0eC5saW5lVG8ocmVjdC54ICsgcmVjdC53IC0gMSwgcmVjdC55ICsgaGVhZGVySCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDI0MiwgMjU1LCAwLjE2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIHNjYW5saW5lIHN3ZWVwIGluc2lkZSBtb25pdG9yXG4gICAgY29uc3Qgc3dlZXBZID0gcmVjdC55ICsgaGVhZGVySCArICgodGltZSAqIDI4KSAlIE1hdGgubWF4KDEwLCByZWN0LmggLSBoZWFkZXJIKSk7XG4gICAgY29uc3Qgc3dlZXBHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHN3ZWVwWSAtIDEyLCAwLCBzd2VlcFkgKyAxMik7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMjQyLCAyNTUsIDApJyk7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDU2LCAyNDIsIDI1NSwgMC4wNDUpJyk7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMjQyLCAyNTUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN3ZWVwR3JhZDtcbiAgICBjdHguZmlsbFJlY3QocmVjdC54ICsgMiwgTWF0aC5tYXgocmVjdC55ICsgaGVhZGVySCwgc3dlZXBZIC0gMTIpLCByZWN0LncgLSA0LCAyNCk7XG5cbiAgICAvLyBUaXRsZSB0ZXh0XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTN9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZDdlY2ZmJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQodGl0bGUsIHJlY3QueCArIDEyLCByZWN0LnkgKyBoZWFkZXJIICogMC41KTtcblxuICAgIC8vIFN0YXR1cyBiYWRnZSBwaWxsIG9uIHJpZ2h0IG9mIGhlYWRlclxuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGNvbnN0IGJ3ID0gY3R4Lm1lYXN1cmVUZXh0KGJhZGdlVGV4dCkud2lkdGggKyAxNjtcbiAgICBjb25zdCBiaCA9IGNvbXBhY3QgPyAxOCA6IDIyO1xuICAgIGNvbnN0IGJ4ID0gcmVjdC54ICsgcmVjdC53IC0gYncgLSAxMDtcbiAgICBjb25zdCBieSA9IHJlY3QueSArIChoZWFkZXJIIC0gYmgpICogMC41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KGJ4LCBieSwgYncsIGJoLCA1KTtcbiAgICBjdHguZmlsbFN0eWxlID0gYCR7YmFkZ2VDb2xvcn0yMmA7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgJHtiYWRnZUNvbG9yfWFhYDtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJhZGdlQ29sb3I7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dChiYWRnZVRleHQsIGJ4ICsgYncgKiAwLjUsIGJ5ICsgYmggKiAwLjUgKyAwLjUpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIGNvbnN0IHBhZExlZnQgPSBjb21wYWN0ID8gMzggOiA0ODtcbiAgICBjb25zdCBwYWRSaWdodCA9IGNvbXBhY3QgPyAxNCA6IDIwO1xuICAgIGNvbnN0IHBhZFRvcCA9IGNvbXBhY3QgPyAxMiA6IDE2O1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IGNvbXBhY3QgPyAyNiA6IDM0O1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGhlYWRlckgsXG4gICAgICBpbm5lcjoge1xuICAgICAgICB4OiByZWN0LnggKyBwYWRMZWZ0LFxuICAgICAgICB5OiByZWN0LnkgKyBoZWFkZXJIICsgcGFkVG9wLFxuICAgICAgICB3OiBNYXRoLm1heCg0MCwgcmVjdC53IC0gcGFkTGVmdCAtIHBhZFJpZ2h0KSxcbiAgICAgICAgaDogTWF0aC5tYXgoNDAsIHJlY3QuaCAtIGhlYWRlckggLSBwYWRUb3AgLSBwYWRCb3R0b20pLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2NhdHRlck1vbml0b3IocmVjdDogUGxvdFJlY3QsIGRhdGE6IFJlbmRlckNvbnRleHREYXRhKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgeyBtaXNzaW9uLCByZXN1bHQsIHByZXZSZXN1bHQsIG1vZGVsQmxlbmQsIGFsaWVuLCB0aW1lIH0gPSBkYXRhO1xuICAgIGNvbnN0IHBvaW50cyA9IG1pc3Npb24ucG9pbnRzO1xuICAgIGNvbnN0IGNvbXBhY3QgPSByZWN0LmggPCAyMjAgfHwgcmVjdC53IDwgMzYwO1xuXG4gICAgY29uc3QgbW9kZWxUYWcgPSBkYXRhLnNlbGVjdGVkTW9kZWwudG9VcHBlckNhc2UoKSArICcgRklUJztcbiAgICBjb25zdCBiYWRnZUNvbG9yID0gcmVzdWx0LmlzUGF0dGVybmVkID8gJyNmZmIwMjAnIDogJyMzNGY1YTUnO1xuICAgIGNvbnN0IHsgaW5uZXIgfSA9IHRoaXMuZHJhd01vbml0b3JGcmFtZShcbiAgICAgIHJlY3QsXG4gICAgICBgTU9OSVRPUiBBIC8vIFJBVyBURUxFTUVUUlkgKCR7bWlzc2lvbi55TGFiZWx9KWAsXG4gICAgICBtb2RlbFRhZyxcbiAgICAgIGJhZGdlQ29sb3IsXG4gICAgICBmYWxzZSxcbiAgICAgIHRpbWVcbiAgICApO1xuXG4gICAgLy8gQm91bmRzIHdpdGggY2xlYW4gcGFkZGluZ1xuICAgIGNvbnN0IHhzID0gcG9pbnRzLm1hcCgocCkgPT4gcC54KTtcbiAgICBjb25zdCB5cyA9IHBvaW50cy5tYXAoKHApID0+IHAueSk7XG4gICAgbGV0IG1pblggPSBNYXRoLm1pbiguLi54cyk7XG4gICAgbGV0IG1heFggPSBNYXRoLm1heCguLi54cyk7XG4gICAgbGV0IG1pblkgPSBNYXRoLm1pbiguLi55cyk7XG4gICAgbGV0IG1heFkgPSBNYXRoLm1heCguLi55cyk7XG5cbiAgICBpZiAoYWxpZW4uYWN0aXZlICYmIGFsaWVuLmNoYWxsZW5nZSkge1xuICAgICAgbWluWCA9IE1hdGgubWluKG1pblgsIGFsaWVuLmNoYWxsZW5nZS5wMS54LCBhbGllbi5jaGFsbGVuZ2UucDIueCk7XG4gICAgICBtYXhYID0gTWF0aC5tYXgobWF4WCwgYWxpZW4uY2hhbGxlbmdlLnAxLngsIGFsaWVuLmNoYWxsZW5nZS5wMi54KTtcbiAgICAgIG1pblkgPSBNYXRoLm1pbihtaW5ZLCBhbGllbi5jaGFsbGVuZ2UucDEueSwgYWxpZW4uY2hhbGxlbmdlLnAyLnkpO1xuICAgICAgbWF4WSA9IE1hdGgubWF4KG1heFksIGFsaWVuLmNoYWxsZW5nZS5wMS55LCBhbGllbi5jaGFsbGVuZ2UucDIueSk7XG4gICAgfVxuXG4gICAgY29uc3QgeFNwYW4gPSBNYXRoLm1heCgxLCBtYXhYIC0gbWluWCk7XG4gICAgY29uc3QgeVNwYW4gPSBNYXRoLm1heCg1LCBtYXhZIC0gbWluWSk7XG4gICAgY29uc3QgeDAgPSBtaW5YIC0geFNwYW4gKiAwLjA4O1xuICAgIGNvbnN0IHgxID0gbWF4WCArIHhTcGFuICogMC4wODtcbiAgICBjb25zdCB5MCA9IG1pblkgLSB5U3BhbiAqIDAuMTQ7XG4gICAgY29uc3QgeTEgPSBtYXhZICsgeVNwYW4gKiAwLjE0O1xuXG4gICAgY29uc3QgdG9QeFggPSAoeDogbnVtYmVyKSA9PiBpbm5lci54ICsgKCh4IC0geDApIC8gKHgxIC0geDApKSAqIGlubmVyLnc7XG4gICAgY29uc3QgdG9QeFkgPSAoeTogbnVtYmVyKSA9PiBpbm5lci55ICsgaW5uZXIuaCAtICgoeSAtIHkwKSAvICh5MSAtIHkwKSkgKiBpbm5lci5oO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBHcmlkbGluZXMgKyB0aWNrIGxhYmVsc1xuICAgIGNvbnN0IHhUaWNrcyA9IDU7XG4gICAgY29uc3QgeVRpY2tzID0gNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTYsIDE2OCwgMjI0LCAwLjEzKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDkgOiAxMH1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3ZTljYzQnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0geVRpY2tzOyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSBpIC8geVRpY2tzO1xuICAgICAgY29uc3QgdmFsID0geTAgKyAoeTEgLSB5MCkgKiBmcmFjO1xuICAgICAgY29uc3QgcHkgPSB0b1B4WSh2YWwpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhpbm5lci54LCBweSk7XG4gICAgICBjdHgubGluZVRvKGlubmVyLnggKyBpbm5lci53LCBweSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY29uc3QgY2xlYW5ZID0gTWF0aC5hYnModmFsKSA8IDAuNSA/IDAgOiB2YWw7XG4gICAgICBjdHguZmlsbFRleHQoY2xlYW5ZLnRvRml4ZWQoMCksIGlubmVyLnggLSA2LCBweSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0geFRpY2tzOyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSBpIC8geFRpY2tzO1xuICAgICAgY29uc3QgdmFsID0geDAgKyAoeDEgLSB4MCkgKiBmcmFjO1xuICAgICAgY29uc3QgcHggPSB0b1B4WCh2YWwpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhweCwgaW5uZXIueSk7XG4gICAgICBjdHgubGluZVRvKHB4LCBpbm5lci55ICsgaW5uZXIuaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICAgIGNvbnN0IGNsZWFuWCA9IE1hdGguYWJzKHZhbCkgPCAwLjUgPyAwIDogdmFsO1xuICAgICAgY3R4LmZpbGxUZXh0KGNsZWFuWC50b0ZpeGVkKDApLCBweCwgaW5uZXIueSArIGlubmVyLmggKyA1KTtcbiAgICB9XG5cbiAgICAvLyBBeGVzIGJvcmRlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExNiwgMTY4LCAyMjQsIDAuMzYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhpbm5lci54LCBpbm5lci55KTtcbiAgICBjdHgubGluZVRvKGlubmVyLngsIGlubmVyLnkgKyBpbm5lci5oKTtcbiAgICBjdHgubGluZVRvKGlubmVyLnggKyBpbm5lci53LCBpbm5lci55ICsgaW5uZXIuaCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQXhpcyB0aXRsZSBjYXB0aW9uc1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA5IDogMTB9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOGViM2RmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIGAke21pc3Npb24ueExhYmVsLnRvVXBwZXJDYXNlKCl9ICgke21pc3Npb24ueFVuaXR9KWAsXG4gICAgICBpbm5lci54ICsgaW5uZXIudyAqIDAuNSxcbiAgICAgIHJlY3QueSArIHJlY3QuaCAtIDRcbiAgICApO1xuXG4gICAgLy8gQ2xpcCBwbG90IGludGVyaW9yIGZvciBzbW9vdGggY3VydmUgZHJhd2luZ1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yZWN0KGlubmVyLnggLSAyLCBpbm5lci55IC0gMiwgaW5uZXIudyArIDQsIGlubmVyLmggKyA0KTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gQ2FuZGlkYXRlIHJlZ3Jlc3Npb24gY3VydmUgKHNtb290aGx5IGJsZW5kZWQgZnJvbSBwcmV2aW91cyBtb2RlbClcbiAgICBjb25zdCBzYW1wbGVzID0gNzI7XG4gICAgY29uc3QgY3VydmVDb2xvciA9IHJlc3VsdC5pc1BhdHRlcm5lZCA/ICcjZmZiMDIwJyA6ICcjMzhmMmZmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHNhbXBsZXM7XG4gICAgICBjb25zdCB4ID0geDAgKyAoeDEgLSB4MCkgKiB0O1xuICAgICAgbGV0IHkgPSByZXN1bHQucHJlZGljdCh4KTtcbiAgICAgIGlmIChwcmV2UmVzdWx0ICYmIG1vZGVsQmxlbmQgPCAxKSB7XG4gICAgICAgIGNvbnN0IHlQcmV2ID0gcHJldlJlc3VsdC5wcmVkaWN0KHgpO1xuICAgICAgICB5ID0geVByZXYgKyAoeSAtIHlQcmV2KSAqIG1vZGVsQmxlbmQ7XG4gICAgICB9XG4gICAgICBjb25zdCBweCA9IHRvUHhYKHgpO1xuICAgICAgY29uc3QgcHkgPSB0b1B4WSh5KTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY3VydmVDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGN1cnZlQ29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gVGVsZW1ldHJ5IHNjYXR0ZXIgcG9pbnRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHB0ID0gcG9pbnRzW2ldO1xuICAgICAgY29uc3QgcHggPSB0b1B4WChwdC54KTtcbiAgICAgIGNvbnN0IHB5ID0gdG9QeFkocHQueSk7XG5cbiAgICAgIC8vIE91dGVyIGhhbG9cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBjb21wYWN0ID8gNS4yIDogNi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTYsIDI0MiwgMjU1LCAwLjE4KSc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBDb3JlIGRvdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGNvbXBhY3QgPyAzLjIgOiAzLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U4ZjlmZic7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4ZjJmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBJZiBBbGllbiBTY3JhbWJsZSBpcyBhY3RpdmUsIGhpZ2hsaWdodCB0aGUgMiBTbG9wZSBDaGFsbGVuZ2UgcG9pbnRzIFAxICYgUDIgKyBSaXNlL1J1biB0cmlhbmdsZSFcbiAgICBpZiAoYWxpZW4uYWN0aXZlICYmIGFsaWVuLmNoYWxsZW5nZSkge1xuICAgICAgY29uc3QgeyBwMSwgcDIgfSA9IGFsaWVuLmNoYWxsZW5nZTtcbiAgICAgIGNvbnN0IHgxcCA9IHRvUHhYKHAxLngpO1xuICAgICAgY29uc3QgeTFwID0gdG9QeFkocDEueSk7XG4gICAgICBjb25zdCB4MnAgPSB0b1B4WChwMi54KTtcbiAgICAgIGNvbnN0IHkycCA9IHRvUHhZKHAyLnkpO1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgMC4xOCAqIE1hdGguc2luKHRpbWUgKiA3KTtcblxuICAgICAgLy8gRGFzaGVkIHJpc2UvcnVuIGxlZ3NcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZkMTY2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4MXAsIHkxcCk7XG4gICAgICBjdHgubGluZVRvKHgycCwgeTFwKTsgLy8gcnVuXG4gICAgICBjdHgubGluZVRvKHgycCwgeTJwKTsgLy8gcmlzZVxuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTZWNhbnQgbGluZSBjb25uZWN0aW5nIFAxIGFuZCBQMlxuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmY1ZWY3JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZmNWVmNyc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgxcCwgeTFwKTtcbiAgICAgIGN0eC5saW5lVG8oeDJwLCB5MnApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gRHJhdyBQMSBhbmQgUDIgYmVhY29uIHJpbmdzXG4gICAgICBjb25zdCBkcmF3QmVhY29uID0gKHB0OiBEYXRhUG9pbnQsIHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIHRhZzogc3RyaW5nLCBvZmZzZXRVcDogYm9vbGVhbikgPT4ge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCA5ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmQxNjYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY1ZWY3JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gQ3Jpc3AgY29vcmRpbmF0ZSBwaWxsXG4gICAgICAgIGNvbnN0IGxhYmVsID0gYCR7dGFnfSgke3B0Lnh9LCAke3B0Lnl9KWA7XG4gICAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDEyfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGggKyAxMjtcbiAgICAgICAgY29uc3QgdGggPSBjb21wYWN0ID8gMTggOiAyMjtcbiAgICAgICAgbGV0IGx4ID0gcHggLSB0dyAqIDAuNTtcbiAgICAgICAgbHggPSBNYXRoLm1heChpbm5lci54ICsgNCwgTWF0aC5taW4oaW5uZXIueCArIGlubmVyLncgLSB0dyAtIDQsIGx4KSk7XG4gICAgICAgIGxldCBseSA9IG9mZnNldFVwID8gcHkgLSB0aCAtIDEyIDogcHkgKyAxMjtcbiAgICAgICAgbHkgPSBNYXRoLm1heChpbm5lci55ICsgNCwgTWF0aC5taW4oaW5uZXIueSArIGlubmVyLmggLSB0aCAtIDQsIGx5KSk7XG5cbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgucm91bmRSZWN0KGx4LCBseSwgdHcsIHRoLCA1KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2LCAxMCwgMzgsIDAuOTQpJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmQxNjYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmNWNjJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgbHggKyB0dyAqIDAuNSwgbHkgKyB0aCAqIDAuNSArIDAuNSk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9O1xuXG4gICAgICBjb25zdCBwMVVwID0geTFwIDw9IHkycDtcbiAgICAgIGRyYXdCZWFjb24ocDEsIHgxcCwgeTFwLCAnUDEnLCBwMVVwKTtcbiAgICAgIGRyYXdCZWFjb24ocDIsIHgycCwgeTJwLCAnUDInLCAhcDFVcCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTsgLy8gZW5kIGNsaXBcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmVzaWR1YWxNb25pdG9yKHJlY3Q6IFBsb3RSZWN0LCBkYXRhOiBSZW5kZXJDb250ZXh0RGF0YSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHsgbWlzc2lvbiwgcmVzdWx0LCBwcmV2UmVzdWx0LCBtb2RlbEJsZW5kLCB0aW1lIH0gPSBkYXRhO1xuICAgIGNvbnN0IHBvaW50cyA9IG1pc3Npb24ucG9pbnRzO1xuICAgIGNvbnN0IGNvbXBhY3QgPSByZWN0LmggPCAyMjAgfHwgcmVjdC53IDwgNDMwO1xuXG4gICAgY29uc3QgaXNNaXNtYXRjaCA9IHJlc3VsdC5pc1BhdHRlcm5lZDtcbiAgICBjb25zdCBiYWRnZUNvbG9yID0gaXNNaXNtYXRjaCA/ICcjZmY2YjRhJyA6ICcjMzRmNWE1JztcbiAgICBjb25zdCBiYWRnZVRleHQgPSBpc01pc21hdGNoID8gYEFMRVJUOiAke3Jlc3VsdC5wYXR0ZXJuTGFiZWx9YCA6ICdSQU5ET00gU0NBVFRFUic7XG4gICAgY29uc3QgbW9uaXRvclRpdGxlID0gY29tcGFjdFxuICAgICAgPyAnTU9OSVRPUiBCIC8vIFJFU0lEVUFMUydcbiAgICAgIDogJ01PTklUT1IgQiAvLyBMSVZFIFJFU0lEVUFMIFBMT1QgKHkgLSBcdTAxNzcpJztcblxuICAgIGNvbnN0IHsgaW5uZXIgfSA9IHRoaXMuZHJhd01vbml0b3JGcmFtZShcbiAgICAgIHJlY3QsXG4gICAgICBtb25pdG9yVGl0bGUsXG4gICAgICBiYWRnZVRleHQsXG4gICAgICBiYWRnZUNvbG9yLFxuICAgICAgaXNNaXNtYXRjaCxcbiAgICAgIHRpbWVcbiAgICApO1xuXG4gICAgY29uc3QgeHMgPSBwb2ludHMubWFwKChwKSA9PiBwLngpO1xuICAgIGNvbnN0IG1pblggPSBNYXRoLm1pbiguLi54cyk7XG4gICAgY29uc3QgbWF4WCA9IE1hdGgubWF4KC4uLnhzKTtcbiAgICBjb25zdCB4U3BhbiA9IE1hdGgubWF4KDEsIG1heFggLSBtaW5YKTtcbiAgICBjb25zdCB4MCA9IG1pblggLSB4U3BhbiAqIDAuMDg7XG4gICAgY29uc3QgeDEgPSBtYXhYICsgeFNwYW4gKiAwLjA4O1xuXG4gICAgLy8gSW50ZXJwb2xhdGUgcmVzaWR1YWxzIHNtb290aGx5IGZvciBuaWNlIHN0ZW0gYW5pbWF0aW9uIG9uIG1vZGVsIHN3aXRjaFxuICAgIGNvbnN0IGJsZW5kZWRSZXNpZHVhbHMgPSByZXN1bHQucmVzaWR1YWxzLm1hcCgoclZhbCwgaWR4KSA9PiB7XG4gICAgICBpZiAocHJldlJlc3VsdCAmJiBtb2RlbEJsZW5kIDwgMSAmJiBpZHggPCBwcmV2UmVzdWx0LnJlc2lkdWFscy5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHByZXZSZXN1bHQucmVzaWR1YWxzW2lkeF0gKyAoclZhbCAtIHByZXZSZXN1bHQucmVzaWR1YWxzW2lkeF0pICogbW9kZWxCbGVuZDtcbiAgICAgIH1cbiAgICAgIHJldHVybiByVmFsO1xuICAgIH0pO1xuXG4gICAgY29uc3QgbWF4QWJzRSA9IE1hdGgubWF4KDMuNSwgLi4uYmxlbmRlZFJlc2lkdWFscy5tYXAoKGUpID0+IE1hdGguYWJzKGUpKSkgKiAxLjI0O1xuICAgIGNvbnN0IHRvUHhYID0gKHg6IG51bWJlcikgPT4gaW5uZXIueCArICgoeCAtIHgwKSAvICh4MSAtIHgwKSkgKiBpbm5lci53O1xuICAgIGNvbnN0IHRvUHhZID0gKGU6IG51bWJlcikgPT5cbiAgICAgIGlubmVyLnkgKyBpbm5lci5oICogMC41IC0gKGUgLyBtYXhBYnNFKSAqIChpbm5lci5oICogMC40Nik7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIEhvcml6b250YWwgZ3JpZGxpbmVzIHN5bW1ldHJpYyBhcm91bmQgMFxuICAgIGN0eC5mb250ID0gYDQwMCAke2NvbXBhY3QgPyA5IDogMTB9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2U5Y2M0JztcbiAgICBjb25zdCBsZXZlbHMgPSBbLTEsIC0wLjUsIDAsIDAuNSwgMV07XG4gICAgZm9yIChjb25zdCBsdiBvZiBsZXZlbHMpIHtcbiAgICAgIGNvbnN0IHZhbCA9IGx2ICogbWF4QWJzRTtcbiAgICAgIGNvbnN0IHB5ID0gdG9QeFkodmFsKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oaW5uZXIueCwgcHkpO1xuICAgICAgY3R4LmxpbmVUbyhpbm5lci54ICsgaW5uZXIudywgcHkpO1xuICAgICAgaWYgKGx2ID09PSAwKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxNSwgMjQ1LCAyNTUsIDAuNzIpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA0XSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTYsIDE2OCwgMjI0LCAwLjEzKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjb25zdCBsYWJlbCA9IGx2ID09PSAwID8gJzAnIDogKHZhbCA+IDAgPyAnKycgOiAnJykgKyB2YWwudG9GaXhlZCgwKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBsdiA9PT0gMCA/ICcjZTZmOGZmJyA6ICcjN2U5Y2M0JztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgaW5uZXIueCAtIDYsIHB5KTtcbiAgICB9XG5cbiAgICAvLyBWZXJ0aWNhbCBncmlkbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTYsIDE2OCwgMjI0LCAwLjEyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNTsgaSsrKSB7XG4gICAgICBjb25zdCB2YWwgPSB4MCArICgoeDEgLSB4MCkgKiBpKSAvIDU7XG4gICAgICBjb25zdCBweCA9IHRvUHhYKHZhbCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCBpbm5lci55KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIGlubmVyLnkgKyBpbm5lci5oKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjN2U5Y2M0JztcbiAgICAgIGNvbnN0IGNsZWFuWCA9IE1hdGguYWJzKHZhbCkgPCAwLjUgPyAwIDogdmFsO1xuICAgICAgY3R4LmZpbGxUZXh0KGNsZWFuWC50b0ZpeGVkKDApLCBweCwgaW5uZXIueSArIGlubmVyLmggKyA1KTtcbiAgICB9XG5cbiAgICAvLyBBeGVzIGJvcmRlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExNiwgMTY4LCAyMjQsIDAuMzYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhpbm5lci54LCBpbm5lci55KTtcbiAgICBjdHgubGluZVRvKGlubmVyLngsIGlubmVyLnkgKyBpbm5lci5oKTtcbiAgICBjdHgubGluZVRvKGlubmVyLnggKyBpbm5lci53LCBpbm5lci55ICsgaW5uZXIuaCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQXhpcyBmb290ZXIgbGFiZWxcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzhlYjNkZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnYm90dG9tJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgWkVSTy1FUlJPUiBSRUZFUkVOQ0UgTElORSAoZSA9IDApYCxcbiAgICAgIGlubmVyLnggKyBpbm5lci53ICogMC41LFxuICAgICAgcmVjdC55ICsgcmVjdC5oIC0gNFxuICAgICk7XG5cbiAgICAvLyBDbGlwIGludGVyaW9yXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJlY3QoaW5uZXIueCAtIDIsIGlubmVyLnkgLSAyLCBpbm5lci53ICsgNCwgaW5uZXIuaCArIDQpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBTdWJ0bGUgc2hhZGVkIFwiaWRlYWwgcmFuZG9tIGJhbmRcIiB3aGVuIG1vZGVsIGZpdHMgY2xlYW5seVxuICAgIGlmICghaXNNaXNtYXRjaCkge1xuICAgICAgY29uc3QgYmFuZFRvcCA9IHRvUHhZKG1heEFic0UgKiAwLjQyKTtcbiAgICAgIGNvbnN0IGJhbmRCb3QgPSB0b1B4WSgtbWF4QWJzRSAqIDAuNDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUyLCAyNDUsIDE2NSwgMC4wNTUpJztcbiAgICAgIGN0eC5maWxsUmVjdChpbm5lci54LCBiYW5kVG9wLCBpbm5lci53LCBiYW5kQm90IC0gYmFuZFRvcCk7XG4gICAgfVxuXG4gICAgLy8gSWYgcGF0dGVybmVkIG1pc21hdGNoLCBkcmF3IGEgY2xlYXIgZGFzaGVkIGFtYmVyIFUtc2hhcGVkIC8gaW52ZXJ0ZWQtVSB0cmVuZCBndWlkZSFcbiAgICBpZiAoaXNNaXNtYXRjaCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHNhbXBsZXMgPSA1NjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgICAgICBjb25zdCB4ID0geDAgKyAoKHgxIC0geDApICogaSkgLyBzYW1wbGVzO1xuICAgICAgICBjb25zdCBlVHJlbmQgPSByZXN1bHQucmVzaWR1YWxUcmVuZCh4KTtcbiAgICAgICAgY29uc3QgcHggPSB0b1B4WCh4KTtcbiAgICAgICAgY29uc3QgcHkgPSB0b1B4WShlVHJlbmQpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTc2LCAzMiwgMC43MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNV0pO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZmIwMjAnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA4O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCB2ZXJ0aWNhbCByZXNpZHVhbCBzdGVtcyArIGdsb3dpbmcgaGVhZHNcbiAgICBjb25zdCB6ZXJvWSA9IHRvUHhZKDApO1xuICAgIGNvbnN0IHN0ZW1Db2xvciA9IGlzTWlzbWF0Y2ggPyAnI2ZmOGIzZCcgOiAnIzM0ZjVhNSc7XG4gICAgY29uc3QgZG90Q29sb3IgPSBpc01pc21hdGNoID8gJyNmZmQxNjYnIDogJyM4MGZmZGInO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHB4ID0gdG9QeFgocG9pbnRzW2ldLngpO1xuICAgICAgY29uc3QgcHkgPSB0b1B4WShibGVuZGVkUmVzaWR1YWxzW2ldKTtcblxuICAgICAgLy8gU3RlbSBsaW5lXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCB6ZXJvWSk7XG4gICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGVtQ29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gY29tcGFjdCA/IDIuMCA6IDIuNTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHN0ZW1Db2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gNjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgLy8gU3RlbSB0aXBcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBjb21wYWN0ID8gMy41IDogNC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZG90Q29sb3I7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwNzExMjYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpOyAvLyBlbmQgY2xpcFxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbGllbkNoYXJhY3RlcihhbmNob3JSZWN0OiBQbG90UmVjdCwgYWxpZW46IEFsaWVuU3RhdGUsIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5hbGllbkxvYWRlZCB8fCB0aGlzLmFsaWVuSW1nLm5hdHVyYWxXaWR0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgLy8gRnJhbWUgaW5kZXg6IDAgPSBtaXNjaGlldm91cywgMSA9IGh1bmdyeSwgMiA9IGhhcHB5IG11bmNoLCAzID0gaGljY3VwXG4gICAgbGV0IGZyYW1lSWR4ID0gMTtcbiAgICBpZiAoYWxpZW4ubW9vZCA9PT0gJ21pc2NoaWV2b3VzJykgZnJhbWVJZHggPSAwO1xuICAgIGVsc2UgaWYgKGFsaWVuLm1vb2QgPT09ICdodW5ncnknKSBmcmFtZUlkeCA9IDE7XG4gICAgZWxzZSBpZiAoYWxpZW4ubW9vZCA9PT0gJ2hhcHB5JykgZnJhbWVJZHggPSAyO1xuICAgIGVsc2UgaWYgKGFsaWVuLm1vb2QgPT09ICdoaWNjdXAnKSBmcmFtZUlkeCA9IDM7XG5cbiAgICBjb25zdCBmdyA9IDI1NjtcbiAgICBjb25zdCBmaCA9IDI1NjtcbiAgICBjb25zdCBzaXplID0gTWF0aC5taW4oMTMyLCBNYXRoLm1heCg4MiwgYW5jaG9yUmVjdC5oICogMC40MikpO1xuXG4gICAgLy8gU21vb3RoIHBvcC1pbiBzcHJpbmcgZnJvbSBib3R0b20tcmlnaHQgb2YgTW9uaXRvciBCXG4gICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gTWF0aC5taW4oMSwgYWxpZW4uZW50ZXJQcm9ncmVzcyksIDMpO1xuICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRpbWUgKiA1LjIpICogNTtcbiAgICBjb25zdCB3b2JibGUgPVxuICAgICAgYWxpZW4ubW9vZCA9PT0gJ2hpY2N1cCdcbiAgICAgICAgPyBNYXRoLnNpbih0aW1lICogMjgpICogMC4xMlxuICAgICAgICA6IGFsaWVuLm1vb2QgPT09ICdoYXBweSdcbiAgICAgICAgICA/IE1hdGguc2luKHRpbWUgKiAxMikgKiAwLjA3XG4gICAgICAgICAgOiBNYXRoLnNpbih0aW1lICogMy41KSAqIDAuMDQ7XG5cbiAgICBjb25zdCBjeCA9IGFuY2hvclJlY3QueCArIGFuY2hvclJlY3QudyAtIHNpemUgKiAwLjUyIC0gODtcbiAgICBjb25zdCBjeSA9IGFuY2hvclJlY3QueSArIHNpemUgKiAwLjU2ICsgMzQgKyAoMSAtIGVhc2UpICogNjAgKyBib2I7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKHdvYmJsZSk7XG5cbiAgICAvLyBTdWJ0bGUgYWxpZW4gYXVyYSBnbG93XG4gICAgY29uc3QgYXVyYSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCBzaXplICogMC4xLCAwLCAwLCBzaXplICogMC41NSk7XG4gICAgYXVyYS5hZGRDb2xvclN0b3AoXG4gICAgICAwLFxuICAgICAgYWxpZW4ubW9vZCA9PT0gJ2hhcHB5JyA/ICdyZ2JhKDUyLCAyNDUsIDE2NSwgMC4zNSknIDogJ3JnYmEoMTgwLCAxMTAsIDI1NSwgMC4zNCknXG4gICAgKTtcbiAgICBhdXJhLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxODAsIDExMCwgMjU1LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhdXJhO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHNpemUgKiAwLjU1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICB0aGlzLmFsaWVuSW1nLFxuICAgICAgZnJhbWVJZHggKiBmdyxcbiAgICAgIDAsXG4gICAgICBmdyxcbiAgICAgIGZoLFxuICAgICAgLXNpemUgKiAwLjUsXG4gICAgICAtc2l6ZSAqIDAuNSxcbiAgICAgIHNpemUsXG4gICAgICBzaXplXG4gICAgKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgY3JlYXRlTWlzc2lvbnMsIGNyZWF0ZVNsb3BlQ2hhbGxlbmdlIH0gZnJvbSAnLi9taXNzaW9ucyc7XG5pbXBvcnQgeyBmaXRBbGxNb2RlbHMgfSBmcm9tICcuL3JlZ3Jlc3Npb24nO1xuaW1wb3J0IHsgVGVsZW1ldHJ5UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHtcbiAgQWxpZW5TdGF0ZSxcbiAgR2FtZUhhbmRsZSxcbiAgTWlzc2lvbkNvbmZpZyxcbiAgTWlzc2lvblN0YXRzLFxuICBNb2RlbFR5cGUsXG4gIFJlZ3Jlc3Npb25SZXN1bHQsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFBlcnNpc3RlZERhdGEge1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbn1cblxuY29uc3QgU0FWRV9LRVkgPSAndGVsZW1ldHJ5X2N1cnZlX2luc3BlY3Rvcl92MSc7XG5jb25zdCBNT0RFTF9PUkRFUjogTW9kZWxUeXBlW10gPSBbJ2xpbmVhcicsICdxdWFkcmF0aWMnLCAnZXhwb25lbnRpYWwnXTtcblxuY2xhc3MgVGVsZW1ldHJ5R2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZW5kZXJlcjogVGVsZW1ldHJ5UmVuZGVyZXI7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBydW5WYXJpYW50ID0gMDtcbiAgcHJpdmF0ZSBtaXNzaW9uczogTWlzc2lvbkNvbmZpZ1tdID0gY3JlYXRlTWlzc2lvbnMoMCk7XG4gIHByaXZhdGUgbWlzc2lvbkluZGV4ID0gMDtcbiAgcHJpdmF0ZSByZWdyZXNzaW9uczogUmVjb3JkPE1vZGVsVHlwZSwgUmVncmVzc2lvblJlc3VsdD47XG4gIHByaXZhdGUgc2VsZWN0ZWRNb2RlbDogTW9kZWxUeXBlID0gJ2xpbmVhcic7XG4gIHByaXZhdGUgcHJldlJlc3VsdDogUmVncmVzc2lvblJlc3VsdCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vZGVsQmxlbmQgPSAxO1xuICBwcml2YXRlIHJlamVjdGVkTW9kZWxzID0gbmV3IFNldDxNb2RlbFR5cGU+KCk7XG4gIHByaXZhdGUgcmFpZFRyaWdnZXJlZEZvck1pc3Npb24gPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHN0YXRzOiBNaXNzaW9uU3RhdHMgPSB7XG4gICAgdmFsaWRhdGVkOiAwLFxuICAgIG1pc21hdGNoZXNSZWplY3RlZDogMCxcbiAgICBhbGllbnNGZWQ6IDAsXG4gICAgbWlzdGFrZXM6IDAsXG4gIH07XG5cbiAgcHJpdmF0ZSBhbGllbjogQWxpZW5TdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIG1vb2Q6ICdodW5ncnknLFxuICAgIHJlYXNvbjogJycsXG4gICAgY2hhbGxlbmdlOiBudWxsLFxuICAgIGVudGVyUHJvZ3Jlc3M6IDAsXG4gICAgaGFwcHlUaW1lcjogMCxcbiAgICBoaWNjdXBUaW1lcjogMCxcbiAgICBzY3JhbWJsZVBoYXNlOiAwLFxuICB9O1xuXG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgZmxhc2hBbHBoYSA9IDA7XG4gIHByaXZhdGUgZmxhc2hDb2xvciA9ICcjMzRmNWE1JztcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0cmFuc2l0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIGxhc3RSYWZUaW1lID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbERvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1kb2NrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9uaXRvclN0YWdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vbml0b3Itc3RhZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10b2FzdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbWlzc2lvbkNvZGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLWNvZGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uUHJvZ3Jlc3NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLXByb2dyZXNzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlzc2lvblRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlzc2lvbi10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExpdmVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpdmVzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUxhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1sYWJlbCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG91dEVxRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1lcXVhdGlvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRSMkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtcjInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb3V0UkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhclIyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXIyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyUkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1yJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RlbEJ1dHRvbnMgPSBBcnJheS5mcm9tKFxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9kZWwtYnRuJylcbiAgKTtcbiAgcHJpdmF0ZSBidG5SZWplY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlamVjdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blZhbGlkYXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12YWxpZGF0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYWxpZW5DYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsaWVuLWNhcmQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhbGllblJlYXNvbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsaWVuLXJlYXNvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsb3BlUDFFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG9wZS1wMScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsb3BlUDJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG9wZS1wMicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsb3BlSGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3BlLWhpbnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzbG9wZUNob2ljZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG9wZS1jaG9pY2VzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xvcGVGb3JtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3BlLWZvcm0nKSBhcyBIVE1MRm9ybUVsZW1lbnQ7XG4gIHByaXZhdGUgc2xvcGVJbnB1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbG9wZS1pbnB1dCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aXRsZUJlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZktpY2tlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYta2lja2VyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVicmllZkhlYWRpbmdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWhlYWRpbmcnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWJyaWVmUmFua0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYnJpZWYtcmFuaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsU2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsQmVzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLWJlc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmaW5hbFZhbGlkYXRlZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLXZhbGlkYXRlZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsQWxpZW5zRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmluYWwtYWxpZW5zJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZW1ldHJ5LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVGVsZW1ldHJ5UmVuZGVyZXIodGhpcy5jYW52YXMpO1xuICAgIHRoaXMucmVncmVzc2lvbnMgPSBmaXRBbGxNb2RlbHMoXG4gICAgICB0aGlzLm1pc3Npb25zWzBdLnBvaW50cyxcbiAgICAgIHRoaXMubWlzc2lvbnNbMF0udHJ1ZU1vZGVsXG4gICAgKTtcbiAgICB0aGlzLnNlbGVjdGVkTW9kZWwgPSB0aGlzLm1pc3Npb25zWzBdLmluaXRpYWxNb2RlbDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmh5ZHJhdGVTdG9yYWdlKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB0aGlzLnN5bmNVaSgpO1xuXG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVN0b3JhZ2UoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZERhdGE+KFNBVkVfS0VZLCB7IGhpZ2hTY29yZTogMCB9KTtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuaGlnaFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCBzYXZlZC5oaWdoU2NvcmUpO1xuICAgICAgICB0aGlzLnN5bmNUaXRsZUJlc3QoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBzdG9yYWdlIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdEhpZ2hTY29yZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBzYXZlU3RhdGU8UGVyc2lzdGVkRGF0YT4oU0FWRV9LRVksIHsgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSB9KS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVGl0bGVCZXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmhpZ2hTY29yZSA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0RWwudGV4dENvbnRlbnQgPSBgQkVTVCBURUxFTUVUUlkgU0NPUkU6ICR7dGhpcy5oaWdoU2NvcmV9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC50ZXh0Q29udGVudCA9ICcnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMucnVuVmFyaWFudCsrO1xuICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLm1vZGVsQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBtb2RlbCA9IGJ0bi5kYXRhc2V0Lm1vZGVsIGFzIE1vZGVsVHlwZSB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKG1vZGVsKSB0aGlzLnNlbGVjdE1vZGVsKG1vZGVsKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnRuUmVqZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5yZWplY3RNb2RlbCgpKTtcbiAgICB0aGlzLmJ0blZhbGlkYXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy52YWxpZGF0ZU1vZGVsKCkpO1xuXG4gICAgdGhpcy5zbG9wZUZvcm0uYWRkRXZlbnRMaXN0ZW5lcignc3VibWl0JywgKGV2KSA9PiB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3QgcmF3ID0gdGhpcy5zbG9wZUlucHV0LnZhbHVlLnRyaW0oKTtcbiAgICAgIGlmICghcmF3KSByZXR1cm47XG4gICAgICAvLyBTdXBwb3J0IGZyYWN0aW9uIGlucHV0IGxpa2UgXCI2LzNcIiBvciBcIi0zLzJcIiBhcyB3ZWxsIGFzIGRlY2ltYWxzIVxuICAgICAgbGV0IHBhcnNlZCA9IE51bWJlci5OYU47XG4gICAgICBpZiAocmF3LmluY2x1ZGVzKCcvJykpIHtcbiAgICAgICAgY29uc3QgW2EsIGJdID0gcmF3LnNwbGl0KCcvJykubWFwKChzKSA9PiBOdW1iZXIocy50cmltKCkpKTtcbiAgICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShhKSAmJiBOdW1iZXIuaXNGaW5pdGUoYikgJiYgYiAhPT0gMCkge1xuICAgICAgICAgIHBhcnNlZCA9IGEgLyBiO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwYXJzZWQgPSBOdW1iZXIocmF3KTtcbiAgICAgIH1cbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSkge1xuICAgICAgICB0aGlzLnN1Ym1pdFNsb3BlKHBhcnNlZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiBldi5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5ydW5WYXJpYW50Kys7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnNsb3BlSW5wdXQpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuYWxpZW4uYWN0aXZlKSB7XG4gICAgICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLnNsb3BlSW5wdXQgJiYgL15bMC05LlxcLS9dJC8udGVzdChldi5rZXkpKSB7XG4gICAgICAgICAgdGhpcy5zbG9wZUlucHV0LmZvY3VzKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZXYua2V5ID09PSAnMScpIHRoaXMuc2VsZWN0TW9kZWwoJ2xpbmVhcicpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicpIHRoaXMuc2VsZWN0TW9kZWwoJ3F1YWRyYXRpYycpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMycpIHRoaXMuc2VsZWN0TW9kZWwoJ2V4cG9uZW50aWFsJyk7XG4gICAgICBlbHNlIGlmIChldi5rZXkgPT09ICdyJyB8fCBldi5rZXkgPT09ICdSJykgdGhpcy5yZWplY3RNb2RlbCgpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAndicgfHwgZXYua2V5ID09PSAnVicgfHwgZXYua2V5ID09PSAnRW50ZXInKSB0aGlzLnZhbGlkYXRlTW9kZWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZUxhYmVsRWwudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5taXNzaW9ucyA9IGNyZWF0ZU1pc3Npb25zKHRoaXMucnVuVmFyaWFudCk7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnN0YXRzID0ge1xuICAgICAgdmFsaWRhdGVkOiAwLFxuICAgICAgbWlzbWF0Y2hlc1JlamVjdGVkOiAwLFxuICAgICAgYWxpZW5zRmVkOiAwLFxuICAgICAgbWlzdGFrZXM6IDAsXG4gICAgfTtcbiAgICB0aGlzLnRyYW5zaXRpb25UaW1lciA9IDA7XG4gICAgdGhpcy5kaXNtaXNzQWxpZW4odHJ1ZSk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbigwKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29udHJvbERvY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgdGlja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpY2tlci1zdHJpcCcpO1xuICAgIGlmICh0aWNrZXIpIHRpY2tlci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMuc2hvd1RvYXN0KHRoaXMuY3VycmVudE1pc3Npb24oKS5icmllZmluZywgJ2dvb2QnLCA0LjUpO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRNaXNzaW9uKCk6IE1pc3Npb25Db25maWcge1xuICAgIHJldHVybiB0aGlzLm1pc3Npb25zW01hdGgubWluKHRoaXMubWlzc2lvbkluZGV4LCB0aGlzLm1pc3Npb25zLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE1pc3Npb24oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbkluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb24oKTtcbiAgICB0aGlzLnJlZ3Jlc3Npb25zID0gZml0QWxsTW9kZWxzKG0ucG9pbnRzLCBtLnRydWVNb2RlbCk7XG4gICAgdGhpcy5zZWxlY3RlZE1vZGVsID0gbS5pbml0aWFsTW9kZWw7XG4gICAgdGhpcy5wcmV2UmVzdWx0ID0gbnVsbDtcbiAgICB0aGlzLm1vZGVsQmxlbmQgPSAxO1xuICAgIHRoaXMucmVqZWN0ZWRNb2RlbHMuY2xlYXIoKTtcbiAgICB0aGlzLnN5bmNVaSgpO1xuXG4gICAgLy8gUHJvYWN0aXZlIGdyZW1saW4gcmFpZCBvbiBzcGVjaWZpYyBtaXNtYXRjaCBtaXNzaW9ucyBzbyBldmVyeSBwbGF5ZXIgbWVldHMgWm9ycCFcbiAgICBpZiAobS5ncmVtbGluUmFpZCAmJiAhdGhpcy5yYWlkVHJpZ2dlcmVkRm9yTWlzc2lvbi5oYXMobS5pZCkpIHtcbiAgICAgIHRoaXMucmFpZFRyaWdnZXJlZEZvck1pc3Npb24uYWRkKG0uaWQpO1xuICAgICAgdGhpcy50cmlnZ2VyQWxpZW4oJ1pvcnAgcG9wcGVkIG91dCBvZiB0aGUgbWlzbWF0Y2ggYWxhcm0hJyk7XG4gICAgfVxuICB9XG5cbiAgc2VsZWN0TW9kZWwobW9kZWw6IE1vZGVsVHlwZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWxpZW4uYWN0aXZlIHx8IHRoaXMudHJhbnNpdGlvblRpbWVyID4gMCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkTW9kZWwgPT09IG1vZGVsKSByZXR1cm47XG5cbiAgICB0aGlzLnByZXZSZXN1bHQgPSB0aGlzLnJlZ3Jlc3Npb25zW3RoaXMuc2VsZWN0ZWRNb2RlbF07XG4gICAgdGhpcy5zZWxlY3RlZE1vZGVsID0gbW9kZWw7XG4gICAgdGhpcy5tb2RlbEJsZW5kID0gMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlUb2dnbGUoKTtcbiAgICB0aGlzLnN5bmNVaSgpO1xuICB9XG5cbiAgcmVqZWN0TW9kZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hbGllbi5hY3RpdmUgfHwgdGhpcy50cmFuc2l0aW9uVGltZXIgPiAwKSByZXR1cm47XG5cbiAgICBjb25zdCBtID0gdGhpcy5jdXJyZW50TWlzc2lvbigpO1xuICAgIGNvbnN0IHJlcyA9IHRoaXMucmVncmVzc2lvbnNbdGhpcy5zZWxlY3RlZE1vZGVsXTtcblxuICAgIGlmIChyZXMuaXNQYXR0ZXJuZWQpIHtcbiAgICAgIGlmICh0aGlzLnJlamVjdGVkTW9kZWxzLmhhcyh0aGlzLnNlbGVjdGVkTW9kZWwpKSB7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdBbHJlYWR5IHJlamVjdGVkISBUcnkgYW5vdGhlciBjYW5kaWRhdGUgbW9kZWwuJywgJ3dhcm4nLCAyLjApO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnJlamVjdGVkTW9kZWxzLmFkZCh0aGlzLnNlbGVjdGVkTW9kZWwpO1xuICAgICAgdGhpcy5zdGF0cy5taXNtYXRjaGVzUmVqZWN0ZWQrKztcbiAgICAgIHRoaXMuc3RyZWFrKys7XG4gICAgICBjb25zdCBib251cyA9IDE1MCArIHRoaXMuc3RyZWFrICogMjU7XG4gICAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgICAgdGhpcy5wZXJzaXN0SGlnaFNjb3JlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlSZWplY3RHb29kKCk7XG4gICAgICB0aGlzLnRyaWdnZXJGbGFzaCgnI2ZmYjAyMCcpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3bkJ1cnN0KDAuNzUsIDAuNDUsICcjZmZiMDIwJywgMTgpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIGBNSVNNQVRDSCBSRUpFQ1RFRCEgKyR7Ym9udXN9IFx1MjAxNCBTd2l0Y2ggdG8gYSBiZXR0ZXItZml0dGluZyBtb2RlbC5gLFxuICAgICAgICAnd2FybicsXG4gICAgICAgIDIuNlxuICAgICAgKTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBjeWNsZSB0byBuZXh0IG5vbi1yZWplY3RlZCBtb2RlbCBmb3Igc21vb3RoIGZsb3dcbiAgICAgIGNvbnN0IG5leHQgPSBNT0RFTF9PUkRFUi5maW5kKChrKSA9PiAhdGhpcy5yZWplY3RlZE1vZGVscy5oYXMoaykpO1xuICAgICAgaWYgKG5leHQgJiYgbmV4dCAhPT0gdGhpcy5zZWxlY3RlZE1vZGVsKSB7XG4gICAgICAgIHRoaXMucHJldlJlc3VsdCA9IHJlcztcbiAgICAgICAgdGhpcy5zZWxlY3RlZE1vZGVsID0gbmV4dDtcbiAgICAgICAgdGhpcy5tb2RlbEJsZW5kID0gMDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFdyb25nbHkgcmVqZWN0ZWQgYSB2YWxpZCBtb2RlbCFcbiAgICAgIHRoaXMuaGFuZGxlTWlzdGFrZShgWW91IHJlamVjdGVkIHRoZSB0cnVlICR7bS50cnVlTW9kZWwudG9VcHBlckNhc2UoKX0gbW9kZWwhYCk7XG4gICAgfVxuICB9XG5cbiAgdmFsaWRhdGVNb2RlbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFsaWVuLmFjdGl2ZSB8fCB0aGlzLnRyYW5zaXRpb25UaW1lciA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IG0gPSB0aGlzLmN1cnJlbnRNaXNzaW9uKCk7XG4gICAgY29uc3QgcmVzID0gdGhpcy5yZWdyZXNzaW9uc1t0aGlzLnNlbGVjdGVkTW9kZWxdO1xuXG4gICAgaWYgKCFyZXMuaXNQYXR0ZXJuZWQpIHtcbiAgICAgIHRoaXMuc3RhdHMudmFsaWRhdGVkKys7XG4gICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgY29uc3QgYm9udXMgPSAzMDAgKyB0aGlzLnN0cmVhayAqIDUwO1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICAgIHRoaXMucGVyc2lzdEhpZ2hTY29yZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VmFsaWRhdGUoKTtcbiAgICAgIHRoaXMudHJpZ2dlckZsYXNoKCcjMzRmNWE1Jyk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduQnVyc3QoMC41LCAwLjQ1LCAnIzM0ZjVhNScsIDI4KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgTU9ERUwgVkFMSURBVEVEISAke20udHJ1ZU1vZGVsLnRvVXBwZXJDYXNlKCl9IGNvbmZpcm1lZCAoKyR7Ym9udXN9KWAsXG4gICAgICAgICdnb29kJyxcbiAgICAgICAgMi4wXG4gICAgICApO1xuICAgICAgdGhpcy50cmFuc2l0aW9uVGltZXIgPSAxLjQ1O1xuICAgICAgdGhpcy5zeW5jVWkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oYW5kbGVNaXN0YWtlKFxuICAgICAgICBgJHt0aGlzLnNlbGVjdGVkTW9kZWwudG9VcHBlckNhc2UoKX0gcmVzaWR1YWxzIGZvcm0gYSAke3Jlcy5wYXR0ZXJuTGFiZWx9IWBcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNaXN0YWtlKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0cy5taXN0YWtlcysrO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMuYXVkaW8ucGxheU1pc21hdGNoKCk7XG4gICAgdGhpcy50cmlnZ2VyRmxhc2goJyNmZjViNjknKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNwYXduQnVyc3QoMC43NSwgMC40OCwgJyNmZjViNjknLCAyMik7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQ09OU09MRSBJTlRFR1JJVFkgQ1JJVElDQUwhIE1pc3Npb24gYWJvcnRlZC4nLCAnYWxlcnQnLCAyLjQpO1xuICAgICAgdGhpcy5lbmRSdW4oZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudHJpZ2dlckFsaWVuKHJlYXNvbik7XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckFsaWVuKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb24oKTtcbiAgICBjb25zdCBzZWVkID0gbS5pZCAqIDEwMDkgKyB0aGlzLnN0YXRzLmFsaWVuc0ZlZCAqIDM3ICsgdGhpcy5zdGF0cy5taXN0YWtlcyAqIDEzICsgNztcbiAgICBjb25zdCBjaGFsbGVuZ2UgPSBjcmVhdGVTbG9wZUNoYWxsZW5nZShtLnBvaW50cywgc2VlZCk7XG5cbiAgICB0aGlzLmFsaWVuID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgbW9vZDogJ2h1bmdyeScsXG4gICAgICByZWFzb24sXG4gICAgICBjaGFsbGVuZ2UsXG4gICAgICBlbnRlclByb2dyZXNzOiAwLFxuICAgICAgaGFwcHlUaW1lcjogMCxcbiAgICAgIGhpY2N1cFRpbWVyOiAwLFxuICAgICAgc2NyYW1ibGVQaGFzZTogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5hdWRpby5wbGF5QWxpZW5DaGlycCgpO1xuICAgIHRoaXMucmVuZGVyQWxpZW5DYXJkKCk7XG4gICAgdGhpcy5hbGllbkNhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zbG9wZUlucHV0LnZhbHVlID0gJyc7XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxpZW5DYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoID0gdGhpcy5hbGllbi5jaGFsbGVuZ2U7XG4gICAgaWYgKCFjaCkgcmV0dXJuO1xuICAgIHRoaXMuYWxpZW5SZWFzb25FbC50ZXh0Q29udGVudCA9IHRoaXMuYWxpZW4ucmVhc29uO1xuICAgIHRoaXMuc2xvcGVQMUVsLnRleHRDb250ZW50ID0gYFAxKCR7Y2gucDEueH0sICR7Y2gucDEueX0pYDtcbiAgICB0aGlzLnNsb3BlUDJFbC50ZXh0Q29udGVudCA9IGBQMigke2NoLnAyLnh9LCAke2NoLnAyLnl9KWA7XG5cbiAgICBpZiAoY2guaGludFNob3duKSB7XG4gICAgICB0aGlzLnNsb3BlSGludEVsLnRleHRDb250ZW50ID0gYHJpc2UgPSAke2NoLnJpc2V9LCBydW4gPSAke2NoLnJ1bn1gO1xuICAgICAgdGhpcy5zbG9wZUhpbnRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbG9wZUhpbnRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnNsb3BlQ2hvaWNlc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdmFsIG9mIGNoLmNob2ljZXMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnc2xvcGUtY2hvaWNlLWJ0bic7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBTdHJpbmcodmFsKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3VibWl0U2xvcGUodmFsKSk7XG4gICAgICB0aGlzLnNsb3BlQ2hvaWNlc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgc3VibWl0U2xvcGUodmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5hbGllbi5hY3RpdmUgfHwgIXRoaXMuYWxpZW4uY2hhbGxlbmdlIHx8IHRoaXMuYWxpZW4uaGFwcHlUaW1lciA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IGNoID0gdGhpcy5hbGllbi5jaGFsbGVuZ2U7XG4gICAgY2guYXR0ZW1wdHMrKztcblxuICAgIGlmIChNYXRoLmFicyh2YWx1ZSAtIGNoLmFuc3dlcikgPCAwLjAxNSkge1xuICAgICAgdGhpcy5hbGllbi5tb29kID0gJ2hhcHB5JztcbiAgICAgIHRoaXMuYWxpZW4uaGFwcHlUaW1lciA9IDAuOTU7XG4gICAgICB0aGlzLnN0YXRzLmFsaWVuc0ZlZCsrO1xuICAgICAgY29uc3QgYm9udXMgPSBjaC5hdHRlbXB0cyA9PT0gMSA/IDIwMCA6IDEyMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLnBlcnNpc3RIaWdoU2NvcmUoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUFsaWVuTXVuY2goKTtcbiAgICAgIHRoaXMudHJpZ2dlckZsYXNoKCcjMzRmNWE1Jyk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduQnVyc3QoMC44MiwgMC41NSwgJyMzNGY1YTUnLCAyNCk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgWk9SUCBGRUQhIFNsb3BlIG0gPSAke2NoLmFuc3dlcn0gKCske2JvbnVzfSlgLCAnZ29vZCcsIDIuMik7XG4gICAgICB0aGlzLnNsb3BlSW5wdXQudmFsdWUgPSAnJztcbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWxpZW4ubW9vZCA9ICdoaWNjdXAnO1xuICAgICAgdGhpcy5hbGllbi5oaWNjdXBUaW1lciA9IDAuNztcbiAgICAgIGNoLmhpbnRTaG93biA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlNaXNtYXRjaCgpO1xuICAgICAgdGhpcy5yZW5kZXJBbGllbkNhcmQoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdab3JwIGhpY2N1cHBlZCEgQ2hlY2sgcmlzZSAvIHJ1biA9ICh5XHUyMDgyIFx1MjIxMiB5XHUyMDgxKSAvICh4XHUyMDgyIFx1MjIxMiB4XHUyMDgxKS4nLCAnd2FybicsIDIuMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkaXNtaXNzQWxpZW4oaW1tZWRpYXRlID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmFsaWVuLmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYWxpZW4uY2hhbGxlbmdlID0gbnVsbDtcbiAgICB0aGlzLmFsaWVuLmhhcHB5VGltZXIgPSAwO1xuICAgIHRoaXMuYWxpZW4uaGljY3VwVGltZXIgPSAwO1xuICAgIHRoaXMuYWxpZW5DYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICghaW1tZWRpYXRlKSB7XG4gICAgICB0aGlzLnN5bmNVaSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5kUnVuKHZpY3Rvcnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5kaXNtaXNzQWxpZW4odHJ1ZSk7XG4gICAgdGhpcy5wZXJzaXN0SGlnaFNjb3JlKCk7XG5cbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWlzc2lvbkNvbXBsZXRlKCk7XG4gICAgICB0aGlzLmRlYnJpZWZLaWNrZXJFbC50ZXh0Q29udGVudCA9ICdURUxFTUVUUlkgTE9HIENPTVBMRVRFJztcbiAgICAgIHRoaXMuZGVicmllZkhlYWRpbmdFbC50ZXh0Q29udGVudCA9ICdBTEwgU0VOU09SUyBDQUxJQlJBVEVEJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZWJyaWVmS2lja2VyRWwudGV4dENvbnRlbnQgPSAnQ09OU09MRSBMT0NLT1VUJztcbiAgICAgIHRoaXMuZGVicmllZkhlYWRpbmdFbC50ZXh0Q29udGVudCA9ICdESUFHTk9TVElDIFNISUZUIEVOREVEJztcbiAgICB9XG5cbiAgICBjb25zdCByYW5rID1cbiAgICAgIHZpY3RvcnkgJiYgdGhpcy5zdGF0cy5taXN0YWtlcyA9PT0gMFxuICAgICAgICA/ICdDSElFRiBGTElHSFQgU1RBVElTVElDSUFOJ1xuICAgICAgICA6IHZpY3RvcnlcbiAgICAgICAgICA/ICdTRU5JT1IgVEVMRU1FVFJZIEFOQUxZU1QnXG4gICAgICAgICAgOiAnSlVOSU9SIFJFU0lEVUFMIElOU1BFQ1RPUic7XG5cbiAgICB0aGlzLmRlYnJpZWZSYW5rRWwudGV4dENvbnRlbnQgPSByYW5rO1xuICAgIHRoaXMuZmluYWxTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZmluYWxCZXN0RWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5oaWdoU2NvcmUpO1xuICAgIHRoaXMuZmluYWxWYWxpZGF0ZWRFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhdHMudmFsaWRhdGVkfSAvICR7dGhpcy5taXNzaW9ucy5sZW5ndGh9YDtcbiAgICB0aGlzLmZpbmFsQWxpZW5zRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0cy5hbGllbnNGZWQpO1xuXG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jVGl0bGVCZXN0KCk7XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckZsYXNoKGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmZsYXNoQ29sb3IgPSBjb2xvcjtcbiAgICB0aGlzLmZsYXNoQWxwaGEgPSAxO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QodGV4dDogc3RyaW5nLCB2YXJpYW50OiAnZ29vZCcgfCAnd2FybicgfCAnYWxlcnQnLCBkdXJhdGlvbiA9IDIuNCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTmFtZSA9IGBmZWVkYmFjay10b2FzdCAke3ZhcmlhbnR9YDtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHByaXZhdGUgc2NyYW1ibGVEaWdpdHModGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBnbHlwaHMgPSAnMDEyMzQ1Njc4OT8jJCUnO1xuICAgIGNvbnN0IHBoYXNlID0gTWF0aC5mbG9vcih0aGlzLmFsaWVuLnNjcmFtYmxlUGhhc2UgKiAxMik7XG4gICAgbGV0IG91dCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGV4dC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY2ggPSB0ZXh0W2ldO1xuICAgICAgaWYgKC9bMC05XS8udGVzdChjaCkpIHtcbiAgICAgICAgb3V0ICs9IGdseXBoc1soaSAqIDUgKyBwaGFzZSkgJSBnbHlwaHMubGVuZ3RoXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG91dCArPSBjaDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VpKCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSB0aGlzLmN1cnJlbnRNaXNzaW9uKCk7XG4gICAgY29uc3QgcmVzID0gdGhpcy5yZWdyZXNzaW9uc1t0aGlzLnNlbGVjdGVkTW9kZWxdO1xuXG4gICAgdGhpcy5taXNzaW9uQ29kZUVsLnRleHRDb250ZW50ID0gbS5jb2RlO1xuICAgIHRoaXMubWlzc2lvblByb2dyZXNzRWwudGV4dENvbnRlbnQgPSBgTUlTU0lPTiAke3RoaXMubWlzc2lvbkluZGV4ICsgMX0gLyAke3RoaXMubWlzc2lvbnMubGVuZ3RofWA7XG4gICAgdGhpcy5taXNzaW9uVGl0bGVFbC50ZXh0Q29udGVudCA9IGAke20udGl0bGV9IFx1MjAxNCAke20uc3VidGl0bGV9YDtcblxuICAgIHRoaXMuaHVkTGl2ZXNFbC50ZXh0Q29udGVudCA9ICdcdTI1Q0YnLnJlcGVhdCh0aGlzLmxpdmVzKSArICdcdTI1Q0InLnJlcGVhdChNYXRoLm1heCgwLCAzIC0gdGhpcy5saXZlcykpO1xuICAgIHRoaXMuaHVkTGl2ZXNFbC5zdHlsZS5jb2xvciA9IHRoaXMubGl2ZXMgPD0gMSA/ICcjZmY1YjY5JyA6ICcjMzRmNWE1JztcbiAgICB0aGlzLmh1ZFN0cmVha0VsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc3RyZWFrKTtcbiAgICB0aGlzLmh1ZFNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG5cbiAgICAvLyBNb2RlbCBzZWxlY3RvciBidXR0b25zXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5tb2RlbEJ1dHRvbnMpIHtcbiAgICAgIGNvbnN0IG1vZGVsID0gYnRuLmRhdGFzZXQubW9kZWwgYXMgTW9kZWxUeXBlO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG1vZGVsID09PSB0aGlzLnNlbGVjdGVkTW9kZWwpO1xuICAgICAgY29uc3QgaXNSZWogPSB0aGlzLnJlamVjdGVkTW9kZWxzLmhhcyhtb2RlbCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgncmVqZWN0ZWQnLCBpc1Jlaik7XG4gICAgICBjb25zdCBzdGFtcCA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcucmVqZWN0LXN0YW1wJyk7XG4gICAgICBpZiAoc3RhbXApIHN0YW1wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1Jlaik7XG4gICAgICBidG4uZGlzYWJsZWQgPSB0aGlzLmFsaWVuLmFjdGl2ZSB8fCB0aGlzLnRyYW5zaXRpb25UaW1lciA+IDA7XG4gICAgfVxuXG4gICAgdGhpcy5idG5SZWplY3QuZGlzYWJsZWQgPSB0aGlzLmFsaWVuLmFjdGl2ZSB8fCB0aGlzLnRyYW5zaXRpb25UaW1lciA+IDA7XG4gICAgdGhpcy5idG5WYWxpZGF0ZS5kaXNhYmxlZCA9IHRoaXMuYWxpZW4uYWN0aXZlIHx8IHRoaXMudHJhbnNpdGlvblRpbWVyID4gMDtcblxuICAgIC8vIENvcnJlbGF0aW9uICYgZXF1YXRpb24gcmVhZG91dHMgKHNjcmFtYmxlZCB3aGlsZSBab3JwIGlzIGFjdGl2ZSEpXG4gICAgY29uc3Qgc2NyYW1ibGVkID0gdGhpcy5hbGllbi5hY3RpdmUgJiYgdGhpcy5hbGllbi5oYXBweVRpbWVyIDw9IDA7XG4gICAgY29uc3QgZXFUZXh0ID0gc2NyYW1ibGVkID8gdGhpcy5zY3JhbWJsZURpZ2l0cyhyZXMuZXF1YXRpb24pIDogcmVzLmVxdWF0aW9uO1xuICAgIGNvbnN0IHIyVGV4dCA9IHNjcmFtYmxlZCA/IHRoaXMuc2NyYW1ibGVEaWdpdHMocmVzLnIyLnRvRml4ZWQoMykpIDogcmVzLnIyLnRvRml4ZWQoMyk7XG4gICAgY29uc3QgclNpZ25lZCA9IChyZXMuciA+PSAwID8gJysnIDogJycpICsgcmVzLnIudG9GaXhlZCgzKTtcbiAgICBjb25zdCByVGV4dCA9IHNjcmFtYmxlZCA/IHRoaXMuc2NyYW1ibGVEaWdpdHMoclNpZ25lZCkgOiByU2lnbmVkO1xuXG4gICAgdGhpcy5yZWFkb3V0RXFFbC50ZXh0Q29udGVudCA9IGVxVGV4dDtcbiAgICB0aGlzLnJlYWRvdXRFcUVsLmNsYXNzTGlzdC50b2dnbGUoJ3NjcmFtYmxlZCcsIHNjcmFtYmxlZCk7XG4gICAgdGhpcy5yZWFkb3V0UjJFbC50ZXh0Q29udGVudCA9IHIyVGV4dDtcbiAgICB0aGlzLnJlYWRvdXRSMkVsLmNsYXNzTGlzdC50b2dnbGUoJ3NjcmFtYmxlZCcsIHNjcmFtYmxlZCk7XG4gICAgdGhpcy5yZWFkb3V0UkVsLnRleHRDb250ZW50ID0gclRleHQ7XG4gICAgdGhpcy5yZWFkb3V0UkVsLmNsYXNzTGlzdC50b2dnbGUoJ3NjcmFtYmxlZCcsIHNjcmFtYmxlZCk7XG5cbiAgICB0aGlzLmJhclIyRWwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHJlcy5yMiAqIDEwMCl9JWA7XG4gICAgdGhpcy5iYXJSRWwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKE1hdGguYWJzKHJlcy5yKSAqIDEwMCl9JWA7XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duIC09IGR0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFsaWVuLmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkIHx8IHBhZC5heGVzWzBdIDwgLTAuNikge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgICAgY29uc3QgaWR4ID0gKE1PREVMX09SREVSLmluZGV4T2YodGhpcy5zZWxlY3RlZE1vZGVsKSArIDIpICUgMztcbiAgICAgIHRoaXMuc2VsZWN0TW9kZWwoTU9ERUxfT1JERVJbaWR4XSk7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCB8fCBwYWQuYXhlc1swXSA+IDAuNikge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgICAgY29uc3QgaWR4ID0gKE1PREVMX09SREVSLmluZGV4T2YodGhpcy5zZWxlY3RlZE1vZGVsKSArIDEpICUgMztcbiAgICAgIHRoaXMuc2VsZWN0TW9kZWwoTU9ERUxfT1JERVJbaWR4XSk7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgdGhpcy52YWxpZGF0ZU1vZGVsKCk7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgdGhpcy5yZWplY3RNb2RlbCgpO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZDtcblxuICAgIGlmICh0aGlzLm1vZGVsQmxlbmQgPCAxKSB7XG4gICAgICB0aGlzLm1vZGVsQmxlbmQgPSBNYXRoLm1pbigxLCB0aGlzLm1vZGVsQmxlbmQgKyBjbGFtcGVkICogNS41KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5mbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5mbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5mbGFzaEFscGhhIC0gY2xhbXBlZCAqIDIuMik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBjbGFtcGVkO1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tUb2FzdC50ZXh0Q29udGVudCA9IHRoaXMuY3VycmVudE1pc3Npb24oKS5icmllZmluZztcbiAgICAgICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTmFtZSA9ICdmZWVkYmFjay10b2FzdCc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHJhbnNpdGlvblRpbWVyID4gMCkge1xuICAgICAgdGhpcy50cmFuc2l0aW9uVGltZXIgLT0gY2xhbXBlZDtcbiAgICAgIGlmICh0aGlzLnRyYW5zaXRpb25UaW1lciA8PSAwKSB7XG4gICAgICAgIGlmICh0aGlzLm1pc3Npb25JbmRleCArIDEgPCB0aGlzLm1pc3Npb25zLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXggKyAxKTtcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdCh0aGlzLmN1cnJlbnRNaXNzaW9uKCkuYnJpZWZpbmcsICdnb29kJywgMy4wKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVuZFJ1bih0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmFsaWVuLmFjdGl2ZSkge1xuICAgICAgdGhpcy5hbGllbi5lbnRlclByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5hbGllbi5lbnRlclByb2dyZXNzICsgY2xhbXBlZCAqIDMuMik7XG4gICAgICB0aGlzLmFsaWVuLnNjcmFtYmxlUGhhc2UgKz0gY2xhbXBlZDtcblxuICAgICAgaWYgKHRoaXMuYWxpZW4uaGFwcHlUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5hbGllbi5oYXBweVRpbWVyIC09IGNsYW1wZWQ7XG4gICAgICAgIGlmICh0aGlzLmFsaWVuLmhhcHB5VGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZGlzbWlzc0FsaWVuKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5hbGllbi5oaWNjdXBUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5hbGllbi5oaWNjdXBUaW1lciAtPSBjbGFtcGVkO1xuICAgICAgICBpZiAodGhpcy5hbGllbi5oaWNjdXBUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5hbGllbi5tb29kID0gJ2h1bmdyeSc7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVmcmVzaCBzY3JhbWJsZWQgcmVhZG91dCBkaWdpdHMgc21vb3RobHkgd2hpbGUgYWxpZW4gaXMgaHVuZ3J5XG4gICAgICBpZiAodGhpcy5hbGllbi5hY3RpdmUgJiYgdGhpcy5hbGllbi5oYXBweVRpbWVyIDw9IDApIHtcbiAgICAgICAgY29uc3QgcmVzID0gdGhpcy5yZWdyZXNzaW9uc1t0aGlzLnNlbGVjdGVkTW9kZWxdO1xuICAgICAgICB0aGlzLnJlYWRvdXRFcUVsLnRleHRDb250ZW50ID0gdGhpcy5zY3JhbWJsZURpZ2l0cyhyZXMuZXF1YXRpb24pO1xuICAgICAgICB0aGlzLnJlYWRvdXRSMkVsLnRleHRDb250ZW50ID0gdGhpcy5zY3JhbWJsZURpZ2l0cyhyZXMucjIudG9GaXhlZCgzKSk7XG4gICAgICAgIGNvbnN0IHJTaWduZWQgPSAocmVzLnIgPj0gMCA/ICcrJyA6ICcnKSArIHJlcy5yLnRvRml4ZWQoMyk7XG4gICAgICAgIHRoaXMucmVhZG91dFJFbC50ZXh0Q29udGVudCA9IHRoaXMuc2NyYW1ibGVEaWdpdHMoclNpZ25lZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFuaW1hdGVkIGRlbW8gbW9kZWwgY3ljbGluZyBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCBkZW1vSWR4ID0gTWF0aC5mbG9vcih0aGlzLnRpbWUgLyAzLjIpICUgMztcbiAgICAgIGNvbnN0IGRlbW9Nb2RlbCA9IE1PREVMX09SREVSW2RlbW9JZHhdO1xuICAgICAgaWYgKGRlbW9Nb2RlbCAhPT0gdGhpcy5zZWxlY3RlZE1vZGVsKSB7XG4gICAgICAgIHRoaXMucHJldlJlc3VsdCA9IHRoaXMucmVncmVzc2lvbnNbdGhpcy5zZWxlY3RlZE1vZGVsXTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE1vZGVsID0gZGVtb01vZGVsO1xuICAgICAgICB0aGlzLm1vZGVsQmxlbmQgPSAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucG9sbEdhbWVwYWQoY2xhbXBlZCk7XG4gICAgdGhpcy5yZW5kZXJlci51cGRhdGVQYXJ0aWNsZXMoY2xhbXBlZCk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5tb25pdG9yU3RhZ2UuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3Qgc3RhZ2VSZWN0ID1cbiAgICAgIHJlY3Qud2lkdGggPiA1MCAmJiByZWN0LmhlaWdodCA+IDUwXG4gICAgICAgID8geyBsZWZ0OiByZWN0LmxlZnQsIHRvcDogcmVjdC50b3AsIHdpZHRoOiByZWN0LndpZHRoLCBoZWlnaHQ6IHJlY3QuaGVpZ2h0IH1cbiAgICAgICAgOiB7IGxlZnQ6IDE2LCB0b3A6IDY0LCB3aWR0aDogd2luZG93LmlubmVyV2lkdGggLSAzMiwgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgLSAxNDAgfTtcblxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgIG1pc3Npb246IHRoaXMuY3VycmVudE1pc3Npb24oKSxcbiAgICAgIHNlbGVjdGVkTW9kZWw6IHRoaXMuc2VsZWN0ZWRNb2RlbCxcbiAgICAgIHJlc3VsdDogdGhpcy5yZWdyZXNzaW9uc1t0aGlzLnNlbGVjdGVkTW9kZWxdLFxuICAgICAgcHJldlJlc3VsdDogdGhpcy5wcmV2UmVzdWx0LFxuICAgICAgbW9kZWxCbGVuZDogdGhpcy5tb2RlbEJsZW5kLFxuICAgICAgYWxpZW46IHRoaXMuYWxpZW4sXG4gICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICBmbGFzaEFscGhhOiB0aGlzLmZsYXNoQWxwaGEsXG4gICAgICBmbGFzaENvbG9yOiB0aGlzLmZsYXNoQ29sb3IsXG4gICAgICBzdGFnZVJlY3QsXG4gICAgICBpc1RpdGxlOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gKG5vdyAtIHRoaXMubGFzdFJhZlRpbWUpIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuICAgIHRoaXMuc3RlcChNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgICAgbWlzc2lvbkNvdW50OiB0aGlzLm1pc3Npb25zLmxlbmd0aCxcbiAgICAgICAgc2VsZWN0ZWRNb2RlbDogdGhpcy5zZWxlY3RlZE1vZGVsLFxuICAgICAgICB0cnVlTW9kZWw6IHRoaXMuY3VycmVudE1pc3Npb24oKS50cnVlTW9kZWwsXG4gICAgICAgIGFsaWVuQWN0aXZlOiB0aGlzLmFsaWVuLmFjdGl2ZSxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmxhc3RSYWZUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TW9kZWw6IChtb2RlbDogTW9kZWxUeXBlKSA9PiB0aGlzLnNlbGVjdE1vZGVsKG1vZGVsKSxcbiAgICAgIHZhbGlkYXRlTW9kZWw6ICgpID0+IHRoaXMudmFsaWRhdGVNb2RlbCgpLFxuICAgICAgcmVqZWN0TW9kZWw6ICgpID0+IHRoaXMucmVqZWN0TW9kZWwoKSxcbiAgICAgIHN1Ym1pdFNsb3BlOiAodmFsOiBudW1iZXIpID0+IHRoaXMuc3VibWl0U2xvcGUodmFsKSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnNjcmVlbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuaGlnaFNjb3JlID0gdGhpcy5oaWdoU2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSB0aGlzLmxpdmVzO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1pc3Npb25JbmRleCA9IHRoaXMubWlzc2lvbkluZGV4O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1pc3Npb25Db3VudCA9IHRoaXMubWlzc2lvbnMubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNlbGVjdGVkTW9kZWwgPSB0aGlzLnNlbGVjdGVkTW9kZWw7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudHJ1ZU1vZGVsID0gdGhpcy5jdXJyZW50TWlzc2lvbigpLnRydWVNb2RlbDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5hbGllbkFjdGl2ZSA9IHRoaXMuYWxpZW4uYWN0aXZlO1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGNvbnRpbnVlIGlmIGZvbnRzIGZhaWxcbiAgICB9XG4gIH1cbiAgbmV3IFRlbGVtZXRyeUdhbWUoKTtcbn1cblxudm9pZCBib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFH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
