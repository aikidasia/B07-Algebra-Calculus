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
    bgm: "assets/audio/bgm_architect.mp3",
    click: "assets/audio/click.wav",
    toggle: "assets/audio/toggle.wav",
    tick: "assets/audio/tick.wav",
    light_on: "assets/audio/light_on.wav",
    success: "assets/audio/success.wav",
    gap_draft: "assets/audio/gap_draft.wav",
    penalty: "assets/audio/penalty.wav",
    victory: "assets/audio/victory.wav"
  };
  var SoundController = class {
    manager;
    loading = false;
    ready = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "radial_canopy_drafter_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async unlockAndStartBgm() {
      try {
        await this.manager.unlock();
        if (!this.ready && !this.loading) {
          this.loading = true;
          await this.manager.load(TRACKS);
          this.ready = true;
          this.loading = false;
        }
        if (this.ready && !this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
        this.loading = false;
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    safePlay(key, opts) {
      if (!this.ready) return;
      this.manager.playSfx(key, opts);
    }
    playClick() {
      this.safePlay("click", { volume: 0.55, jitter: 0.04 });
    }
    playToggle() {
      this.safePlay("toggle", { volume: 0.65 });
    }
    playTick() {
      this.safePlay("tick", { volume: 0.32, jitter: 0.06, minGapMs: 45 });
    }
    playLightOn() {
      this.safePlay("light_on", { volume: 0.5, jitter: 0.05, minGapMs: 65 });
    }
    playSuccess() {
      this.safePlay("success", { volume: 0.78 });
    }
    playGapDraft() {
      this.safePlay("gap_draft", { volume: 0.8 });
    }
    playPenalty() {
      this.safePlay("penalty", { volume: 0.72 });
    }
    playVictory() {
      this.safePlay("victory", { volume: 0.85 });
    }
  };

  // src/orders.ts
  var PENALTY_PER_OVER_BUDGET_DEG = 15;
  var BASE_ORDER_POINTS = 250;
  var PERFECT_BONUS_POINTS = 50;
  var MIN_RADIUS = 20;
  var MAX_RADIUS = 60;
  var MIN_ANGLE_DEG = 15;
  var MAX_ANGLE_DEG = 210;
  var ORDERS = [
    {
      id: 1,
      code: "ORD-101",
      title: "North Concourse Railing",
      client: "Metro Bowl Authority",
      bayStartDeg: -90,
      targetRadius: 40,
      targetAngleDeg: 90,
      givenUnit: "deg",
      orderType: "arc",
      budgetLimitDeg: 95,
      initialRadius: 30,
      initialAngleDeg: 60,
      description: "Draft curved outer-wall railing along the north rim."
    },
    {
      id: 2,
      code: "ORD-102",
      title: "East Sun-Shade Canopy",
      client: "Solstice Arena Group",
      bayStartDeg: 0,
      targetRadius: 30,
      targetAngleDeg: 60,
      givenUnit: "deg",
      orderType: "sector",
      budgetLimitDeg: 65,
      initialRadius: 42,
      initialAngleDeg: 90,
      description: "Draft wedge-shaped roof shading over the east deck."
    },
    {
      id: 3,
      code: "ORD-103",
      title: "West Pavilion Railing",
      client: "Civic Dome Partners",
      bayStartDeg: 60,
      targetRadius: 36,
      targetAngleDeg: 60,
      // pi/3 rad
      givenUnit: "rad",
      orderType: "arc",
      budgetLimitDeg: 65,
      initialRadius: 28,
      initialAngleDeg: 45,
      description: "Convert radian spec to draft curved perimeter railing."
    },
    {
      id: 4,
      code: "ORD-104",
      title: "South VIP Roof Wedge",
      client: "Apex Skybox Trust",
      bayStartDeg: 120,
      targetRadius: 40,
      targetAngleDeg: 45,
      // pi/4 rad
      givenUnit: "rad",
      orderType: "sector",
      budgetLimitDeg: 50,
      initialRadius: 50,
      initialAngleDeg: 75,
      description: "Size the translucent roof canopy panel for VIP seating."
    },
    {
      id: 5,
      code: "ORD-105",
      title: "Press Box Canopy & Rail",
      client: "Meridian Broadcast Co.",
      bayStartDeg: 165,
      targetRadius: 30,
      targetAngleDeg: 120,
      givenUnit: "deg",
      orderType: "both",
      budgetLimitDeg: 125,
      initialRadius: 40,
      initialAngleDeg: 90,
      description: "Deliver both outer railing (s) and roof shading (A)."
    },
    {
      id: 6,
      code: "ORD-106",
      title: "Grandstand Arcade Span",
      client: "Harbor Athletic Board",
      bayStartDeg: 285,
      targetRadius: 48,
      targetAngleDeg: 120,
      // 2pi/3 rad
      givenUnit: "rad",
      orderType: "both",
      budgetLimitDeg: 125,
      initialRadius: 36,
      initialAngleDeg: 90,
      description: "High-span radian order requiring exact arc & sector specs."
    },
    {
      id: 7,
      code: "ORD-107",
      title: "Broadcast Tower Wing",
      client: "Skyline Sports Guild",
      bayStartDeg: -45,
      targetRadius: 44,
      targetAngleDeg: 135,
      // 3pi/4 rad
      givenUnit: "rad",
      orderType: "both",
      budgetLimitDeg: 140,
      initialRadius: 34,
      initialAngleDeg: 90,
      description: "Wide 3\u03C0/4 rad wing \u2014 watch the angular budget cap."
    },
    {
      id: 8,
      code: "ORD-108",
      title: "Championship Crown Arch",
      client: "Grand Coliseum Board",
      bayStartDeg: 90,
      targetRadius: 50,
      targetAngleDeg: 150,
      givenUnit: "deg",
      orderType: "both",
      budgetLimitDeg: 155,
      initialRadius: 38,
      initialAngleDeg: 105,
      description: "Final signature arch completing the illuminated ring."
    }
  ];
  function degToRad(deg) {
    return deg * Math.PI / 180;
  }
  function calcArcLength(radius, angleDeg) {
    return radius * degToRad(angleDeg);
  }
  function calcSectorArea(radius, angleDeg) {
    return 0.5 * radius * radius * degToRad(angleDeg);
  }
  function round1(n) {
    return Math.round(n * 10) / 10;
  }
  var SYMBOLIC_RADIANS = {
    15: "\u03C0/12",
    30: "\u03C0/6",
    45: "\u03C0/4",
    60: "\u03C0/3",
    75: "5\u03C0/12",
    90: "\u03C0/2",
    105: "7\u03C0/12",
    120: "2\u03C0/3",
    135: "3\u03C0/4",
    150: "5\u03C0/6",
    165: "11\u03C0/12",
    180: "\u03C0",
    195: "13\u03C0/12",
    210: "7\u03C0/6"
  };
  function formatRadianSymbolic(angleDeg) {
    const rounded = Math.round(angleDeg);
    const exact = SYMBOLIC_RADIANS[rounded];
    const numeric = degToRad(angleDeg).toFixed(2);
    if (exact) {
      return `${exact} rad (${numeric})`;
    }
    return `${numeric} rad`;
  }
  function formatRadianShort(angleDeg) {
    const rounded = Math.round(angleDeg);
    const exact = SYMBOLIC_RADIANS[rounded];
    if (exact) {
      return `${exact} rad`;
    }
    return `${degToRad(angleDeg).toFixed(2)} rad`;
  }
  function formatAngle(angleDeg, unit, compact = false) {
    if (unit === "deg") {
      return `${Math.round(angleDeg)}\xB0`;
    }
    return compact ? formatRadianShort(angleDeg) : formatRadianSymbolic(angleDeg);
  }
  function formatOrderScope(orderType) {
    if (orderType === "arc") return "Outer-Wall Railing (Arc Length s)";
    if (orderType === "sector") return "Roof Shading (Sector Area A)";
    return "Railing (s) + Roof Shading (A)";
  }
  function generateBidChips(radius, angleDeg, kind, seed) {
    const exactArc = round1(calcArcLength(radius, angleDeg));
    const exactSector = round1(calcSectorArea(radius, angleDeg));
    let exactVal;
    let confusedVal;
    let alt1Val;
    let alt2Val;
    if (kind === "arc") {
      exactVal = exactArc;
      confusedVal = exactSector;
      alt1Val = round1(exactArc * 2);
      alt2Val = round1(Math.max(5, exactArc * 0.5));
    } else {
      exactVal = exactSector;
      confusedVal = exactArc;
      alt1Val = round1(exactSector * 2);
      alt2Val = round1(exactSector * 0.65);
    }
    const seen = /* @__PURE__ */ new Set([exactVal]);
    const ensureUnique = (val, fallbackDelta) => {
      let v = round1(val);
      while (seen.has(v) || v <= 0) {
        v = round1(v + fallbackDelta);
      }
      seen.add(v);
      return v;
    };
    const cConfused = ensureUnique(confusedVal, 12.5);
    const cAlt1 = ensureUnique(alt1Val, 15.2);
    const cAlt2 = ensureUnique(alt2Val, 8.4);
    const unitSuffix = kind === "arc" ? " m" : " m\xB2";
    const chips = [
      { label: `${exactVal.toFixed(1)}${unitSuffix}`, value: exactVal, kind: "exact" },
      { label: `${cConfused.toFixed(1)}${unitSuffix}`, value: cConfused, kind: "confused" },
      { label: `${cAlt1.toFixed(1)}${unitSuffix}`, value: cAlt1, kind: "deg_as_rad" },
      { label: `${cAlt2.toFixed(1)}${unitSuffix}`, value: cAlt2, kind: "off_radius" }
    ];
    let s = seed * 2654435761 + radius * 31 + angleDeg * 17 >>> 0;
    for (let i = chips.length - 1; i > 0; i--) {
      s = s * 1664525 + 1013904223 >>> 0;
      const j = s % (i + 1);
      const tmp = chips[i];
      chips[i] = chips[j];
      chips[j] = tmp;
    }
    return chips;
  }
  function isCloseEnough(entered, target, relTol = 0.03, absTol = 0.8) {
    if (!Number.isFinite(entered)) return false;
    const diff = Math.abs(entered - target);
    return diff <= Math.max(absTol, Math.abs(target) * relTol);
  }
  function calculateRank(score, maxPossible) {
    const ratio = score / Math.max(1, maxPossible);
    if (ratio >= 0.92) return "S";
    if (ratio >= 0.78) return "A";
    if (ratio >= 0.6) return "B";
    return "C";
  }

  // src/renderer.ts
  var NUM_STADIUM_LIGHTS = 16;
  var StadiumRenderer = class {
    canvas;
    ctx;
    width = 800;
    height = 600;
    dpr = 1;
    cx = 400;
    cy = 300;
    maxStadiumPx = 220;
    time = 0;
    lights = [];
    particles = [];
    draftStreaks = [];
    onLightIgnited;
    roofGap = {
      active: false,
      timer: 0,
      maxTimer: 3.4,
      confusedArcSector: false,
      gapSeverity: 0.7,
      message: ""
    };
    constructor(canvas, onLightIgnited) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D canvas context");
      this.ctx = ctx;
      this.onLightIgnited = onLightIgnited;
      this.initLights();
      this.initDraftStreaks();
    }
    initLights() {
      this.lights = [];
      for (let i = 0; i < NUM_STADIUM_LIGHTS; i++) {
        this.lights.push({
          index: i,
          angleRad: i / NUM_STADIUM_LIGHTS * Math.PI * 2 - Math.PI / 2,
          lit: false,
          intensity: 0,
          igniteDelay: 0
        });
      }
    }
    initDraftStreaks() {
      this.draftStreaks = [];
      for (let i = 0; i < 18; i++) {
        this.draftStreaks.push({
          angleOffset: (i + 0.5) / 18,
          radialProgress: i * 0.19 % 1,
          speed: 0.55 + i % 5 * 0.12,
          length: 0.16 + i % 3 * 0.05,
          alpha: 0.65 + i % 4 * 0.08
        });
      }
    }
    resetLights() {
      for (const l of this.lights) {
        l.lit = false;
        l.intensity = 0;
        l.igniteDelay = 0;
      }
      this.particles = [];
      this.roofGap.active = false;
      this.roofGap.timer = 0;
    }
    resize() {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect ? rect.width : window.innerWidth));
      const h = Math.max(220, Math.floor(rect ? rect.height : window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      const topSafe = h < 450 ? 28 : 42;
      const bottomSafe = 24;
      const availH = h - topSafe - bottomSafe;
      const availW = w - 36;
      this.cx = w * 0.5;
      this.cy = topSafe + availH * 0.52;
      this.maxStadiumPx = Math.max(78, Math.min(availW, availH) * 0.43);
    }
    radiusMetersToPx(meters) {
      const t = (meters - MIN_RADIUS) / (MAX_RADIUS - MIN_RADIUS);
      return this.maxStadiumPx * (0.46 + t * 0.52);
    }
    pxToRadiusMeters(px) {
      const norm = (px / this.maxStadiumPx - 0.46) / 0.52;
      const raw = MIN_RADIUS + norm * (MAX_RADIUS - MIN_RADIUS);
      const snapped = Math.round(raw / 2) * 2;
      return Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, snapped));
    }
    getHandlePositions(order, radius, angleDeg) {
      const startRad = degToRad(order.bayStartDeg);
      const sweepRad = degToRad(angleDeg);
      const midRad = startRad + sweepRad * 0.5;
      const endRad = startRad + sweepRad;
      const rPx = this.radiusMetersToPx(radius);
      return {
        radiusHandle: {
          x: this.cx + Math.cos(midRad) * rPx,
          y: this.cy + Math.sin(midRad) * rPx
        },
        angleHandle: {
          x: this.cx + Math.cos(endRad) * rPx,
          y: this.cy + Math.sin(endRad) * rPx
        }
      };
    }
    hitTestHandle(clientX, clientY, order, radius, angleDeg) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const { radiusHandle, angleHandle } = this.getHandlePositions(order, radius, angleDeg);
      const hitRadius = 26;
      const dAngle = Math.hypot(x - angleHandle.x, y - angleHandle.y);
      if (dAngle <= hitRadius) return "angle";
      const dRadius = Math.hypot(x - radiusHandle.x, y - radiusHandle.y);
      if (dRadius <= hitRadius) return "radius";
      return "none";
    }
    pointerToRadius(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const dist = Math.hypot(x - this.cx, y - this.cy);
      return this.pxToRadiusMeters(dist);
    }
    pointerToAngleDeg(clientX, clientY, bayStartDeg) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const ptrDeg = Math.atan2(y - this.cy, x - this.cx) * 180 / Math.PI;
      let delta = (ptrDeg - bayStartDeg) % 360;
      if (delta < 0) delta += 360;
      if (delta > 300) delta = MIN_ANGLE_DEG;
      const snapped = Math.round(delta / 5) * 5;
      return Math.max(MIN_ANGLE_DEG, Math.min(MAX_ANGLE_DEG, snapped));
    }
    triggerCompletionCelebration(order, radius, angleDeg, completedCount) {
      this.roofGap.active = false;
      this.roofGap.timer = 0;
      const startRad = degToRad(order.bayStartDeg);
      const sweepRad = degToRad(angleDeg);
      const rPx = this.radiusMetersToPx(radius);
      const innerPx = this.maxStadiumPx * 0.34;
      for (let i = 0; i < 18; i++) {
        const a = startRad + Math.random() * sweepRad;
        const dist = innerPx + Math.random() * (rPx - innerPx);
        const px = this.cx + Math.cos(a) * dist;
        const py = this.cy + Math.sin(a) * dist;
        this.particles.push({
          x: px,
          y: py,
          vx: (Math.random() - 0.5) * 26,
          vy: -(48 + Math.random() * 56),
          size: i < 11 ? 14 + Math.random() * 6 : 4 + Math.random() * 4,
          alpha: 1,
          life: 0,
          maxLife: 1.45 + Math.random() * 0.75,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 10 + Math.random() * 14,
          kind: i < 11 ? "check" : "spark"
        });
      }
      const targetLitCount = Math.min(NUM_STADIUM_LIGHTS, completedCount * 2);
      const unlit = this.lights.filter((l) => !l.lit);
      const midRad = startRad + sweepRad * 0.5;
      unlit.sort((a, b) => {
        const da = Math.abs(Math.atan2(Math.sin(a.angleRad - midRad), Math.cos(a.angleRad - midRad)));
        const db = Math.abs(Math.atan2(Math.sin(b.angleRad - midRad), Math.cos(b.angleRad - midRad)));
        return da - db;
      });
      const toIgnite = Math.max(2, targetLitCount - (NUM_STADIUM_LIGHTS - unlit.length));
      for (let i = 0; i < Math.min(toIgnite, unlit.length); i++) {
        unlit[i].lit = true;
        unlit[i].igniteDelay = i * 0.16;
      }
    }
    triggerRoofGap(confusedArcSector, message) {
      this.roofGap = {
        active: true,
        timer: 4.2,
        maxTimer: 4.2,
        confusedArcSector,
        gapSeverity: confusedArcSector ? 1 : 0.65,
        message
      };
    }
    clearRoofGap() {
      this.roofGap.active = false;
      this.roofGap.timer = 0;
    }
    update(dt) {
      this.time += dt;
      for (const light of this.lights) {
        if (light.lit) {
          if (light.igniteDelay > 0) {
            light.igniteDelay -= dt;
            if (light.igniteDelay <= 0) {
              light.igniteDelay = 0;
              this.onLightIgnited?.();
            }
          } else if (light.intensity < 1) {
            light.intensity = Math.min(1, light.intensity + dt * 3.2);
          }
        }
      }
      if (this.roofGap.active) {
        this.roofGap.timer = Math.max(0, this.roofGap.timer - dt);
        for (const s of this.draftStreaks) {
          s.radialProgress = (s.radialProgress + dt * s.speed) % 1;
        }
        if (this.roofGap.timer <= 0) {
          this.roofGap.active = false;
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += (p.vx + Math.sin(this.time * 4 + p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.vy *= 0.985;
        const progress = p.life / p.maxLife;
        p.alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
      }
    }
    render(state, activeOrder, hoveredHandle) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBlueprintBackdrop(ctx);
      this.drawAerialStadiumBase(ctx);
      if (state.screen === "title") {
        this.drawTitleAttractWedge(ctx);
      } else {
        for (const w of state.completedWedges) {
          this.drawCompletedWedge(ctx, w.bayStartDeg, w.radius, w.angleDeg, w.orderType);
        }
        if (activeOrder && state.screen === "playing") {
          this.drawActiveDraftWedge(ctx, state, activeOrder, hoveredHandle);
        }
      }
      this.drawStadiumLights(ctx, state.screen === "title");
      this.drawParticles(ctx);
      this.drawBlueprintAnnotations(ctx, state);
      ctx.restore();
    }
    drawBlueprintBackdrop(ctx) {
      const grad = ctx.createRadialGradient(
        this.cx,
        this.cy,
        this.maxStadiumPx * 0.15,
        this.cx,
        this.cy,
        Math.max(this.width, this.height) * 0.78
      );
      grad.addColorStop(0, "#12253e");
      grad.addColorStop(0.6, "#0c1829");
      grad.addColorStop(1, "#07101c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      const minorStep = 24;
      const majorStep = minorStep * 4;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = this.cx % minorStep; x < this.width; x += minorStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = this.cy % minorStep; y < this.height; y += minorStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.11)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = this.cx % majorStep; x < this.width; x += majorStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = this.cy % majorStep; y < this.height; y += majorStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(this.cx - this.maxStadiumPx * 1.18, this.cy);
      ctx.lineTo(this.cx + this.maxStadiumPx * 1.18, this.cy);
      ctx.moveTo(this.cx, this.cy - this.maxStadiumPx * 1.18);
      ctx.lineTo(this.cx, this.cy + this.maxStadiumPx * 1.18);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawAerialStadiumBase(ctx) {
      const outerR = this.maxStadiumPx * 1.03;
      const concourseR = this.maxStadiumPx * 0.96;
      const midTierR = this.maxStadiumPx * 0.68;
      const innerBowlR = this.maxStadiumPx * 0.42;
      const pitchR = this.maxStadiumPx * 0.31;
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, outerR + 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(3, 8, 18, 0.55)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = "#142336";
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 2;
      ctx.stroke();
      const ringRadii = [0.96, 0.86, 0.77, 0.68, 0.58, 0.5, 0.42];
      ringRadii.forEach((factor, idx) => {
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, this.maxStadiumPx * factor, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 0 || idx === 3 || idx === 6 ? "rgba(125, 211, 252, 0.30)" : "rgba(148, 163, 184, 0.14)";
        ctx.lineWidth = idx === 0 ? 1.5 : 1;
        ctx.stroke();
      });
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(this.cx + Math.cos(a) * innerBowlR, this.cy + Math.sin(a) * innerBowlR);
        ctx.lineTo(this.cx + Math.cos(a) * concourseR, this.cy + Math.sin(a) * concourseR);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.setLineDash([3, 4]);
      for (const rM of [20, 30, 40, 50, 60]) {
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, this.radiusMetersToPx(rM), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, innerBowlR, 0, Math.PI * 2);
      ctx.fillStyle = "#0e2030";
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, pitchR, 0, Math.PI * 2);
      const turfGrad = ctx.createRadialGradient(this.cx, this.cy, 4, this.cx, this.cy, pitchR);
      turfGrad.addColorStop(0, "#134e4a");
      turfGrad.addColorStop(1, "#0d3636");
      ctx.fillStyle = turfGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(110, 231, 183, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      const fieldW = pitchR * 1.28;
      const fieldH = pitchR * 0.84;
      ctx.strokeStyle = "rgba(167, 243, 208, 0.35)";
      ctx.lineWidth = 1;
      ctx.strokeRect(this.cx - fieldW * 0.5, this.cy - fieldH * 0.5, fieldW, fieldH);
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy - fieldH * 0.5);
      ctx.lineTo(this.cx, this.cy + fieldH * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, pitchR * 0.22, 0, Math.PI * 2);
      ctx.stroke();
      const tickInner = outerR + 3;
      for (let deg = 0; deg < 360; deg += 15) {
        const a = degToRad(deg - 90);
        const isMajor = deg % 45 === 0;
        const tickOuter = outerR + (isMajor ? 11 : 6);
        ctx.strokeStyle = isMajor ? "rgba(125, 211, 252, 0.5)" : "rgba(148, 163, 184, 0.25)";
        ctx.lineWidth = isMajor ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(this.cx + Math.cos(a) * tickInner, this.cy + Math.sin(a) * tickInner);
        ctx.lineTo(this.cx + Math.cos(a) * tickOuter, this.cy + Math.sin(a) * tickOuter);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, midTierR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(226, 232, 240, 0.08)";
      ctx.stroke();
      ctx.restore();
    }
    drawTitleAttractWedge(ctx) {
      const sweepDeg = 75 + Math.sin(this.time * 0.8) * 25;
      const startDeg = -90 + this.time * 18;
      const startRad = degToRad(startDeg);
      const endRad = degToRad(startDeg + sweepDeg);
      const rPx = this.radiusMetersToPx(46 + Math.sin(this.time * 1.1) * 6);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
      ctx.closePath();
      const grad = ctx.createRadialGradient(this.cx, this.cy, 10, this.cx, this.cy, rPx);
      grad.addColorStop(0, "rgba(56, 189, 248, 0.08)");
      grad.addColorStop(0.7, "rgba(56, 189, 248, 0.28)");
      grad.addColorStop(1, "rgba(125, 211, 252, 0.45)");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
      ctx.stroke();
      this.drawCompletedWedge(ctx, startDeg + 155, 42, 65, "both");
      ctx.restore();
    }
    drawCompletedWedge(ctx, bayStartDeg, radius, angleDeg, orderType) {
      const startRad = degToRad(bayStartDeg);
      const endRad = degToRad(bayStartDeg + angleDeg);
      const rPx = this.radiusMetersToPx(radius);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
      ctx.closePath();
      ctx.fillStyle = orderType === "arc" ? "rgba(52, 211, 153, 0.12)" : "rgba(52, 211, 153, 0.24)";
      ctx.fill();
      ctx.strokeStyle = "rgba(110, 231, 183, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, rPx, startRad, endRad);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = orderType === "sector" ? 2 : 3.5;
      ctx.stroke();
      ctx.restore();
    }
    drawActiveDraftWedge(ctx, state, order, hoveredHandle) {
      const startRad = degToRad(order.bayStartDeg);
      const sweepRad = degToRad(state.angleDeg);
      const endRad = startRad + sweepRad;
      const budgetRad = startRad + degToRad(order.budgetLimitDeg);
      const rPx = this.radiusMetersToPx(state.radius);
      const overBudget = state.angleDeg > order.budgetLimitDeg;
      ctx.save();
      const budgetRayR = this.maxStadiumPx * 1.07;
      ctx.strokeStyle = overBudget ? "rgba(248, 113, 113, 0.85)" : "rgba(251, 191, 36, 0.42)";
      ctx.lineWidth = overBudget ? 2 : 1.3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(
        this.cx + Math.cos(budgetRad) * budgetRayR,
        this.cy + Math.sin(budgetRad) * budgetRayR
      );
      ctx.stroke();
      ctx.setLineDash([]);
      const mainEndRad = overBudget ? budgetRad : endRad;
      if (this.roofGap.active) {
        this.drawFracturedRoofGapWedge(ctx, startRad, endRad, rPx);
      } else {
        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.arc(this.cx, this.cy, rPx, startRad, mainEndRad);
        ctx.closePath();
        const wedgeGrad = ctx.createRadialGradient(this.cx, this.cy, 8, this.cx, this.cy, rPx);
        if (order.orderType === "arc") {
          wedgeGrad.addColorStop(0, "rgba(56, 189, 248, 0.06)");
          wedgeGrad.addColorStop(1, "rgba(56, 189, 248, 0.22)");
        } else {
          wedgeGrad.addColorStop(0, "rgba(56, 189, 248, 0.14)");
          wedgeGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.34)");
          wedgeGrad.addColorStop(1, "rgba(125, 211, 252, 0.48)");
        }
        ctx.fillStyle = wedgeGrad;
        ctx.fill();
        const numRibs = Math.max(2, Math.round(state.angleDeg / 20));
        ctx.strokeStyle = "rgba(186, 230, 253, 0.32)";
        ctx.lineWidth = 1;
        for (let i = 1; i < numRibs; i++) {
          const ribA = startRad + i / numRibs * (mainEndRad - startRad);
          ctx.beginPath();
          ctx.moveTo(this.cx, this.cy);
          ctx.lineTo(this.cx + Math.cos(ribA) * rPx, this.cy + Math.sin(ribA) * rPx);
          ctx.stroke();
        }
      }
      if (overBudget && !this.roofGap.active) {
        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.arc(this.cx, this.cy, rPx, budgetRad, endRad);
        ctx.closePath();
        ctx.fillStyle = "rgba(239, 68, 68, 0.36)";
        ctx.fill();
        ctx.strokeStyle = "#f87171";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, rPx, budgetRad, endRad);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(186, 230, 253, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(this.cx + Math.cos(startRad) * rPx, this.cy + Math.sin(startRad) * rPx);
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(this.cx + Math.cos(endRad) * rPx, this.cy + Math.sin(endRad) * rPx);
      ctx.stroke();
      if (!this.roofGap.active) {
        ctx.save();
        const highlightArc = order.orderType === "arc" || order.orderType === "both";
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, rPx, startRad, mainEndRad);
        ctx.strokeStyle = highlightArc ? "#fbbf24" : "#38bdf8";
        ctx.lineWidth = highlightArc ? 5.5 : 3;
        ctx.shadowColor = highlightArc ? "rgba(251, 191, 36, 0.75)" : "rgba(56, 189, 248, 0.65)";
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.restore();
        if (highlightArc) {
          const posts = Math.max(3, Math.round(state.angleDeg / 12));
          ctx.fillStyle = "#fef3c7";
          for (let i = 0; i <= posts; i++) {
            const pa = startRad + i / posts * (mainEndRad - startRad);
            ctx.beginPath();
            ctx.arc(this.cx + Math.cos(pa) * rPx, this.cy + Math.sin(pa) * rPx, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      const thetaArcR = Math.min(44, rPx * 0.34);
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, thetaArcR, startRad, endRad);
      ctx.strokeStyle = overBudget ? "#f87171" : "#fde68a";
      ctx.lineWidth = 2;
      ctx.stroke();
      const midRad = startRad + sweepRad * 0.5;
      const labelAngleR = thetaArcR + 18;
      const ax = this.cx + Math.cos(midRad) * labelAngleR;
      const ay = this.cy + Math.sin(midRad) * labelAngleR;
      this.drawCalloutPill(
        ctx,
        ax,
        ay,
        `\u03B8 = ${formatAngle(state.angleDeg, state.unit, true)}`,
        overBudget ? "#ef4444" : "#fde68a"
      );
      const rLabelDist = rPx * 0.62;
      const perpRad = startRad - Math.PI * 0.5;
      const rx = this.cx + Math.cos(startRad) * rLabelDist + Math.cos(perpRad) * 24;
      const ry = this.cy + Math.sin(startRad) * rLabelDist + Math.sin(perpRad) * 24;
      this.drawCalloutPill(ctx, rx, ry, `r = ${state.radius}m`, "#7dd3fc");
      if (overBudget && !this.roofGap.active) {
        const overDeg = Math.round(state.angleDeg - order.budgetLimitDeg);
        const overMid = (budgetRad + endRad) * 0.5;
        const ox = this.cx + Math.cos(overMid) * (rPx + 26);
        const oy = this.cy + Math.sin(overMid) * (rPx + 26);
        this.drawCalloutPill(ctx, ox, oy, `+${overDeg}\xB0 OVER BUDGET`, "#fca5a5", "#7f1d1d");
      }
      const { radiusHandle, angleHandle } = this.getHandlePositions(order, state.radius, state.angleDeg);
      this.drawDragHandle(ctx, radiusHandle.x, radiusHandle.y, "r", "#38bdf8", hoveredHandle === "radius");
      this.drawDragHandle(ctx, angleHandle.x, angleHandle.y, "\u03B8", "#fbbf24", hoveredHandle === "angle");
      ctx.restore();
    }
    drawFracturedRoofGapWedge(ctx, startRad, endRad, rPx) {
      const panels = 4;
      const totalSweep = endRad - startRad;
      const gapFraction = 0.24 * this.roofGap.gapSeverity;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 10);
      for (let i = 0; i < panels; i++) {
        const pStart = startRad + i / panels * totalSweep + totalSweep / panels * (gapFraction * 0.5);
        const pEnd = startRad + (i + 1) / panels * totalSweep - totalSweep / panels * (gapFraction * 0.5);
        const panelR = rPx * (i % 2 === 0 ? 0.94 : 1.04);
        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.arc(this.cx, this.cy, panelR, pStart, pEnd);
        ctx.closePath();
        ctx.fillStyle = "rgba(248, 113, 113, 0.28)";
        ctx.fill();
        ctx.strokeStyle = "rgba(252, 165, 165, 0.85)";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        if (i < panels - 1) {
          const gapAngle = startRad + (i + 1) / panels * totalSweep;
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + pulse * 0.35})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(this.cx + Math.cos(gapAngle) * (this.maxStadiumPx * 0.36), this.cy + Math.sin(gapAngle) * (this.maxStadiumPx * 0.36));
          ctx.lineTo(this.cx + Math.cos(gapAngle) * (rPx * 1.05), this.cy + Math.sin(gapAngle) * (rPx * 1.05));
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      for (const s of this.draftStreaks) {
        const a = startRad + s.angleOffset * totalSweep;
        const rStart = rPx * (1.06 - s.radialProgress * 0.68);
        const rEnd = Math.max(this.maxStadiumPx * 0.22, rStart - rPx * s.length);
        const wobble = Math.sin(this.time * 9 + s.angleOffset * 18) * 0.04;
        ctx.strokeStyle = `rgba(224, 242, 254, ${s.alpha * (1 - s.radialProgress * 0.5)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.cx + Math.cos(a) * rStart, this.cy + Math.sin(a) * rStart);
        ctx.quadraticCurveTo(
          this.cx + Math.cos(a + wobble) * ((rStart + rEnd) * 0.5),
          this.cy + Math.sin(a + wobble) * ((rStart + rEnd) * 0.5),
          this.cx + Math.cos(a) * rEnd,
          this.cy + Math.sin(a) * rEnd
        );
        ctx.stroke();
      }
      const midRad = (startRad + endRad) * 0.5;
      const gx = this.cx + Math.cos(midRad) * (rPx * 0.72);
      const gy = this.cy + Math.sin(midRad) * (rPx * 0.72);
      this.drawCalloutPill(ctx, gx, gy, "ROOF GAP \u2014 DRAFT LEAK", "#fef2f2", "#b91c1c");
    }
    drawDragHandle(ctx, x, y, glyph, color, active) {
      ctx.save();
      const rad = active ? 13 : 10.5;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fillStyle = "#091322";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = active ? 3 : 2.2;
      ctx.shadowColor = color;
      ctx.shadowBlur = active ? 12 : 6;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.font = '700 11px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(glyph, x, y + 0.5);
      ctx.restore();
    }
    drawCalloutPill(ctx, x, y, text, textColor, bgColor = "rgba(9, 18, 32, 0.88)") {
      ctx.save();
      ctx.font = '700 11px "SpaceMono", monospace';
      const metrics = ctx.measureText(text);
      const padX = 7;
      const boxW = metrics.width + padX * 2;
      const boxH = 20;
      const clampedX = Math.max(boxW * 0.5 + 8, Math.min(this.width - boxW * 0.5 - 8, x));
      const clampedY = Math.max(boxH * 0.5 + 48, Math.min(this.height - boxH * 0.5 - 24, y));
      ctx.fillStyle = bgColor;
      ctx.strokeStyle = textColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(clampedX - boxW * 0.5, clampedY - boxH * 0.5, boxW, boxH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, clampedX, clampedY + 0.5);
      ctx.restore();
    }
    drawStadiumLights(ctx, attractMode) {
      const towerR = this.maxStadiumPx * 1.03;
      for (const light of this.lights) {
        const lx = this.cx + Math.cos(light.angleRad) * towerR;
        const ly = this.cy + Math.sin(light.angleRad) * towerR;
        const attractGlow = attractMode ? 0.28 + 0.22 * Math.sin(this.time * 2.2 + light.index * 0.6) : 0;
        const intensity = attractMode ? attractGlow : light.intensity;
        if (intensity > 0.02) {
          ctx.save();
          const inwardAngle = light.angleRad + Math.PI;
          const coneLen = this.maxStadiumPx * 0.72;
          const spread = 0.24;
          const coneGrad = ctx.createRadialGradient(lx, ly, 2, lx, ly, coneLen);
          coneGrad.addColorStop(0, `rgba(254, 249, 195, ${0.42 * intensity})`);
          coneGrad.addColorStop(0.5, `rgba(253, 224, 71, ${0.15 * intensity})`);
          coneGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.arc(lx, ly, coneLen, inwardAngle - spread, inwardAngle + spread);
          ctx.closePath();
          ctx.fillStyle = coneGrad;
          ctx.fill();
          const halo = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18);
          halo.addColorStop(0, `rgba(255, 251, 235, ${0.95 * intensity})`);
          halo.addColorStop(0.45, `rgba(250, 204, 21, ${0.45 * intensity})`);
          halo.addColorStop(1, "rgba(250, 204, 21, 0)");
          ctx.beginPath();
          ctx.arc(lx, ly, 18, 0, Math.PI * 2);
          ctx.fillStyle = halo;
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = intensity > 0.2 ? "#fef08a" : "#334155";
        ctx.fill();
        ctx.strokeStyle = intensity > 0.2 ? "#facc15" : "#64748b";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    drawParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        if (p.kind === "check") {
          const r = p.size * 0.72;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(6, 78, 59, 0.85)";
          ctx.fill();
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(p.x - r * 0.42, p.y + r * 0.02);
          ctx.lineTo(p.x - r * 0.1, p.y + r * 0.36);
          ctx.lineTo(p.x + r * 0.45, p.y - r * 0.34);
          ctx.strokeStyle = "#6ee7b7";
          ctx.lineWidth = 2.4;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = "#a7f3d0";
          ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
        }
        ctx.restore();
      }
    }
    drawBlueprintAnnotations(ctx, state) {
      const litCount = this.lights.filter((l) => l.lit).length;
      ctx.save();
      ctx.font = '400 11px "SpaceMono", monospace';
      ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        `AERIAL STADIUM PLAN  |  FLOODLIGHTS: ${litCount}/${NUM_STADIUM_LIGHTS}`,
        16,
        this.height - 12
      );
      if (state.screen === "playing" && this.width >= 520) {
        ctx.textAlign = "right";
        ctx.fillStyle = "rgba(125, 211, 252, 0.65)";
        ctx.fillText("DRAG r / \u03B8 HANDLES OR USE CONSOLE", this.width - 16, this.height - 12);
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestRank: "C",
    ordersCompletedBest: 0
  };
  function getEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element #${id}`);
    return el;
  }
  var RadialCanopyGame = class {
    state;
    renderer;
    sound;
    saveData = { ...DEFAULT_SAVE };
    paused = false;
    rafId = 0;
    lastTs = 0;
    draggingHandle = "none";
    hoveredHandle = "none";
    // DOM references
    canvas;
    titleOverlay;
    endOverlay;
    consolePanel;
    hudScore;
    hudIntegrity;
    hudOrder;
    muteBtn;
    titleBestEl;
    // Order ticket DOM
    ticketCode;
    ticketTitle;
    ticketClient;
    ticketRadius;
    ticketAngle;
    ticketScope;
    ticketBudget;
    // Calibrator DOM
    radiusSlider;
    radiusValue;
    angleSlider;
    angleValue;
    unitToggleBtn;
    conversionPill;
    budgetBarFill;
    budgetStatusText;
    // Spec inputs DOM
    arcFieldGroup;
    arcInputEl;
    arcChipsEl;
    sectorFieldGroup;
    sectorInputEl;
    sectorChipsEl;
    formulaDrawer;
    formulaToggleBtn;
    // Feedback & Submit DOM
    feedbackBox;
    feedbackTitle;
    feedbackDetail;
    submitBtn;
    // End screen DOM
    endBadge;
    endTitle;
    endSubtitle;
    endRank;
    endScore;
    endBest;
    endOrders;
    endPerfect;
    endPenalties;
    endLights;
    constructor() {
      this.canvas = getEl("stadium-canvas");
      this.titleOverlay = getEl("title-overlay");
      this.endOverlay = getEl("end-overlay");
      this.consolePanel = getEl("drafting-console");
      this.hudScore = getEl("hud-score");
      this.hudIntegrity = getEl("hud-integrity");
      this.hudOrder = getEl("hud-order");
      this.muteBtn = getEl("mute-btn");
      this.titleBestEl = getEl("title-best");
      this.ticketCode = getEl("ticket-code");
      this.ticketTitle = getEl("ticket-title");
      this.ticketClient = getEl("ticket-client");
      this.ticketRadius = getEl("ticket-radius");
      this.ticketAngle = getEl("ticket-angle");
      this.ticketScope = getEl("ticket-scope");
      this.ticketBudget = getEl("ticket-budget");
      this.radiusSlider = getEl("radius-slider");
      this.radiusValue = getEl("radius-value");
      this.angleSlider = getEl("angle-slider");
      this.angleValue = getEl("angle-value");
      this.unitToggleBtn = getEl("unit-toggle-btn");
      this.conversionPill = getEl("conversion-pill");
      this.budgetBarFill = getEl("budget-bar-fill");
      this.budgetStatusText = getEl("budget-status-text");
      this.arcFieldGroup = getEl("arc-field-group");
      this.arcInputEl = getEl("arc-input");
      this.arcChipsEl = getEl("arc-chips");
      this.sectorFieldGroup = getEl("sector-field-group");
      this.sectorInputEl = getEl("sector-input");
      this.sectorChipsEl = getEl("sector-chips");
      this.formulaDrawer = getEl("formula-drawer");
      this.formulaToggleBtn = getEl("formula-toggle-btn");
      this.feedbackBox = getEl("feedback-box");
      this.feedbackTitle = getEl("feedback-title");
      this.feedbackDetail = getEl("feedback-detail");
      this.submitBtn = getEl("submit-btn");
      this.endBadge = getEl("end-badge");
      this.endTitle = getEl("end-title");
      this.endSubtitle = getEl("end-subtitle");
      this.endRank = getEl("end-rank");
      this.endScore = getEl("end-score");
      this.endBest = getEl("end-best");
      this.endOrders = getEl("end-orders");
      this.endPerfect = getEl("end-perfect");
      this.endPenalties = getEl("end-penalties");
      this.sound = new SoundController();
      this.renderer = new StadiumRenderer(this.canvas, () => {
        this.sound.playLightOn();
      });
      this.state = this.createInitialState();
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateSave();
      this.renderer.resize();
      this.syncUI();
      this.startLoop();
    }
    createInitialState() {
      const first = ORDERS[0];
      return {
        screen: "title",
        endOutcome: "none",
        score: 0,
        highScore: this.saveData.highScore,
        lives: 5,
        maxLives: 5,
        orderIndex: 0,
        totalOrders: ORDERS.length,
        unit: first.givenUnit,
        radius: first.initialRadius,
        angleDeg: first.initialAngleDeg,
        arcInput: "",
        sectorInput: "",
        totalBudgetPenalties: 0,
        perfectOrders: 0,
        roofGapsTriggered: 0,
        completedWedges: [],
        feedback: {
          status: "none",
          title: "",
          detail: "",
          pointsDelta: 0,
          budgetPenalty: 0,
          overBudgetDeg: 0,
          confusedArcSector: false
        },
        awaitingNextOrder: false,
        muted: this.sound.isMuted(),
        showFormulaHelp: false,
        player: {
          x: 0,
          y: 0,
          radius: first.initialRadius,
          angleDeg: first.initialAngleDeg,
          unit: first.givenUnit
        }
      };
    }
    async hydrateSave() {
      try {
        const raw = await loadState("radial_canopy_save", DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            schemaVersion: 1,
            highScore: Number.isFinite(raw.highScore) ? raw.highScore : 0,
            bestRank: typeof raw.bestRank === "string" ? raw.bestRank : "C",
            ordersCompletedBest: Number.isFinite(raw.ordersCompletedBest) ? raw.ordersCompletedBest : 0
          };
          this.state.highScore = this.saveData.highScore;
          this.syncTitleBest();
        }
      } catch {
      }
    }
    async persistHighScore() {
      const maxPossible = ORDERS.length * (BASE_ORDER_POINTS + PERFECT_BONUS_POINTS);
      const rank = calculateRank(this.state.score, maxPossible);
      const completed = this.state.completedWedges.length;
      let changed = false;
      if (this.state.score > this.saveData.highScore) {
        this.saveData.highScore = this.state.score;
        this.saveData.bestRank = rank;
        changed = true;
      }
      if (completed > this.saveData.ordersCompletedBest) {
        this.saveData.ordersCompletedBest = completed;
        changed = true;
      }
      this.state.highScore = this.saveData.highScore;
      if (changed) {
        try {
          await saveState("radial_canopy_save", this.saveData);
        } catch {
        }
      }
    }
    syncTitleBest() {
      if (this.saveData.highScore > 0) {
        this.titleBestEl.textContent = `BEST COMMISSION: ${this.saveData.highScore} PTS (RANK ${this.saveData.bestRank})`;
        this.titleBestEl.hidden = false;
      } else {
        this.titleBestEl.hidden = true;
      }
    }
    getCurrentOrder() {
      if (this.state.orderIndex < 0 || this.state.orderIndex >= ORDERS.length) return null;
      return ORDERS[this.state.orderIndex];
    }
    startGame() {
      void this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.renderer.resetLights();
      this.state = this.createInitialState();
      this.state.screen = "playing";
      this.state.highScore = this.saveData.highScore;
      this.loadOrder(0);
      this.syncUI();
      this.renderer.resize();
    }
    loadOrder(index) {
      const order = ORDERS[index];
      if (!order) return;
      this.state.orderIndex = index;
      this.state.unit = order.givenUnit;
      this.state.radius = order.initialRadius;
      this.state.angleDeg = order.initialAngleDeg;
      this.state.arcInput = "";
      this.state.sectorInput = "";
      this.state.awaitingNextOrder = false;
      this.state.feedback = {
        status: "none",
        title: "",
        detail: "",
        pointsDelta: 0,
        budgetPenalty: 0,
        overBudgetDeg: 0,
        confusedArcSector: false
      };
      this.syncPlayerMirror();
      this.renderer.clearRoofGap();
      this.arcInputEl.value = "";
      this.sectorInputEl.value = "";
      this.rebuildBidChips();
      this.syncUI();
    }
    syncPlayerMirror() {
      this.state.player = {
        x: this.state.radius,
        y: this.state.angleDeg,
        radius: this.state.radius,
        angleDeg: this.state.angleDeg,
        unit: this.state.unit
      };
    }
    setDraft(radius, angleDeg) {
      const nextR = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, Math.round(radius / 2) * 2));
      const nextA = Math.max(MIN_ANGLE_DEG, Math.min(MAX_ANGLE_DEG, Math.round(angleDeg / 5) * 5));
      const changed = nextR !== this.state.radius || nextA !== this.state.angleDeg;
      this.state.radius = nextR;
      this.state.angleDeg = nextA;
      this.syncPlayerMirror();
      if (changed) {
        this.sound.playTick();
        if (this.state.feedback.status !== "none" && !this.state.awaitingNextOrder) {
          this.state.feedback.status = "none";
          this.renderer.clearRoofGap();
        }
        this.rebuildBidChips();
        this.syncUI();
      }
    }
    toggleUnit() {
      void this.sound.unlockAndStartBgm();
      this.sound.playToggle();
      this.state.unit = this.state.unit === "deg" ? "rad" : "deg";
      this.syncPlayerMirror();
      this.syncUI();
    }
    rebuildBidChips() {
      const order = this.getCurrentOrder();
      if (!order) return;
      const needsArc = order.orderType === "arc" || order.orderType === "both";
      const needsSector = order.orderType === "sector" || order.orderType === "both";
      if (needsArc) {
        const chips = generateBidChips(this.state.radius, this.state.angleDeg, "arc", order.id * 11);
        this.arcChipsEl.innerHTML = "";
        for (const chip of chips) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "bid-chip";
          btn.textContent = chip.label;
          btn.dataset.value = chip.value.toFixed(1);
          if (this.state.arcInput === chip.value.toFixed(1)) {
            btn.classList.add("selected");
          }
          btn.addEventListener("click", () => {
            void this.sound.unlockAndStartBgm();
            this.sound.playClick();
            this.state.arcInput = chip.value.toFixed(1);
            this.arcInputEl.value = this.state.arcInput;
            this.highlightSelectedChip(this.arcChipsEl, this.state.arcInput);
          });
          this.arcChipsEl.appendChild(btn);
        }
      }
      if (needsSector) {
        const chips = generateBidChips(this.state.radius, this.state.angleDeg, "sector", order.id * 19 + 7);
        this.sectorChipsEl.innerHTML = "";
        for (const chip of chips) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "bid-chip";
          btn.textContent = chip.label;
          btn.dataset.value = chip.value.toFixed(1);
          if (this.state.sectorInput === chip.value.toFixed(1)) {
            btn.classList.add("selected");
          }
          btn.addEventListener("click", () => {
            void this.sound.unlockAndStartBgm();
            this.sound.playClick();
            this.state.sectorInput = chip.value.toFixed(1);
            this.sectorInputEl.value = this.state.sectorInput;
            this.highlightSelectedChip(this.sectorChipsEl, this.state.sectorInput);
          });
          this.sectorChipsEl.appendChild(btn);
        }
      }
    }
    highlightSelectedChip(container, val) {
      const buttons = container.querySelectorAll(".bid-chip");
      buttons.forEach((b) => {
        b.classList.toggle("selected", b.dataset.value === val.trim());
      });
    }
    submitCurrentOrder() {
      void this.sound.unlockAndStartBgm();
      if (this.state.screen !== "playing") return;
      if (this.state.awaitingNextOrder) {
        this.advanceOrder();
        return;
      }
      const order = this.getCurrentOrder();
      if (!order) return;
      const r = this.state.radius;
      const thetaDeg = this.state.angleDeg;
      const expectedArc = round1(calcArcLength(r, thetaDeg));
      const expectedSector = round1(calcSectorArea(r, thetaDeg));
      const needsArc = order.orderType === "arc" || order.orderType === "both";
      const needsSector = order.orderType === "sector" || order.orderType === "both";
      const enteredArc = parseFloat(this.arcInputEl.value.trim());
      const enteredSector = parseFloat(this.sectorInputEl.value.trim());
      this.state.arcInput = this.arcInputEl.value.trim();
      this.state.sectorInput = this.sectorInputEl.value.trim();
      if (needsArc && !Number.isFinite(enteredArc) || needsSector && !Number.isFinite(enteredSector)) {
        this.sound.playPenalty();
        this.state.feedback = {
          status: "geometry_mismatch",
          title: "INCOMPLETE BLUEPRINT SPEC",
          detail: "Enter or tap a blueprint bid for every ordered measurement before submitting.",
          pointsDelta: 0,
          budgetPenalty: 0,
          overBudgetDeg: 0,
          confusedArcSector: false
        };
        this.syncUI();
        return;
      }
      const radiusMatch = Math.abs(r - order.targetRadius) <= 0.1;
      const angleMatch = Math.abs(thetaDeg - order.targetAngleDeg) <= 0.1;
      const overBudgetDeg = Math.max(0, Math.round(thetaDeg - order.budgetLimitDeg));
      const budgetPenalty = overBudgetDeg * PENALTY_PER_OVER_BUDGET_DEG;
      if (!radiusMatch || !angleMatch) {
        if (overBudgetDeg > 0) {
          this.sound.playPenalty();
          this.state.score = Math.max(0, this.state.score - budgetPenalty);
          this.state.totalBudgetPenalties += budgetPenalty;
          this.state.feedback = {
            status: "budget_warning",
            title: `BOARD BUDGET PENALTY (-${budgetPenalty} PTS)`,
            detail: `Drafted ${thetaDeg}\xB0 exceeds the ${order.budgetLimitDeg}\xB0 limit by ${overBudgetDeg}\xB0 (-${PENALTY_PER_OVER_BUDGET_DEG} pts/\xB0). Adjust r to ${order.targetRadius}m and \u03B8 to ${formatAngle(order.targetAngleDeg, order.givenUnit, true)}.`,
            pointsDelta: -budgetPenalty,
            budgetPenalty,
            overBudgetDeg,
            confusedArcSector: false
          };
        } else {
          this.sound.playPenalty();
          const rHint = !radiusMatch ? `Set radius r = ${order.targetRadius}m` : "";
          const aHint = !angleMatch ? `Set angle \u03B8 = ${formatAngle(order.targetAngleDeg, order.givenUnit, true)} (${order.targetAngleDeg}\xB0)` : "";
          this.state.feedback = {
            status: "geometry_mismatch",
            title: "GEOMETRY CALIBRATION OFF-SPEC",
            detail: [rHint, aHint].filter(Boolean).join(" \u2022 ") + " before locking the canopy.",
            pointsDelta: 0,
            budgetPenalty: 0,
            overBudgetDeg: 0,
            confusedArcSector: false
          };
        }
        this.syncUI();
        return;
      }
      const arcOk = !needsArc || isCloseEnough(enteredArc, expectedArc);
      const sectorOk = !needsSector || isCloseEnough(enteredSector, expectedSector);
      const arcEnteredAsSector = needsArc && !arcOk && isCloseEnough(enteredArc, expectedSector, 0.08, 2);
      const sectorEnteredAsArc = needsSector && !sectorOk && isCloseEnough(enteredSector, expectedArc, 0.08, 2);
      const confusedArcSector = arcEnteredAsSector || sectorEnteredAsArc;
      if (!arcOk || !sectorOk) {
        this.state.lives = Math.max(0, this.state.lives - 1);
        this.state.roofGapsTriggered += 1;
        this.sound.playGapDraft();
        let title = "ROOF GAP \u2014 CANOPY MIS-SIZED";
        let detail = "";
        if (confusedArcSector) {
          title = "ROOF GAP: ARC LENGTH vs SECTOR AREA CONFUSED!";
          detail = "Canopy panels failed to seal and left cold drafts! Remember: Railing is linear Arc Length s = r\xB7\u03B8 (m), while Roof Shading is Sector Area A = \xBD\xB7r\xB2\xB7\u03B8 (m\xB2).";
        } else if (!arcOk && !sectorOk) {
          detail = `Both s and A are off-spec, leaving open roof seams & drafts. Convert \u03B8 to radians (\u03B8 = ${degToRad(thetaDeg).toFixed(2)} rad) and recompute.`;
        } else if (!arcOk) {
          detail = `Outer railing Arc Length s is off-spec \u2014 railing fails to anchor the roof edge! Use s = r \xB7 \u03B8_rad (${r} \xD7 ${degToRad(thetaDeg).toFixed(2)}).`;
        } else {
          detail = `Roof shading Sector Area A is off-spec \u2014 canopy panels leave roof gaps and drafts! Use A = \xBD \xB7 r\xB2 \xB7 \u03B8_rad.`;
        }
        this.renderer.triggerRoofGap(confusedArcSector, title);
        this.state.feedback = {
          status: "roof_gap",
          title,
          detail,
          pointsDelta: 0,
          budgetPenalty: 0,
          overBudgetDeg: 0,
          confusedArcSector
        };
        if (this.state.lives <= 0) {
          this.finishGame("failed");
        } else {
          this.syncUI();
        }
        return;
      }
      const earned = BASE_ORDER_POINTS + PERFECT_BONUS_POINTS - budgetPenalty;
      this.state.score = Math.max(0, this.state.score + earned);
      if (budgetPenalty === 0) {
        this.state.perfectOrders += 1;
      }
      this.state.completedWedges.push({
        orderId: order.id,
        bayStartDeg: order.bayStartDeg,
        radius: r,
        angleDeg: thetaDeg,
        orderType: order.orderType,
        lightsProgress: 0
      });
      this.renderer.triggerCompletionCelebration(
        order,
        r,
        thetaDeg,
        this.state.completedWedges.length
      );
      this.sound.playSuccess();
      const specSummaryParts = [];
      if (needsArc) specSummaryParts.push(`s = ${expectedArc.toFixed(1)} m`);
      if (needsSector) specSummaryParts.push(`A = ${expectedSector.toFixed(1)} m\xB2`);
      this.state.awaitingNextOrder = true;
      this.state.feedback = {
        status: "success",
        title: `WEDGE SEALED! +${earned} PTS`,
        detail: `${specSummaryParts.join("  \u2022  ")} verified. Stadium floodlights online!`,
        pointsDelta: earned,
        budgetPenalty,
        overBudgetDeg,
        confusedArcSector: false
      };
      void this.persistHighScore();
      this.syncUI();
    }
    advanceOrder() {
      void this.sound.unlockAndStartBgm();
      this.sound.playClick();
      const nextIndex = this.state.orderIndex + 1;
      if (nextIndex >= ORDERS.length) {
        this.finishGame("victory");
      } else {
        this.loadOrder(nextIndex);
      }
    }
    finishGame(outcome) {
      this.state.screen = "gameover";
      this.state.endOutcome = outcome;
      this.state.awaitingNextOrder = false;
      void this.persistHighScore();
      if (outcome === "victory") {
        this.sound.playVictory();
      } else {
        this.sound.playPenalty();
      }
      this.syncUI();
    }
    syncUI() {
      const order = this.getCurrentOrder();
      const isPlaying = this.state.screen === "playing";
      this.titleOverlay.hidden = this.state.screen !== "title";
      this.endOverlay.hidden = this.state.screen !== "gameover";
      this.consolePanel.hidden = !isPlaying;
      const canvasHud = document.querySelector(".canvas-hud");
      if (canvasHud) canvasHud.hidden = !isPlaying;
      this.hudScore.textContent = `${this.state.score}`;
      this.hudIntegrity.textContent = `${this.state.lives}/${this.state.maxLives}`;
      this.hudIntegrity.parentElement?.classList.toggle("danger", this.state.lives <= 2);
      this.hudOrder.textContent = `${Math.min(this.state.orderIndex + 1, ORDERS.length)}/${ORDERS.length}`;
      this.muteBtn.textContent = this.state.muted ? "SFX OFF" : "SFX ON";
      this.muteBtn.setAttribute("aria-pressed", String(this.state.muted));
      this.syncTitleBest();
      if (order) {
        this.ticketCode.textContent = order.code;
        this.ticketTitle.textContent = order.title;
        this.ticketClient.textContent = order.client;
        this.ticketRadius.textContent = `${order.targetRadius} m`;
        this.ticketAngle.textContent = formatAngle(order.targetAngleDeg, order.givenUnit, true);
        this.ticketScope.textContent = formatOrderScope(order.orderType);
        this.ticketBudget.textContent = `Max ${formatAngle(order.budgetLimitDeg, this.state.unit, true)}`;
        this.radiusSlider.value = String(this.state.radius);
        this.radiusValue.textContent = `${this.state.radius} m`;
        this.angleSlider.value = String(this.state.angleDeg);
        this.angleValue.textContent = formatAngle(this.state.angleDeg, this.state.unit, true);
        this.unitToggleBtn.innerHTML = this.state.unit === "deg" ? '<span class="unit-active">DEG</span><span class="unit-sep">/</span><span class="unit-dim">RAD</span>' : '<span class="unit-dim">DEG</span><span class="unit-sep">/</span><span class="unit-active">RAD</span>';
        const radVal = degToRad(this.state.angleDeg);
        this.conversionPill.textContent = this.state.unit === "deg" ? `${this.state.angleDeg}\xB0 \xD7 \u03C0/180 = ${radVal.toFixed(2)} rad` : `${radVal.toFixed(2)} rad \xD7 180/\u03C0 = ${this.state.angleDeg}\xB0`;
        const ratio = Math.min(1.4, this.state.angleDeg / order.budgetLimitDeg);
        const overDeg = Math.max(0, Math.round(this.state.angleDeg - order.budgetLimitDeg));
        this.budgetBarFill.style.width = `${Math.min(100, ratio * 100)}%`;
        this.budgetBarFill.classList.toggle("over", overDeg > 0);
        if (overDeg > 0) {
          this.budgetStatusText.textContent = `OVER BUDGET +${overDeg}\xB0 (-${overDeg * PENALTY_PER_OVER_BUDGET_DEG} pts)`;
          this.budgetStatusText.classList.add("over");
        } else {
          const margin = Math.round(order.budgetLimitDeg - this.state.angleDeg);
          this.budgetStatusText.textContent = `Within Budget (${margin}\xB0 margin)`;
          this.budgetStatusText.classList.remove("over");
        }
        const needsArc = order.orderType === "arc" || order.orderType === "both";
        const needsSector = order.orderType === "sector" || order.orderType === "both";
        this.arcFieldGroup.hidden = !needsArc;
        this.sectorFieldGroup.hidden = !needsSector;
        this.formulaDrawer.hidden = !this.state.showFormulaHelp;
        this.formulaToggleBtn.textContent = this.state.showFormulaHelp ? "Hide Formulas" : "? Formulas";
        const fb = this.state.feedback;
        this.feedbackBox.hidden = fb.status === "none";
        this.feedbackBox.className = `feedback-box status-${fb.status}`;
        this.feedbackTitle.textContent = fb.title;
        this.feedbackDetail.textContent = fb.detail;
        if (this.state.awaitingNextOrder) {
          const isLast = this.state.orderIndex >= ORDERS.length - 1;
          this.submitBtn.textContent = isLast ? "VIEW STADIUM SUMMARY" : "NEXT ARCHITECTURAL ORDER \u2192";
          this.submitBtn.classList.add("ready-next");
        } else {
          this.submitBtn.textContent = "SUBMIT BLUEPRINT";
          this.submitBtn.classList.remove("ready-next");
        }
      }
      if (this.state.screen === "gameover") {
        const isWin = this.state.endOutcome === "victory";
        const maxPossible = ORDERS.length * (BASE_ORDER_POINTS + PERFECT_BONUS_POINTS);
        const rank = isWin ? calculateRank(this.state.score, maxPossible) : "D";
        this.endBadge.textContent = isWin ? "COMMISSION COMPLETE" : "STRUCTURAL REVISION LIMIT";
        this.endBadge.className = `end-badge ${isWin ? "win" : "fail"}`;
        this.endTitle.textContent = isWin ? "STADIUM CANOPY ILLUMINATED" : "BLUEPRINT CONTRACT HALTED";
        this.endSubtitle.textContent = isWin ? "All circular canopy wedges passed structural inspection and floodlights are online." : "Too many roof gaps left drafts in the bowl. Recalibrate arc length vs sector area and try again.";
        this.endRank.textContent = rank;
        this.endScore.textContent = `${this.state.score}`;
        this.endBest.textContent = `${this.state.highScore}`;
        this.endOrders.textContent = `${this.state.completedWedges.length}/${ORDERS.length}`;
        this.endPerfect.textContent = `${this.state.perfectOrders}`;
        this.endPenalties.textContent = this.state.totalBudgetPenalties > 0 ? `-${this.state.totalBudgetPenalties} pts` : "0 pts";
        this.endLights.textContent = `${Math.min(16, this.state.completedWedges.length * 2)}/16`;
      }
    }
    bindEvents() {
      getEl("start-btn").addEventListener("click", () => this.startGame());
      getEl("restart-btn").addEventListener("click", () => this.startGame());
      this.muteBtn.addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.state.muted = this.sound.toggleMute();
        this.syncUI();
      });
      this.radiusSlider.addEventListener("input", () => {
        void this.sound.unlockAndStartBgm();
        this.setDraft(Number(this.radiusSlider.value), this.state.angleDeg);
      });
      getEl("radius-dec").addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.setDraft(this.state.radius - 2, this.state.angleDeg);
      });
      getEl("radius-inc").addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.setDraft(this.state.radius + 2, this.state.angleDeg);
      });
      this.angleSlider.addEventListener("input", () => {
        void this.sound.unlockAndStartBgm();
        this.setDraft(this.state.radius, Number(this.angleSlider.value));
      });
      getEl("angle-dec").addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.setDraft(this.state.radius, this.state.angleDeg - 5);
      });
      getEl("angle-inc").addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.setDraft(this.state.radius, this.state.angleDeg + 5);
      });
      this.unitToggleBtn.addEventListener("click", () => this.toggleUnit());
      this.arcInputEl.addEventListener("input", () => {
        this.state.arcInput = this.arcInputEl.value;
        this.highlightSelectedChip(this.arcChipsEl, this.state.arcInput);
      });
      this.sectorInputEl.addEventListener("input", () => {
        this.state.sectorInput = this.sectorInputEl.value;
        this.highlightSelectedChip(this.sectorChipsEl, this.state.sectorInput);
      });
      this.formulaToggleBtn.addEventListener("click", () => {
        void this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.state.showFormulaHelp = !this.state.showFormulaHelp;
        this.syncUI();
      });
      this.submitBtn.addEventListener("click", () => this.submitCurrentOrder());
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.state.screen !== "playing" || this.state.awaitingNextOrder) return;
        const order = this.getCurrentOrder();
        if (!order) return;
        void this.sound.unlockAndStartBgm();
        const hit = this.renderer.hitTestHandle(
          e.clientX,
          e.clientY,
          order,
          this.state.radius,
          this.state.angleDeg
        );
        if (hit !== "none") {
          this.draggingHandle = hit;
          this.canvas.setPointerCapture(e.pointerId);
          this.sound.playClick();
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.state.screen !== "playing") return;
        const order = this.getCurrentOrder();
        if (!order) return;
        if (this.draggingHandle === "radius") {
          const nextR = this.renderer.pointerToRadius(e.clientX, e.clientY);
          this.setDraft(nextR, this.state.angleDeg);
        } else if (this.draggingHandle === "angle") {
          const nextA = this.renderer.pointerToAngleDeg(e.clientX, e.clientY, order.bayStartDeg);
          this.setDraft(this.state.radius, nextA);
        } else {
          this.hoveredHandle = this.renderer.hitTestHandle(
            e.clientX,
            e.clientY,
            order,
            this.state.radius,
            this.state.angleDeg
          );
          this.canvas.style.cursor = this.hoveredHandle !== "none" ? "grab" : "default";
        }
      });
      const endDrag = (e) => {
        if (this.draggingHandle !== "none") {
          this.draggingHandle = "none";
          if (this.canvas.hasPointerCapture(e.pointerId)) {
            this.canvas.releasePointerCapture(e.pointerId);
          }
        }
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        const target = e.target;
        const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
        if (this.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.state.screen === "gameover" && e.key === "Enter") {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.state.screen === "playing") {
          if (e.key === "Enter") {
            e.preventDefault();
            this.submitCurrentOrder();
            return;
          }
          if (isTyping) return;
          if (e.key === "d" || e.key === "D" || e.key === "r" || e.key === "R") {
            e.preventDefault();
            this.toggleUnit();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            this.setDraft(this.state.radius + 2, this.state.angleDeg);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            this.setDraft(this.state.radius - 2, this.state.angleDeg);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            this.setDraft(this.state.radius, this.state.angleDeg + 5);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            this.setDraft(this.state.radius, this.state.angleDeg - 5);
          } else if (e.key === "m" || e.key === "M") {
            e.preventDefault();
            this.state.muted = this.sound.toggleMute();
            this.syncUI();
          }
        }
      });
      window.addEventListener("resize", () => {
        this.renderer.resize();
      });
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.state;
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.renderer.render(this.state, this.getCurrentOrder(), this.hoveredHandle);
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => this.startGame(),
        setDraft: (r, a) => this.setDraft(r, a),
        toggleUnit: () => this.toggleUnit(),
        submitCurrentOrder: () => this.submitCurrentOrder(),
        advanceOrder: () => this.advanceOrder()
      };
      window.game = handle;
    }
    step(dt) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      this.renderer.update(clampedDt);
    }
    startLoop() {
      const tick = (ts) => {
        if (!this.lastTs) this.lastTs = ts;
        const dt = Math.min(0.05, (ts - this.lastTs) / 1e3);
        this.lastTs = ts;
        if (!this.paused) {
          this.step(dt);
        }
        this.renderer.render(this.state, this.getCurrentOrder(), this.hoveredHandle);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new RadialCanopyGame();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvb3JkZXJzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYXJjaGl0ZWN0Lm1wMycsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gIHRvZ2dsZTogJ2Fzc2V0cy9hdWRpby90b2dnbGUud2F2JyxcbiAgdGljazogJ2Fzc2V0cy9hdWRpby90aWNrLndhdicsXG4gIGxpZ2h0X29uOiAnYXNzZXRzL2F1ZGlvL2xpZ2h0X29uLndhdicsXG4gIHN1Y2Nlc3M6ICdhc3NldHMvYXVkaW8vc3VjY2Vzcy53YXYnLFxuICBnYXBfZHJhZnQ6ICdhc3NldHMvYXVkaW8vZ2FwX2RyYWZ0LndhdicsXG4gIHBlbmFsdHk6ICdhc3NldHMvYXVkaW8vcGVuYWx0eS53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3ZpY3Rvcnkud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdyYWRpYWxfY2Fub3B5X2RyYWZ0ZXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMucmVhZHkgJiYgIXRoaXMubG9hZGluZykge1xuICAgICAgICB0aGlzLmxvYWRpbmcgPSB0cnVlO1xuICAgICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICAgICAgICB0aGlzLnJlYWR5ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5sb2FkaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yZWFkeSAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmxvYWRpbmcgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FmZVBsYXkoa2V5OiBrZXlvZiB0eXBlb2YgVFJBQ0tTLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlcjsgbWluR2FwTXM/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlUGxheSgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcGxheVRvZ2dsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVQbGF5KCd0b2dnbGUnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgfVxuXG4gIHBsYXlUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuc2FmZVBsYXkoJ3RpY2snLCB7IHZvbHVtZTogMC4zMiwgaml0dGVyOiAwLjA2LCBtaW5HYXBNczogNDUgfSk7XG4gIH1cblxuICBwbGF5TGlnaHRPbigpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVQbGF5KCdsaWdodF9vbicsIHsgdm9sdW1lOiAwLjUsIGppdHRlcjogMC4wNSwgbWluR2FwTXM6IDY1IH0pO1xuICB9XG5cbiAgcGxheVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlUGxheSgnc3VjY2VzcycsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgcGxheUdhcERyYWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuc2FmZVBsYXkoJ2dhcF9kcmFmdCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwbGF5UGVuYWx0eSgpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVQbGF5KCdwZW5hbHR5JywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVQbGF5KCd2aWN0b3J5JywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEFuZ2xlVW5pdCwgQXJjaGl0ZWN0dXJhbE9yZGVyLCBCaWRDaGlwLCBPcmRlclR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBFTkFMVFlfUEVSX09WRVJfQlVER0VUX0RFRyA9IDE1O1xuZXhwb3J0IGNvbnN0IEJBU0VfT1JERVJfUE9JTlRTID0gMjUwO1xuZXhwb3J0IGNvbnN0IFBFUkZFQ1RfQk9OVVNfUE9JTlRTID0gNTA7XG5leHBvcnQgY29uc3QgTUlOX1JBRElVUyA9IDIwO1xuZXhwb3J0IGNvbnN0IE1BWF9SQURJVVMgPSA2MDtcbmV4cG9ydCBjb25zdCBNSU5fQU5HTEVfREVHID0gMTU7XG5leHBvcnQgY29uc3QgTUFYX0FOR0xFX0RFRyA9IDIxMDtcblxuZXhwb3J0IGNvbnN0IE9SREVSUzogQXJjaGl0ZWN0dXJhbE9yZGVyW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnT1JELTEwMScsXG4gICAgdGl0bGU6ICdOb3J0aCBDb25jb3Vyc2UgUmFpbGluZycsXG4gICAgY2xpZW50OiAnTWV0cm8gQm93bCBBdXRob3JpdHknLFxuICAgIGJheVN0YXJ0RGVnOiAtOTAsXG4gICAgdGFyZ2V0UmFkaXVzOiA0MCxcbiAgICB0YXJnZXRBbmdsZURlZzogOTAsXG4gICAgZ2l2ZW5Vbml0OiAnZGVnJyxcbiAgICBvcmRlclR5cGU6ICdhcmMnLFxuICAgIGJ1ZGdldExpbWl0RGVnOiA5NSxcbiAgICBpbml0aWFsUmFkaXVzOiAzMCxcbiAgICBpbml0aWFsQW5nbGVEZWc6IDYwLFxuICAgIGRlc2NyaXB0aW9uOiAnRHJhZnQgY3VydmVkIG91dGVyLXdhbGwgcmFpbGluZyBhbG9uZyB0aGUgbm9ydGggcmltLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnT1JELTEwMicsXG4gICAgdGl0bGU6ICdFYXN0IFN1bi1TaGFkZSBDYW5vcHknLFxuICAgIGNsaWVudDogJ1NvbHN0aWNlIEFyZW5hIEdyb3VwJyxcbiAgICBiYXlTdGFydERlZzogMCxcbiAgICB0YXJnZXRSYWRpdXM6IDMwLFxuICAgIHRhcmdldEFuZ2xlRGVnOiA2MCxcbiAgICBnaXZlblVuaXQ6ICdkZWcnLFxuICAgIG9yZGVyVHlwZTogJ3NlY3RvcicsXG4gICAgYnVkZ2V0TGltaXREZWc6IDY1LFxuICAgIGluaXRpYWxSYWRpdXM6IDQyLFxuICAgIGluaXRpYWxBbmdsZURlZzogOTAsXG4gICAgZGVzY3JpcHRpb246ICdEcmFmdCB3ZWRnZS1zaGFwZWQgcm9vZiBzaGFkaW5nIG92ZXIgdGhlIGVhc3QgZGVjay4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ09SRC0xMDMnLFxuICAgIHRpdGxlOiAnV2VzdCBQYXZpbGlvbiBSYWlsaW5nJyxcbiAgICBjbGllbnQ6ICdDaXZpYyBEb21lIFBhcnRuZXJzJyxcbiAgICBiYXlTdGFydERlZzogNjAsXG4gICAgdGFyZ2V0UmFkaXVzOiAzNixcbiAgICB0YXJnZXRBbmdsZURlZzogNjAsIC8vIHBpLzMgcmFkXG4gICAgZ2l2ZW5Vbml0OiAncmFkJyxcbiAgICBvcmRlclR5cGU6ICdhcmMnLFxuICAgIGJ1ZGdldExpbWl0RGVnOiA2NSxcbiAgICBpbml0aWFsUmFkaXVzOiAyOCxcbiAgICBpbml0aWFsQW5nbGVEZWc6IDQ1LFxuICAgIGRlc2NyaXB0aW9uOiAnQ29udmVydCByYWRpYW4gc3BlYyB0byBkcmFmdCBjdXJ2ZWQgcGVyaW1ldGVyIHJhaWxpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIGNvZGU6ICdPUkQtMTA0JyxcbiAgICB0aXRsZTogJ1NvdXRoIFZJUCBSb29mIFdlZGdlJyxcbiAgICBjbGllbnQ6ICdBcGV4IFNreWJveCBUcnVzdCcsXG4gICAgYmF5U3RhcnREZWc6IDEyMCxcbiAgICB0YXJnZXRSYWRpdXM6IDQwLFxuICAgIHRhcmdldEFuZ2xlRGVnOiA0NSwgLy8gcGkvNCByYWRcbiAgICBnaXZlblVuaXQ6ICdyYWQnLFxuICAgIG9yZGVyVHlwZTogJ3NlY3RvcicsXG4gICAgYnVkZ2V0TGltaXREZWc6IDUwLFxuICAgIGluaXRpYWxSYWRpdXM6IDUwLFxuICAgIGluaXRpYWxBbmdsZURlZzogNzUsXG4gICAgZGVzY3JpcHRpb246ICdTaXplIHRoZSB0cmFuc2x1Y2VudCByb29mIGNhbm9weSBwYW5lbCBmb3IgVklQIHNlYXRpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdPUkQtMTA1JyxcbiAgICB0aXRsZTogJ1ByZXNzIEJveCBDYW5vcHkgJiBSYWlsJyxcbiAgICBjbGllbnQ6ICdNZXJpZGlhbiBCcm9hZGNhc3QgQ28uJyxcbiAgICBiYXlTdGFydERlZzogMTY1LFxuICAgIHRhcmdldFJhZGl1czogMzAsXG4gICAgdGFyZ2V0QW5nbGVEZWc6IDEyMCxcbiAgICBnaXZlblVuaXQ6ICdkZWcnLFxuICAgIG9yZGVyVHlwZTogJ2JvdGgnLFxuICAgIGJ1ZGdldExpbWl0RGVnOiAxMjUsXG4gICAgaW5pdGlhbFJhZGl1czogNDAsXG4gICAgaW5pdGlhbEFuZ2xlRGVnOiA5MCxcbiAgICBkZXNjcmlwdGlvbjogJ0RlbGl2ZXIgYm90aCBvdXRlciByYWlsaW5nIChzKSBhbmQgcm9vZiBzaGFkaW5nIChBKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgY29kZTogJ09SRC0xMDYnLFxuICAgIHRpdGxlOiAnR3JhbmRzdGFuZCBBcmNhZGUgU3BhbicsXG4gICAgY2xpZW50OiAnSGFyYm9yIEF0aGxldGljIEJvYXJkJyxcbiAgICBiYXlTdGFydERlZzogMjg1LFxuICAgIHRhcmdldFJhZGl1czogNDgsXG4gICAgdGFyZ2V0QW5nbGVEZWc6IDEyMCwgLy8gMnBpLzMgcmFkXG4gICAgZ2l2ZW5Vbml0OiAncmFkJyxcbiAgICBvcmRlclR5cGU6ICdib3RoJyxcbiAgICBidWRnZXRMaW1pdERlZzogMTI1LFxuICAgIGluaXRpYWxSYWRpdXM6IDM2LFxuICAgIGluaXRpYWxBbmdsZURlZzogOTAsXG4gICAgZGVzY3JpcHRpb246ICdIaWdoLXNwYW4gcmFkaWFuIG9yZGVyIHJlcXVpcmluZyBleGFjdCBhcmMgJiBzZWN0b3Igc3BlY3MuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIGNvZGU6ICdPUkQtMTA3JyxcbiAgICB0aXRsZTogJ0Jyb2FkY2FzdCBUb3dlciBXaW5nJyxcbiAgICBjbGllbnQ6ICdTa3lsaW5lIFNwb3J0cyBHdWlsZCcsXG4gICAgYmF5U3RhcnREZWc6IC00NSxcbiAgICB0YXJnZXRSYWRpdXM6IDQ0LFxuICAgIHRhcmdldEFuZ2xlRGVnOiAxMzUsIC8vIDNwaS80IHJhZFxuICAgIGdpdmVuVW5pdDogJ3JhZCcsXG4gICAgb3JkZXJUeXBlOiAnYm90aCcsXG4gICAgYnVkZ2V0TGltaXREZWc6IDE0MCxcbiAgICBpbml0aWFsUmFkaXVzOiAzNCxcbiAgICBpbml0aWFsQW5nbGVEZWc6IDkwLFxuICAgIGRlc2NyaXB0aW9uOiAnV2lkZSAzXHUwM0MwLzQgcmFkIHdpbmcgXHUyMDE0IHdhdGNoIHRoZSBhbmd1bGFyIGJ1ZGdldCBjYXAuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIGNvZGU6ICdPUkQtMTA4JyxcbiAgICB0aXRsZTogJ0NoYW1waW9uc2hpcCBDcm93biBBcmNoJyxcbiAgICBjbGllbnQ6ICdHcmFuZCBDb2xpc2V1bSBCb2FyZCcsXG4gICAgYmF5U3RhcnREZWc6IDkwLFxuICAgIHRhcmdldFJhZGl1czogNTAsXG4gICAgdGFyZ2V0QW5nbGVEZWc6IDE1MCxcbiAgICBnaXZlblVuaXQ6ICdkZWcnLFxuICAgIG9yZGVyVHlwZTogJ2JvdGgnLFxuICAgIGJ1ZGdldExpbWl0RGVnOiAxNTUsXG4gICAgaW5pdGlhbFJhZGl1czogMzgsXG4gICAgaW5pdGlhbEFuZ2xlRGVnOiAxMDUsXG4gICAgZGVzY3JpcHRpb246ICdGaW5hbCBzaWduYXR1cmUgYXJjaCBjb21wbGV0aW5nIHRoZSBpbGx1bWluYXRlZCByaW5nLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZGVnVG9SYWQoZGVnOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gKGRlZyAqIE1hdGguUEkpIC8gMTgwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmFkVG9EZWcocmFkOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gKHJhZCAqIDE4MCkgLyBNYXRoLlBJO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FsY0FyY0xlbmd0aChyYWRpdXM6IG51bWJlciwgYW5nbGVEZWc6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiByYWRpdXMgKiBkZWdUb1JhZChhbmdsZURlZyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYWxjU2VjdG9yQXJlYShyYWRpdXM6IG51bWJlciwgYW5nbGVEZWc6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAwLjUgKiByYWRpdXMgKiByYWRpdXMgKiBkZWdUb1JhZChhbmdsZURlZyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByb3VuZDEobjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQobiAqIDEwKSAvIDEwO1xufVxuXG5jb25zdCBTWU1CT0xJQ19SQURJQU5TOiBSZWNvcmQ8bnVtYmVyLCBzdHJpbmc+ID0ge1xuICAxNTogJ1x1MDNDMC8xMicsXG4gIDMwOiAnXHUwM0MwLzYnLFxuICA0NTogJ1x1MDNDMC80JyxcbiAgNjA6ICdcdTAzQzAvMycsXG4gIDc1OiAnNVx1MDNDMC8xMicsXG4gIDkwOiAnXHUwM0MwLzInLFxuICAxMDU6ICc3XHUwM0MwLzEyJyxcbiAgMTIwOiAnMlx1MDNDMC8zJyxcbiAgMTM1OiAnM1x1MDNDMC80JyxcbiAgMTUwOiAnNVx1MDNDMC82JyxcbiAgMTY1OiAnMTFcdTAzQzAvMTInLFxuICAxODA6ICdcdTAzQzAnLFxuICAxOTU6ICcxM1x1MDNDMC8xMicsXG4gIDIxMDogJzdcdTAzQzAvNicsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0UmFkaWFuU3ltYm9saWMoYW5nbGVEZWc6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IHJvdW5kZWQgPSBNYXRoLnJvdW5kKGFuZ2xlRGVnKTtcbiAgY29uc3QgZXhhY3QgPSBTWU1CT0xJQ19SQURJQU5TW3JvdW5kZWRdO1xuICBjb25zdCBudW1lcmljID0gZGVnVG9SYWQoYW5nbGVEZWcpLnRvRml4ZWQoMik7XG4gIGlmIChleGFjdCkge1xuICAgIHJldHVybiBgJHtleGFjdH0gcmFkICgke251bWVyaWN9KWA7XG4gIH1cbiAgcmV0dXJuIGAke251bWVyaWN9IHJhZGA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRSYWRpYW5TaG9ydChhbmdsZURlZzogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3Qgcm91bmRlZCA9IE1hdGgucm91bmQoYW5nbGVEZWcpO1xuICBjb25zdCBleGFjdCA9IFNZTUJPTElDX1JBRElBTlNbcm91bmRlZF07XG4gIGlmIChleGFjdCkge1xuICAgIHJldHVybiBgJHtleGFjdH0gcmFkYDtcbiAgfVxuICByZXR1cm4gYCR7ZGVnVG9SYWQoYW5nbGVEZWcpLnRvRml4ZWQoMil9IHJhZGA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRBbmdsZShhbmdsZURlZzogbnVtYmVyLCB1bml0OiBBbmdsZVVuaXQsIGNvbXBhY3QgPSBmYWxzZSk6IHN0cmluZyB7XG4gIGlmICh1bml0ID09PSAnZGVnJykge1xuICAgIHJldHVybiBgJHtNYXRoLnJvdW5kKGFuZ2xlRGVnKX1cdTAwQjBgO1xuICB9XG4gIHJldHVybiBjb21wYWN0ID8gZm9ybWF0UmFkaWFuU2hvcnQoYW5nbGVEZWcpIDogZm9ybWF0UmFkaWFuU3ltYm9saWMoYW5nbGVEZWcpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0T3JkZXJTY29wZShvcmRlclR5cGU6IE9yZGVyVHlwZSk6IHN0cmluZyB7XG4gIGlmIChvcmRlclR5cGUgPT09ICdhcmMnKSByZXR1cm4gJ091dGVyLVdhbGwgUmFpbGluZyAoQXJjIExlbmd0aCBzKSc7XG4gIGlmIChvcmRlclR5cGUgPT09ICdzZWN0b3InKSByZXR1cm4gJ1Jvb2YgU2hhZGluZyAoU2VjdG9yIEFyZWEgQSknO1xuICByZXR1cm4gJ1JhaWxpbmcgKHMpICsgUm9vZiBTaGFkaW5nIChBKSc7XG59XG5cbi8qKlxuICogR2VuZXJhdGUgNCBkZXRlcm1pbmlzdGljIHF1aWNrLXNlbGVjdCBibHVlcHJpbnQgYmlkIGNoaXBzIGZvciBhIGdpdmVuIHNwZWNcbiAqIChleGFjdCBhbnN3ZXIsIGFyYy9zZWN0b3IgY29uZnVzaW9uIHRyYXAsIGZvcmdldHRpbmcgZGVnLT5yYWQgY29udmVyc2lvbiBvciAxLzIgZmFjdG9yLCBhbmQgcmFkaXVzLW9mZnNldCBlcnJvcikuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUJpZENoaXBzKFxuICByYWRpdXM6IG51bWJlcixcbiAgYW5nbGVEZWc6IG51bWJlcixcbiAga2luZDogJ2FyYycgfCAnc2VjdG9yJyxcbiAgc2VlZDogbnVtYmVyLFxuKTogQmlkQ2hpcFtdIHtcbiAgY29uc3QgZXhhY3RBcmMgPSByb3VuZDEoY2FsY0FyY0xlbmd0aChyYWRpdXMsIGFuZ2xlRGVnKSk7XG4gIGNvbnN0IGV4YWN0U2VjdG9yID0gcm91bmQxKGNhbGNTZWN0b3JBcmVhKHJhZGl1cywgYW5nbGVEZWcpKTtcblxuICBsZXQgZXhhY3RWYWw6IG51bWJlcjtcbiAgbGV0IGNvbmZ1c2VkVmFsOiBudW1iZXI7XG4gIGxldCBhbHQxVmFsOiBudW1iZXI7XG4gIGxldCBhbHQyVmFsOiBudW1iZXI7XG5cbiAgaWYgKGtpbmQgPT09ICdhcmMnKSB7XG4gICAgZXhhY3RWYWwgPSBleGFjdEFyYztcbiAgICAvLyBDb25mdXNlZCBhcmMgbGVuZ3RoIHdpdGggc2VjdG9yIGFyZWEhXG4gICAgY29uZnVzZWRWYWwgPSBleGFjdFNlY3RvcjtcbiAgICAvLyBDb21tb24gbWlzdGFrZTogMipyKnRoZXRhICh1c2luZyBkaWFtZXRlcikgb3IgbWlzc2luZyBwaVxuICAgIGFsdDFWYWwgPSByb3VuZDEoZXhhY3RBcmMgKiAyKTtcbiAgICAvLyBDb21tb24gbWlzdGFrZTogaGFsZiBhcmMgbGVuZ3RoXG4gICAgYWx0MlZhbCA9IHJvdW5kMShNYXRoLm1heCg1LCBleGFjdEFyYyAqIDAuNSkpO1xuICB9IGVsc2Uge1xuICAgIGV4YWN0VmFsID0gZXhhY3RTZWN0b3I7XG4gICAgLy8gQ29uZnVzZWQgc2VjdG9yIGFyZWEgd2l0aCBhcmMgbGVuZ3RoIVxuICAgIGNvbmZ1c2VkVmFsID0gZXhhY3RBcmM7XG4gICAgLy8gQ29tbW9uIG1pc3Rha2U6IGZvcmdvdCB0aGUgMS8yIGZhY3RvciAtPiByXjIgKiB0aGV0YVxuICAgIGFsdDFWYWwgPSByb3VuZDEoZXhhY3RTZWN0b3IgKiAyKTtcbiAgICAvLyBDb21tb24gbWlzdGFrZTogciAqIHRoZXRhICogMTAgb3IgMC43NXhcbiAgICBhbHQyVmFsID0gcm91bmQxKGV4YWN0U2VjdG9yICogMC42NSk7XG4gIH1cblxuICAvLyBEZWR1cGxpY2F0ZSB2YWx1ZXMgY2xlYW5seVxuICBjb25zdCBzZWVuID0gbmV3IFNldDxudW1iZXI+KFtleGFjdFZhbF0pO1xuICBjb25zdCBlbnN1cmVVbmlxdWUgPSAodmFsOiBudW1iZXIsIGZhbGxiYWNrRGVsdGE6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgbGV0IHYgPSByb3VuZDEodmFsKTtcbiAgICB3aGlsZSAoc2Vlbi5oYXModikgfHwgdiA8PSAwKSB7XG4gICAgICB2ID0gcm91bmQxKHYgKyBmYWxsYmFja0RlbHRhKTtcbiAgICB9XG4gICAgc2Vlbi5hZGQodik7XG4gICAgcmV0dXJuIHY7XG4gIH07XG5cbiAgY29uc3QgY0NvbmZ1c2VkID0gZW5zdXJlVW5pcXVlKGNvbmZ1c2VkVmFsLCAxMi41KTtcbiAgY29uc3QgY0FsdDEgPSBlbnN1cmVVbmlxdWUoYWx0MVZhbCwgMTUuMik7XG4gIGNvbnN0IGNBbHQyID0gZW5zdXJlVW5pcXVlKGFsdDJWYWwsIDguNCk7XG5cbiAgY29uc3QgdW5pdFN1ZmZpeCA9IGtpbmQgPT09ICdhcmMnID8gJyBtJyA6ICcgbVx1MDBCMic7XG4gIGNvbnN0IGNoaXBzOiBCaWRDaGlwW10gPSBbXG4gICAgeyBsYWJlbDogYCR7ZXhhY3RWYWwudG9GaXhlZCgxKX0ke3VuaXRTdWZmaXh9YCwgdmFsdWU6IGV4YWN0VmFsLCBraW5kOiAnZXhhY3QnIH0sXG4gICAgeyBsYWJlbDogYCR7Y0NvbmZ1c2VkLnRvRml4ZWQoMSl9JHt1bml0U3VmZml4fWAsIHZhbHVlOiBjQ29uZnVzZWQsIGtpbmQ6ICdjb25mdXNlZCcgfSxcbiAgICB7IGxhYmVsOiBgJHtjQWx0MS50b0ZpeGVkKDEpfSR7dW5pdFN1ZmZpeH1gLCB2YWx1ZTogY0FsdDEsIGtpbmQ6ICdkZWdfYXNfcmFkJyB9LFxuICAgIHsgbGFiZWw6IGAke2NBbHQyLnRvRml4ZWQoMSl9JHt1bml0U3VmZml4fWAsIHZhbHVlOiBjQWx0Miwga2luZDogJ29mZl9yYWRpdXMnIH0sXG4gIF07XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyBzaHVmZmxlIGJhc2VkIG9uIHNlZWQgKyByYWRpdXMgKyBhbmdsZURlZyBzbyBleGFjdCBpc24ndCBhbHdheXMgZmlyc3RcbiAgbGV0IHMgPSAoc2VlZCAqIDI2NTQ0MzU3NjEgKyByYWRpdXMgKiAzMSArIGFuZ2xlRGVnICogMTcpID4+PiAwO1xuICBmb3IgKGxldCBpID0gY2hpcHMubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICBjb25zdCBqID0gcyAlIChpICsgMSk7XG4gICAgY29uc3QgdG1wID0gY2hpcHNbaV07XG4gICAgY2hpcHNbaV0gPSBjaGlwc1tqXTtcbiAgICBjaGlwc1tqXSA9IHRtcDtcbiAgfVxuXG4gIHJldHVybiBjaGlwcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQ2xvc2VFbm91Z2goZW50ZXJlZDogbnVtYmVyLCB0YXJnZXQ6IG51bWJlciwgcmVsVG9sID0gMC4wMywgYWJzVG9sID0gMC44KTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzRmluaXRlKGVudGVyZWQpKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGRpZmYgPSBNYXRoLmFicyhlbnRlcmVkIC0gdGFyZ2V0KTtcbiAgcmV0dXJuIGRpZmYgPD0gTWF0aC5tYXgoYWJzVG9sLCBNYXRoLmFicyh0YXJnZXQpICogcmVsVG9sKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhbGN1bGF0ZVJhbmsoc2NvcmU6IG51bWJlciwgbWF4UG9zc2libGU6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IHJhdGlvID0gc2NvcmUgLyBNYXRoLm1heCgxLCBtYXhQb3NzaWJsZSk7XG4gIGlmIChyYXRpbyA+PSAwLjkyKSByZXR1cm4gJ1MnO1xuICBpZiAocmF0aW8gPj0gMC43OCkgcmV0dXJuICdBJztcbiAgaWYgKHJhdGlvID49IDAuNikgcmV0dXJuICdCJztcbiAgcmV0dXJuICdDJztcbn1cbiIsICJpbXBvcnQge1xuICBkZWdUb1JhZCxcbiAgZm9ybWF0QW5nbGUsXG4gIE1BWF9BTkdMRV9ERUcsXG4gIE1BWF9SQURJVVMsXG4gIE1JTl9BTkdMRV9ERUcsXG4gIE1JTl9SQURJVVMsXG59IGZyb20gJy4vb3JkZXJzJztcbmltcG9ydCB0eXBlIHtcbiAgQXJjaGl0ZWN0dXJhbE9yZGVyLFxuICBDaGVja21hcmtQYXJ0aWNsZSxcbiAgRHJhZnRTdHJlYWssXG4gIEdhbWVTdGF0ZSxcbiAgUm9vZkdhcEVmZmVjdCxcbiAgU3RhZGl1bUxpZ2h0LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgRHJhZ0hhbmRsZUtpbmQgPSAnbm9uZScgfCAncmFkaXVzJyB8ICdhbmdsZSc7XG5cbmNvbnN0IE5VTV9TVEFESVVNX0xJR0hUUyA9IDE2O1xuXG5leHBvcnQgY2xhc3MgU3RhZGl1bVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gODAwO1xuICBwcml2YXRlIGhlaWdodCA9IDYwMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGN4ID0gNDAwO1xuICBwcml2YXRlIGN5ID0gMzAwO1xuICBwcml2YXRlIG1heFN0YWRpdW1QeCA9IDIyMDtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBwcml2YXRlIGxpZ2h0czogU3RhZGl1bUxpZ2h0W10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IENoZWNrbWFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBkcmFmdFN0cmVha3M6IERyYWZ0U3RyZWFrW10gPSBbXTtcbiAgcHJpdmF0ZSBvbkxpZ2h0SWduaXRlZD86ICgpID0+IHZvaWQ7XG5cbiAgcHVibGljIHJvb2ZHYXA6IFJvb2ZHYXBFZmZlY3QgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICB0aW1lcjogMCxcbiAgICBtYXhUaW1lcjogMy40LFxuICAgIGNvbmZ1c2VkQXJjU2VjdG9yOiBmYWxzZSxcbiAgICBnYXBTZXZlcml0eTogMC43LFxuICAgIG1lc3NhZ2U6ICcnLFxuICB9O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIG9uTGlnaHRJZ25pdGVkPzogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5vbkxpZ2h0SWduaXRlZCA9IG9uTGlnaHRJZ25pdGVkO1xuICAgIHRoaXMuaW5pdExpZ2h0cygpO1xuICAgIHRoaXMuaW5pdERyYWZ0U3RyZWFrcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0TGlnaHRzKCk6IHZvaWQge1xuICAgIHRoaXMubGlnaHRzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBOVU1fU1RBRElVTV9MSUdIVFM7IGkrKykge1xuICAgICAgdGhpcy5saWdodHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBhbmdsZVJhZDogKGkgLyBOVU1fU1RBRElVTV9MSUdIVFMpICogTWF0aC5QSSAqIDIgLSBNYXRoLlBJIC8gMixcbiAgICAgICAgbGl0OiBmYWxzZSxcbiAgICAgICAgaW50ZW5zaXR5OiAwLFxuICAgICAgICBpZ25pdGVEZWxheTogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdERyYWZ0U3RyZWFrcygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWZ0U3RyZWFrcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgdGhpcy5kcmFmdFN0cmVha3MucHVzaCh7XG4gICAgICAgIGFuZ2xlT2Zmc2V0OiAoaSArIDAuNSkgLyAxOCxcbiAgICAgICAgcmFkaWFsUHJvZ3Jlc3M6IChpICogMC4xOSkgJSAxLFxuICAgICAgICBzcGVlZDogMC41NSArIChpICUgNSkgKiAwLjEyLFxuICAgICAgICBsZW5ndGg6IDAuMTYgKyAoaSAlIDMpICogMC4wNSxcbiAgICAgICAgYWxwaGE6IDAuNjUgKyAoaSAlIDQpICogMC4wOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldExpZ2h0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5saWdodHMpIHtcbiAgICAgIGwubGl0ID0gZmFsc2U7XG4gICAgICBsLmludGVuc2l0eSA9IDA7XG4gICAgICBsLmlnbml0ZURlbGF5ID0gMDtcbiAgICB9XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnJvb2ZHYXAuYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5yb29mR2FwLnRpbWVyID0gMDtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLnBhcmVudEVsZW1lbnQ/LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyNDAsIE1hdGguZmxvb3IocmVjdCA/IHJlY3Qud2lkdGggOiB3aW5kb3cuaW5uZXJXaWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyMjAsIE1hdGguZmxvb3IocmVjdCA/IHJlY3QuaGVpZ2h0IDogd2luZG93LmlubmVySGVpZ2h0KSk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gdztcbiAgICB0aGlzLmhlaWdodCA9IGg7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHcgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7d31weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7aH1weGA7XG5cbiAgICAvLyBDZW50ZXIgc3RhZGl1bSBzbGlnaHRseSBiZWxvdyB0b3AgSFVEIHN0cmlwIG9uIGNvbXBhY3Qgc2NyZWVuc1xuICAgIGNvbnN0IHRvcFNhZmUgPSBoIDwgNDUwID8gMjggOiA0MjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gMjQ7XG4gICAgY29uc3QgYXZhaWxIID0gaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlO1xuICAgIGNvbnN0IGF2YWlsVyA9IHcgLSAzNjtcbiAgICB0aGlzLmN4ID0gdyAqIDAuNTtcbiAgICB0aGlzLmN5ID0gdG9wU2FmZSArIGF2YWlsSCAqIDAuNTI7XG4gICAgdGhpcy5tYXhTdGFkaXVtUHggPSBNYXRoLm1heCg3OCwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40Myk7XG4gIH1cblxuICBwdWJsaWMgcmFkaXVzTWV0ZXJzVG9QeChtZXRlcnM6IG51bWJlcik6IG51bWJlciB7XG4gICAgLy8gTWFwIDIwLi42MG0gdG8gNDQlLi45OCUgb2YgbWF4U3RhZGl1bVB4IHNvIHJpbmcgc2NhbGVzIHZpc2libHkgYW5kIGNsZWFybHlcbiAgICBjb25zdCB0ID0gKG1ldGVycyAtIE1JTl9SQURJVVMpIC8gKE1BWF9SQURJVVMgLSBNSU5fUkFESVVTKTtcbiAgICByZXR1cm4gdGhpcy5tYXhTdGFkaXVtUHggKiAoMC40NiArIHQgKiAwLjUyKTtcbiAgfVxuXG4gIHB1YmxpYyBweFRvUmFkaXVzTWV0ZXJzKHB4OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IG5vcm0gPSAocHggLyB0aGlzLm1heFN0YWRpdW1QeCAtIDAuNDYpIC8gMC41MjtcbiAgICBjb25zdCByYXcgPSBNSU5fUkFESVVTICsgbm9ybSAqIChNQVhfUkFESVVTIC0gTUlOX1JBRElVUyk7XG4gICAgY29uc3Qgc25hcHBlZCA9IE1hdGgucm91bmQocmF3IC8gMikgKiAyO1xuICAgIHJldHVybiBNYXRoLm1heChNSU5fUkFESVVTLCBNYXRoLm1pbihNQVhfUkFESVVTLCBzbmFwcGVkKSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0SGFuZGxlUG9zaXRpb25zKG9yZGVyOiBBcmNoaXRlY3R1cmFsT3JkZXIsIHJhZGl1czogbnVtYmVyLCBhbmdsZURlZzogbnVtYmVyKToge1xuICAgIHJhZGl1c0hhbmRsZTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICAgIGFuZ2xlSGFuZGxlOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIH0ge1xuICAgIGNvbnN0IHN0YXJ0UmFkID0gZGVnVG9SYWQob3JkZXIuYmF5U3RhcnREZWcpO1xuICAgIGNvbnN0IHN3ZWVwUmFkID0gZGVnVG9SYWQoYW5nbGVEZWcpO1xuICAgIGNvbnN0IG1pZFJhZCA9IHN0YXJ0UmFkICsgc3dlZXBSYWQgKiAwLjU7XG4gICAgY29uc3QgZW5kUmFkID0gc3RhcnRSYWQgKyBzd2VlcFJhZDtcbiAgICBjb25zdCByUHggPSB0aGlzLnJhZGl1c01ldGVyc1RvUHgocmFkaXVzKTtcblxuICAgIHJldHVybiB7XG4gICAgICByYWRpdXNIYW5kbGU6IHtcbiAgICAgICAgeDogdGhpcy5jeCArIE1hdGguY29zKG1pZFJhZCkgKiByUHgsXG4gICAgICAgIHk6IHRoaXMuY3kgKyBNYXRoLnNpbihtaWRSYWQpICogclB4LFxuICAgICAgfSxcbiAgICAgIGFuZ2xlSGFuZGxlOiB7XG4gICAgICAgIHg6IHRoaXMuY3ggKyBNYXRoLmNvcyhlbmRSYWQpICogclB4LFxuICAgICAgICB5OiB0aGlzLmN5ICsgTWF0aC5zaW4oZW5kUmFkKSAqIHJQeCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBoaXRUZXN0SGFuZGxlKFxuICAgIGNsaWVudFg6IG51bWJlcixcbiAgICBjbGllbnRZOiBudW1iZXIsXG4gICAgb3JkZXI6IEFyY2hpdGVjdHVyYWxPcmRlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBhbmdsZURlZzogbnVtYmVyLFxuICApOiBEcmFnSGFuZGxlS2luZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgY29uc3QgeyByYWRpdXNIYW5kbGUsIGFuZ2xlSGFuZGxlIH0gPSB0aGlzLmdldEhhbmRsZVBvc2l0aW9ucyhvcmRlciwgcmFkaXVzLCBhbmdsZURlZyk7XG4gICAgY29uc3QgaGl0UmFkaXVzID0gMjY7XG5cbiAgICBjb25zdCBkQW5nbGUgPSBNYXRoLmh5cG90KHggLSBhbmdsZUhhbmRsZS54LCB5IC0gYW5nbGVIYW5kbGUueSk7XG4gICAgaWYgKGRBbmdsZSA8PSBoaXRSYWRpdXMpIHJldHVybiAnYW5nbGUnO1xuXG4gICAgY29uc3QgZFJhZGl1cyA9IE1hdGguaHlwb3QoeCAtIHJhZGl1c0hhbmRsZS54LCB5IC0gcmFkaXVzSGFuZGxlLnkpO1xuICAgIGlmIChkUmFkaXVzIDw9IGhpdFJhZGl1cykgcmV0dXJuICdyYWRpdXMnO1xuXG4gICAgcmV0dXJuICdub25lJztcbiAgfVxuXG4gIHB1YmxpYyBwb2ludGVyVG9SYWRpdXMoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHggLSB0aGlzLmN4LCB5IC0gdGhpcy5jeSk7XG4gICAgcmV0dXJuIHRoaXMucHhUb1JhZGl1c01ldGVycyhkaXN0KTtcbiAgfVxuXG4gIHB1YmxpYyBwb2ludGVyVG9BbmdsZURlZyhjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlciwgYmF5U3RhcnREZWc6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgY29uc3QgcHRyRGVnID0gKE1hdGguYXRhbjIoeSAtIHRoaXMuY3ksIHggLSB0aGlzLmN4KSAqIDE4MCkgLyBNYXRoLlBJO1xuICAgIGxldCBkZWx0YSA9IChwdHJEZWcgLSBiYXlTdGFydERlZykgJSAzNjA7XG4gICAgaWYgKGRlbHRhIDwgMCkgZGVsdGEgKz0gMzYwO1xuICAgIGlmIChkZWx0YSA+IDMwMCkgZGVsdGEgPSBNSU5fQU5HTEVfREVHO1xuICAgIGNvbnN0IHNuYXBwZWQgPSBNYXRoLnJvdW5kKGRlbHRhIC8gNSkgKiA1O1xuICAgIHJldHVybiBNYXRoLm1heChNSU5fQU5HTEVfREVHLCBNYXRoLm1pbihNQVhfQU5HTEVfREVHLCBzbmFwcGVkKSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNvbXBsZXRpb25DZWxlYnJhdGlvbihcbiAgICBvcmRlcjogQXJjaGl0ZWN0dXJhbE9yZGVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGFuZ2xlRGVnOiBudW1iZXIsXG4gICAgY29tcGxldGVkQ291bnQ6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5yb29mR2FwLmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucm9vZkdhcC50aW1lciA9IDA7XG5cbiAgICAvLyBTcGF3biBncmVlbiBibHVlcHJpbnQgY2hlY2ttYXJrIGNvbnN0cnVjdGlvbiBjb25mZXR0aSByaXNpbmcgZnJvbSB0aGUgd2VkZ2VcbiAgICBjb25zdCBzdGFydFJhZCA9IGRlZ1RvUmFkKG9yZGVyLmJheVN0YXJ0RGVnKTtcbiAgICBjb25zdCBzd2VlcFJhZCA9IGRlZ1RvUmFkKGFuZ2xlRGVnKTtcbiAgICBjb25zdCByUHggPSB0aGlzLnJhZGl1c01ldGVyc1RvUHgocmFkaXVzKTtcbiAgICBjb25zdCBpbm5lclB4ID0gdGhpcy5tYXhTdGFkaXVtUHggKiAwLjM0O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gc3RhcnRSYWQgKyBNYXRoLnJhbmRvbSgpICogc3dlZXBSYWQ7XG4gICAgICBjb25zdCBkaXN0ID0gaW5uZXJQeCArIE1hdGgucmFuZG9tKCkgKiAoclB4IC0gaW5uZXJQeCk7XG4gICAgICBjb25zdCBweCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhhKSAqIGRpc3Q7XG4gICAgICBjb25zdCBweSA9IHRoaXMuY3kgKyBNYXRoLnNpbihhKSAqIGRpc3Q7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogcHgsXG4gICAgICAgIHk6IHB5LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgIHZ5OiAtKDQ4ICsgTWF0aC5yYW5kb20oKSAqIDU2KSxcbiAgICAgICAgc2l6ZTogaSA8IDExID8gMTQgKyBNYXRoLnJhbmRvbSgpICogNiA6IDQgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuNDUgKyBNYXRoLnJhbmRvbSgpICogMC43NSxcbiAgICAgICAgc3dheVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHN3YXlBbXA6IDEwICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICBraW5kOiBpIDwgMTEgPyAnY2hlY2snIDogJ3NwYXJrJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlcXVlbnRpYWxseSBpZ25pdGUgc3RhZGl1bSBmbG9vZGxpZ2h0cyBhcm91bmQgdGhlIHJpbmchXG4gICAgLy8gTGlnaHQgdXAgMiBuZXcgbGlnaHRzIHBlciBjb21wbGV0ZWQgb3JkZXIgKDE2IGxpZ2h0cyB0b3RhbCBhY3Jvc3MgOCBvcmRlcnMpLFxuICAgIC8vIHByaW9yaXRpemluZyB0b3dlcnMgY2xvc2VzdCB0byB0aGUgY29tcGxldGVkIHdlZGdlLlxuICAgIGNvbnN0IHRhcmdldExpdENvdW50ID0gTWF0aC5taW4oTlVNX1NUQURJVU1fTElHSFRTLCBjb21wbGV0ZWRDb3VudCAqIDIpO1xuICAgIGNvbnN0IHVubGl0ID0gdGhpcy5saWdodHMuZmlsdGVyKChsKSA9PiAhbC5saXQpO1xuICAgIGNvbnN0IG1pZFJhZCA9IHN0YXJ0UmFkICsgc3dlZXBSYWQgKiAwLjU7XG4gICAgdW5saXQuc29ydCgoYSwgYikgPT4ge1xuICAgICAgY29uc3QgZGEgPSBNYXRoLmFicyhNYXRoLmF0YW4yKE1hdGguc2luKGEuYW5nbGVSYWQgLSBtaWRSYWQpLCBNYXRoLmNvcyhhLmFuZ2xlUmFkIC0gbWlkUmFkKSkpO1xuICAgICAgY29uc3QgZGIgPSBNYXRoLmFicyhNYXRoLmF0YW4yKE1hdGguc2luKGIuYW5nbGVSYWQgLSBtaWRSYWQpLCBNYXRoLmNvcyhiLmFuZ2xlUmFkIC0gbWlkUmFkKSkpO1xuICAgICAgcmV0dXJuIGRhIC0gZGI7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0b0lnbml0ZSA9IE1hdGgubWF4KDIsIHRhcmdldExpdENvdW50IC0gKE5VTV9TVEFESVVNX0xJR0hUUyAtIHVubGl0Lmxlbmd0aCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTWF0aC5taW4odG9JZ25pdGUsIHVubGl0Lmxlbmd0aCk7IGkrKykge1xuICAgICAgdW5saXRbaV0ubGl0ID0gdHJ1ZTtcbiAgICAgIHVubGl0W2ldLmlnbml0ZURlbGF5ID0gaSAqIDAuMTY7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJSb29mR2FwKGNvbmZ1c2VkQXJjU2VjdG9yOiBib29sZWFuLCBtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnJvb2ZHYXAgPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICB0aW1lcjogNC4yLFxuICAgICAgbWF4VGltZXI6IDQuMixcbiAgICAgIGNvbmZ1c2VkQXJjU2VjdG9yLFxuICAgICAgZ2FwU2V2ZXJpdHk6IGNvbmZ1c2VkQXJjU2VjdG9yID8gMS4wIDogMC42NSxcbiAgICAgIG1lc3NhZ2UsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhclJvb2ZHYXAoKTogdm9pZCB7XG4gICAgdGhpcy5yb29mR2FwLmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucm9vZkdhcC50aW1lciA9IDA7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICAvLyBVcGRhdGUgc3RhZGl1bSBmbG9vZGxpZ2h0c1xuICAgIGZvciAoY29uc3QgbGlnaHQgb2YgdGhpcy5saWdodHMpIHtcbiAgICAgIGlmIChsaWdodC5saXQpIHtcbiAgICAgICAgaWYgKGxpZ2h0Lmlnbml0ZURlbGF5ID4gMCkge1xuICAgICAgICAgIGxpZ2h0Lmlnbml0ZURlbGF5IC09IGR0O1xuICAgICAgICAgIGlmIChsaWdodC5pZ25pdGVEZWxheSA8PSAwKSB7XG4gICAgICAgICAgICBsaWdodC5pZ25pdGVEZWxheSA9IDA7XG4gICAgICAgICAgICB0aGlzLm9uTGlnaHRJZ25pdGVkPy4oKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAobGlnaHQuaW50ZW5zaXR5IDwgMSkge1xuICAgICAgICAgIGxpZ2h0LmludGVuc2l0eSA9IE1hdGgubWluKDEsIGxpZ2h0LmludGVuc2l0eSArIGR0ICogMy4yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSByb29mIGdhcCBkcmFmdCBhbmltYXRpb25cbiAgICBpZiAodGhpcy5yb29mR2FwLmFjdGl2ZSkge1xuICAgICAgdGhpcy5yb29mR2FwLnRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5yb29mR2FwLnRpbWVyIC0gZHQpO1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuZHJhZnRTdHJlYWtzKSB7XG4gICAgICAgIHMucmFkaWFsUHJvZ3Jlc3MgPSAocy5yYWRpYWxQcm9ncmVzcyArIGR0ICogcy5zcGVlZCkgJSAxO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucm9vZkdhcC50aW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucm9vZkdhcC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgZ3JlZW4gYmx1ZXByaW50IGNoZWNrbWFyayBjb25mZXR0aVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSAocC52eCArIE1hdGguc2luKHRoaXMudGltZSAqIDQgKyBwLnN3YXlQaGFzZSkgKiBwLnN3YXlBbXApICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eSAqPSAwLjk4NTtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgcC5hbHBoYSA9IHByb2dyZXNzIDwgMC43ID8gMSA6IDEgLSAocHJvZ3Jlc3MgLSAwLjcpIC8gMC4zO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZSwgYWN0aXZlT3JkZXI6IEFyY2hpdGVjdHVyYWxPcmRlciB8IG51bGwsIGhvdmVyZWRIYW5kbGU6IERyYWdIYW5kbGVLaW5kKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIHRoaXMuZHJhd0JsdWVwcmludEJhY2tkcm9wKGN0eCk7XG4gICAgdGhpcy5kcmF3QWVyaWFsU3RhZGl1bUJhc2UoY3R4KTtcblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd1RpdGxlQXR0cmFjdFdlZGdlKGN0eCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERyYXcgcGVybWFuZW50bHkgaW5zdGFsbGVkIGNvbXBsZXRlZCBjYW5vcHkgd2VkZ2VzXG4gICAgICBmb3IgKGNvbnN0IHcgb2Ygc3RhdGUuY29tcGxldGVkV2VkZ2VzKSB7XG4gICAgICAgIHRoaXMuZHJhd0NvbXBsZXRlZFdlZGdlKGN0eCwgdy5iYXlTdGFydERlZywgdy5yYWRpdXMsIHcuYW5nbGVEZWcsIHcub3JkZXJUeXBlKTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyBjdXJyZW50bHkgZHJhZnRlZCB3ZWRnZVxuICAgICAgaWYgKGFjdGl2ZU9yZGVyICYmIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuZHJhd0FjdGl2ZURyYWZ0V2VkZ2UoY3R4LCBzdGF0ZSwgYWN0aXZlT3JkZXIsIGhvdmVyZWRIYW5kbGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgc3RhZGl1bSBmbG9vZGxpZ2h0IHRvd2VycyAmIHdhcm0gbGlnaHQgY29uZXNcbiAgICB0aGlzLmRyYXdTdGFkaXVtTGlnaHRzKGN0eCwgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKTtcblxuICAgIC8vIERyYXcgY29uc3RydWN0aW9uIGNvbmZldHRpIChncmVlbiBibHVlcHJpbnQgY2hlY2ttYXJrcylcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoY3R4KTtcblxuICAgIC8vIERyYXcgc3VidGxlIGFyY2hpdGVjdHVyYWwgc2NhbGUgYmFyICYgY29tcGFzcyBsYWJlbFxuICAgIHRoaXMuZHJhd0JsdWVwcmludEFubm90YXRpb25zKGN0eCwgc3RhdGUpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JsdWVwcmludEJhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMuY3gsXG4gICAgICB0aGlzLmN5LFxuICAgICAgdGhpcy5tYXhTdGFkaXVtUHggKiAwLjE1LFxuICAgICAgdGhpcy5jeCxcbiAgICAgIHRoaXMuY3ksXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjc4LFxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxMjI1M2UnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjYsICcjMGMxODI5Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNzEwMWMnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gU3VidGxlIGFyY2hpdGVjdHVyYWwgYmx1ZXByaW50IGdyaWQgKG1pbm9yICsgbWFqb3IpXG4gICAgY29uc3QgbWlub3JTdGVwID0gMjQ7XG4gICAgY29uc3QgbWFqb3JTdGVwID0gbWlub3JTdGVwICogNDtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IHRoaXMuY3ggJSBtaW5vclN0ZXA7IHggPCB0aGlzLndpZHRoOyB4ICs9IG1pbm9yU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgdGhpcy5oZWlnaHQpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gdGhpcy5jeSAlIG1pbm9yU3RlcDsgeSA8IHRoaXMuaGVpZ2h0OyB5ICs9IG1pbm9yU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy53aWR0aCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gdGhpcy5jeCAlIG1ham9yU3RlcDsgeCA8IHRoaXMud2lkdGg7IHggKz0gbWFqb3JTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCB0aGlzLmhlaWdodCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSB0aGlzLmN5ICUgbWFqb3JTdGVwOyB5IDwgdGhpcy5oZWlnaHQ7IHkgKz0gbWFqb3JTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIGNlbnRlciBkYXR1bSBjcm9zc2hhaXJzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xNiknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRoaXMuY3ggLSB0aGlzLm1heFN0YWRpdW1QeCAqIDEuMTgsIHRoaXMuY3kpO1xuICAgIGN0eC5saW5lVG8odGhpcy5jeCArIHRoaXMubWF4U3RhZGl1bVB4ICogMS4xOCwgdGhpcy5jeSk7XG4gICAgY3R4Lm1vdmVUbyh0aGlzLmN4LCB0aGlzLmN5IC0gdGhpcy5tYXhTdGFkaXVtUHggKiAxLjE4KTtcbiAgICBjdHgubGluZVRvKHRoaXMuY3gsIHRoaXMuY3kgKyB0aGlzLm1heFN0YWRpdW1QeCAqIDEuMTgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWVyaWFsU3RhZGl1bUJhc2UoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCBvdXRlclIgPSB0aGlzLm1heFN0YWRpdW1QeCAqIDEuMDM7XG4gICAgY29uc3QgY29uY291cnNlUiA9IHRoaXMubWF4U3RhZGl1bVB4ICogMC45NjtcbiAgICBjb25zdCBtaWRUaWVyUiA9IHRoaXMubWF4U3RhZGl1bVB4ICogMC42ODtcbiAgICBjb25zdCBpbm5lckJvd2xSID0gdGhpcy5tYXhTdGFkaXVtUHggKiAwLjQyO1xuICAgIGNvbnN0IHBpdGNoUiA9IHRoaXMubWF4U3RhZGl1bVB4ICogMC4zMTtcblxuICAgIC8vIE91dGVyIHN0YWRpdW0gc2hhZG93IC8gZm91bmRhdGlvbiByaW5nXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLmN4LCB0aGlzLmN5LCBvdXRlclIgKyA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDMsIDgsIDE4LCAwLjU1KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIE1haW4gY2lyY3VsYXIgc3RhZGl1bSBjb25jcmV0ZSBkZWNrXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgb3V0ZXJSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTQyMzM2JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb25jZW50cmljIHNlYXRpbmcgYm93bCByaW5nc1xuICAgIGNvbnN0IHJpbmdSYWRpaSA9IFswLjk2LCAwLjg2LCAwLjc3LCAwLjY4LCAwLjU4LCAwLjUsIDAuNDJdO1xuICAgIHJpbmdSYWRpaS5mb3JFYWNoKChmYWN0b3IsIGlkeCkgPT4ge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0aGlzLmN4LCB0aGlzLmN5LCB0aGlzLm1heFN0YWRpdW1QeCAqIGZhY3RvciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgaWR4ID09PSAwIHx8IGlkeCA9PT0gMyB8fCBpZHggPT09IDZcbiAgICAgICAgICA/ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuMzApJ1xuICAgICAgICAgIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlkeCA9PT0gMCA/IDEuNSA6IDE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBSYWRpYWwgc3RydWN0dXJhbCByaWJzIC8gc2VhdGluZyBhaXNsZXMgKDI0IGJheXMpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMjQpICogTWF0aC5QSSAqIDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRoaXMuY3ggKyBNYXRoLmNvcyhhKSAqIGlubmVyQm93bFIsIHRoaXMuY3kgKyBNYXRoLnNpbihhKSAqIGlubmVyQm93bFIpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLmN4ICsgTWF0aC5jb3MoYSkgKiBjb25jb3Vyc2VSLCB0aGlzLmN5ICsgTWF0aC5zaW4oYSkgKiBjb25jb3Vyc2VSKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcmFkaXVzIGd1aWRlIHRpY2tzICgyMG0sIDMwbSwgNDBtLCA1MG0sIDYwbSlcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDgpJztcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDRdKTtcbiAgICBmb3IgKGNvbnN0IHJNIG9mIFsyMCwgMzAsIDQwLCA1MCwgNjBdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHRoaXMuY3gsIHRoaXMuY3ksIHRoaXMucmFkaXVzTWV0ZXJzVG9QeChyTSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIElubmVyIGJvd2wgYXByb25cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLmN4LCB0aGlzLmN5LCBpbm5lckJvd2xSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGUyMDMwJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQWVyaWFsIHN0YWRpdW0gdHVyZiBmaWVsZCAoY2xlYW4gYXJjaGl0ZWN0dXJhbCBlbWVyYWxkKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRoaXMuY3gsIHRoaXMuY3ksIHBpdGNoUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGNvbnN0IHR1cmZHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHRoaXMuY3gsIHRoaXMuY3ksIDQsIHRoaXMuY3gsIHRoaXMuY3ksIHBpdGNoUik7XG4gICAgdHVyZkdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTM0ZTRhJyk7XG4gICAgdHVyZkdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMGQzNjM2Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHR1cmZHcmFkO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTEwLCAyMzEsIDE4MywgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ3Jpc3AgcGl0Y2ggZmllbGQgbWFya2luZ3MgaW5zaWRlIHRoZSBjaXJjbGVcbiAgICBjb25zdCBmaWVsZFcgPSBwaXRjaFIgKiAxLjI4O1xuICAgIGNvbnN0IGZpZWxkSCA9IHBpdGNoUiAqIDAuODQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTY3LCAyNDMsIDIwOCwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VSZWN0KHRoaXMuY3ggLSBmaWVsZFcgKiAwLjUsIHRoaXMuY3kgLSBmaWVsZEggKiAwLjUsIGZpZWxkVywgZmllbGRIKTtcbiAgICAvLyBIYWxmd2F5IGxpbmUgJiBjZW50ZXIgY2lyY2xlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5jeCwgdGhpcy5jeSAtIGZpZWxkSCAqIDAuNSk7XG4gICAgY3R4LmxpbmVUbyh0aGlzLmN4LCB0aGlzLmN5ICsgZmllbGRIICogMC41KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgcGl0Y2hSICogMC4yMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIE91dGVyIGNvbXBhc3MgZGVncmVlIHRpY2tzIGV2ZXJ5IDE1IGRlZ3JlZXNcbiAgICBjb25zdCB0aWNrSW5uZXIgPSBvdXRlclIgKyAzO1xuICAgIGZvciAobGV0IGRlZyA9IDA7IGRlZyA8IDM2MDsgZGVnICs9IDE1KSB7XG4gICAgICBjb25zdCBhID0gZGVnVG9SYWQoZGVnIC0gOTApO1xuICAgICAgY29uc3QgaXNNYWpvciA9IGRlZyAlIDQ1ID09PSAwO1xuICAgICAgY29uc3QgdGlja091dGVyID0gb3V0ZXJSICsgKGlzTWFqb3IgPyAxMSA6IDYpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNNYWpvciA/ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNSknIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzTWFqb3IgPyAxLjUgOiAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0aGlzLmN4ICsgTWF0aC5jb3MoYSkgKiB0aWNrSW5uZXIsIHRoaXMuY3kgKyBNYXRoLnNpbihhKSAqIHRpY2tJbm5lcik7XG4gICAgICBjdHgubGluZVRvKHRoaXMuY3ggKyBNYXRoLmNvcyhhKSAqIHRpY2tPdXRlciwgdGhpcy5jeSArIE1hdGguc2luKGEpICogdGlja091dGVyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgZGF0dW0gcGluXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3VidGxlIG1pZC10aWVyIHN0cnVjdHVyYWwgaGlnaGxpZ2h0XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgbWlkVGllclIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjA4KSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlQXR0cmFjdFdlZGdlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3Qgc3dlZXBEZWcgPSA3NSArIE1hdGguc2luKHRoaXMudGltZSAqIDAuOCkgKiAyNTtcbiAgICBjb25zdCBzdGFydERlZyA9IC05MCArIHRoaXMudGltZSAqIDE4O1xuICAgIGNvbnN0IHN0YXJ0UmFkID0gZGVnVG9SYWQoc3RhcnREZWcpO1xuICAgIGNvbnN0IGVuZFJhZCA9IGRlZ1RvUmFkKHN0YXJ0RGVnICsgc3dlZXBEZWcpO1xuICAgIGNvbnN0IHJQeCA9IHRoaXMucmFkaXVzTWV0ZXJzVG9QeCg0NiArIE1hdGguc2luKHRoaXMudGltZSAqIDEuMSkgKiA2KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5jeCwgdGhpcy5jeSk7XG4gICAgY3R4LmFyYyh0aGlzLmN4LCB0aGlzLmN5LCByUHgsIHN0YXJ0UmFkLCBlbmRSYWQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodGhpcy5jeCwgdGhpcy5jeSwgMTAsIHRoaXMuY3gsIHRoaXMuY3ksIHJQeCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA4KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNywgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjI4KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNDUpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmJiZjI0JztcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRoaXMuY3gsIHRoaXMuY3ksIHJQeCwgc3RhcnRSYWQsIGVuZFJhZCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU2Vjb25kYXJ5IGNvbXBsZXRlZCBhZXN0aGV0aWMgd2VkZ2Ugb3Bwb3NpdGVcbiAgICB0aGlzLmRyYXdDb21wbGV0ZWRXZWRnZShjdHgsIHN0YXJ0RGVnICsgMTU1LCA0MiwgNjUsICdib3RoJyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbXBsZXRlZFdlZGdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGJheVN0YXJ0RGVnOiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgYW5nbGVEZWc6IG51bWJlcixcbiAgICBvcmRlclR5cGU6ICdhcmMnIHwgJ3NlY3RvcicgfCAnYm90aCcsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0UmFkID0gZGVnVG9SYWQoYmF5U3RhcnREZWcpO1xuICAgIGNvbnN0IGVuZFJhZCA9IGRlZ1RvUmFkKGJheVN0YXJ0RGVnICsgYW5nbGVEZWcpO1xuICAgIGNvbnN0IHJQeCA9IHRoaXMucmFkaXVzTWV0ZXJzVG9QeChyYWRpdXMpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBUcmFuc2x1Y2VudCBlbWVyYWxkLXRlYWwgZmluaXNoZWQgYXJjaGl0ZWN0dXJhbCBjYW5vcHlcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICBjdHguYXJjKHRoaXMuY3gsIHRoaXMuY3ksIHJQeCwgc3RhcnRSYWQsIGVuZFJhZCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPVxuICAgICAgb3JkZXJUeXBlID09PSAnYXJjJyA/ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4xMiknIDogJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjI0KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgMjMxLCAxODMsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEZpbmlzaGVkIG91dGVyIHJhaWxpbmcgYXJjXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgclB4LCBzdGFydFJhZCwgZW5kUmFkKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IG9yZGVyVHlwZSA9PT0gJ3NlY3RvcicgPyAyIDogMy41O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWN0aXZlRHJhZnRXZWRnZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzdGF0ZTogR2FtZVN0YXRlLFxuICAgIG9yZGVyOiBBcmNoaXRlY3R1cmFsT3JkZXIsXG4gICAgaG92ZXJlZEhhbmRsZTogRHJhZ0hhbmRsZUtpbmQsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0UmFkID0gZGVnVG9SYWQob3JkZXIuYmF5U3RhcnREZWcpO1xuICAgIGNvbnN0IHN3ZWVwUmFkID0gZGVnVG9SYWQoc3RhdGUuYW5nbGVEZWcpO1xuICAgIGNvbnN0IGVuZFJhZCA9IHN0YXJ0UmFkICsgc3dlZXBSYWQ7XG4gICAgY29uc3QgYnVkZ2V0UmFkID0gc3RhcnRSYWQgKyBkZWdUb1JhZChvcmRlci5idWRnZXRMaW1pdERlZyk7XG4gICAgY29uc3QgclB4ID0gdGhpcy5yYWRpdXNNZXRlcnNUb1B4KHN0YXRlLnJhZGl1cyk7XG4gICAgY29uc3Qgb3ZlckJ1ZGdldCA9IHN0YXRlLmFuZ2xlRGVnID4gb3JkZXIuYnVkZ2V0TGltaXREZWc7XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gMS4gU3VidGxlIGJ1ZGdldCBsaW1pdCBib3VuZGFyeSByYXkgb24gdGhlIHN0YWRpdW0gYmx1ZXByaW50XG4gICAgY29uc3QgYnVkZ2V0UmF5UiA9IHRoaXMubWF4U3RhZGl1bVB4ICogMS4wNztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBvdmVyQnVkZ2V0ID8gJ3JnYmEoMjQ4LCAxMTMsIDExMywgMC44NSknIDogJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjQyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IG92ZXJCdWRnZXQgPyAyIDogMS4zO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRoaXMuY3gsIHRoaXMuY3kpO1xuICAgIGN0eC5saW5lVG8oXG4gICAgICB0aGlzLmN4ICsgTWF0aC5jb3MoYnVkZ2V0UmFkKSAqIGJ1ZGdldFJheVIsXG4gICAgICB0aGlzLmN5ICsgTWF0aC5zaW4oYnVkZ2V0UmFkKSAqIGJ1ZGdldFJheVIsXG4gICAgKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIDIuIE1haW4gZ2xvd2luZyB0cmFuc2x1Y2VudCBjYW5vcHkgc2VjdG9yIHdlZGdlXG4gICAgY29uc3QgbWFpbkVuZFJhZCA9IG92ZXJCdWRnZXQgPyBidWRnZXRSYWQgOiBlbmRSYWQ7XG5cbiAgICBpZiAodGhpcy5yb29mR2FwLmFjdGl2ZSkge1xuICAgICAgdGhpcy5kcmF3RnJhY3R1cmVkUm9vZkdhcFdlZGdlKGN0eCwgc3RhcnRSYWQsIGVuZFJhZCwgclB4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgclB4LCBzdGFydFJhZCwgbWFpbkVuZFJhZCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAgIGNvbnN0IHdlZGdlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh0aGlzLmN4LCB0aGlzLmN5LCA4LCB0aGlzLmN4LCB0aGlzLmN5LCByUHgpO1xuICAgICAgaWYgKG9yZGVyLm9yZGVyVHlwZSA9PT0gJ2FyYycpIHtcbiAgICAgICAgd2VkZ2VHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDYpJyk7XG4gICAgICAgIHdlZGdlR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjIyKScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgd2VkZ2VHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTQpJyk7XG4gICAgICAgIHdlZGdlR3JhZC5hZGRDb2xvclN0b3AoMC42NSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM0KScpO1xuICAgICAgICB3ZWRnZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNDgpJyk7XG4gICAgICB9XG4gICAgICBjdHguZmlsbFN0eWxlID0gd2VkZ2VHcmFkO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gQXJjaGl0ZWN0dXJhbCB0cnVzcyByaWJzIGluc2lkZSB0aGUgY2Fub3B5IHdlZGdlXG4gICAgICBjb25zdCBudW1SaWJzID0gTWF0aC5tYXgoMiwgTWF0aC5yb3VuZChzdGF0ZS5hbmdsZURlZyAvIDIwKSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjMyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgbnVtUmliczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHJpYkEgPSBzdGFydFJhZCArIChpIC8gbnVtUmlicykgKiAobWFpbkVuZFJhZCAtIHN0YXJ0UmFkKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHRoaXMuY3gsIHRoaXMuY3kpO1xuICAgICAgICBjdHgubGluZVRvKHRoaXMuY3ggKyBNYXRoLmNvcyhyaWJBKSAqIHJQeCwgdGhpcy5jeSArIE1hdGguc2luKHJpYkEpICogclB4KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIE92ZXItYnVkZ2V0IGFuZ3VsYXIgb3ZlcnJ1biB6b25lIChjcmltc29uIHdhcm5pbmcgc2VjdG9yISlcbiAgICBpZiAob3ZlckJ1ZGdldCAmJiAhdGhpcy5yb29mR2FwLmFjdGl2ZSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICAgIGN0eC5hcmModGhpcy5jeCwgdGhpcy5jeSwgclB4LCBidWRnZXRSYWQsIGVuZFJhZCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjM5LCA2OCwgNjgsIDAuMzYpJztcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjg3MTcxJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBPdmVyLWJ1ZGdldCBhcmMgcmltXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHRoaXMuY3gsIHRoaXMuY3ksIHJQeCwgYnVkZ2V0UmFkLCBlbmRSYWQpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlZjQ0NDQnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gNC4gUmFkaWFsIGJvdW5kYXJ5IGVkZ2VzIChyIGFybXMpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTg2LCAyMzAsIDI1MywgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRoaXMuY3gsIHRoaXMuY3kpO1xuICAgIGN0eC5saW5lVG8odGhpcy5jeCArIE1hdGguY29zKHN0YXJ0UmFkKSAqIHJQeCwgdGhpcy5jeSArIE1hdGguc2luKHN0YXJ0UmFkKSAqIHJQeCk7XG4gICAgY3R4Lm1vdmVUbyh0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICBjdHgubGluZVRvKHRoaXMuY3ggKyBNYXRoLmNvcyhlbmRSYWQpICogclB4LCB0aGlzLmN5ICsgTWF0aC5zaW4oZW5kUmFkKSAqIHJQeCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gNS4gQ3VydmVkIG91dGVyLXdhbGwgcmFpbGluZyAoQXJjIExlbmd0aCBzKSBsdW1pbm91cyByaW1cbiAgICBpZiAoIXRoaXMucm9vZkdhcC5hY3RpdmUpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjb25zdCBoaWdobGlnaHRBcmMgPSBvcmRlci5vcmRlclR5cGUgPT09ICdhcmMnIHx8IG9yZGVyLm9yZGVyVHlwZSA9PT0gJ2JvdGgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0aGlzLmN4LCB0aGlzLmN5LCByUHgsIHN0YXJ0UmFkLCBtYWluRW5kUmFkKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGhpZ2hsaWdodEFyYyA/ICcjZmJiZjI0JyA6ICcjMzhiZGY4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBoaWdobGlnaHRBcmMgPyA1LjUgOiAzO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gaGlnaGxpZ2h0QXJjID8gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjc1KScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNjUpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBPdXRlciByYWlsaW5nIHN0YW5jaGlvbiBkb3RzIGFsb25nIGFyY1xuICAgICAgaWYgKGhpZ2hsaWdodEFyYykge1xuICAgICAgICBjb25zdCBwb3N0cyA9IE1hdGgubWF4KDMsIE1hdGgucm91bmQoc3RhdGUuYW5nbGVEZWcgLyAxMikpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZWYzYzcnO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBwb3N0czsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgcGEgPSBzdGFydFJhZCArIChpIC8gcG9zdHMpICogKG1haW5FbmRSYWQgLSBzdGFydFJhZCk7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmModGhpcy5jeCArIE1hdGguY29zKHBhKSAqIHJQeCwgdGhpcy5jeSArIE1hdGguc2luKHBhKSAqIHJQeCwgMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIENlbnRyYWwgYW5nbGUgYXJjIGluZGljYXRvciBuZWFyIGNlbnRlclxuICAgIGNvbnN0IHRoZXRhQXJjUiA9IE1hdGgubWluKDQ0LCByUHggKiAwLjM0KTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLmN4LCB0aGlzLmN5LCB0aGV0YUFyY1IsIHN0YXJ0UmFkLCBlbmRSYWQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IG92ZXJCdWRnZXQgPyAnI2Y4NzE3MScgOiAnI2ZkZTY4YSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gNy4gQ3Jpc3AgYXJjaGl0ZWN0dXJhbCBtZWFzdXJlbWVudCBjYWxsb3V0cyBvbiBjYW52YXNcbiAgICBjb25zdCBtaWRSYWQgPSBzdGFydFJhZCArIHN3ZWVwUmFkICogMC41O1xuICAgIGNvbnN0IGxhYmVsQW5nbGVSID0gdGhldGFBcmNSICsgMTg7XG4gICAgY29uc3QgYXggPSB0aGlzLmN4ICsgTWF0aC5jb3MobWlkUmFkKSAqIGxhYmVsQW5nbGVSO1xuICAgIGNvbnN0IGF5ID0gdGhpcy5jeSArIE1hdGguc2luKG1pZFJhZCkgKiBsYWJlbEFuZ2xlUjtcbiAgICB0aGlzLmRyYXdDYWxsb3V0UGlsbChcbiAgICAgIGN0eCxcbiAgICAgIGF4LFxuICAgICAgYXksXG4gICAgICBgXHUwM0I4ID0gJHtmb3JtYXRBbmdsZShzdGF0ZS5hbmdsZURlZywgc3RhdGUudW5pdCwgdHJ1ZSl9YCxcbiAgICAgIG92ZXJCdWRnZXQgPyAnI2VmNDQ0NCcgOiAnI2ZkZTY4YScsXG4gICAgKTtcblxuICAgIC8vIFJhZGl1cyBjYWxsb3V0IG9mZnNldCBzbGlnaHRseSBvdXRzaWRlIHRoZSBzdGFydCBhcm0gc28gaXQgbmV2ZXIgb3ZlcmxhcHMgXHUwM0I4XG4gICAgY29uc3QgckxhYmVsRGlzdCA9IHJQeCAqIDAuNjI7XG4gICAgY29uc3QgcGVycFJhZCA9IHN0YXJ0UmFkIC0gTWF0aC5QSSAqIDAuNTtcbiAgICBjb25zdCByeCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhzdGFydFJhZCkgKiByTGFiZWxEaXN0ICsgTWF0aC5jb3MocGVycFJhZCkgKiAyNDtcbiAgICBjb25zdCByeSA9IHRoaXMuY3kgKyBNYXRoLnNpbihzdGFydFJhZCkgKiByTGFiZWxEaXN0ICsgTWF0aC5zaW4ocGVycFJhZCkgKiAyNDtcbiAgICB0aGlzLmRyYXdDYWxsb3V0UGlsbChjdHgsIHJ4LCByeSwgYHIgPSAke3N0YXRlLnJhZGl1c31tYCwgJyM3ZGQzZmMnKTtcblxuICAgIC8vIE92ZXItYnVkZ2V0IHdhcm5pbmcgYmFkZ2UgaWYgZXhjZWVkaW5nIGNsaWVudCBidWRnZXRcbiAgICBpZiAob3ZlckJ1ZGdldCAmJiAhdGhpcy5yb29mR2FwLmFjdGl2ZSkge1xuICAgICAgY29uc3Qgb3ZlckRlZyA9IE1hdGgucm91bmQoc3RhdGUuYW5nbGVEZWcgLSBvcmRlci5idWRnZXRMaW1pdERlZyk7XG4gICAgICBjb25zdCBvdmVyTWlkID0gKGJ1ZGdldFJhZCArIGVuZFJhZCkgKiAwLjU7XG4gICAgICBjb25zdCBveCA9IHRoaXMuY3ggKyBNYXRoLmNvcyhvdmVyTWlkKSAqIChyUHggKyAyNik7XG4gICAgICBjb25zdCBveSA9IHRoaXMuY3kgKyBNYXRoLnNpbihvdmVyTWlkKSAqIChyUHggKyAyNik7XG4gICAgICB0aGlzLmRyYXdDYWxsb3V0UGlsbChjdHgsIG94LCBveSwgYCske292ZXJEZWd9XHUwMEIwIE9WRVIgQlVER0VUYCwgJyNmY2E1YTUnLCAnIzdmMWQxZCcpO1xuICAgIH1cblxuICAgIC8vIDguIEludGVyYWN0aXZlIGRyYWcgaGFuZGxlcyAoUmFkaXVzIHIgJiBBbmdsZSBcdTAzQjgpXG4gICAgY29uc3QgeyByYWRpdXNIYW5kbGUsIGFuZ2xlSGFuZGxlIH0gPSB0aGlzLmdldEhhbmRsZVBvc2l0aW9ucyhvcmRlciwgc3RhdGUucmFkaXVzLCBzdGF0ZS5hbmdsZURlZyk7XG4gICAgdGhpcy5kcmF3RHJhZ0hhbmRsZShjdHgsIHJhZGl1c0hhbmRsZS54LCByYWRpdXNIYW5kbGUueSwgJ3InLCAnIzM4YmRmOCcsIGhvdmVyZWRIYW5kbGUgPT09ICdyYWRpdXMnKTtcbiAgICB0aGlzLmRyYXdEcmFnSGFuZGxlKGN0eCwgYW5nbGVIYW5kbGUueCwgYW5nbGVIYW5kbGUueSwgJ1x1MDNCOCcsICcjZmJiZjI0JywgaG92ZXJlZEhhbmRsZSA9PT0gJ2FuZ2xlJyk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJhY3R1cmVkUm9vZkdhcFdlZGdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHN0YXJ0UmFkOiBudW1iZXIsXG4gICAgZW5kUmFkOiBudW1iZXIsXG4gICAgclB4OiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHBhbmVscyA9IDQ7XG4gICAgY29uc3QgdG90YWxTd2VlcCA9IGVuZFJhZCAtIHN0YXJ0UmFkO1xuICAgIGNvbnN0IGdhcEZyYWN0aW9uID0gMC4yNCAqIHRoaXMucm9vZkdhcC5nYXBTZXZlcml0eTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDEwKTtcblxuICAgIC8vIERyYXcgc2VwYXJhdGVkLCBtaXMtc2l6ZWQgY2Fub3B5IHBhbmVscyBsZWF2aW5nIHZpc2libGUgZGFyayByb29mIGdhcHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBhbmVsczsgaSsrKSB7XG4gICAgICBjb25zdCBwU3RhcnQgPSBzdGFydFJhZCArIChpIC8gcGFuZWxzKSAqIHRvdGFsU3dlZXAgKyAodG90YWxTd2VlcCAvIHBhbmVscykgKiAoZ2FwRnJhY3Rpb24gKiAwLjUpO1xuICAgICAgY29uc3QgcEVuZCA9IHN0YXJ0UmFkICsgKChpICsgMSkgLyBwYW5lbHMpICogdG90YWxTd2VlcCAtICh0b3RhbFN3ZWVwIC8gcGFuZWxzKSAqIChnYXBGcmFjdGlvbiAqIDAuNSk7XG4gICAgICAvLyBTbGlnaHQgcmFkaWFsIHN0YWdnZXIgdG8gZW1waGFzaXplIG1pcy1zaXplZCByb29mIGdlb21ldHJ5XG4gICAgICBjb25zdCBwYW5lbFIgPSByUHggKiAoaSAlIDIgPT09IDAgPyAwLjk0IDogMS4wNCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odGhpcy5jeCwgdGhpcy5jeSk7XG4gICAgICBjdHguYXJjKHRoaXMuY3gsIHRoaXMuY3ksIHBhbmVsUiwgcFN0YXJ0LCBwRW5kKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDgsIDExMywgMTEzLCAwLjI4KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUyLCAxNjUsIDE2NSwgMC44NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gRHJhdyBhbmltYXRlZCBkcmFmdCB3aW5kIHN0cmVhbWxpbmVzIHJ1c2hpbmcgdGhyb3VnaCB0aGUgcm9vZiBnYXAgYmV0d2VlbiBwYW5lbHMhXG4gICAgICBpZiAoaSA8IHBhbmVscyAtIDEpIHtcbiAgICAgICAgY29uc3QgZ2FwQW5nbGUgPSBzdGFydFJhZCArICgoaSArIDEpIC8gcGFuZWxzKSAqIHRvdGFsU3dlZXA7XG4gICAgICAgIC8vIERhcmsgZ2FwIHNlYW0gaGlnaGxpZ2h0XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIzOSwgNjgsIDY4LCAkezAuNTUgKyBwdWxzZSAqIDAuMzV9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHRoaXMuY3ggKyBNYXRoLmNvcyhnYXBBbmdsZSkgKiAodGhpcy5tYXhTdGFkaXVtUHggKiAwLjM2KSwgdGhpcy5jeSArIE1hdGguc2luKGdhcEFuZ2xlKSAqICh0aGlzLm1heFN0YWRpdW1QeCAqIDAuMzYpKTtcbiAgICAgICAgY3R4LmxpbmVUbyh0aGlzLmN4ICsgTWF0aC5jb3MoZ2FwQW5nbGUpICogKHJQeCAqIDEuMDUpLCB0aGlzLmN5ICsgTWF0aC5zaW4oZ2FwQW5nbGUpICogKHJQeCAqIDEuMDUpKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN3aXJsaW5nIHdpbmQgZHJhZnQgc3RyZWFrcyBibG93aW5nIGlud2FyZCB0aHJvdWdoIHRoZSBnYXBzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuZHJhZnRTdHJlYWtzKSB7XG4gICAgICBjb25zdCBhID0gc3RhcnRSYWQgKyBzLmFuZ2xlT2Zmc2V0ICogdG90YWxTd2VlcDtcbiAgICAgIGNvbnN0IHJTdGFydCA9IHJQeCAqICgxLjA2IC0gcy5yYWRpYWxQcm9ncmVzcyAqIDAuNjgpO1xuICAgICAgY29uc3QgckVuZCA9IE1hdGgubWF4KHRoaXMubWF4U3RhZGl1bVB4ICogMC4yMiwgclN0YXJ0IC0gclB4ICogcy5sZW5ndGgpO1xuICAgICAgY29uc3Qgd29iYmxlID0gTWF0aC5zaW4odGhpcy50aW1lICogOSArIHMuYW5nbGVPZmZzZXQgKiAxOCkgKiAwLjA0O1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyMjQsIDI0MiwgMjU0LCAke3MuYWxwaGEgKiAoMSAtIHMucmFkaWFsUHJvZ3Jlc3MgKiAwLjUpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRoaXMuY3ggKyBNYXRoLmNvcyhhKSAqIHJTdGFydCwgdGhpcy5jeSArIE1hdGguc2luKGEpICogclN0YXJ0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKFxuICAgICAgICB0aGlzLmN4ICsgTWF0aC5jb3MoYSArIHdvYmJsZSkgKiAoKHJTdGFydCArIHJFbmQpICogMC41KSxcbiAgICAgICAgdGhpcy5jeSArIE1hdGguc2luKGEgKyB3b2JibGUpICogKChyU3RhcnQgKyByRW5kKSAqIDAuNSksXG4gICAgICAgIHRoaXMuY3ggKyBNYXRoLmNvcyhhKSAqIHJFbmQsXG4gICAgICAgIHRoaXMuY3kgKyBNYXRoLnNpbihhKSAqIHJFbmQsXG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEhpZ2gtY29udHJhc3QgUk9PRiBHQVAgY2FsbG91dFxuICAgIGNvbnN0IG1pZFJhZCA9IChzdGFydFJhZCArIGVuZFJhZCkgKiAwLjU7XG4gICAgY29uc3QgZ3ggPSB0aGlzLmN4ICsgTWF0aC5jb3MobWlkUmFkKSAqIChyUHggKiAwLjcyKTtcbiAgICBjb25zdCBneSA9IHRoaXMuY3kgKyBNYXRoLnNpbihtaWRSYWQpICogKHJQeCAqIDAuNzIpO1xuICAgIHRoaXMuZHJhd0NhbGxvdXRQaWxsKGN0eCwgZ3gsIGd5LCAnUk9PRiBHQVAgXHUyMDE0IERSQUZUIExFQUsnLCAnI2ZlZjJmMicsICcjYjkxYzFjJyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcmFnSGFuZGxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgZ2x5cGg6IHN0cmluZyxcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGFjdGl2ZTogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCByYWQgPSBhY3RpdmUgPyAxMyA6IDEwLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgcmFkLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDkxMzIyJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBhY3RpdmUgPyAzIDogMi4yO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gYWN0aXZlID8gMTIgOiA2O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChnbHlwaCwgeCwgeSArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhbGxvdXRQaWxsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIHRleHRDb2xvcjogc3RyaW5nLFxuICAgIGJnQ29sb3IgPSAncmdiYSg5LCAxOCwgMzIsIDAuODgpJyxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IG1ldHJpY3MgPSBjdHgubWVhc3VyZVRleHQodGV4dCk7XG4gICAgY29uc3QgcGFkWCA9IDc7XG4gICAgY29uc3QgYm94VyA9IG1ldHJpY3Mud2lkdGggKyBwYWRYICogMjtcbiAgICBjb25zdCBib3hIID0gMjA7XG5cbiAgICAvLyBLZWVwIHBpbGwgaW5zaWRlIGNhbnZhcyBib3VuZHNcbiAgICBjb25zdCBjbGFtcGVkWCA9IE1hdGgubWF4KGJveFcgKiAwLjUgKyA4LCBNYXRoLm1pbih0aGlzLndpZHRoIC0gYm94VyAqIDAuNSAtIDgsIHgpKTtcbiAgICBjb25zdCBjbGFtcGVkWSA9IE1hdGgubWF4KGJveEggKiAwLjUgKyA0OCwgTWF0aC5taW4odGhpcy5oZWlnaHQgLSBib3hIICogMC41IC0gMjQsIHkpKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0NvbG9yO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRleHRDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChjbGFtcGVkWCAtIGJveFcgKiAwLjUsIGNsYW1wZWRZIC0gYm94SCAqIDAuNSwgYm94VywgYm94SCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gdGV4dENvbG9yO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIGNsYW1wZWRYLCBjbGFtcGVkWSArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YWRpdW1MaWdodHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGF0dHJhY3RNb2RlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdG93ZXJSID0gdGhpcy5tYXhTdGFkaXVtUHggKiAxLjAzO1xuXG4gICAgZm9yIChjb25zdCBsaWdodCBvZiB0aGlzLmxpZ2h0cykge1xuICAgICAgY29uc3QgbHggPSB0aGlzLmN4ICsgTWF0aC5jb3MobGlnaHQuYW5nbGVSYWQpICogdG93ZXJSO1xuICAgICAgY29uc3QgbHkgPSB0aGlzLmN5ICsgTWF0aC5zaW4obGlnaHQuYW5nbGVSYWQpICogdG93ZXJSO1xuICAgICAgY29uc3QgYXR0cmFjdEdsb3cgPSBhdHRyYWN0TW9kZVxuICAgICAgICA/IDAuMjggKyAwLjIyICogTWF0aC5zaW4odGhpcy50aW1lICogMi4yICsgbGlnaHQuaW5kZXggKiAwLjYpXG4gICAgICAgIDogMDtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IGF0dHJhY3RNb2RlID8gYXR0cmFjdEdsb3cgOiBsaWdodC5pbnRlbnNpdHk7XG5cbiAgICAgIC8vIElsbHVtaW5hdGVkIHN0YWRpdW0gZmxvb2RsaWdodCBjb25lIHBvaW50aW5nIGlud2FyZCBvdmVyIHRoZSBzdGFkaXVtIGJvd2xcbiAgICAgIGlmIChpbnRlbnNpdHkgPiAwLjAyKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGNvbnN0IGlud2FyZEFuZ2xlID0gbGlnaHQuYW5nbGVSYWQgKyBNYXRoLlBJO1xuICAgICAgICBjb25zdCBjb25lTGVuID0gdGhpcy5tYXhTdGFkaXVtUHggKiAwLjcyO1xuICAgICAgICBjb25zdCBzcHJlYWQgPSAwLjI0O1xuXG4gICAgICAgIGNvbnN0IGNvbmVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGx4LCBseSwgMiwgbHgsIGx5LCBjb25lTGVuKTtcbiAgICAgICAgY29uZUdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NCwgMjQ5LCAxOTUsICR7MC40MiAqIGludGVuc2l0eX0pYCk7XG4gICAgICAgIGNvbmVHcmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDI1MywgMjI0LCA3MSwgJHswLjE1ICogaW50ZW5zaXR5fSlgKTtcbiAgICAgICAgY29uZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1MywgMjI0LCA3MSwgMCknKTtcblxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8obHgsIGx5KTtcbiAgICAgICAgY3R4LmFyYyhseCwgbHksIGNvbmVMZW4sIGlud2FyZEFuZ2xlIC0gc3ByZWFkLCBpbndhcmRBbmdsZSArIHNwcmVhZCk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbmVHcmFkO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIC8vIFdhcm0gYnVsYiBoYWxvXG4gICAgICAgIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQobHgsIGx5LCAxLCBseCwgbHksIDE4KTtcbiAgICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyNTEsIDIzNSwgJHswLjk1ICogaW50ZW5zaXR5fSlgKTtcbiAgICAgICAgaGFsby5hZGRDb2xvclN0b3AoMC40NSwgYHJnYmEoMjUwLCAyMDQsIDIxLCAkezAuNDUgKiBpbnRlbnNpdHl9KWApO1xuICAgICAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTAsIDIwNCwgMjEsIDApJyk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhseCwgbHksIDE4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBQaHlzaWNhbCBzdGFkaXVtIGxpZ2h0IHB5bG9uIGZpeHR1cmVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobHgsIGx5LCA0LjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpbnRlbnNpdHkgPiAwLjIgPyAnI2ZlZjA4YScgOiAnIzMzNDE1NSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW50ZW5zaXR5ID4gMC4yID8gJyNmYWNjMTUnIDogJyM2NDc0OGInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwLmFscGhhKSk7XG5cbiAgICAgIGlmIChwLmtpbmQgPT09ICdjaGVjaycpIHtcbiAgICAgICAgLy8gR3JlZW4gYmx1ZXByaW50IGNoZWNrbWFyayBiYWRnZSBmbG9hdGluZyB1cCAoY29uc3RydWN0aW9uIGNvbmZldHRpKVxuICAgICAgICBjb25zdCByID0gcC5zaXplICogMC43MjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHAueCwgcC55LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCA3OCwgNTksIDAuODUpJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGQzOTknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIENyaXNwIHZlY3RvciBjaGVja21hcmsgaW5zaWRlIGJsdWVwcmludCBjaXJjbGVcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHAueCAtIHIgKiAwLjQyLCBwLnkgKyByICogMC4wMik7XG4gICAgICAgIGN0eC5saW5lVG8ocC54IC0gciAqIDAuMSwgcC55ICsgciAqIDAuMzYpO1xuICAgICAgICBjdHgubGluZVRvKHAueCArIHIgKiAwLjQ1LCBwLnkgLSByICogMC4zNCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmVlN2I3JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBBcmNoaXRlY3R1cmFsIGRyYWZ0aW5nIGRpYW1vbmQgc3BhcmtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICAgIGN0eC5yb3RhdGUoTWF0aC5QSSAvIDQpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNhN2YzZDAnO1xuICAgICAgICBjdHguZmlsbFJlY3QoLXAuc2l6ZSAqIDAuNSwgLXAuc2l6ZSAqIDAuNSwgcC5zaXplLCBwLnNpemUpO1xuICAgICAgfVxuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JsdWVwcmludEFubm90YXRpb25zKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgbGl0Q291bnQgPSB0aGlzLmxpZ2h0cy5maWx0ZXIoKGwpID0+IGwubGl0KS5sZW5ndGg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc0MDAgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjY1KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgYEFFUklBTCBTVEFESVVNIFBMQU4gIHwgIEZMT09ETElHSFRTOiAke2xpdENvdW50fS8ke05VTV9TVEFESVVNX0xJR0hUU31gLFxuICAgICAgMTYsXG4gICAgICB0aGlzLmhlaWdodCAtIDEyLFxuICAgICk7XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy53aWR0aCA+PSA1MjApIHtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNjUpJztcbiAgICAgIGN0eC5maWxsVGV4dCgnRFJBRyByIC8gXHUwM0I4IEhBTkRMRVMgT1IgVVNFIENPTlNPTEUnLCB0aGlzLndpZHRoIC0gMTYsIHRoaXMuaGVpZ2h0IC0gMTIpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQkFTRV9PUkRFUl9QT0lOVFMsXG4gIGNhbGNBcmNMZW5ndGgsXG4gIGNhbGNTZWN0b3JBcmVhLFxuICBjYWxjdWxhdGVSYW5rLFxuICBkZWdUb1JhZCxcbiAgZm9ybWF0QW5nbGUsXG4gIGZvcm1hdE9yZGVyU2NvcGUsXG4gIGdlbmVyYXRlQmlkQ2hpcHMsXG4gIGlzQ2xvc2VFbm91Z2gsXG4gIE1BWF9BTkdMRV9ERUcsXG4gIE1BWF9SQURJVVMsXG4gIE1JTl9BTkdMRV9ERUcsXG4gIE1JTl9SQURJVVMsXG4gIE9SREVSUyxcbiAgUEVOQUxUWV9QRVJfT1ZFUl9CVURHRVRfREVHLFxuICBQRVJGRUNUX0JPTlVTX1BPSU5UUyxcbiAgcm91bmQxLFxufSBmcm9tICcuL29yZGVycyc7XG5pbXBvcnQgeyBTdGFkaXVtUmVuZGVyZXIsIHR5cGUgRHJhZ0hhbmRsZUtpbmQgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHsgQXJjaGl0ZWN0dXJhbE9yZGVyLCBHYW1lSGFuZGxlLCBHYW1lU3RhdGUsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFJhbms6ICdDJyxcbiAgb3JkZXJzQ29tcGxldGVkQmVzdDogMCxcbn07XG5cbmZ1bmN0aW9uIGdldEVsPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIERPTSBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gZWwgYXMgVDtcbn1cblxuY2xhc3MgUmFkaWFsQ2Fub3B5R2FtZSB7XG4gIHB1YmxpYyBzdGF0ZTogR2FtZVN0YXRlO1xuICBwcml2YXRlIHJlbmRlcmVyOiBTdGFkaXVtUmVuZGVyZXI7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG4gIHByaXZhdGUgZHJhZ2dpbmdIYW5kbGU6IERyYWdIYW5kbGVLaW5kID0gJ25vbmUnO1xuICBwcml2YXRlIGhvdmVyZWRIYW5kbGU6IERyYWdIYW5kbGVLaW5kID0gJ25vbmUnO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnNvbGVQYW5lbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEludGVncml0eTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkT3JkZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQmVzdEVsOiBIVE1MRWxlbWVudDtcblxuICAvLyBPcmRlciB0aWNrZXQgRE9NXG4gIHByaXZhdGUgdGlja2V0Q29kZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlja2V0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpY2tldENsaWVudDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlja2V0UmFkaXVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aWNrZXRBbmdsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGlja2V0U2NvcGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpY2tldEJ1ZGdldDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gQ2FsaWJyYXRvciBET01cbiAgcHJpdmF0ZSByYWRpdXNTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmFkaXVzVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFuZ2xlU2xpZGVyOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGFuZ2xlVmFsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHVuaXRUb2dnbGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnZlcnNpb25QaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidWRnZXRCYXJGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidWRnZXRTdGF0dXNUZXh0OiBIVE1MRWxlbWVudDtcblxuICAvLyBTcGVjIGlucHV0cyBET01cbiAgcHJpdmF0ZSBhcmNGaWVsZEdyb3VwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhcmNJbnB1dEVsOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGFyY0NoaXBzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlY3RvckZpZWxkR3JvdXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNlY3RvcklucHV0RWw6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VjdG9yQ2hpcHNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZm9ybXVsYURyYXdlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZm9ybXVsYVRvZ2dsZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gRmVlZGJhY2sgJiBTdWJtaXQgRE9NXG4gIHByaXZhdGUgZmVlZGJhY2tCb3g6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrRGV0YWlsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdWJtaXRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEVuZCBzY3JlZW4gRE9NXG4gIHByaXZhdGUgZW5kQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRTdWJ0aXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kUmFuazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZEJlc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZE9yZGVyczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kUGVyZmVjdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kUGVuYWx0aWVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRMaWdodHM6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZ2V0RWw8SFRNTENhbnZhc0VsZW1lbnQ+KCdzdGFkaXVtLWNhbnZhcycpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZ2V0RWwoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmVuZE92ZXJsYXkgPSBnZXRFbCgnZW5kLW92ZXJsYXknKTtcbiAgICB0aGlzLmNvbnNvbGVQYW5lbCA9IGdldEVsKCdkcmFmdGluZy1jb25zb2xlJyk7XG4gICAgdGhpcy5odWRTY29yZSA9IGdldEVsKCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmh1ZEludGVncml0eSA9IGdldEVsKCdodWQtaW50ZWdyaXR5Jyk7XG4gICAgdGhpcy5odWRPcmRlciA9IGdldEVsKCdodWQtb3JkZXInKTtcbiAgICB0aGlzLm11dGVCdG4gPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ211dGUtYnRuJyk7XG4gICAgdGhpcy50aXRsZUJlc3RFbCA9IGdldEVsKCd0aXRsZS1iZXN0Jyk7XG5cbiAgICB0aGlzLnRpY2tldENvZGUgPSBnZXRFbCgndGlja2V0LWNvZGUnKTtcbiAgICB0aGlzLnRpY2tldFRpdGxlID0gZ2V0RWwoJ3RpY2tldC10aXRsZScpO1xuICAgIHRoaXMudGlja2V0Q2xpZW50ID0gZ2V0RWwoJ3RpY2tldC1jbGllbnQnKTtcbiAgICB0aGlzLnRpY2tldFJhZGl1cyA9IGdldEVsKCd0aWNrZXQtcmFkaXVzJyk7XG4gICAgdGhpcy50aWNrZXRBbmdsZSA9IGdldEVsKCd0aWNrZXQtYW5nbGUnKTtcbiAgICB0aGlzLnRpY2tldFNjb3BlID0gZ2V0RWwoJ3RpY2tldC1zY29wZScpO1xuICAgIHRoaXMudGlja2V0QnVkZ2V0ID0gZ2V0RWwoJ3RpY2tldC1idWRnZXQnKTtcblxuICAgIHRoaXMucmFkaXVzU2xpZGVyID0gZ2V0RWw8SFRNTElucHV0RWxlbWVudD4oJ3JhZGl1cy1zbGlkZXInKTtcbiAgICB0aGlzLnJhZGl1c1ZhbHVlID0gZ2V0RWwoJ3JhZGl1cy12YWx1ZScpO1xuICAgIHRoaXMuYW5nbGVTbGlkZXIgPSBnZXRFbDxIVE1MSW5wdXRFbGVtZW50PignYW5nbGUtc2xpZGVyJyk7XG4gICAgdGhpcy5hbmdsZVZhbHVlID0gZ2V0RWwoJ2FuZ2xlLXZhbHVlJyk7XG4gICAgdGhpcy51bml0VG9nZ2xlQnRuID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCd1bml0LXRvZ2dsZS1idG4nKTtcbiAgICB0aGlzLmNvbnZlcnNpb25QaWxsID0gZ2V0RWwoJ2NvbnZlcnNpb24tcGlsbCcpO1xuICAgIHRoaXMuYnVkZ2V0QmFyRmlsbCA9IGdldEVsKCdidWRnZXQtYmFyLWZpbGwnKTtcbiAgICB0aGlzLmJ1ZGdldFN0YXR1c1RleHQgPSBnZXRFbCgnYnVkZ2V0LXN0YXR1cy10ZXh0Jyk7XG5cbiAgICB0aGlzLmFyY0ZpZWxkR3JvdXAgPSBnZXRFbCgnYXJjLWZpZWxkLWdyb3VwJyk7XG4gICAgdGhpcy5hcmNJbnB1dEVsID0gZ2V0RWw8SFRNTElucHV0RWxlbWVudD4oJ2FyYy1pbnB1dCcpO1xuICAgIHRoaXMuYXJjQ2hpcHNFbCA9IGdldEVsKCdhcmMtY2hpcHMnKTtcbiAgICB0aGlzLnNlY3RvckZpZWxkR3JvdXAgPSBnZXRFbCgnc2VjdG9yLWZpZWxkLWdyb3VwJyk7XG4gICAgdGhpcy5zZWN0b3JJbnB1dEVsID0gZ2V0RWw8SFRNTElucHV0RWxlbWVudD4oJ3NlY3Rvci1pbnB1dCcpO1xuICAgIHRoaXMuc2VjdG9yQ2hpcHNFbCA9IGdldEVsKCdzZWN0b3ItY2hpcHMnKTtcbiAgICB0aGlzLmZvcm11bGFEcmF3ZXIgPSBnZXRFbCgnZm9ybXVsYS1kcmF3ZXInKTtcbiAgICB0aGlzLmZvcm11bGFUb2dnbGVCdG4gPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2Zvcm11bGEtdG9nZ2xlLWJ0bicpO1xuXG4gICAgdGhpcy5mZWVkYmFja0JveCA9IGdldEVsKCdmZWVkYmFjay1ib3gnKTtcbiAgICB0aGlzLmZlZWRiYWNrVGl0bGUgPSBnZXRFbCgnZmVlZGJhY2stdGl0bGUnKTtcbiAgICB0aGlzLmZlZWRiYWNrRGV0YWlsID0gZ2V0RWwoJ2ZlZWRiYWNrLWRldGFpbCcpO1xuICAgIHRoaXMuc3VibWl0QnRuID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdzdWJtaXQtYnRuJyk7XG5cbiAgICB0aGlzLmVuZEJhZGdlID0gZ2V0RWwoJ2VuZC1iYWRnZScpO1xuICAgIHRoaXMuZW5kVGl0bGUgPSBnZXRFbCgnZW5kLXRpdGxlJyk7XG4gICAgdGhpcy5lbmRTdWJ0aXRsZSA9IGdldEVsKCdlbmQtc3VidGl0bGUnKTtcbiAgICB0aGlzLmVuZFJhbmsgPSBnZXRFbCgnZW5kLXJhbmsnKTtcbiAgICB0aGlzLmVuZFNjb3JlID0gZ2V0RWwoJ2VuZC1zY29yZScpO1xuICAgIHRoaXMuZW5kQmVzdCA9IGdldEVsKCdlbmQtYmVzdCcpO1xuICAgIHRoaXMuZW5kT3JkZXJzID0gZ2V0RWwoJ2VuZC1vcmRlcnMnKTtcbiAgICB0aGlzLmVuZFBlcmZlY3QgPSBnZXRFbCgnZW5kLXBlcmZlY3QnKTtcbiAgICB0aGlzLmVuZFBlbmFsdGllcyA9IGdldEVsKCdlbmQtcGVuYWx0aWVzJyk7XG5cbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgU3RhZGl1bVJlbmRlcmVyKHRoaXMuY2FudmFzLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlMaWdodE9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFN0YXRlKCk6IEdhbWVTdGF0ZSB7XG4gICAgY29uc3QgZmlyc3QgPSBPUkRFUlNbMF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIGVuZE91dGNvbWU6ICdub25lJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiA1LFxuICAgICAgbWF4TGl2ZXM6IDUsXG4gICAgICBvcmRlckluZGV4OiAwLFxuICAgICAgdG90YWxPcmRlcnM6IE9SREVSUy5sZW5ndGgsXG4gICAgICB1bml0OiBmaXJzdC5naXZlblVuaXQsXG4gICAgICByYWRpdXM6IGZpcnN0LmluaXRpYWxSYWRpdXMsXG4gICAgICBhbmdsZURlZzogZmlyc3QuaW5pdGlhbEFuZ2xlRGVnLFxuICAgICAgYXJjSW5wdXQ6ICcnLFxuICAgICAgc2VjdG9ySW5wdXQ6ICcnLFxuICAgICAgdG90YWxCdWRnZXRQZW5hbHRpZXM6IDAsXG4gICAgICBwZXJmZWN0T3JkZXJzOiAwLFxuICAgICAgcm9vZkdhcHNUcmlnZ2VyZWQ6IDAsXG4gICAgICBjb21wbGV0ZWRXZWRnZXM6IFtdLFxuICAgICAgZmVlZGJhY2s6IHtcbiAgICAgICAgc3RhdHVzOiAnbm9uZScsXG4gICAgICAgIHRpdGxlOiAnJyxcbiAgICAgICAgZGV0YWlsOiAnJyxcbiAgICAgICAgcG9pbnRzRGVsdGE6IDAsXG4gICAgICAgIGJ1ZGdldFBlbmFsdHk6IDAsXG4gICAgICAgIG92ZXJCdWRnZXREZWc6IDAsXG4gICAgICAgIGNvbmZ1c2VkQXJjU2VjdG9yOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgICBhd2FpdGluZ05leHRPcmRlcjogZmFsc2UsXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZC5pc011dGVkKCksXG4gICAgICBzaG93Rm9ybXVsYUhlbHA6IGZhbHNlLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIHJhZGl1czogZmlyc3QuaW5pdGlhbFJhZGl1cyxcbiAgICAgICAgYW5nbGVEZWc6IGZpcnN0LmluaXRpYWxBbmdsZURlZyxcbiAgICAgICAgdW5pdDogZmlyc3QuZ2l2ZW5Vbml0LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPigncmFkaWFsX2Nhbm9weV9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gcmF3LmhpZ2hTY29yZSA6IDAsXG4gICAgICAgICAgYmVzdFJhbms6IHR5cGVvZiByYXcuYmVzdFJhbmsgPT09ICdzdHJpbmcnID8gcmF3LmJlc3RSYW5rIDogJ0MnLFxuICAgICAgICAgIG9yZGVyc0NvbXBsZXRlZEJlc3Q6IE51bWJlci5pc0Zpbml0ZShyYXcub3JkZXJzQ29tcGxldGVkQmVzdCkgPyByYXcub3JkZXJzQ29tcGxldGVkQmVzdCA6IDAsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMuc3RhdGUuaGlnaFNjb3JlID0gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmU7XG4gICAgICAgIHRoaXMuc3luY1RpdGxlQmVzdCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgc2FmZWx5IHRvIGRlZmF1bHQgc2F2ZVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcGVyc2lzdEhpZ2hTY29yZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBtYXhQb3NzaWJsZSA9IE9SREVSUy5sZW5ndGggKiAoQkFTRV9PUkRFUl9QT0lOVFMgKyBQRVJGRUNUX0JPTlVTX1BPSU5UUyk7XG4gICAgY29uc3QgcmFuayA9IGNhbGN1bGF0ZVJhbmsodGhpcy5zdGF0ZS5zY29yZSwgbWF4UG9zc2libGUpO1xuICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMuc3RhdGUuY29tcGxldGVkV2VkZ2VzLmxlbmd0aDtcblxuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSB0aGlzLnN0YXRlLnNjb3JlO1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0UmFuayA9IHJhbms7XG4gICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKGNvbXBsZXRlZCA+IHRoaXMuc2F2ZURhdGEub3JkZXJzQ29tcGxldGVkQmVzdCkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5vcmRlcnNDb21wbGV0ZWRCZXN0ID0gY29tcGxldGVkO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuaGlnaFNjb3JlID0gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmU7XG5cbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgc2F2ZVN0YXRlKCdyYWRpYWxfY2Fub3B5X3NhdmUnLCB0aGlzLnNhdmVEYXRhKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgc3RvcmFnZSB3cml0ZSBlcnJvcnMgaW4gcmVzdHJpY3RlZCBwcmV2aWV3c1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1RpdGxlQmVzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdEVsLnRleHRDb250ZW50ID0gYEJFU1QgQ09NTUlTU0lPTjogJHt0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZX0gUFRTIChSQU5LICR7dGhpcy5zYXZlRGF0YS5iZXN0UmFua30pYDtcbiAgICAgIHRoaXMudGl0bGVCZXN0RWwuaGlkZGVuID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0RWwuaGlkZGVuID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRPcmRlcigpOiBBcmNoaXRlY3R1cmFsT3JkZXIgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5vcmRlckluZGV4IDwgMCB8fCB0aGlzLnN0YXRlLm9yZGVySW5kZXggPj0gT1JERVJTLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIE9SREVSU1t0aGlzLnN0YXRlLm9yZGVySW5kZXhdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzZXRMaWdodHMoKTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLmhpZ2hTY29yZSA9IHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlO1xuICAgIHRoaXMubG9hZE9yZGVyKDApO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE9yZGVyKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBvcmRlciA9IE9SREVSU1tpbmRleF07XG4gICAgaWYgKCFvcmRlcikgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUub3JkZXJJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuc3RhdGUudW5pdCA9IG9yZGVyLmdpdmVuVW5pdDtcbiAgICB0aGlzLnN0YXRlLnJhZGl1cyA9IG9yZGVyLmluaXRpYWxSYWRpdXM7XG4gICAgdGhpcy5zdGF0ZS5hbmdsZURlZyA9IG9yZGVyLmluaXRpYWxBbmdsZURlZztcbiAgICB0aGlzLnN0YXRlLmFyY0lucHV0ID0gJyc7XG4gICAgdGhpcy5zdGF0ZS5zZWN0b3JJbnB1dCA9ICcnO1xuICAgIHRoaXMuc3RhdGUuYXdhaXRpbmdOZXh0T3JkZXIgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmZlZWRiYWNrID0ge1xuICAgICAgc3RhdHVzOiAnbm9uZScsXG4gICAgICB0aXRsZTogJycsXG4gICAgICBkZXRhaWw6ICcnLFxuICAgICAgcG9pbnRzRGVsdGE6IDAsXG4gICAgICBidWRnZXRQZW5hbHR5OiAwLFxuICAgICAgb3ZlckJ1ZGdldERlZzogMCxcbiAgICAgIGNvbmZ1c2VkQXJjU2VjdG9yOiBmYWxzZSxcbiAgICB9O1xuICAgIHRoaXMuc3luY1BsYXllck1pcnJvcigpO1xuICAgIHRoaXMucmVuZGVyZXIuY2xlYXJSb29mR2FwKCk7XG4gICAgdGhpcy5hcmNJbnB1dEVsLnZhbHVlID0gJyc7XG4gICAgdGhpcy5zZWN0b3JJbnB1dEVsLnZhbHVlID0gJyc7XG4gICAgdGhpcy5yZWJ1aWxkQmlkQ2hpcHMoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGxheWVyTWlycm9yKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUucGxheWVyID0ge1xuICAgICAgeDogdGhpcy5zdGF0ZS5yYWRpdXMsXG4gICAgICB5OiB0aGlzLnN0YXRlLmFuZ2xlRGVnLFxuICAgICAgcmFkaXVzOiB0aGlzLnN0YXRlLnJhZGl1cyxcbiAgICAgIGFuZ2xlRGVnOiB0aGlzLnN0YXRlLmFuZ2xlRGVnLFxuICAgICAgdW5pdDogdGhpcy5zdGF0ZS51bml0LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2V0RHJhZnQocmFkaXVzOiBudW1iZXIsIGFuZ2xlRGVnOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0UiA9IE1hdGgubWF4KE1JTl9SQURJVVMsIE1hdGgubWluKE1BWF9SQURJVVMsIE1hdGgucm91bmQocmFkaXVzIC8gMikgKiAyKSk7XG4gICAgY29uc3QgbmV4dEEgPSBNYXRoLm1heChNSU5fQU5HTEVfREVHLCBNYXRoLm1pbihNQVhfQU5HTEVfREVHLCBNYXRoLnJvdW5kKGFuZ2xlRGVnIC8gNSkgKiA1KSk7XG4gICAgY29uc3QgY2hhbmdlZCA9IG5leHRSICE9PSB0aGlzLnN0YXRlLnJhZGl1cyB8fCBuZXh0QSAhPT0gdGhpcy5zdGF0ZS5hbmdsZURlZztcbiAgICB0aGlzLnN0YXRlLnJhZGl1cyA9IG5leHRSO1xuICAgIHRoaXMuc3RhdGUuYW5nbGVEZWcgPSBuZXh0QTtcbiAgICB0aGlzLnN5bmNQbGF5ZXJNaXJyb3IoKTtcblxuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5mZWVkYmFjay5zdGF0dXMgIT09ICdub25lJyAmJiAhdGhpcy5zdGF0ZS5hd2FpdGluZ05leHRPcmRlcikge1xuICAgICAgICB0aGlzLnN0YXRlLmZlZWRiYWNrLnN0YXR1cyA9ICdub25lJztcbiAgICAgICAgdGhpcy5yZW5kZXJlci5jbGVhclJvb2ZHYXAoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVidWlsZEJpZENoaXBzKCk7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVVbml0KCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheVRvZ2dsZSgpO1xuICAgIHRoaXMuc3RhdGUudW5pdCA9IHRoaXMuc3RhdGUudW5pdCA9PT0gJ2RlZycgPyAncmFkJyA6ICdkZWcnO1xuICAgIHRoaXMuc3luY1BsYXllck1pcnJvcigpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRCaWRDaGlwcygpOiB2b2lkIHtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgaWYgKCFvcmRlcikgcmV0dXJuO1xuXG4gICAgY29uc3QgbmVlZHNBcmMgPSBvcmRlci5vcmRlclR5cGUgPT09ICdhcmMnIHx8IG9yZGVyLm9yZGVyVHlwZSA9PT0gJ2JvdGgnO1xuICAgIGNvbnN0IG5lZWRzU2VjdG9yID0gb3JkZXIub3JkZXJUeXBlID09PSAnc2VjdG9yJyB8fCBvcmRlci5vcmRlclR5cGUgPT09ICdib3RoJztcblxuICAgIGlmIChuZWVkc0FyYykge1xuICAgICAgY29uc3QgY2hpcHMgPSBnZW5lcmF0ZUJpZENoaXBzKHRoaXMuc3RhdGUucmFkaXVzLCB0aGlzLnN0YXRlLmFuZ2xlRGVnLCAnYXJjJywgb3JkZXIuaWQgKiAxMSk7XG4gICAgICB0aGlzLmFyY0NoaXBzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgICBmb3IgKGNvbnN0IGNoaXAgb2YgY2hpcHMpIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYmlkLWNoaXAnO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBjaGlwLmxhYmVsO1xuICAgICAgICBidG4uZGF0YXNldC52YWx1ZSA9IGNoaXAudmFsdWUudG9GaXhlZCgxKTtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuYXJjSW5wdXQgPT09IGNoaXAudmFsdWUudG9GaXhlZCgxKSkge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgICB9XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB2b2lkIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc3RhdGUuYXJjSW5wdXQgPSBjaGlwLnZhbHVlLnRvRml4ZWQoMSk7XG4gICAgICAgICAgdGhpcy5hcmNJbnB1dEVsLnZhbHVlID0gdGhpcy5zdGF0ZS5hcmNJbnB1dDtcbiAgICAgICAgICB0aGlzLmhpZ2hsaWdodFNlbGVjdGVkQ2hpcCh0aGlzLmFyY0NoaXBzRWwsIHRoaXMuc3RhdGUuYXJjSW5wdXQpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5hcmNDaGlwc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKG5lZWRzU2VjdG9yKSB7XG4gICAgICBjb25zdCBjaGlwcyA9IGdlbmVyYXRlQmlkQ2hpcHModGhpcy5zdGF0ZS5yYWRpdXMsIHRoaXMuc3RhdGUuYW5nbGVEZWcsICdzZWN0b3InLCBvcmRlci5pZCAqIDE5ICsgNyk7XG4gICAgICB0aGlzLnNlY3RvckNoaXBzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgICBmb3IgKGNvbnN0IGNoaXAgb2YgY2hpcHMpIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYmlkLWNoaXAnO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBjaGlwLmxhYmVsO1xuICAgICAgICBidG4uZGF0YXNldC52YWx1ZSA9IGNoaXAudmFsdWUudG9GaXhlZCgxKTtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuc2VjdG9ySW5wdXQgPT09IGNoaXAudmFsdWUudG9GaXhlZCgxKSkge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgICB9XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB2b2lkIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc3RhdGUuc2VjdG9ySW5wdXQgPSBjaGlwLnZhbHVlLnRvRml4ZWQoMSk7XG4gICAgICAgICAgdGhpcy5zZWN0b3JJbnB1dEVsLnZhbHVlID0gdGhpcy5zdGF0ZS5zZWN0b3JJbnB1dDtcbiAgICAgICAgICB0aGlzLmhpZ2hsaWdodFNlbGVjdGVkQ2hpcCh0aGlzLnNlY3RvckNoaXBzRWwsIHRoaXMuc3RhdGUuc2VjdG9ySW5wdXQpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zZWN0b3JDaGlwc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoaWdobGlnaHRTZWxlY3RlZENoaXAoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgdmFsOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBidXR0b25zID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYmlkLWNoaXAnKTtcbiAgICBidXR0b25zLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBiLmRhdGFzZXQudmFsdWUgPT09IHZhbC50cmltKCkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdEN1cnJlbnRPcmRlcigpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLmF3YWl0aW5nTmV4dE9yZGVyKSB7XG4gICAgICB0aGlzLmFkdmFuY2VPcmRlcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBpZiAoIW9yZGVyKSByZXR1cm47XG5cbiAgICBjb25zdCByID0gdGhpcy5zdGF0ZS5yYWRpdXM7XG4gICAgY29uc3QgdGhldGFEZWcgPSB0aGlzLnN0YXRlLmFuZ2xlRGVnO1xuICAgIGNvbnN0IGV4cGVjdGVkQXJjID0gcm91bmQxKGNhbGNBcmNMZW5ndGgociwgdGhldGFEZWcpKTtcbiAgICBjb25zdCBleHBlY3RlZFNlY3RvciA9IHJvdW5kMShjYWxjU2VjdG9yQXJlYShyLCB0aGV0YURlZykpO1xuXG4gICAgY29uc3QgbmVlZHNBcmMgPSBvcmRlci5vcmRlclR5cGUgPT09ICdhcmMnIHx8IG9yZGVyLm9yZGVyVHlwZSA9PT0gJ2JvdGgnO1xuICAgIGNvbnN0IG5lZWRzU2VjdG9yID0gb3JkZXIub3JkZXJUeXBlID09PSAnc2VjdG9yJyB8fCBvcmRlci5vcmRlclR5cGUgPT09ICdib3RoJztcblxuICAgIGNvbnN0IGVudGVyZWRBcmMgPSBwYXJzZUZsb2F0KHRoaXMuYXJjSW5wdXRFbC52YWx1ZS50cmltKCkpO1xuICAgIGNvbnN0IGVudGVyZWRTZWN0b3IgPSBwYXJzZUZsb2F0KHRoaXMuc2VjdG9ySW5wdXRFbC52YWx1ZS50cmltKCkpO1xuICAgIHRoaXMuc3RhdGUuYXJjSW5wdXQgPSB0aGlzLmFyY0lucHV0RWwudmFsdWUudHJpbSgpO1xuICAgIHRoaXMuc3RhdGUuc2VjdG9ySW5wdXQgPSB0aGlzLnNlY3RvcklucHV0RWwudmFsdWUudHJpbSgpO1xuXG4gICAgLy8gMS4gQ2hlY2sgZm9yIG1pc3NpbmcgaW5wdXRzXG4gICAgaWYgKChuZWVkc0FyYyAmJiAhTnVtYmVyLmlzRmluaXRlKGVudGVyZWRBcmMpKSB8fCAobmVlZHNTZWN0b3IgJiYgIU51bWJlci5pc0Zpbml0ZShlbnRlcmVkU2VjdG9yKSkpIHtcbiAgICAgIHRoaXMuc291bmQucGxheVBlbmFsdHkoKTtcbiAgICAgIHRoaXMuc3RhdGUuZmVlZGJhY2sgPSB7XG4gICAgICAgIHN0YXR1czogJ2dlb21ldHJ5X21pc21hdGNoJyxcbiAgICAgICAgdGl0bGU6ICdJTkNPTVBMRVRFIEJMVUVQUklOVCBTUEVDJyxcbiAgICAgICAgZGV0YWlsOiAnRW50ZXIgb3IgdGFwIGEgYmx1ZXByaW50IGJpZCBmb3IgZXZlcnkgb3JkZXJlZCBtZWFzdXJlbWVudCBiZWZvcmUgc3VibWl0dGluZy4nLFxuICAgICAgICBwb2ludHNEZWx0YTogMCxcbiAgICAgICAgYnVkZ2V0UGVuYWx0eTogMCxcbiAgICAgICAgb3ZlckJ1ZGdldERlZzogMCxcbiAgICAgICAgY29uZnVzZWRBcmNTZWN0b3I6IGZhbHNlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgaWYgcmFkaXVzIG9yIGNlbnRyYWwgYW5nbGUgZGlmZmVycyBmcm9tIGNsaWVudCBvcmRlclxuICAgIGNvbnN0IHJhZGl1c01hdGNoID0gTWF0aC5hYnMociAtIG9yZGVyLnRhcmdldFJhZGl1cykgPD0gMC4xO1xuICAgIGNvbnN0IGFuZ2xlTWF0Y2ggPSBNYXRoLmFicyh0aGV0YURlZyAtIG9yZGVyLnRhcmdldEFuZ2xlRGVnKSA8PSAwLjE7XG4gICAgY29uc3Qgb3ZlckJ1ZGdldERlZyA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQodGhldGFEZWcgLSBvcmRlci5idWRnZXRMaW1pdERlZykpO1xuICAgIGNvbnN0IGJ1ZGdldFBlbmFsdHkgPSBvdmVyQnVkZ2V0RGVnICogUEVOQUxUWV9QRVJfT1ZFUl9CVURHRVRfREVHO1xuXG4gICAgaWYgKCFyYWRpdXNNYXRjaCB8fCAhYW5nbGVNYXRjaCkge1xuICAgICAgaWYgKG92ZXJCdWRnZXREZWcgPiAwKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVBlbmFsdHkoKTtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuc2NvcmUgLSBidWRnZXRQZW5hbHR5KTtcbiAgICAgICAgdGhpcy5zdGF0ZS50b3RhbEJ1ZGdldFBlbmFsdGllcyArPSBidWRnZXRQZW5hbHR5O1xuICAgICAgICB0aGlzLnN0YXRlLmZlZWRiYWNrID0ge1xuICAgICAgICAgIHN0YXR1czogJ2J1ZGdldF93YXJuaW5nJyxcbiAgICAgICAgICB0aXRsZTogYEJPQVJEIEJVREdFVCBQRU5BTFRZICgtJHtidWRnZXRQZW5hbHR5fSBQVFMpYCxcbiAgICAgICAgICBkZXRhaWw6IGBEcmFmdGVkICR7dGhldGFEZWd9XHUwMEIwIGV4Y2VlZHMgdGhlICR7b3JkZXIuYnVkZ2V0TGltaXREZWd9XHUwMEIwIGxpbWl0IGJ5ICR7b3ZlckJ1ZGdldERlZ31cdTAwQjAgKC0ke1BFTkFMVFlfUEVSX09WRVJfQlVER0VUX0RFR30gcHRzL1x1MDBCMCkuIEFkanVzdCByIHRvICR7b3JkZXIudGFyZ2V0UmFkaXVzfW0gYW5kIFx1MDNCOCB0byAke2Zvcm1hdEFuZ2xlKG9yZGVyLnRhcmdldEFuZ2xlRGVnLCBvcmRlci5naXZlblVuaXQsIHRydWUpfS5gLFxuICAgICAgICAgIHBvaW50c0RlbHRhOiAtYnVkZ2V0UGVuYWx0eSxcbiAgICAgICAgICBidWRnZXRQZW5hbHR5LFxuICAgICAgICAgIG92ZXJCdWRnZXREZWcsXG4gICAgICAgICAgY29uZnVzZWRBcmNTZWN0b3I6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5UGVuYWx0eSgpO1xuICAgICAgICBjb25zdCBySGludCA9ICFyYWRpdXNNYXRjaCA/IGBTZXQgcmFkaXVzIHIgPSAke29yZGVyLnRhcmdldFJhZGl1c31tYCA6ICcnO1xuICAgICAgICBjb25zdCBhSGludCA9ICFhbmdsZU1hdGNoXG4gICAgICAgICAgPyBgU2V0IGFuZ2xlIFx1MDNCOCA9ICR7Zm9ybWF0QW5nbGUob3JkZXIudGFyZ2V0QW5nbGVEZWcsIG9yZGVyLmdpdmVuVW5pdCwgdHJ1ZSl9ICgke29yZGVyLnRhcmdldEFuZ2xlRGVnfVx1MDBCMClgXG4gICAgICAgICAgOiAnJztcbiAgICAgICAgdGhpcy5zdGF0ZS5mZWVkYmFjayA9IHtcbiAgICAgICAgICBzdGF0dXM6ICdnZW9tZXRyeV9taXNtYXRjaCcsXG4gICAgICAgICAgdGl0bGU6ICdHRU9NRVRSWSBDQUxJQlJBVElPTiBPRkYtU1BFQycsXG4gICAgICAgICAgZGV0YWlsOiBbckhpbnQsIGFIaW50XS5maWx0ZXIoQm9vbGVhbikuam9pbignIFx1MjAyMiAnKSArICcgYmVmb3JlIGxvY2tpbmcgdGhlIGNhbm9weS4nLFxuICAgICAgICAgIHBvaW50c0RlbHRhOiAwLFxuICAgICAgICAgIGJ1ZGdldFBlbmFsdHk6IDAsXG4gICAgICAgICAgb3ZlckJ1ZGdldERlZzogMCxcbiAgICAgICAgICBjb25mdXNlZEFyY1NlY3RvcjogZmFsc2UsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIENoZWNrIEFyYyBMZW5ndGggKHMpIGFuZCBTZWN0b3IgQXJlYSAoQSkgY2FsY3VsYXRpb25zIVxuICAgIGNvbnN0IGFyY09rID0gIW5lZWRzQXJjIHx8IGlzQ2xvc2VFbm91Z2goZW50ZXJlZEFyYywgZXhwZWN0ZWRBcmMpO1xuICAgIGNvbnN0IHNlY3Rvck9rID0gIW5lZWRzU2VjdG9yIHx8IGlzQ2xvc2VFbm91Z2goZW50ZXJlZFNlY3RvciwgZXhwZWN0ZWRTZWN0b3IpO1xuXG4gICAgLy8gRGV0ZWN0IHNwZWNpZmljYWxseSBpZiB0aGUgcGxheWVyIGNvbmZ1c2VkIEFyYyBMZW5ndGggd2l0aCBTZWN0b3IgQXJlYSFcbiAgICBjb25zdCBhcmNFbnRlcmVkQXNTZWN0b3IgPSBuZWVkc0FyYyAmJiAhYXJjT2sgJiYgaXNDbG9zZUVub3VnaChlbnRlcmVkQXJjLCBleHBlY3RlZFNlY3RvciwgMC4wOCwgMi4wKTtcbiAgICBjb25zdCBzZWN0b3JFbnRlcmVkQXNBcmMgPSBuZWVkc1NlY3RvciAmJiAhc2VjdG9yT2sgJiYgaXNDbG9zZUVub3VnaChlbnRlcmVkU2VjdG9yLCBleHBlY3RlZEFyYywgMC4wOCwgMi4wKTtcbiAgICBjb25zdCBjb25mdXNlZEFyY1NlY3RvciA9IGFyY0VudGVyZWRBc1NlY3RvciB8fCBzZWN0b3JFbnRlcmVkQXNBcmM7XG5cbiAgICBpZiAoIWFyY09rIHx8ICFzZWN0b3JPaykge1xuICAgICAgdGhpcy5zdGF0ZS5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUubGl2ZXMgLSAxKTtcbiAgICAgIHRoaXMuc3RhdGUucm9vZkdhcHNUcmlnZ2VyZWQgKz0gMTtcbiAgICAgIHRoaXMuc291bmQucGxheUdhcERyYWZ0KCk7XG5cbiAgICAgIGxldCB0aXRsZSA9ICdST09GIEdBUCBcdTIwMTQgQ0FOT1BZIE1JUy1TSVpFRCc7XG4gICAgICBsZXQgZGV0YWlsID0gJyc7XG4gICAgICBpZiAoY29uZnVzZWRBcmNTZWN0b3IpIHtcbiAgICAgICAgdGl0bGUgPSAnUk9PRiBHQVA6IEFSQyBMRU5HVEggdnMgU0VDVE9SIEFSRUEgQ09ORlVTRUQhJztcbiAgICAgICAgZGV0YWlsID1cbiAgICAgICAgICAnQ2Fub3B5IHBhbmVscyBmYWlsZWQgdG8gc2VhbCBhbmQgbGVmdCBjb2xkIGRyYWZ0cyEgUmVtZW1iZXI6IFJhaWxpbmcgaXMgbGluZWFyIEFyYyBMZW5ndGggcyA9IHJcdTAwQjdcdTAzQjggKG0pLCB3aGlsZSBSb29mIFNoYWRpbmcgaXMgU2VjdG9yIEFyZWEgQSA9IFx1MDBCRFx1MDBCN3JcdTAwQjJcdTAwQjdcdTAzQjggKG1cdTAwQjIpLic7XG4gICAgICB9IGVsc2UgaWYgKCFhcmNPayAmJiAhc2VjdG9yT2spIHtcbiAgICAgICAgZGV0YWlsID0gYEJvdGggcyBhbmQgQSBhcmUgb2ZmLXNwZWMsIGxlYXZpbmcgb3BlbiByb29mIHNlYW1zICYgZHJhZnRzLiBDb252ZXJ0IFx1MDNCOCB0byByYWRpYW5zIChcdTAzQjggPSAke2RlZ1RvUmFkKHRoZXRhRGVnKS50b0ZpeGVkKDIpfSByYWQpIGFuZCByZWNvbXB1dGUuYDtcbiAgICAgIH0gZWxzZSBpZiAoIWFyY09rKSB7XG4gICAgICAgIGRldGFpbCA9IGBPdXRlciByYWlsaW5nIEFyYyBMZW5ndGggcyBpcyBvZmYtc3BlYyBcdTIwMTQgcmFpbGluZyBmYWlscyB0byBhbmNob3IgdGhlIHJvb2YgZWRnZSEgVXNlIHMgPSByIFx1MDBCNyBcdTAzQjhfcmFkICgke3J9IFx1MDBENyAke2RlZ1RvUmFkKHRoZXRhRGVnKS50b0ZpeGVkKDIpfSkuYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRldGFpbCA9IGBSb29mIHNoYWRpbmcgU2VjdG9yIEFyZWEgQSBpcyBvZmYtc3BlYyBcdTIwMTQgY2Fub3B5IHBhbmVscyBsZWF2ZSByb29mIGdhcHMgYW5kIGRyYWZ0cyEgVXNlIEEgPSBcdTAwQkQgXHUwMEI3IHJcdTAwQjIgXHUwMEI3IFx1MDNCOF9yYWQuYDtcbiAgICAgIH1cblxuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyUm9vZkdhcChjb25mdXNlZEFyY1NlY3RvciwgdGl0bGUpO1xuICAgICAgdGhpcy5zdGF0ZS5mZWVkYmFjayA9IHtcbiAgICAgICAgc3RhdHVzOiAncm9vZl9nYXAnLFxuICAgICAgICB0aXRsZSxcbiAgICAgICAgZGV0YWlsLFxuICAgICAgICBwb2ludHNEZWx0YTogMCxcbiAgICAgICAgYnVkZ2V0UGVuYWx0eTogMCxcbiAgICAgICAgb3ZlckJ1ZGdldERlZzogMCxcbiAgICAgICAgY29uZnVzZWRBcmNTZWN0b3IsXG4gICAgICB9O1xuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoR2FtZSgnZmFpbGVkJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDQuIFN1Y2Nlc3MhIEFjY3VyYXRlIGNhbm9weSB3ZWRnZSBkcmFmdGVkIVxuICAgIGNvbnN0IGVhcm5lZCA9IEJBU0VfT1JERVJfUE9JTlRTICsgUEVSRkVDVF9CT05VU19QT0lOVFMgLSBidWRnZXRQZW5hbHR5O1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLnNjb3JlICsgZWFybmVkKTtcbiAgICBpZiAoYnVkZ2V0UGVuYWx0eSA9PT0gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5wZXJmZWN0T3JkZXJzICs9IDE7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0ZS5jb21wbGV0ZWRXZWRnZXMucHVzaCh7XG4gICAgICBvcmRlcklkOiBvcmRlci5pZCxcbiAgICAgIGJheVN0YXJ0RGVnOiBvcmRlci5iYXlTdGFydERlZyxcbiAgICAgIHJhZGl1czogcixcbiAgICAgIGFuZ2xlRGVnOiB0aGV0YURlZyxcbiAgICAgIG9yZGVyVHlwZTogb3JkZXIub3JkZXJUeXBlLFxuICAgICAgbGlnaHRzUHJvZ3Jlc3M6IDAsXG4gICAgfSk7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJDb21wbGV0aW9uQ2VsZWJyYXRpb24oXG4gICAgICBvcmRlcixcbiAgICAgIHIsXG4gICAgICB0aGV0YURlZyxcbiAgICAgIHRoaXMuc3RhdGUuY29tcGxldGVkV2VkZ2VzLmxlbmd0aCxcbiAgICApO1xuICAgIHRoaXMuc291bmQucGxheVN1Y2Nlc3MoKTtcblxuICAgIGNvbnN0IHNwZWNTdW1tYXJ5UGFydHM6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKG5lZWRzQXJjKSBzcGVjU3VtbWFyeVBhcnRzLnB1c2goYHMgPSAke2V4cGVjdGVkQXJjLnRvRml4ZWQoMSl9IG1gKTtcbiAgICBpZiAobmVlZHNTZWN0b3IpIHNwZWNTdW1tYXJ5UGFydHMucHVzaChgQSA9ICR7ZXhwZWN0ZWRTZWN0b3IudG9GaXhlZCgxKX0gbVx1MDBCMmApO1xuXG4gICAgdGhpcy5zdGF0ZS5hd2FpdGluZ05leHRPcmRlciA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS5mZWVkYmFjayA9IHtcbiAgICAgIHN0YXR1czogJ3N1Y2Nlc3MnLFxuICAgICAgdGl0bGU6IGBXRURHRSBTRUFMRUQhICske2Vhcm5lZH0gUFRTYCxcbiAgICAgIGRldGFpbDogYCR7c3BlY1N1bW1hcnlQYXJ0cy5qb2luKCcgIFx1MjAyMiAgJyl9IHZlcmlmaWVkLiBTdGFkaXVtIGZsb29kbGlnaHRzIG9ubGluZSFgLFxuICAgICAgcG9pbnRzRGVsdGE6IGVhcm5lZCxcbiAgICAgIGJ1ZGdldFBlbmFsdHksXG4gICAgICBvdmVyQnVkZ2V0RGVnLFxuICAgICAgY29uZnVzZWRBcmNTZWN0b3I6IGZhbHNlLFxuICAgIH07XG5cbiAgICB2b2lkIHRoaXMucGVyc2lzdEhpZ2hTY29yZSgpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZU9yZGVyKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgY29uc3QgbmV4dEluZGV4ID0gdGhpcy5zdGF0ZS5vcmRlckluZGV4ICsgMTtcbiAgICBpZiAobmV4dEluZGV4ID49IE9SREVSUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoR2FtZSgndmljdG9yeScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRPcmRlcihuZXh0SW5kZXgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoR2FtZShvdXRjb21lOiAndmljdG9yeScgfCAnZmFpbGVkJyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnN0YXRlLmVuZE91dGNvbWUgPSBvdXRjb21lO1xuICAgIHRoaXMuc3RhdGUuYXdhaXRpbmdOZXh0T3JkZXIgPSBmYWxzZTtcbiAgICB2b2lkIHRoaXMucGVyc2lzdEhpZ2hTY29yZSgpO1xuXG4gICAgaWYgKG91dGNvbWUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VmljdG9yeSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlQZW5hbHR5KCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuaGlkZGVuID0gdGhpcy5zdGF0ZS5zY3JlZW4gIT09ICd0aXRsZSc7XG4gICAgdGhpcy5lbmRPdmVybGF5LmhpZGRlbiA9IHRoaXMuc3RhdGUuc2NyZWVuICE9PSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuY29uc29sZVBhbmVsLmhpZGRlbiA9ICFpc1BsYXlpbmc7XG4gICAgY29uc3QgY2FudmFzSHVkID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJy5jYW52YXMtaHVkJyk7XG4gICAgaWYgKGNhbnZhc0h1ZCkgY2FudmFzSHVkLmhpZGRlbiA9ICFpc1BsYXlpbmc7XG5cbiAgICAvLyBUb3AgY2FudmFzIEhVRFxuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLnNjb3JlfWA7XG4gICAgdGhpcy5odWRJbnRlZ3JpdHkudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLmxpdmVzfS8ke3RoaXMuc3RhdGUubWF4TGl2ZXN9YDtcbiAgICB0aGlzLmh1ZEludGVncml0eS5wYXJlbnRFbGVtZW50Py5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCB0aGlzLnN0YXRlLmxpdmVzIDw9IDIpO1xuICAgIHRoaXMuaHVkT3JkZXIudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1pbih0aGlzLnN0YXRlLm9yZGVySW5kZXggKyAxLCBPUkRFUlMubGVuZ3RoKX0vJHtPUkRFUlMubGVuZ3RofWA7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5zdGF0ZS5tdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyh0aGlzLnN0YXRlLm11dGVkKSk7XG5cbiAgICB0aGlzLnN5bmNUaXRsZUJlc3QoKTtcblxuICAgIGlmIChvcmRlcikge1xuICAgICAgLy8gVGlja2V0XG4gICAgICB0aGlzLnRpY2tldENvZGUudGV4dENvbnRlbnQgPSBvcmRlci5jb2RlO1xuICAgICAgdGhpcy50aWNrZXRUaXRsZS50ZXh0Q29udGVudCA9IG9yZGVyLnRpdGxlO1xuICAgICAgdGhpcy50aWNrZXRDbGllbnQudGV4dENvbnRlbnQgPSBvcmRlci5jbGllbnQ7XG4gICAgICB0aGlzLnRpY2tldFJhZGl1cy50ZXh0Q29udGVudCA9IGAke29yZGVyLnRhcmdldFJhZGl1c30gbWA7XG4gICAgICB0aGlzLnRpY2tldEFuZ2xlLnRleHRDb250ZW50ID0gZm9ybWF0QW5nbGUob3JkZXIudGFyZ2V0QW5nbGVEZWcsIG9yZGVyLmdpdmVuVW5pdCwgdHJ1ZSk7XG4gICAgICB0aGlzLnRpY2tldFNjb3BlLnRleHRDb250ZW50ID0gZm9ybWF0T3JkZXJTY29wZShvcmRlci5vcmRlclR5cGUpO1xuICAgICAgdGhpcy50aWNrZXRCdWRnZXQudGV4dENvbnRlbnQgPSBgTWF4ICR7Zm9ybWF0QW5nbGUob3JkZXIuYnVkZ2V0TGltaXREZWcsIHRoaXMuc3RhdGUudW5pdCwgdHJ1ZSl9YDtcblxuICAgICAgLy8gQ2FsaWJyYXRvclxuICAgICAgdGhpcy5yYWRpdXNTbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5zdGF0ZS5yYWRpdXMpO1xuICAgICAgdGhpcy5yYWRpdXNWYWx1ZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhdGUucmFkaXVzfSBtYDtcblxuICAgICAgdGhpcy5hbmdsZVNsaWRlci52YWx1ZSA9IFN0cmluZyh0aGlzLnN0YXRlLmFuZ2xlRGVnKTtcbiAgICAgIHRoaXMuYW5nbGVWYWx1ZS50ZXh0Q29udGVudCA9IGZvcm1hdEFuZ2xlKHRoaXMuc3RhdGUuYW5nbGVEZWcsIHRoaXMuc3RhdGUudW5pdCwgdHJ1ZSk7XG5cbiAgICAgIHRoaXMudW5pdFRvZ2dsZUJ0bi5pbm5lckhUTUwgPVxuICAgICAgICB0aGlzLnN0YXRlLnVuaXQgPT09ICdkZWcnXG4gICAgICAgICAgPyAnPHNwYW4gY2xhc3M9XCJ1bml0LWFjdGl2ZVwiPkRFRzwvc3Bhbj48c3BhbiBjbGFzcz1cInVuaXQtc2VwXCI+Lzwvc3Bhbj48c3BhbiBjbGFzcz1cInVuaXQtZGltXCI+UkFEPC9zcGFuPidcbiAgICAgICAgICA6ICc8c3BhbiBjbGFzcz1cInVuaXQtZGltXCI+REVHPC9zcGFuPjxzcGFuIGNsYXNzPVwidW5pdC1zZXBcIj4vPC9zcGFuPjxzcGFuIGNsYXNzPVwidW5pdC1hY3RpdmVcIj5SQUQ8L3NwYW4+JztcblxuICAgICAgY29uc3QgcmFkVmFsID0gZGVnVG9SYWQodGhpcy5zdGF0ZS5hbmdsZURlZyk7XG4gICAgICB0aGlzLmNvbnZlcnNpb25QaWxsLnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5zdGF0ZS51bml0ID09PSAnZGVnJ1xuICAgICAgICAgID8gYCR7dGhpcy5zdGF0ZS5hbmdsZURlZ31cdTAwQjAgXHUwMEQ3IFx1MDNDMC8xODAgPSAke3JhZFZhbC50b0ZpeGVkKDIpfSByYWRgXG4gICAgICAgICAgOiBgJHtyYWRWYWwudG9GaXhlZCgyKX0gcmFkIFx1MDBENyAxODAvXHUwM0MwID0gJHt0aGlzLnN0YXRlLmFuZ2xlRGVnfVx1MDBCMGA7XG5cbiAgICAgIC8vIEJ1ZGdldCBnYXVnZVxuICAgICAgY29uc3QgcmF0aW8gPSBNYXRoLm1pbigxLjQsIHRoaXMuc3RhdGUuYW5nbGVEZWcgLyBvcmRlci5idWRnZXRMaW1pdERlZyk7XG4gICAgICBjb25zdCBvdmVyRGVnID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLnN0YXRlLmFuZ2xlRGVnIC0gb3JkZXIuYnVkZ2V0TGltaXREZWcpKTtcbiAgICAgIHRoaXMuYnVkZ2V0QmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgcmF0aW8gKiAxMDApfSVgO1xuICAgICAgdGhpcy5idWRnZXRCYXJGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ292ZXInLCBvdmVyRGVnID4gMCk7XG4gICAgICBpZiAob3ZlckRlZyA+IDApIHtcbiAgICAgICAgdGhpcy5idWRnZXRTdGF0dXNUZXh0LnRleHRDb250ZW50ID0gYE9WRVIgQlVER0VUICske292ZXJEZWd9XHUwMEIwICgtJHtvdmVyRGVnICogUEVOQUxUWV9QRVJfT1ZFUl9CVURHRVRfREVHfSBwdHMpYDtcbiAgICAgICAgdGhpcy5idWRnZXRTdGF0dXNUZXh0LmNsYXNzTGlzdC5hZGQoJ292ZXInKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IG1hcmdpbiA9IE1hdGgucm91bmQob3JkZXIuYnVkZ2V0TGltaXREZWcgLSB0aGlzLnN0YXRlLmFuZ2xlRGVnKTtcbiAgICAgICAgdGhpcy5idWRnZXRTdGF0dXNUZXh0LnRleHRDb250ZW50ID0gYFdpdGhpbiBCdWRnZXQgKCR7bWFyZ2lufVx1MDBCMCBtYXJnaW4pYDtcbiAgICAgICAgdGhpcy5idWRnZXRTdGF0dXNUZXh0LmNsYXNzTGlzdC5yZW1vdmUoJ292ZXInKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3BlYyBpbnB1dCB2aXNpYmlsaXR5XG4gICAgICBjb25zdCBuZWVkc0FyYyA9IG9yZGVyLm9yZGVyVHlwZSA9PT0gJ2FyYycgfHwgb3JkZXIub3JkZXJUeXBlID09PSAnYm90aCc7XG4gICAgICBjb25zdCBuZWVkc1NlY3RvciA9IG9yZGVyLm9yZGVyVHlwZSA9PT0gJ3NlY3RvcicgfHwgb3JkZXIub3JkZXJUeXBlID09PSAnYm90aCc7XG4gICAgICB0aGlzLmFyY0ZpZWxkR3JvdXAuaGlkZGVuID0gIW5lZWRzQXJjO1xuICAgICAgdGhpcy5zZWN0b3JGaWVsZEdyb3VwLmhpZGRlbiA9ICFuZWVkc1NlY3RvcjtcblxuICAgICAgLy8gRm9ybXVsYSBkcmF3ZXJcbiAgICAgIHRoaXMuZm9ybXVsYURyYXdlci5oaWRkZW4gPSAhdGhpcy5zdGF0ZS5zaG93Rm9ybXVsYUhlbHA7XG4gICAgICB0aGlzLmZvcm11bGFUb2dnbGVCdG4udGV4dENvbnRlbnQgPSB0aGlzLnN0YXRlLnNob3dGb3JtdWxhSGVscCA/ICdIaWRlIEZvcm11bGFzJyA6ICc/IEZvcm11bGFzJztcblxuICAgICAgLy8gRmVlZGJhY2sgYmFubmVyXG4gICAgICBjb25zdCBmYiA9IHRoaXMuc3RhdGUuZmVlZGJhY2s7XG4gICAgICB0aGlzLmZlZWRiYWNrQm94LmhpZGRlbiA9IGZiLnN0YXR1cyA9PT0gJ25vbmUnO1xuICAgICAgdGhpcy5mZWVkYmFja0JveC5jbGFzc05hbWUgPSBgZmVlZGJhY2stYm94IHN0YXR1cy0ke2ZiLnN0YXR1c31gO1xuICAgICAgdGhpcy5mZWVkYmFja1RpdGxlLnRleHRDb250ZW50ID0gZmIudGl0bGU7XG4gICAgICB0aGlzLmZlZWRiYWNrRGV0YWlsLnRleHRDb250ZW50ID0gZmIuZGV0YWlsO1xuXG4gICAgICAvLyBQcmltYXJ5IENUQSBidXR0b25cbiAgICAgIGlmICh0aGlzLnN0YXRlLmF3YWl0aW5nTmV4dE9yZGVyKSB7XG4gICAgICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMuc3RhdGUub3JkZXJJbmRleCA+PSBPUkRFUlMubGVuZ3RoIC0gMTtcbiAgICAgICAgdGhpcy5zdWJtaXRCdG4udGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnVklFVyBTVEFESVVNIFNVTU1BUlknIDogJ05FWFQgQVJDSElURUNUVVJBTCBPUkRFUiBcdTIxOTInO1xuICAgICAgICB0aGlzLnN1Ym1pdEJ0bi5jbGFzc0xpc3QuYWRkKCdyZWFkeS1uZXh0Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN1Ym1pdEJ0bi50ZXh0Q29udGVudCA9ICdTVUJNSVQgQkxVRVBSSU5UJztcbiAgICAgICAgdGhpcy5zdWJtaXRCdG4uY2xhc3NMaXN0LnJlbW92ZSgncmVhZHktbmV4dCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVuZCBzdW1tYXJ5IHNjcmVlblxuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3QgaXNXaW4gPSB0aGlzLnN0YXRlLmVuZE91dGNvbWUgPT09ICd2aWN0b3J5JztcbiAgICAgIGNvbnN0IG1heFBvc3NpYmxlID0gT1JERVJTLmxlbmd0aCAqIChCQVNFX09SREVSX1BPSU5UUyArIFBFUkZFQ1RfQk9OVVNfUE9JTlRTKTtcbiAgICAgIGNvbnN0IHJhbmsgPSBpc1dpbiA/IGNhbGN1bGF0ZVJhbmsodGhpcy5zdGF0ZS5zY29yZSwgbWF4UG9zc2libGUpIDogJ0QnO1xuXG4gICAgICB0aGlzLmVuZEJhZGdlLnRleHRDb250ZW50ID0gaXNXaW4gPyAnQ09NTUlTU0lPTiBDT01QTEVURScgOiAnU1RSVUNUVVJBTCBSRVZJU0lPTiBMSU1JVCc7XG4gICAgICB0aGlzLmVuZEJhZGdlLmNsYXNzTmFtZSA9IGBlbmQtYmFkZ2UgJHtpc1dpbiA/ICd3aW4nIDogJ2ZhaWwnfWA7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gaXNXaW4gPyAnU1RBRElVTSBDQU5PUFkgSUxMVU1JTkFURUQnIDogJ0JMVUVQUklOVCBDT05UUkFDVCBIQUxURUQnO1xuICAgICAgdGhpcy5lbmRTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGlzV2luXG4gICAgICAgID8gJ0FsbCBjaXJjdWxhciBjYW5vcHkgd2VkZ2VzIHBhc3NlZCBzdHJ1Y3R1cmFsIGluc3BlY3Rpb24gYW5kIGZsb29kbGlnaHRzIGFyZSBvbmxpbmUuJ1xuICAgICAgICA6ICdUb28gbWFueSByb29mIGdhcHMgbGVmdCBkcmFmdHMgaW4gdGhlIGJvd2wuIFJlY2FsaWJyYXRlIGFyYyBsZW5ndGggdnMgc2VjdG9yIGFyZWEgYW5kIHRyeSBhZ2Fpbi4nO1xuICAgICAgdGhpcy5lbmRSYW5rLnRleHRDb250ZW50ID0gcmFuaztcbiAgICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLnNjb3JlfWA7XG4gICAgICB0aGlzLmVuZEJlc3QudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLmhpZ2hTY29yZX1gO1xuICAgICAgdGhpcy5lbmRPcmRlcnMudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLmNvbXBsZXRlZFdlZGdlcy5sZW5ndGh9LyR7T1JERVJTLmxlbmd0aH1gO1xuICAgICAgdGhpcy5lbmRQZXJmZWN0LnRleHRDb250ZW50ID0gYCR7dGhpcy5zdGF0ZS5wZXJmZWN0T3JkZXJzfWA7XG4gICAgICB0aGlzLmVuZFBlbmFsdGllcy50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMuc3RhdGUudG90YWxCdWRnZXRQZW5hbHRpZXMgPiAwID8gYC0ke3RoaXMuc3RhdGUudG90YWxCdWRnZXRQZW5hbHRpZXN9IHB0c2AgOiAnMCBwdHMnO1xuICAgICAgdGhpcy5lbmRMaWdodHMudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1pbigxNiwgdGhpcy5zdGF0ZS5jb21wbGV0ZWRXZWRnZXMubGVuZ3RoICogMil9LzE2YDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gU3RhcnQgJiBSZXN0YXJ0XG4gICAgZ2V0RWwoJ3N0YXJ0LWJ0bicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG4gICAgZ2V0RWwoJ3Jlc3RhcnQtYnRuJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIC8vIE11dGVcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhdGUubXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgfSk7XG5cbiAgICAvLyBSYWRpdXMgY29udHJvbHNcbiAgICB0aGlzLnJhZGl1c1NsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zZXREcmFmdChOdW1iZXIodGhpcy5yYWRpdXNTbGlkZXIudmFsdWUpLCB0aGlzLnN0YXRlLmFuZ2xlRGVnKTtcbiAgICB9KTtcbiAgICBnZXRFbCgncmFkaXVzLWRlYycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNldERyYWZ0KHRoaXMuc3RhdGUucmFkaXVzIC0gMiwgdGhpcy5zdGF0ZS5hbmdsZURlZyk7XG4gICAgfSk7XG4gICAgZ2V0RWwoJ3JhZGl1cy1pbmMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zZXREcmFmdCh0aGlzLnN0YXRlLnJhZGl1cyArIDIsIHRoaXMuc3RhdGUuYW5nbGVEZWcpO1xuICAgIH0pO1xuXG4gICAgLy8gQW5nbGUgY29udHJvbHNcbiAgICB0aGlzLmFuZ2xlU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNldERyYWZ0KHRoaXMuc3RhdGUucmFkaXVzLCBOdW1iZXIodGhpcy5hbmdsZVNsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuICAgIGdldEVsKCdhbmdsZS1kZWMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zZXREcmFmdCh0aGlzLnN0YXRlLnJhZGl1cywgdGhpcy5zdGF0ZS5hbmdsZURlZyAtIDUpO1xuICAgIH0pO1xuICAgIGdldEVsKCdhbmdsZS1pbmMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zZXREcmFmdCh0aGlzLnN0YXRlLnJhZGl1cywgdGhpcy5zdGF0ZS5hbmdsZURlZyArIDUpO1xuICAgIH0pO1xuXG4gICAgLy8gUXVpY2sgREVHIC8gUkFEIHRvZ2dsZSBidXR0b25cbiAgICB0aGlzLnVuaXRUb2dnbGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZVVuaXQoKSk7XG5cbiAgICAvLyBOdW1lcmljIGlucHV0c1xuICAgIHRoaXMuYXJjSW5wdXRFbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUuYXJjSW5wdXQgPSB0aGlzLmFyY0lucHV0RWwudmFsdWU7XG4gICAgICB0aGlzLmhpZ2hsaWdodFNlbGVjdGVkQ2hpcCh0aGlzLmFyY0NoaXBzRWwsIHRoaXMuc3RhdGUuYXJjSW5wdXQpO1xuICAgIH0pO1xuICAgIHRoaXMuc2VjdG9ySW5wdXRFbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUuc2VjdG9ySW5wdXQgPSB0aGlzLnNlY3RvcklucHV0RWwudmFsdWU7XG4gICAgICB0aGlzLmhpZ2hsaWdodFNlbGVjdGVkQ2hpcCh0aGlzLnNlY3RvckNoaXBzRWwsIHRoaXMuc3RhdGUuc2VjdG9ySW5wdXQpO1xuICAgIH0pO1xuXG4gICAgLy8gRm9ybXVsYSBkcmF3ZXIgdG9nZ2xlXG4gICAgdGhpcy5mb3JtdWxhVG9nZ2xlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGF0ZS5zaG93Rm9ybXVsYUhlbHAgPSAhdGhpcy5zdGF0ZS5zaG93Rm9ybXVsYUhlbHA7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VibWl0IC8gTmV4dFxuICAgIHRoaXMuc3VibWl0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdWJtaXRDdXJyZW50T3JkZXIoKSk7XG5cbiAgICAvLyBDYW52YXMgZGlyZWN0IG1hbmlwdWxhdGlvbiAoZHJhZyByIG9yIFx1MDNCOCBoYW5kbGUgb24gc3RhZGl1bSBibHVlcHJpbnQpXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5hd2FpdGluZ05leHRPcmRlcikgcmV0dXJuO1xuICAgICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgICAgaWYgKCFvcmRlcikgcmV0dXJuO1xuICAgICAgdm9pZCB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RIYW5kbGUoXG4gICAgICAgIGUuY2xpZW50WCxcbiAgICAgICAgZS5jbGllbnRZLFxuICAgICAgICBvcmRlcixcbiAgICAgICAgdGhpcy5zdGF0ZS5yYWRpdXMsXG4gICAgICAgIHRoaXMuc3RhdGUuYW5nbGVEZWcsXG4gICAgICApO1xuICAgICAgaWYgKGhpdCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdIYW5kbGUgPSBoaXQ7XG4gICAgICAgIHRoaXMuY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgICBpZiAoIW9yZGVyKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nSGFuZGxlID09PSAncmFkaXVzJykge1xuICAgICAgICBjb25zdCBuZXh0UiA9IHRoaXMucmVuZGVyZXIucG9pbnRlclRvUmFkaXVzKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgICAgdGhpcy5zZXREcmFmdChuZXh0UiwgdGhpcy5zdGF0ZS5hbmdsZURlZyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZHJhZ2dpbmdIYW5kbGUgPT09ICdhbmdsZScpIHtcbiAgICAgICAgY29uc3QgbmV4dEEgPSB0aGlzLnJlbmRlcmVyLnBvaW50ZXJUb0FuZ2xlRGVnKGUuY2xpZW50WCwgZS5jbGllbnRZLCBvcmRlci5iYXlTdGFydERlZyk7XG4gICAgICAgIHRoaXMuc2V0RHJhZnQodGhpcy5zdGF0ZS5yYWRpdXMsIG5leHRBKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZEhhbmRsZSA9IHRoaXMucmVuZGVyZXIuaGl0VGVzdEhhbmRsZShcbiAgICAgICAgICBlLmNsaWVudFgsXG4gICAgICAgICAgZS5jbGllbnRZLFxuICAgICAgICAgIG9yZGVyLFxuICAgICAgICAgIHRoaXMuc3RhdGUucmFkaXVzLFxuICAgICAgICAgIHRoaXMuc3RhdGUuYW5nbGVEZWcsXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9IHRoaXMuaG92ZXJlZEhhbmRsZSAhPT0gJ25vbmUnID8gJ2dyYWInIDogJ2RlZmF1bHQnO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nSGFuZGxlICE9PSAnbm9uZScpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0hhbmRsZSA9ICdub25lJztcbiAgICAgICAgaWYgKHRoaXMuY2FudmFzLmhhc1BvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKSkge1xuICAgICAgICAgIHRoaXMuY2FudmFzLnJlbGVhc2VQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGNvbnN0IGlzVHlwaW5nID0gdGFyZ2V0ICYmICh0YXJnZXQudGFnTmFtZSA9PT0gJ0lOUFVUJyB8fCB0YXJnZXQudGFnTmFtZSA9PT0gJ1RFWFRBUkVBJyk7XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3VibWl0Q3VycmVudE9yZGVyKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmIChpc1R5cGluZykgcmV0dXJuO1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnIHx8IGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVVuaXQoKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2V0RHJhZnQodGhpcy5zdGF0ZS5yYWRpdXMgKyAyLCB0aGlzLnN0YXRlLmFuZ2xlRGVnKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zZXREcmFmdCh0aGlzLnN0YXRlLnJhZGl1cyAtIDIsIHRoaXMuc3RhdGUuYW5nbGVEZWcpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zZXREcmFmdCh0aGlzLnN0YXRlLnJhZGl1cywgdGhpcy5zdGF0ZS5hbmdsZURlZyArIDUpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNldERyYWZ0KHRoaXMuc3RhdGUucmFkaXVzLCB0aGlzLnN0YXRlLmFuZ2xlRGVnIC0gNSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhdGUubXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZXNpemUgbGlzdGVuZXJcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5zdGF0ZTtcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc3RhdGUsIHRoaXMuZ2V0Q3VycmVudE9yZGVyKCksIHRoaXMuaG92ZXJlZEhhbmRsZSk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIHNldERyYWZ0OiAocjogbnVtYmVyLCBhOiBudW1iZXIpID0+IHRoaXMuc2V0RHJhZnQociwgYSksXG4gICAgICB0b2dnbGVVbml0OiAoKSA9PiB0aGlzLnRvZ2dsZVVuaXQoKSxcbiAgICAgIHN1Ym1pdEN1cnJlbnRPcmRlcjogKCkgPT4gdGhpcy5zdWJtaXRDdXJyZW50T3JkZXIoKSxcbiAgICAgIGFkdmFuY2VPcmRlcjogKCkgPT4gdGhpcy5hZHZhbmNlT3JkZXIoKSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlKGNsYW1wZWREdCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWNrID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5sYXN0VHMpIHRoaXMubGFzdFRzID0gdHM7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsICh0cyAtIHRoaXMubGFzdFRzKSAvIDEwMDApO1xuICAgICAgdGhpcy5sYXN0VHMgPSB0cztcblxuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSwgdGhpcy5nZXRDdXJyZW50T3JkZXIoKSwgdGhpcy5ob3ZlcmVkSGFuZGxlKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHByb21pc2UgcmVqZWN0c1xuICAgIH1cbiAgfVxuICBuZXcgUmFkaWFsQ2Fub3B5R2FtZSgpO1xufVxuXG52b2lkIGJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxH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
