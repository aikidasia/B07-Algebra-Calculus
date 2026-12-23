(() => {
  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      ringRoman: "Ring I",
      planetName: "Luna",
      title: "Central Angle Theorem",
      kind: "central_angle",
      promptHtml: "Rotate radial arm <strong>OB</strong> around the dial so central angle <strong>\u2220AOB</strong> intercepts an arc of <strong>112\xB0</strong>.",
      hintText: "Rule: A central angle equals the measure of its intercepted arc (\u2220AOB = arc AB).",
      readoutLabel: "Central Angle \u2220AOB",
      unit: "\xB0",
      minVal: 20,
      maxVal: 170,
      step: 1,
      startVal: 48,
      targetVal: 112,
      tolerance: 1,
      params: {
        baseAngleDeg: 28,
        arcSpanDeg: 112
      }
    },
    {
      id: 2,
      ringRoman: "Ring II",
      planetName: "Mercury",
      title: "Inscribed Angle Theorem",
      kind: "inscribed_angle",
      promptHtml: "Point <strong>C</strong> lies on the rim. Rotate chord <strong>CB</strong> so inscribed angle <strong>\u2220ACB</strong> subtends an intercepted arc <strong>AB = 136\xB0</strong>.",
      hintText: "Rule: An inscribed angle is half its intercepted arc (\u2220ACB = \xBD \xD7 arc AB = \xBD \xD7 136\xB0).",
      readoutLabel: "Inscribed Angle \u2220ACB",
      unit: "\xB0",
      minVal: 20,
      maxVal: 110,
      step: 1,
      startVal: 36,
      targetVal: 68,
      tolerance: 1,
      params: {
        vertexAngleDeg: 242,
        baseAngleDeg: 18,
        arcSpanDeg: 136
      }
    },
    {
      id: 3,
      ringRoman: "Ring III",
      planetName: "Venus",
      title: "Semicircle Inscribed Angle",
      kind: "semicircle_angle",
      promptHtml: "Chord <strong>AB</strong> is a full diameter spanning <strong>180\xB0</strong>. Rotate beam <strong>CB</strong> from vertex <strong>C</strong> to form the exact inscribed angle <strong>\u2220ACB</strong>.",
      hintText: "Rule: Any inscribed angle subtending a diameter (180\xB0 semicircle) is a right angle (90\xB0).",
      readoutLabel: "Inscribed Angle \u2220ACB",
      unit: "\xB0",
      minVal: 40,
      maxVal: 140,
      step: 1,
      startVal: 56,
      targetVal: 90,
      tolerance: 1,
      params: {
        baseAngleDeg: 270,
        vertexAngleDeg: 332,
        arcSpanDeg: 180
      }
    },
    {
      id: 4,
      ringRoman: "Ring IV",
      planetName: "Sol",
      title: "Tangent\u2013Radius Perpendicularity",
      kind: "tangent_radius",
      promptHtml: "Radius <strong>OT</strong> meets the celestial rim at point <strong>T</strong>. Rotate the brass tangent pointer until angle <strong>\u2220OTP</strong> is tangent to the circle.",
      hintText: "Rule: A tangent line always meets the radius drawn to the point of tangency at exactly 90\xB0.",
      readoutLabel: "Tangent Angle \u2220OTP",
      unit: "\xB0",
      minVal: 35,
      maxVal: 145,
      step: 1,
      startVal: 126,
      targetVal: 90,
      tolerance: 1,
      params: {
        baseAngleDeg: 52
      }
    },
    {
      id: 5,
      ringRoman: "Ring V",
      planetName: "Mars",
      title: "Intersecting Chords Theorem",
      kind: "intersecting_chords",
      promptHtml: "Two chords cross inside the dial: <strong>a = 4</strong>, <strong>b = 9</strong>, and <strong>c = 6</strong>. Drag the brass vernier to set segment <strong>d</strong>.",
      hintText: "Rule: For intersecting chords, the products of their segments are equal (a \xD7 b = c \xD7 d \u2192 4 \xD7 9 = 6 \xD7 d).",
      readoutLabel: "Chord Segment d",
      unit: "",
      minVal: 2,
      maxVal: 10,
      step: 1,
      startVal: 9,
      targetVal: 6,
      tolerance: 0,
      params: {
        segA: 4,
        segB: 9,
        segC: 6
      }
    },
    {
      id: 6,
      ringRoman: "Ring VI",
      planetName: "Jupiter",
      title: "Secant\u2013Secant Exterior Angle",
      kind: "secant_secant",
      promptHtml: "Two secants from exterior point <strong>P</strong> intercept near arc <strong>40\xB0</strong> and far arc <strong>116\xB0</strong>. Calibrate exterior angle <strong>\u2220P</strong>.",
      hintText: "Rule: Exterior secant angle equals half the difference of the intercepted arcs: \u2220P = \xBD \xD7 (116\xB0 \u2212 40\xB0).",
      readoutLabel: "Exterior Angle \u2220P",
      unit: "\xB0",
      minVal: 14,
      maxVal: 72,
      step: 1,
      startVal: 58,
      targetVal: 38,
      tolerance: 1,
      params: {
        nearArcDeg: 40,
        farArcDeg: 116
      }
    },
    {
      id: 7,
      ringRoman: "Ring VII",
      planetName: "Saturn \xB7 Finale",
      title: "Grand Alignment: Central & Tangent-Chord",
      kind: "tangent_chord_finale",
      promptHtml: "Central angle <strong>\u2220AOB = 148\xB0</strong> defines arc <strong>AB</strong>. Rotate the tangent-chord sighting arm at <strong>A</strong> to the exact angle <strong>\u2220TAB</strong>.",
      hintText: "Rule: Arc AB = \u2220AOB = 148\xB0. The tangent-chord angle equals half its intercepted arc: \u2220TAB = \xBD \xD7 148\xB0.",
      readoutLabel: "Tangent-Chord \u2220TAB",
      unit: "\xB0",
      minVal: 25,
      maxVal: 125,
      step: 1,
      startVal: 42,
      targetVal: 74,
      tolerance: 1,
      params: {
        baseAngleDeg: 325,
        arcSpanDeg: 148
      }
    }
  ];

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
  var ObservatoryAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "celestial_chord_dial_muted",
        defaultSfxMinGapMs: 32
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load({
          bgm: "assets/audio/observatory_bgm.mp3",
          tick: "assets/audio/gear_tick.wav",
          snap: "assets/audio/snap_back.wav",
          lock: "assets/audio/ring_lock.wav",
          victory: "assets/audio/victory_fanfare.wav",
          click: "assets/audio/ui_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playGearTick(pitchNorm = 0.5) {
      const rate = 0.9 + Math.max(0, Math.min(1, pitchNorm)) * 0.24;
      this.mgr.playSfx("tick", { volume: 0.42, rate, jitter: 0.03, minGapMs: 35 });
    }
    playSnapBack() {
      this.mgr.playSfx("snap", { volume: 0.78, rate: 1, minGapMs: 120 });
    }
    playRingLock() {
      this.mgr.playSfx("lock", { volume: 0.85, rate: 1, minGapMs: 120 });
    }
    playVictory() {
      this.mgr.playSfx("victory", { volume: 0.88, rate: 1, minGapMs: 200 });
    }
    playUiClick() {
      this.mgr.playSfx("click", { volume: 0.52, rate: 1, minGapMs: 40 });
    }
    toggleMute() {
      this.mgr.unlock();
      const muted = this.mgr.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/renderer.ts
  function degToRad(deg) {
    return (deg - 90) * Math.PI / 180;
  }
  function pointOnCircle(cx, cy, r, deg) {
    const rad = degToRad(deg);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function normDeg(deg) {
    return (deg % 360 + 360) % 360;
  }
  function computeLayout(width, height, screen) {
    if (screen === "title") {
      const r2 = Math.min(width, height) * 0.34;
      return { width, height, cx: width * 0.5, cy: height * 0.5, radius: r2, outerBezelR: r2 * 1.18 };
    }
    const isPortraitNarrow = width < height && width <= 760;
    if (isPortraitNarrow) {
      const topSafe2 = 60;
      const panelH = Math.min(height * 0.44, 340);
      const availH2 = Math.max(160, height - topSafe2 - panelH - 12);
      const availW2 = Math.max(160, width - 24);
      const r2 = Math.min(availW2, availH2) * 0.38;
      return {
        width,
        height,
        cx: width * 0.5,
        cy: topSafe2 + availH2 * 0.5,
        radius: r2,
        outerBezelR: r2 * 1.18
      };
    }
    const compactLandscape = height <= 460;
    const topSafe = compactLandscape ? 46 : 68;
    const panelW = compactLandscape ? Math.min(330, width * 0.43) : Math.min(355, width * 0.34);
    const availW = Math.max(180, width - panelW - 36);
    const availH = Math.max(180, height - topSafe - 20);
    const r = Math.min(availW, availH) * 0.39;
    return {
      width,
      height,
      cx: 18 + availW * 0.5,
      cy: topSafe + availH * 0.5,
      radius: r,
      outerBezelR: r * 1.18
    };
  }
  function getIntersectingChordGeom(cx, cy, R) {
    const s = R / 7.5;
    const pDist = 4.5 * s;
    const pAngle = -104 * Math.PI / 180;
    const px = cx + pDist * Math.cos(pAngle);
    const py = cy + pDist * Math.sin(pAngle);
    const c2DirX = Math.sin(pAngle);
    const c2DirY = -Math.cos(pAngle);
    const cEnd = { x: px + c2DirX * 6 * s, y: py + c2DirY * 6 * s };
    const theta = Math.asin(Math.sqrt(14) / 4.5);
    const poAngle = pAngle + Math.PI;
    const c1Angle = poAngle - theta;
    const c1DirX = Math.cos(c1Angle);
    const c1DirY = Math.sin(c1Angle);
    const bEnd = { x: px + c1DirX * 9 * s, y: py + c1DirY * 9 * s };
    const aEnd = { x: px - c1DirX * 4 * s, y: py - c1DirY * 4 * s };
    return { s, px, py, c2DirX, c2DirY, cEnd, aEnd, bEnd };
  }
  function getSecantGeom(cx, cy, R) {
    const innerR = R * 0.62;
    const opDist = innerR * 1.9325;
    const px = cx - opDist;
    const py = cy;
    return { innerR, px, py, opDist };
  }
  function computeHandlePosition(level, value, layout) {
    const { cx, cy, radius: R } = layout;
    switch (level.kind) {
      case "central_angle": {
        const base = level.params.baseAngleDeg ?? 28;
        return pointOnCircle(cx, cy, R, base + value);
      }
      case "inscribed_angle": {
        const aDeg = level.params.baseAngleDeg ?? 18;
        return pointOnCircle(cx, cy, R, aDeg + 2 * value);
      }
      case "semicircle_angle": {
        const aDeg = level.params.baseAngleDeg ?? 270;
        const cDeg = level.params.vertexAngleDeg ?? 332;
        const A = pointOnCircle(cx, cy, R, aDeg);
        const C = pointOnCircle(cx, cy, R, cDeg);
        const angCA = Math.atan2(A.y - C.y, A.x - C.x);
        const beamAng = angCA - value * Math.PI / 180;
        const len = R * 1.38;
        return { x: C.x + Math.cos(beamAng) * len, y: C.y + Math.sin(beamAng) * len };
      }
      case "tangent_radius": {
        const tDeg = level.params.baseAngleDeg ?? 52;
        const T = pointOnCircle(cx, cy, R, tDeg);
        const angTO = Math.atan2(cy - T.y, cx - T.x);
        const tanAng = angTO - value * Math.PI / 180;
        const armLen = R * 0.68;
        return { x: T.x + Math.cos(tanAng) * armLen, y: T.y + Math.sin(tanAng) * armLen };
      }
      case "intersecting_chords": {
        const g = getIntersectingChordGeom(cx, cy, R);
        return {
          x: g.px - g.c2DirX * value * g.s,
          y: g.py - g.c2DirY * value * g.s
        };
      }
      case "secant_secant": {
        const g = getSecantGeom(cx, cy, R);
        const halfRad = value * 0.5 * Math.PI / 180;
        const armLen = g.opDist + g.innerR * 0.85;
        return {
          x: g.px + Math.cos(-halfRad) * armLen,
          y: g.py + Math.sin(-halfRad) * armLen
        };
      }
      case "tangent_chord_finale": {
        const aDeg = level.params.baseAngleDeg ?? 325;
        const arcSpan = level.params.arcSpanDeg ?? 148;
        const A = pointOnCircle(cx, cy, R, aDeg);
        const B = pointOnCircle(cx, cy, R, aDeg + arcSpan);
        const angAB = Math.atan2(B.y - A.y, B.x - A.x);
        const tanAng = angAB - value * Math.PI / 180;
        const armLen = R * 0.72;
        return { x: A.x + Math.cos(tanAng) * armLen, y: A.y + Math.sin(tanAng) * armLen };
      }
    }
  }
  function valueFromPointer(level, px, py, layout) {
    const { cx, cy, radius: R } = layout;
    let raw = level.startVal;
    switch (level.kind) {
      case "central_angle": {
        const base = level.params.baseAngleDeg ?? 28;
        const ptrDeg = normDeg(Math.atan2(py - cy, px - cx) * 180 / Math.PI + 90);
        raw = normDeg(ptrDeg - base);
        if (raw > 260) raw = level.minVal;
        break;
      }
      case "inscribed_angle": {
        const aDeg = level.params.baseAngleDeg ?? 18;
        const ptrDeg = normDeg(Math.atan2(py - cy, px - cx) * 180 / Math.PI + 90);
        let arc = normDeg(ptrDeg - aDeg);
        if (arc > 280) arc = level.minVal * 2;
        raw = arc * 0.5;
        break;
      }
      case "semicircle_angle": {
        const aDeg = level.params.baseAngleDeg ?? 270;
        const cDeg = level.params.vertexAngleDeg ?? 332;
        const A = pointOnCircle(cx, cy, R, aDeg);
        const C = pointOnCircle(cx, cy, R, cDeg);
        const angCA = Math.atan2(A.y - C.y, A.x - C.x);
        const angPtr = Math.atan2(py - C.y, px - C.x);
        let diff = (angCA - angPtr) * 180 / Math.PI;
        diff = normDeg(diff);
        if (diff > 240) diff = level.minVal;
        raw = diff;
        break;
      }
      case "tangent_radius": {
        const tDeg = level.params.baseAngleDeg ?? 52;
        const T = pointOnCircle(cx, cy, R, tDeg);
        const angTO = Math.atan2(cy - T.y, cx - T.x);
        const angPtr = Math.atan2(py - T.y, px - T.x);
        let diff = normDeg((angTO - angPtr) * 180 / Math.PI);
        if (diff > 230) diff = level.minVal;
        raw = diff;
        break;
      }
      case "intersecting_chords": {
        const g = getIntersectingChordGeom(cx, cy, R);
        const dx = px - g.px;
        const dy = py - g.py;
        const proj = -(dx * g.c2DirX + dy * g.c2DirY);
        raw = proj / g.s;
        break;
      }
      case "secant_secant": {
        const g = getSecantGeom(cx, cy, R);
        const ang = Math.atan2(py - g.py, px - g.px);
        raw = Math.abs(ang * 180 / Math.PI) * 2;
        break;
      }
      case "tangent_chord_finale": {
        const aDeg = level.params.baseAngleDeg ?? 325;
        const arcSpan = level.params.arcSpanDeg ?? 148;
        const A = pointOnCircle(cx, cy, R, aDeg);
        const B = pointOnCircle(cx, cy, R, aDeg + arcSpan);
        const angAB = Math.atan2(B.y - A.y, B.x - A.x);
        const angPtr = Math.atan2(py - A.y, px - A.x);
        let diff = normDeg((angAB - angPtr) * 180 / Math.PI);
        if (diff > 240) diff = level.minVal;
        raw = diff;
        break;
      }
    }
    const stepped = Math.round(raw / level.step) * level.step;
    return Math.max(level.minVal, Math.min(level.maxVal, stepped));
  }
  var AstrolabeRenderer = class {
    bgImg = null;
    sunImg = null;
    setAssets(bg, sun) {
      this.bgImg = bg;
      this.sunImg = sun;
    }
    render(ctx, layout, st) {
      const { width, height, cx, cy, radius: R, outerBezelR } = layout;
      ctx.clearRect(0, 0, width, height);
      this.drawBackdrop(ctx, width, height, st.time, st.lockedRings);
      const aura = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, outerBezelR * 1.45);
      aura.addColorStop(0, `rgba(244, 210, 122, ${0.08 + st.flareIntensity * 0.24})`);
      aura.addColorStop(0.6, "rgba(18, 36, 78, 0.22)");
      aura.addColorStop(1, "rgba(5, 10, 24, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);
      this.drawAstrolabeFrame(ctx, cx, cy, R, outerBezelR, st);
      if (this.sunImg && this.sunImg.complete && this.sunImg.naturalWidth > 0) {
        const medSize = R * 0.44;
        ctx.save();
        ctx.globalAlpha = st.screen === "title" ? 0.55 : 0.2;
        ctx.translate(cx, cy);
        ctx.rotate(st.time * 0.05);
        ctx.drawImage(this.sunImg, -medSize * 0.5, -medSize * 0.5, medSize, medSize);
        ctx.restore();
      }
      if (st.screen !== "title") {
        this.drawTheoremGeometry(ctx, layout, st);
      }
      if (st.flareIntensity > 0.01) {
        this.drawGoldenFlare(ctx, cx, cy, outerBezelR, st.flareIntensity, st.time);
      }
      this.drawParticles(ctx, st.particles);
    }
    drawBackdrop(ctx, w, h, time, lockedRings) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#060c1d");
      grad.addColorStop(0.5, "#0b1633");
      grad.addColorStop(1, "#050a18");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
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
        ctx.save();
        ctx.globalAlpha = 0.78;
        ctx.drawImage(this.bgImg, dx, dy, drawW, drawH);
        ctx.restore();
      }
      const lockedCount = lockedRings.filter(Boolean).length;
      ctx.save();
      for (let i = 0; i < 36; i++) {
        const sx = i * 197.3 % 1e3 / 1e3 * w;
        const sy = i * 311.7 % 1e3 / 1e3 * h;
        const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * (1.2 + i % 5 * 0.35) + i * 2.1));
        const boost = i < lockedCount * 5 ? 1.35 : 0.75;
        ctx.fillStyle = i % 3 === 0 ? `rgba(255, 224, 150, ${twinkle * 0.75 * boost})` : `rgba(180, 215, 255, ${twinkle * 0.6})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 4 === 0 ? 1.9 : 1.1) * boost, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawAstrolabeFrame(ctx, cx, cy, R, outerBezelR, st) {
      ctx.save();
      const faceGrad = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, outerBezelR);
      faceGrad.addColorStop(0, "rgba(13, 25, 56, 0.88)");
      faceGrad.addColorStop(0.84, "rgba(8, 16, 38, 0.92)");
      faceGrad.addColorStop(1, "rgba(20, 15, 10, 0.96)");
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerBezelR, 0, Math.PI * 2);
      ctx.fill();
      const bezelGrad = ctx.createLinearGradient(cx - outerBezelR, cy - outerBezelR, cx + outerBezelR, cy + outerBezelR);
      bezelGrad.addColorStop(0, "#f3d485");
      bezelGrad.addColorStop(0.35, "#b88631");
      bezelGrad.addColorStop(0.65, "#7e5619");
      bezelGrad.addColorStop(1, "#e8c166");
      ctx.strokeStyle = bezelGrad;
      ctx.lineWidth = Math.max(4, (outerBezelR - R) * 0.24);
      ctx.beginPath();
      ctx.arc(cx, cy, outerBezelR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(236, 195, 105, 0.78)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      if (st.errorFlash > 0.01) {
        ctx.strokeStyle = `rgba(242, 116, 107, ${st.errorFlash * 0.85})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
      }
      const tickInner = R + 2;
      const tickMinor = R + (outerBezelR - R) * 0.34;
      const tickMid = R + (outerBezelR - R) * 0.52;
      const tickMajor = R + (outerBezelR - R) * 0.68;
      for (let d = 0; d < 360; d += 5) {
        const rad = degToRad(d);
        const isMajor = d % 30 === 0;
        const isMid = d % 15 === 0;
        const rOut = isMajor ? tickMajor : isMid ? tickMid : tickMinor;
        ctx.strokeStyle = isMajor ? "rgba(248, 220, 145, 0.92)" : "rgba(207, 160, 72, 0.48)";
        ctx.lineWidth = isMajor ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * tickInner, cy + Math.sin(rad) * tickInner);
        ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
        ctx.stroke();
      }
      const labelR = R + (outerBezelR - R) * 0.84;
      const fontSize = Math.max(9, Math.min(13, R * 0.068));
      ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(244, 214, 140, 0.86)";
      for (let d = 0; d < 360; d += 30) {
        const p = pointOnCircle(cx, cy, labelR, d);
        ctx.fillText(`${d}\xB0`, p.x, p.y);
      }
      for (let i = 0; i < 7; i++) {
        const frac = 0.32 + i * 0.095;
        const ringR = R * frac;
        const isLocked = st.lockedRings[i];
        const isActive = i === st.levelIndex && st.screen === "playing";
        const angleOffset = st.ringAngles[i] ?? 0;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angleOffset);
        ctx.strokeStyle = isLocked ? "rgba(247, 214, 126, 0.58)" : isActive ? "rgba(123, 227, 245, 0.32)" : "rgba(194, 152, 74, 0.16)";
        ctx.lineWidth = isLocked ? 1.8 : isActive ? 1.4 : 1;
        if (!isLocked) ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const pipX = ringR;
        const pipY = 0;
        ctx.fillStyle = isLocked ? "#ffe494" : isActive ? "#7be3f5" : "rgba(194, 152, 74, 0.38)";
        ctx.beginPath();
        ctx.arc(pipX, pipY, isLocked ? 4.2 : 2.8, 0, Math.PI * 2);
        ctx.fill();
        if (isLocked) {
          ctx.strokeStyle = "rgba(255, 232, 160, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(pipX, pipY, 7.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.strokeStyle = "rgba(207, 160, 72, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - R, cy);
      ctx.lineTo(cx + R, cy);
      ctx.moveTo(cx, cy - R);
      ctx.lineTo(cx, cy + R);
      ctx.stroke();
      ctx.restore();
    }
    drawTheoremGeometry(ctx, layout, st) {
      const { cx, cy, radius: R } = layout;
      const { level, displayValue, isCurrentLocked, time } = st;
      const goldColor = isCurrentLocked ? "#ffe99c" : "#f4d27a";
      const cyanColor = "#7be3f5";
      ctx.save();
      switch (level.kind) {
        case "central_angle": {
          const base = level.params.baseAngleDeg ?? 28;
          const endDeg = base + displayValue;
          const A = pointOnCircle(cx, cy, R, base);
          const B = pointOnCircle(cx, cy, R, endDeg);
          this.drawGlowArc(ctx, cx, cy, R, base, endDeg, isCurrentLocked ? "#ffe99c" : cyanColor, 5);
          ctx.fillStyle = isCurrentLocked ? "rgba(244, 210, 122, 0.18)" : "rgba(123, 227, 245, 0.12)";
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, R * 0.34, degToRad(base), degToRad(endDeg));
          ctx.closePath();
          ctx.fill();
          this.drawBeamLine(ctx, cx, cy, A.x, A.y, "#d8ad56", 2.6);
          this.drawBeamLine(ctx, cx, cy, B.x, B.y, goldColor, 3.2, isCurrentLocked);
          this.drawGlowArc(ctx, cx, cy, R * 0.34, base, endDeg, goldColor, 2.5);
          this.drawPointTag(ctx, cx, cy, "O", -16, 14);
          this.drawPointTag(ctx, A.x, A.y, "A", 14, -10);
          this.drawPointTag(ctx, B.x, B.y, "B", 14, 14);
          const midAng = base + displayValue * 0.5;
          const angleLblPt = pointOnCircle(cx, cy, R * 0.42, midAng + 14);
          this.drawCallout(ctx, angleLblPt.x, angleLblPt.y, `\u2220AOB = ${Math.round(displayValue)}\xB0`, goldColor);
          const arcLblPt = pointOnCircle(cx, cy, R * 0.84, midAng - 10);
          this.drawCallout(
            ctx,
            arcLblPt.x,
            arcLblPt.y,
            isCurrentLocked ? `arc AB = ${level.targetVal}\xB0` : `Target arc = ${level.targetVal}\xB0`,
            cyanColor
          );
          break;
        }
        case "inscribed_angle": {
          const cDeg = level.params.vertexAngleDeg ?? 242;
          const aDeg = level.params.baseAngleDeg ?? 18;
          const bDeg = aDeg + displayValue * 2;
          const C = pointOnCircle(cx, cy, R, cDeg);
          const A = pointOnCircle(cx, cy, R, aDeg);
          const B = pointOnCircle(cx, cy, R, bDeg);
          this.drawGlowArc(ctx, cx, cy, R, aDeg, bDeg, isCurrentLocked ? "#ffe99c" : cyanColor, 5);
          this.drawBeamLine(ctx, C.x, C.y, A.x, A.y, "#d8ad56", 2.6);
          this.drawBeamLine(ctx, C.x, C.y, B.x, B.y, goldColor, 3.2, isCurrentLocked);
          const angCA = Math.atan2(A.y - C.y, A.x - C.x);
          const angCB = Math.atan2(B.y - C.y, B.x - C.x);
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(C.x, C.y, R * 0.28, angCA, angCB);
          ctx.stroke();
          this.drawPointTag(ctx, C.x, C.y, "C", -16, 4);
          this.drawPointTag(ctx, A.x, A.y, "A", 12, -12);
          this.drawPointTag(ctx, B.x, B.y, "B", 14, 12);
          const midC = (angCA + angCB) * 0.5;
          this.drawCallout(
            ctx,
            C.x + Math.cos(midC) * R * 0.44,
            C.y + Math.sin(midC) * R * 0.44,
            `\u2220ACB = ${Math.round(displayValue)}\xB0`,
            goldColor
          );
          const midArcPt = pointOnCircle(cx, cy, R * 0.82, aDeg + displayValue);
          this.drawCallout(
            ctx,
            midArcPt.x,
            midArcPt.y,
            isCurrentLocked ? `arc AB = ${level.params.arcSpanDeg}\xB0` : `Target arc = ${level.params.arcSpanDeg}\xB0`,
            cyanColor
          );
          break;
        }
        case "semicircle_angle": {
          const aDeg = level.params.baseAngleDeg ?? 270;
          const cDeg = level.params.vertexAngleDeg ?? 332;
          const A = pointOnCircle(cx, cy, R, aDeg);
          const B = pointOnCircle(cx, cy, R, aDeg + 180);
          const C = pointOnCircle(cx, cy, R, cDeg);
          const handle = computeHandlePosition(level, displayValue, layout);
          this.drawGlowArc(ctx, cx, cy, R, 90, 270, cyanColor, 4.5);
          this.drawBeamLine(ctx, A.x, A.y, B.x, B.y, cyanColor, 2.8);
          this.drawBeamLine(ctx, C.x, C.y, A.x, A.y, "#d8ad56", 2.6);
          this.drawBeamLine(ctx, C.x, C.y, handle.x, handle.y, goldColor, 3.2, isCurrentLocked);
          const angCA = Math.atan2(A.y - C.y, A.x - C.x);
          const angBeam = Math.atan2(handle.y - C.y, handle.x - C.x);
          if (Math.abs(displayValue - 90) <= 1) {
            this.drawRightAngleSquare(ctx, C.x, C.y, angCA, angBeam, 16, "#ffe99c");
          } else {
            ctx.strokeStyle = goldColor;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(C.x, C.y, R * 0.24, angBeam, angCA);
            ctx.stroke();
          }
          this.drawPointTag(ctx, cx, cy, "O", 0, 16);
          this.drawPointTag(ctx, A.x, A.y, "A", -16, 4);
          this.drawPointTag(ctx, B.x, B.y, "B", 16, 4);
          this.drawPointTag(ctx, C.x, C.y, "C", -6, -16);
          this.drawCallout(ctx, cx, cy + R * 0.62, "Semicircle = 180\xB0", cyanColor);
          const midAng = (angCA + angBeam) * 0.5;
          this.drawCallout(
            ctx,
            C.x + Math.cos(midAng) * R * 0.42,
            C.y + Math.sin(midAng) * R * 0.42,
            `\u2220ACB = ${Math.round(displayValue)}\xB0`,
            goldColor
          );
          break;
        }
        case "tangent_radius": {
          const tDeg = level.params.baseAngleDeg ?? 52;
          const T = pointOnCircle(cx, cy, R, tDeg);
          const handle = computeHandlePosition(level, displayValue, layout);
          const oppX = T.x - (handle.x - T.x) * 0.72;
          const oppY = T.y - (handle.y - T.y) * 0.72;
          this.drawBeamLine(ctx, cx, cy, T.x, T.y, cyanColor, 3);
          this.drawBeamLine(ctx, oppX, oppY, handle.x, handle.y, goldColor, 3.4, isCurrentLocked);
          const angTO = Math.atan2(cy - T.y, cx - T.x);
          const angTP = Math.atan2(handle.y - T.y, handle.x - T.x);
          if (Math.abs(displayValue - 90) <= 1) {
            this.drawRightAngleSquare(ctx, T.x, T.y, angTO, angTP, 16, "#ffe99c");
          } else {
            ctx.strokeStyle = goldColor;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(T.x, T.y, R * 0.24, angTP, angTO);
            ctx.stroke();
          }
          this.drawPointTag(ctx, cx, cy, "O", -14, 14);
          this.drawPointTag(ctx, T.x, T.y, "T", 16, 4);
          this.drawPointTag(ctx, handle.x, handle.y, "P", 0, -18);
          const midAng = (angTO + angTP) * 0.5;
          this.drawCallout(
            ctx,
            T.x + Math.cos(midAng) * R * 0.42,
            T.y + Math.sin(midAng) * R * 0.42,
            `\u2220OTP = ${Math.round(displayValue)}\xB0`,
            goldColor
          );
          break;
        }
        case "intersecting_chords": {
          const g = getIntersectingChordGeom(cx, cy, R);
          const dEnd = computeHandlePosition(level, displayValue, layout);
          const trackStart = { x: g.px - g.c2DirX * 2 * g.s, y: g.py - g.c2DirY * 2 * g.s };
          const trackEnd = { x: g.px - g.c2DirX * 10 * g.s, y: g.py - g.c2DirY * 10 * g.s };
          ctx.save();
          ctx.strokeStyle = "rgba(207, 160, 72, 0.35)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(trackStart.x, trackStart.y);
          ctx.lineTo(trackEnd.x, trackEnd.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
          this.drawBeamLine(ctx, g.aEnd.x, g.aEnd.y, g.px, g.py, cyanColor, 3);
          this.drawBeamLine(ctx, g.px, g.py, g.bEnd.x, g.bEnd.y, "#59b9e6", 3);
          this.drawBeamLine(ctx, g.px, g.py, g.cEnd.x, g.cEnd.y, "#d8ad56", 3);
          this.drawBeamLine(ctx, g.px, g.py, dEnd.x, dEnd.y, goldColor, 3.8, isCurrentLocked);
          ctx.fillStyle = "#fff0be";
          ctx.beginPath();
          ctx.arc(g.px, g.py, 5.5, 0, Math.PI * 2);
          ctx.fill();
          this.drawCallout(ctx, (g.aEnd.x + g.px) * 0.5 - 12, (g.aEnd.y + g.py) * 0.5 - 14, "a = 4", cyanColor);
          this.drawCallout(ctx, (g.bEnd.x + g.px) * 0.5 + 14, (g.bEnd.y + g.py) * 0.5 - 12, "b = 9", cyanColor);
          this.drawCallout(ctx, (g.cEnd.x + g.px) * 0.5 + 16, (g.cEnd.y + g.py) * 0.5 + 10, "c = 6", "#f4d27a");
          this.drawCallout(
            ctx,
            (dEnd.x + g.px) * 0.5 - 16,
            (dEnd.y + g.py) * 0.5 - 14,
            `d = ${Math.round(displayValue)}`,
            goldColor
          );
          break;
        }
        case "secant_secant": {
          const g = getSecantGeom(cx, cy, R);
          const halfRad = displayValue * 0.5 * Math.PI / 180;
          const armLen = g.opDist + g.innerR * 0.85;
          ctx.strokeStyle = "rgba(244, 210, 122, 0.85)";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, g.innerR, 0, Math.PI * 2);
          ctx.stroke();
          this.drawGlowArc(ctx, cx, cy, g.innerR, 250, 290, cyanColor, 5.5);
          this.drawGlowArc(ctx, cx, cy, g.innerR, 32, 148, "#f0a64b", 5.5);
          const topEnd = {
            x: g.px + Math.cos(-halfRad) * armLen,
            y: g.py + Math.sin(-halfRad) * armLen
          };
          const botEnd = {
            x: g.px + Math.cos(halfRad) * armLen,
            y: g.py + Math.sin(halfRad) * armLen
          };
          this.drawBeamLine(ctx, g.px, g.py, topEnd.x, topEnd.y, goldColor, 3, isCurrentLocked);
          this.drawBeamLine(ctx, g.px, g.py, botEnd.x, botEnd.y, goldColor, 3, isCurrentLocked);
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(g.px, g.py, g.innerR * 0.42, -halfRad, halfRad);
          ctx.stroke();
          ctx.fillStyle = "#fff0be";
          ctx.beginPath();
          ctx.arc(g.px, g.py, 5.5, 0, Math.PI * 2);
          ctx.fill();
          this.drawPointTag(ctx, g.px, g.py, "P", -16, 0);
          this.drawCallout(ctx, cx - g.innerR * 0.62, cy, "40\xB0", cyanColor);
          this.drawCallout(ctx, cx + g.innerR * 0.66, cy, "116\xB0", "#f0a64b");
          this.drawCallout(ctx, g.px + g.innerR * 0.56, g.py - g.innerR * 0.46, `\u2220P = ${Math.round(displayValue)}\xB0`, goldColor);
          break;
        }
        case "tangent_chord_finale": {
          const aDeg = level.params.baseAngleDeg ?? 325;
          const arcSpan = level.params.arcSpanDeg ?? 148;
          const bDeg = aDeg + arcSpan;
          const A = pointOnCircle(cx, cy, R, aDeg);
          const B = pointOnCircle(cx, cy, R, bDeg);
          const handle = computeHandlePosition(level, displayValue, layout);
          const oppX = A.x - (handle.x - A.x) * 0.55;
          const oppY = A.y - (handle.y - A.y) * 0.55;
          this.drawGlowArc(ctx, cx, cy, R, aDeg, bDeg, isCurrentLocked ? "#ffe99c" : cyanColor, 5);
          ctx.save();
          ctx.setLineDash([5, 5]);
          this.drawBeamLine(ctx, cx, cy, A.x, A.y, "rgba(123, 227, 245, 0.72)", 2);
          this.drawBeamLine(ctx, cx, cy, B.x, B.y, "rgba(123, 227, 245, 0.72)", 2);
          ctx.restore();
          this.drawGlowArc(ctx, cx, cy, R * 0.28, aDeg, bDeg, cyanColor, 2.2);
          this.drawBeamLine(ctx, A.x, A.y, B.x, B.y, "#d8ad56", 2.8);
          this.drawBeamLine(ctx, oppX, oppY, handle.x, handle.y, goldColor, 3.4, isCurrentLocked);
          const angAB = Math.atan2(B.y - A.y, B.x - A.x);
          const angAT = Math.atan2(handle.y - A.y, handle.x - A.x);
          ctx.strokeStyle = goldColor;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(A.x, A.y, R * 0.25, angAT, angAB);
          ctx.stroke();
          this.drawPointTag(ctx, cx, cy, "O", -16, 12);
          this.drawPointTag(ctx, A.x, A.y, "A", -16, -12);
          this.drawPointTag(ctx, B.x, B.y, "B", 16, 10);
          this.drawPointTag(ctx, handle.x, handle.y, "T", 12, -12);
          const midCenter = pointOnCircle(cx, cy, R * 0.44, aDeg + arcSpan * 0.5);
          this.drawCallout(ctx, midCenter.x, midCenter.y, `\u2220AOB = ${arcSpan}\xB0`, cyanColor);
          const midTan = (angAB + angAT) * 0.5;
          this.drawCallout(
            ctx,
            A.x + Math.cos(midTan) * R * 0.44,
            A.y + Math.sin(midTan) * R * 0.44,
            `\u2220TAB = ${Math.round(displayValue)}\xB0`,
            goldColor
          );
          break;
        }
      }
      if (!isCurrentLocked) {
        const handle = computeHandlePosition(level, displayValue, layout);
        const pulse = 1 + 0.14 * Math.sin(time * 4.2);
        ctx.strokeStyle = st.isDragging ? "rgba(255, 240, 180, 0.95)" : "rgba(244, 210, 122, 0.65)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(handle.x, handle.y, (st.isDragging ? 18 : 15) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        const knobGrad = ctx.createRadialGradient(handle.x - 3, handle.y - 3, 1, handle.x, handle.y, 10);
        knobGrad.addColorStop(0, "#fff7d6");
        knobGrad.addColorStop(0.55, "#e8bc5c");
        knobGrad.addColorStop(1, "#8a5d1c");
        ctx.fillStyle = knobGrad;
        ctx.beginPath();
        ctx.arc(handle.x, handle.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff4cc";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawGlowArc(ctx, cx, cy, r, startDeg, endDeg, color, width) {
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, r, degToRad(startDeg), degToRad(endDeg));
      ctx.stroke();
      ctx.restore();
    }
    drawBeamLine(ctx, x1, y1, x2, y2, color, width, glow = false) {
      ctx.save();
      if (glow) {
        ctx.shadowColor = "#ffe699";
        ctx.shadowBlur = 18;
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }
    drawRightAngleSquare(ctx, vx, vy, ang1, ang2, size, color) {
      const p1x = vx + Math.cos(ang1) * size;
      const p1y = vy + Math.sin(ang1) * size;
      const p2x = vx + Math.cos(ang2) * size;
      const p2y = vy + Math.sin(ang2) * size;
      const cornerX = p1x + (p2x - vx);
      const cornerY = p1y + (p2y - vy);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(cornerX, cornerY);
      ctx.lineTo(p2x, p2y);
      ctx.stroke();
      ctx.restore();
    }
    drawPointTag(ctx, x, y, label, ox, oy) {
      ctx.save();
      ctx.fillStyle = "#fff0be";
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "700 14px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#070d1e";
      ctx.fillText(label, x + ox + 1, y + oy + 1);
      ctx.fillStyle = "#f8e6ba";
      ctx.fillText(label, x + ox, y + oy);
      ctx.restore();
    }
    drawCallout(ctx, x, y, text, color) {
      ctx.save();
      ctx.font = "700 13px Spectral, Georgia, serif";
      const w = ctx.measureText(text).width + 16;
      const h = 24;
      ctx.fillStyle = "rgba(7, 13, 30, 0.86)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    }
    drawGoldenFlare(ctx, cx, cy, outerR, intensity, time) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const rays = 8;
      for (let i = 0; i < rays; i++) {
        const ang = i * Math.PI / (rays * 0.5) + time * 0.4;
        const len = outerR * (1.15 + intensity * 0.35);
        const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        grad.addColorStop(0, `rgba(255, 236, 168, ${intensity * 0.55})`);
        grad.addColorStop(1, "rgba(255, 210, 90, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4 + intensity * 6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawParticles(ctx, particles) {
      if (particles.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // src/game.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    unlockedRingIndex: 0
  };
  var CelestialDialGame = class {
    canvas;
    ctx;
    renderer = new AstrolabeRenderer();
    audio = new ObservatoryAudio();
    hooks;
    layout = computeLayout(1280, 720, "title");
    screen = "title";
    paused = false;
    levelIndex = 0;
    lockedRings = LEVELS.map(() => false);
    ringAngles = LEVELS.map((_, i) => i * 0.9);
    ringTargetAngles = LEVELS.map((_, i) => i * 0.9);
    currentValue = LEVELS[0].startVal;
    displayValue = LEVELS[0].startVal;
    lastTickVal = LEVELS[0].startVal;
    score = 0;
    bestScore = 0;
    attemptsThisRing = 0;
    hintUsedThisRing = false;
    hintOpen = false;
    feedbackText = "";
    feedbackType = "neutral";
    time = 0;
    flareIntensity = 0;
    errorFlash = 0;
    particles = [];
    isDragging = false;
    activePointerId = null;
    lastGamepadStepTime = 0;
    prevGamepadConfirm = false;
    unsubscribeAutoSave = null;
    constructor(canvas, hooks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
      this.hooks = hooks;
    }
    async init() {
      this.handleResize();
      await this.audio.init();
      this.loadAssets();
      await this.hydrateSave();
      this.registerPlatformAutoSave();
      this.bindEvents();
      this.syncUi();
    }
    loadAssets() {
      const bg = new Image();
      bg.src = "assets/backgrounds/celestial_sky.png";
      const sun = new Image();
      sun.src = "assets/sprites/sun_medallion.png";
      this.renderer.setAssets(bg, sun);
    }
    async hydrateSave() {
      try {
        const raw = await loadState("celestial_dial_save", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.bestScore = Number.isFinite(raw.bestScore) ? Math.max(0, Number(raw.bestScore)) : 0;
        }
      } catch {
        this.bestScore = 0;
      }
    }
    registerPlatformAutoSave() {
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          celestial_dial_save: {
            schemaVersion: 1,
            bestScore: Math.max(this.bestScore, this.score),
            unlockedRingIndex: this.levelIndex
          }
        }),
        { intervalMs: 12e3 }
      );
    }
    persistBestScore() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      void saveState("celestial_dial_save", {
        schemaVersion: 1,
        bestScore: this.bestScore,
        unlockedRingIndex: this.levelIndex
      });
    }
    handleResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, window.innerWidth);
      const h = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.layout = computeLayout(w, h, this.screen);
    }
    bindEvents() {
      window.addEventListener("resize", () => this.handleResize());
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing" || this.lockedRings[this.levelIndex]) return;
        this.audio.unlockAndStartBgm();
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const distCenter = Math.hypot(px - this.layout.cx, py - this.layout.cy);
        const handle = computeHandlePosition(this.getLevel(), this.displayValue, this.layout);
        const distHandle = Math.hypot(px - handle.x, py - handle.y);
        if (distHandle <= 54 || distCenter <= this.layout.outerBezelR * 1.15) {
          this.isDragging = true;
          this.activePointerId = e.pointerId;
          this.canvas.setPointerCapture(e.pointerId);
          this.canvas.classList.add("dragging");
          this.updateFromPointer(px, py);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.isDragging || e.pointerId !== this.activePointerId) return;
        const rect = this.canvas.getBoundingClientRect();
        this.updateFromPointer(e.clientX - rect.left, e.clientY - rect.top);
      });
      const endDrag = (e) => {
        if (e.pointerId !== this.activePointerId) return;
        this.isDragging = false;
        this.activePointerId = null;
        this.canvas.classList.remove("dragging");
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          this.stepValue(-1);
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          this.stepValue(1);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (this.lockedRings[this.levelIndex]) {
            this.nextRing();
          } else {
            this.submit();
          }
        } else if (e.key === "h" || e.key === "H") {
          this.toggleHint();
        }
      });
    }
    updateFromPointer(px, py) {
      const lvl = this.getLevel();
      const val = valueFromPointer(lvl, px, py, this.layout);
      this.setValue(val, true);
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.screen = "playing";
      this.score = 0;
      this.lockedRings = LEVELS.map(() => false);
      this.selectRing(0, false);
      this.handleResize();
      this.syncUi();
    }
    selectRing(index, playClick = true) {
      if (index < 0 || index >= LEVELS.length) return;
      if (playClick) {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
      }
      this.levelIndex = index;
      const lvl = LEVELS[index];
      this.currentValue = this.lockedRings[index] ? lvl.targetVal : lvl.startVal;
      this.displayValue = this.currentValue;
      this.lastTickVal = this.currentValue;
      this.attemptsThisRing = 0;
      this.hintUsedThisRing = false;
      this.hintOpen = false;
      this.feedbackText = this.lockedRings[index] ? "Ring aligned in golden harmony." : "";
      this.feedbackType = this.lockedRings[index] ? "success" : "neutral";
      this.syncUi();
    }
    setValue(val, fromUser = false) {
      if (this.lockedRings[this.levelIndex]) return;
      const lvl = this.getLevel();
      const clamped = Math.max(lvl.minVal, Math.min(lvl.maxVal, Math.round(val / lvl.step) * lvl.step));
      if (clamped !== this.currentValue) {
        this.currentValue = clamped;
        if (fromUser && Math.abs(clamped - this.lastTickVal) >= (lvl.unit === "\xB0" ? 2 : 1)) {
          this.lastTickVal = clamped;
          const norm = (clamped - lvl.minVal) / Math.max(1, lvl.maxVal - lvl.minVal);
          this.audio.playGearTick(norm);
        }
        if (this.feedbackType === "error") {
          this.feedbackText = "";
          this.feedbackType = "neutral";
        }
        this.syncUi();
      }
    }
    stepValue(dir) {
      if (this.screen !== "playing" || this.lockedRings[this.levelIndex]) return;
      this.audio.unlockAndStartBgm();
      const lvl = this.getLevel();
      this.setValue(this.currentValue + dir * lvl.step, true);
    }
    toggleHint() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.hintOpen = !this.hintOpen;
      if (this.hintOpen) this.hintUsedThisRing = true;
      this.syncUi();
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    submit() {
      if (this.screen !== "playing") return false;
      this.audio.unlockAndStartBgm();
      const lvl = this.getLevel();
      if (this.lockedRings[this.levelIndex]) {
        this.nextRing();
        return true;
      }
      const diff = Math.abs(this.currentValue - lvl.targetVal);
      if (diff <= lvl.tolerance) {
        this.currentValue = lvl.targetVal;
        this.displayValue = lvl.targetVal;
        this.lockedRings[this.levelIndex] = true;
        this.ringTargetAngles[this.levelIndex] = -Math.PI * 0.5;
        const basePts = this.attemptsThisRing === 0 ? 250 : this.attemptsThisRing === 1 ? 180 : 120;
        const hintPenalty = this.hintUsedThisRing ? 30 : 0;
        const earned = Math.max(80, basePts - hintPenalty);
        this.score += earned;
        this.persistBestScore();
        this.flareIntensity = 1;
        this.spawnGoldenBurst();
        if (navigator.vibrate) navigator.vibrate(18);
        const allLocked = this.lockedRings.every(Boolean);
        if (allLocked) {
          this.audio.playVictory();
          this.feedbackText = `Grand Alignment! +${earned} pts \u2014 All 7 rings locked!`;
        } else {
          this.audio.playRingLock();
          this.feedbackText = `${lvl.ringRoman} (${lvl.planetName}) locked! +${earned} pts`;
        }
        this.feedbackType = "success";
        this.syncUi();
        return true;
      } else {
        this.attemptsThisRing += 1;
        this.audio.playSnapBack();
        this.errorFlash = 1;
        if (navigator.vibrate) navigator.vibrate([12, 35, 12]);
        this.currentValue = lvl.startVal;
        this.lastTickVal = lvl.startVal;
        this.feedbackText = diff <= 10 ? "Close calibration\u2014ring snapped back. Re-check the theorem." : "Alignment mismatch\u2014ring snapped back. Use Hint for the rule.";
        this.feedbackType = "error";
        this.syncUi();
        return false;
      }
    }
    nextRing() {
      if (this.screen !== "playing") return;
      this.audio.playUiClick();
      const allLocked = this.lockedRings.every(Boolean);
      if (allLocked) {
        this.screen = "gameover";
        this.persistBestScore();
        this.syncUi();
        return;
      }
      for (let offset = 1; offset <= LEVELS.length; offset++) {
        const idx = (this.levelIndex + offset) % LEVELS.length;
        if (!this.lockedRings[idx]) {
          this.selectRing(idx, false);
          return;
        }
      }
    }
    spawnGoldenBurst() {
      const { cx, cy, radius: R } = this.layout;
      for (let i = 0; i < 42; i++) {
        const ang = i / 42 * Math.PI * 2 + Math.random() * 0.2;
        const spd = 45 + Math.random() * 145;
        const startR = R * (0.35 + Math.random() * 0.65);
        this.particles.push({
          x: cx + Math.cos(ang) * startR,
          y: cy + Math.sin(ang) * startR,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.9 + Math.random() * 0.7,
          maxLife: 1.6,
          size: 2.2 + Math.random() * 3.2,
          color: i % 3 === 0 ? "#fff5cf" : "#f4c85b"
        });
      }
    }
    pollGamepad() {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const axisX = pad.axes[0] ?? 0;
      const dLeft = pad.buttons[14]?.pressed;
      const dRight = pad.buttons[15]?.pressed;
      const confirm = Boolean(pad.buttons[0]?.pressed);
      if (this.time - this.lastGamepadStepTime > 0.08) {
        if (axisX < -0.45 || dLeft) {
          this.stepValue(-1);
          this.lastGamepadStepTime = this.time;
        } else if (axisX > 0.45 || dRight) {
          this.stepValue(1);
          this.lastGamepadStepTime = this.time;
        }
      }
      if (confirm && !this.prevGamepadConfirm) {
        if (this.lockedRings[this.levelIndex]) {
          this.nextRing();
        } else {
          this.submit();
        }
      }
      this.prevGamepadConfirm = confirm;
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.time += clampedDt;
      this.pollGamepad();
      const lerpSpeed = this.isDragging ? 24 : 11;
      this.displayValue += (this.currentValue - this.displayValue) * Math.min(1, clampedDt * lerpSpeed);
      for (let i = 0; i < this.ringAngles.length; i++) {
        if (this.lockedRings[i]) {
          const diff = this.ringTargetAngles[i] - this.ringAngles[i];
          this.ringAngles[i] += diff * Math.min(1, clampedDt * 5.5);
        } else {
          const dir = i % 2 === 0 ? 1 : -1;
          this.ringAngles[i] += dir * (0.08 + i * 0.015) * clampedDt;
        }
      }
      if (this.flareIntensity > 0) {
        this.flareIntensity = Math.max(0, this.flareIntensity - clampedDt * 0.85);
      }
      if (this.errorFlash > 0) {
        this.errorFlash = Math.max(0, this.errorFlash - clampedDt * 2.2);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= Math.pow(0.25, clampedDt);
        p.vy *= Math.pow(0.25, clampedDt);
        p.life -= clampedDt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }
    render() {
      this.renderer.render(this.ctx, this.layout, {
        screen: this.screen,
        level: this.getLevel(),
        levelIndex: this.levelIndex,
        lockedRings: this.lockedRings,
        displayValue: this.displayValue,
        time: this.time,
        flareIntensity: this.flareIntensity,
        errorFlash: this.errorFlash,
        isDragging: this.isDragging,
        isCurrentLocked: this.lockedRings[this.levelIndex],
        particles: this.particles,
        ringAngles: this.ringAngles
      });
    }
    getLevel() {
      return LEVELS[this.levelIndex];
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        levelIndex: this.levelIndex,
        ringCount: LEVELS.length,
        lockedCount: this.lockedRings.filter(Boolean).length,
        currentValue: this.currentValue,
        targetValue: this.getLevel().targetVal,
        isRingLocked: this.lockedRings[this.levelIndex],
        player: {
          dialValue: this.currentValue,
          ringIndex: this.levelIndex
        }
      };
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    dispose() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
    syncUi() {
      this.hooks.onStateSync(this.getStateSnapshot(), this.getLevel(), {
        lockedRings: this.lockedRings,
        hintOpen: this.hintOpen,
        feedbackText: this.feedbackText,
        feedbackType: this.feedbackType,
        bestScore: Math.max(this.bestScore, this.score)
      });
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvas = document.getElementById("game-canvas");
    const hudTop = document.getElementById("hud-top");
    const hudWorkspace = document.getElementById("hud-workspace");
    const titleOverlay = document.getElementById("title-overlay");
    const victoryOverlay = document.getElementById("victory-overlay");
    const hudRingNum = document.getElementById("hud-ring-num");
    const hudScore = document.getElementById("hud-score");
    const ringProgress = document.getElementById("ring-progress");
    const panelRingName = document.getElementById("panel-ring-name");
    const panelTitle = document.getElementById("panel-title");
    const panelPrompt = document.getElementById("panel-prompt");
    const readoutLabel = document.getElementById("readout-label");
    const readoutValue = document.getElementById("readout-value");
    const hintBox = document.getElementById("hint-box");
    const feedbackLine = document.getElementById("feedback-line");
    const controlTip = document.getElementById("control-tip");
    const btnStart = document.getElementById("btn-start");
    const btnReplay = document.getElementById("btn-replay");
    const btnMute = document.getElementById("btn-mute");
    const btnHint = document.getElementById("btn-hint");
    const btnAlign = document.getElementById("btn-align");
    const btnDec = document.getElementById("btn-dec");
    const btnInc = document.getElementById("btn-inc");
    const vicScore = document.getElementById("vic-score");
    const vicBest = document.getElementById("vic-best");
    const vicRings = document.getElementById("vic-rings");
    const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
    controlTip.textContent = isTouch ? "Drag the glowing brass handle on the dial, or tap \u2212 / + to fine-tune." : "Drag the glowing brass handle on the dial, or use \u2212 / +, Arrows, and Enter.";
    const pipButtons = [];
    LEVELS.forEach((lvl, idx) => {
      const pip = document.createElement("button");
      pip.type = "button";
      pip.className = "ring-pip";
      pip.textContent = `${idx + 1}`;
      pip.title = `${lvl.ringRoman}: ${lvl.planetName}`;
      pip.setAttribute("aria-label", `${lvl.ringRoman} ${lvl.planetName}`);
      ringProgress.appendChild(pip);
      pipButtons.push(pip);
    });
    const game = new CelestialDialGame(canvas, {
      onStateSync: (snap, level, ui) => {
        const isPlaying = snap.screen === "playing";
        hudTop.classList.toggle("visible", isPlaying);
        hudWorkspace.classList.toggle("visible", isPlaying);
        titleOverlay.classList.toggle("hidden", snap.screen !== "title");
        victoryOverlay.classList.toggle("hidden", snap.screen !== "gameover");
        hudRingNum.textContent = `${snap.levelIndex + 1} / ${snap.ringCount}`;
        hudScore.textContent = `${snap.score}`;
        pipButtons.forEach((pip, idx) => {
          pip.classList.toggle("active", idx === snap.levelIndex);
          pip.classList.toggle("locked", ui.lockedRings[idx]);
        });
        panelRingName.textContent = `${level.ringRoman} \xB7 ${level.planetName}`;
        panelTitle.textContent = level.title;
        panelPrompt.innerHTML = level.promptHtml;
        readoutLabel.textContent = level.readoutLabel;
        readoutValue.textContent = `${snap.currentValue}${level.unit}`;
        hintBox.textContent = level.hintText;
        hintBox.classList.toggle("open", ui.hintOpen);
        btnHint.textContent = ui.hintOpen ? "Hide Hint" : "Hint";
        feedbackLine.textContent = ui.feedbackText;
        feedbackLine.className = ui.feedbackType === "neutral" ? "" : ui.feedbackType;
        const allLocked = ui.lockedRings.every(Boolean);
        if (snap.isRingLocked) {
          btnAlign.textContent = allLocked ? "Complete Alignment" : "Next Ring \u2192";
        } else {
          btnAlign.textContent = "Align Ring";
        }
        btnDec.disabled = snap.isRingLocked;
        btnInc.disabled = snap.isRingLocked;
        vicScore.textContent = `${snap.score}`;
        vicBest.textContent = `${ui.bestScore}`;
        vicRings.textContent = `${snap.lockedCount} / ${snap.ringCount}`;
        btnMute.textContent = game.isMuted() ? "Muted" : "Sound On";
      }
    });
    await game.init();
    btnStart.addEventListener("click", () => game.startGame());
    btnReplay.addEventListener("click", () => game.startGame());
    btnMute.addEventListener("click", () => {
      const muted = game.toggleMute();
      btnMute.textContent = muted ? "Muted" : "Sound On";
    });
    btnHint.addEventListener("click", () => game.toggleHint());
    btnAlign.addEventListener("click", () => {
      if (game.getStateSnapshot().isRingLocked) {
        game.nextRing();
      } else {
        game.submit();
      }
    });
    btnDec.addEventListener("click", () => game.stepValue(-1));
    btnInc.addEventListener("click", () => game.stepValue(1));
    pipButtons.forEach((pip, idx) => {
      pip.addEventListener("click", () => {
        if (game.getStateSnapshot().screen === "playing") {
          game.selectRing(idx);
        }
      });
    });
    window.game = {
      get state() {
        return game.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          game.step(dt);
        }
        game.render();
      },
      pause() {
        game.pause();
      },
      resume() {
        game.resume();
      },
      setValue(val) {
        game.setValue(val, false);
      },
      submit() {
        return game.submit();
      },
      nextRing() {
        game.nextRing();
      }
    };
    let lastTime = performance.now();
    function frame(now) {
      const dt = (now - lastTime) / 1e3;
      lastTime = now;
      game.step(dt);
      game.render();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2xldmVscy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvZ2FtZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0IHR5cGUgeyBMZXZlbERlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgcmluZ1JvbWFuOiAnUmluZyBJJyxcbiAgICBwbGFuZXROYW1lOiAnTHVuYScsXG4gICAgdGl0bGU6ICdDZW50cmFsIEFuZ2xlIFRoZW9yZW0nLFxuICAgIGtpbmQ6ICdjZW50cmFsX2FuZ2xlJyxcbiAgICBwcm9tcHRIdG1sOlxuICAgICAgJ1JvdGF0ZSByYWRpYWwgYXJtIDxzdHJvbmc+T0I8L3N0cm9uZz4gYXJvdW5kIHRoZSBkaWFsIHNvIGNlbnRyYWwgYW5nbGUgPHN0cm9uZz5cdTIyMjBBT0I8L3N0cm9uZz4gaW50ZXJjZXB0cyBhbiBhcmMgb2YgPHN0cm9uZz4xMTJcdTAwQjA8L3N0cm9uZz4uJyxcbiAgICBoaW50VGV4dDpcbiAgICAgICdSdWxlOiBBIGNlbnRyYWwgYW5nbGUgZXF1YWxzIHRoZSBtZWFzdXJlIG9mIGl0cyBpbnRlcmNlcHRlZCBhcmMgKFx1MjIyMEFPQiA9IGFyYyBBQikuJyxcbiAgICByZWFkb3V0TGFiZWw6ICdDZW50cmFsIEFuZ2xlIFx1MjIyMEFPQicsXG4gICAgdW5pdDogJ1x1MDBCMCcsXG4gICAgbWluVmFsOiAyMCxcbiAgICBtYXhWYWw6IDE3MCxcbiAgICBzdGVwOiAxLFxuICAgIHN0YXJ0VmFsOiA0OCxcbiAgICB0YXJnZXRWYWw6IDExMixcbiAgICB0b2xlcmFuY2U6IDEsXG4gICAgcGFyYW1zOiB7XG4gICAgICBiYXNlQW5nbGVEZWc6IDI4LFxuICAgICAgYXJjU3BhbkRlZzogMTEyLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICByaW5nUm9tYW46ICdSaW5nIElJJyxcbiAgICBwbGFuZXROYW1lOiAnTWVyY3VyeScsXG4gICAgdGl0bGU6ICdJbnNjcmliZWQgQW5nbGUgVGhlb3JlbScsXG4gICAga2luZDogJ2luc2NyaWJlZF9hbmdsZScsXG4gICAgcHJvbXB0SHRtbDpcbiAgICAgICdQb2ludCA8c3Ryb25nPkM8L3N0cm9uZz4gbGllcyBvbiB0aGUgcmltLiBSb3RhdGUgY2hvcmQgPHN0cm9uZz5DQjwvc3Ryb25nPiBzbyBpbnNjcmliZWQgYW5nbGUgPHN0cm9uZz5cdTIyMjBBQ0I8L3N0cm9uZz4gc3VidGVuZHMgYW4gaW50ZXJjZXB0ZWQgYXJjIDxzdHJvbmc+QUIgPSAxMzZcdTAwQjA8L3N0cm9uZz4uJyxcbiAgICBoaW50VGV4dDpcbiAgICAgICdSdWxlOiBBbiBpbnNjcmliZWQgYW5nbGUgaXMgaGFsZiBpdHMgaW50ZXJjZXB0ZWQgYXJjIChcdTIyMjBBQ0IgPSBcdTAwQkQgXHUwMEQ3IGFyYyBBQiA9IFx1MDBCRCBcdTAwRDcgMTM2XHUwMEIwKS4nLFxuICAgIHJlYWRvdXRMYWJlbDogJ0luc2NyaWJlZCBBbmdsZSBcdTIyMjBBQ0InLFxuICAgIHVuaXQ6ICdcdTAwQjAnLFxuICAgIG1pblZhbDogMjAsXG4gICAgbWF4VmFsOiAxMTAsXG4gICAgc3RlcDogMSxcbiAgICBzdGFydFZhbDogMzYsXG4gICAgdGFyZ2V0VmFsOiA2OCxcbiAgICB0b2xlcmFuY2U6IDEsXG4gICAgcGFyYW1zOiB7XG4gICAgICB2ZXJ0ZXhBbmdsZURlZzogMjQyLFxuICAgICAgYmFzZUFuZ2xlRGVnOiAxOCxcbiAgICAgIGFyY1NwYW5EZWc6IDEzNixcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgcmluZ1JvbWFuOiAnUmluZyBJSUknLFxuICAgIHBsYW5ldE5hbWU6ICdWZW51cycsXG4gICAgdGl0bGU6ICdTZW1pY2lyY2xlIEluc2NyaWJlZCBBbmdsZScsXG4gICAga2luZDogJ3NlbWljaXJjbGVfYW5nbGUnLFxuICAgIHByb21wdEh0bWw6XG4gICAgICAnQ2hvcmQgPHN0cm9uZz5BQjwvc3Ryb25nPiBpcyBhIGZ1bGwgZGlhbWV0ZXIgc3Bhbm5pbmcgPHN0cm9uZz4xODBcdTAwQjA8L3N0cm9uZz4uIFJvdGF0ZSBiZWFtIDxzdHJvbmc+Q0I8L3N0cm9uZz4gZnJvbSB2ZXJ0ZXggPHN0cm9uZz5DPC9zdHJvbmc+IHRvIGZvcm0gdGhlIGV4YWN0IGluc2NyaWJlZCBhbmdsZSA8c3Ryb25nPlx1MjIyMEFDQjwvc3Ryb25nPi4nLFxuICAgIGhpbnRUZXh0OlxuICAgICAgJ1J1bGU6IEFueSBpbnNjcmliZWQgYW5nbGUgc3VidGVuZGluZyBhIGRpYW1ldGVyICgxODBcdTAwQjAgc2VtaWNpcmNsZSkgaXMgYSByaWdodCBhbmdsZSAoOTBcdTAwQjApLicsXG4gICAgcmVhZG91dExhYmVsOiAnSW5zY3JpYmVkIEFuZ2xlIFx1MjIyMEFDQicsXG4gICAgdW5pdDogJ1x1MDBCMCcsXG4gICAgbWluVmFsOiA0MCxcbiAgICBtYXhWYWw6IDE0MCxcbiAgICBzdGVwOiAxLFxuICAgIHN0YXJ0VmFsOiA1NixcbiAgICB0YXJnZXRWYWw6IDkwLFxuICAgIHRvbGVyYW5jZTogMSxcbiAgICBwYXJhbXM6IHtcbiAgICAgIGJhc2VBbmdsZURlZzogMjcwLFxuICAgICAgdmVydGV4QW5nbGVEZWc6IDMzMixcbiAgICAgIGFyY1NwYW5EZWc6IDE4MCxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgcmluZ1JvbWFuOiAnUmluZyBJVicsXG4gICAgcGxhbmV0TmFtZTogJ1NvbCcsXG4gICAgdGl0bGU6ICdUYW5nZW50XHUyMDEzUmFkaXVzIFBlcnBlbmRpY3VsYXJpdHknLFxuICAgIGtpbmQ6ICd0YW5nZW50X3JhZGl1cycsXG4gICAgcHJvbXB0SHRtbDpcbiAgICAgICdSYWRpdXMgPHN0cm9uZz5PVDwvc3Ryb25nPiBtZWV0cyB0aGUgY2VsZXN0aWFsIHJpbSBhdCBwb2ludCA8c3Ryb25nPlQ8L3N0cm9uZz4uIFJvdGF0ZSB0aGUgYnJhc3MgdGFuZ2VudCBwb2ludGVyIHVudGlsIGFuZ2xlIDxzdHJvbmc+XHUyMjIwT1RQPC9zdHJvbmc+IGlzIHRhbmdlbnQgdG8gdGhlIGNpcmNsZS4nLFxuICAgIGhpbnRUZXh0OlxuICAgICAgJ1J1bGU6IEEgdGFuZ2VudCBsaW5lIGFsd2F5cyBtZWV0cyB0aGUgcmFkaXVzIGRyYXduIHRvIHRoZSBwb2ludCBvZiB0YW5nZW5jeSBhdCBleGFjdGx5IDkwXHUwMEIwLicsXG4gICAgcmVhZG91dExhYmVsOiAnVGFuZ2VudCBBbmdsZSBcdTIyMjBPVFAnLFxuICAgIHVuaXQ6ICdcdTAwQjAnLFxuICAgIG1pblZhbDogMzUsXG4gICAgbWF4VmFsOiAxNDUsXG4gICAgc3RlcDogMSxcbiAgICBzdGFydFZhbDogMTI2LFxuICAgIHRhcmdldFZhbDogOTAsXG4gICAgdG9sZXJhbmNlOiAxLFxuICAgIHBhcmFtczoge1xuICAgICAgYmFzZUFuZ2xlRGVnOiA1MixcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgcmluZ1JvbWFuOiAnUmluZyBWJyxcbiAgICBwbGFuZXROYW1lOiAnTWFycycsXG4gICAgdGl0bGU6ICdJbnRlcnNlY3RpbmcgQ2hvcmRzIFRoZW9yZW0nLFxuICAgIGtpbmQ6ICdpbnRlcnNlY3RpbmdfY2hvcmRzJyxcbiAgICBwcm9tcHRIdG1sOlxuICAgICAgJ1R3byBjaG9yZHMgY3Jvc3MgaW5zaWRlIHRoZSBkaWFsOiA8c3Ryb25nPmEgPSA0PC9zdHJvbmc+LCA8c3Ryb25nPmIgPSA5PC9zdHJvbmc+LCBhbmQgPHN0cm9uZz5jID0gNjwvc3Ryb25nPi4gRHJhZyB0aGUgYnJhc3MgdmVybmllciB0byBzZXQgc2VnbWVudCA8c3Ryb25nPmQ8L3N0cm9uZz4uJyxcbiAgICBoaW50VGV4dDpcbiAgICAgICdSdWxlOiBGb3IgaW50ZXJzZWN0aW5nIGNob3JkcywgdGhlIHByb2R1Y3RzIG9mIHRoZWlyIHNlZ21lbnRzIGFyZSBlcXVhbCAoYSBcdTAwRDcgYiA9IGMgXHUwMEQ3IGQgXHUyMTkyIDQgXHUwMEQ3IDkgPSA2IFx1MDBENyBkKS4nLFxuICAgIHJlYWRvdXRMYWJlbDogJ0Nob3JkIFNlZ21lbnQgZCcsXG4gICAgdW5pdDogJycsXG4gICAgbWluVmFsOiAyLFxuICAgIG1heFZhbDogMTAsXG4gICAgc3RlcDogMSxcbiAgICBzdGFydFZhbDogOSxcbiAgICB0YXJnZXRWYWw6IDYsXG4gICAgdG9sZXJhbmNlOiAwLFxuICAgIHBhcmFtczoge1xuICAgICAgc2VnQTogNCxcbiAgICAgIHNlZ0I6IDksXG4gICAgICBzZWdDOiA2LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICByaW5nUm9tYW46ICdSaW5nIFZJJyxcbiAgICBwbGFuZXROYW1lOiAnSnVwaXRlcicsXG4gICAgdGl0bGU6ICdTZWNhbnRcdTIwMTNTZWNhbnQgRXh0ZXJpb3IgQW5nbGUnLFxuICAgIGtpbmQ6ICdzZWNhbnRfc2VjYW50JyxcbiAgICBwcm9tcHRIdG1sOlxuICAgICAgJ1R3byBzZWNhbnRzIGZyb20gZXh0ZXJpb3IgcG9pbnQgPHN0cm9uZz5QPC9zdHJvbmc+IGludGVyY2VwdCBuZWFyIGFyYyA8c3Ryb25nPjQwXHUwMEIwPC9zdHJvbmc+IGFuZCBmYXIgYXJjIDxzdHJvbmc+MTE2XHUwMEIwPC9zdHJvbmc+LiBDYWxpYnJhdGUgZXh0ZXJpb3IgYW5nbGUgPHN0cm9uZz5cdTIyMjBQPC9zdHJvbmc+LicsXG4gICAgaGludFRleHQ6XG4gICAgICAnUnVsZTogRXh0ZXJpb3Igc2VjYW50IGFuZ2xlIGVxdWFscyBoYWxmIHRoZSBkaWZmZXJlbmNlIG9mIHRoZSBpbnRlcmNlcHRlZCBhcmNzOiBcdTIyMjBQID0gXHUwMEJEIFx1MDBENyAoMTE2XHUwMEIwIFx1MjIxMiA0MFx1MDBCMCkuJyxcbiAgICByZWFkb3V0TGFiZWw6ICdFeHRlcmlvciBBbmdsZSBcdTIyMjBQJyxcbiAgICB1bml0OiAnXHUwMEIwJyxcbiAgICBtaW5WYWw6IDE0LFxuICAgIG1heFZhbDogNzIsXG4gICAgc3RlcDogMSxcbiAgICBzdGFydFZhbDogNTgsXG4gICAgdGFyZ2V0VmFsOiAzOCxcbiAgICB0b2xlcmFuY2U6IDEsXG4gICAgcGFyYW1zOiB7XG4gICAgICBuZWFyQXJjRGVnOiA0MCxcbiAgICAgIGZhckFyY0RlZzogMTE2LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICByaW5nUm9tYW46ICdSaW5nIFZJSScsXG4gICAgcGxhbmV0TmFtZTogJ1NhdHVybiBcdTAwQjcgRmluYWxlJyxcbiAgICB0aXRsZTogJ0dyYW5kIEFsaWdubWVudDogQ2VudHJhbCAmIFRhbmdlbnQtQ2hvcmQnLFxuICAgIGtpbmQ6ICd0YW5nZW50X2Nob3JkX2ZpbmFsZScsXG4gICAgcHJvbXB0SHRtbDpcbiAgICAgICdDZW50cmFsIGFuZ2xlIDxzdHJvbmc+XHUyMjIwQU9CID0gMTQ4XHUwMEIwPC9zdHJvbmc+IGRlZmluZXMgYXJjIDxzdHJvbmc+QUI8L3N0cm9uZz4uIFJvdGF0ZSB0aGUgdGFuZ2VudC1jaG9yZCBzaWdodGluZyBhcm0gYXQgPHN0cm9uZz5BPC9zdHJvbmc+IHRvIHRoZSBleGFjdCBhbmdsZSA8c3Ryb25nPlx1MjIyMFRBQjwvc3Ryb25nPi4nLFxuICAgIGhpbnRUZXh0OlxuICAgICAgJ1J1bGU6IEFyYyBBQiA9IFx1MjIyMEFPQiA9IDE0OFx1MDBCMC4gVGhlIHRhbmdlbnQtY2hvcmQgYW5nbGUgZXF1YWxzIGhhbGYgaXRzIGludGVyY2VwdGVkIGFyYzogXHUyMjIwVEFCID0gXHUwMEJEIFx1MDBENyAxNDhcdTAwQjAuJyxcbiAgICByZWFkb3V0TGFiZWw6ICdUYW5nZW50LUNob3JkIFx1MjIyMFRBQicsXG4gICAgdW5pdDogJ1x1MDBCMCcsXG4gICAgbWluVmFsOiAyNSxcbiAgICBtYXhWYWw6IDEyNSxcbiAgICBzdGVwOiAxLFxuICAgIHN0YXJ0VmFsOiA0MixcbiAgICB0YXJnZXRWYWw6IDc0LFxuICAgIHRvbGVyYW5jZTogMSxcbiAgICBwYXJhbXM6IHtcbiAgICAgIGJhc2VBbmdsZURlZzogMzI1LFxuICAgICAgYXJjU3BhbkRlZzogMTQ4LFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5QXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2VsZXN0aWFsX2Nob3JkX2RpYWxfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzMixcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL29ic2VydmF0b3J5X2JnbS5tcDMnLFxuICAgICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL2dlYXJfdGljay53YXYnLFxuICAgICAgICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3NuYXBfYmFjay53YXYnLFxuICAgICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3JpbmdfbG9jay53YXYnLFxuICAgICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3ZpY3RvcnlfZmFuZmFyZS53YXYnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYXVkaW8gZGVjb2RlIGZhaWxzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlHZWFyVGljayhwaXRjaE5vcm0gPSAwLjUpOiB2b2lkIHtcbiAgICBjb25zdCByYXRlID0gMC45ICsgTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcGl0Y2hOb3JtKSkgKiAwLjI0O1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC40MiwgcmF0ZSwgaml0dGVyOiAwLjAzLCBtaW5HYXBNczogMzUgfSk7XG4gIH1cblxuICBwbGF5U25hcEJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc25hcCcsIHsgdm9sdW1lOiAwLjc4LCByYXRlOiAxLjAsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5UmluZ0xvY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnbG9jaycsIHsgdm9sdW1lOiAwLjg1LCByYXRlOiAxLjAsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd2aWN0b3J5JywgeyB2b2x1bWU6IDAuODgsIHJhdGU6IDEuMCwgbWluR2FwTXM6IDIwMCB9KTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTIsIHJhdGU6IDEuMCwgbWluR2FwTXM6IDQwIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBMZXZlbERlZiwgUGFydGljbGUsIEdhbWVTY3JlZW4gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBEaWFsTGF5b3V0IHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBvdXRlckJlemVsUjogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFBvaW50MkQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlZ1RvUmFkKGRlZzogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuICgoZGVnIC0gOTApICogTWF0aC5QSSkgLyAxODA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwb2ludE9uQ2lyY2xlKGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlciwgZGVnOiBudW1iZXIpOiBQb2ludDJEIHtcbiAgY29uc3QgcmFkID0gZGVnVG9SYWQoZGVnKTtcbiAgcmV0dXJuIHsgeDogY3ggKyByICogTWF0aC5jb3MocmFkKSwgeTogY3kgKyByICogTWF0aC5zaW4ocmFkKSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm9ybURlZyhkZWc6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAoKGRlZyAlIDM2MCkgKyAzNjApICUgMzYwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlciwgc2NyZWVuOiBHYW1lU2NyZWVuKTogRGlhbExheW91dCB7XG4gIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICBjb25zdCByID0gTWF0aC5taW4od2lkdGgsIGhlaWdodCkgKiAwLjM0O1xuICAgIHJldHVybiB7IHdpZHRoLCBoZWlnaHQsIGN4OiB3aWR0aCAqIDAuNSwgY3k6IGhlaWdodCAqIDAuNSwgcmFkaXVzOiByLCBvdXRlckJlemVsUjogciAqIDEuMTggfTtcbiAgfVxuXG4gIGNvbnN0IGlzUG9ydHJhaXROYXJyb3cgPSB3aWR0aCA8IGhlaWdodCAmJiB3aWR0aCA8PSA3NjA7XG4gIGlmIChpc1BvcnRyYWl0TmFycm93KSB7XG4gICAgY29uc3QgdG9wU2FmZSA9IDYwO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKGhlaWdodCAqIDAuNDQsIDM0MCk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoZWlnaHQgLSB0b3BTYWZlIC0gcGFuZWxIIC0gMTIpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE2MCwgd2lkdGggLSAyNCk7XG4gICAgY29uc3QgciA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAqIDAuMzg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHdpZHRoLFxuICAgICAgaGVpZ2h0LFxuICAgICAgY3g6IHdpZHRoICogMC41LFxuICAgICAgY3k6IHRvcFNhZmUgKyBhdmFpbEggKiAwLjUsXG4gICAgICByYWRpdXM6IHIsXG4gICAgICBvdXRlckJlemVsUjogciAqIDEuMTgsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IGNvbXBhY3RMYW5kc2NhcGUgPSBoZWlnaHQgPD0gNDYwO1xuICBjb25zdCB0b3BTYWZlID0gY29tcGFjdExhbmRzY2FwZSA/IDQ2IDogNjg7XG4gIGNvbnN0IHBhbmVsVyA9IGNvbXBhY3RMYW5kc2NhcGUgPyBNYXRoLm1pbigzMzAsIHdpZHRoICogMC40MykgOiBNYXRoLm1pbigzNTUsIHdpZHRoICogMC4zNCk7XG4gIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE4MCwgd2lkdGggLSBwYW5lbFcgLSAzNik7XG4gIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgaGVpZ2h0IC0gdG9wU2FmZSAtIDIwKTtcbiAgY29uc3QgciA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAqIDAuMzk7XG5cbiAgcmV0dXJuIHtcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgY3g6IDE4ICsgYXZhaWxXICogMC41LFxuICAgIGN5OiB0b3BTYWZlICsgYXZhaWxIICogMC41LFxuICAgIHJhZGl1czogcixcbiAgICBvdXRlckJlemVsUjogciAqIDEuMTgsXG4gIH07XG59XG5cbi8qKiBTaGFyZWQgZ2VvbWV0cnkgaGVscGVyIGZvciBMZXZlbCA1IChJbnRlcnNlY3RpbmcgQ2hvcmRzKSAqL1xuZnVuY3Rpb24gZ2V0SW50ZXJzZWN0aW5nQ2hvcmRHZW9tKGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIFI6IG51bWJlcikge1xuICAvLyBFeGFjdCBQb3dlciBvZiBhIFBvaW50OiBSID0gNy41cywgcCA9IDQuNXMgLT4gUl4yIC0gcF4yID0gMzZzXjIgPSA0KjkgPSA2KjZcbiAgY29uc3QgcyA9IFIgLyA3LjU7XG4gIGNvbnN0IHBEaXN0ID0gNC41ICogcztcbiAgLy8gUGxhY2UgUCBpbiB1cHBlci1sZWZ0IHNvIENob3JkIDIgcnVucyBnZW50bHkgYWNyb3NzIHRoZSB1cHBlciBoYWxmIHdpdGggcm9vbSBmb3IgZCA9IDIuLjEwXG4gIGNvbnN0IHBBbmdsZSA9ICgtMTA0ICogTWF0aC5QSSkgLyAxODA7XG4gIGNvbnN0IHB4ID0gY3ggKyBwRGlzdCAqIE1hdGguY29zKHBBbmdsZSk7XG4gIGNvbnN0IHB5ID0gY3kgKyBwRGlzdCAqIE1hdGguc2luKHBBbmdsZSk7XG5cbiAgLy8gQ2hvcmQgMiAoYz02LCBkPXZhbHVlKSBpcyBwZXJwZW5kaWN1bGFyIHRvIE9QIHNvIFAgaXMgaXRzIGV4YWN0IG1pZHBvaW50IGF0IGQ9NlxuICBjb25zdCBjMkRpclggPSBNYXRoLnNpbihwQW5nbGUpO1xuICBjb25zdCBjMkRpclkgPSAtTWF0aC5jb3MocEFuZ2xlKTtcbiAgY29uc3QgY0VuZCA9IHsgeDogcHggKyBjMkRpclggKiA2ICogcywgeTogcHkgKyBjMkRpclkgKiA2ICogcyB9O1xuXG4gIC8vIENob3JkIDEgKGE9NCwgYj05LCBoYWxmLWxlbj02LjVzKVxuICBjb25zdCB0aGV0YSA9IE1hdGguYXNpbihNYXRoLnNxcnQoMTQpIC8gNC41KTtcbiAgY29uc3QgcG9BbmdsZSA9IHBBbmdsZSArIE1hdGguUEk7XG4gIGNvbnN0IGMxQW5nbGUgPSBwb0FuZ2xlIC0gdGhldGE7XG4gIGNvbnN0IGMxRGlyWCA9IE1hdGguY29zKGMxQW5nbGUpO1xuICBjb25zdCBjMURpclkgPSBNYXRoLnNpbihjMUFuZ2xlKTtcbiAgY29uc3QgYkVuZCA9IHsgeDogcHggKyBjMURpclggKiA5ICogcywgeTogcHkgKyBjMURpclkgKiA5ICogcyB9O1xuICBjb25zdCBhRW5kID0geyB4OiBweCAtIGMxRGlyWCAqIDQgKiBzLCB5OiBweSAtIGMxRGlyWSAqIDQgKiBzIH07XG5cbiAgcmV0dXJuIHsgcywgcHgsIHB5LCBjMkRpclgsIGMyRGlyWSwgY0VuZCwgYUVuZCwgYkVuZCB9O1xufVxuXG4vKiogU2hhcmVkIGdlb21ldHJ5IGhlbHBlciBmb3IgTGV2ZWwgNiAoU2VjYW50LVNlY2FudCkgKi9cbmZ1bmN0aW9uIGdldFNlY2FudEdlb20oY3g6IG51bWJlciwgY3k6IG51bWJlciwgUjogbnVtYmVyKSB7XG4gIGNvbnN0IGlubmVyUiA9IFIgKiAwLjYyO1xuICBjb25zdCBvcERpc3QgPSBpbm5lclIgKiAxLjkzMjU7XG4gIGNvbnN0IHB4ID0gY3ggLSBvcERpc3Q7XG4gIGNvbnN0IHB5ID0gY3k7XG4gIHJldHVybiB7IGlubmVyUiwgcHgsIHB5LCBvcERpc3QgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVIYW5kbGVQb3NpdGlvbihsZXZlbDogTGV2ZWxEZWYsIHZhbHVlOiBudW1iZXIsIGxheW91dDogRGlhbExheW91dCk6IFBvaW50MkQge1xuICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzOiBSIH0gPSBsYXlvdXQ7XG5cbiAgc3dpdGNoIChsZXZlbC5raW5kKSB7XG4gICAgY2FzZSAnY2VudHJhbF9hbmdsZSc6IHtcbiAgICAgIGNvbnN0IGJhc2UgPSBsZXZlbC5wYXJhbXMuYmFzZUFuZ2xlRGVnID8/IDI4O1xuICAgICAgcmV0dXJuIHBvaW50T25DaXJjbGUoY3gsIGN5LCBSLCBiYXNlICsgdmFsdWUpO1xuICAgIH1cbiAgICBjYXNlICdpbnNjcmliZWRfYW5nbGUnOiB7XG4gICAgICBjb25zdCBhRGVnID0gbGV2ZWwucGFyYW1zLmJhc2VBbmdsZURlZyA/PyAxODtcbiAgICAgIHJldHVybiBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgYURlZyArIDIgKiB2YWx1ZSk7XG4gICAgfVxuICAgIGNhc2UgJ3NlbWljaXJjbGVfYW5nbGUnOiB7XG4gICAgICBjb25zdCBhRGVnID0gbGV2ZWwucGFyYW1zLmJhc2VBbmdsZURlZyA/PyAyNzA7XG4gICAgICBjb25zdCBjRGVnID0gbGV2ZWwucGFyYW1zLnZlcnRleEFuZ2xlRGVnID8/IDMzMjtcbiAgICAgIGNvbnN0IEEgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgYURlZyk7XG4gICAgICBjb25zdCBDID0gcG9pbnRPbkNpcmNsZShjeCwgY3ksIFIsIGNEZWcpO1xuICAgICAgY29uc3QgYW5nQ0EgPSBNYXRoLmF0YW4yKEEueSAtIEMueSwgQS54IC0gQy54KTtcbiAgICAgIGNvbnN0IGJlYW1BbmcgPSBhbmdDQSAtICh2YWx1ZSAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgbGVuID0gUiAqIDEuMzg7XG4gICAgICByZXR1cm4geyB4OiBDLnggKyBNYXRoLmNvcyhiZWFtQW5nKSAqIGxlbiwgeTogQy55ICsgTWF0aC5zaW4oYmVhbUFuZykgKiBsZW4gfTtcbiAgICB9XG4gICAgY2FzZSAndGFuZ2VudF9yYWRpdXMnOiB7XG4gICAgICBjb25zdCB0RGVnID0gbGV2ZWwucGFyYW1zLmJhc2VBbmdsZURlZyA/PyA1MjtcbiAgICAgIGNvbnN0IFQgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgdERlZyk7XG4gICAgICBjb25zdCBhbmdUTyA9IE1hdGguYXRhbjIoY3kgLSBULnksIGN4IC0gVC54KTtcbiAgICAgIGNvbnN0IHRhbkFuZyA9IGFuZ1RPIC0gKHZhbHVlICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBhcm1MZW4gPSBSICogMC42ODtcbiAgICAgIHJldHVybiB7IHg6IFQueCArIE1hdGguY29zKHRhbkFuZykgKiBhcm1MZW4sIHk6IFQueSArIE1hdGguc2luKHRhbkFuZykgKiBhcm1MZW4gfTtcbiAgICB9XG4gICAgY2FzZSAnaW50ZXJzZWN0aW5nX2Nob3Jkcyc6IHtcbiAgICAgIGNvbnN0IGcgPSBnZXRJbnRlcnNlY3RpbmdDaG9yZEdlb20oY3gsIGN5LCBSKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGcucHggLSBnLmMyRGlyWCAqIHZhbHVlICogZy5zLFxuICAgICAgICB5OiBnLnB5IC0gZy5jMkRpclkgKiB2YWx1ZSAqIGcucyxcbiAgICAgIH07XG4gICAgfVxuICAgIGNhc2UgJ3NlY2FudF9zZWNhbnQnOiB7XG4gICAgICBjb25zdCBnID0gZ2V0U2VjYW50R2VvbShjeCwgY3ksIFIpO1xuICAgICAgY29uc3QgaGFsZlJhZCA9ICgodmFsdWUgKiAwLjUpICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBhcm1MZW4gPSBnLm9wRGlzdCArIGcuaW5uZXJSICogMC44NTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGcucHggKyBNYXRoLmNvcygtaGFsZlJhZCkgKiBhcm1MZW4sXG4gICAgICAgIHk6IGcucHkgKyBNYXRoLnNpbigtaGFsZlJhZCkgKiBhcm1MZW4sXG4gICAgICB9O1xuICAgIH1cbiAgICBjYXNlICd0YW5nZW50X2Nob3JkX2ZpbmFsZSc6IHtcbiAgICAgIGNvbnN0IGFEZWcgPSBsZXZlbC5wYXJhbXMuYmFzZUFuZ2xlRGVnID8/IDMyNTtcbiAgICAgIGNvbnN0IGFyY1NwYW4gPSBsZXZlbC5wYXJhbXMuYXJjU3BhbkRlZyA/PyAxNDg7XG4gICAgICBjb25zdCBBID0gcG9pbnRPbkNpcmNsZShjeCwgY3ksIFIsIGFEZWcpO1xuICAgICAgY29uc3QgQiA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBSLCBhRGVnICsgYXJjU3Bhbik7XG4gICAgICBjb25zdCBhbmdBQiA9IE1hdGguYXRhbjIoQi55IC0gQS55LCBCLnggLSBBLngpO1xuICAgICAgLy8gVGFuZ2VudCBvbiB0aGUgY2xvY2t3aXNlL291dGVyIHNpZGUgb2YgY2hvcmQgQUIgaXMgY291bnRlcmNsb2Nrd2lzZSBieSB2YWx1ZSBmcm9tIEFCXG4gICAgICBjb25zdCB0YW5BbmcgPSBhbmdBQiAtICh2YWx1ZSAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgYXJtTGVuID0gUiAqIDAuNzI7XG4gICAgICByZXR1cm4geyB4OiBBLnggKyBNYXRoLmNvcyh0YW5BbmcpICogYXJtTGVuLCB5OiBBLnkgKyBNYXRoLnNpbih0YW5BbmcpICogYXJtTGVuIH07XG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2YWx1ZUZyb21Qb2ludGVyKGxldmVsOiBMZXZlbERlZiwgcHg6IG51bWJlciwgcHk6IG51bWJlciwgbGF5b3V0OiBEaWFsTGF5b3V0KTogbnVtYmVyIHtcbiAgY29uc3QgeyBjeCwgY3ksIHJhZGl1czogUiB9ID0gbGF5b3V0O1xuICBsZXQgcmF3ID0gbGV2ZWwuc3RhcnRWYWw7XG5cbiAgc3dpdGNoIChsZXZlbC5raW5kKSB7XG4gICAgY2FzZSAnY2VudHJhbF9hbmdsZSc6IHtcbiAgICAgIGNvbnN0IGJhc2UgPSBsZXZlbC5wYXJhbXMuYmFzZUFuZ2xlRGVnID8/IDI4O1xuICAgICAgY29uc3QgcHRyRGVnID0gbm9ybURlZygoTWF0aC5hdGFuMihweSAtIGN5LCBweCAtIGN4KSAqIDE4MCkgLyBNYXRoLlBJICsgOTApO1xuICAgICAgcmF3ID0gbm9ybURlZyhwdHJEZWcgLSBiYXNlKTtcbiAgICAgIGlmIChyYXcgPiAyNjApIHJhdyA9IGxldmVsLm1pblZhbDtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlICdpbnNjcmliZWRfYW5nbGUnOiB7XG4gICAgICBjb25zdCBhRGVnID0gbGV2ZWwucGFyYW1zLmJhc2VBbmdsZURlZyA/PyAxODtcbiAgICAgIGNvbnN0IHB0ckRlZyA9IG5vcm1EZWcoKE1hdGguYXRhbjIocHkgLSBjeSwgcHggLSBjeCkgKiAxODApIC8gTWF0aC5QSSArIDkwKTtcbiAgICAgIGxldCBhcmMgPSBub3JtRGVnKHB0ckRlZyAtIGFEZWcpO1xuICAgICAgaWYgKGFyYyA+IDI4MCkgYXJjID0gbGV2ZWwubWluVmFsICogMjtcbiAgICAgIHJhdyA9IGFyYyAqIDAuNTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlICdzZW1pY2lyY2xlX2FuZ2xlJzoge1xuICAgICAgY29uc3QgYURlZyA9IGxldmVsLnBhcmFtcy5iYXNlQW5nbGVEZWcgPz8gMjcwO1xuICAgICAgY29uc3QgY0RlZyA9IGxldmVsLnBhcmFtcy52ZXJ0ZXhBbmdsZURlZyA/PyAzMzI7XG4gICAgICBjb25zdCBBID0gcG9pbnRPbkNpcmNsZShjeCwgY3ksIFIsIGFEZWcpO1xuICAgICAgY29uc3QgQyA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBSLCBjRGVnKTtcbiAgICAgIGNvbnN0IGFuZ0NBID0gTWF0aC5hdGFuMihBLnkgLSBDLnksIEEueCAtIEMueCk7XG4gICAgICBjb25zdCBhbmdQdHIgPSBNYXRoLmF0YW4yKHB5IC0gQy55LCBweCAtIEMueCk7XG4gICAgICBsZXQgZGlmZiA9ICgoYW5nQ0EgLSBhbmdQdHIpICogMTgwKSAvIE1hdGguUEk7XG4gICAgICBkaWZmID0gbm9ybURlZyhkaWZmKTtcbiAgICAgIGlmIChkaWZmID4gMjQwKSBkaWZmID0gbGV2ZWwubWluVmFsO1xuICAgICAgcmF3ID0gZGlmZjtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlICd0YW5nZW50X3JhZGl1cyc6IHtcbiAgICAgIGNvbnN0IHREZWcgPSBsZXZlbC5wYXJhbXMuYmFzZUFuZ2xlRGVnID8/IDUyO1xuICAgICAgY29uc3QgVCA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBSLCB0RGVnKTtcbiAgICAgIGNvbnN0IGFuZ1RPID0gTWF0aC5hdGFuMihjeSAtIFQueSwgY3ggLSBULngpO1xuICAgICAgY29uc3QgYW5nUHRyID0gTWF0aC5hdGFuMihweSAtIFQueSwgcHggLSBULngpO1xuICAgICAgbGV0IGRpZmYgPSBub3JtRGVnKCgoYW5nVE8gLSBhbmdQdHIpICogMTgwKSAvIE1hdGguUEkpO1xuICAgICAgaWYgKGRpZmYgPiAyMzApIGRpZmYgPSBsZXZlbC5taW5WYWw7XG4gICAgICByYXcgPSBkaWZmO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgJ2ludGVyc2VjdGluZ19jaG9yZHMnOiB7XG4gICAgICBjb25zdCBnID0gZ2V0SW50ZXJzZWN0aW5nQ2hvcmRHZW9tKGN4LCBjeSwgUik7XG4gICAgICBjb25zdCBkeCA9IHB4IC0gZy5weDtcbiAgICAgIGNvbnN0IGR5ID0gcHkgLSBnLnB5O1xuICAgICAgY29uc3QgcHJvaiA9IC0oZHggKiBnLmMyRGlyWCArIGR5ICogZy5jMkRpclkpO1xuICAgICAgcmF3ID0gcHJvaiAvIGcucztcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlICdzZWNhbnRfc2VjYW50Jzoge1xuICAgICAgY29uc3QgZyA9IGdldFNlY2FudEdlb20oY3gsIGN5LCBSKTtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIocHkgLSBnLnB5LCBweCAtIGcucHgpO1xuICAgICAgcmF3ID0gTWF0aC5hYnMoKGFuZyAqIDE4MCkgLyBNYXRoLlBJKSAqIDI7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAndGFuZ2VudF9jaG9yZF9maW5hbGUnOiB7XG4gICAgICBjb25zdCBhRGVnID0gbGV2ZWwucGFyYW1zLmJhc2VBbmdsZURlZyA/PyAzMjU7XG4gICAgICBjb25zdCBhcmNTcGFuID0gbGV2ZWwucGFyYW1zLmFyY1NwYW5EZWcgPz8gMTQ4O1xuICAgICAgY29uc3QgQSA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBSLCBhRGVnKTtcbiAgICAgIGNvbnN0IEIgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgYURlZyArIGFyY1NwYW4pO1xuICAgICAgY29uc3QgYW5nQUIgPSBNYXRoLmF0YW4yKEIueSAtIEEueSwgQi54IC0gQS54KTtcbiAgICAgIGNvbnN0IGFuZ1B0ciA9IE1hdGguYXRhbjIocHkgLSBBLnksIHB4IC0gQS54KTtcbiAgICAgIGxldCBkaWZmID0gbm9ybURlZygoKGFuZ0FCIC0gYW5nUHRyKSAqIDE4MCkgLyBNYXRoLlBJKTtcbiAgICAgIGlmIChkaWZmID4gMjQwKSBkaWZmID0gbGV2ZWwubWluVmFsO1xuICAgICAgcmF3ID0gZGlmZjtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHN0ZXBwZWQgPSBNYXRoLnJvdW5kKHJhdyAvIGxldmVsLnN0ZXApICogbGV2ZWwuc3RlcDtcbiAgcmV0dXJuIE1hdGgubWF4KGxldmVsLm1pblZhbCwgTWF0aC5taW4obGV2ZWwubWF4VmFsLCBzdGVwcGVkKSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyQ29udGV4dFN0YXRlIHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBsZXZlbDogTGV2ZWxEZWY7XG4gIGxldmVsSW5kZXg6IG51bWJlcjtcbiAgbG9ja2VkUmluZ3M6IGJvb2xlYW5bXTtcbiAgZGlzcGxheVZhbHVlOiBudW1iZXI7XG4gIHRpbWU6IG51bWJlcjtcbiAgZmxhcmVJbnRlbnNpdHk6IG51bWJlcjtcbiAgZXJyb3JGbGFzaDogbnVtYmVyO1xuICBpc0RyYWdnaW5nOiBib29sZWFuO1xuICBpc0N1cnJlbnRMb2NrZWQ6IGJvb2xlYW47XG4gIHBhcnRpY2xlczogUGFydGljbGVbXTtcbiAgcmluZ0FuZ2xlczogbnVtYmVyW107XG59XG5cbmV4cG9ydCBjbGFzcyBBc3Ryb2xhYmVSZW5kZXJlciB7XG4gIHByaXZhdGUgYmdJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdW5JbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBzZXRBc3NldHMoYmc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsLCBzdW46IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltZyA9IGJnO1xuICAgIHRoaXMuc3VuSW1nID0gc3VuO1xuICB9XG5cbiAgcmVuZGVyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBsYXlvdXQ6IERpYWxMYXlvdXQsIHN0OiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQsIGN4LCBjeSwgcmFkaXVzOiBSLCBvdXRlckJlemVsUiB9ID0gbGF5b3V0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIDEuIERlZXAgbWlkbmlnaHQtYmx1ZSBjZWxlc3RpYWwgYmFja2Ryb3BcbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHdpZHRoLCBoZWlnaHQsIHN0LnRpbWUsIHN0LmxvY2tlZFJpbmdzKTtcblxuICAgIC8vIDIuIFN1YnRsZSByYWRpYWwgYXN0cm9sYWJlIGF1cmFcbiAgICBjb25zdCBhdXJhID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgUiAqIDAuMSwgY3gsIGN5LCBvdXRlckJlemVsUiAqIDEuNDUpO1xuICAgIGF1cmEuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI0NCwgMjEwLCAxMjIsICR7MC4wOCArIHN0LmZsYXJlSW50ZW5zaXR5ICogMC4yNH0pYCk7XG4gICAgYXVyYS5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgxOCwgMzYsIDc4LCAwLjIyKScpO1xuICAgIGF1cmEuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDUsIDEwLCAyNCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYXVyYTtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgICAvLyAzLiBDb25jZW50cmljIGVuZ3JhdmVkIHBsYW5ldGFyeSBicmFzcyByaW5nc1xuICAgIHRoaXMuZHJhd0FzdHJvbGFiZUZyYW1lKGN0eCwgY3gsIGN5LCBSLCBvdXRlckJlemVsUiwgc3QpO1xuXG4gICAgLy8gNC4gQ2VudHJhbCBSZW5haXNzYW5jZSBzdW4gbWVkYWxsaW9uIChzdWJ0bGUgd2F0ZXJtYXJrIHNvIGdlb21ldHJ5IGxpbmVzIHN0YXkgY3Jpc3ApXG4gICAgaWYgKHRoaXMuc3VuSW1nICYmIHRoaXMuc3VuSW1nLmNvbXBsZXRlICYmIHRoaXMuc3VuSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IG1lZFNpemUgPSBSICogMC40NDtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzdC5zY3JlZW4gPT09ICd0aXRsZScgPyAwLjU1IDogMC4yO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgY3R4LnJvdGF0ZShzdC50aW1lICogMC4wNSk7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuc3VuSW1nLCAtbWVkU2l6ZSAqIDAuNSwgLW1lZFNpemUgKiAwLjUsIG1lZFNpemUsIG1lZFNpemUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA1LiBBY3RpdmUgdGhlb3JlbSBnZW9tZXRyeSAmIGludGVyYWN0aXZlIGhhbmRsZSAoZHVyaW5nIGdhbWVwbGF5KVxuICAgIGlmIChzdC5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd1RoZW9yZW1HZW9tZXRyeShjdHgsIGxheW91dCwgc3QpO1xuICAgIH1cblxuICAgIC8vIDYuIEdvbGRlbiBiZWFtIGZsYXJlICYgc3RhcmxpZ2h0IHBhcnRpY2xlc1xuICAgIGlmIChzdC5mbGFyZUludGVuc2l0eSA+IDAuMDEpIHtcbiAgICAgIHRoaXMuZHJhd0dvbGRlbkZsYXJlKGN0eCwgY3gsIGN5LCBvdXRlckJlemVsUiwgc3QuZmxhcmVJbnRlbnNpdHksIHN0LnRpbWUpO1xuICAgIH1cbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoY3R4LCBzdC5wYXJ0aWNsZXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2Ryb3AoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXIsXG4gICAgbG9ja2VkUmluZ3M6IGJvb2xlYW5bXSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBoKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzA2MGMxZCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyMwYjE2MzMnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzA1MGExOCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGlmICh0aGlzLmJnSW1nICYmIHRoaXMuYmdJbWcuY29tcGxldGUgJiYgdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCAvIHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdBc3BlY3QgPSB3IC8gaDtcbiAgICAgIGxldCBkcmF3VyA9IHc7XG4gICAgICBsZXQgZHJhd0ggPSBoO1xuICAgICAgbGV0IGR4ID0gMDtcbiAgICAgIGxldCBkeSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkcmF3SCA9IHcgLyBpbWdBc3BlY3Q7XG4gICAgICAgIGR5ID0gKGggLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IGggKiBpbWdBc3BlY3Q7XG4gICAgICAgIGR4ID0gKHcgLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43ODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgZHgsIGR5LCBkcmF3VywgZHJhd0gpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgdHdpbmtsaW5nIHN0YXJzXG4gICAgY29uc3QgbG9ja2VkQ291bnQgPSBsb2NrZWRSaW5ncy5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9ICgoaSAqIDE5Ny4zKSAlIDEwMDApIC8gMTAwMCAqIHc7XG4gICAgICBjb25zdCBzeSA9ICgoaSAqIDMxMS43KSAlIDEwMDApIC8gMTAwMCAqIGg7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC4zICsgMC43ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiAoMS4yICsgKGkgJSA1KSAqIDAuMzUpICsgaSAqIDIuMSkpO1xuICAgICAgY29uc3QgYm9vc3QgPSBpIDwgbG9ja2VkQ291bnQgKiA1ID8gMS4zNSA6IDAuNzU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaSAlIDMgPT09IDAgPyBgcmdiYSgyNTUsIDIyNCwgMTUwLCAke3R3aW5rbGUgKiAwLjc1ICogYm9vc3R9KWAgOiBgcmdiYSgxODAsIDIxNSwgMjU1LCAke3R3aW5rbGUgKiAwLjZ9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgKGkgJSA0ID09PSAwID8gMS45IDogMS4xKSAqIGJvb3N0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXN0cm9sYWJlRnJhbWUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIFI6IG51bWJlcixcbiAgICBvdXRlckJlemVsUjogbnVtYmVyLFxuICAgIHN0OiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBEZWVwIHJlY2Vzc2VkIGRpYWwgZmFjZVxuICAgIGNvbnN0IGZhY2VHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgUiAqIDAuMDgsIGN4LCBjeSwgb3V0ZXJCZXplbFIpO1xuICAgIGZhY2VHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxMywgMjUsIDU2LCAwLjg4KScpO1xuICAgIGZhY2VHcmFkLmFkZENvbG9yU3RvcCgwLjg0LCAncmdiYSg4LCAxNiwgMzgsIDAuOTIpJyk7XG4gICAgZmFjZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIwLCAxNSwgMTAsIDAuOTYpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGZhY2VHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgb3V0ZXJCZXplbFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gT3V0ZXIgZW5ncmF2ZWQgYnJhc3MgYmV6ZWwgcmluZ1xuICAgIGNvbnN0IGJlemVsR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCAtIG91dGVyQmV6ZWxSLCBjeSAtIG91dGVyQmV6ZWxSLCBjeCArIG91dGVyQmV6ZWxSLCBjeSArIG91dGVyQmV6ZWxSKTtcbiAgICBiZXplbEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZjNkNDg1Jyk7XG4gICAgYmV6ZWxHcmFkLmFkZENvbG9yU3RvcCgwLjM1LCAnI2I4ODYzMScpO1xuICAgIGJlemVsR3JhZC5hZGRDb2xvclN0b3AoMC42NSwgJyM3ZTU2MTknKTtcbiAgICBiZXplbEdyYWQuYWRkQ29sb3JTdG9wKDEsICcjZThjMTY2Jyk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBiZXplbEdyYWQ7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDQsIChvdXRlckJlemVsUiAtIFIpICogMC4yNCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBvdXRlckJlemVsUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIElubmVyIGJlemVsIGxpcFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIzNiwgMTk1LCAxMDUsIDAuNzgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFcnJvciBmbGFzaCByaW5nIHRpbnRcbiAgICBpZiAoc3QuZXJyb3JGbGFzaCA+IDAuMDEpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0MiwgMTE2LCAxMDcsICR7c3QuZXJyb3JGbGFzaCAqIDAuODV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gMzYwLWRlZ3JlZSBncmFkdWF0ZWQgdGljayBtYXJrcyAmIG1ham9yIGRlZ3JlZSBudW1lcmFsc1xuICAgIGNvbnN0IHRpY2tJbm5lciA9IFIgKyAyO1xuICAgIGNvbnN0IHRpY2tNaW5vciA9IFIgKyAob3V0ZXJCZXplbFIgLSBSKSAqIDAuMzQ7XG4gICAgY29uc3QgdGlja01pZCA9IFIgKyAob3V0ZXJCZXplbFIgLSBSKSAqIDAuNTI7XG4gICAgY29uc3QgdGlja01ham9yID0gUiArIChvdXRlckJlemVsUiAtIFIpICogMC42ODtcblxuICAgIGZvciAobGV0IGQgPSAwOyBkIDwgMzYwOyBkICs9IDUpIHtcbiAgICAgIGNvbnN0IHJhZCA9IGRlZ1RvUmFkKGQpO1xuICAgICAgY29uc3QgaXNNYWpvciA9IGQgJSAzMCA9PT0gMDtcbiAgICAgIGNvbnN0IGlzTWlkID0gZCAlIDE1ID09PSAwO1xuICAgICAgY29uc3Qgck91dCA9IGlzTWFqb3IgPyB0aWNrTWFqb3IgOiBpc01pZCA/IHRpY2tNaWQgOiB0aWNrTWlub3I7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc01ham9yID8gJ3JnYmEoMjQ4LCAyMjAsIDE0NSwgMC45MiknIDogJ3JnYmEoMjA3LCAxNjAsIDcyLCAwLjQ4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNNYWpvciA/IDEuOCA6IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4ICsgTWF0aC5jb3MocmFkKSAqIHRpY2tJbm5lciwgY3kgKyBNYXRoLnNpbihyYWQpICogdGlja0lubmVyKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhyYWQpICogck91dCwgY3kgKyBNYXRoLnNpbihyYWQpICogck91dCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gRGVncmVlIG51bWVyYWxzIGV2ZXJ5IDMwXHUwMEIwXG4gICAgY29uc3QgbGFiZWxSID0gUiArIChvdXRlckJlemVsUiAtIFIpICogMC44NDtcbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDksIE1hdGgubWluKDEzLCBSICogMC4wNjgpKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtmb250U2l6ZX1weCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgMjE0LCAxNDAsIDAuODYpJztcbiAgICBmb3IgKGxldCBkID0gMDsgZCA8IDM2MDsgZCArPSAzMCkge1xuICAgICAgY29uc3QgcCA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBsYWJlbFIsIGQpO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke2R9XHUwMEIwYCwgcC54LCBwLnkpO1xuICAgIH1cblxuICAgIC8vIDcgQ29uY2VudHJpYyBQbGFuZXRhcnkgUmluZ3MgaW5zaWRlIHRoZSBhc3Ryb2xhYmVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDc7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IDAuMzIgKyBpICogMC4wOTU7XG4gICAgICBjb25zdCByaW5nUiA9IFIgKiBmcmFjO1xuICAgICAgY29uc3QgaXNMb2NrZWQgPSBzdC5sb2NrZWRSaW5nc1tpXTtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gaSA9PT0gc3QubGV2ZWxJbmRleCAmJiBzdC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIGNvbnN0IGFuZ2xlT2Zmc2V0ID0gc3QucmluZ0FuZ2xlc1tpXSA/PyAwO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgY3R4LnJvdGF0ZShhbmdsZU9mZnNldCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzTG9ja2VkXG4gICAgICAgID8gJ3JnYmEoMjQ3LCAyMTQsIDEyNiwgMC41OCknXG4gICAgICAgIDogaXNBY3RpdmVcbiAgICAgICAgICA/ICdyZ2JhKDEyMywgMjI3LCAyNDUsIDAuMzIpJ1xuICAgICAgICAgIDogJ3JnYmEoMTk0LCAxNTIsIDc0LCAwLjE2KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNMb2NrZWQgPyAxLjggOiBpc0FjdGl2ZSA/IDEuNCA6IDE7XG4gICAgICBpZiAoIWlzTG9ja2VkKSBjdHguc2V0TGluZURhc2goWzQsIDZdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgcmluZ1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIFNtYWxsIHBsYW5ldGFyeSBwaXAgb3JiaXRpbmcgb24gZWFjaCBjb25jZW50cmljIHJpbmdcbiAgICAgIGNvbnN0IHBpcFggPSByaW5nUjtcbiAgICAgIGNvbnN0IHBpcFkgPSAwO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzTG9ja2VkID8gJyNmZmU0OTQnIDogaXNBY3RpdmUgPyAnIzdiZTNmNScgOiAncmdiYSgxOTQsIDE1MiwgNzQsIDAuMzgpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGlwWCwgcGlwWSwgaXNMb2NrZWQgPyA0LjIgOiAyLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBpZiAoaXNMb2NrZWQpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyMzIsIDE2MCwgMC41NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocGlwWCwgcGlwWSwgNy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRmFpbnQgY3Jvc3NoYWlyIG1lcmlkaWFuc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwNywgMTYwLCA3MiwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gUiwgY3kpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBSLCBjeSk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kgLSBSKTtcbiAgICBjdHgubGluZVRvKGN4LCBjeSArIFIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaGVvcmVtR2VvbWV0cnkoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgbGF5b3V0OiBEaWFsTGF5b3V0LFxuICAgIHN0OiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3gsIGN5LCByYWRpdXM6IFIgfSA9IGxheW91dDtcbiAgICBjb25zdCB7IGxldmVsLCBkaXNwbGF5VmFsdWUsIGlzQ3VycmVudExvY2tlZCwgdGltZSB9ID0gc3Q7XG4gICAgY29uc3QgZ29sZENvbG9yID0gaXNDdXJyZW50TG9ja2VkID8gJyNmZmU5OWMnIDogJyNmNGQyN2EnO1xuICAgIGNvbnN0IGN5YW5Db2xvciA9ICcjN2JlM2Y1JztcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICBzd2l0Y2ggKGxldmVsLmtpbmQpIHtcbiAgICAgIGNhc2UgJ2NlbnRyYWxfYW5nbGUnOiB7XG4gICAgICAgIGNvbnN0IGJhc2UgPSBsZXZlbC5wYXJhbXMuYmFzZUFuZ2xlRGVnID8/IDI4O1xuICAgICAgICBjb25zdCBlbmREZWcgPSBiYXNlICsgZGlzcGxheVZhbHVlO1xuICAgICAgICBjb25zdCBBID0gcG9pbnRPbkNpcmNsZShjeCwgY3ksIFIsIGJhc2UpO1xuICAgICAgICBjb25zdCBCID0gcG9pbnRPbkNpcmNsZShjeCwgY3ksIFIsIGVuZERlZyk7XG5cbiAgICAgICAgLy8gR2xvd2luZyBpbnRlcmNlcHRlZCBhcmMgQUJcbiAgICAgICAgdGhpcy5kcmF3R2xvd0FyYyhjdHgsIGN4LCBjeSwgUiwgYmFzZSwgZW5kRGVnLCBpc0N1cnJlbnRMb2NrZWQgPyAnI2ZmZTk5YycgOiBjeWFuQ29sb3IsIDUpO1xuXG4gICAgICAgIC8vIFNoYWRlZCBjZW50cmFsIHNlY3RvclxuICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNDdXJyZW50TG9ja2VkID8gJ3JnYmEoMjQ0LCAyMTAsIDEyMiwgMC4xOCknIDogJ3JnYmEoMTIzLCAyMjcsIDI0NSwgMC4xMiknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIFIgKiAwLjM0LCBkZWdUb1JhZChiYXNlKSwgZGVnVG9SYWQoZW5kRGVnKSk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAvLyBSYWRpaSBPQSAmIE9CXG4gICAgICAgIHRoaXMuZHJhd0JlYW1MaW5lKGN0eCwgY3gsIGN5LCBBLngsIEEueSwgJyNkOGFkNTYnLCAyLjYpO1xuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIGN4LCBjeSwgQi54LCBCLnksIGdvbGRDb2xvciwgMy4yLCBpc0N1cnJlbnRMb2NrZWQpO1xuXG4gICAgICAgIC8vIEFuZ2xlIGFyYyBhdCBPXG4gICAgICAgIHRoaXMuZHJhd0dsb3dBcmMoY3R4LCBjeCwgY3ksIFIgKiAwLjM0LCBiYXNlLCBlbmREZWcsIGdvbGRDb2xvciwgMi41KTtcblxuICAgICAgICAvLyBMYWJlbHNcbiAgICAgICAgdGhpcy5kcmF3UG9pbnRUYWcoY3R4LCBjeCwgY3ksICdPJywgLTE2LCAxNCk7XG4gICAgICAgIHRoaXMuZHJhd1BvaW50VGFnKGN0eCwgQS54LCBBLnksICdBJywgMTQsIC0xMCk7XG4gICAgICAgIHRoaXMuZHJhd1BvaW50VGFnKGN0eCwgQi54LCBCLnksICdCJywgMTQsIDE0KTtcblxuICAgICAgICBjb25zdCBtaWRBbmcgPSBiYXNlICsgZGlzcGxheVZhbHVlICogMC41O1xuICAgICAgICBjb25zdCBhbmdsZUxibFB0ID0gcG9pbnRPbkNpcmNsZShjeCwgY3ksIFIgKiAwLjQyLCBtaWRBbmcgKyAxNCk7XG4gICAgICAgIHRoaXMuZHJhd0NhbGxvdXQoY3R4LCBhbmdsZUxibFB0LngsIGFuZ2xlTGJsUHQueSwgYFx1MjIyMEFPQiA9ICR7TWF0aC5yb3VuZChkaXNwbGF5VmFsdWUpfVx1MDBCMGAsIGdvbGRDb2xvcik7XG5cbiAgICAgICAgY29uc3QgYXJjTGJsUHQgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiAqIDAuODQsIG1pZEFuZyAtIDEwKTtcbiAgICAgICAgdGhpcy5kcmF3Q2FsbG91dChcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgYXJjTGJsUHQueCxcbiAgICAgICAgICBhcmNMYmxQdC55LFxuICAgICAgICAgIGlzQ3VycmVudExvY2tlZCA/IGBhcmMgQUIgPSAke2xldmVsLnRhcmdldFZhbH1cdTAwQjBgIDogYFRhcmdldCBhcmMgPSAke2xldmVsLnRhcmdldFZhbH1cdTAwQjBgLFxuICAgICAgICAgIGN5YW5Db2xvcixcbiAgICAgICAgKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ2luc2NyaWJlZF9hbmdsZSc6IHtcbiAgICAgICAgY29uc3QgY0RlZyA9IGxldmVsLnBhcmFtcy52ZXJ0ZXhBbmdsZURlZyA/PyAyNDI7XG4gICAgICAgIGNvbnN0IGFEZWcgPSBsZXZlbC5wYXJhbXMuYmFzZUFuZ2xlRGVnID8/IDE4O1xuICAgICAgICBjb25zdCBiRGVnID0gYURlZyArIGRpc3BsYXlWYWx1ZSAqIDI7XG4gICAgICAgIGNvbnN0IEMgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgY0RlZyk7XG4gICAgICAgIGNvbnN0IEEgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgYURlZyk7XG4gICAgICAgIGNvbnN0IEIgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgYkRlZyk7XG5cbiAgICAgICAgLy8gR2xvd2luZyBpbnRlcmNlcHRlZCBhcmMgQUJcbiAgICAgICAgdGhpcy5kcmF3R2xvd0FyYyhjdHgsIGN4LCBjeSwgUiwgYURlZywgYkRlZywgaXNDdXJyZW50TG9ja2VkID8gJyNmZmU5OWMnIDogY3lhbkNvbG9yLCA1KTtcblxuICAgICAgICAvLyBDaG9yZHMgQ0EgJiBDQlxuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIEMueCwgQy55LCBBLngsIEEueSwgJyNkOGFkNTYnLCAyLjYpO1xuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIEMueCwgQy55LCBCLngsIEIueSwgZ29sZENvbG9yLCAzLjIsIGlzQ3VycmVudExvY2tlZCk7XG5cbiAgICAgICAgLy8gSW5zY3JpYmVkIGFuZ2xlIGFyYyBhdCBDXG4gICAgICAgIGNvbnN0IGFuZ0NBID0gTWF0aC5hdGFuMihBLnkgLSBDLnksIEEueCAtIEMueCk7XG4gICAgICAgIGNvbnN0IGFuZ0NCID0gTWF0aC5hdGFuMihCLnkgLSBDLnksIEIueCAtIEMueCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdvbGRDb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKEMueCwgQy55LCBSICogMC4yOCwgYW5nQ0EsIGFuZ0NCKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIFBvaW50cyAmIGNhbGxvdXRzXG4gICAgICAgIHRoaXMuZHJhd1BvaW50VGFnKGN0eCwgQy54LCBDLnksICdDJywgLTE2LCA0KTtcbiAgICAgICAgdGhpcy5kcmF3UG9pbnRUYWcoY3R4LCBBLngsIEEueSwgJ0EnLCAxMiwgLTEyKTtcbiAgICAgICAgdGhpcy5kcmF3UG9pbnRUYWcoY3R4LCBCLngsIEIueSwgJ0InLCAxNCwgMTIpO1xuXG4gICAgICAgIGNvbnN0IG1pZEMgPSAoYW5nQ0EgKyBhbmdDQikgKiAwLjU7XG4gICAgICAgIHRoaXMuZHJhd0NhbGxvdXQoXG4gICAgICAgICAgY3R4LFxuICAgICAgICAgIEMueCArIE1hdGguY29zKG1pZEMpICogUiAqIDAuNDQsXG4gICAgICAgICAgQy55ICsgTWF0aC5zaW4obWlkQykgKiBSICogMC40NCxcbiAgICAgICAgICBgXHUyMjIwQUNCID0gJHtNYXRoLnJvdW5kKGRpc3BsYXlWYWx1ZSl9XHUwMEIwYCxcbiAgICAgICAgICBnb2xkQ29sb3IsXG4gICAgICAgICk7XG5cbiAgICAgICAgY29uc3QgbWlkQXJjUHQgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiAqIDAuODIsIGFEZWcgKyBkaXNwbGF5VmFsdWUpO1xuICAgICAgICB0aGlzLmRyYXdDYWxsb3V0KFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBtaWRBcmNQdC54LFxuICAgICAgICAgIG1pZEFyY1B0LnksXG4gICAgICAgICAgaXNDdXJyZW50TG9ja2VkID8gYGFyYyBBQiA9ICR7bGV2ZWwucGFyYW1zLmFyY1NwYW5EZWd9XHUwMEIwYCA6IGBUYXJnZXQgYXJjID0gJHtsZXZlbC5wYXJhbXMuYXJjU3BhbkRlZ31cdTAwQjBgLFxuICAgICAgICAgIGN5YW5Db2xvcixcbiAgICAgICAgKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ3NlbWljaXJjbGVfYW5nbGUnOiB7XG4gICAgICAgIGNvbnN0IGFEZWcgPSBsZXZlbC5wYXJhbXMuYmFzZUFuZ2xlRGVnID8/IDI3MDtcbiAgICAgICAgY29uc3QgY0RlZyA9IGxldmVsLnBhcmFtcy52ZXJ0ZXhBbmdsZURlZyA/PyAzMzI7XG4gICAgICAgIGNvbnN0IEEgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgYURlZyk7XG4gICAgICAgIGNvbnN0IEIgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgYURlZyArIDE4MCk7XG4gICAgICAgIGNvbnN0IEMgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgY0RlZyk7XG4gICAgICAgIGNvbnN0IGhhbmRsZSA9IGNvbXB1dGVIYW5kbGVQb3NpdGlvbihsZXZlbCwgZGlzcGxheVZhbHVlLCBsYXlvdXQpO1xuXG4gICAgICAgIC8vIExvd2VyIDE4MFx1MDBCMCBzZW1pY2lyY2xlIGFyYyBnbG93XG4gICAgICAgIHRoaXMuZHJhd0dsb3dBcmMoY3R4LCBjeCwgY3ksIFIsIDkwLCAyNzAsIGN5YW5Db2xvciwgNC41KTtcblxuICAgICAgICAvLyBGaXhlZCBkaWFtZXRlciBBQiB0aHJvdWdoIGNlbnRlciBPXG4gICAgICAgIHRoaXMuZHJhd0JlYW1MaW5lKGN0eCwgQS54LCBBLnksIEIueCwgQi55LCBjeWFuQ29sb3IsIDIuOCk7XG4gICAgICAgIC8vIEZpeGVkIGNob3JkIENBXG4gICAgICAgIHRoaXMuZHJhd0JlYW1MaW5lKGN0eCwgQy54LCBDLnksIEEueCwgQS55LCAnI2Q4YWQ1NicsIDIuNik7XG4gICAgICAgIC8vIE1vdmFibGUgYmVhbSBmcm9tIENcbiAgICAgICAgdGhpcy5kcmF3QmVhbUxpbmUoY3R4LCBDLngsIEMueSwgaGFuZGxlLngsIGhhbmRsZS55LCBnb2xkQ29sb3IsIDMuMiwgaXNDdXJyZW50TG9ja2VkKTtcblxuICAgICAgICAvLyBSaWdodC1hbmdsZSBzcXVhcmUgd2hlbiBsb2NrZWQgb3IgYXQgOTBcdTAwQjBcbiAgICAgICAgY29uc3QgYW5nQ0EgPSBNYXRoLmF0YW4yKEEueSAtIEMueSwgQS54IC0gQy54KTtcbiAgICAgICAgY29uc3QgYW5nQmVhbSA9IE1hdGguYXRhbjIoaGFuZGxlLnkgLSBDLnksIGhhbmRsZS54IC0gQy54KTtcbiAgICAgICAgaWYgKE1hdGguYWJzKGRpc3BsYXlWYWx1ZSAtIDkwKSA8PSAxKSB7XG4gICAgICAgICAgdGhpcy5kcmF3UmlnaHRBbmdsZVNxdWFyZShjdHgsIEMueCwgQy55LCBhbmdDQSwgYW5nQmVhbSwgMTYsICcjZmZlOTljJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ29sZENvbG9yO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoQy54LCBDLnksIFIgKiAwLjI0LCBhbmdCZWFtLCBhbmdDQSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5kcmF3UG9pbnRUYWcoY3R4LCBjeCwgY3ksICdPJywgMCwgMTYpO1xuICAgICAgICB0aGlzLmRyYXdQb2ludFRhZyhjdHgsIEEueCwgQS55LCAnQScsIC0xNiwgNCk7XG4gICAgICAgIHRoaXMuZHJhd1BvaW50VGFnKGN0eCwgQi54LCBCLnksICdCJywgMTYsIDQpO1xuICAgICAgICB0aGlzLmRyYXdQb2ludFRhZyhjdHgsIEMueCwgQy55LCAnQycsIC02LCAtMTYpO1xuXG4gICAgICAgIHRoaXMuZHJhd0NhbGxvdXQoY3R4LCBjeCwgY3kgKyBSICogMC42MiwgJ1NlbWljaXJjbGUgPSAxODBcdTAwQjAnLCBjeWFuQ29sb3IpO1xuICAgICAgICBjb25zdCBtaWRBbmcgPSAoYW5nQ0EgKyBhbmdCZWFtKSAqIDAuNTtcbiAgICAgICAgdGhpcy5kcmF3Q2FsbG91dChcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgQy54ICsgTWF0aC5jb3MobWlkQW5nKSAqIFIgKiAwLjQyLFxuICAgICAgICAgIEMueSArIE1hdGguc2luKG1pZEFuZykgKiBSICogMC40MixcbiAgICAgICAgICBgXHUyMjIwQUNCID0gJHtNYXRoLnJvdW5kKGRpc3BsYXlWYWx1ZSl9XHUwMEIwYCxcbiAgICAgICAgICBnb2xkQ29sb3IsXG4gICAgICAgICk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuXG4gICAgICBjYXNlICd0YW5nZW50X3JhZGl1cyc6IHtcbiAgICAgICAgY29uc3QgdERlZyA9IGxldmVsLnBhcmFtcy5iYXNlQW5nbGVEZWcgPz8gNTI7XG4gICAgICAgIGNvbnN0IFQgPSBwb2ludE9uQ2lyY2xlKGN4LCBjeSwgUiwgdERlZyk7XG4gICAgICAgIGNvbnN0IGhhbmRsZSA9IGNvbXB1dGVIYW5kbGVQb3NpdGlvbihsZXZlbCwgZGlzcGxheVZhbHVlLCBsYXlvdXQpO1xuICAgICAgICAvLyBPcHBvc2l0ZSBlbmQgb2YgdGFuZ2VudCBiYXIgdGhyb3VnaCBUXG4gICAgICAgIGNvbnN0IG9wcFggPSBULnggLSAoaGFuZGxlLnggLSBULngpICogMC43MjtcbiAgICAgICAgY29uc3Qgb3BwWSA9IFQueSAtIChoYW5kbGUueSAtIFQueSkgKiAwLjcyO1xuXG4gICAgICAgIC8vIFJhZGl1cyBPVFxuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIGN4LCBjeSwgVC54LCBULnksIGN5YW5Db2xvciwgMy4wKTtcbiAgICAgICAgLy8gUm90YXRpbmcgdGFuZ2VudCBzaWdodGluZyBiYXJcbiAgICAgICAgdGhpcy5kcmF3QmVhbUxpbmUoY3R4LCBvcHBYLCBvcHBZLCBoYW5kbGUueCwgaGFuZGxlLnksIGdvbGRDb2xvciwgMy40LCBpc0N1cnJlbnRMb2NrZWQpO1xuXG4gICAgICAgIGNvbnN0IGFuZ1RPID0gTWF0aC5hdGFuMihjeSAtIFQueSwgY3ggLSBULngpO1xuICAgICAgICBjb25zdCBhbmdUUCA9IE1hdGguYXRhbjIoaGFuZGxlLnkgLSBULnksIGhhbmRsZS54IC0gVC54KTtcbiAgICAgICAgaWYgKE1hdGguYWJzKGRpc3BsYXlWYWx1ZSAtIDkwKSA8PSAxKSB7XG4gICAgICAgICAgdGhpcy5kcmF3UmlnaHRBbmdsZVNxdWFyZShjdHgsIFQueCwgVC55LCBhbmdUTywgYW5nVFAsIDE2LCAnI2ZmZTk5YycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdvbGRDb2xvcjtcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKFQueCwgVC55LCBSICogMC4yNCwgYW5nVFAsIGFuZ1RPKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmRyYXdQb2ludFRhZyhjdHgsIGN4LCBjeSwgJ08nLCAtMTQsIDE0KTtcbiAgICAgICAgdGhpcy5kcmF3UG9pbnRUYWcoY3R4LCBULngsIFQueSwgJ1QnLCAxNiwgNCk7XG4gICAgICAgIHRoaXMuZHJhd1BvaW50VGFnKGN0eCwgaGFuZGxlLngsIGhhbmRsZS55LCAnUCcsIDAsIC0xOCk7XG5cbiAgICAgICAgY29uc3QgbWlkQW5nID0gKGFuZ1RPICsgYW5nVFApICogMC41O1xuICAgICAgICB0aGlzLmRyYXdDYWxsb3V0KFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBULnggKyBNYXRoLmNvcyhtaWRBbmcpICogUiAqIDAuNDIsXG4gICAgICAgICAgVC55ICsgTWF0aC5zaW4obWlkQW5nKSAqIFIgKiAwLjQyLFxuICAgICAgICAgIGBcdTIyMjBPVFAgPSAke01hdGgucm91bmQoZGlzcGxheVZhbHVlKX1cdTAwQjBgLFxuICAgICAgICAgIGdvbGRDb2xvcixcbiAgICAgICAgKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ2ludGVyc2VjdGluZ19jaG9yZHMnOiB7XG4gICAgICAgIGNvbnN0IGcgPSBnZXRJbnRlcnNlY3RpbmdDaG9yZEdlb20oY3gsIGN5LCBSKTtcbiAgICAgICAgY29uc3QgZEVuZCA9IGNvbXB1dGVIYW5kbGVQb3NpdGlvbihsZXZlbCwgZGlzcGxheVZhbHVlLCBsYXlvdXQpO1xuXG4gICAgICAgIC8vIEJyYXNzIHZlcm5pZXIgdHJhY2sgYWxvbmcgQ2hvcmQgMiBmcm9tIGQ9MiB0byBkPTEwXG4gICAgICAgIGNvbnN0IHRyYWNrU3RhcnQgPSB7IHg6IGcucHggLSBnLmMyRGlyWCAqIDIgKiBnLnMsIHk6IGcucHkgLSBnLmMyRGlyWSAqIDIgKiBnLnMgfTtcbiAgICAgICAgY29uc3QgdHJhY2tFbmQgPSB7IHg6IGcucHggLSBnLmMyRGlyWCAqIDEwICogZy5zLCB5OiBnLnB5IC0gZy5jMkRpclkgKiAxMCAqIGcucyB9O1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMDcsIDE2MCwgNzIsIDAuMzUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8odHJhY2tTdGFydC54LCB0cmFja1N0YXJ0LnkpO1xuICAgICAgICBjdHgubGluZVRvKHRyYWNrRW5kLngsIHRyYWNrRW5kLnkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgICAgLy8gRml4ZWQgQ2hvcmQgMSAoYSA9IDQsIGIgPSA5KVxuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIGcuYUVuZC54LCBnLmFFbmQueSwgZy5weCwgZy5weSwgY3lhbkNvbG9yLCAzLjApO1xuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIGcucHgsIGcucHksIGcuYkVuZC54LCBnLmJFbmQueSwgJyM1OWI5ZTYnLCAzLjApO1xuXG4gICAgICAgIC8vIENob3JkIDI6IGZpeGVkIGMgPSA2LCBtb3ZhYmxlIGRcbiAgICAgICAgdGhpcy5kcmF3QmVhbUxpbmUoY3R4LCBnLnB4LCBnLnB5LCBnLmNFbmQueCwgZy5jRW5kLnksICcjZDhhZDU2JywgMy4wKTtcbiAgICAgICAgdGhpcy5kcmF3QmVhbUxpbmUoY3R4LCBnLnB4LCBnLnB5LCBkRW5kLngsIGRFbmQueSwgZ29sZENvbG9yLCAzLjgsIGlzQ3VycmVudExvY2tlZCk7XG5cbiAgICAgICAgLy8gUGl2b3QgcGluIFBcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmMGJlJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGcucHgsIGcucHksIDUuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIC8vIFNlZ21lbnQgbWlkcG9pbnRzIGZvciBjcmlzcCBsYWJlbHNcbiAgICAgICAgdGhpcy5kcmF3Q2FsbG91dChjdHgsIChnLmFFbmQueCArIGcucHgpICogMC41IC0gMTIsIChnLmFFbmQueSArIGcucHkpICogMC41IC0gMTQsICdhID0gNCcsIGN5YW5Db2xvcik7XG4gICAgICAgIHRoaXMuZHJhd0NhbGxvdXQoY3R4LCAoZy5iRW5kLnggKyBnLnB4KSAqIDAuNSArIDE0LCAoZy5iRW5kLnkgKyBnLnB5KSAqIDAuNSAtIDEyLCAnYiA9IDknLCBjeWFuQ29sb3IpO1xuICAgICAgICB0aGlzLmRyYXdDYWxsb3V0KGN0eCwgKGcuY0VuZC54ICsgZy5weCkgKiAwLjUgKyAxNiwgKGcuY0VuZC55ICsgZy5weSkgKiAwLjUgKyAxMCwgJ2MgPSA2JywgJyNmNGQyN2EnKTtcbiAgICAgICAgdGhpcy5kcmF3Q2FsbG91dChcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgKGRFbmQueCArIGcucHgpICogMC41IC0gMTYsXG4gICAgICAgICAgKGRFbmQueSArIGcucHkpICogMC41IC0gMTQsXG4gICAgICAgICAgYGQgPSAke01hdGgucm91bmQoZGlzcGxheVZhbHVlKX1gLFxuICAgICAgICAgIGdvbGRDb2xvcixcbiAgICAgICAgKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ3NlY2FudF9zZWNhbnQnOiB7XG4gICAgICAgIGNvbnN0IGcgPSBnZXRTZWNhbnRHZW9tKGN4LCBjeSwgUik7XG4gICAgICAgIGNvbnN0IGhhbGZSYWQgPSAoKGRpc3BsYXlWYWx1ZSAqIDAuNSkgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgICAgY29uc3QgYXJtTGVuID0gZy5vcERpc3QgKyBnLmlubmVyUiAqIDAuODU7XG5cbiAgICAgICAgLy8gRHJhdyBpbm5lciBhY3RpdmUgdGhlb3JlbSBjaXJjbGUgY2xlYW5seVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDIxMCwgMTIyLCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIGcuaW5uZXJSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBIaWdobGlnaHRlZCBuZWFyIGFyYyAoNDBcdTAwQjAgY2VudGVyZWQgYXQgMjcwXHUwMEIwKSAmIGZhciBhcmMgKDExNlx1MDBCMCBjZW50ZXJlZCBhdCA5MFx1MDBCMClcbiAgICAgICAgdGhpcy5kcmF3R2xvd0FyYyhjdHgsIGN4LCBjeSwgZy5pbm5lclIsIDI1MCwgMjkwLCBjeWFuQ29sb3IsIDUuNSk7XG4gICAgICAgIHRoaXMuZHJhd0dsb3dBcmMoY3R4LCBjeCwgY3ksIGcuaW5uZXJSLCAzMiwgMTQ4LCAnI2YwYTY0YicsIDUuNSk7XG5cbiAgICAgICAgLy8gVHdvIHN5bW1ldHJpYyBzZWNhbnQgYmVhbXMgZnJvbSBQXG4gICAgICAgIGNvbnN0IHRvcEVuZCA9IHtcbiAgICAgICAgICB4OiBnLnB4ICsgTWF0aC5jb3MoLWhhbGZSYWQpICogYXJtTGVuLFxuICAgICAgICAgIHk6IGcucHkgKyBNYXRoLnNpbigtaGFsZlJhZCkgKiBhcm1MZW4sXG4gICAgICAgIH07XG4gICAgICAgIGNvbnN0IGJvdEVuZCA9IHtcbiAgICAgICAgICB4OiBnLnB4ICsgTWF0aC5jb3MoaGFsZlJhZCkgKiBhcm1MZW4sXG4gICAgICAgICAgeTogZy5weSArIE1hdGguc2luKGhhbGZSYWQpICogYXJtTGVuLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIGcucHgsIGcucHksIHRvcEVuZC54LCB0b3BFbmQueSwgZ29sZENvbG9yLCAzLjAsIGlzQ3VycmVudExvY2tlZCk7XG4gICAgICAgIHRoaXMuZHJhd0JlYW1MaW5lKGN0eCwgZy5weCwgZy5weSwgYm90RW5kLngsIGJvdEVuZC55LCBnb2xkQ29sb3IsIDMuMCwgaXNDdXJyZW50TG9ja2VkKTtcblxuICAgICAgICAvLyBBbmdsZSBhcmMgYXQgZXh0ZXJpb3IgcG9pbnQgUFxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBnb2xkQ29sb3I7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhnLnB4LCBnLnB5LCBnLmlubmVyUiAqIDAuNDIsIC1oYWxmUmFkLCBoYWxmUmFkKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIEV4dGVyaW9yIHBpdm90IFBcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmMGJlJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGcucHgsIGcucHksIDUuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB0aGlzLmRyYXdQb2ludFRhZyhjdHgsIGcucHgsIGcucHksICdQJywgLTE2LCAwKTtcblxuICAgICAgICB0aGlzLmRyYXdDYWxsb3V0KGN0eCwgY3ggLSBnLmlubmVyUiAqIDAuNjIsIGN5LCAnNDBcdTAwQjAnLCBjeWFuQ29sb3IpO1xuICAgICAgICB0aGlzLmRyYXdDYWxsb3V0KGN0eCwgY3ggKyBnLmlubmVyUiAqIDAuNjYsIGN5LCAnMTE2XHUwMEIwJywgJyNmMGE2NGInKTtcbiAgICAgICAgdGhpcy5kcmF3Q2FsbG91dChjdHgsIGcucHggKyBnLmlubmVyUiAqIDAuNTYsIGcucHkgLSBnLmlubmVyUiAqIDAuNDYsIGBcdTIyMjBQID0gJHtNYXRoLnJvdW5kKGRpc3BsYXlWYWx1ZSl9XHUwMEIwYCwgZ29sZENvbG9yKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIGNhc2UgJ3RhbmdlbnRfY2hvcmRfZmluYWxlJzoge1xuICAgICAgICBjb25zdCBhRGVnID0gbGV2ZWwucGFyYW1zLmJhc2VBbmdsZURlZyA/PyAzMjU7XG4gICAgICAgIGNvbnN0IGFyY1NwYW4gPSBsZXZlbC5wYXJhbXMuYXJjU3BhbkRlZyA/PyAxNDg7XG4gICAgICAgIGNvbnN0IGJEZWcgPSBhRGVnICsgYXJjU3BhbjtcbiAgICAgICAgY29uc3QgQSA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBSLCBhRGVnKTtcbiAgICAgICAgY29uc3QgQiA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBSLCBiRGVnKTtcbiAgICAgICAgY29uc3QgaGFuZGxlID0gY29tcHV0ZUhhbmRsZVBvc2l0aW9uKGxldmVsLCBkaXNwbGF5VmFsdWUsIGxheW91dCk7XG4gICAgICAgIGNvbnN0IG9wcFggPSBBLnggLSAoaGFuZGxlLnggLSBBLngpICogMC41NTtcbiAgICAgICAgY29uc3Qgb3BwWSA9IEEueSAtIChoYW5kbGUueSAtIEEueSkgKiAwLjU1O1xuXG4gICAgICAgIC8vIEdsb3dpbmcgYXJjIEFCXG4gICAgICAgIHRoaXMuZHJhd0dsb3dBcmMoY3R4LCBjeCwgY3ksIFIsIGFEZWcsIGJEZWcsIGlzQ3VycmVudExvY2tlZCA/ICcjZmZlOTljJyA6IGN5YW5Db2xvciwgNSk7XG5cbiAgICAgICAgLy8gUmFkaWkgT0EgJiBPQiBzaG93aW5nIGNlbnRyYWwgYW5nbGUgMTQ4XHUwMEIwXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICAgICAgICB0aGlzLmRyYXdCZWFtTGluZShjdHgsIGN4LCBjeSwgQS54LCBBLnksICdyZ2JhKDEyMywgMjI3LCAyNDUsIDAuNzIpJywgMi4wKTtcbiAgICAgICAgdGhpcy5kcmF3QmVhbUxpbmUoY3R4LCBjeCwgY3ksIEIueCwgQi55LCAncmdiYSgxMjMsIDIyNywgMjQ1LCAwLjcyKScsIDIuMCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgICAgLy8gQ2VudHJhbCBhbmdsZSBhcmMgYXQgT1xuICAgICAgICB0aGlzLmRyYXdHbG93QXJjKGN0eCwgY3gsIGN5LCBSICogMC4yOCwgYURlZywgYkRlZywgY3lhbkNvbG9yLCAyLjIpO1xuXG4gICAgICAgIC8vIENob3JkIEFCXG4gICAgICAgIHRoaXMuZHJhd0JlYW1MaW5lKGN0eCwgQS54LCBBLnksIEIueCwgQi55LCAnI2Q4YWQ1NicsIDIuOCk7XG5cbiAgICAgICAgLy8gTW92YWJsZSB0YW5nZW50LWNob3JkIHNpZ2h0aW5nIGFybSBhdCBBXG4gICAgICAgIHRoaXMuZHJhd0JlYW1MaW5lKGN0eCwgb3BwWCwgb3BwWSwgaGFuZGxlLngsIGhhbmRsZS55LCBnb2xkQ29sb3IsIDMuNCwgaXNDdXJyZW50TG9ja2VkKTtcblxuICAgICAgICBjb25zdCBhbmdBQiA9IE1hdGguYXRhbjIoQi55IC0gQS55LCBCLnggLSBBLngpO1xuICAgICAgICBjb25zdCBhbmdBVCA9IE1hdGguYXRhbjIoaGFuZGxlLnkgLSBBLnksIGhhbmRsZS54IC0gQS54KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ29sZENvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoQS54LCBBLnksIFIgKiAwLjI1LCBhbmdBVCwgYW5nQUIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgdGhpcy5kcmF3UG9pbnRUYWcoY3R4LCBjeCwgY3ksICdPJywgLTE2LCAxMik7XG4gICAgICAgIHRoaXMuZHJhd1BvaW50VGFnKGN0eCwgQS54LCBBLnksICdBJywgLTE2LCAtMTIpO1xuICAgICAgICB0aGlzLmRyYXdQb2ludFRhZyhjdHgsIEIueCwgQi55LCAnQicsIDE2LCAxMCk7XG4gICAgICAgIHRoaXMuZHJhd1BvaW50VGFnKGN0eCwgaGFuZGxlLngsIGhhbmRsZS55LCAnVCcsIDEyLCAtMTIpO1xuXG4gICAgICAgIGNvbnN0IG1pZENlbnRlciA9IHBvaW50T25DaXJjbGUoY3gsIGN5LCBSICogMC40NCwgYURlZyArIGFyY1NwYW4gKiAwLjUpO1xuICAgICAgICB0aGlzLmRyYXdDYWxsb3V0KGN0eCwgbWlkQ2VudGVyLngsIG1pZENlbnRlci55LCBgXHUyMjIwQU9CID0gJHthcmNTcGFufVx1MDBCMGAsIGN5YW5Db2xvcik7XG5cbiAgICAgICAgY29uc3QgbWlkVGFuID0gKGFuZ0FCICsgYW5nQVQpICogMC41O1xuICAgICAgICB0aGlzLmRyYXdDYWxsb3V0KFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBBLnggKyBNYXRoLmNvcyhtaWRUYW4pICogUiAqIDAuNDQsXG4gICAgICAgICAgQS55ICsgTWF0aC5zaW4obWlkVGFuKSAqIFIgKiAwLjQ0LFxuICAgICAgICAgIGBcdTIyMjBUQUIgPSAke01hdGgucm91bmQoZGlzcGxheVZhbHVlKX1cdTAwQjBgLFxuICAgICAgICAgIGdvbGRDb2xvcixcbiAgICAgICAgKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBpbnRlcmFjdGl2ZSBnbG93aW5nIGJyYXNzIGhhbmRsZVxuICAgIGlmICghaXNDdXJyZW50TG9ja2VkKSB7XG4gICAgICBjb25zdCBoYW5kbGUgPSBjb21wdXRlSGFuZGxlUG9zaXRpb24obGV2ZWwsIGRpc3BsYXlWYWx1ZSwgbGF5b3V0KTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMTQgKiBNYXRoLnNpbih0aW1lICogNC4yKTtcblxuICAgICAgLy8gT3V0ZXIgcHVsc2UgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3QuaXNEcmFnZ2luZyA/ICdyZ2JhKDI1NSwgMjQwLCAxODAsIDAuOTUpJyA6ICdyZ2JhKDI0NCwgMjEwLCAxMjIsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGhhbmRsZS54LCBoYW5kbGUueSwgKHN0LmlzRHJhZ2dpbmcgPyAxOCA6IDE1KSAqIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFNvbGlkIGJyYXNzIGtub2JcbiAgICAgIGNvbnN0IGtub2JHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGhhbmRsZS54IC0gMywgaGFuZGxlLnkgLSAzLCAxLCBoYW5kbGUueCwgaGFuZGxlLnksIDEwKTtcbiAgICAgIGtub2JHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZjdkNicpO1xuICAgICAga25vYkdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjZThiYzVjJyk7XG4gICAgICBrbm9iR3JhZC5hZGRDb2xvclN0b3AoMSwgJyM4YTVkMWMnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBrbm9iR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoaGFuZGxlLngsIGhhbmRsZS55LCAxMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmNGNjJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dsb3dBcmMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBzdGFydERlZzogbnVtYmVyLFxuICAgIGVuZERlZzogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgd2lkdGg6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSB3aWR0aDtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCBkZWdUb1JhZChzdGFydERlZyksIGRlZ1RvUmFkKGVuZERlZykpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmVhbUxpbmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgZ2xvdyA9IGZhbHNlLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGlmIChnbG93KSB7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2ZmZTY5OSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE4O1xuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gd2lkdGg7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgxLCB5MSk7XG4gICAgY3R4LmxpbmVUbyh4MiwgeTIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmlnaHRBbmdsZVNxdWFyZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB2eDogbnVtYmVyLFxuICAgIHZ5OiBudW1iZXIsXG4gICAgYW5nMTogbnVtYmVyLFxuICAgIGFuZzI6IG51bWJlcixcbiAgICBzaXplOiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcDF4ID0gdnggKyBNYXRoLmNvcyhhbmcxKSAqIHNpemU7XG4gICAgY29uc3QgcDF5ID0gdnkgKyBNYXRoLnNpbihhbmcxKSAqIHNpemU7XG4gICAgY29uc3QgcDJ4ID0gdnggKyBNYXRoLmNvcyhhbmcyKSAqIHNpemU7XG4gICAgY29uc3QgcDJ5ID0gdnkgKyBNYXRoLnNpbihhbmcyKSAqIHNpemU7XG4gICAgY29uc3QgY29ybmVyWCA9IHAxeCArIChwMnggLSB2eCk7XG4gICAgY29uc3QgY29ybmVyWSA9IHAxeSArIChwMnkgLSB2eSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocDF4LCBwMXkpO1xuICAgIGN0eC5saW5lVG8oY29ybmVyWCwgY29ybmVyWSk7XG4gICAgY3R4LmxpbmVUbyhwMngsIHAyeSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQb2ludFRhZyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgb3g6IG51bWJlcixcbiAgICBveTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjBiZSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgNC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5mb250ID0gJzcwMCAxNHB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzBkMWUnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCArIG94ICsgMSwgeSArIG95ICsgMSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhlNmJhJztcbiAgICBjdHguZmlsbFRleHQobGFiZWwsIHggKyBveCwgeSArIG95KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FsbG91dChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBjb2xvcjogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY29uc3QgdyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aCArIDE2O1xuICAgIGNvbnN0IGggPSAyNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTMsIDMwLCAwLjg2KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh4IC0gdyAqIDAuNSwgeSAtIGggKiAwLjUsIHcsIGgsIDYpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIHgsIHkgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHb2xkZW5GbGFyZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgb3V0ZXJSOiBudW1iZXIsXG4gICAgaW50ZW5zaXR5OiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnbGlnaHRlcic7XG4gICAgY29uc3QgcmF5cyA9IDg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByYXlzOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpICogTWF0aC5QSSkgLyAocmF5cyAqIDAuNSkgKyB0aW1lICogMC40O1xuICAgICAgY29uc3QgbGVuID0gb3V0ZXJSICogKDEuMTUgKyBpbnRlbnNpdHkgKiAwLjM1KTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3gsIGN5LCBjeCArIE1hdGguY29zKGFuZykgKiBsZW4sIGN5ICsgTWF0aC5zaW4oYW5nKSAqIGxlbik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIzNiwgMTY4LCAke2ludGVuc2l0eSAqIDAuNTV9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyMTAsIDkwLCAwKScpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0ICsgaW50ZW5zaXR5ICogNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhhbmcpICogbGVuLCBjeSArIE1hdGguc2luKGFuZykgKiBsZW4pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFydGljbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBwYXJ0aWNsZXM6IFBhcnRpY2xlW10pOiB2b2lkIHtcbiAgICBpZiAocGFydGljbGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcbiAgICBmb3IgKGNvbnN0IHAgb2YgcGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplICogKDAuNSArIDAuNSAqIGFscGhhKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBBc3Ryb2xhYmVSZW5kZXJlcixcbiAgY29tcHV0ZUxheW91dCxcbiAgY29tcHV0ZUhhbmRsZVBvc2l0aW9uLFxuICB2YWx1ZUZyb21Qb2ludGVyLFxuICB0eXBlIERpYWxMYXlvdXQsXG59IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgTGV2ZWxEZWYsIFBhcnRpY2xlLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIHVubG9ja2VkUmluZ0luZGV4OiAwLFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBVaUhvb2tzIHtcbiAgb25TdGF0ZVN5bmM6IChzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QsIGxldmVsOiBMZXZlbERlZiwgdWk6IHtcbiAgICBsb2NrZWRSaW5nczogYm9vbGVhbltdO1xuICAgIGhpbnRPcGVuOiBib29sZWFuO1xuICAgIGZlZWRiYWNrVGV4dDogc3RyaW5nO1xuICAgIGZlZWRiYWNrVHlwZTogJ25ldXRyYWwnIHwgJ2Vycm9yJyB8ICdzdWNjZXNzJztcbiAgICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgfSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIENlbGVzdGlhbERpYWxHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHJlbmRlcmVyID0gbmV3IEFzdHJvbGFiZVJlbmRlcmVyKCk7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuICBwcml2YXRlIGhvb2tzOiBVaUhvb2tzO1xuXG4gIHByaXZhdGUgbGF5b3V0OiBEaWFsTGF5b3V0ID0gY29tcHV0ZUxheW91dCgxMjgwLCA3MjAsICd0aXRsZScpO1xuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgbG9ja2VkUmluZ3M6IGJvb2xlYW5bXSA9IExFVkVMUy5tYXAoKCkgPT4gZmFsc2UpO1xuICBwcml2YXRlIHJpbmdBbmdsZXM6IG51bWJlcltdID0gTEVWRUxTLm1hcCgoXywgaSkgPT4gaSAqIDAuOSk7XG4gIHByaXZhdGUgcmluZ1RhcmdldEFuZ2xlczogbnVtYmVyW10gPSBMRVZFTFMubWFwKChfLCBpKSA9PiBpICogMC45KTtcblxuICBwcml2YXRlIGN1cnJlbnRWYWx1ZSA9IExFVkVMU1swXS5zdGFydFZhbDtcbiAgcHJpdmF0ZSBkaXNwbGF5VmFsdWUgPSBMRVZFTFNbMF0uc3RhcnRWYWw7XG4gIHByaXZhdGUgbGFzdFRpY2tWYWwgPSBMRVZFTFNbMF0uc3RhcnRWYWw7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBhdHRlbXB0c1RoaXNSaW5nID0gMDtcbiAgcHJpdmF0ZSBoaW50VXNlZFRoaXNSaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgaGludE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQgPSAnJztcbiAgcHJpdmF0ZSBmZWVkYmFja1R5cGU6ICduZXV0cmFsJyB8ICdlcnJvcicgfCAnc3VjY2VzcycgPSAnbmV1dHJhbCc7XG5cbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBmbGFyZUludGVuc2l0eSA9IDA7XG4gIHByaXZhdGUgZXJyb3JGbGFzaCA9IDA7XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgYWN0aXZlUG9pbnRlcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZFN0ZXBUaW1lID0gMDtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZENvbmZpcm0gPSBmYWxzZTtcblxuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIGhvb2tzOiBVaUhvb2tzKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgdGhpcy5sb2FkQXNzZXRzKCk7XG4gICAgYXdhaXQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuICAgIHRoaXMucmVnaXN0ZXJQbGF0Zm9ybUF1dG9TYXZlKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEFzc2V0cygpOiB2b2lkIHtcbiAgICBjb25zdCBiZyA9IG5ldyBJbWFnZSgpO1xuICAgIGJnLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvY2VsZXN0aWFsX3NreS5wbmcnO1xuICAgIGNvbnN0IHN1biA9IG5ldyBJbWFnZSgpO1xuICAgIHN1bi5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvc3VuX21lZGFsbGlvbi5wbmcnO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0QXNzZXRzKGJnLCBzdW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PignY2VsZXN0aWFsX2RpYWxfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuYmVzdFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5iZXN0U2NvcmUpKSA6IDA7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IDA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlclBsYXRmb3JtQXV0b1NhdmUoKTogdm9pZCB7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIGNlbGVzdGlhbF9kaWFsX3NhdmU6IHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICAgIHVubG9ja2VkUmluZ0luZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICAgIH0sXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0QmVzdFNjb3JlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2NlbGVzdGlhbF9kaWFsX3NhdmUnLCB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIHVubG9ja2VkUmluZ0luZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgfSk7XG4gIH1cblxuICBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMwMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHcgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgICB0aGlzLmxheW91dCA9IGNvbXB1dGVMYXlvdXQodywgaCwgdGhpcy5zY3JlZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubG9ja2VkUmluZ3NbdGhpcy5sZXZlbEluZGV4XSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgcHggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgICBjb25zdCBweSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuXG4gICAgICAvLyBBbGxvdyBncmFiYmluZyBuZWFyIGhhbmRsZSBvciBhbnl3aGVyZSBvbiB0aGUgZGlhbCBmYWNlXG4gICAgICBjb25zdCBkaXN0Q2VudGVyID0gTWF0aC5oeXBvdChweCAtIHRoaXMubGF5b3V0LmN4LCBweSAtIHRoaXMubGF5b3V0LmN5KTtcbiAgICAgIGNvbnN0IGhhbmRsZSA9IGNvbXB1dGVIYW5kbGVQb3NpdGlvbih0aGlzLmdldExldmVsKCksIHRoaXMuZGlzcGxheVZhbHVlLCB0aGlzLmxheW91dCk7XG4gICAgICBjb25zdCBkaXN0SGFuZGxlID0gTWF0aC5oeXBvdChweCAtIGhhbmRsZS54LCBweSAtIGhhbmRsZS55KTtcblxuICAgICAgaWYgKGRpc3RIYW5kbGUgPD0gNTQgfHwgZGlzdENlbnRlciA8PSB0aGlzLmxheW91dC5vdXRlckJlemVsUiAqIDEuMTUpIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hY3RpdmVQb2ludGVySWQgPSBlLnBvaW50ZXJJZDtcbiAgICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgICB0aGlzLmNhbnZhcy5jbGFzc0xpc3QuYWRkKCdkcmFnZ2luZycpO1xuICAgICAgICB0aGlzLnVwZGF0ZUZyb21Qb2ludGVyKHB4LCBweSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyB8fCBlLnBvaW50ZXJJZCAhPT0gdGhpcy5hY3RpdmVQb2ludGVySWQpIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMudXBkYXRlRnJvbVBvaW50ZXIoZS5jbGllbnRYIC0gcmVjdC5sZWZ0LCBlLmNsaWVudFkgLSByZWN0LnRvcCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmREcmFnID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKGUucG9pbnRlcklkICE9PSB0aGlzLmFjdGl2ZVBvaW50ZXJJZCkgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmFjdGl2ZVBvaW50ZXJJZCA9IG51bGw7XG4gICAgICB0aGlzLmNhbnZhcy5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnZ2luZycpO1xuICAgIH07XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZERyYWcpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RlcFZhbHVlKC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0ZXBWYWx1ZSgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLmxvY2tlZFJpbmdzW3RoaXMubGV2ZWxJbmRleF0pIHtcbiAgICAgICAgICB0aGlzLm5leHRSaW5nKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zdWJtaXQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ2gnIHx8IGUua2V5ID09PSAnSCcpIHtcbiAgICAgICAgdGhpcy50b2dnbGVIaW50KCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZyb21Qb2ludGVyKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldExldmVsKCk7XG4gICAgY29uc3QgdmFsID0gdmFsdWVGcm9tUG9pbnRlcihsdmwsIHB4LCBweSwgdGhpcy5sYXlvdXQpO1xuICAgIHRoaXMuc2V0VmFsdWUodmFsLCB0cnVlKTtcbiAgfVxuXG4gIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubG9ja2VkUmluZ3MgPSBMRVZFTFMubWFwKCgpID0+IGZhbHNlKTtcbiAgICB0aGlzLnNlbGVjdFJpbmcoMCwgZmFsc2UpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHNlbGVjdFJpbmcoaW5kZXg6IG51bWJlciwgcGxheUNsaWNrID0gdHJ1ZSk6IHZvaWQge1xuICAgIGlmIChpbmRleCA8IDAgfHwgaW5kZXggPj0gTEVWRUxTLmxlbmd0aCkgcmV0dXJuO1xuICAgIGlmIChwbGF5Q2xpY2spIHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICB9XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgbHZsID0gTEVWRUxTW2luZGV4XTtcbiAgICB0aGlzLmN1cnJlbnRWYWx1ZSA9IHRoaXMubG9ja2VkUmluZ3NbaW5kZXhdID8gbHZsLnRhcmdldFZhbCA6IGx2bC5zdGFydFZhbDtcbiAgICB0aGlzLmRpc3BsYXlWYWx1ZSA9IHRoaXMuY3VycmVudFZhbHVlO1xuICAgIHRoaXMubGFzdFRpY2tWYWwgPSB0aGlzLmN1cnJlbnRWYWx1ZTtcbiAgICB0aGlzLmF0dGVtcHRzVGhpc1JpbmcgPSAwO1xuICAgIHRoaXMuaGludFVzZWRUaGlzUmluZyA9IGZhbHNlO1xuICAgIHRoaXMuaGludE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IHRoaXMubG9ja2VkUmluZ3NbaW5kZXhdXG4gICAgICA/ICdSaW5nIGFsaWduZWQgaW4gZ29sZGVuIGhhcm1vbnkuJ1xuICAgICAgOiAnJztcbiAgICB0aGlzLmZlZWRiYWNrVHlwZSA9IHRoaXMubG9ja2VkUmluZ3NbaW5kZXhdID8gJ3N1Y2Nlc3MnIDogJ25ldXRyYWwnO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH1cblxuICBzZXRWYWx1ZSh2YWw6IG51bWJlciwgZnJvbVVzZXIgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZFJpbmdzW3RoaXMubGV2ZWxJbmRleF0pIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldExldmVsKCk7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KGx2bC5taW5WYWwsIE1hdGgubWluKGx2bC5tYXhWYWwsIE1hdGgucm91bmQodmFsIC8gbHZsLnN0ZXApICogbHZsLnN0ZXApKTtcbiAgICBpZiAoY2xhbXBlZCAhPT0gdGhpcy5jdXJyZW50VmFsdWUpIHtcbiAgICAgIHRoaXMuY3VycmVudFZhbHVlID0gY2xhbXBlZDtcbiAgICAgIGlmIChmcm9tVXNlciAmJiBNYXRoLmFicyhjbGFtcGVkIC0gdGhpcy5sYXN0VGlja1ZhbCkgPj0gKGx2bC51bml0ID09PSAnXHUwMEIwJyA/IDIgOiAxKSkge1xuICAgICAgICB0aGlzLmxhc3RUaWNrVmFsID0gY2xhbXBlZDtcbiAgICAgICAgY29uc3Qgbm9ybSA9IChjbGFtcGVkIC0gbHZsLm1pblZhbCkgLyBNYXRoLm1heCgxLCBsdmwubWF4VmFsIC0gbHZsLm1pblZhbCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUdlYXJUaWNrKG5vcm0pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZmVlZGJhY2tUeXBlID09PSAnZXJyb3InKSB7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gJyc7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tUeXBlID0gJ25ldXRyYWwnO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jVWkoKTtcbiAgICB9XG4gIH1cblxuICBzdGVwVmFsdWUoZGlyOiAtMSB8IDEpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxvY2tlZFJpbmdzW3RoaXMubGV2ZWxJbmRleF0pIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRMZXZlbCgpO1xuICAgIHRoaXMuc2V0VmFsdWUodGhpcy5jdXJyZW50VmFsdWUgKyBkaXIgKiBsdmwuc3RlcCwgdHJ1ZSk7XG4gIH1cblxuICB0b2dnbGVIaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLmhpbnRPcGVuID0gIXRoaXMuaGludE9wZW47XG4gICAgaWYgKHRoaXMuaGludE9wZW4pIHRoaXMuaGludFVzZWRUaGlzUmluZyA9IHRydWU7XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBzdWJtaXQoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRMZXZlbCgpO1xuICAgIGlmICh0aGlzLmxvY2tlZFJpbmdzW3RoaXMubGV2ZWxJbmRleF0pIHtcbiAgICAgIHRoaXMubmV4dFJpbmcoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyh0aGlzLmN1cnJlbnRWYWx1ZSAtIGx2bC50YXJnZXRWYWwpO1xuICAgIGlmIChkaWZmIDw9IGx2bC50b2xlcmFuY2UpIHtcbiAgICAgIC8vIEV4YWN0IGxvY2shXG4gICAgICB0aGlzLmN1cnJlbnRWYWx1ZSA9IGx2bC50YXJnZXRWYWw7XG4gICAgICB0aGlzLmRpc3BsYXlWYWx1ZSA9IGx2bC50YXJnZXRWYWw7XG4gICAgICB0aGlzLmxvY2tlZFJpbmdzW3RoaXMubGV2ZWxJbmRleF0gPSB0cnVlO1xuICAgICAgdGhpcy5yaW5nVGFyZ2V0QW5nbGVzW3RoaXMubGV2ZWxJbmRleF0gPSAtTWF0aC5QSSAqIDAuNTsgLy8gQWxpZ24gcGxhbmV0YXJ5IHBpcCB0byB6ZW5pdGghXG5cbiAgICAgIGNvbnN0IGJhc2VQdHMgPSB0aGlzLmF0dGVtcHRzVGhpc1JpbmcgPT09IDAgPyAyNTAgOiB0aGlzLmF0dGVtcHRzVGhpc1JpbmcgPT09IDEgPyAxODAgOiAxMjA7XG4gICAgICBjb25zdCBoaW50UGVuYWx0eSA9IHRoaXMuaGludFVzZWRUaGlzUmluZyA/IDMwIDogMDtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IE1hdGgubWF4KDgwLCBiYXNlUHRzIC0gaGludFBlbmFsdHkpO1xuICAgICAgdGhpcy5zY29yZSArPSBlYXJuZWQ7XG4gICAgICB0aGlzLnBlcnNpc3RCZXN0U2NvcmUoKTtcblxuICAgICAgdGhpcy5mbGFyZUludGVuc2l0eSA9IDEuMDtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5CdXJzdCgpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxOCk7XG5cbiAgICAgIGNvbnN0IGFsbExvY2tlZCA9IHRoaXMubG9ja2VkUmluZ3MuZXZlcnkoQm9vbGVhbik7XG4gICAgICBpZiAoYWxsTG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVZpY3RvcnkoKTtcbiAgICAgICAgdGhpcy5mZWVkYmFja1RleHQgPSBgR3JhbmQgQWxpZ25tZW50ISArJHtlYXJuZWR9IHB0cyBcdTIwMTQgQWxsIDcgcmluZ3MgbG9ja2VkIWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlSaW5nTG9jaygpO1xuICAgICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IGAke2x2bC5yaW5nUm9tYW59ICgke2x2bC5wbGFuZXROYW1lfSkgbG9ja2VkISArJHtlYXJuZWR9IHB0c2A7XG4gICAgICB9XG4gICAgICB0aGlzLmZlZWRiYWNrVHlwZSA9ICdzdWNjZXNzJztcbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV3JvbmcgYXR0ZW1wdDogbWVjaGFuaWNhbCBzbmFwLWJhY2shXG4gICAgICB0aGlzLmF0dGVtcHRzVGhpc1JpbmcgKz0gMTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNuYXBCYWNrKCk7XG4gICAgICB0aGlzLmVycm9yRmxhc2ggPSAxLjA7XG4gICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKFsxMiwgMzUsIDEyXSk7XG4gICAgICAvLyBHZW50bHkgc25hcCByaW5nIGJhY2sgdG93YXJkIHN0YXJ0VmFsIHNvIHBsYXllciByZS1tZWFzdXJlc1xuICAgICAgdGhpcy5jdXJyZW50VmFsdWUgPSBsdmwuc3RhcnRWYWw7XG4gICAgICB0aGlzLmxhc3RUaWNrVmFsID0gbHZsLnN0YXJ0VmFsO1xuICAgICAgdGhpcy5mZWVkYmFja1RleHQgPVxuICAgICAgICBkaWZmIDw9IDEwXG4gICAgICAgICAgPyAnQ2xvc2UgY2FsaWJyYXRpb25cdTIwMTRyaW5nIHNuYXBwZWQgYmFjay4gUmUtY2hlY2sgdGhlIHRoZW9yZW0uJ1xuICAgICAgICAgIDogJ0FsaWdubWVudCBtaXNtYXRjaFx1MjAxNHJpbmcgc25hcHBlZCBiYWNrLiBVc2UgSGludCBmb3IgdGhlIHJ1bGUuJztcbiAgICAgIHRoaXMuZmVlZGJhY2tUeXBlID0gJ2Vycm9yJztcbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgbmV4dFJpbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgY29uc3QgYWxsTG9ja2VkID0gdGhpcy5sb2NrZWRSaW5ncy5ldmVyeShCb29sZWFuKTtcbiAgICBpZiAoYWxsTG9ja2VkKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnBlcnNpc3RCZXN0U2NvcmUoKTtcbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIEFkdmFuY2UgdG8gbmV4dCB1bmxvY2tlZCByaW5nXG4gICAgZm9yIChsZXQgb2Zmc2V0ID0gMTsgb2Zmc2V0IDw9IExFVkVMUy5sZW5ndGg7IG9mZnNldCsrKSB7XG4gICAgICBjb25zdCBpZHggPSAodGhpcy5sZXZlbEluZGV4ICsgb2Zmc2V0KSAlIExFVkVMUy5sZW5ndGg7XG4gICAgICBpZiAoIXRoaXMubG9ja2VkUmluZ3NbaWR4XSkge1xuICAgICAgICB0aGlzLnNlbGVjdFJpbmcoaWR4LCBmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduR29sZGVuQnVyc3QoKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHJhZGl1czogUiB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoaSAvIDQyKSAqIE1hdGguUEkgKiAyICsgTWF0aC5yYW5kb20oKSAqIDAuMjtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDE0NTtcbiAgICAgIGNvbnN0IHN0YXJ0UiA9IFIgKiAoMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjY1KTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZykgKiBzdGFydFIsXG4gICAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYW5nKSAqIHN0YXJ0UixcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC43LFxuICAgICAgICBtYXhMaWZlOiAxLjYsXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAzLjIsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjZmZmNWNmJyA6ICcjZjRjODViJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBkTGVmdCA9IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZDtcbiAgICBjb25zdCBkUmlnaHQgPSBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQ7XG4gICAgY29uc3QgY29uZmlybSA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuXG4gICAgaWYgKHRoaXMudGltZSAtIHRoaXMubGFzdEdhbWVwYWRTdGVwVGltZSA+IDAuMDgpIHtcbiAgICAgIGlmIChheGlzWCA8IC0wLjQ1IHx8IGRMZWZ0KSB7XG4gICAgICAgIHRoaXMuc3RlcFZhbHVlKC0xKTtcbiAgICAgICAgdGhpcy5sYXN0R2FtZXBhZFN0ZXBUaW1lID0gdGhpcy50aW1lO1xuICAgICAgfSBlbHNlIGlmIChheGlzWCA+IDAuNDUgfHwgZFJpZ2h0KSB7XG4gICAgICAgIHRoaXMuc3RlcFZhbHVlKDEpO1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkU3RlcFRpbWUgPSB0aGlzLnRpbWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChjb25maXJtICYmICF0aGlzLnByZXZHYW1lcGFkQ29uZmlybSkge1xuICAgICAgaWYgKHRoaXMubG9ja2VkUmluZ3NbdGhpcy5sZXZlbEluZGV4XSkge1xuICAgICAgICB0aGlzLm5leHRSaW5nKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN1Ym1pdCgpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnByZXZHYW1lcGFkQ29uZmlybSA9IGNvbmZpcm07XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG5cbiAgICAvLyBTbW9vdGggc3ByaW5nL2Vhc2luZyBmb3IgaGFuZGxlIHZhbHVlIChpbmNsdWRpbmcgc25hcC1iYWNrIHJlY29pbCEpXG4gICAgY29uc3QgbGVycFNwZWVkID0gdGhpcy5pc0RyYWdnaW5nID8gMjQgOiAxMTtcbiAgICB0aGlzLmRpc3BsYXlWYWx1ZSArPSAodGhpcy5jdXJyZW50VmFsdWUgLSB0aGlzLmRpc3BsYXlWYWx1ZSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiBsZXJwU3BlZWQpO1xuXG4gICAgLy8gQ29uY2VudHJpYyBwbGFuZXRhcnkgcmluZyBtb3Rpb25cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucmluZ0FuZ2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMubG9ja2VkUmluZ3NbaV0pIHtcbiAgICAgICAgY29uc3QgZGlmZiA9IHRoaXMucmluZ1RhcmdldEFuZ2xlc1tpXSAtIHRoaXMucmluZ0FuZ2xlc1tpXTtcbiAgICAgICAgdGhpcy5yaW5nQW5nbGVzW2ldICs9IGRpZmYgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA1LjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZGlyID0gaSAlIDIgPT09IDAgPyAxIDogLTE7XG4gICAgICAgIHRoaXMucmluZ0FuZ2xlc1tpXSArPSBkaXIgKiAoMC4wOCArIGkgKiAwLjAxNSkgKiBjbGFtcGVkRHQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZmxhcmVJbnRlbnNpdHkgPiAwKSB7XG4gICAgICB0aGlzLmZsYXJlSW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5mbGFyZUludGVuc2l0eSAtIGNsYW1wZWREdCAqIDAuODUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5lcnJvckZsYXNoID4gMCkge1xuICAgICAgdGhpcy5lcnJvckZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5lcnJvckZsYXNoIC0gY2xhbXBlZER0ICogMi4yKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWREdDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZER0O1xuICAgICAgcC52eCAqPSBNYXRoLnBvdygwLjI1LCBjbGFtcGVkRHQpO1xuICAgICAgcC52eSAqPSBNYXRoLnBvdygwLjI1LCBjbGFtcGVkRHQpO1xuICAgICAgcC5saWZlIC09IGNsYW1wZWREdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLmN0eCwgdGhpcy5sYXlvdXQsIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBsZXZlbDogdGhpcy5nZXRMZXZlbCgpLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbG9ja2VkUmluZ3M6IHRoaXMubG9ja2VkUmluZ3MsXG4gICAgICBkaXNwbGF5VmFsdWU6IHRoaXMuZGlzcGxheVZhbHVlLFxuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgZmxhcmVJbnRlbnNpdHk6IHRoaXMuZmxhcmVJbnRlbnNpdHksXG4gICAgICBlcnJvckZsYXNoOiB0aGlzLmVycm9yRmxhc2gsXG4gICAgICBpc0RyYWdnaW5nOiB0aGlzLmlzRHJhZ2dpbmcsXG4gICAgICBpc0N1cnJlbnRMb2NrZWQ6IHRoaXMubG9ja2VkUmluZ3NbdGhpcy5sZXZlbEluZGV4XSxcbiAgICAgIHBhcnRpY2xlczogdGhpcy5wYXJ0aWNsZXMsXG4gICAgICByaW5nQW5nbGVzOiB0aGlzLnJpbmdBbmdsZXMsXG4gICAgfSk7XG4gIH1cblxuICBnZXRMZXZlbCgpOiBMZXZlbERlZiB7XG4gICAgcmV0dXJuIExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICB9XG5cbiAgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgcmluZ0NvdW50OiBMRVZFTFMubGVuZ3RoLFxuICAgICAgbG9ja2VkQ291bnQ6IHRoaXMubG9ja2VkUmluZ3MuZmlsdGVyKEJvb2xlYW4pLmxlbmd0aCxcbiAgICAgIGN1cnJlbnRWYWx1ZTogdGhpcy5jdXJyZW50VmFsdWUsXG4gICAgICB0YXJnZXRWYWx1ZTogdGhpcy5nZXRMZXZlbCgpLnRhcmdldFZhbCxcbiAgICAgIGlzUmluZ0xvY2tlZDogdGhpcy5sb2NrZWRSaW5nc1t0aGlzLmxldmVsSW5kZXhdLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGRpYWxWYWx1ZTogdGhpcy5jdXJyZW50VmFsdWUsXG4gICAgICAgIHJpbmdJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNVaSgpOiB2b2lkIHtcbiAgICB0aGlzLmhvb2tzLm9uU3RhdGVTeW5jKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpLCB0aGlzLmdldExldmVsKCksIHtcbiAgICAgIGxvY2tlZFJpbmdzOiB0aGlzLmxvY2tlZFJpbmdzLFxuICAgICAgaGludE9wZW46IHRoaXMuaGludE9wZW4sXG4gICAgICBmZWVkYmFja1RleHQ6IHRoaXMuZmVlZGJhY2tUZXh0LFxuICAgICAgZmVlZGJhY2tUeXBlOiB0aGlzLmZlZWRiYWNrVHlwZSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgQ2VsZXN0aWFsRGlhbEdhbWUgfSBmcm9tICcuL2dhbWUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgc2VyaWYgaWYgZm9udCBBUEkgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIGNvbnN0IGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IGh1ZFdvcmtzcGFjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd29ya3NwYWNlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHZpY3RvcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0IGh1ZFJpbmdOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJpbmctbnVtJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBjb25zdCByaW5nUHJvZ3Jlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmluZy1wcm9ncmVzcycpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0IHBhbmVsUmluZ05hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtcmluZy1uYW1lJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHBhbmVsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgY29uc3QgcGFuZWxQcm9tcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtcHJvbXB0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHJlYWRvdXRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LWxhYmVsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHJlYWRvdXRWYWx1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LXZhbHVlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IGhpbnRCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1ib3gnKSBhcyBIVE1MRWxlbWVudDtcbiAgY29uc3QgZmVlZGJhY2tMaW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWxpbmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgY29uc3QgY29udHJvbFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLXRpcCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0bkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgYnRuQWxpZ24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFsaWduJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0bkRlYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGVjJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0bkluYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taW5jJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3QgdmljU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHZpY0Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLWJlc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgY29uc3QgdmljUmluZ3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLXJpbmdzJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgaGludCBjb3B5XG4gIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gIGNvbnRyb2xUaXAudGV4dENvbnRlbnQgPSBpc1RvdWNoXG4gICAgPyAnRHJhZyB0aGUgZ2xvd2luZyBicmFzcyBoYW5kbGUgb24gdGhlIGRpYWwsIG9yIHRhcCBcdTIyMTIgLyArIHRvIGZpbmUtdHVuZS4nXG4gICAgOiAnRHJhZyB0aGUgZ2xvd2luZyBicmFzcyBoYW5kbGUgb24gdGhlIGRpYWwsIG9yIHVzZSBcdTIyMTIgLyArLCBBcnJvd3MsIGFuZCBFbnRlci4nO1xuXG4gIC8vIEJ1aWxkIHJpbmcgcHJvZ3Jlc3MgcGlwc1xuICBjb25zdCBwaXBCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG4gIExFVkVMUy5mb3JFYWNoKChsdmwsIGlkeCkgPT4ge1xuICAgIGNvbnN0IHBpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIHBpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgcGlwLmNsYXNzTmFtZSA9ICdyaW5nLXBpcCc7XG4gICAgcGlwLnRleHRDb250ZW50ID0gYCR7aWR4ICsgMX1gO1xuICAgIHBpcC50aXRsZSA9IGAke2x2bC5yaW5nUm9tYW59OiAke2x2bC5wbGFuZXROYW1lfWA7XG4gICAgcGlwLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGAke2x2bC5yaW5nUm9tYW59ICR7bHZsLnBsYW5ldE5hbWV9YCk7XG4gICAgcmluZ1Byb2dyZXNzLmFwcGVuZENoaWxkKHBpcCk7XG4gICAgcGlwQnV0dG9ucy5wdXNoKHBpcCk7XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgQ2VsZXN0aWFsRGlhbEdhbWUoY2FudmFzLCB7XG4gICAgb25TdGF0ZVN5bmM6IChzbmFwLCBsZXZlbCwgdWkpID0+IHtcbiAgICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBodWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIGlzUGxheWluZyk7XG4gICAgICBodWRXb3Jrc3BhY2UuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIGlzUGxheWluZyk7XG4gICAgICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgICAgdmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgICBodWRSaW5nTnVtLnRleHRDb250ZW50ID0gYCR7c25hcC5sZXZlbEluZGV4ICsgMX0gLyAke3NuYXAucmluZ0NvdW50fWA7XG4gICAgICBodWRTY29yZS50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9YDtcblxuICAgICAgcGlwQnV0dG9ucy5mb3JFYWNoKChwaXAsIGlkeCkgPT4ge1xuICAgICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaWR4ID09PSBzbmFwLmxldmVsSW5kZXgpO1xuICAgICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgdWkubG9ja2VkUmluZ3NbaWR4XSk7XG4gICAgICB9KTtcblxuICAgICAgcGFuZWxSaW5nTmFtZS50ZXh0Q29udGVudCA9IGAke2xldmVsLnJpbmdSb21hbn0gXHUwMEI3ICR7bGV2ZWwucGxhbmV0TmFtZX1gO1xuICAgICAgcGFuZWxUaXRsZS50ZXh0Q29udGVudCA9IGxldmVsLnRpdGxlO1xuICAgICAgcGFuZWxQcm9tcHQuaW5uZXJIVE1MID0gbGV2ZWwucHJvbXB0SHRtbDtcbiAgICAgIHJlYWRvdXRMYWJlbC50ZXh0Q29udGVudCA9IGxldmVsLnJlYWRvdXRMYWJlbDtcbiAgICAgIHJlYWRvdXRWYWx1ZS50ZXh0Q29udGVudCA9IGAke3NuYXAuY3VycmVudFZhbHVlfSR7bGV2ZWwudW5pdH1gO1xuXG4gICAgICBoaW50Qm94LnRleHRDb250ZW50ID0gbGV2ZWwuaGludFRleHQ7XG4gICAgICBoaW50Qm94LmNsYXNzTGlzdC50b2dnbGUoJ29wZW4nLCB1aS5oaW50T3Blbik7XG4gICAgICBidG5IaW50LnRleHRDb250ZW50ID0gdWkuaGludE9wZW4gPyAnSGlkZSBIaW50JyA6ICdIaW50JztcblxuICAgICAgZmVlZGJhY2tMaW5lLnRleHRDb250ZW50ID0gdWkuZmVlZGJhY2tUZXh0O1xuICAgICAgZmVlZGJhY2tMaW5lLmNsYXNzTmFtZSA9IHVpLmZlZWRiYWNrVHlwZSA9PT0gJ25ldXRyYWwnID8gJycgOiB1aS5mZWVkYmFja1R5cGU7XG5cbiAgICAgIGNvbnN0IGFsbExvY2tlZCA9IHVpLmxvY2tlZFJpbmdzLmV2ZXJ5KEJvb2xlYW4pO1xuICAgICAgaWYgKHNuYXAuaXNSaW5nTG9ja2VkKSB7XG4gICAgICAgIGJ0bkFsaWduLnRleHRDb250ZW50ID0gYWxsTG9ja2VkID8gJ0NvbXBsZXRlIEFsaWdubWVudCcgOiAnTmV4dCBSaW5nIFx1MjE5Mic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBidG5BbGlnbi50ZXh0Q29udGVudCA9ICdBbGlnbiBSaW5nJztcbiAgICAgIH1cblxuICAgICAgYnRuRGVjLmRpc2FibGVkID0gc25hcC5pc1JpbmdMb2NrZWQ7XG4gICAgICBidG5JbmMuZGlzYWJsZWQgPSBzbmFwLmlzUmluZ0xvY2tlZDtcblxuICAgICAgdmljU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG4gICAgICB2aWNCZXN0LnRleHRDb250ZW50ID0gYCR7dWkuYmVzdFNjb3JlfWA7XG4gICAgICB2aWNSaW5ncy50ZXh0Q29udGVudCA9IGAke3NuYXAubG9ja2VkQ291bnR9IC8gJHtzbmFwLnJpbmdDb3VudH1gO1xuXG4gICAgICBidG5NdXRlLnRleHRDb250ZW50ID0gZ2FtZS5pc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJztcbiAgICB9LFxuICB9KTtcblxuICBhd2FpdCBnYW1lLmluaXQoKTtcblxuICAvLyBXaXJlIGJ1dHRvbnNcbiAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnN0YXJ0R2FtZSgpKTtcbiAgYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS5zdGFydEdhbWUoKSk7XG4gIGJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgY29uc3QgbXV0ZWQgPSBnYW1lLnRvZ2dsZU11dGUoKTtcbiAgICBidG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJztcbiAgfSk7XG4gIGJ0bkhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnRvZ2dsZUhpbnQoKSk7XG4gIGJ0bkFsaWduLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGlmIChnYW1lLmdldFN0YXRlU25hcHNob3QoKS5pc1JpbmdMb2NrZWQpIHtcbiAgICAgIGdhbWUubmV4dFJpbmcoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FtZS5zdWJtaXQoKTtcbiAgICB9XG4gIH0pO1xuICBidG5EZWMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnN0ZXBWYWx1ZSgtMSkpO1xuICBidG5JbmMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnN0ZXBWYWx1ZSgxKSk7XG5cbiAgcGlwQnV0dG9ucy5mb3JFYWNoKChwaXAsIGlkeCkgPT4ge1xuICAgIHBpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmIChnYW1lLmdldFN0YXRlU25hcHNob3QoKS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBnYW1lLnNlbGVjdFJpbmcoaWR4KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvcGxheXRlc3QgaGFuZGxlIG9uIHdpbmRvdy5nYW1lXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBnYW1lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbWUuc3RlcChkdCk7XG4gICAgICB9XG4gICAgICBnYW1lLnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnJlc3VtZSgpO1xuICAgIH0sXG4gICAgc2V0VmFsdWUodmFsOiBudW1iZXIpIHtcbiAgICAgIGdhbWUuc2V0VmFsdWUodmFsLCBmYWxzZSk7XG4gICAgfSxcbiAgICBzdWJtaXQoKSB7XG4gICAgICByZXR1cm4gZ2FtZS5zdWJtaXQoKTtcbiAgICB9LFxuICAgIG5leHRSaW5nKCkge1xuICAgICAgZ2FtZS5uZXh0UmluZygpO1xuICAgIH0sXG4gIH07XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgZnVuY3Rpb24gZnJhbWUobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IChub3cgLSBsYXN0VGltZSkgLyAxMDAwO1xuICAgIGxhc3RUaW1lID0gbm93O1xuICAgIGdhbWUuc3RlcChkdCk7XG4gICAgZ2FtZS5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQUVPLE1BQU0sU0FBcUI7QUFBQSxJQUNoQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsVUFDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLE1BQ2QsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLFFBQ04sY0FBYztBQUFBLFFBQ2QsWUFBWTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsVUFDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLE1BQ2QsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLFFBQ04sZ0JBQWdCO0FBQUEsUUFDaEIsY0FBYztBQUFBLFFBQ2QsWUFBWTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FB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
