(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-Yjwdb9/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Yjwdb9/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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
  var BeaconAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "soh_cah_toa_beacon_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/maritime_dusk_bgm.mp3",
        click: "assets/audio/click.wav",
        snap: "assets/audio/snap.wav",
        wrong: "assets/audio/wrong.wav",
        flare_launch: "assets/audio/flare_launch.wav",
        rescue_chime: "assets/audio/rescue_chime.wav",
        splash: "assets/audio/splash.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.55, jitter: 0.05 });
    }
    playSnap() {
      this.mgr.playSfx("snap", { volume: 0.72, jitter: 0.04 });
    }
    playWrong() {
      this.mgr.playSfx("wrong", { volume: 0.7 });
    }
    playFlareLaunch() {
      this.mgr.playSfx("flare_launch", { volume: 0.8 });
    }
    playRescueChime() {
      this.mgr.playSfx("rescue_chime", { volume: 0.85 });
    }
    playSplash() {
      this.mgr.playSfx("splash", { volume: 0.78 });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/scenes/BeaconScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/trigProblems.ts
  var SHIPS = [
    { texture: "ship_trawler", name: "Fishing Trawler" },
    { texture: "ship_sailboat", name: "Coastal Sloop" },
    { texture: "ship_tugboat", name: "Harbor Tug" }
  ];
  var CLEAN_ANGLES = [24, 28, 30, 32, 35, 38, 40, 42, 45, 48, 52, 55, 58, 62];
  function round1(n) {
    return Math.round(n * 10) / 10;
  }
  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length) % arr.length];
  }
  function generateTrigProblem(rescueIndex, rng = Math.random) {
    let kind = "elevation";
    let isInverse = false;
    if (rescueIndex < 2) {
      kind = "elevation";
      isInverse = false;
    } else if (rescueIndex < 4) {
      kind = rescueIndex % 2 === 0 ? "depression" : "elevation";
      isInverse = false;
    } else {
      const roll = rng();
      if (roll < 0.36) kind = "elevation";
      else if (roll < 0.72) kind = "depression";
      else kind = "tower";
      isInverse = rng() < 0.38;
    }
    const angleDeg = pick(CLEAN_ANGLES, rng);
    const rad = angleDeg * Math.PI / 180;
    const verticalMeters = Math.round(36 + rng() * 44);
    let horizontalMeters;
    let hypMeters;
    if (kind === "tower") {
      horizontalMeters = round1(verticalMeters * Math.tan(rad));
      hypMeters = round1(verticalMeters / Math.cos(rad));
    } else {
      horizontalMeters = round1(verticalMeters / Math.tan(rad));
      hypMeters = round1(verticalMeters / Math.sin(rad));
    }
    const ratioHorizToVert = horizontalMeters / verticalMeters;
    const visualDistanceFactor = Math.max(0.42, Math.min(0.86, 0.36 + ratioHorizToVert * 0.24));
    const labelMap = kind === "tower" ? { vertical: "A", horizontal: "O", hypotenuse: "H" } : { vertical: "O", horizontal: "A", hypotenuse: "H" };
    const baseChoices = ["sin", "cos", "tan"];
    const baseRatio = pick(baseChoices, rng);
    const pairLabels = baseRatio === "sin" ? ["O", "H"] : baseRatio === "cos" ? ["A", "H"] : ["O", "A"];
    const labelToSideKey = (lbl) => {
      if (labelMap.vertical === lbl) return "vertical";
      if (labelMap.horizontal === lbl) return "horizontal";
      return "hypotenuse";
    };
    const sideA = labelToSideKey(pairLabels[0]);
    const sideB = labelToSideKey(pairLabels[1]);
    let knownSides;
    let unknownSide = null;
    let answerValue;
    let answerUnit;
    const lengths = {
      vertical: verticalMeters,
      horizontal: horizontalMeters,
      hypotenuse: hypMeters
    };
    if (isInverse) {
      knownSides = [sideA, sideB];
      unknownSide = null;
      answerValue = angleDeg;
      answerUnit = "\xB0";
    } else {
      const firstIsKnown = rng() < 0.5;
      const knownKey = firstIsKnown ? sideA : sideB;
      unknownSide = firstIsKnown ? sideB : sideA;
      knownSides = [knownKey];
      answerValue = lengths[unknownSide];
      answerUnit = "m";
    }
    const makeSideInfo = (key) => {
      const known = knownSides.includes(key);
      const isUnknownTarget = unknownSide === key;
      const val = lengths[key];
      const displayText = known ? `${val} m` : isUnknownTarget ? "? m" : "\u2014";
      return {
        key,
        correctLabel: labelMap[key],
        lengthMeters: val,
        known,
        isUnknownTarget,
        displayText
      };
    };
    const sides = {
      vertical: makeSideInfo("vertical"),
      horizontal: makeSideInfo("horizontal"),
      hypotenuse: makeSideInfo("hypotenuse")
    };
    const correctRatio = isInverse ? baseRatio === "sin" ? "arcsin" : baseRatio === "cos" ? "arccos" : "arctan" : baseRatio;
    const ratioOptions = isInverse ? ["arcsin", "arccos", "arctan"] : ["sin", "cos", "tan"];
    const ship = SHIPS[rescueIndex % SHIPS.length];
    const badgeText = isInverse ? kind === "depression" ? "Inverse Trig \xB7 Depression" : kind === "tower" ? "Inverse Trig \xB7 Tower Angle" : "Inverse Trig \xB7 Elevation" : kind === "depression" ? "Angle of Depression" : kind === "tower" ? "Tower Sighting Angle" : "Angle of Elevation";
    const summaryText = isInverse ? `Find the missing angle \u03B8 using ${pairLabels[0]} and ${pairLabels[1]}.` : `Find ${sides[unknownSide].correctLabel} (?) using ${sides[knownSides[0]].correctLabel} = ${sides[knownSides[0]].lengthMeters} m and \u03B8 = ${angleDeg}\xB0.`;
    return {
      id: rescueIndex + 1,
      kind,
      isInverse,
      angleDeg,
      shipTexture: ship.texture,
      shipName: ship.name,
      sides,
      correctRatio,
      ratioOptions,
      visualDistanceFactor,
      badgeText,
      summaryText,
      answerValue,
      answerUnit
    };
  }
  function buildEquationPreview(problem, chosen) {
    const pair = chosen === "sin" || chosen === "arcsin" ? ["O", "H"] : chosen === "cos" || chosen === "arccos" ? ["A", "H"] : ["O", "A"];
    const findByLabel = (lbl) => {
      const all = Object.values(problem.sides);
      return all.find((s) => s.correctLabel === lbl);
    };
    const numSide = findByLabel(pair[0]);
    const denSide = findByLabel(pair[1]);
    const numStr = numSide.known ? `${numSide.lengthMeters}` : numSide.isUnknownTarget ? "?" : pair[0];
    const denStr = denSide.known ? `${denSide.lengthMeters}` : denSide.isUnknownTarget ? "?" : pair[1];
    if (problem.isInverse) {
      return `\u03B8 = ${chosen}(${numStr} / ${denStr})`;
    }
    return `${chosen}(${problem.angleDeg}\xB0) = ${numStr} / ${denStr}`;
  }
  function evaluateWrongRatio(problem, chosen) {
    const order = {
      sin: 0,
      cos: 1,
      tan: 2,
      arcsin: 0,
      arccos: 1,
      arctan: 2
    };
    const isShort = order[chosen] < order[problem.correctRatio] || chosen === "tan" && problem.correctRatio === "sin";
    const type = isShort ? "short" : "overshoot";
    const landingFactor = isShort ? 0.56 : 1.24;
    const mnemonic = problem.correctRatio === "sin" || problem.correctRatio === "arcsin" ? "O & H \u2192 SOH (sin)" : problem.correctRatio === "cos" || problem.correctRatio === "arccos" ? "A & H \u2192 CAH (cos)" : "O & A \u2192 TOA (tan)";
    const prefix = isShort ? "Flare fell short!" : "Flare overshot the vessel!";
    const hint = problem.isInverse ? `${prefix} Known sides are ${mnemonic.split(" \u2192 ")[0]} \u2014 try the matching inverse ratio.` : `${prefix} Check which two sides are given & target (${mnemonic.split(" \u2192 ")[0]}).`;
    return { type, landingFactor, hint };
  }

  // src/scenes/BeaconScene.ts
  var BeaconScene = class extends import_phaser.default.Scene {
    audio;
    cb;
    // Screen & run state
    screen = "title";
    score = 0;
    streak = 0;
    bestStreak = 0;
    rescues = 0;
    timeRemaining = 90;
    problemErrors = 0;
    // Current problem state
    currentProblem = null;
    step = 1;
    lockedLabels = /* @__PURE__ */ new Set();
    activeLabel = "O";
    selectedRatio = null;
    // Visual layers
    bgImage;
    starsGfx;
    beamGfx;
    oceanBackGfx;
    lighthouseSprite;
    shipSprite;
    shipGlowGfx;
    oceanFrontGfx;
    triangleGfx;
    angleLabelText;
    flareGfx;
    popupText;
    sideBadges = {};
    stars = [];
    particles = [];
    // Layout coordinates
    waterY = 500;
    balconyX = 160;
    balconyY = 180;
    shipX = 820;
    shipDeckY = 470;
    beamAngleRad = 0.25;
    // Animation timers
    elapsed = 0;
    shipRescuedGlow = 0;
    nextProblemTimer = 0;
    popupTimer = 0;
    // Active flare flight state
    flareActive = false;
    flareT = 0;
    flareDuration = 0.95;
    flareStartX = 0;
    flareStartY = 0;
    flareEndX = 0;
    flareEndY = 0;
    flarePeakOffset = 110;
    flareIsHit = false;
    flareMissHint = "";
    paused = false;
    constructor() {
      super({ key: "BeaconScene" });
    }
    configure(audio, callbacks) {
      this.audio = audio;
      this.cb = callbacks;
    }
    preload() {
      this.load.image("dusk_sky", "assets/backgrounds/dusk_sky.png");
      this.load.image("lighthouse_cliff", "assets/sprites/lighthouse_cliff.png");
      this.load.image("ship_trawler", "assets/sprites/ship_trawler.png");
      this.load.image("ship_sailboat", "assets/sprites/ship_sailboat.png");
      this.load.image("ship_tugboat", "assets/sprites/ship_tugboat.png");
    }
    create() {
      this.screen = "title";
      this.paused = false;
      this.particles = [];
      this.flareActive = false;
      this.nextProblemTimer = 0;
      this.stars = [];
      for (let i = 0; i < 48; i++) {
        this.stars.push({
          xFrac: i * 73.13 % 97 / 100 + 0.015,
          yFrac: i * 29.71 % 42 / 100 + 0.03,
          radius: i % 5 === 0 ? 1.8 : 1.1,
          phase: i * 1.3,
          speed: 1.2 + i % 4 * 0.45
        });
      }
      this.bgImage = this.add.image(0, 0, "dusk_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.starsGfx = this.add.graphics().setDepth(1);
      this.beamGfx = this.add.graphics().setDepth(2).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.oceanBackGfx = this.add.graphics().setDepth(3);
      this.lighthouseSprite = this.add.image(0, 0, "lighthouse_cliff").setOrigin(0.5, 0.99).setDepth(5);
      this.shipGlowGfx = this.add.graphics().setDepth(6).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.shipSprite = this.add.image(0, 0, "ship_trawler").setOrigin(0.5, 0.94).setDepth(7);
      this.oceanFrontGfx = this.add.graphics().setDepth(8);
      this.triangleGfx = this.add.graphics().setDepth(10);
      this.angleLabelText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffe4a3",
        stroke: "#0b1325",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(12).setVisible(false);
      this.createSideBadges();
      this.flareGfx = this.add.graphics().setDepth(15);
      this.popupText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffe4a3",
        stroke: "#0b1325",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(18).setVisible(false);
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.cb?.onReady();
    }
    createSideBadges() {
      const keys = ["vertical", "horizontal", "hypotenuse"];
      keys.forEach((sideKey) => {
        const container = this.add.container(0, 0).setDepth(13).setVisible(false);
        const bg = this.add.graphics();
        const slotBg = this.add.graphics();
        const valueText = this.add.text(-16, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#f5f2e8"
        }).setOrigin(0.5, 0.5);
        const slotText = this.add.text(32, 0, "?", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffe4a3"
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, 0, 118, 44).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.screen === "playing" && this.step === 1) {
            this.attemptLabelSide(sideKey, this.activeLabel);
          }
        });
        container.add([bg, slotBg, valueText, slotText, hitZone]);
        this.sideBadges[sideKey] = {
          sideKey,
          container,
          bg,
          valueText,
          slotBg,
          slotText,
          hitZone,
          baseX: 0,
          baseY: 0,
          lockedLabel: null,
          shakeTimer: 0,
          flashErrorTimer: 0
        };
      });
    }
    startRun() {
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.rescues = 0;
      this.timeRemaining = 90;
      this.particles = [];
      this.flareActive = false;
      this.nextProblemTimer = 0;
      this.popupTimer = 0;
      this.popupText.setVisible(false);
      this.loadNextProblem();
      this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);
    }
    loadNextProblem() {
      this.currentProblem = generateTrigProblem(this.rescues);
      this.step = 1;
      this.lockedLabels.clear();
      this.activeLabel = "O";
      this.selectedRatio = null;
      this.problemErrors = 0;
      this.shipRescuedGlow = 0;
      this.flareActive = false;
      this.shipSprite.setTexture(this.currentProblem.shipTexture);
      this.shipSprite.setVisible(true);
      ["vertical", "horizontal", "hypotenuse"].forEach((k) => {
        const b = this.sideBadges[k];
        b.lockedLabel = null;
        b.shakeTimer = 0;
        b.flashErrorTimer = 0;
        b.container.setVisible(true);
      });
      this.angleLabelText.setVisible(true);
      this.layoutScene(this.scale.width, this.scale.height);
      this.redrawSideBadges();
      this.cb?.onHint(null);
      this.cb?.onConsoleSync(
        this.currentProblem,
        this.step,
        this.lockedLabels,
        this.activeLabel,
        this.selectedRatio
      );
    }
    setActiveLabelChip(label) {
      if (this.screen !== "playing" || this.step !== 1 || !this.currentProblem) return;
      if (this.lockedLabels.has(label)) return;
      this.activeLabel = label;
      this.audio?.playClick();
      this.cb?.onConsoleSync(
        this.currentProblem,
        this.step,
        this.lockedLabels,
        this.activeLabel,
        this.selectedRatio
      );
    }
    handleDropLabelAtClientPos(label, clientX, clientY) {
      if (this.screen !== "playing" || this.step !== 1 || !this.currentProblem) return;
      const canvas = this.game.canvas;
      const rect = canvas.getBoundingClientRect();
      const wx = (clientX - rect.left) / rect.width * this.scale.width;
      const wy = (clientY - rect.top) / rect.height * this.scale.height;
      let bestSide = null;
      let bestDist = 78;
      ["vertical", "horizontal", "hypotenuse"].forEach((k) => {
        const b = this.sideBadges[k];
        if (b.lockedLabel) return;
        const d = import_phaser.default.Math.Distance.Between(wx, wy, b.baseX, b.baseY);
        if (d < bestDist) {
          bestDist = d;
          bestSide = k;
        }
      });
      if (bestSide) {
        this.attemptLabelSide(bestSide, label);
      }
    }
    attemptLabelSide(sideKey, label) {
      if (this.screen !== "playing" || this.step !== 1 || !this.currentProblem) return false;
      const badge = this.sideBadges[sideKey];
      if (badge.lockedLabel) return false;
      const sideInfo = this.currentProblem.sides[sideKey];
      if (sideInfo.correctLabel === label) {
        badge.lockedLabel = label;
        this.lockedLabels.add(label);
        this.audio?.playSnap();
        this.tweens.add({
          targets: badge.container,
          scaleX: 1.14,
          scaleY: 1.14,
          duration: 90,
          yoyo: true,
          ease: "Quad.easeOut"
        });
        const remaining = ["O", "A", "H"].find((l) => !this.lockedLabels.has(l));
        if (remaining) {
          this.activeLabel = remaining;
        } else {
          this.step = 2;
          this.cb?.onHint(null);
        }
        this.redrawSideBadges();
        this.cb?.onConsoleSync(
          this.currentProblem,
          this.step,
          this.lockedLabels,
          this.activeLabel,
          this.selectedRatio
        );
        return true;
      } else {
        this.problemErrors++;
        badge.shakeTimer = 0.34;
        badge.flashErrorTimer = 0.45;
        this.audio?.playWrong();
        const tip = label === "H" ? "Hypotenuse (H) is always the longest slanted side across from the 90\xB0 right angle." : label === "O" ? "Opposite (O) is the side directly across from the pulsing golden angle." : "Adjacent (A) touches the pulsing golden angle and the 90\xB0 right angle.";
        this.cb?.onHint(tip, false);
        this.redrawSideBadges();
        return false;
      }
    }
    selectRatio(ratio) {
      if (this.screen !== "playing" || this.step !== 2 || !this.currentProblem) return;
      this.selectedRatio = ratio;
      this.audio?.playClick();
      this.cb?.onConsoleSync(
        this.currentProblem,
        this.step,
        this.lockedLabels,
        this.activeLabel,
        this.selectedRatio
      );
    }
    fireFlare() {
      if (this.screen !== "playing" || this.step !== 2 || !this.currentProblem || !this.selectedRatio) {
        return;
      }
      const problem = this.currentProblem;
      const isCorrect = this.selectedRatio === problem.correctRatio;
      this.step = 3;
      this.flareActive = true;
      this.flareT = 0;
      this.flareStartX = this.balconyX;
      this.flareStartY = this.balconyY;
      this.flareIsHit = isCorrect;
      if (isCorrect) {
        this.flareEndX = this.shipX;
        this.flareEndY = this.shipDeckY - 12;
        this.flarePeakOffset = Math.max(70, Math.min(130, (this.shipX - this.balconyX) * 0.22));
        this.flareDuration = 0.85;
        this.flareMissHint = "";
      } else {
        const outcome = evaluateWrongRatio(problem, this.selectedRatio);
        const span = this.shipX - this.balconyX;
        const rawEnd = this.balconyX + span * outcome.landingFactor;
        this.flareEndX = import_phaser.default.Math.Clamp(rawEnd, this.balconyX + 95, this.scale.width - 28);
        this.flareEndY = this.waterY + 4;
        this.flarePeakOffset = outcome.type === "short" ? 58 : 148;
        this.flareDuration = outcome.type === "short" ? 0.72 : 1.05;
        this.flareMissHint = outcome.hint;
      }
      this.audio?.playFlareLaunch();
      this.cb?.onHint(null);
      this.cb?.onConsoleSync(
        problem,
        this.step,
        this.lockedLabels,
        this.activeLabel,
        this.selectedRatio
      );
    }
    resolveFlareImpact() {
      this.flareActive = false;
      if (!this.currentProblem) return;
      if (this.flareIsHit) {
        this.streak++;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        this.rescues++;
        const mult = Math.min(3, 1 + (this.streak - 1) * 0.5);
        const cleanBonus = this.problemErrors === 0 ? 50 : 0;
        const earned = Math.round(150 * mult + cleanBonus);
        const bonusTime = Math.round(7 + Math.min(this.streak, 5) * 1.5);
        this.score += earned;
        this.timeRemaining = Math.min(120, this.timeRemaining + bonusTime);
        this.shipRescuedGlow = 1;
        this.audio?.playRescueChime();
        this.spawnRescueBurst(this.shipX, this.shipDeckY - 16);
        const ansStr = `${this.currentProblem.answerValue}${this.currentProblem.answerUnit}`;
        this.cb?.onHint(
          `Vessel illuminated! Answer = ${ansStr} \xB7 +${earned} pts \xB7 +${bonusTime}s`,
          true
        );
        this.showFloatingPopup(this.shipX, this.shipDeckY - 58, `+${earned}  +${bonusTime}s`, "#ffe4a3");
        this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);
        this.nextProblemTimer = 1.35;
      } else {
        this.streak = 0;
        this.timeRemaining = Math.max(1, this.timeRemaining - 4);
        this.audio?.playSplash();
        this.spawnWaterSplash(this.flareEndX, this.flareEndY);
        this.showFloatingPopup(this.flareEndX, this.flareEndY - 34, "MISS  -4s", "#ff7a6b");
        this.step = 2;
        this.selectedRatio = null;
        this.cb?.onHint(this.flareMissHint, false);
        this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);
        this.cb?.onConsoleSync(
          this.currentProblem,
          this.step,
          this.lockedLabels,
          this.activeLabel,
          this.selectedRatio
        );
      }
    }
    showFloatingPopup(x, y, msg, color) {
      this.popupText.setPosition(x, y);
      this.popupText.setText(msg);
      this.popupText.setColor(color);
      this.popupText.setAlpha(1);
      this.popupText.setVisible(true);
      this.popupTimer = 1.15;
    }
    spawnRescueBurst(x, y) {
      const colors = [16770211, 16173166, 16756290, 6220500];
      for (let i = 0; i < 28; i++) {
        const ang = Math.PI * 2 * i / 28 + Math.random() * 0.25;
        const spd = 60 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: 0.7 + Math.random() * 0.45,
          maxLife: 1.15,
          radius: 2.5 + Math.random() * 3.2,
          color: colors[i % colors.length]
        });
      }
    }
    spawnWaterSplash(x, y) {
      const colors = [14742270, 8246268, 9741240];
      for (let i = 0; i < 22; i++) {
        const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const spd = 75 + Math.random() * 130;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
          radius: 2.2 + Math.random() * 3,
          color: colors[i % colors.length]
        });
      }
    }
    layoutScene(w, h) {
      if (!this.bgImage || w <= 0 || h <= 0) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isCompact = h < 460 || w < 640;
      const topSafe = isCompact ? 50 : 66;
      const bottomSafe = h - (isCompact ? 138 : 178);
      const playH = Math.max(150, bottomSafe - topSafe);
      this.waterY = bottomSafe - Math.max(24, playH * 0.08);
      const desiredLhH = Math.min(playH * 0.92, Math.max(210, h * 0.56));
      const lhScale = desiredLhH / 512;
      const lhX = Math.max(76, w * 0.125);
      const lhY = this.waterY + desiredLhH * 0.05;
      this.lighthouseSprite.setPosition(lhX, lhY).setScale(lhScale);
      this.balconyX = lhX + 4 * lhScale;
      this.balconyY = lhY - 512 * lhScale * (0.99 - 0.145);
      const rightMargin = Math.max(70, w * 0.09);
      const seaSpan = Math.max(180, w - rightMargin - (this.balconyX + 40));
      const distFactor = this.currentProblem ? this.currentProblem.visualDistanceFactor : 0.66;
      this.shipX = this.balconyX + 40 + seaSpan * distFactor;
      const texKey = this.currentProblem ? this.currentProblem.shipTexture : "ship_trawler";
      const baseShipScale = Math.min(0.42, Math.max(0.22, w / 1280 * 0.36));
      const shipScale = texKey === "ship_sailboat" ? baseShipScale * 0.84 : baseShipScale;
      this.shipSprite.setScale(shipScale);
      this.shipDeckY = this.waterY - 12 * shipScale;
      if (this.screen === "title") {
        this.shipSprite.setPosition(this.shipX, this.waterY + 4);
        this.shipSprite.setVisible(true);
      }
      this.positionTriangleAndBadges();
    }
    getTriangleVertices() {
      const B = { x: this.balconyX, y: this.balconyY };
      const S = { x: this.shipX, y: this.shipDeckY };
      const kind = this.currentProblem?.kind ?? "elevation";
      const R = kind === "depression" ? { x: S.x, y: B.y } : { x: B.x, y: S.y };
      return { B, S, R };
    }
    positionTriangleAndBadges() {
      if (!this.currentProblem || this.screen !== "playing") return;
      const { B, S, R } = this.getTriangleVertices();
      const kind = this.currentProblem.kind;
      const isCompact = this.scale.height < 460 || this.scale.width < 640;
      const badgeScale = isCompact ? 0.84 : 1;
      const vertMid = kind === "depression" ? { x: S.x + 62 * badgeScale, y: (B.y + S.y) * 0.5 } : { x: Math.max(66, B.x - 62 * badgeScale), y: (B.y + S.y) * 0.5 };
      const horizMid = kind === "depression" ? { x: (B.x + S.x) * 0.5, y: Math.max(76, B.y - 26 * badgeScale) } : { x: (B.x + S.x) * 0.5, y: S.y + 28 * badgeScale };
      const hypMidX = (B.x + S.x) * 0.5;
      const hypMidY = (B.y + S.y) * 0.5;
      const dx = S.x - B.x;
      const dy = S.y - B.y;
      const len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len;
      let ny = dx / len;
      const toRx = R.x - hypMidX;
      const toRy = R.y - hypMidY;
      if (nx * toRx + ny * toRy > 0) {
        nx = -nx;
        ny = -ny;
      }
      const hypMid = {
        x: hypMidX + nx * 36 * badgeScale,
        y: hypMidY + ny * 36 * badgeScale
      };
      const positions = {
        vertical: vertMid,
        horizontal: horizMid,
        hypotenuse: hypMid
      };
      ["vertical", "horizontal", "hypotenuse"].forEach((k) => {
        const b = this.sideBadges[k];
        const pos = positions[k];
        b.baseX = import_phaser.default.Math.Clamp(pos.x, 66, this.scale.width - 66);
        b.baseY = import_phaser.default.Math.Clamp(pos.y, 70, this.waterY + 26);
        b.container.setPosition(b.baseX, b.baseY).setScale(badgeScale);
      });
    }
    redrawSideBadges() {
      if (!this.currentProblem) return;
      ["vertical", "horizontal", "hypotenuse"].forEach((k) => {
        const b = this.sideBadges[k];
        const info = this.currentProblem.sides[k];
        const isError = b.flashErrorTimer > 0;
        const isLocked = b.lockedLabel !== null;
        b.bg.clear();
        b.bg.fillStyle(726312, 0.9);
        b.bg.fillRoundedRect(-58, -19, 116, 38, 10);
        b.bg.lineStyle(
          isError ? 2.5 : isLocked ? 2 : 1.5,
          isError ? 16743019 : isLocked ? 6220500 : info.isUnknownTarget ? 16173166 : 8164019,
          0.95
        );
        b.bg.strokeRoundedRect(-58, -19, 116, 38, 10);
        b.valueText.setText(info.displayText || "\u2014");
        b.valueText.setColor(info.isUnknownTarget ? "#ffe4a3" : info.known ? "#f5f2e8" : "#7c92b3");
        b.slotBg.clear();
        b.slotBg.fillStyle(isLocked ? 1265226 : isError ? 6036765 : 1978708, 0.95);
        b.slotBg.fillRoundedRect(16, -13, 34, 26, 7);
        b.slotBg.lineStyle(1.5, isLocked ? 6220500 : isError ? 16743019 : 16173166, 0.9);
        b.slotBg.strokeRoundedRect(16, -13, 34, 26, 7);
        b.slotText.setText(b.lockedLabel ?? "?");
        b.slotText.setColor(isLocked ? "#5eead4" : isError ? "#ff7a6b" : "#ffe4a3");
      });
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.elapsed += dt;
      const bob = Math.sin(this.elapsed * 2.1) * 4.5;
      const tilt = Math.cos(this.elapsed * 1.7) * 0.032;
      this.shipSprite.setPosition(this.shipX, this.waterY - 2 + bob);
      this.shipSprite.setRotation(tilt);
      if (this.screen === "playing") {
        const targetAng = Math.atan2(this.shipDeckY - this.balconyY, this.shipX - this.balconyX);
        this.beamAngleRad = import_phaser.default.Math.Linear(this.beamAngleRad, targetAng, Math.min(1, dt * 6));
      } else {
        this.beamAngleRad = 0.22 + Math.sin(this.elapsed * 0.65) * 0.34;
      }
      if (this.screen === "playing" && this.nextProblemTimer <= 0 && !this.flareActive) {
        this.timeRemaining -= dt;
        if (this.timeRemaining <= 0) {
          this.timeRemaining = 0;
          this.triggerGameOver();
          return;
        }
        this.cb?.onHudUpdate(this.score, this.streak, this.rescues, this.timeRemaining);
      }
      if (this.nextProblemTimer > 0) {
        this.nextProblemTimer -= dt;
        if (this.nextProblemTimer <= 0 && this.screen === "playing") {
          this.loadNextProblem();
        }
      }
      let needBadgeRedraw = false;
      ["vertical", "horizontal", "hypotenuse"].forEach((k) => {
        const b = this.sideBadges[k];
        if (b.shakeTimer > 0) {
          b.shakeTimer = Math.max(0, b.shakeTimer - dt);
          const offset = Math.sin(b.shakeTimer * 52) * 7 * (b.shakeTimer / 0.34);
          b.container.setX(b.baseX + offset);
          if (b.shakeTimer === 0) b.container.setX(b.baseX);
        }
        if (b.flashErrorTimer > 0) {
          b.flashErrorTimer = Math.max(0, b.flashErrorTimer - dt);
          if (b.flashErrorTimer === 0) needBadgeRedraw = true;
        }
      });
      if (needBadgeRedraw) this.redrawSideBadges();
      if (this.flareActive) {
        this.flareT += dt / this.flareDuration;
        const t = Math.min(1, this.flareT);
        const fx = import_phaser.default.Math.Linear(this.flareStartX, this.flareEndX, t);
        const fy = import_phaser.default.Math.Linear(this.flareStartY, this.flareEndY, t) - Math.sin(Math.PI * t) * this.flarePeakOffset;
        for (let i = 0; i < 2; i++) {
          this.particles.push({
            x: fx + (Math.random() - 0.5) * 4,
            y: fy + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 24,
            vy: 15 + Math.random() * 25,
            life: 0.32 + Math.random() * 0.2,
            maxLife: 0.52,
            radius: 2 + Math.random() * 2.2,
            color: i === 0 ? 16770211 : 16752451
          });
        }
        if (this.flareT >= 1) {
          this.resolveFlareImpact();
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 170 * dt;
      }
      if (this.popupTimer > 0) {
        this.popupTimer -= dt;
        this.popupText.y -= 24 * dt;
        this.popupText.setAlpha(Math.min(1, this.popupTimer * 1.6));
        if (this.popupTimer <= 0) {
          this.popupText.setVisible(false);
        }
      }
      this.drawStars();
      this.drawLightCone();
      this.drawOceanSwells();
      this.drawShipAura();
      this.drawTriangleOverlay();
      this.drawFlareAndParticles();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.flareActive = false;
      this.angleLabelText.setVisible(false);
      ["vertical", "horizontal", "hypotenuse"].forEach((k) => {
        this.sideBadges[k].container.setVisible(false);
      });
      this.cb?.onGameOver(this.score, this.rescues, this.bestStreak);
    }
    drawStars() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.starsGfx.clear();
      for (const s of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase));
        this.starsGfx.fillStyle(16774102, alpha);
        this.starsGfx.fillCircle(s.xFrac * w, s.yFrac * h, s.radius);
      }
    }
    drawLightCone() {
      this.beamGfx.clear();
      const beamLen = Math.hypot(this.scale.width, this.scale.height) * 0.95;
      const spread = 0.14;
      const a1 = this.beamAngleRad - spread;
      const a2 = this.beamAngleRad + spread;
      this.beamGfx.fillStyle(16173166, 0.12);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(this.balconyX, this.balconyY);
      this.beamGfx.lineTo(this.balconyX + Math.cos(a1) * beamLen, this.balconyY + Math.sin(a1) * beamLen);
      this.beamGfx.lineTo(this.balconyX + Math.cos(a2) * beamLen, this.balconyY + Math.sin(a2) * beamLen);
      this.beamGfx.closePath();
      this.beamGfx.fillPath();
      const innerSpread = 0.06;
      this.beamGfx.fillStyle(16771504, 0.14);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(this.balconyX, this.balconyY);
      this.beamGfx.lineTo(
        this.balconyX + Math.cos(this.beamAngleRad - innerSpread) * beamLen * 0.72,
        this.balconyY + Math.sin(this.beamAngleRad - innerSpread) * beamLen * 0.72
      );
      this.beamGfx.lineTo(
        this.balconyX + Math.cos(this.beamAngleRad + innerSpread) * beamLen * 0.72,
        this.balconyY + Math.sin(this.beamAngleRad + innerSpread) * beamLen * 0.72
      );
      this.beamGfx.closePath();
      this.beamGfx.fillPath();
      const pulse = 1 + Math.sin(this.elapsed * 3.1) * 0.08;
      this.beamGfx.fillStyle(16767357, 0.28);
      this.beamGfx.fillCircle(this.balconyX, this.balconyY, 24 * pulse);
      this.beamGfx.fillStyle(16774354, 0.48);
      this.beamGfx.fillCircle(this.balconyX, this.balconyY, 11 * pulse);
    }
    drawOceanSwells() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.oceanBackGfx.clear();
      this.drawWaveBand(this.oceanBackGfx, w, h, this.waterY - 12, 6, 0.012, 0.9, 1454413, 0.82);
      this.oceanFrontGfx.clear();
      this.drawWaveBand(this.oceanFrontGfx, w, h, this.waterY + 4, 7.5, 0.015, 1.35, 992573, 0.9);
      this.drawWaveBand(this.oceanFrontGfx, w, h, this.waterY + 26, 9, 0.018, 1.85, 662062, 0.96);
    }
    drawWaveBand(gfx, w, h, baseY, amp, freq, speed, color, alpha) {
      gfx.fillStyle(color, alpha);
      gfx.beginPath();
      gfx.moveTo(0, h);
      const step = 22;
      for (let x = 0; x <= w + step; x += step) {
        const y = baseY + Math.sin(x * freq + this.elapsed * speed) * amp + Math.cos(x * freq * 0.5 - this.elapsed * speed * 0.7) * (amp * 0.45);
        gfx.lineTo(x, y);
      }
      gfx.lineTo(w, h);
      gfx.closePath();
      gfx.fillPath();
      gfx.lineStyle(1.5, 8171736, 0.22);
      gfx.beginPath();
      for (let x = 0; x <= w + step; x += step) {
        const y = baseY + Math.sin(x * freq + this.elapsed * speed) * amp + Math.cos(x * freq * 0.5 - this.elapsed * speed * 0.7) * (amp * 0.45);
        if (x === 0) gfx.moveTo(x, y);
        else gfx.lineTo(x, y);
      }
      gfx.strokePath();
    }
    drawShipAura() {
      this.shipGlowGfx.clear();
      if (!this.shipSprite.visible) return;
      const sx = this.shipSprite.x;
      const sy = this.shipSprite.y - 26;
      if (this.shipRescuedGlow > 0) {
        const pulse = 1 + Math.sin(this.elapsed * 8) * 0.08;
        this.shipGlowGfx.fillStyle(16173166, 0.34 * this.shipRescuedGlow);
        this.shipGlowGfx.fillCircle(sx, sy, 62 * pulse);
        this.shipGlowGfx.fillStyle(16771504, 0.45 * this.shipRescuedGlow);
        this.shipGlowGfx.fillCircle(sx, sy, 32 * pulse);
      } else if (this.screen === "playing") {
        const p = this.elapsed * 1.4 % 1;
        const r = 10 + p * 30;
        const a = (1 - p) * 0.55;
        this.shipGlowGfx.lineStyle(2, 16743019, a);
        this.shipGlowGfx.strokeCircle(sx, sy - 16, r);
        this.shipGlowGfx.fillStyle(16743019, 0.65);
        this.shipGlowGfx.fillCircle(sx, sy - 16, 4);
      }
    }
    drawTriangleOverlay() {
      this.triangleGfx.clear();
      if (this.screen !== "playing" || !this.currentProblem) return;
      const { B, S, R } = this.getTriangleVertices();
      const kind = this.currentProblem.kind;
      this.triangleGfx.lineStyle(5, 462880, 0.6);
      this.triangleGfx.strokeTriangle(B.x, B.y, R.x, R.y, S.x, S.y);
      this.triangleGfx.lineStyle(2.4, 16179891, 0.92);
      this.triangleGfx.strokeTriangle(B.x, B.y, R.x, R.y, S.x, S.y);
      const sq = 14;
      const sxDir = B.x === R.x ? S.x > R.x ? 1 : -1 : B.x > R.x ? 1 : -1;
      const syDir = B.y === R.y ? S.y > R.y ? 1 : -1 : B.y > R.y ? 1 : -1;
      this.triangleGfx.lineStyle(2, 6220500, 0.92);
      this.triangleGfx.beginPath();
      this.triangleGfx.moveTo(R.x + sxDir * sq, R.y);
      this.triangleGfx.lineTo(R.x + sxDir * sq, R.y + syDir * sq);
      this.triangleGfx.lineTo(R.x, R.y + syDir * sq);
      this.triangleGfx.strokePath();
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
      let vertex = S;
      let ray1 = R;
      let ray2 = B;
      if (kind === "elevation") {
        vertex = S;
        ray1 = R;
        ray2 = B;
      } else if (kind === "depression") {
        vertex = B;
        ray1 = R;
        ray2 = S;
      } else {
        vertex = B;
        ray1 = R;
        ray2 = S;
      }
      const ang1 = Math.atan2(ray1.y - vertex.y, ray1.x - vertex.x);
      const ang2 = Math.atan2(ray2.y - vertex.y, ray2.x - vertex.x);
      let diff = import_phaser.default.Math.Angle.Wrap(ang2 - ang1);
      const startA = diff >= 0 ? ang1 : ang2;
      const endA = diff >= 0 ? ang1 + diff : ang2 - diff;
      const midA = (startA + endA) * 0.5;
      const arcR = 44;
      this.triangleGfx.fillStyle(16173166, 0.2 + pulse * 0.22);
      this.triangleGfx.beginPath();
      this.triangleGfx.moveTo(vertex.x, vertex.y);
      this.triangleGfx.arc(vertex.x, vertex.y, arcR, startA, endA, false);
      this.triangleGfx.closePath();
      this.triangleGfx.fillPath();
      this.triangleGfx.lineStyle(3, 16770211, 0.72 + pulse * 0.28);
      this.triangleGfx.beginPath();
      this.triangleGfx.arc(vertex.x, vertex.y, arcR, startA, endA, false);
      this.triangleGfx.strokePath();
      this.triangleGfx.fillStyle(16770211, 0.95);
      this.triangleGfx.fillCircle(vertex.x, vertex.y, 4.5 + pulse * 1.5);
      const labelDist = arcR + 28;
      const lx = vertex.x + Math.cos(midA) * labelDist;
      const ly = vertex.y + Math.sin(midA) * labelDist;
      this.angleLabelText.setPosition(lx, ly);
      this.angleLabelText.setText(
        this.currentProblem.isInverse ? "\u03B8 = ?" : `${this.currentProblem.angleDeg}\xB0`
      );
      this.angleLabelText.setScale(1 + pulse * 0.06);
    }
    drawFlareAndParticles() {
      this.flareGfx.clear();
      for (const p of this.particles) {
        const a = Math.max(0, p.life / p.maxLife);
        this.flareGfx.fillStyle(p.color, a);
        this.flareGfx.fillCircle(p.x, p.y, p.radius * (0.4 + 0.6 * a));
      }
      if (this.flareActive) {
        const t = Math.min(1, this.flareT);
        const fx = import_phaser.default.Math.Linear(this.flareStartX, this.flareEndX, t);
        const fy = import_phaser.default.Math.Linear(this.flareStartY, this.flareEndY, t) - Math.sin(Math.PI * t) * this.flarePeakOffset;
        this.flareGfx.fillStyle(16173166, 0.38);
        this.flareGfx.fillCircle(fx, fy, 16);
        this.flareGfx.fillStyle(16775132, 1);
        this.flareGfx.fillCircle(fx, fy, 6.5);
      }
    }
    getProblem() {
      return this.currentProblem;
    }
    setPaused(val) {
      this.paused = val;
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 1,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        streak: this.streak,
        bestStreak: this.bestStreak,
        rescues: this.rescues,
        step: this.step,
        labeledCount: this.lockedLabels.size,
        selectedLabel: this.activeLabel,
        selectedRatio: this.selectedRatio,
        problemId: this.currentProblem?.id ?? 0,
        problemKind: this.currentProblem?.kind ?? null,
        isInverse: this.currentProblem?.isInverse ?? false,
        correctRatio: this.currentProblem?.correctRatio ?? null,
        player: {
          x: Math.round(this.balconyX),
          y: Math.round(this.balconyY),
          beaconAngleDeg: Math.round(this.beamAngleRad * 180 / Math.PI)
        }
      };
    }
  };

  // src/ui/OverlayController.ts
  var OverlayController = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.hudBar = document.getElementById("hud-bar");
      this.consoleEl = document.getElementById("tactical-console");
      this.titleOverlay = document.getElementById("title-overlay");
      this.gameoverOverlay = document.getElementById("gameover-overlay");
      this.hudScore = document.getElementById("hud-score");
      this.hudStreak = document.getElementById("hud-streak");
      this.hudRescues = document.getElementById("hud-rescues");
      this.hudTime = document.getElementById("hud-time");
      this.btnMute = document.getElementById("btn-mute");
      this.missionBadge = document.getElementById("mission-badge");
      this.missionPrompt = document.getElementById("mission-prompt");
      this.equationPreview = document.getElementById("equation-preview");
      this.consoleHint = document.getElementById("console-hint");
      this.chipBtns = {
        O: document.getElementById("chip-O"),
        A: document.getElementById("chip-A"),
        H: document.getElementById("chip-H")
      };
      this.ratioBtns = [
        document.getElementById("ratio-sin"),
        document.getElementById("ratio-cos"),
        document.getElementById("ratio-tan")
      ];
      this.btnFire = document.getElementById("btn-fire");
      this.btnStart = document.getElementById("btn-start");
      this.btnRestart = document.getElementById("btn-restart");
      this.titleControlHint = document.getElementById("title-control-hint");
      this.goScore = document.getElementById("go-score");
      this.goRescues = document.getElementById("go-rescues");
      this.goStreak = document.getElementById("go-streak");
      this.goBestRecord = document.getElementById("go-best-record");
      this.adaptTouchCopy();
      this.bindEvents();
    }
    callbacks;
    hudBar;
    consoleEl;
    titleOverlay;
    gameoverOverlay;
    hudScore;
    hudStreak;
    hudRescues;
    hudTime;
    btnMute;
    missionBadge;
    missionPrompt;
    equationPreview;
    consoleHint;
    chipBtns;
    ratioBtns;
    btnFire;
    btnStart;
    btnRestart;
    titleControlHint;
    goScore;
    goRescues;
    goStreak;
    goBestRecord;
    draggingLabel = null;
    dragGhost = null;
    adaptTouchCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleControlHint.textContent = "Tap triangle sides (or drag O, A, H badges) to label \u2014 then tap sin, cos, tan and FIRE!";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnRestart.addEventListener("click", () => this.callbacks.onRestart());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.btnFire.addEventListener("click", () => this.callbacks.onFireFlare());
      ["O", "A", "H"].forEach((lbl) => {
        const btn = this.chipBtns[lbl];
        btn.addEventListener("click", () => {
          if (!btn.disabled && !btn.classList.contains("locked")) {
            this.callbacks.onSelectLabelChip(lbl);
          }
        });
        btn.addEventListener("pointerdown", (e) => {
          if (btn.disabled || btn.classList.contains("locked")) return;
          this.callbacks.onSelectLabelChip(lbl);
          this.draggingLabel = lbl;
          this.startDragGhost(lbl, e.clientX, e.clientY);
        });
      });
      window.addEventListener("pointermove", (e) => {
        if (!this.draggingLabel || !this.dragGhost) return;
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
      });
      window.addEventListener("pointerup", (e) => {
        if (!this.draggingLabel) return;
        const lbl = this.draggingLabel;
        this.draggingLabel = null;
        this.clearDragGhost();
        this.callbacks.onDropLabelAtClientPos(lbl, e.clientX, e.clientY);
      });
      this.ratioBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const ratio = btn.dataset.ratio;
          if (ratio && !btn.disabled) {
            this.callbacks.onSelectRatio(ratio);
          }
        });
      });
      window.addEventListener("keydown", (e) => {
        const key = e.key.toLowerCase();
        if (key === "m") {
          this.callbacks.onToggleMute();
          return;
        }
        if (!this.titleOverlay.classList.contains("hidden")) {
          if ((key === "enter" || key === " ") && !this.btnStart.disabled) {
            e.preventDefault();
            this.callbacks.onStart();
          }
          return;
        }
        if (!this.gameoverOverlay.classList.contains("hidden")) {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.callbacks.onRestart();
          }
          return;
        }
        if (key === "o") this.callbacks.onSelectLabelChip("O");
        else if (key === "a") this.callbacks.onSelectLabelChip("A");
        else if (key === "h") this.callbacks.onSelectLabelChip("H");
        else if (key === "s" || key === "1") this.triggerRatioIndex(0);
        else if (key === "c" || key === "2") this.triggerRatioIndex(1);
        else if (key === "t" || key === "3") this.triggerRatioIndex(2);
        else if ((key === " " || key === "enter") && !this.btnFire.disabled) {
          e.preventDefault();
          this.callbacks.onFireFlare();
        }
      });
    }
    triggerRatioIndex(idx) {
      const btn = this.ratioBtns[idx];
      if (btn && !btn.disabled && btn.dataset.ratio) {
        this.callbacks.onSelectRatio(btn.dataset.ratio);
      }
    }
    startDragGhost(label, x, y) {
      this.clearDragGhost();
      const el = document.createElement("div");
      el.textContent = label;
      el.style.position = "fixed";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.transform = "translate(-50%, -50%)";
      el.style.width = "40px";
      el.style.height = "40px";
      el.style.borderRadius = "50%";
      el.style.background = "rgba(246, 200, 110, 0.92)";
      el.style.color = "#141008";
      el.style.fontFamily = "var(--font-mono)";
      el.style.fontWeight = "700";
      el.style.fontSize = "18px";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.pointerEvents = "none";
      el.style.zIndex = "50";
      el.style.boxShadow = "0 4px 16px rgba(246, 200, 110, 0.55)";
      document.body.appendChild(el);
      this.dragGhost = el;
    }
    clearDragGhost() {
      if (this.dragGhost) {
        this.dragGhost.remove();
        this.dragGhost = null;
      }
    }
    setReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Rescue";
    }
    setScreen(screen) {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", screen !== "gameover");
      this.hudBar.classList.toggle("hidden", screen !== "playing");
      this.consoleEl.classList.toggle("hidden", screen !== "playing");
    }
    updateHud(score, streak, rescues, timeRemaining) {
      this.hudScore.textContent = `${score}`;
      const mult = Math.min(3, 1 + streak * 0.5);
      this.hudStreak.textContent = streak > 0 ? `${streak} (${mult.toFixed(1)}x)` : "0";
      this.hudRescues.textContent = `${rescues}`;
      const secs = Math.max(0, Math.ceil(timeRemaining));
      this.hudTime.textContent = `${secs}s`;
      this.hudTime.classList.toggle("urgent", secs <= 15);
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    syncConsole(problem, step, lockedLabels, activeLabel, selectedRatio) {
      this.missionBadge.textContent = problem.badgeText;
      if (step === 1) {
        this.missionPrompt.innerHTML = `Step 1: Tap or drag <strong>${activeLabel}</strong> onto its side relative to the pulsing golden angle.`;
        this.equationPreview.classList.add("hidden");
      } else if (step === 2) {
        this.missionPrompt.innerHTML = `Step 2: <strong>${problem.summaryText}</strong> Choose the ratio &amp; fire!`;
        if (selectedRatio) {
          this.equationPreview.textContent = buildEquationPreview(problem, selectedRatio);
          this.equationPreview.classList.remove("hidden");
        } else {
          this.equationPreview.classList.add("hidden");
        }
      } else {
        this.missionPrompt.innerHTML = `Flare away! Tracking trajectory toward the <strong>${problem.shipName}</strong>...`;
      }
      ["O", "A", "H"].forEach((lbl) => {
        const btn = this.chipBtns[lbl];
        const isLocked = lockedLabels.has(lbl);
        btn.classList.toggle("locked", isLocked);
        btn.classList.toggle("active", !isLocked && step === 1 && activeLabel === lbl);
        btn.disabled = step !== 1 && !isLocked;
      });
      problem.ratioOptions.forEach((ratio, idx) => {
        const btn = this.ratioBtns[idx];
        btn.dataset.ratio = ratio;
        btn.textContent = ratio;
        btn.disabled = step !== 2;
        btn.classList.toggle("selected", selectedRatio === ratio);
      });
      this.btnFire.disabled = step !== 2 || !selectedRatio;
    }
    showHint(text, isSuccess = false) {
      if (!text) {
        this.consoleHint.classList.add("hidden");
        this.consoleHint.textContent = "";
        return;
      }
      this.consoleHint.textContent = text;
      this.consoleHint.classList.toggle("success", isSuccess);
      this.consoleHint.classList.remove("hidden");
    }
    showGameOver(score, rescues, bestStreak, records) {
      this.goScore.textContent = `${score}`;
      this.goRescues.textContent = `${rescues}`;
      this.goStreak.textContent = `${bestStreak}`;
      this.goBestRecord.textContent = `All-Time Best Score: ${records.bestScore} \xB7 Best Streak: ${records.bestStreak}`;
      this.setScreen("gameover");
    }
    getConsoleHeight() {
      if (this.consoleEl.classList.contains("hidden")) return 126;
      return Math.max(92, this.consoleEl.getBoundingClientRect().height + 16);
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = {
    bestScore: 0,
    bestStreak: 0,
    totalRescues: 0
  };
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const audio = new BeaconAudio();
    void audio.preload();
    let records = { ...DEFAULT_RECORDS };
    try {
      const loaded = await loadState("beacon_records", DEFAULT_RECORDS);
      records = {
        bestScore: Number.isFinite(loaded?.bestScore) ? Number(loaded.bestScore) : 0,
        bestStreak: Number.isFinite(loaded?.bestStreak) ? Number(loaded.bestStreak) : 0,
        totalRescues: Number.isFinite(loaded?.totalRescues) ? Number(loaded.totalRescues) : 0
      };
    } catch {
    }
    const scene = new BeaconScene();
    const overlay = new OverlayController({
      onStart: () => {
        audio.unlockAndStartBgm();
        audio.playClick();
        overlay.setScreen("playing");
        scene.startRun();
      },
      onRestart: () => {
        audio.unlockAndStartBgm();
        audio.playClick();
        overlay.setScreen("playing");
        scene.startRun();
      },
      onSelectLabelChip: (label) => {
        audio.unlockAndStartBgm();
        scene.setActiveLabelChip(label);
      },
      onSelectRatio: (ratio) => {
        audio.unlockAndStartBgm();
        scene.selectRatio(ratio);
      },
      onFireFlare: () => {
        audio.unlockAndStartBgm();
        scene.fireFlare();
      },
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        const muted = audio.toggleMute();
        overlay.updateMuteButton(muted);
      },
      onDropLabelAtClientPos: (label, x, y) => {
        audio.unlockAndStartBgm();
        scene.handleDropLabelAtClientPos(label, x, y);
      }
    });
    overlay.updateMuteButton(audio.isMuted());
    scene.configure(audio, {
      onReady: () => {
        overlay.setReady();
      },
      onHudUpdate: (score, streak, rescues, timeRemaining) => {
        overlay.updateHud(score, streak, rescues, timeRemaining);
      },
      onConsoleSync: (problem, step, lockedLabels, activeLabel, selectedRatio) => {
        overlay.syncConsole(problem, step, lockedLabels, activeLabel, selectedRatio);
      },
      onHint: (text, isSuccess = false) => {
        overlay.showHint(text, isSuccess);
      },
      onGameOver: (score, rescues, bestStreak) => {
        records = {
          bestScore: Math.max(records.bestScore, score),
          bestStreak: Math.max(records.bestStreak, bestStreak),
          totalRescues: records.totalRescues + rescues
        };
        void saveState("beacon_records", records).catch(() => {
        });
        overlay.showGameOver(score, rescues, bestStreak, records);
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1325",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        overlay.setScreen("playing");
        scene.startRun();
      },
      restartGame() {
        overlay.setScreen("playing");
        scene.startRun();
      },
      labelSide(side, label) {
        return scene.attemptLabelSide(side, label);
      },
      selectRatio(ratio) {
        scene.selectRatio(ratio);
      },
      fireFlare() {
        scene.fireFlare();
      },
      getProblem() {
        return scene.getProblem();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVlqd2RiOS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9CZWFjb25TY2VuZS50cyIsICIuLi9zcmMvdHJpZ1Byb2JsZW1zLnRzIiwgIi4uL3NyYy91aS9PdmVybGF5Q29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQmVhY29uQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJlYWNvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQmVhY29uU2NlbmUnO1xuaW1wb3J0IHsgT3ZlcmxheUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpL092ZXJsYXlDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHsgUGVyc2lzdGVudFJlY29yZHMsIFNpZGVLZXksIFNpZGVMYWJlbCwgVHJpZ1JhdGlvIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEUzogUGVyc2lzdGVudFJlY29yZHMgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgdG90YWxSZXNjdWVzOiAwLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gUGhhc2VyIGNhbnZhcyB0ZXh0IHVzZXMgU3BhY2VNb25vXG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQmVhY29uQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgbGV0IHJlY29yZHM6IFBlcnNpc3RlbnRSZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxQZXJzaXN0ZW50UmVjb3Jkcz4+KCdiZWFjb25fcmVjb3JkcycsIERFRkFVTFRfUkVDT1JEUyk7XG4gICAgcmVjb3JkcyA9IHtcbiAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8uYmVzdFNjb3JlKSA/IE51bWJlcihsb2FkZWQuYmVzdFNjb3JlKSA6IDAsXG4gICAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5iZXN0U3RyZWFrKSA/IE51bWJlcihsb2FkZWQuYmVzdFN0cmVhaykgOiAwLFxuICAgICAgdG90YWxSZXNjdWVzOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy50b3RhbFJlc2N1ZXMpID8gTnVtYmVyKGxvYWRlZC50b3RhbFJlc2N1ZXMpIDogMCxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICAvLyBmYWxsYmFjayB0byBkZWZhdWx0c1xuICB9XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgQmVhY29uU2NlbmUoKTtcblxuICBjb25zdCBvdmVybGF5ID0gbmV3IE92ZXJsYXlDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBvdmVybGF5LnNldFNjcmVlbigncGxheWluZycpO1xuICAgICAgc2NlbmUuc3RhcnRSdW4oKTtcbiAgICB9LFxuICAgIG9uUmVzdGFydDogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgb3ZlcmxheS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgIHNjZW5lLnN0YXJ0UnVuKCk7XG4gICAgfSxcbiAgICBvblNlbGVjdExhYmVsQ2hpcDogKGxhYmVsOiBTaWRlTGFiZWwpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzY2VuZS5zZXRBY3RpdmVMYWJlbENoaXAobGFiZWwpO1xuICAgIH0sXG4gICAgb25TZWxlY3RSYXRpbzogKHJhdGlvOiBUcmlnUmF0aW8pID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzY2VuZS5zZWxlY3RSYXRpbyhyYXRpbyk7XG4gICAgfSxcbiAgICBvbkZpcmVGbGFyZTogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNjZW5lLmZpcmVGbGFyZSgpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBvdmVybGF5LnVwZGF0ZU11dGVCdXR0b24obXV0ZWQpO1xuICAgIH0sXG4gICAgb25Ecm9wTGFiZWxBdENsaWVudFBvczogKGxhYmVsOiBTaWRlTGFiZWwsIHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2NlbmUuaGFuZGxlRHJvcExhYmVsQXRDbGllbnRQb3MobGFiZWwsIHgsIHkpO1xuICAgIH0sXG4gIH0pO1xuXG4gIG92ZXJsYXkudXBkYXRlTXV0ZUJ1dHRvbihhdWRpby5pc011dGVkKCkpO1xuXG4gIHNjZW5lLmNvbmZpZ3VyZShhdWRpbywge1xuICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgIG92ZXJsYXkuc2V0UmVhZHkoKTtcbiAgICB9LFxuICAgIG9uSHVkVXBkYXRlOiAoc2NvcmUsIHN0cmVhaywgcmVzY3VlcywgdGltZVJlbWFpbmluZykgPT4ge1xuICAgICAgb3ZlcmxheS51cGRhdGVIdWQoc2NvcmUsIHN0cmVhaywgcmVzY3VlcywgdGltZVJlbWFpbmluZyk7XG4gICAgfSxcbiAgICBvbkNvbnNvbGVTeW5jOiAocHJvYmxlbSwgc3RlcCwgbG9ja2VkTGFiZWxzLCBhY3RpdmVMYWJlbCwgc2VsZWN0ZWRSYXRpbykgPT4ge1xuICAgICAgb3ZlcmxheS5zeW5jQ29uc29sZShwcm9ibGVtLCBzdGVwLCBsb2NrZWRMYWJlbHMsIGFjdGl2ZUxhYmVsLCBzZWxlY3RlZFJhdGlvKTtcbiAgICB9LFxuICAgIG9uSGludDogKHRleHQsIGlzU3VjY2VzcyA9IGZhbHNlKSA9PiB7XG4gICAgICBvdmVybGF5LnNob3dIaW50KHRleHQsIGlzU3VjY2Vzcyk7XG4gICAgfSxcbiAgICBvbkdhbWVPdmVyOiAoc2NvcmUsIHJlc2N1ZXMsIGJlc3RTdHJlYWspID0+IHtcbiAgICAgIHJlY29yZHMgPSB7XG4gICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgocmVjb3Jkcy5iZXN0U2NvcmUsIHNjb3JlKSxcbiAgICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgocmVjb3Jkcy5iZXN0U3RyZWFrLCBiZXN0U3RyZWFrKSxcbiAgICAgICAgdG90YWxSZXNjdWVzOiByZWNvcmRzLnRvdGFsUmVzY3VlcyArIHJlc2N1ZXMsXG4gICAgICB9O1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2JlYWNvbl9yZWNvcmRzJywgcmVjb3JkcykuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgb3ZlcmxheS5zaG93R2FtZU92ZXIoc2NvcmUsIHJlc2N1ZXMsIGJlc3RTdHJlYWssIHJlY29yZHMpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxMzI1JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIG92ZXJsYXkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgICBzY2VuZS5zdGFydFJ1bigpO1xuICAgIH0sXG4gICAgcmVzdGFydEdhbWUoKSB7XG4gICAgICBvdmVybGF5LnNldFNjcmVlbigncGxheWluZycpO1xuICAgICAgc2NlbmUuc3RhcnRSdW4oKTtcbiAgICB9LFxuICAgIGxhYmVsU2lkZShzaWRlOiBTaWRlS2V5LCBsYWJlbDogU2lkZUxhYmVsKSB7XG4gICAgICByZXR1cm4gc2NlbmUuYXR0ZW1wdExhYmVsU2lkZShzaWRlLCBsYWJlbCk7XG4gICAgfSxcbiAgICBzZWxlY3RSYXRpbyhyYXRpbzogVHJpZ1JhdGlvKSB7XG4gICAgICBzY2VuZS5zZWxlY3RSYXRpbyhyYXRpbyk7XG4gICAgfSxcbiAgICBmaXJlRmxhcmUoKSB7XG4gICAgICBzY2VuZS5maXJlRmxhcmUoKTtcbiAgICB9LFxuICAgIGdldFByb2JsZW0oKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0UHJvYmxlbSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEJlYWNvbkF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NvaF9jYWhfdG9hX2JlYWNvbl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbWFyaXRpbWVfZHVza19iZ20ubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3NuYXAud2F2JyxcbiAgICAgIHdyb25nOiAnYXNzZXRzL2F1ZGlvL3dyb25nLndhdicsXG4gICAgICBmbGFyZV9sYXVuY2g6ICdhc3NldHMvYXVkaW8vZmxhcmVfbGF1bmNoLndhdicsXG4gICAgICByZXNjdWVfY2hpbWU6ICdhc3NldHMvYXVkaW8vcmVzY3VlX2NoaW1lLndhdicsXG4gICAgICBzcGxhc2g6ICdhc3NldHMvYXVkaW8vc3BsYXNoLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheVNuYXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc25hcCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5V3JvbmcoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnd3JvbmcnLCB7IHZvbHVtZTogMC43IH0pO1xuICB9XG5cbiAgcGxheUZsYXJlTGF1bmNoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2ZsYXJlX2xhdW5jaCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwbGF5UmVzY3VlQ2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncmVzY3VlX2NoaW1lJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwbGF5U3BsYXNoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NwbGFzaCcsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBTaWRlS2V5LFxuICBTaWRlTGFiZWwsXG4gIFRyaWdQcm9ibGVtLFxuICBUcmlnUmF0aW8sXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGV2YWx1YXRlV3JvbmdSYXRpbywgZ2VuZXJhdGVUcmlnUHJvYmxlbSB9IGZyb20gJy4uL3RyaWdQcm9ibGVtcyc7XG5pbXBvcnQgdHlwZSB7IEJlYWNvbkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgU3RhciB7XG4gIHhGcmFjOiBudW1iZXI7XG4gIHlGcmFjOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxhcmVQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTaWRlQmFkZ2VVSSB7XG4gIHNpZGVLZXk6IFNpZGVLZXk7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdmFsdWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc2xvdEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHNsb3RUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIGxvY2tlZExhYmVsOiBTaWRlTGFiZWwgfCBudWxsO1xuICBzaGFrZVRpbWVyOiBudW1iZXI7XG4gIGZsYXNoRXJyb3JUaW1lcjogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25IdWRVcGRhdGU6IChzY29yZTogbnVtYmVyLCBzdHJlYWs6IG51bWJlciwgcmVzY3VlczogbnVtYmVyLCB0aW1lUmVtYWluaW5nOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQ29uc29sZVN5bmM6IChcbiAgICBwcm9ibGVtOiBUcmlnUHJvYmxlbSxcbiAgICBzdGVwOiAxIHwgMiB8IDMsXG4gICAgbG9ja2VkTGFiZWxzOiBTZXQ8U2lkZUxhYmVsPixcbiAgICBhY3RpdmVMYWJlbDogU2lkZUxhYmVsLFxuICAgIHNlbGVjdGVkUmF0aW86IFRyaWdSYXRpbyB8IG51bGwsXG4gICkgPT4gdm9pZDtcbiAgb25IaW50OiAodGV4dDogc3RyaW5nIHwgbnVsbCwgaXNTdWNjZXNzPzogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25HYW1lT3ZlcjogKHNjb3JlOiBudW1iZXIsIHJlc2N1ZXM6IG51bWJlciwgYmVzdFN0cmVhazogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQmVhY29uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQmVhY29uQXVkaW87XG4gIHByaXZhdGUgY2IhOiBTY2VuZUNhbGxiYWNrcztcblxuICAvLyBTY3JlZW4gJiBydW4gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHJlc2N1ZXMgPSAwO1xuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSA5MDtcbiAgcHJpdmF0ZSBwcm9ibGVtRXJyb3JzID0gMDtcblxuICAvLyBDdXJyZW50IHByb2JsZW0gc3RhdGVcbiAgcHJpdmF0ZSBjdXJyZW50UHJvYmxlbTogVHJpZ1Byb2JsZW0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGVwOiAxIHwgMiB8IDMgPSAxO1xuICBwcml2YXRlIGxvY2tlZExhYmVscyA9IG5ldyBTZXQ8U2lkZUxhYmVsPigpO1xuICBwcml2YXRlIGFjdGl2ZUxhYmVsOiBTaWRlTGFiZWwgPSAnTyc7XG4gIHByaXZhdGUgc2VsZWN0ZWRSYXRpbzogVHJpZ1JhdGlvIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhcnNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvY2VhbkJhY2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGlnaHRob3VzZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzaGlwU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNoaXBHbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9jZWFuRnJvbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJpYW5nbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYW5nbGVMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmbGFyZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwb3B1cFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHNpZGVCYWRnZXM6IFJlY29yZDxTaWRlS2V5LCBTaWRlQmFkZ2VVST4gPSB7fSBhcyBSZWNvcmQ8U2lkZUtleSwgU2lkZUJhZGdlVUk+O1xuICBwcml2YXRlIHN0YXJzOiBTdGFyW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsYXJlUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIExheW91dCBjb29yZGluYXRlc1xuICBwcml2YXRlIHdhdGVyWSA9IDUwMDtcbiAgcHJpdmF0ZSBiYWxjb255WCA9IDE2MDtcbiAgcHJpdmF0ZSBiYWxjb255WSA9IDE4MDtcbiAgcHJpdmF0ZSBzaGlwWCA9IDgyMDtcbiAgcHJpdmF0ZSBzaGlwRGVja1kgPSA0NzA7XG4gIHByaXZhdGUgYmVhbUFuZ2xlUmFkID0gMC4yNTtcblxuICAvLyBBbmltYXRpb24gdGltZXJzXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc2hpcFJlc2N1ZWRHbG93ID0gMDtcbiAgcHJpdmF0ZSBuZXh0UHJvYmxlbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwb3B1cFRpbWVyID0gMDtcblxuICAvLyBBY3RpdmUgZmxhcmUgZmxpZ2h0IHN0YXRlXG4gIHByaXZhdGUgZmxhcmVBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmbGFyZVQgPSAwO1xuICBwcml2YXRlIGZsYXJlRHVyYXRpb24gPSAwLjk1O1xuICBwcml2YXRlIGZsYXJlU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBmbGFyZVN0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZmxhcmVFbmRYID0gMDtcbiAgcHJpdmF0ZSBmbGFyZUVuZFkgPSAwO1xuICBwcml2YXRlIGZsYXJlUGVha09mZnNldCA9IDExMDtcbiAgcHJpdmF0ZSBmbGFyZUlzSGl0ID0gZmFsc2U7XG4gIHByaXZhdGUgZmxhcmVNaXNzSGludCA9ICcnO1xuXG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCZWFjb25TY2VuZScgfSk7XG4gIH1cblxuICBjb25maWd1cmUoYXVkaW86IEJlYWNvbkF1ZGlvLCBjYWxsYmFja3M6IFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZHVza19za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL2R1c2tfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGlnaHRob3VzZV9jbGlmZicsICdhc3NldHMvc3ByaXRlcy9saWdodGhvdXNlX2NsaWZmLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2hpcF90cmF3bGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3NoaXBfdHJhd2xlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NoaXBfc2FpbGJvYXQnLCAnYXNzZXRzL3Nwcml0ZXMvc2hpcF9zYWlsYm9hdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NoaXBfdHVnYm9hdCcsICdhc3NldHMvc3ByaXRlcy9zaGlwX3R1Z2JvYXQucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBjbGVhbmx5XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmZsYXJlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5uZXh0UHJvYmxlbVRpbWVyID0gMDtcblxuICAgIC8vIEdlbmVyYXRlIHN1YnRsZSBzdGFyc1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ4OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHhGcmFjOiAoKGkgKiA3My4xMykgJSA5NykgLyAxMDAgKyAwLjAxNSxcbiAgICAgICAgeUZyYWM6ICgoaSAqIDI5LjcxKSAlIDQyKSAvIDEwMCArIDAuMDMsXG4gICAgICAgIHJhZGl1czogaSAlIDUgPT09IDAgPyAxLjggOiAxLjEsXG4gICAgICAgIHBoYXNlOiBpICogMS4zLFxuICAgICAgICBzcGVlZDogMS4yICsgKGkgJSA0KSAqIDAuNDUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHNreVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkdXNrX3NreScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5zdGFyc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBTd2VlcGluZyBnb2xkZW4gbGlnaHQgYmVhbSAoYmVoaW5kIGxpZ2h0aG91c2UgbGFudGVybiByaW0sIG92ZXIgc2t5KVxuICAgIHRoaXMuYmVhbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMikuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICAvLyBCYWNrIG9jZWFuIHN3ZWxsIGxheWVyXG4gICAgdGhpcy5vY2VhbkJhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gTGlnaHRob3VzZSBvbiByb2NreSBoZWFkbGFuZCBjbGlmZlxuICAgIHRoaXMubGlnaHRob3VzZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsaWdodGhvdXNlX2NsaWZmJykuc2V0T3JpZ2luKDAuNSwgMC45OSkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBTaGlwIGdsb3cgKGRpc3RyZXNzIHB1bHNlIG9yIGdvbGRlbiByZXNjdWUgYXVyYSlcbiAgICB0aGlzLnNoaXBHbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KS5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIC8vIERpc3RyZXNzZWQgdmVzc2VsIHNwcml0ZVxuICAgIHRoaXMuc2hpcFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzaGlwX3RyYXdsZXInKS5zZXRPcmlnaW4oMC41LCAwLjk0KS5zZXREZXB0aCg3KTtcblxuICAgIC8vIEZvcmVncm91bmQgYW5pbWF0ZWQgb2NlYW4gd2F2ZXMgb3ZlcmxhcHBpbmcgaHVsbCB3YXRlcmxpbmVcbiAgICB0aGlzLm9jZWFuRnJvbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gQ2xlYW4gaGlnaC1jb250cmFzdCByaWdodCB0cmlhbmdsZSBvdmVybGF5XG4gICAgdGhpcy50cmlhbmdsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gUmVmZXJlbmNlIGFuZ2xlIGxhYmVsIChwdWxzaW5nIGdvbGRlbiBkZWdyZWUgcmVhZG91dClcbiAgICB0aGlzLmFuZ2xlTGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmU0YTMnLFxuICAgICAgICBzdHJva2U6ICcjMGIxMzI1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBzaWRlIGJhZGdlcyAodmVydGljYWwsIGhvcml6b250YWwsIGh5cG90ZW51c2UpXG4gICAgdGhpcy5jcmVhdGVTaWRlQmFkZ2VzKCk7XG5cbiAgICAvLyBGbGFyZSArIHBhcnRpY2xlcyBsYXllclxuICAgIHRoaXMuZmxhcmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIC8vIEZsb2F0aW5nIHNjb3JlL3RpbWUgYm9udXMgcG9wdXBcbiAgICB0aGlzLnBvcHVwVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlNGEzJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBiMTMyNScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNiPy5vblJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNpZGVCYWRnZXMoKTogdm9pZCB7XG4gICAgY29uc3Qga2V5czogU2lkZUtleVtdID0gWyd2ZXJ0aWNhbCcsICdob3Jpem9udGFsJywgJ2h5cG90ZW51c2UnXTtcbiAgICBrZXlzLmZvckVhY2goKHNpZGVLZXkpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMykuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBzbG90QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICBjb25zdCB2YWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtMTYsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y1ZjJlOCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBzbG90VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDMyLCAwLCAnPycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlNGEzJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCAxMTgsIDQ0KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zdGVwID09PSAxKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0TGFiZWxTaWRlKHNpZGVLZXksIHRoaXMuYWN0aXZlTGFiZWwpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbYmcsIHNsb3RCZywgdmFsdWVUZXh0LCBzbG90VGV4dCwgaGl0Wm9uZV0pO1xuXG4gICAgICB0aGlzLnNpZGVCYWRnZXNbc2lkZUtleV0gPSB7XG4gICAgICAgIHNpZGVLZXksXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIHZhbHVlVGV4dCxcbiAgICAgICAgc2xvdEJnLFxuICAgICAgICBzbG90VGV4dCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgYmFzZVg6IDAsXG4gICAgICAgIGJhc2VZOiAwLFxuICAgICAgICBsb2NrZWRMYWJlbDogbnVsbCxcbiAgICAgICAgc2hha2VUaW1lcjogMCxcbiAgICAgICAgZmxhc2hFcnJvclRpbWVyOiAwLFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnJlc2N1ZXMgPSAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IDkwO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5mbGFyZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMubmV4dFByb2JsZW1UaW1lciA9IDA7XG4gICAgdGhpcy5wb3B1cFRpbWVyID0gMDtcbiAgICB0aGlzLnBvcHVwVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMubG9hZE5leHRQcm9ibGVtKCk7XG4gICAgdGhpcy5jYj8ub25IdWRVcGRhdGUodGhpcy5zY29yZSwgdGhpcy5zdHJlYWssIHRoaXMucmVzY3VlcywgdGhpcy50aW1lUmVtYWluaW5nKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE5leHRQcm9ibGVtKCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFByb2JsZW0gPSBnZW5lcmF0ZVRyaWdQcm9ibGVtKHRoaXMucmVzY3Vlcyk7XG4gICAgdGhpcy5zdGVwID0gMTtcbiAgICB0aGlzLmxvY2tlZExhYmVscy5jbGVhcigpO1xuICAgIHRoaXMuYWN0aXZlTGFiZWwgPSAnTyc7XG4gICAgdGhpcy5zZWxlY3RlZFJhdGlvID0gbnVsbDtcbiAgICB0aGlzLnByb2JsZW1FcnJvcnMgPSAwO1xuICAgIHRoaXMuc2hpcFJlc2N1ZWRHbG93ID0gMDtcbiAgICB0aGlzLmZsYXJlQWN0aXZlID0gZmFsc2U7XG5cbiAgICB0aGlzLnNoaXBTcHJpdGUuc2V0VGV4dHVyZSh0aGlzLmN1cnJlbnRQcm9ibGVtLnNoaXBUZXh0dXJlKTtcbiAgICB0aGlzLnNoaXBTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIChbJ3ZlcnRpY2FsJywgJ2hvcml6b250YWwnLCAnaHlwb3RlbnVzZSddIGFzIFNpZGVLZXlbXSkuZm9yRWFjaCgoaykgPT4ge1xuICAgICAgY29uc3QgYiA9IHRoaXMuc2lkZUJhZGdlc1trXTtcbiAgICAgIGIubG9ja2VkTGFiZWwgPSBudWxsO1xuICAgICAgYi5zaGFrZVRpbWVyID0gMDtcbiAgICAgIGIuZmxhc2hFcnJvclRpbWVyID0gMDtcbiAgICAgIGIuY29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFuZ2xlTGFiZWxUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZWRyYXdTaWRlQmFkZ2VzKCk7XG5cbiAgICB0aGlzLmNiPy5vbkhpbnQobnVsbCk7XG4gICAgdGhpcy5jYj8ub25Db25zb2xlU3luYyhcbiAgICAgIHRoaXMuY3VycmVudFByb2JsZW0sXG4gICAgICB0aGlzLnN0ZXAsXG4gICAgICB0aGlzLmxvY2tlZExhYmVscyxcbiAgICAgIHRoaXMuYWN0aXZlTGFiZWwsXG4gICAgICB0aGlzLnNlbGVjdGVkUmF0aW8sXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBY3RpdmVMYWJlbENoaXAobGFiZWw6IFNpZGVMYWJlbCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RlcCAhPT0gMSB8fCAhdGhpcy5jdXJyZW50UHJvYmxlbSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmxvY2tlZExhYmVscy5oYXMobGFiZWwpKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVMYWJlbCA9IGxhYmVsO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlDbGljaygpO1xuICAgIHRoaXMuY2I/Lm9uQ29uc29sZVN5bmMoXG4gICAgICB0aGlzLmN1cnJlbnRQcm9ibGVtLFxuICAgICAgdGhpcy5zdGVwLFxuICAgICAgdGhpcy5sb2NrZWRMYWJlbHMsXG4gICAgICB0aGlzLmFjdGl2ZUxhYmVsLFxuICAgICAgdGhpcy5zZWxlY3RlZFJhdGlvLFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlRHJvcExhYmVsQXRDbGllbnRQb3MobGFiZWw6IFNpZGVMYWJlbCwgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0ZXAgIT09IDEgfHwgIXRoaXMuY3VycmVudFByb2JsZW0pIHJldHVybjtcbiAgICBjb25zdCBjYW52YXMgPSB0aGlzLmdhbWUuY2FudmFzO1xuICAgIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3Qgd3ggPSAoKGNsaWVudFggLSByZWN0LmxlZnQpIC8gcmVjdC53aWR0aCkgKiB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHd5ID0gKChjbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBsZXQgYmVzdFNpZGU6IFNpZGVLZXkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSA3ODtcbiAgICAoWyd2ZXJ0aWNhbCcsICdob3Jpem9udGFsJywgJ2h5cG90ZW51c2UnXSBhcyBTaWRlS2V5W10pLmZvckVhY2goKGspID0+IHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnNpZGVCYWRnZXNba107XG4gICAgICBpZiAoYi5sb2NrZWRMYWJlbCkgcmV0dXJuO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCBiLmJhc2VYLCBiLmJhc2VZKTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0U2lkZSA9IGs7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAoYmVzdFNpZGUpIHtcbiAgICAgIHRoaXMuYXR0ZW1wdExhYmVsU2lkZShiZXN0U2lkZSwgbGFiZWwpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhdHRlbXB0TGFiZWxTaWRlKHNpZGVLZXk6IFNpZGVLZXksIGxhYmVsOiBTaWRlTGFiZWwpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0ZXAgIT09IDEgfHwgIXRoaXMuY3VycmVudFByb2JsZW0pIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBiYWRnZSA9IHRoaXMuc2lkZUJhZGdlc1tzaWRlS2V5XTtcbiAgICBpZiAoYmFkZ2UubG9ja2VkTGFiZWwpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHNpZGVJbmZvID0gdGhpcy5jdXJyZW50UHJvYmxlbS5zaWRlc1tzaWRlS2V5XTtcbiAgICBpZiAoc2lkZUluZm8uY29ycmVjdExhYmVsID09PSBsYWJlbCkge1xuICAgICAgYmFkZ2UubG9ja2VkTGFiZWwgPSBsYWJlbDtcbiAgICAgIHRoaXMubG9ja2VkTGFiZWxzLmFkZChsYWJlbCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U25hcCgpO1xuXG4gICAgICAvLyBTdWJ0bGUgcG9wIGFuaW1hdGlvblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYmFkZ2UuY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEuMTQsXG4gICAgICAgIHNjYWxlWTogMS4xNCxcbiAgICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBBZHZhbmNlIGFjdGl2ZUxhYmVsIHRvIG5leHQgdW5sb2NrZWQgY2hpcFxuICAgICAgY29uc3QgcmVtYWluaW5nID0gKFsnTycsICdBJywgJ0gnXSBhcyBTaWRlTGFiZWxbXSkuZmluZCgobCkgPT4gIXRoaXMubG9ja2VkTGFiZWxzLmhhcyhsKSk7XG4gICAgICBpZiAocmVtYWluaW5nKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlTGFiZWwgPSByZW1haW5pbmc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0ZXAgPSAyO1xuICAgICAgICB0aGlzLmNiPy5vbkhpbnQobnVsbCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucmVkcmF3U2lkZUJhZGdlcygpO1xuICAgICAgdGhpcy5jYj8ub25Db25zb2xlU3luYyhcbiAgICAgICAgdGhpcy5jdXJyZW50UHJvYmxlbSxcbiAgICAgICAgdGhpcy5zdGVwLFxuICAgICAgICB0aGlzLmxvY2tlZExhYmVscyxcbiAgICAgICAgdGhpcy5hY3RpdmVMYWJlbCxcbiAgICAgICAgdGhpcy5zZWxlY3RlZFJhdGlvLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXcm9uZyBsYWJlbCBmZWVkYmFja1xuICAgICAgdGhpcy5wcm9ibGVtRXJyb3JzKys7XG4gICAgICBiYWRnZS5zaGFrZVRpbWVyID0gMC4zNDtcbiAgICAgIGJhZGdlLmZsYXNoRXJyb3JUaW1lciA9IDAuNDU7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5V3JvbmcoKTtcblxuICAgICAgY29uc3QgdGlwID1cbiAgICAgICAgbGFiZWwgPT09ICdIJ1xuICAgICAgICAgID8gJ0h5cG90ZW51c2UgKEgpIGlzIGFsd2F5cyB0aGUgbG9uZ2VzdCBzbGFudGVkIHNpZGUgYWNyb3NzIGZyb20gdGhlIDkwXHUwMEIwIHJpZ2h0IGFuZ2xlLidcbiAgICAgICAgICA6IGxhYmVsID09PSAnTydcbiAgICAgICAgICAgID8gJ09wcG9zaXRlIChPKSBpcyB0aGUgc2lkZSBkaXJlY3RseSBhY3Jvc3MgZnJvbSB0aGUgcHVsc2luZyBnb2xkZW4gYW5nbGUuJ1xuICAgICAgICAgICAgOiAnQWRqYWNlbnQgKEEpIHRvdWNoZXMgdGhlIHB1bHNpbmcgZ29sZGVuIGFuZ2xlIGFuZCB0aGUgOTBcdTAwQjAgcmlnaHQgYW5nbGUuJztcbiAgICAgIHRoaXMuY2I/Lm9uSGludCh0aXAsIGZhbHNlKTtcbiAgICAgIHRoaXMucmVkcmF3U2lkZUJhZGdlcygpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RSYXRpbyhyYXRpbzogVHJpZ1JhdGlvKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGVwICE9PSAyIHx8ICF0aGlzLmN1cnJlbnRQcm9ibGVtKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFJhdGlvID0gcmF0aW87XG4gICAgdGhpcy5hdWRpbz8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5jYj8ub25Db25zb2xlU3luYyhcbiAgICAgIHRoaXMuY3VycmVudFByb2JsZW0sXG4gICAgICB0aGlzLnN0ZXAsXG4gICAgICB0aGlzLmxvY2tlZExhYmVscyxcbiAgICAgIHRoaXMuYWN0aXZlTGFiZWwsXG4gICAgICB0aGlzLnNlbGVjdGVkUmF0aW8sXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBmaXJlRmxhcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGVwICE9PSAyIHx8ICF0aGlzLmN1cnJlbnRQcm9ibGVtIHx8ICF0aGlzLnNlbGVjdGVkUmF0aW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwcm9ibGVtID0gdGhpcy5jdXJyZW50UHJvYmxlbTtcbiAgICBjb25zdCBpc0NvcnJlY3QgPSB0aGlzLnNlbGVjdGVkUmF0aW8gPT09IHByb2JsZW0uY29ycmVjdFJhdGlvO1xuXG4gICAgdGhpcy5zdGVwID0gMztcbiAgICB0aGlzLmZsYXJlQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLmZsYXJlVCA9IDA7XG4gICAgdGhpcy5mbGFyZVN0YXJ0WCA9IHRoaXMuYmFsY29ueVg7XG4gICAgdGhpcy5mbGFyZVN0YXJ0WSA9IHRoaXMuYmFsY29ueVk7XG4gICAgdGhpcy5mbGFyZUlzSGl0ID0gaXNDb3JyZWN0O1xuXG4gICAgaWYgKGlzQ29ycmVjdCkge1xuICAgICAgdGhpcy5mbGFyZUVuZFggPSB0aGlzLnNoaXBYO1xuICAgICAgdGhpcy5mbGFyZUVuZFkgPSB0aGlzLnNoaXBEZWNrWSAtIDEyO1xuICAgICAgdGhpcy5mbGFyZVBlYWtPZmZzZXQgPSBNYXRoLm1heCg3MCwgTWF0aC5taW4oMTMwLCAodGhpcy5zaGlwWCAtIHRoaXMuYmFsY29ueVgpICogMC4yMikpO1xuICAgICAgdGhpcy5mbGFyZUR1cmF0aW9uID0gMC44NTtcbiAgICAgIHRoaXMuZmxhcmVNaXNzSGludCA9ICcnO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBvdXRjb21lID0gZXZhbHVhdGVXcm9uZ1JhdGlvKHByb2JsZW0sIHRoaXMuc2VsZWN0ZWRSYXRpbyk7XG4gICAgICBjb25zdCBzcGFuID0gdGhpcy5zaGlwWCAtIHRoaXMuYmFsY29ueVg7XG4gICAgICBjb25zdCByYXdFbmQgPSB0aGlzLmJhbGNvbnlYICsgc3BhbiAqIG91dGNvbWUubGFuZGluZ0ZhY3RvcjtcbiAgICAgIHRoaXMuZmxhcmVFbmRYID0gUGhhc2VyLk1hdGguQ2xhbXAocmF3RW5kLCB0aGlzLmJhbGNvbnlYICsgOTUsIHRoaXMuc2NhbGUud2lkdGggLSAyOCk7XG4gICAgICB0aGlzLmZsYXJlRW5kWSA9IHRoaXMud2F0ZXJZICsgNDtcbiAgICAgIHRoaXMuZmxhcmVQZWFrT2Zmc2V0ID0gb3V0Y29tZS50eXBlID09PSAnc2hvcnQnID8gNTggOiAxNDg7XG4gICAgICB0aGlzLmZsYXJlRHVyYXRpb24gPSBvdXRjb21lLnR5cGUgPT09ICdzaG9ydCcgPyAwLjcyIDogMS4wNTtcbiAgICAgIHRoaXMuZmxhcmVNaXNzSGludCA9IG91dGNvbWUuaGludDtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5RmxhcmVMYXVuY2goKTtcbiAgICB0aGlzLmNiPy5vbkhpbnQobnVsbCk7XG4gICAgdGhpcy5jYj8ub25Db25zb2xlU3luYyhcbiAgICAgIHByb2JsZW0sXG4gICAgICB0aGlzLnN0ZXAsXG4gICAgICB0aGlzLmxvY2tlZExhYmVscyxcbiAgICAgIHRoaXMuYWN0aXZlTGFiZWwsXG4gICAgICB0aGlzLnNlbGVjdGVkUmF0aW8sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUZsYXJlSW1wYWN0KCk6IHZvaWQge1xuICAgIHRoaXMuZmxhcmVBY3RpdmUgPSBmYWxzZTtcbiAgICBpZiAoIXRoaXMuY3VycmVudFByb2JsZW0pIHJldHVybjtcblxuICAgIGlmICh0aGlzLmZsYXJlSXNIaXQpIHtcbiAgICAgIHRoaXMuc3RyZWFrKys7XG4gICAgICBpZiAodGhpcy5zdHJlYWsgPiB0aGlzLmJlc3RTdHJlYWspIHRoaXMuYmVzdFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgICAgdGhpcy5yZXNjdWVzKys7XG5cbiAgICAgIGNvbnN0IG11bHQgPSBNYXRoLm1pbigzLCAxICsgKHRoaXMuc3RyZWFrIC0gMSkgKiAwLjUpO1xuICAgICAgY29uc3QgY2xlYW5Cb251cyA9IHRoaXMucHJvYmxlbUVycm9ycyA9PT0gMCA/IDUwIDogMDtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IE1hdGgucm91bmQoMTUwICogbXVsdCArIGNsZWFuQm9udXMpO1xuICAgICAgY29uc3QgYm9udXNUaW1lID0gTWF0aC5yb3VuZCg3ICsgTWF0aC5taW4odGhpcy5zdHJlYWssIDUpICogMS41KTtcblxuICAgICAgdGhpcy5zY29yZSArPSBlYXJuZWQ7XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1pbigxMjAsIHRoaXMudGltZVJlbWFpbmluZyArIGJvbnVzVGltZSk7XG4gICAgICB0aGlzLnNoaXBSZXNjdWVkR2xvdyA9IDEuMDtcblxuICAgICAgdGhpcy5hdWRpbz8ucGxheVJlc2N1ZUNoaW1lKCk7XG4gICAgICB0aGlzLnNwYXduUmVzY3VlQnVyc3QodGhpcy5zaGlwWCwgdGhpcy5zaGlwRGVja1kgLSAxNik7XG5cbiAgICAgIGNvbnN0IGFuc1N0ciA9IGAke3RoaXMuY3VycmVudFByb2JsZW0uYW5zd2VyVmFsdWV9JHt0aGlzLmN1cnJlbnRQcm9ibGVtLmFuc3dlclVuaXR9YDtcbiAgICAgIHRoaXMuY2I/Lm9uSGludChcbiAgICAgICAgYFZlc3NlbCBpbGx1bWluYXRlZCEgQW5zd2VyID0gJHthbnNTdHJ9IFx1MDBCNyArJHtlYXJuZWR9IHB0cyBcdTAwQjcgKyR7Ym9udXNUaW1lfXNgLFxuICAgICAgICB0cnVlLFxuICAgICAgKTtcbiAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nUG9wdXAodGhpcy5zaGlwWCwgdGhpcy5zaGlwRGVja1kgLSA1OCwgYCske2Vhcm5lZH0gICske2JvbnVzVGltZX1zYCwgJyNmZmU0YTMnKTtcbiAgICAgIHRoaXMuY2I/Lm9uSHVkVXBkYXRlKHRoaXMuc2NvcmUsIHRoaXMuc3RyZWFrLCB0aGlzLnJlc2N1ZXMsIHRoaXMudGltZVJlbWFpbmluZyk7XG5cbiAgICAgIHRoaXMubmV4dFByb2JsZW1UaW1lciA9IDEuMzU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1pc3NlZCBmbGFyZSBcdTIwMTQgb2NlYW4gc3BsYXNoLCByZXNldCBzdHJlYWssIGxldCBwbGF5ZXIgcmV0cnkgU3RlcCAyXG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgxLCB0aGlzLnRpbWVSZW1haW5pbmcgLSA0KTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTcGxhc2goKTtcbiAgICAgIHRoaXMuc3Bhd25XYXRlclNwbGFzaCh0aGlzLmZsYXJlRW5kWCwgdGhpcy5mbGFyZUVuZFkpO1xuICAgICAgdGhpcy5zaG93RmxvYXRpbmdQb3B1cCh0aGlzLmZsYXJlRW5kWCwgdGhpcy5mbGFyZUVuZFkgLSAzNCwgJ01JU1MgIC00cycsICcjZmY3YTZiJyk7XG5cbiAgICAgIHRoaXMuc3RlcCA9IDI7XG4gICAgICB0aGlzLnNlbGVjdGVkUmF0aW8gPSBudWxsO1xuICAgICAgdGhpcy5jYj8ub25IaW50KHRoaXMuZmxhcmVNaXNzSGludCwgZmFsc2UpO1xuICAgICAgdGhpcy5jYj8ub25IdWRVcGRhdGUodGhpcy5zY29yZSwgdGhpcy5zdHJlYWssIHRoaXMucmVzY3VlcywgdGhpcy50aW1lUmVtYWluaW5nKTtcbiAgICAgIHRoaXMuY2I/Lm9uQ29uc29sZVN5bmMoXG4gICAgICAgIHRoaXMuY3VycmVudFByb2JsZW0sXG4gICAgICAgIHRoaXMuc3RlcCxcbiAgICAgICAgdGhpcy5sb2NrZWRMYWJlbHMsXG4gICAgICAgIHRoaXMuYWN0aXZlTGFiZWwsXG4gICAgICAgIHRoaXMuc2VsZWN0ZWRSYXRpbyxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmxvYXRpbmdQb3B1cCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBvcHVwVGV4dC5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICB0aGlzLnBvcHVwVGV4dC5zZXRUZXh0KG1zZyk7XG4gICAgdGhpcy5wb3B1cFRleHQuc2V0Q29sb3IoY29sb3IpO1xuICAgIHRoaXMucG9wdXBUZXh0LnNldEFscGhhKDEpO1xuICAgIHRoaXMucG9wdXBUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5wb3B1cFRpbWVyID0gMS4xNTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SZXNjdWVCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGZmZTRhMywgMHhmNmM4NmUsIDB4ZmZhZTQyLCAweDVlZWFkNF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMzUsXG4gICAgICAgIGxpZmU6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBtYXhMaWZlOiAxLjE1LFxuICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjIsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bldhdGVyU3BsYXNoKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZTBmMmZlLCAweDdkZDNmYywgMHg5NGEzYjhdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjI7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gLU1hdGguUEkgKiAwLjE1IC0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAwLjc7XG4gICAgICBjb25zdCBzcGQgPSA3NSArIE1hdGgucmFuZG9tKCkgKiAxMzA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgICAgcmFkaXVzOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMy4wLFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlIHx8IHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDY0MDtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNDb21wYWN0ID8gNTAgOiA2NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaCAtIChpc0NvbXBhY3QgPyAxMzggOiAxNzgpO1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMTUwLCBib3R0b21TYWZlIC0gdG9wU2FmZSk7XG5cbiAgICAvLyBXYXRlcmxpbmUgc2l0cyBjbGVhbmx5IGFib3ZlIHRoZSBib3R0b20gdGFjdGljYWwgY29uc29sZSAoaW5jbHVkaW5nIGV4cGFuZGVkIGhpbnQgYmFyKVxuICAgIHRoaXMud2F0ZXJZID0gYm90dG9tU2FmZSAtIE1hdGgubWF4KDI0LCBwbGF5SCAqIDAuMDgpO1xuXG4gICAgLy8gTGlnaHRob3VzZSBwZXJjaGVkIG9uIGxlZnQgY29hc3RcbiAgICBjb25zdCBkZXNpcmVkTGhIID0gTWF0aC5taW4ocGxheUggKiAwLjkyLCBNYXRoLm1heCgyMTAsIGggKiAwLjU2KSk7XG4gICAgY29uc3QgbGhTY2FsZSA9IGRlc2lyZWRMaEggLyA1MTI7XG4gICAgY29uc3QgbGhYID0gTWF0aC5tYXgoNzYsIHcgKiAwLjEyNSk7XG4gICAgY29uc3QgbGhZID0gdGhpcy53YXRlclkgKyBkZXNpcmVkTGhIICogMC4wNTtcbiAgICB0aGlzLmxpZ2h0aG91c2VTcHJpdGUuc2V0UG9zaXRpb24obGhYLCBsaFkpLnNldFNjYWxlKGxoU2NhbGUpO1xuXG4gICAgLy8gRXhhY3QgbGFudGVybiByb29tIHBvc2l0aW9uIGZyb20gbWV0YWRhdGEgKGNlbnRlciB4PTAuNTAsIHk9MC4xNDUgZnJvbSB0b3Agb2YgNTEyeDUxMilcbiAgICB0aGlzLmJhbGNvbnlYID0gbGhYICsgNCAqIGxoU2NhbGU7XG4gICAgdGhpcy5iYWxjb255WSA9IGxoWSAtIDUxMiAqIGxoU2NhbGUgKiAoMC45OSAtIDAuMTQ1KTtcblxuICAgIC8vIFNoaXAgcG9zaXRpb24gJiB1bmlmb3JtIHNjYWxlXG4gICAgY29uc3QgcmlnaHRNYXJnaW4gPSBNYXRoLm1heCg3MCwgdyAqIDAuMDkpO1xuICAgIGNvbnN0IHNlYVNwYW4gPSBNYXRoLm1heCgxODAsIHcgLSByaWdodE1hcmdpbiAtICh0aGlzLmJhbGNvbnlYICsgNDApKTtcbiAgICBjb25zdCBkaXN0RmFjdG9yID0gdGhpcy5jdXJyZW50UHJvYmxlbSA/IHRoaXMuY3VycmVudFByb2JsZW0udmlzdWFsRGlzdGFuY2VGYWN0b3IgOiAwLjY2O1xuICAgIHRoaXMuc2hpcFggPSB0aGlzLmJhbGNvbnlYICsgNDAgKyBzZWFTcGFuICogZGlzdEZhY3RvcjtcblxuICAgIGNvbnN0IHRleEtleSA9IHRoaXMuY3VycmVudFByb2JsZW0gPyB0aGlzLmN1cnJlbnRQcm9ibGVtLnNoaXBUZXh0dXJlIDogJ3NoaXBfdHJhd2xlcic7XG4gICAgY29uc3QgYmFzZVNoaXBTY2FsZSA9IE1hdGgubWluKDAuNDIsIE1hdGgubWF4KDAuMjIsICh3IC8gMTI4MCkgKiAwLjM2KSk7XG4gICAgLy8gU2FpbGJvYXQgdGV4dHVyZSBpcyA1MTJ4NTEyICh0YWxsZXIgc2FpbCksIHRyYXdsZXIgJiB0dWdib2F0IGFyZSA1MTJ4MjU2XG4gICAgY29uc3Qgc2hpcFNjYWxlID0gdGV4S2V5ID09PSAnc2hpcF9zYWlsYm9hdCcgPyBiYXNlU2hpcFNjYWxlICogMC44NCA6IGJhc2VTaGlwU2NhbGU7XG4gICAgdGhpcy5zaGlwU3ByaXRlLnNldFNjYWxlKHNoaXBTY2FsZSk7XG4gICAgdGhpcy5zaGlwRGVja1kgPSB0aGlzLndhdGVyWSAtIDEyICogc2hpcFNjYWxlO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnNoaXBTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5zaGlwWCwgdGhpcy53YXRlclkgKyA0KTtcbiAgICAgIHRoaXMuc2hpcFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH1cblxuICAgIHRoaXMucG9zaXRpb25UcmlhbmdsZUFuZEJhZGdlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUcmlhbmdsZVZlcnRpY2VzKCk6IHtcbiAgICBCOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gICAgUzogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICAgIFI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgfSB7XG4gICAgY29uc3QgQiA9IHsgeDogdGhpcy5iYWxjb255WCwgeTogdGhpcy5iYWxjb255WSB9O1xuICAgIGNvbnN0IFMgPSB7IHg6IHRoaXMuc2hpcFgsIHk6IHRoaXMuc2hpcERlY2tZIH07XG4gICAgY29uc3Qga2luZCA9IHRoaXMuY3VycmVudFByb2JsZW0/LmtpbmQgPz8gJ2VsZXZhdGlvbic7XG4gICAgLy8gRGVwcmVzc2lvbiBoYXMgOTBcdTAwQjAgdmVydGV4IGFib3ZlIHRoZSBzaGlwIGF0IGJhbGNvbnkgaGVpZ2h0OyBlbGV2YXRpb24gJiB0b3dlciBoYXZlIDkwXHUwMEIwIGF0IGNsaWZmIGJhc2UgYmVsb3cgbGFudGVyblxuICAgIGNvbnN0IFIgPSBraW5kID09PSAnZGVwcmVzc2lvbicgPyB7IHg6IFMueCwgeTogQi55IH0gOiB7IHg6IEIueCwgeTogUy55IH07XG4gICAgcmV0dXJuIHsgQiwgUywgUiB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvblRyaWFuZ2xlQW5kQmFkZ2VzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50UHJvYmxlbSB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCB7IEIsIFMsIFIgfSA9IHRoaXMuZ2V0VHJpYW5nbGVWZXJ0aWNlcygpO1xuICAgIGNvbnN0IGtpbmQgPSB0aGlzLmN1cnJlbnRQcm9ibGVtLmtpbmQ7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gdGhpcy5zY2FsZS5oZWlnaHQgPCA0NjAgfHwgdGhpcy5zY2FsZS53aWR0aCA8IDY0MDtcbiAgICBjb25zdCBiYWRnZVNjYWxlID0gaXNDb21wYWN0ID8gMC44NCA6IDEuMDtcblxuICAgIC8vIFZlcnRpY2FsIHNpZGUgbWlkcG9pbnRcbiAgICBjb25zdCB2ZXJ0TWlkID1cbiAgICAgIGtpbmQgPT09ICdkZXByZXNzaW9uJ1xuICAgICAgICA/IHsgeDogUy54ICsgNjIgKiBiYWRnZVNjYWxlLCB5OiAoQi55ICsgUy55KSAqIDAuNSB9XG4gICAgICAgIDogeyB4OiBNYXRoLm1heCg2NiwgQi54IC0gNjIgKiBiYWRnZVNjYWxlKSwgeTogKEIueSArIFMueSkgKiAwLjUgfTtcblxuICAgIC8vIEhvcml6b250YWwgc2lkZSBtaWRwb2ludFxuICAgIGNvbnN0IGhvcml6TWlkID1cbiAgICAgIGtpbmQgPT09ICdkZXByZXNzaW9uJ1xuICAgICAgICA/IHsgeDogKEIueCArIFMueCkgKiAwLjUsIHk6IE1hdGgubWF4KDc2LCBCLnkgLSAyNiAqIGJhZGdlU2NhbGUpIH1cbiAgICAgICAgOiB7IHg6IChCLnggKyBTLngpICogMC41LCB5OiBTLnkgKyAyOCAqIGJhZGdlU2NhbGUgfTtcblxuICAgIC8vIEh5cG90ZW51c2UgbWlkcG9pbnQgKG9mZnNldCBzbGlnaHRseSBhd2F5IGZyb20gcmlnaHQtYW5nbGUgdmVydGV4IFIpXG4gICAgY29uc3QgaHlwTWlkWCA9IChCLnggKyBTLngpICogMC41O1xuICAgIGNvbnN0IGh5cE1pZFkgPSAoQi55ICsgUy55KSAqIDAuNTtcbiAgICBjb25zdCBkeCA9IFMueCAtIEIueDtcbiAgICBjb25zdCBkeSA9IFMueSAtIEIueTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAvLyBPdXR3YXJkIG5vcm1hbCBhd2F5IGZyb20gUlxuICAgIGxldCBueCA9IC1keSAvIGxlbjtcbiAgICBsZXQgbnkgPSBkeCAvIGxlbjtcbiAgICBjb25zdCB0b1J4ID0gUi54IC0gaHlwTWlkWDtcbiAgICBjb25zdCB0b1J5ID0gUi55IC0gaHlwTWlkWTtcbiAgICBpZiAobnggKiB0b1J4ICsgbnkgKiB0b1J5ID4gMCkge1xuICAgICAgbnggPSAtbng7XG4gICAgICBueSA9IC1ueTtcbiAgICB9XG4gICAgY29uc3QgaHlwTWlkID0ge1xuICAgICAgeDogaHlwTWlkWCArIG54ICogMzYgKiBiYWRnZVNjYWxlLFxuICAgICAgeTogaHlwTWlkWSArIG55ICogMzYgKiBiYWRnZVNjYWxlLFxuICAgIH07XG5cbiAgICBjb25zdCBwb3NpdGlvbnM6IFJlY29yZDxTaWRlS2V5LCB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0ge1xuICAgICAgdmVydGljYWw6IHZlcnRNaWQsXG4gICAgICBob3Jpem9udGFsOiBob3Jpek1pZCxcbiAgICAgIGh5cG90ZW51c2U6IGh5cE1pZCxcbiAgICB9O1xuXG4gICAgKFsndmVydGljYWwnLCAnaG9yaXpvbnRhbCcsICdoeXBvdGVudXNlJ10gYXMgU2lkZUtleVtdKS5mb3JFYWNoKChrKSA9PiB7XG4gICAgICBjb25zdCBiID0gdGhpcy5zaWRlQmFkZ2VzW2tdO1xuICAgICAgY29uc3QgcG9zID0gcG9zaXRpb25zW2tdO1xuICAgICAgYi5iYXNlWCA9IFBoYXNlci5NYXRoLkNsYW1wKHBvcy54LCA2NiwgdGhpcy5zY2FsZS53aWR0aCAtIDY2KTtcbiAgICAgIGIuYmFzZVkgPSBQaGFzZXIuTWF0aC5DbGFtcChwb3MueSwgNzAsIHRoaXMud2F0ZXJZICsgMjYpO1xuICAgICAgYi5jb250YWluZXIuc2V0UG9zaXRpb24oYi5iYXNlWCwgYi5iYXNlWSkuc2V0U2NhbGUoYmFkZ2VTY2FsZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1NpZGVCYWRnZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRQcm9ibGVtKSByZXR1cm47XG5cbiAgICAoWyd2ZXJ0aWNhbCcsICdob3Jpem9udGFsJywgJ2h5cG90ZW51c2UnXSBhcyBTaWRlS2V5W10pLmZvckVhY2goKGspID0+IHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnNpZGVCYWRnZXNba107XG4gICAgICBjb25zdCBpbmZvID0gdGhpcy5jdXJyZW50UHJvYmxlbSEuc2lkZXNba107XG4gICAgICBjb25zdCBpc0Vycm9yID0gYi5mbGFzaEVycm9yVGltZXIgPiAwO1xuICAgICAgY29uc3QgaXNMb2NrZWQgPSBiLmxvY2tlZExhYmVsICE9PSBudWxsO1xuXG4gICAgICBiLmJnLmNsZWFyKCk7XG4gICAgICBiLmJnLmZpbGxTdHlsZSgweDBiMTUyOCwgMC45KTtcbiAgICAgIGIuYmcuZmlsbFJvdW5kZWRSZWN0KC01OCwgLTE5LCAxMTYsIDM4LCAxMCk7XG4gICAgICBiLmJnLmxpbmVTdHlsZShcbiAgICAgICAgaXNFcnJvciA/IDIuNSA6IGlzTG9ja2VkID8gMiA6IDEuNSxcbiAgICAgICAgaXNFcnJvciA/IDB4ZmY3YTZiIDogaXNMb2NrZWQgPyAweDVlZWFkNCA6IGluZm8uaXNVbmtub3duVGFyZ2V0ID8gMHhmNmM4NmUgOiAweDdjOTJiMyxcbiAgICAgICAgMC45NSxcbiAgICAgICk7XG4gICAgICBiLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC01OCwgLTE5LCAxMTYsIDM4LCAxMCk7XG5cbiAgICAgIC8vIFZhbHVlIHRleHQgb24gbGVmdFxuICAgICAgYi52YWx1ZVRleHQuc2V0VGV4dChpbmZvLmRpc3BsYXlUZXh0IHx8ICdcdTIwMTQnKTtcbiAgICAgIGIudmFsdWVUZXh0LnNldENvbG9yKGluZm8uaXNVbmtub3duVGFyZ2V0ID8gJyNmZmU0YTMnIDogaW5mby5rbm93biA/ICcjZjVmMmU4JyA6ICcjN2M5MmIzJyk7XG5cbiAgICAgIC8vIExhYmVsIHNsb3QgcGlsbCBvbiByaWdodFxuICAgICAgYi5zbG90QmcuY2xlYXIoKTtcbiAgICAgIGIuc2xvdEJnLmZpbGxTdHlsZShpc0xvY2tlZCA/IDB4MTM0ZTRhIDogaXNFcnJvciA/IDB4NWMxZDFkIDogMHgxZTMxNTQsIDAuOTUpO1xuICAgICAgYi5zbG90QmcuZmlsbFJvdW5kZWRSZWN0KDE2LCAtMTMsIDM0LCAyNiwgNyk7XG4gICAgICBiLnNsb3RCZy5saW5lU3R5bGUoMS41LCBpc0xvY2tlZCA/IDB4NWVlYWQ0IDogaXNFcnJvciA/IDB4ZmY3YTZiIDogMHhmNmM4NmUsIDAuOSk7XG4gICAgICBiLnNsb3RCZy5zdHJva2VSb3VuZGVkUmVjdCgxNiwgLTEzLCAzNCwgMjYsIDcpO1xuXG4gICAgICBiLnNsb3RUZXh0LnNldFRleHQoYi5sb2NrZWRMYWJlbCA/PyAnPycpO1xuICAgICAgYi5zbG90VGV4dC5zZXRDb2xvcihpc0xvY2tlZCA/ICcjNWVlYWQ0JyA6IGlzRXJyb3IgPyAnI2ZmN2E2YicgOiAnI2ZmZTRhMycpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc2hpcCBib2JiaW5nXG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4xKSAqIDQuNTtcbiAgICBjb25zdCB0aWx0ID0gTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMS43KSAqIDAuMDMyO1xuICAgIHRoaXMuc2hpcFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnNoaXBYLCB0aGlzLndhdGVyWSAtIDIgKyBib2IpO1xuICAgIHRoaXMuc2hpcFNwcml0ZS5zZXRSb3RhdGlvbih0aWx0KTtcblxuICAgIC8vIFN3ZWVwaW5nIGxpZ2h0IGJlYW0gYW5nbGVcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgdGFyZ2V0QW5nID0gTWF0aC5hdGFuMih0aGlzLnNoaXBEZWNrWSAtIHRoaXMuYmFsY29ueVksIHRoaXMuc2hpcFggLSB0aGlzLmJhbGNvbnlYKTtcbiAgICAgIHRoaXMuYmVhbUFuZ2xlUmFkID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYmVhbUFuZ2xlUmFkLCB0YXJnZXRBbmcsIE1hdGgubWluKDEsIGR0ICogNikpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJlYW1BbmdsZVJhZCA9IDAuMjIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjY1KSAqIDAuMzQ7XG4gICAgfVxuXG4gICAgLy8gR2FtZXBsYXkgY291bnRkb3duIHRpbWVyXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5uZXh0UHJvYmxlbVRpbWVyIDw9IDAgJiYgIXRoaXMuZmxhcmVBY3RpdmUpIHtcbiAgICAgIHRoaXMudGltZVJlbWFpbmluZyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSAwO1xuICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmNiPy5vbkh1ZFVwZGF0ZSh0aGlzLnNjb3JlLCB0aGlzLnN0cmVhaywgdGhpcy5yZXNjdWVzLCB0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgIH1cblxuICAgIC8vIFRyYW5zaXRpb24gZGVsYXkgYWZ0ZXIgYSBzdWNjZXNzZnVsIHJlc2N1ZVxuICAgIGlmICh0aGlzLm5leHRQcm9ibGVtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLm5leHRQcm9ibGVtVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5uZXh0UHJvYmxlbVRpbWVyIDw9IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmxvYWROZXh0UHJvYmxlbSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBiYWRnZSBzaGFrZS9mbGFzaCB0aW1lcnNcbiAgICBsZXQgbmVlZEJhZGdlUmVkcmF3ID0gZmFsc2U7XG4gICAgKFsndmVydGljYWwnLCAnaG9yaXpvbnRhbCcsICdoeXBvdGVudXNlJ10gYXMgU2lkZUtleVtdKS5mb3JFYWNoKChrKSA9PiB7XG4gICAgICBjb25zdCBiID0gdGhpcy5zaWRlQmFkZ2VzW2tdO1xuICAgICAgaWYgKGIuc2hha2VUaW1lciA+IDApIHtcbiAgICAgICAgYi5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgYi5zaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgICBjb25zdCBvZmZzZXQgPSBNYXRoLnNpbihiLnNoYWtlVGltZXIgKiA1MikgKiA3ICogKGIuc2hha2VUaW1lciAvIDAuMzQpO1xuICAgICAgICBiLmNvbnRhaW5lci5zZXRYKGIuYmFzZVggKyBvZmZzZXQpO1xuICAgICAgICBpZiAoYi5zaGFrZVRpbWVyID09PSAwKSBiLmNvbnRhaW5lci5zZXRYKGIuYmFzZVgpO1xuICAgICAgfVxuICAgICAgaWYgKGIuZmxhc2hFcnJvclRpbWVyID4gMCkge1xuICAgICAgICBiLmZsYXNoRXJyb3JUaW1lciA9IE1hdGgubWF4KDAsIGIuZmxhc2hFcnJvclRpbWVyIC0gZHQpO1xuICAgICAgICBpZiAoYi5mbGFzaEVycm9yVGltZXIgPT09IDApIG5lZWRCYWRnZVJlZHJhdyA9IHRydWU7XG4gICAgICB9XG4gICAgfSk7XG4gICAgaWYgKG5lZWRCYWRnZVJlZHJhdykgdGhpcy5yZWRyYXdTaWRlQmFkZ2VzKCk7XG5cbiAgICAvLyBVcGRhdGUgYWN0aXZlIGZsYXJlIHRyYWplY3RvcnlcbiAgICBpZiAodGhpcy5mbGFyZUFjdGl2ZSkge1xuICAgICAgdGhpcy5mbGFyZVQgKz0gZHQgLyB0aGlzLmZsYXJlRHVyYXRpb247XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgdGhpcy5mbGFyZVQpO1xuICAgICAgY29uc3QgZnggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5mbGFyZVN0YXJ0WCwgdGhpcy5mbGFyZUVuZFgsIHQpO1xuICAgICAgY29uc3QgZnkgPVxuICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5mbGFyZVN0YXJ0WSwgdGhpcy5mbGFyZUVuZFksIHQpIC1cbiAgICAgICAgTWF0aC5zaW4oTWF0aC5QSSAqIHQpICogdGhpcy5mbGFyZVBlYWtPZmZzZXQ7XG5cbiAgICAgIC8vIFNwYXduIGdvbGRlbiB0cmFpbCBzcGFya3NcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IGZ4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNCxcbiAgICAgICAgICB5OiBmeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICAgIHZ5OiAxNSArIE1hdGgucmFuZG9tKCkgKiAyNSxcbiAgICAgICAgICBsaWZlOiAwLjMyICsgTWF0aC5yYW5kb20oKSAqIDAuMixcbiAgICAgICAgICBtYXhMaWZlOiAwLjUyLFxuICAgICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgICAgY29sb3I6IGkgPT09IDAgPyAweGZmZTRhMyA6IDB4ZmY5ZjQzLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuZmxhcmVUID49IDEpIHtcbiAgICAgICAgdGhpcy5yZXNvbHZlRmxhcmVJbXBhY3QoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eSArPSAxNzAgKiBkdDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgcG9wdXBcbiAgICBpZiAodGhpcy5wb3B1cFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5wb3B1cFRpbWVyIC09IGR0O1xuICAgICAgdGhpcy5wb3B1cFRleHQueSAtPSAyNCAqIGR0O1xuICAgICAgdGhpcy5wb3B1cFRleHQuc2V0QWxwaGEoTWF0aC5taW4oMSwgdGhpcy5wb3B1cFRpbWVyICogMS42KSk7XG4gICAgICBpZiAodGhpcy5wb3B1cFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5wb3B1cFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIGR5bmFtaWMgbGF5ZXJzXG4gICAgdGhpcy5kcmF3U3RhcnMoKTtcbiAgICB0aGlzLmRyYXdMaWdodENvbmUoKTtcbiAgICB0aGlzLmRyYXdPY2VhblN3ZWxscygpO1xuICAgIHRoaXMuZHJhd1NoaXBBdXJhKCk7XG4gICAgdGhpcy5kcmF3VHJpYW5nbGVPdmVybGF5KCk7XG4gICAgdGhpcy5kcmF3RmxhcmVBbmRQYXJ0aWNsZXMoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZmxhcmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmFuZ2xlTGFiZWxUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIChbJ3ZlcnRpY2FsJywgJ2hvcml6b250YWwnLCAnaHlwb3RlbnVzZSddIGFzIFNpZGVLZXlbXSkuZm9yRWFjaCgoaykgPT4ge1xuICAgICAgdGhpcy5zaWRlQmFkZ2VzW2tdLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9KTtcbiAgICB0aGlzLmNiPy5vbkdhbWVPdmVyKHRoaXMuc2NvcmUsIHRoaXMucmVzY3VlcywgdGhpcy5iZXN0U3RyZWFrKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLnN0YXJzR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogcy5zcGVlZCArIHMucGhhc2UpKTtcbiAgICAgIHRoaXMuc3RhcnNHZnguZmlsbFN0eWxlKDB4ZmZmM2Q2LCBhbHBoYSk7XG4gICAgICB0aGlzLnN0YXJzR2Z4LmZpbGxDaXJjbGUocy54RnJhYyAqIHcsIHMueUZyYWMgKiBoLCBzLnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGlnaHRDb25lKCk6IHZvaWQge1xuICAgIHRoaXMuYmVhbUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGJlYW1MZW4gPSBNYXRoLmh5cG90KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KSAqIDAuOTU7XG4gICAgY29uc3Qgc3ByZWFkID0gMC4xNDtcbiAgICBjb25zdCBhMSA9IHRoaXMuYmVhbUFuZ2xlUmFkIC0gc3ByZWFkO1xuICAgIGNvbnN0IGEyID0gdGhpcy5iZWFtQW5nbGVSYWQgKyBzcHJlYWQ7XG5cbiAgICAvLyBPdXRlciBzb2Z0IGdvbGRlbiBjb25lXG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxTdHlsZSgweGY2Yzg2ZSwgMC4xMik7XG4gICAgdGhpcy5iZWFtR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuYmVhbUdmeC5tb3ZlVG8odGhpcy5iYWxjb255WCwgdGhpcy5iYWxjb255WSk7XG4gICAgdGhpcy5iZWFtR2Z4LmxpbmVUbyh0aGlzLmJhbGNvbnlYICsgTWF0aC5jb3MoYTEpICogYmVhbUxlbiwgdGhpcy5iYWxjb255WSArIE1hdGguc2luKGExKSAqIGJlYW1MZW4pO1xuICAgIHRoaXMuYmVhbUdmeC5saW5lVG8odGhpcy5iYWxjb255WCArIE1hdGguY29zKGEyKSAqIGJlYW1MZW4sIHRoaXMuYmFsY29ueVkgKyBNYXRoLnNpbihhMikgKiBiZWFtTGVuKTtcbiAgICB0aGlzLmJlYW1HZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBJbm5lciBicmlnaHQgY29yZSBjb25lXG4gICAgY29uc3QgaW5uZXJTcHJlYWQgPSAwLjA2O1xuICAgIHRoaXMuYmVhbUdmeC5maWxsU3R5bGUoMHhmZmU5YjAsIDAuMTQpO1xuICAgIHRoaXMuYmVhbUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmJlYW1HZngubW92ZVRvKHRoaXMuYmFsY29ueVgsIHRoaXMuYmFsY29ueVkpO1xuICAgIHRoaXMuYmVhbUdmeC5saW5lVG8oXG4gICAgICB0aGlzLmJhbGNvbnlYICsgTWF0aC5jb3ModGhpcy5iZWFtQW5nbGVSYWQgLSBpbm5lclNwcmVhZCkgKiBiZWFtTGVuICogMC43MixcbiAgICAgIHRoaXMuYmFsY29ueVkgKyBNYXRoLnNpbih0aGlzLmJlYW1BbmdsZVJhZCAtIGlubmVyU3ByZWFkKSAqIGJlYW1MZW4gKiAwLjcyLFxuICAgICk7XG4gICAgdGhpcy5iZWFtR2Z4LmxpbmVUbyhcbiAgICAgIHRoaXMuYmFsY29ueVggKyBNYXRoLmNvcyh0aGlzLmJlYW1BbmdsZVJhZCArIGlubmVyU3ByZWFkKSAqIGJlYW1MZW4gKiAwLjcyLFxuICAgICAgdGhpcy5iYWxjb255WSArIE1hdGguc2luKHRoaXMuYmVhbUFuZ2xlUmFkICsgaW5uZXJTcHJlYWQpICogYmVhbUxlbiAqIDAuNzIsXG4gICAgKTtcbiAgICB0aGlzLmJlYW1HZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBMYW50ZXJuIHJvb20gd2FybSBoYWxvXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4xKSAqIDAuMDg7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxTdHlsZSgweGZmZDk3ZCwgMC4yOCk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxDaXJjbGUodGhpcy5iYWxjb255WCwgdGhpcy5iYWxjb255WSwgMjQgKiBwdWxzZSk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxTdHlsZSgweGZmZjRkMiwgMC40OCk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxDaXJjbGUodGhpcy5iYWxjb255WCwgdGhpcy5iYWxjb255WSwgMTEgKiBwdWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPY2VhblN3ZWxscygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBCYWNrIG9jZWFuIGxheWVyIChiZWhpbmQgc2hpcClcbiAgICB0aGlzLm9jZWFuQmFja0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZHJhd1dhdmVCYW5kKHRoaXMub2NlYW5CYWNrR2Z4LCB3LCBoLCB0aGlzLndhdGVyWSAtIDEyLCA2LCAwLjAxMiwgMC45LCAweDE2MzE0ZCwgMC44Mik7XG5cbiAgICAvLyBGcm9udCBvY2VhbiBsYXllcnMgKG92ZXJsYXBwaW5nIHNoaXAgd2F0ZXJsaW5lKVxuICAgIHRoaXMub2NlYW5Gcm9udEdmeC5jbGVhcigpO1xuICAgIHRoaXMuZHJhd1dhdmVCYW5kKHRoaXMub2NlYW5Gcm9udEdmeCwgdywgaCwgdGhpcy53YXRlclkgKyA0LCA3LjUsIDAuMDE1LCAxLjM1LCAweDBmMjUzZCwgMC45KTtcbiAgICB0aGlzLmRyYXdXYXZlQmFuZCh0aGlzLm9jZWFuRnJvbnRHZngsIHcsIGgsIHRoaXMud2F0ZXJZICsgMjYsIDksIDAuMDE4LCAxLjg1LCAweDBhMWEyZSwgMC45Nik7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXYXZlQmFuZChcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGJhc2VZOiBudW1iZXIsXG4gICAgYW1wOiBudW1iZXIsXG4gICAgZnJlcTogbnVtYmVyLFxuICAgIHNwZWVkOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBnZnguZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8oMCwgaCk7XG4gICAgY29uc3Qgc3RlcCA9IDIyO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHcgKyBzdGVwOyB4ICs9IHN0ZXApIHtcbiAgICAgIGNvbnN0IHkgPVxuICAgICAgICBiYXNlWSArXG4gICAgICAgIE1hdGguc2luKHggKiBmcmVxICsgdGhpcy5lbGFwc2VkICogc3BlZWQpICogYW1wICtcbiAgICAgICAgTWF0aC5jb3MoeCAqIGZyZXEgKiAwLjUgLSB0aGlzLmVsYXBzZWQgKiBzcGVlZCAqIDAuNykgKiAoYW1wICogMC40NSk7XG4gICAgICBnZngubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBnZngubGluZVRvKHcsIGgpO1xuICAgIGdmeC5jbG9zZVBhdGgoKTtcbiAgICBnZnguZmlsbFBhdGgoKTtcblxuICAgIC8vIFNvZnQgbW9vbmxpdC9kdXNrIGNyZXN0IGhpZ2hsaWdodFxuICAgIGdmeC5saW5lU3R5bGUoMS41LCAweDdjYjBkOCwgMC4yMik7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHcgKyBzdGVwOyB4ICs9IHN0ZXApIHtcbiAgICAgIGNvbnN0IHkgPVxuICAgICAgICBiYXNlWSArXG4gICAgICAgIE1hdGguc2luKHggKiBmcmVxICsgdGhpcy5lbGFwc2VkICogc3BlZWQpICogYW1wICtcbiAgICAgICAgTWF0aC5jb3MoeCAqIGZyZXEgKiAwLjUgLSB0aGlzLmVsYXBzZWQgKiBzcGVlZCAqIDAuNykgKiAoYW1wICogMC40NSk7XG4gICAgICBpZiAoeCA9PT0gMCkgZ2Z4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgZ2Z4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NoaXBBdXJhKCk6IHZvaWQge1xuICAgIHRoaXMuc2hpcEdsb3dHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc2hpcFNwcml0ZS52aXNpYmxlKSByZXR1cm47XG5cbiAgICBjb25zdCBzeCA9IHRoaXMuc2hpcFNwcml0ZS54O1xuICAgIGNvbnN0IHN5ID0gdGhpcy5zaGlwU3ByaXRlLnkgLSAyNjtcblxuICAgIGlmICh0aGlzLnNoaXBSZXNjdWVkR2xvdyA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDgpICogMC4wODtcbiAgICAgIHRoaXMuc2hpcEdsb3dHZnguZmlsbFN0eWxlKDB4ZjZjODZlLCAwLjM0ICogdGhpcy5zaGlwUmVzY3VlZEdsb3cpO1xuICAgICAgdGhpcy5zaGlwR2xvd0dmeC5maWxsQ2lyY2xlKHN4LCBzeSwgNjIgKiBwdWxzZSk7XG4gICAgICB0aGlzLnNoaXBHbG93R2Z4LmZpbGxTdHlsZSgweGZmZTliMCwgMC40NSAqIHRoaXMuc2hpcFJlc2N1ZWRHbG93KTtcbiAgICAgIHRoaXMuc2hpcEdsb3dHZnguZmlsbENpcmNsZShzeCwgc3ksIDMyICogcHVsc2UpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gU3VidGxlIGRpc3RyZXNzIHB1bHNlIGFib3ZlIHNoaXAgbWFzdFxuICAgICAgY29uc3QgcCA9ICh0aGlzLmVsYXBzZWQgKiAxLjQpICUgMTtcbiAgICAgIGNvbnN0IHIgPSAxMCArIHAgKiAzMDtcbiAgICAgIGNvbnN0IGEgPSAoMSAtIHApICogMC41NTtcbiAgICAgIHRoaXMuc2hpcEdsb3dHZngubGluZVN0eWxlKDIsIDB4ZmY3YTZiLCBhKTtcbiAgICAgIHRoaXMuc2hpcEdsb3dHZnguc3Ryb2tlQ2lyY2xlKHN4LCBzeSAtIDE2LCByKTtcbiAgICAgIHRoaXMuc2hpcEdsb3dHZnguZmlsbFN0eWxlKDB4ZmY3YTZiLCAwLjY1KTtcbiAgICAgIHRoaXMuc2hpcEdsb3dHZnguZmlsbENpcmNsZShzeCwgc3kgLSAxNiwgNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJpYW5nbGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudHJpYW5nbGVHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5jdXJyZW50UHJvYmxlbSkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyBCLCBTLCBSIH0gPSB0aGlzLmdldFRyaWFuZ2xlVmVydGljZXMoKTtcbiAgICBjb25zdCBraW5kID0gdGhpcy5jdXJyZW50UHJvYmxlbS5raW5kO1xuXG4gICAgLy8gRGFyayBzaGFkb3cgdW5kZXItc3Ryb2tlIGZvciBoaWdoIGNvbnRyYXN0IGFnYWluc3QgdHdpbGlnaHQgY2xvdWRzXG4gICAgdGhpcy50cmlhbmdsZUdmeC5saW5lU3R5bGUoNSwgMHgwNzEwMjAsIDAuNik7XG4gICAgdGhpcy50cmlhbmdsZUdmeC5zdHJva2VUcmlhbmdsZShCLngsIEIueSwgUi54LCBSLnksIFMueCwgUy55KTtcblxuICAgIC8vIENyaXNwIGx1bWlub3VzIGNoYWxrLWdvbGQgdHJpYW5nbGUgbGVnc1xuICAgIHRoaXMudHJpYW5nbGVHZngubGluZVN0eWxlKDIuNCwgMHhmNmUyYjMsIDAuOTIpO1xuICAgIHRoaXMudHJpYW5nbGVHZnguc3Ryb2tlVHJpYW5nbGUoQi54LCBCLnksIFIueCwgUi55LCBTLngsIFMueSk7XG5cbiAgICAvLyBSaWdodC1hbmdsZSBzcXVhcmUgbWFya2VyIGF0IFJcbiAgICBjb25zdCBzcSA9IDE0O1xuICAgIGNvbnN0IHN4RGlyID0gQi54ID09PSBSLnggPyAoUy54ID4gUi54ID8gMSA6IC0xKSA6IEIueCA+IFIueCA/IDEgOiAtMTtcbiAgICBjb25zdCBzeURpciA9IEIueSA9PT0gUi55ID8gKFMueSA+IFIueSA/IDEgOiAtMSkgOiBCLnkgPiBSLnkgPyAxIDogLTE7XG4gICAgdGhpcy50cmlhbmdsZUdmeC5saW5lU3R5bGUoMiwgMHg1ZWVhZDQsIDAuOTIpO1xuICAgIHRoaXMudHJpYW5nbGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy50cmlhbmdsZUdmeC5tb3ZlVG8oUi54ICsgc3hEaXIgKiBzcSwgUi55KTtcbiAgICB0aGlzLnRyaWFuZ2xlR2Z4LmxpbmVUbyhSLnggKyBzeERpciAqIHNxLCBSLnkgKyBzeURpciAqIHNxKTtcbiAgICB0aGlzLnRyaWFuZ2xlR2Z4LmxpbmVUbyhSLngsIFIueSArIHN5RGlyICogc3EpO1xuICAgIHRoaXMudHJpYW5nbGVHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gUHVsc2luZyBHb2xkZW4gUmVmZXJlbmNlIEFuZ2xlIFNlY3RvciAmIEFyY1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC4yKTtcbiAgICBsZXQgdmVydGV4ID0gUztcbiAgICBsZXQgcmF5MSA9IFI7XG4gICAgbGV0IHJheTIgPSBCO1xuXG4gICAgaWYgKGtpbmQgPT09ICdlbGV2YXRpb24nKSB7XG4gICAgICB2ZXJ0ZXggPSBTO1xuICAgICAgcmF5MSA9IFI7XG4gICAgICByYXkyID0gQjtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdkZXByZXNzaW9uJykge1xuICAgICAgdmVydGV4ID0gQjtcbiAgICAgIHJheTEgPSBSO1xuICAgICAgcmF5MiA9IFM7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIHRvd2VyIGFuZ2xlIGF0IGJhbGNvbnkgYmV0d2VlbiB2ZXJ0aWNhbCB0b3dlciAoQi0+UikgYW5kIGh5cG90ZW51c2UgKEItPlMpXG4gICAgICB2ZXJ0ZXggPSBCO1xuICAgICAgcmF5MSA9IFI7XG4gICAgICByYXkyID0gUztcbiAgICB9XG5cbiAgICBjb25zdCBhbmcxID0gTWF0aC5hdGFuMihyYXkxLnkgLSB2ZXJ0ZXgueSwgcmF5MS54IC0gdmVydGV4LngpO1xuICAgIGNvbnN0IGFuZzIgPSBNYXRoLmF0YW4yKHJheTIueSAtIHZlcnRleC55LCByYXkyLnggLSB2ZXJ0ZXgueCk7XG4gICAgbGV0IGRpZmYgPSBQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKGFuZzIgLSBhbmcxKTtcbiAgICBjb25zdCBzdGFydEEgPSBkaWZmID49IDAgPyBhbmcxIDogYW5nMjtcbiAgICBjb25zdCBlbmRBID0gZGlmZiA+PSAwID8gYW5nMSArIGRpZmYgOiBhbmcyIC0gZGlmZjtcbiAgICBjb25zdCBtaWRBID0gKHN0YXJ0QSArIGVuZEEpICogMC41O1xuICAgIGNvbnN0IGFyY1IgPSA0NDtcblxuICAgIC8vIFNvZnQgcHVsc2luZyBnb2xkZW4gd2VkZ2VcbiAgICB0aGlzLnRyaWFuZ2xlR2Z4LmZpbGxTdHlsZSgweGY2Yzg2ZSwgMC4yICsgcHVsc2UgKiAwLjIyKTtcbiAgICB0aGlzLnRyaWFuZ2xlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMudHJpYW5nbGVHZngubW92ZVRvKHZlcnRleC54LCB2ZXJ0ZXgueSk7XG4gICAgdGhpcy50cmlhbmdsZUdmeC5hcmModmVydGV4LngsIHZlcnRleC55LCBhcmNSLCBzdGFydEEsIGVuZEEsIGZhbHNlKTtcbiAgICB0aGlzLnRyaWFuZ2xlR2Z4LmNsb3NlUGF0aCgpO1xuICAgIHRoaXMudHJpYW5nbGVHZnguZmlsbFBhdGgoKTtcblxuICAgIC8vIEJyaWdodCBnb2xkZW4gYXJjIGJvcmRlclxuICAgIHRoaXMudHJpYW5nbGVHZngubGluZVN0eWxlKDMsIDB4ZmZlNGEzLCAwLjcyICsgcHVsc2UgKiAwLjI4KTtcbiAgICB0aGlzLnRyaWFuZ2xlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMudHJpYW5nbGVHZnguYXJjKHZlcnRleC54LCB2ZXJ0ZXgueSwgYXJjUiwgc3RhcnRBLCBlbmRBLCBmYWxzZSk7XG4gICAgdGhpcy50cmlhbmdsZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBWZXJ0ZXggYmVhY29uIGRvdFxuICAgIHRoaXMudHJpYW5nbGVHZnguZmlsbFN0eWxlKDB4ZmZlNGEzLCAwLjk1KTtcbiAgICB0aGlzLnRyaWFuZ2xlR2Z4LmZpbGxDaXJjbGUodmVydGV4LngsIHZlcnRleC55LCA0LjUgKyBwdWxzZSAqIDEuNSk7XG5cbiAgICAvLyBBbmdsZSByZWFkb3V0IHBsYWNlZCBjbGVhbmx5IGFsb25nIGJpc2VjdG9yXG4gICAgY29uc3QgbGFiZWxEaXN0ID0gYXJjUiArIDI4O1xuICAgIGNvbnN0IGx4ID0gdmVydGV4LnggKyBNYXRoLmNvcyhtaWRBKSAqIGxhYmVsRGlzdDtcbiAgICBjb25zdCBseSA9IHZlcnRleC55ICsgTWF0aC5zaW4obWlkQSkgKiBsYWJlbERpc3Q7XG4gICAgdGhpcy5hbmdsZUxhYmVsVGV4dC5zZXRQb3NpdGlvbihseCwgbHkpO1xuICAgIHRoaXMuYW5nbGVMYWJlbFRleHQuc2V0VGV4dChcbiAgICAgIHRoaXMuY3VycmVudFByb2JsZW0uaXNJbnZlcnNlID8gJ1x1MDNCOCA9ID8nIDogYCR7dGhpcy5jdXJyZW50UHJvYmxlbS5hbmdsZURlZ31cdTAwQjBgLFxuICAgICk7XG4gICAgdGhpcy5hbmdsZUxhYmVsVGV4dC5zZXRTY2FsZSgxICsgcHVsc2UgKiAwLjA2KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZsYXJlQW5kUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMuZmxhcmVHZnguY2xlYXIoKTtcblxuICAgIC8vIFBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICB0aGlzLmZsYXJlR2Z4LmZpbGxTdHlsZShwLmNvbG9yLCBhKTtcbiAgICAgIHRoaXMuZmxhcmVHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMgKiAoMC40ICsgMC42ICogYSkpO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBmbGFyZSBoZWFkXG4gICAgaWYgKHRoaXMuZmxhcmVBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCB0aGlzLmZsYXJlVCk7XG4gICAgICBjb25zdCBmeCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmZsYXJlU3RhcnRYLCB0aGlzLmZsYXJlRW5kWCwgdCk7XG4gICAgICBjb25zdCBmeSA9XG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmZsYXJlU3RhcnRZLCB0aGlzLmZsYXJlRW5kWSwgdCkgLVxuICAgICAgICBNYXRoLnNpbihNYXRoLlBJICogdCkgKiB0aGlzLmZsYXJlUGVha09mZnNldDtcblxuICAgICAgdGhpcy5mbGFyZUdmeC5maWxsU3R5bGUoMHhmNmM4NmUsIDAuMzgpO1xuICAgICAgdGhpcy5mbGFyZUdmeC5maWxsQ2lyY2xlKGZ4LCBmeSwgMTYpO1xuICAgICAgdGhpcy5mbGFyZUdmeC5maWxsU3R5bGUoMHhmZmY3ZGMsIDEpO1xuICAgICAgdGhpcy5mbGFyZUdmeC5maWxsQ2lyY2xlKGZ4LCBmeSwgNi41KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0UHJvYmxlbSgpOiBUcmlnUHJvYmxlbSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnRQcm9ibGVtO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZCh2YWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHZhbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICB0aW1lUmVtYWluaW5nOiBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDEwKSAvIDEwLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHJlc2N1ZXM6IHRoaXMucmVzY3VlcyxcbiAgICAgIHN0ZXA6IHRoaXMuc3RlcCxcbiAgICAgIGxhYmVsZWRDb3VudDogdGhpcy5sb2NrZWRMYWJlbHMuc2l6ZSxcbiAgICAgIHNlbGVjdGVkTGFiZWw6IHRoaXMuYWN0aXZlTGFiZWwsXG4gICAgICBzZWxlY3RlZFJhdGlvOiB0aGlzLnNlbGVjdGVkUmF0aW8sXG4gICAgICBwcm9ibGVtSWQ6IHRoaXMuY3VycmVudFByb2JsZW0/LmlkID8/IDAsXG4gICAgICBwcm9ibGVtS2luZDogdGhpcy5jdXJyZW50UHJvYmxlbT8ua2luZCA/PyBudWxsLFxuICAgICAgaXNJbnZlcnNlOiB0aGlzLmN1cnJlbnRQcm9ibGVtPy5pc0ludmVyc2UgPz8gZmFsc2UsXG4gICAgICBjb3JyZWN0UmF0aW86IHRoaXMuY3VycmVudFByb2JsZW0/LmNvcnJlY3RSYXRpbyA/PyBudWxsLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5iYWxjb255WCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5iYWxjb255WSksXG4gICAgICAgIGJlYWNvbkFuZ2xlRGVnOiBNYXRoLnJvdW5kKCh0aGlzLmJlYW1BbmdsZVJhZCAqIDE4MCkgLyBNYXRoLlBJKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUHJvYmxlbUtpbmQsIFNpZGVJbmZvLCBTaWRlS2V5LCBTaWRlTGFiZWwsIFRyaWdQcm9ibGVtLCBUcmlnUmF0aW8gfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0hJUFM6IEFycmF5PHsgdGV4dHVyZTogJ3NoaXBfdHJhd2xlcicgfCAnc2hpcF9zYWlsYm9hdCcgfCAnc2hpcF90dWdib2F0JzsgbmFtZTogc3RyaW5nIH0+ID0gW1xuICB7IHRleHR1cmU6ICdzaGlwX3RyYXdsZXInLCBuYW1lOiAnRmlzaGluZyBUcmF3bGVyJyB9LFxuICB7IHRleHR1cmU6ICdzaGlwX3NhaWxib2F0JywgbmFtZTogJ0NvYXN0YWwgU2xvb3AnIH0sXG4gIHsgdGV4dHVyZTogJ3NoaXBfdHVnYm9hdCcsIG5hbWU6ICdIYXJib3IgVHVnJyB9LFxuXTtcblxuY29uc3QgQ0xFQU5fQU5HTEVTID0gWzI0LCAyOCwgMzAsIDMyLCAzNSwgMzgsIDQwLCA0MiwgNDUsIDQ4LCA1MiwgNTUsIDU4LCA2Ml07XG5cbmZ1bmN0aW9uIHJvdW5kMShuOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5yb3VuZChuICogMTApIC8gMTA7XG59XG5cbmZ1bmN0aW9uIHBpY2s8VD4oYXJyOiByZWFkb25seSBUW10sIHJuZzogKCkgPT4gbnVtYmVyKTogVCB7XG4gIHJldHVybiBhcnJbTWF0aC5mbG9vcihybmcoKSAqIGFyci5sZW5ndGgpICUgYXJyLmxlbmd0aF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVRyaWdQcm9ibGVtKHJlc2N1ZUluZGV4OiBudW1iZXIsIHJuZzogKCkgPT4gbnVtYmVyID0gTWF0aC5yYW5kb20pOiBUcmlnUHJvYmxlbSB7XG4gIC8vIFByb2dyZXNzaXZlIGN1cnJpY3VsdW06XG4gIC8vIDAtMTogQW5nbGUgb2YgRWxldmF0aW9uIChzdGFuZGFyZCBzaW4vY29zL3RhbilcbiAgLy8gMi0zOiBNaXggb2YgRWxldmF0aW9uICYgRGVwcmVzc2lvblxuICAvLyA0KzogRnVsbCBtaXggaW5jbHVkaW5nIFRvd2VyLUFuZ2xlICh3aGVyZSBPIGlzIGhvcml6b250YWwhKSAmIEludmVyc2UgVHJpZyAoZmluZCBtaXNzaW5nIGFuZ2xlKVxuICBsZXQga2luZDogUHJvYmxlbUtpbmQgPSAnZWxldmF0aW9uJztcbiAgbGV0IGlzSW52ZXJzZSA9IGZhbHNlO1xuXG4gIGlmIChyZXNjdWVJbmRleCA8IDIpIHtcbiAgICBraW5kID0gJ2VsZXZhdGlvbic7XG4gICAgaXNJbnZlcnNlID0gZmFsc2U7XG4gIH0gZWxzZSBpZiAocmVzY3VlSW5kZXggPCA0KSB7XG4gICAga2luZCA9IHJlc2N1ZUluZGV4ICUgMiA9PT0gMCA/ICdkZXByZXNzaW9uJyA6ICdlbGV2YXRpb24nO1xuICAgIGlzSW52ZXJzZSA9IGZhbHNlO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IHJvbGwgPSBybmcoKTtcbiAgICBpZiAocm9sbCA8IDAuMzYpIGtpbmQgPSAnZWxldmF0aW9uJztcbiAgICBlbHNlIGlmIChyb2xsIDwgMC43Mikga2luZCA9ICdkZXByZXNzaW9uJztcbiAgICBlbHNlIGtpbmQgPSAndG93ZXInO1xuXG4gICAgLy8gfjM4JSBpbnZlcnNlIHRyaWcgb25jZSB1bmxvY2tlZFxuICAgIGlzSW52ZXJzZSA9IHJuZygpIDwgMC4zODtcbiAgfVxuXG4gIGNvbnN0IGFuZ2xlRGVnID0gcGljayhDTEVBTl9BTkdMRVMsIHJuZyk7XG4gIGNvbnN0IHJhZCA9IChhbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuXG4gIC8vIENob29zZSByZWFsaXN0aWMgbGlnaHRob3VzZSArIGNsaWZmIHZlcnRpY2FsIGhlaWdodCBpbiBtZXRlcnNcbiAgY29uc3QgdmVydGljYWxNZXRlcnMgPSBNYXRoLnJvdW5kKDM2ICsgcm5nKCkgKiA0NCk7IC8vIDM2bSAtIDgwbVxuICBsZXQgaG9yaXpvbnRhbE1ldGVyczogbnVtYmVyO1xuICBsZXQgaHlwTWV0ZXJzOiBudW1iZXI7XG5cbiAgLy8gSW4gJ2VsZXZhdGlvbicgYW5kICdkZXByZXNzaW9uJywgYW5nbGUgaXMgbWVhc3VyZWQgZnJvbSBob3Jpem9udGFsLCBzbyB0YW4odGhldGEpID0gdmVydGljYWwgLyBob3Jpem9udGFsXG4gIC8vIEluICd0b3dlcicsIGFuZ2xlIGlzIG1lYXN1cmVkIGZyb20gdGhlIHZlcnRpY2FsIGxpZ2h0aG91c2Ugd2FsbCwgc28gdGFuKHRoZXRhKSA9IGhvcml6b250YWwgLyB2ZXJ0aWNhbFxuICBpZiAoa2luZCA9PT0gJ3Rvd2VyJykge1xuICAgIGhvcml6b250YWxNZXRlcnMgPSByb3VuZDEodmVydGljYWxNZXRlcnMgKiBNYXRoLnRhbihyYWQpKTtcbiAgICBoeXBNZXRlcnMgPSByb3VuZDEodmVydGljYWxNZXRlcnMgLyBNYXRoLmNvcyhyYWQpKTtcbiAgfSBlbHNlIHtcbiAgICBob3Jpem9udGFsTWV0ZXJzID0gcm91bmQxKHZlcnRpY2FsTWV0ZXJzIC8gTWF0aC50YW4ocmFkKSk7XG4gICAgaHlwTWV0ZXJzID0gcm91bmQxKHZlcnRpY2FsTWV0ZXJzIC8gTWF0aC5zaW4ocmFkKSk7XG4gIH1cblxuICAvLyBDbGFtcCB2aXN1YWwgZGlzdGFuY2UgZmFjdG9yIGNsZWFubHkgZm9yIG5pY2Ugc2NyZWVuIGNvbXBvc2l0aW9uXG4gIGNvbnN0IHJhdGlvSG9yaXpUb1ZlcnQgPSBob3Jpem9udGFsTWV0ZXJzIC8gdmVydGljYWxNZXRlcnM7XG4gIGNvbnN0IHZpc3VhbERpc3RhbmNlRmFjdG9yID0gTWF0aC5tYXgoMC40MiwgTWF0aC5taW4oMC44NiwgMC4zNiArIHJhdGlvSG9yaXpUb1ZlcnQgKiAwLjI0KSk7XG5cbiAgLy8gRGV0ZXJtaW5lIE8sIEEsIEggbGFiZWxzIGJhc2VkIG9uIHJlZmVyZW5jZSBhbmdsZSBsb2NhdGlvblxuICBjb25zdCBsYWJlbE1hcDogUmVjb3JkPFNpZGVLZXksIFNpZGVMYWJlbD4gPVxuICAgIGtpbmQgPT09ICd0b3dlcidcbiAgICAgID8geyB2ZXJ0aWNhbDogJ0EnLCBob3Jpem9udGFsOiAnTycsIGh5cG90ZW51c2U6ICdIJyB9XG4gICAgICA6IHsgdmVydGljYWw6ICdPJywgaG9yaXpvbnRhbDogJ0EnLCBoeXBvdGVudXNlOiAnSCcgfTtcblxuICAvLyBDaG9vc2Ugd2hpY2ggdHdvIHNpZGVzIGFyZSBpbnZvbHZlZCBpbiB0aGUgdHJpZyByYXRpb1xuICB0eXBlIFJhdGlvQmFzZSA9ICdzaW4nIHwgJ2NvcycgfCAndGFuJztcbiAgY29uc3QgYmFzZUNob2ljZXM6IFJhdGlvQmFzZVtdID0gWydzaW4nLCAnY29zJywgJ3RhbiddO1xuICBjb25zdCBiYXNlUmF0aW86IFJhdGlvQmFzZSA9IHBpY2soYmFzZUNob2ljZXMsIHJuZyk7XG5cbiAgLy8gUGFpciBvZiBsYWJlbHMgY29ubmVjdGVkIGJ5IGJhc2VSYXRpbzpcbiAgLy8gc2luIC0+IE8gJiBILCBjb3MgLT4gQSAmIEgsIHRhbiAtPiBPICYgQVxuICBjb25zdCBwYWlyTGFiZWxzOiBbU2lkZUxhYmVsLCBTaWRlTGFiZWxdID1cbiAgICBiYXNlUmF0aW8gPT09ICdzaW4nID8gWydPJywgJ0gnXSA6IGJhc2VSYXRpbyA9PT0gJ2NvcycgPyBbJ0EnLCAnSCddIDogWydPJywgJ0EnXTtcblxuICBjb25zdCBsYWJlbFRvU2lkZUtleSA9IChsYmw6IFNpZGVMYWJlbCk6IFNpZGVLZXkgPT4ge1xuICAgIGlmIChsYWJlbE1hcC52ZXJ0aWNhbCA9PT0gbGJsKSByZXR1cm4gJ3ZlcnRpY2FsJztcbiAgICBpZiAobGFiZWxNYXAuaG9yaXpvbnRhbCA9PT0gbGJsKSByZXR1cm4gJ2hvcml6b250YWwnO1xuICAgIHJldHVybiAnaHlwb3RlbnVzZSc7XG4gIH07XG5cbiAgY29uc3Qgc2lkZUEgPSBsYWJlbFRvU2lkZUtleShwYWlyTGFiZWxzWzBdKTtcbiAgY29uc3Qgc2lkZUIgPSBsYWJlbFRvU2lkZUtleShwYWlyTGFiZWxzWzFdKTtcblxuICBsZXQga25vd25TaWRlczogU2lkZUtleVtdO1xuICBsZXQgdW5rbm93blNpZGU6IFNpZGVLZXkgfCBudWxsID0gbnVsbDtcbiAgbGV0IGFuc3dlclZhbHVlOiBudW1iZXI7XG4gIGxldCBhbnN3ZXJVbml0OiAnbScgfCAnXHUwMEIwJztcblxuICBjb25zdCBsZW5ndGhzOiBSZWNvcmQ8U2lkZUtleSwgbnVtYmVyPiA9IHtcbiAgICB2ZXJ0aWNhbDogdmVydGljYWxNZXRlcnMsXG4gICAgaG9yaXpvbnRhbDogaG9yaXpvbnRhbE1ldGVycyxcbiAgICBoeXBvdGVudXNlOiBoeXBNZXRlcnMsXG4gIH07XG5cbiAgaWYgKGlzSW52ZXJzZSkge1xuICAgIC8vIEJvdGggc2lkZXMgaW4gdGhlIHBhaXIgYXJlIGtub3duOyB0aGUgYW5nbGUgaXMgdW5rbm93blxuICAgIGtub3duU2lkZXMgPSBbc2lkZUEsIHNpZGVCXTtcbiAgICB1bmtub3duU2lkZSA9IG51bGw7XG4gICAgYW5zd2VyVmFsdWUgPSBhbmdsZURlZztcbiAgICBhbnN3ZXJVbml0ID0gJ1x1MDBCMCc7XG4gIH0gZWxzZSB7XG4gICAgLy8gT25lIG9mIHRoZSBwYWlyIGlzIGtub3duLCB0aGUgb3RoZXIgaXMgdW5rbm93biAoPylcbiAgICBjb25zdCBmaXJzdElzS25vd24gPSBybmcoKSA8IDAuNTtcbiAgICBjb25zdCBrbm93bktleSA9IGZpcnN0SXNLbm93biA/IHNpZGVBIDogc2lkZUI7XG4gICAgdW5rbm93blNpZGUgPSBmaXJzdElzS25vd24gPyBzaWRlQiA6IHNpZGVBO1xuICAgIGtub3duU2lkZXMgPSBba25vd25LZXldO1xuICAgIGFuc3dlclZhbHVlID0gbGVuZ3Roc1t1bmtub3duU2lkZV07XG4gICAgYW5zd2VyVW5pdCA9ICdtJztcbiAgfVxuXG4gIGNvbnN0IG1ha2VTaWRlSW5mbyA9IChrZXk6IFNpZGVLZXkpOiBTaWRlSW5mbyA9PiB7XG4gICAgY29uc3Qga25vd24gPSBrbm93blNpZGVzLmluY2x1ZGVzKGtleSk7XG4gICAgY29uc3QgaXNVbmtub3duVGFyZ2V0ID0gdW5rbm93blNpZGUgPT09IGtleTtcbiAgICBjb25zdCB2YWwgPSBsZW5ndGhzW2tleV07XG4gICAgY29uc3QgZGlzcGxheVRleHQgPSBrbm93biA/IGAke3ZhbH0gbWAgOiBpc1Vua25vd25UYXJnZXQgPyAnPyBtJyA6ICdcdTIwMTQnO1xuICAgIHJldHVybiB7XG4gICAgICBrZXksXG4gICAgICBjb3JyZWN0TGFiZWw6IGxhYmVsTWFwW2tleV0sXG4gICAgICBsZW5ndGhNZXRlcnM6IHZhbCxcbiAgICAgIGtub3duLFxuICAgICAgaXNVbmtub3duVGFyZ2V0LFxuICAgICAgZGlzcGxheVRleHQsXG4gICAgfTtcbiAgfTtcblxuICBjb25zdCBzaWRlczogUmVjb3JkPFNpZGVLZXksIFNpZGVJbmZvPiA9IHtcbiAgICB2ZXJ0aWNhbDogbWFrZVNpZGVJbmZvKCd2ZXJ0aWNhbCcpLFxuICAgIGhvcml6b250YWw6IG1ha2VTaWRlSW5mbygnaG9yaXpvbnRhbCcpLFxuICAgIGh5cG90ZW51c2U6IG1ha2VTaWRlSW5mbygnaHlwb3RlbnVzZScpLFxuICB9O1xuXG4gIGNvbnN0IGNvcnJlY3RSYXRpbzogVHJpZ1JhdGlvID0gaXNJbnZlcnNlXG4gICAgPyBiYXNlUmF0aW8gPT09ICdzaW4nXG4gICAgICA/ICdhcmNzaW4nXG4gICAgICA6IGJhc2VSYXRpbyA9PT0gJ2NvcydcbiAgICAgICAgPyAnYXJjY29zJ1xuICAgICAgICA6ICdhcmN0YW4nXG4gICAgOiBiYXNlUmF0aW87XG5cbiAgY29uc3QgcmF0aW9PcHRpb25zOiBbVHJpZ1JhdGlvLCBUcmlnUmF0aW8sIFRyaWdSYXRpb10gPSBpc0ludmVyc2VcbiAgICA/IFsnYXJjc2luJywgJ2FyY2NvcycsICdhcmN0YW4nXVxuICAgIDogWydzaW4nLCAnY29zJywgJ3RhbiddO1xuXG4gIGNvbnN0IHNoaXAgPSBTSElQU1tyZXNjdWVJbmRleCAlIFNISVBTLmxlbmd0aF07XG5cbiAgY29uc3QgYmFkZ2VUZXh0ID0gaXNJbnZlcnNlXG4gICAgPyBraW5kID09PSAnZGVwcmVzc2lvbidcbiAgICAgID8gJ0ludmVyc2UgVHJpZyBcdTAwQjcgRGVwcmVzc2lvbidcbiAgICAgIDoga2luZCA9PT0gJ3Rvd2VyJ1xuICAgICAgICA/ICdJbnZlcnNlIFRyaWcgXHUwMEI3IFRvd2VyIEFuZ2xlJ1xuICAgICAgICA6ICdJbnZlcnNlIFRyaWcgXHUwMEI3IEVsZXZhdGlvbidcbiAgICA6IGtpbmQgPT09ICdkZXByZXNzaW9uJ1xuICAgICAgPyAnQW5nbGUgb2YgRGVwcmVzc2lvbidcbiAgICAgIDoga2luZCA9PT0gJ3Rvd2VyJ1xuICAgICAgICA/ICdUb3dlciBTaWdodGluZyBBbmdsZSdcbiAgICAgICAgOiAnQW5nbGUgb2YgRWxldmF0aW9uJztcblxuICBjb25zdCBzdW1tYXJ5VGV4dCA9IGlzSW52ZXJzZVxuICAgID8gYEZpbmQgdGhlIG1pc3NpbmcgYW5nbGUgXHUwM0I4IHVzaW5nICR7cGFpckxhYmVsc1swXX0gYW5kICR7cGFpckxhYmVsc1sxXX0uYFxuICAgIDogYEZpbmQgJHtzaWRlc1t1bmtub3duU2lkZSFdLmNvcnJlY3RMYWJlbH0gKD8pIHVzaW5nICR7c2lkZXNba25vd25TaWRlc1swXV0uY29ycmVjdExhYmVsfSA9ICR7c2lkZXNba25vd25TaWRlc1swXV0ubGVuZ3RoTWV0ZXJzfSBtIGFuZCBcdTAzQjggPSAke2FuZ2xlRGVnfVx1MDBCMC5gO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IHJlc2N1ZUluZGV4ICsgMSxcbiAgICBraW5kLFxuICAgIGlzSW52ZXJzZSxcbiAgICBhbmdsZURlZyxcbiAgICBzaGlwVGV4dHVyZTogc2hpcC50ZXh0dXJlLFxuICAgIHNoaXBOYW1lOiBzaGlwLm5hbWUsXG4gICAgc2lkZXMsXG4gICAgY29ycmVjdFJhdGlvLFxuICAgIHJhdGlvT3B0aW9ucyxcbiAgICB2aXN1YWxEaXN0YW5jZUZhY3RvcixcbiAgICBiYWRnZVRleHQsXG4gICAgc3VtbWFyeVRleHQsXG4gICAgYW5zd2VyVmFsdWUsXG4gICAgYW5zd2VyVW5pdCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkRXF1YXRpb25QcmV2aWV3KHByb2JsZW06IFRyaWdQcm9ibGVtLCBjaG9zZW46IFRyaWdSYXRpbyk6IHN0cmluZyB7XG4gIGNvbnN0IHBhaXI6IFtTaWRlTGFiZWwsIFNpZGVMYWJlbF0gPVxuICAgIGNob3NlbiA9PT0gJ3NpbicgfHwgY2hvc2VuID09PSAnYXJjc2luJ1xuICAgICAgPyBbJ08nLCAnSCddXG4gICAgICA6IGNob3NlbiA9PT0gJ2NvcycgfHwgY2hvc2VuID09PSAnYXJjY29zJ1xuICAgICAgICA/IFsnQScsICdIJ11cbiAgICAgICAgOiBbJ08nLCAnQSddO1xuXG4gIGNvbnN0IGZpbmRCeUxhYmVsID0gKGxibDogU2lkZUxhYmVsKTogU2lkZUluZm8gPT4ge1xuICAgIGNvbnN0IGFsbCA9IE9iamVjdC52YWx1ZXMocHJvYmxlbS5zaWRlcyk7XG4gICAgcmV0dXJuIGFsbC5maW5kKChzKSA9PiBzLmNvcnJlY3RMYWJlbCA9PT0gbGJsKSE7XG4gIH07XG5cbiAgY29uc3QgbnVtU2lkZSA9IGZpbmRCeUxhYmVsKHBhaXJbMF0pO1xuICBjb25zdCBkZW5TaWRlID0gZmluZEJ5TGFiZWwocGFpclsxXSk7XG4gIGNvbnN0IG51bVN0ciA9IG51bVNpZGUua25vd24gPyBgJHtudW1TaWRlLmxlbmd0aE1ldGVyc31gIDogbnVtU2lkZS5pc1Vua25vd25UYXJnZXQgPyAnPycgOiBwYWlyWzBdO1xuICBjb25zdCBkZW5TdHIgPSBkZW5TaWRlLmtub3duID8gYCR7ZGVuU2lkZS5sZW5ndGhNZXRlcnN9YCA6IGRlblNpZGUuaXNVbmtub3duVGFyZ2V0ID8gJz8nIDogcGFpclsxXTtcblxuICBpZiAocHJvYmxlbS5pc0ludmVyc2UpIHtcbiAgICByZXR1cm4gYFx1MDNCOCA9ICR7Y2hvc2VufSgke251bVN0cn0gLyAke2RlblN0cn0pYDtcbiAgfVxuICByZXR1cm4gYCR7Y2hvc2VufSgke3Byb2JsZW0uYW5nbGVEZWd9XHUwMEIwKSA9ICR7bnVtU3RyfSAvICR7ZGVuU3RyfWA7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWlzc091dGNvbWUge1xuICB0eXBlOiAnc2hvcnQnIHwgJ292ZXJzaG9vdCc7XG4gIGxhbmRpbmdGYWN0b3I6IG51bWJlcjsgLy8gPCAxLjAgbWVhbnMgc2hvcnQgb2Ygc2hpcCwgPiAxLjAgbWVhbnMgcGFzdCBzaGlwXG4gIGhpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlV3JvbmdSYXRpbyhwcm9ibGVtOiBUcmlnUHJvYmxlbSwgY2hvc2VuOiBUcmlnUmF0aW8pOiBNaXNzT3V0Y29tZSB7XG4gIC8vIERldGVybWluZSB3aGV0aGVyIHRoZSBmbGFyZSBkcm9wcyBzaG9ydCBvciBvdmVyc2hvb3RzIGJhc2VkIG9uIHJhdGlvIGNvbXBhcmlzb25cbiAgY29uc3Qgb3JkZXI6IFJlY29yZDxUcmlnUmF0aW8sIG51bWJlcj4gPSB7XG4gICAgc2luOiAwLFxuICAgIGNvczogMSxcbiAgICB0YW46IDIsXG4gICAgYXJjc2luOiAwLFxuICAgIGFyY2NvczogMSxcbiAgICBhcmN0YW46IDIsXG4gIH07XG4gIGNvbnN0IGlzU2hvcnQgPSBvcmRlcltjaG9zZW5dIDwgb3JkZXJbcHJvYmxlbS5jb3JyZWN0UmF0aW9dIHx8IChjaG9zZW4gPT09ICd0YW4nICYmIHByb2JsZW0uY29ycmVjdFJhdGlvID09PSAnc2luJyk7XG4gIGNvbnN0IHR5cGU6ICdzaG9ydCcgfCAnb3ZlcnNob290JyA9IGlzU2hvcnQgPyAnc2hvcnQnIDogJ292ZXJzaG9vdCc7XG4gIGNvbnN0IGxhbmRpbmdGYWN0b3IgPSBpc1Nob3J0ID8gMC41NiA6IDEuMjQ7XG5cbiAgY29uc3QgbW5lbW9uaWMgPVxuICAgIHByb2JsZW0uY29ycmVjdFJhdGlvID09PSAnc2luJyB8fCBwcm9ibGVtLmNvcnJlY3RSYXRpbyA9PT0gJ2FyY3NpbidcbiAgICAgID8gJ08gJiBIIFx1MjE5MiBTT0ggKHNpbiknXG4gICAgICA6IHByb2JsZW0uY29ycmVjdFJhdGlvID09PSAnY29zJyB8fCBwcm9ibGVtLmNvcnJlY3RSYXRpbyA9PT0gJ2FyY2NvcydcbiAgICAgICAgPyAnQSAmIEggXHUyMTkyIENBSCAoY29zKSdcbiAgICAgICAgOiAnTyAmIEEgXHUyMTkyIFRPQSAodGFuKSc7XG5cbiAgY29uc3QgcHJlZml4ID0gaXNTaG9ydCA/ICdGbGFyZSBmZWxsIHNob3J0IScgOiAnRmxhcmUgb3ZlcnNob3QgdGhlIHZlc3NlbCEnO1xuICBjb25zdCBoaW50ID0gcHJvYmxlbS5pc0ludmVyc2VcbiAgICA/IGAke3ByZWZpeH0gS25vd24gc2lkZXMgYXJlICR7bW5lbW9uaWMuc3BsaXQoJyBcdTIxOTIgJylbMF19IFx1MjAxNCB0cnkgdGhlIG1hdGNoaW5nIGludmVyc2UgcmF0aW8uYFxuICAgIDogYCR7cHJlZml4fSBDaGVjayB3aGljaCB0d28gc2lkZXMgYXJlIGdpdmVuICYgdGFyZ2V0ICgke21uZW1vbmljLnNwbGl0KCcgXHUyMTkyICcpWzBdfSkuYDtcblxuICByZXR1cm4geyB0eXBlLCBsYW5kaW5nRmFjdG9yLCBoaW50IH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBQZXJzaXN0ZW50UmVjb3JkcywgU2lkZUxhYmVsLCBUcmlnUHJvYmxlbSwgVHJpZ1JhdGlvIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgYnVpbGRFcXVhdGlvblByZXZpZXcgfSBmcm9tICcuLi90cmlnUHJvYmxlbXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE92ZXJsYXlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TGFiZWxDaGlwOiAobGFiZWw6IFNpZGVMYWJlbCkgPT4gdm9pZDtcbiAgb25TZWxlY3RSYXRpbzogKHJhdGlvOiBUcmlnUmF0aW8pID0+IHZvaWQ7XG4gIG9uRmlyZUZsYXJlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uRHJvcExhYmVsQXRDbGllbnRQb3M6IChsYWJlbDogU2lkZUxhYmVsLCBjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnNvbGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVhazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUmVzY3VlczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGltZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtaXNzaW9uQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pc3Npb25Qcm9tcHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxdWF0aW9uUHJldmlldzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uc29sZUhpbnQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY2hpcEJ0bnM6IFJlY29yZDxTaWRlTGFiZWwsIEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSByYXRpb0J0bnM6IEhUTUxCdXR0b25FbGVtZW50W107XG4gIHByaXZhdGUgYnRuRmlyZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sSGludDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnb1Njb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb1Jlc2N1ZXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdvU3RyZWFrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0Jlc3RSZWNvcmQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZHJhZ2dpbmdMYWJlbDogU2lkZUxhYmVsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0dob3N0OiBIVE1MRWxlbWVudCB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2FsbGJhY2tzOiBPdmVybGF5Q2FsbGJhY2tzKSB7XG4gICAgdGhpcy5odWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgICB0aGlzLmNvbnNvbGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWN0aWNhbC1jb25zb2xlJykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcblxuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gICAgdGhpcy5odWRSZXNjdWVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yZXNjdWVzJykhO1xuICAgIHRoaXMuaHVkVGltZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZScpITtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubWlzc2lvbkJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tYmFkZ2UnKSE7XG4gICAgdGhpcy5taXNzaW9uUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tcHJvbXB0JykhO1xuICAgIHRoaXMuZXF1YXRpb25QcmV2aWV3ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxdWF0aW9uLXByZXZpZXcnKSE7XG4gICAgdGhpcy5jb25zb2xlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLWhpbnQnKSE7XG5cbiAgICB0aGlzLmNoaXBCdG5zID0ge1xuICAgICAgTzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtTycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgQTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtQScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgSDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtSCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIH07XG5cbiAgICB0aGlzLnJhdGlvQnRucyA9IFtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYXRpby1zaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYXRpby1jb3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYXRpby10YW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBdO1xuICAgIHRoaXMuYnRuRmlyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmlyZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbC1oaW50JykhO1xuXG4gICAgdGhpcy5nb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICAgIHRoaXMuZ29SZXNjdWVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXJlc2N1ZXMnKSE7XG4gICAgdGhpcy5nb1N0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zdHJlYWsnKSE7XG4gICAgdGhpcy5nb0Jlc3RSZWNvcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYmVzdC1yZWNvcmQnKSE7XG5cbiAgICB0aGlzLmFkYXB0VG91Y2hDb3B5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFkYXB0VG91Y2hDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RhcCB0cmlhbmdsZSBzaWRlcyAob3IgZHJhZyBPLCBBLCBIIGJhZGdlcykgdG8gbGFiZWwgXHUyMDE0IHRoZW4gdGFwIHNpbiwgY29zLCB0YW4gYW5kIEZJUkUhJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLmJ0bkZpcmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkZpcmVGbGFyZSgpKTtcblxuICAgIChbJ08nLCAnQScsICdIJ10gYXMgU2lkZUxhYmVsW10pLmZvckVhY2goKGxibCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5jaGlwQnRuc1tsYmxdO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoIWJ0bi5kaXNhYmxlZCAmJiAhYnRuLmNsYXNzTGlzdC5jb250YWlucygnbG9ja2VkJykpIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdExhYmVsQ2hpcChsYmwpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgLy8gUG9pbnRlciBkcmFnLWFuZC1kcm9wIG9udG8gY2FudmFzIHNpZGUgc2xvdHNcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgIGlmIChidG4uZGlzYWJsZWQgfHwgYnRuLmNsYXNzTGlzdC5jb250YWlucygnbG9ja2VkJykpIHJldHVybjtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RMYWJlbENoaXAobGJsKTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0xhYmVsID0gbGJsO1xuICAgICAgICB0aGlzLnN0YXJ0RHJhZ0dob3N0KGxibCwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nTGFiZWwgfHwgIXRoaXMuZHJhZ0dob3N0KSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ0xhYmVsKSByZXR1cm47XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmRyYWdnaW5nTGFiZWw7XG4gICAgICB0aGlzLmRyYWdnaW5nTGFiZWwgPSBudWxsO1xuICAgICAgdGhpcy5jbGVhckRyYWdHaG9zdCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ecm9wTGFiZWxBdENsaWVudFBvcyhsYmwsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmF0aW9CdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCByYXRpbyA9IGJ0bi5kYXRhc2V0LnJhdGlvIGFzIFRyaWdSYXRpbyB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKHJhdGlvICYmICFidG4uZGlzYWJsZWQpIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFJhdGlvKHJhdGlvKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgcGxheWVyc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IGtleSA9IGUua2V5LnRvTG93ZXJDYXNlKCk7XG4gICAgICBpZiAoa2V5ID09PSAnbScpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykgJiYgIXRoaXMuYnRuU3RhcnQuZGlzYWJsZWQpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChrZXkgPT09ICdvJykgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RMYWJlbENoaXAoJ08nKTtcbiAgICAgIGVsc2UgaWYgKGtleSA9PT0gJ2EnKSB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdExhYmVsQ2hpcCgnQScpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnaCcpIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0TGFiZWxDaGlwKCdIJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdzJyB8fCBrZXkgPT09ICcxJykgdGhpcy50cmlnZ2VyUmF0aW9JbmRleCgwKTtcbiAgICAgIGVsc2UgaWYgKGtleSA9PT0gJ2MnIHx8IGtleSA9PT0gJzInKSB0aGlzLnRyaWdnZXJSYXRpb0luZGV4KDEpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAndCcgfHwga2V5ID09PSAnMycpIHRoaXMudHJpZ2dlclJhdGlvSW5kZXgoMik7XG4gICAgICBlbHNlIGlmICgoa2V5ID09PSAnICcgfHwga2V5ID09PSAnZW50ZXInKSAmJiAhdGhpcy5idG5GaXJlLmRpc2FibGVkKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25GaXJlRmxhcmUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclJhdGlvSW5kZXgoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBidG4gPSB0aGlzLnJhdGlvQnRuc1tpZHhdO1xuICAgIGlmIChidG4gJiYgIWJ0bi5kaXNhYmxlZCAmJiBidG4uZGF0YXNldC5yYXRpbykge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RSYXRpbyhidG4uZGF0YXNldC5yYXRpbyBhcyBUcmlnUmF0aW8pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnREcmFnR2hvc3QobGFiZWw6IFNpZGVMYWJlbCwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyRHJhZ0dob3N0KCk7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBlbC50ZXh0Q29udGVudCA9IGxhYmVsO1xuICAgIGVsLnN0eWxlLnBvc2l0aW9uID0gJ2ZpeGVkJztcbiAgICBlbC5zdHlsZS5sZWZ0ID0gYCR7eH1weGA7XG4gICAgZWwuc3R5bGUudG9wID0gYCR7eX1weGA7XG4gICAgZWwuc3R5bGUudHJhbnNmb3JtID0gJ3RyYW5zbGF0ZSgtNTAlLCAtNTAlKSc7XG4gICAgZWwuc3R5bGUud2lkdGggPSAnNDBweCc7XG4gICAgZWwuc3R5bGUuaGVpZ2h0ID0gJzQwcHgnO1xuICAgIGVsLnN0eWxlLmJvcmRlclJhZGl1cyA9ICc1MCUnO1xuICAgIGVsLnN0eWxlLmJhY2tncm91bmQgPSAncmdiYSgyNDYsIDIwMCwgMTEwLCAwLjkyKSc7XG4gICAgZWwuc3R5bGUuY29sb3IgPSAnIzE0MTAwOCc7XG4gICAgZWwuc3R5bGUuZm9udEZhbWlseSA9ICd2YXIoLS1mb250LW1vbm8pJztcbiAgICBlbC5zdHlsZS5mb250V2VpZ2h0ID0gJzcwMCc7XG4gICAgZWwuc3R5bGUuZm9udFNpemUgPSAnMThweCc7XG4gICAgZWwuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICBlbC5zdHlsZS5hbGlnbkl0ZW1zID0gJ2NlbnRlcic7XG4gICAgZWwuc3R5bGUuanVzdGlmeUNvbnRlbnQgPSAnY2VudGVyJztcbiAgICBlbC5zdHlsZS5wb2ludGVyRXZlbnRzID0gJ25vbmUnO1xuICAgIGVsLnN0eWxlLnpJbmRleCA9ICc1MCc7XG4gICAgZWwuc3R5bGUuYm94U2hhZG93ID0gJzAgNHB4IDE2cHggcmdiYSgyNDYsIDIwMCwgMTEwLCAwLjU1KSc7XG4gICAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZChlbCk7XG4gICAgdGhpcy5kcmFnR2hvc3QgPSBlbDtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEcmFnR2hvc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZHJhZ0dob3N0KSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0ID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBSZXNjdWUnO1xuICB9XG5cbiAgc2V0U2NyZWVuKHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5jb25zb2xlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICB9XG5cbiAgdXBkYXRlSHVkKHNjb3JlOiBudW1iZXIsIHN0cmVhazogbnVtYmVyLCByZXNjdWVzOiBudW1iZXIsIHRpbWVSZW1haW5pbmc6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzY29yZX1gO1xuICAgIGNvbnN0IG11bHQgPSBNYXRoLm1pbigzLCAxICsgc3RyZWFrICogMC41KTtcbiAgICB0aGlzLmh1ZFN0cmVhay50ZXh0Q29udGVudCA9IHN0cmVhayA+IDAgPyBgJHtzdHJlYWt9ICgke211bHQudG9GaXhlZCgxKX14KWAgOiAnMCc7XG4gICAgdGhpcy5odWRSZXNjdWVzLnRleHRDb250ZW50ID0gYCR7cmVzY3Vlc31gO1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGltZVJlbWFpbmluZykpO1xuICAgIHRoaXMuaHVkVGltZS50ZXh0Q29udGVudCA9IGAke3NlY3N9c2A7XG4gICAgdGhpcy5odWRUaW1lLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHNlY3MgPD0gMTUpO1xuICB9XG5cbiAgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBzeW5jQ29uc29sZShcbiAgICBwcm9ibGVtOiBUcmlnUHJvYmxlbSxcbiAgICBzdGVwOiAxIHwgMiB8IDMsXG4gICAgbG9ja2VkTGFiZWxzOiBTZXQ8U2lkZUxhYmVsPixcbiAgICBhY3RpdmVMYWJlbDogU2lkZUxhYmVsLFxuICAgIHNlbGVjdGVkUmF0aW86IFRyaWdSYXRpbyB8IG51bGwsXG4gICk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbkJhZGdlLnRleHRDb250ZW50ID0gcHJvYmxlbS5iYWRnZVRleHQ7XG5cbiAgICBpZiAoc3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy5taXNzaW9uUHJvbXB0LmlubmVySFRNTCA9XG4gICAgICAgIGBTdGVwIDE6IFRhcCBvciBkcmFnIDxzdHJvbmc+JHthY3RpdmVMYWJlbH08L3N0cm9uZz4gb250byBpdHMgc2lkZSByZWxhdGl2ZSB0byB0aGUgcHVsc2luZyBnb2xkZW4gYW5nbGUuYDtcbiAgICAgIHRoaXMuZXF1YXRpb25QcmV2aWV3LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAoc3RlcCA9PT0gMikge1xuICAgICAgdGhpcy5taXNzaW9uUHJvbXB0LmlubmVySFRNTCA9IGBTdGVwIDI6IDxzdHJvbmc+JHtwcm9ibGVtLnN1bW1hcnlUZXh0fTwvc3Ryb25nPiBDaG9vc2UgdGhlIHJhdGlvICZhbXA7IGZpcmUhYDtcbiAgICAgIGlmIChzZWxlY3RlZFJhdGlvKSB7XG4gICAgICAgIHRoaXMuZXF1YXRpb25QcmV2aWV3LnRleHRDb250ZW50ID0gYnVpbGRFcXVhdGlvblByZXZpZXcocHJvYmxlbSwgc2VsZWN0ZWRSYXRpbyk7XG4gICAgICAgIHRoaXMuZXF1YXRpb25QcmV2aWV3LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lcXVhdGlvblByZXZpZXcuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWlzc2lvblByb21wdC5pbm5lckhUTUwgPSBgRmxhcmUgYXdheSEgVHJhY2tpbmcgdHJhamVjdG9yeSB0b3dhcmQgdGhlIDxzdHJvbmc+JHtwcm9ibGVtLnNoaXBOYW1lfTwvc3Ryb25nPi4uLmA7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIE8sIEEsIEggY2hpcHNcbiAgICAoWydPJywgJ0EnLCAnSCddIGFzIFNpZGVMYWJlbFtdKS5mb3JFYWNoKChsYmwpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuY2hpcEJ0bnNbbGJsXTtcbiAgICAgIGNvbnN0IGlzTG9ja2VkID0gbG9ja2VkTGFiZWxzLmhhcyhsYmwpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIGlzTG9ja2VkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhaXNMb2NrZWQgJiYgc3RlcCA9PT0gMSAmJiBhY3RpdmVMYWJlbCA9PT0gbGJsKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHN0ZXAgIT09IDEgJiYgIWlzTG9ja2VkO1xuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIHJhdGlvIGJ1dHRvbnMgKHNpbi9jb3MvdGFuIG9yIGFyY3Npbi9hcmNjb3MvYXJjdGFuKVxuICAgIHByb2JsZW0ucmF0aW9PcHRpb25zLmZvckVhY2goKHJhdGlvLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMucmF0aW9CdG5zW2lkeF07XG4gICAgICBidG4uZGF0YXNldC5yYXRpbyA9IHJhdGlvO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gcmF0aW87XG4gICAgICBidG4uZGlzYWJsZWQgPSBzdGVwICE9PSAyO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgc2VsZWN0ZWRSYXRpbyA9PT0gcmF0aW8pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5GaXJlLmRpc2FibGVkID0gc3RlcCAhPT0gMiB8fCAhc2VsZWN0ZWRSYXRpbztcbiAgfVxuXG4gIHNob3dIaW50KHRleHQ6IHN0cmluZyB8IG51bGwsIGlzU3VjY2VzcyA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKCF0ZXh0KSB7XG4gICAgICB0aGlzLmNvbnNvbGVIaW50LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jb25zb2xlSGludC50ZXh0Q29udGVudCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmNvbnNvbGVIaW50LnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmNvbnNvbGVIaW50LmNsYXNzTGlzdC50b2dnbGUoJ3N1Y2Nlc3MnLCBpc1N1Y2Nlc3MpO1xuICAgIHRoaXMuY29uc29sZUhpbnQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93R2FtZU92ZXIoc2NvcmU6IG51bWJlciwgcmVzY3VlczogbnVtYmVyLCBiZXN0U3RyZWFrOiBudW1iZXIsIHJlY29yZHM6IFBlcnNpc3RlbnRSZWNvcmRzKTogdm9pZCB7XG4gICAgdGhpcy5nb1Njb3JlLnRleHRDb250ZW50ID0gYCR7c2NvcmV9YDtcbiAgICB0aGlzLmdvUmVzY3Vlcy50ZXh0Q29udGVudCA9IGAke3Jlc2N1ZXN9YDtcbiAgICB0aGlzLmdvU3RyZWFrLnRleHRDb250ZW50ID0gYCR7YmVzdFN0cmVha31gO1xuICAgIHRoaXMuZ29CZXN0UmVjb3JkLnRleHRDb250ZW50ID0gYEFsbC1UaW1lIEJlc3QgU2NvcmU6ICR7cmVjb3Jkcy5iZXN0U2NvcmV9IFx1MDBCNyBCZXN0IFN0cmVhazogJHtyZWNvcmRzLmJlc3RTdHJlYWt9YDtcbiAgICB0aGlzLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgfVxuXG4gIGdldENvbnNvbGVIZWlnaHQoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5jb25zb2xlRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuIDEyNjtcbiAgICByZXR1cm4gTWF0aC5tYXgoOTIsIHRoaXMuY29uc29sZUVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLmhlaWdodCArIDE2KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FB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ckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLGVBQWUsRUFBRTtBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sVUFBVSxJQUFJO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLFVBQVUsS0FBSztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsZ0JBQVEsVUFBVSxTQUFTO0FBQzNCLGNBQU0sU0FBUztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxjQUFjO0FBQ1osZ0JBQVEsVUFBVSxTQUFTO0FBQzNCLGNBQU0sU0FBUztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxVQUFVLE1BQWUsT0FBa0I7QUFDekMsZUFBTyxNQUFNLGlCQUFpQixNQUFNLEtBQUs7QUFBQSxNQUMzQztBQUFBLE1BQ0EsWUFBWSxPQUFrQjtBQUM1QixjQUFNLFlBQVksS0FBSztBQUFBLE1BQ3pCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsY0FBTSxVQUFVO0FBQUEsTUFDbEI7QUFBQSxNQUNBLGFBQWE7QUFDWCxlQUFPLE1BQU0sV0FBVztBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
