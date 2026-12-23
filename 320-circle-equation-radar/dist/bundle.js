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
  var RadarAudio = class {
    manager;
    loaded = false;
    unlocked = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "circle_radar_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_radar.mp3",
        ping: "assets/audio/sfx_ping.wav",
        lock: "assets/audio/sfx_lock.wav",
        deploy: "assets/audio/sfx_deploy.wav",
        error: "assets/audio/sfx_error.wav",
        inflate: "assets/audio/sfx_inflate.wav",
        overload: "assets/audio/sfx_overload.wav",
        click: "assets/audio/sfx_click.wav",
        wave: "assets/audio/sfx_wave.wav"
      });
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        void this.manager.unlock();
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      if (!this.unlocked) return;
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var radarAudio = new RadarAudio();

  // src/equations.ts
  function formatLinearTerm(coeff, variable) {
    if (coeff === 0) return "";
    const sign = coeff > 0 ? " + " : " \u2212 ";
    const abs = Math.abs(coeff);
    return `${sign}${abs === 1 ? "" : abs}${variable}`;
  }
  function formatConstantTerm(value) {
    if (value === 0) return "";
    return value > 0 ? ` + ${value}` : ` \u2212 ${Math.abs(value)}`;
  }
  function formatSquaredFactor(variable, centerCoord, html) {
    const sup = html ? "<sup>2</sup>" : "^2";
    if (centerCoord === 0) {
      return `${variable}${sup}`;
    }
    const sign = centerCoord > 0 ? " \u2212 " : " + ";
    return `(${variable}${sign}${Math.abs(centerCoord)})${sup}`;
  }
  function buildCircleEquation(h, k, r, form) {
    const r2 = r * r;
    const D = -2 * h;
    const E = -2 * k;
    const F = h * h + k * k - r2;
    const standardHtml = `${formatSquaredFactor("x", h, true)} + ${formatSquaredFactor("y", k, true)} = ${r2}`;
    const standardPlain = `${formatSquaredFactor("x", h, false)} + ${formatSquaredFactor("y", k, false)} = ${r2}`;
    const generalHtml = `x<sup>2</sup> + y<sup>2</sup>${formatLinearTerm(D, "x")}${formatLinearTerm(E, "y")}${formatConstantTerm(F)} = 0`;
    const generalPlain = `x^2 + y^2${formatLinearTerm(D, "x")}${formatLinearTerm(E, "y")}${formatConstantTerm(F)} = 0`;
    const halfD2 = h * h;
    const halfE2 = k * k;
    const rhsStep1 = -F;
    const xGroup1 = D === 0 ? "x\xB2" : `(x\xB2${formatLinearTerm(D, "x")})`;
    const yGroup1 = E === 0 ? "y\xB2" : `(y\xB2${formatLinearTerm(E, "y")})`;
    const xGroup2 = D === 0 ? "x\xB2" : `(x\xB2${formatLinearTerm(D, "x")} + ${halfD2})`;
    const yGroup2 = E === 0 ? "y\xB2" : `(y\xB2${formatLinearTerm(E, "y")} + ${halfE2})`;
    const rhsAdditions = [`${rhsStep1}`];
    if (halfD2 > 0) rhsAdditions.push(`+ ${halfD2}`);
    if (halfE2 > 0) rhsAdditions.push(`+ ${halfE2}`);
    const steps = {
      step1: `${xGroup1} + ${yGroup1} = ${rhsStep1}`,
      step2: `${xGroup2} + ${yGroup2} = ${rhsAdditions.join(" ")} = ${r2}`,
      step3: `${standardPlain}  \u21D2  center (${h}, ${k}), r = \u221A${r2} = ${r}`
    };
    return {
      h,
      k,
      r,
      r2,
      D,
      E,
      F,
      form,
      standardHtml,
      standardPlain,
      generalHtml,
      generalPlain,
      steps
    };
  }
  function generateEquation(opts) {
    const { form, allowNegativeCenter, minRadius, maxRadius, avoidCenters } = opts;
    for (let attempt = 0; attempt < 60; attempt++) {
      const r = minRadius + Math.floor(Math.random() * (maxRadius - minRadius + 1));
      const maxCoord = Math.max(2, Math.min(7, 10 - r));
      const minCoord = allowNegativeCenter ? -maxCoord : 0;
      let h = minCoord + Math.floor(Math.random() * (maxCoord - minCoord + 1));
      let k = minCoord + Math.floor(Math.random() * (maxCoord - minCoord + 1));
      if (allowNegativeCenter && h >= 0 && k >= 0 && attempt < 40) {
        if (Math.random() < 0.5) h = -Math.max(1, Math.abs(h));
        else k = -Math.max(1, Math.abs(k));
      }
      if (!allowNegativeCenter && h === 0 && k === 0 && attempt < 30) {
        h = 2 + Math.floor(Math.random() * Math.max(1, maxCoord - 1));
      }
      const tooClose = avoidCenters.some((c) => Math.hypot(c.h - h, c.k - k) < 3.5);
      if (!tooClose) {
        return buildCircleEquation(h, k, r, form);
      }
    }
    return buildCircleEquation(allowNegativeCenter ? -3 : 3, allowNegativeCenter ? 2 : 2, minRadius, form);
  }
  function evaluateDeployment(eq, inputH, inputK, inputR) {
    const centerExact = inputH === eq.h && inputK === eq.k;
    const radiusExact = inputR === eq.r;
    if (centerExact && radiusExact) {
      return {
        correct: true,
        mistakeType: "none",
        energyPenalty: 0,
        message: `SHIELD LOCKED! Center (${eq.h}, ${eq.k}), radius r = \u221A${eq.r2} = ${eq.r}.`
      };
    }
    if (inputR === eq.r2 && eq.r > 1) {
      return {
        correct: false,
        mistakeType: "forgot_sqrt",
        energyPenalty: 22,
        message: `OVER-INFLATED DOME! You entered r\xB2 = ${eq.r2} instead of \u221A${eq.r2}. Remember to take \u221Ar\xB2 \u2192 r = ${eq.r}!`
      };
    }
    const flippedH = eq.h !== 0 && inputH === -eq.h;
    const flippedK = eq.k !== 0 && inputK === -eq.k;
    if (flippedH || flippedK) {
      const which = flippedH && flippedK ? "both h and k" : flippedH ? "h (x-coordinate)" : "k (y-coordinate)";
      return {
        correct: false,
        mistakeType: "sign_flip",
        energyPenalty: 12,
        message: `SIGN-FLIP ALERT on ${which}! Inside (x \u2212 h)\xB2 + (y \u2212 k)\xB2, flip the signs to get center (${eq.h}, ${eq.k}).`
      };
    }
    if (!centerExact && radiusExact) {
      return {
        correct: false,
        mistakeType: "center_mismatch",
        energyPenalty: 10,
        message: `Radius r = ${inputR} is right, but center (${inputH}, ${inputK}) missed the city. Check (h, k)!`
      };
    }
    if (centerExact && !radiusExact) {
      return {
        correct: false,
        mistakeType: "radius_mismatch",
        energyPenalty: 10,
        message: `Center (${inputH}, ${inputK}) is locked, but radius r = ${inputR} is off. Remember r = \u221A${eq.r2}!`
      };
    }
    return {
      correct: false,
      mistakeType: "both_mismatch",
      energyPenalty: 12,
      message: `Shield missed target! Re-check center (h, k) and radius r = \u221A${eq.r2}.`
    };
  }
  var GLITCH_CHARS = ["#", "%", "?", "&", "!", "*", "\xA7", "\xD8"];
  function scrambleEquationHtml(html, seed) {
    let out = "";
    let inTag = false;
    let idx = 0;
    for (let i = 0; i < html.length; i++) {
      const ch = html[i];
      if (ch === "<") {
        inTag = true;
        out += ch;
        continue;
      }
      if (ch === ">") {
        inTag = false;
        out += ch;
        continue;
      }
      if (!inTag && /[0-9+\-−]/.test(ch)) {
        const hash = Math.abs(Math.sin(seed * 17.3 + idx * 31.7) * 1e3) % 1;
        if (hash < 0.42) {
          out += GLITCH_CHARS[Math.floor(hash / 0.42 * GLITCH_CHARS.length) % GLITCH_CHARS.length];
          idx++;
          continue;
        }
      }
      out += ch;
      idx++;
    }
    return out;
  }

  // src/radarRenderer.ts
  var RadarRenderer = class {
    canvas;
    ctx;
    dpr = 1;
    layout = {
      width: 600,
      height: 600,
      centerX: 300,
      centerY: 300,
      radiusPx: 260,
      unitPx: 26
    };
    citySprite;
    stormSprite;
    cityReady = false;
    stormReady = false;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      this.citySprite = new Image();
      this.citySprite.onload = () => {
        this.cityReady = true;
      };
      this.citySprite.src = "assets/sprites/city_beacon.png";
      this.stormSprite = new Image();
      this.stormSprite.onload = () => {
        this.stormReady = true;
      };
      this.stormSprite.src = "assets/sprites/storm_cell.png";
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.max(200, Math.floor(rect.width));
      const height = Math.max(200, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(width * this.dpr);
      this.canvas.height = Math.floor(height * this.dpr);
      const minDim = Math.min(width, height);
      const margin = Math.max(22, Math.min(38, minDim * 0.065));
      const radiusPx = Math.max(80, minDim * 0.5 - margin);
      this.layout = {
        width,
        height,
        centerX: width * 0.5,
        centerY: height * 0.5,
        radiusPx,
        unitPx: radiusPx / 10
      };
      return this.layout;
    }
    getLayout() {
      return this.layout;
    }
    gridToScreen(x, y) {
      return {
        sx: this.layout.centerX + x * this.layout.unitPx,
        sy: this.layout.centerY - y * this.layout.unitPx
      };
    }
    screenToGrid(sx, sy) {
      return {
        x: (sx - this.layout.centerX) / this.layout.unitPx,
        y: (this.layout.centerY - sy) / this.layout.unitPx
      };
    }
    render(state) {
      const ctx = this.ctx;
      const { width, height, centerX, centerY, radiusPx, unitPx } = this.layout;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (state.shakeIntensity > 0.01) {
        const mag = state.shakeIntensity * 7;
        const ox = (Math.sin(state.time * 57) * 0.6 + Math.cos(state.time * 91) * 0.4) * mag;
        const oy = (Math.cos(state.time * 63) * 0.6 + Math.sin(state.time * 83) * 0.4) * mag;
        ctx.translate(ox, oy);
      }
      ctx.clearRect(-20, -20, width + 40, height + 40);
      const discGrad = ctx.createRadialGradient(centerX, centerY, radiusPx * 0.05, centerX, centerY, radiusPx * 1.06);
      discGrad.addColorStop(0, "#092230");
      discGrad.addColorStop(0.55, "#061520");
      discGrad.addColorStop(0.92, "#040c15");
      discGrad.addColorStop(1, "#02070d");
      ctx.beginPath();
      ctx.arc(centerX, centerY, radiusPx + 10, 0, Math.PI * 2);
      ctx.fillStyle = discGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radiusPx + 10, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(16, 232, 152, 0.34)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = "rgba(16, 232, 152, 0.28)";
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = deg * Math.PI / 180;
        const inner = deg % 45 === 0 ? radiusPx + 2 : radiusPx + 5;
        const outer = radiusPx + 10;
        ctx.lineWidth = deg % 90 === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(centerX + Math.cos(rad) * inner, centerY + Math.sin(rad) * inner);
        ctx.lineTo(centerX + Math.cos(rad) * outer, centerY + Math.sin(rad) * outer);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radiusPx + 1, 0, Math.PI * 2);
      ctx.clip();
      this.drawCoordinateGrid(ctx, centerX, centerY, radiusPx, unitPx);
      this.drawConcentricRings(ctx, centerX, centerY, unitPx);
      this.drawSweepBeam(ctx, centerX, centerY, radiusPx, state.sweepAngle);
      for (const city of state.standbyCities) {
        const occupied = state.threats.some((t) => t.equation.h === city.h && t.equation.k === city.k) || state.domes.some((d) => d.h === city.h && d.k === city.k);
        if (!occupied) {
          this.drawStandbyCity(ctx, city.h, city.k, city.name);
        }
      }
      for (const dome of state.domes) {
        this.drawShieldDome(ctx, dome, state.time);
      }
      for (const ripple of state.ripples) {
        this.drawRipple(ctx, ripple);
      }
      for (const threat of state.threats) {
        const isSelected = threat.id === state.selectedThreatId;
        this.drawThreat(ctx, threat, isSelected, state.time);
      }
      for (const burst of state.bursts) {
        this.drawOverInflatedBurst(ctx, burst, state.time);
      }
      this.drawPlayerPreview(ctx, state.playerH, state.playerK, state.playerR, state.isDragging, state.time);
      if (state.overloadFlash > 0.01) {
        this.drawOverloadGlitch(ctx, width, height, state.overloadFlash, state.time);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radiusPx + 1, 0, Math.PI * 2);
      ctx.strokeStyle = state.overloadFlash > 0.1 ? `rgba(255, 59, 92, ${0.45 + state.overloadFlash * 0.5})` : "rgba(16, 232, 152, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = `700 ${Math.max(11, Math.min(14, unitPx * 0.52))}px "Space Mono", monospace`;
      ctx.fillStyle = "#38e8ff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+X", centerX + radiusPx + 18, centerY);
      ctx.fillText("\u2212X", centerX - radiusPx - 18, centerY);
      ctx.fillText("+Y", centerX, centerY - radiusPx - 16);
      ctx.fillText("\u2212Y", centerX, centerY + radiusPx + 16);
      ctx.restore();
    }
    drawCoordinateGrid(ctx, cx, cy, radiusPx, unitPx) {
      for (let i = -10; i <= 10; i++) {
        if (i === 0) continue;
        const isMajor = i % 5 === 0;
        ctx.strokeStyle = isMajor ? "rgba(16, 232, 152, 0.22)" : "rgba(16, 232, 152, 0.085)";
        ctx.lineWidth = isMajor ? 1.1 : 0.75;
        const xPos = cx + i * unitPx;
        ctx.beginPath();
        ctx.moveTo(xPos, cy - radiusPx);
        ctx.lineTo(xPos, cy + radiusPx);
        ctx.stroke();
        const yPos = cy - i * unitPx;
        ctx.beginPath();
        ctx.moveTo(cx - radiusPx, yPos);
        ctx.lineTo(cx + radiusPx, yPos);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(16, 232, 152, 0.58)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - radiusPx, cy);
      ctx.lineTo(cx + radiusPx, cy);
      ctx.moveTo(cx, cy - radiusPx);
      ctx.lineTo(cx, cy + radiusPx);
      ctx.stroke();
      const labelFontPx = Math.max(9, Math.min(11, Math.floor(unitPx * 0.42)));
      ctx.font = `700 ${labelFontPx}px "Space Mono", monospace`;
      ctx.fillStyle = "rgba(160, 240, 212, 0.78)";
      for (let i = -8; i <= 8; i += 2) {
        if (i === 0) continue;
        const xPos = cx + i * unitPx;
        const yPos = cy - i * unitPx;
        ctx.strokeStyle = "rgba(16, 232, 152, 0.75)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(xPos, cy - 3.5);
        ctx.lineTo(xPos, cy + 3.5);
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(String(i), xPos, cy + 5);
        ctx.beginPath();
        ctx.moveTo(cx - 3.5, yPos);
        ctx.lineTo(cx + 3.5, yPos);
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i), cx - 6, yPos);
      }
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(56, 232, 255, 0.85)";
      ctx.fillText("0", cx - 5, cy + 4);
    }
    drawConcentricRings(ctx, cx, cy, unitPx) {
      for (let r = 2; r <= 10; r += 2) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * unitPx, 0, Math.PI * 2);
        ctx.strokeStyle = r === 10 ? "rgba(16, 232, 152, 0.34)" : "rgba(16, 232, 152, 0.16)";
        ctx.lineWidth = r % 4 === 0 ? 1.15 : 0.85;
        ctx.setLineDash(r % 4 === 0 ? [] : [4, 4]);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    drawSweepBeam(ctx, cx, cy, radiusPx, sweepAngle) {
      const trailSpan = 0.68;
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const t1 = (i + 1) / steps;
        const a0 = sweepAngle - trailSpan * (1 - t0);
        const a1 = sweepAngle - trailSpan * (1 - t1);
        const alpha = t1 * t1 * 0.18;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radiusPx, a0, a1);
        ctx.closePath();
        ctx.fillStyle = `rgba(16, 232, 152, ${alpha.toFixed(4)})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAngle) * radiusPx, cy + Math.sin(sweepAngle) * radiusPx);
      ctx.strokeStyle = "rgba(84, 255, 198, 0.9)";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#10e898";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    drawStandbyCity(ctx, h, k, name) {
      const { sx, sy } = this.gridToScreen(h, k);
      const size = Math.max(16, this.layout.unitPx * 0.78);
      ctx.save();
      ctx.globalAlpha = 0.34;
      if (this.cityReady) {
        ctx.drawImage(this.citySprite, sx - size * 0.5, sy - size * 0.5, size, size);
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#10e898";
        ctx.fill();
      }
      ctx.font = `700 9px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#7ac5b0";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(name, sx, sy + size * 0.52);
      ctx.restore();
    }
    drawShieldDome(ctx, dome, time) {
      const { sx, sy } = this.gridToScreen(dome.h, dome.k);
      const animScale = Math.min(1, dome.deployAnim);
      const eased = 1 - Math.pow(1 - animScale, 3);
      const rPx = dome.r * this.layout.unitPx * eased;
      const fade = dome.age > 9 ? Math.max(0.28, 1 - (dome.age - 9) * 0.08) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      const domeGrad = ctx.createRadialGradient(sx, sy, rPx * 0.1, sx, sy, Math.max(1, rPx));
      domeGrad.addColorStop(0, "rgba(56, 232, 255, 0.08)");
      domeGrad.addColorStop(0.75, "rgba(16, 232, 152, 0.16)");
      domeGrad.addColorStop(1, "rgba(56, 232, 255, 0.34)");
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      ctx.fillStyle = domeGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      ctx.strokeStyle = "#38e8ff";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "#10e898";
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      const pulseR = rPx * (0.86 + 0.04 * Math.sin(time * 3 + dome.id));
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(2, pulseR), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(16, 232, 152, 0.45)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      const iconSize = Math.max(22, this.layout.unitPx * 0.95);
      if (this.cityReady) {
        ctx.drawImage(this.citySprite, sx - iconSize * 0.5, sy - iconSize * 0.5, iconSize, iconSize);
      }
      ctx.font = `700 10px "Space Mono", monospace`;
      ctx.fillStyle = "#c4fff0";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(`${dome.cityName} (${dome.h},${dome.k}) r=${dome.r}`, sx, sy + iconSize * 0.54);
      ctx.restore();
    }
    drawThreat(ctx, threat, isSelected, time) {
      const { h, k, r } = threat.equation;
      const { sx, sy } = this.gridToScreen(h, k);
      const unitPx = this.layout.unitPx;
      const vis = 0.42 + 0.58 * threat.illumination;
      const urgent = threat.progress > 0.7;
      ctx.save();
      const stormRadiusPx = Math.max(unitPx * 0.55, (0.28 + threat.progress * 0.92) * r * unitPx);
      const frontGrad = ctx.createRadialGradient(sx, sy, stormRadiusPx * 0.25, sx, sy, stormRadiusPx);
      frontGrad.addColorStop(0, `rgba(255, 59, 92, ${(0.04 * vis).toFixed(3)})`);
      frontGrad.addColorStop(0.75, `rgba(255, 92, 56, ${(0.14 * vis).toFixed(3)})`);
      frontGrad.addColorStop(1, `rgba(255, 59, 92, ${(0.36 * vis).toFixed(3)})`);
      ctx.beginPath();
      ctx.arc(sx, sy, stormRadiusPx, 0, Math.PI * 2);
      ctx.fillStyle = frontGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy, stormRadiusPx, 0, Math.PI * 2);
      ctx.strokeStyle = urgent ? `rgba(255, 59, 92, ${(0.65 + 0.35 * Math.sin(time * 12)).toFixed(3)})` : `rgba(255, 140, 48, ${(0.45 + 0.45 * threat.illumination).toFixed(3)})`;
      ctx.lineWidth = isSelected ? 2.4 : 1.7;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 24;
      ctx.stroke();
      ctx.setLineDash([]);
      const stormIconSize = Math.max(22, unitPx * 1.05);
      const cellCount = 2;
      for (let i = 0; i < cellCount; i++) {
        const orbitAngle = time * 0.85 + threat.id * 1.7 + i * Math.PI;
        const cx = sx + Math.cos(orbitAngle) * stormRadiusPx;
        const cy = sy + Math.sin(orbitAngle) * stormRadiusPx;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-time * 2.2);
        ctx.globalAlpha = 0.45 + 0.55 * threat.illumination;
        if (this.stormReady) {
          ctx.drawImage(this.stormSprite, -stormIconSize * 0.5, -stormIconSize * 0.5, stormIconSize, stormIconSize);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, Math.PI * 2);
          ctx.fillStyle = "#ff3b5c";
          ctx.fill();
        }
        ctx.restore();
      }
      const citySize = Math.max(24, unitPx * 1.02);
      const blackoutFlicker = threat.blackoutTimer > 0 && Math.sin(time * 36) > 0;
      ctx.save();
      ctx.globalAlpha = blackoutFlicker ? 0.18 : 0.92;
      if (this.cityReady) {
        ctx.drawImage(this.citySprite, sx - citySize * 0.5, sy - citySize * 0.5, citySize, citySize);
      }
      ctx.restore();
      if (isSelected) {
        const b = citySize * 0.68 + Math.sin(time * 5) * 2;
        const arm = 7;
        ctx.strokeStyle = "#38e8ff";
        ctx.lineWidth = 2;
        const corners = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1]
        ];
        for (const [dx, dy] of corners) {
          ctx.beginPath();
          ctx.moveTo(sx + dx * b, sy + dy * (b - arm));
          ctx.lineTo(sx + dx * b, sy + dy * b);
          ctx.lineTo(sx + dx * (b - arm), sy + dy * b);
          ctx.stroke();
        }
      }
      const pct = Math.min(100, Math.round(threat.progress * 100));
      ctx.font = `700 11px "Chakra Petch", sans-serif`;
      const tag = `${threat.cityName} \xB7 ${pct}%`;
      const tw = ctx.measureText(tag).width + 12;
      const tagY = sy + citySize * 0.62;
      ctx.fillStyle = isSelected ? "rgba(6, 26, 38, 0.9)" : "rgba(20, 8, 14, 0.85)";
      ctx.strokeStyle = urgent ? "#ff3b5c" : isSelected ? "#38e8ff" : "#ffb020";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(sx - tw * 0.5, tagY, tw, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = urgent ? "#ffd0d9" : "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, sx, tagY + 9);
      ctx.restore();
    }
    drawOverInflatedBurst(ctx, burst, time) {
      const { sx, sy } = this.gridToScreen(burst.h, burst.k);
      const t = Math.min(1, burst.age / burst.duration);
      const expand = Math.min(1, burst.age * 5.2);
      const alpha = (1 - t) * (0.72 + 0.28 * Math.sin(time * 28));
      const rPx = burst.r * this.layout.unitPx * expand;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      ctx.fillStyle = burst.isRootMistake ? "rgba(255, 59, 92, 0.24)" : "rgba(255, 176, 32, 0.18)";
      ctx.fill();
      ctx.strokeStyle = burst.isRootMistake ? "#ff3b5c" : "#ffb020";
      ctx.lineWidth = burst.isRootMistake ? 4 : 2.5;
      ctx.setLineDash([10, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      const labelX = Math.max(this.layout.centerX - this.layout.radiusPx * 0.58, Math.min(this.layout.centerX + this.layout.radiusPx * 0.58, sx));
      const rawLabelY = sy - 50 < this.layout.centerY - this.layout.radiusPx + 20 ? sy + 44 : sy - 50;
      const labelY = Math.max(this.layout.centerY - this.layout.radiusPx * 0.72, Math.min(this.layout.centerY + this.layout.radiusPx * 0.72, rawLabelY));
      ctx.font = `700 13px "Space Mono", monospace`;
      const textW = ctx.measureText(burst.label).width + 18;
      ctx.fillStyle = "rgba(42, 6, 15, 0.94)";
      ctx.strokeStyle = burst.isRootMistake ? "#ff3b5c" : "#ffb020";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(labelX - textW * 0.5, labelY - 13, textW, 26, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe6ea";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(burst.label, labelX, labelY);
      ctx.restore();
    }
    drawRipple(ctx, ripple) {
      const { sx, sy } = this.gridToScreen(ripple.h, ripple.k);
      const t = Math.min(1, ripple.age / ripple.duration);
      const rPx = ripple.maxR * this.layout.unitPx * (0.3 + 0.85 * t);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t) * 0.7;
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      ctx.strokeStyle = ripple.color;
      ctx.lineWidth = 2.5 * (1 - t) + 0.5;
      ctx.stroke();
      ctx.restore();
    }
    drawPlayerPreview(ctx, h, k, r, isDragging, time) {
      const { sx, sy } = this.gridToScreen(h, k);
      const rPx = Math.max(1, r) * this.layout.unitPx;
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      ctx.fillStyle = isDragging ? "rgba(56, 232, 255, 0.14)" : "rgba(16, 232, 152, 0.07)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      ctx.strokeStyle = isDragging ? "#38e8ff" : "rgba(56, 232, 255, 0.78)";
      ctx.lineWidth = isDragging ? 2.6 : 1.9;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -time * 18;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + rPx, sy);
      ctx.strokeStyle = "rgba(56, 232, 255, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#38e8ff";
      ctx.fill();
      ctx.strokeStyle = "#03131d";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      const pillText = `(${h}, ${k})  r=${r}`;
      ctx.font = `700 11px "Space Mono", monospace`;
      const pw = ctx.measureText(pillText).width + 14;
      const px = Math.max(
        this.layout.centerX - this.layout.radiusPx + pw * 0.5 + 6,
        Math.min(this.layout.centerX + this.layout.radiusPx - pw * 0.5 - 6, sx)
      );
      const py = sy - 22 < this.layout.centerY - this.layout.radiusPx + 14 ? sy + 22 : sy - 22;
      ctx.fillStyle = "rgba(4, 16, 26, 0.92)";
      ctx.strokeStyle = isDragging ? "#38e8ff" : "rgba(56, 232, 255, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(px - pw * 0.5, py - 10, pw, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b6f6ff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pillText, px, py);
      ctx.restore();
    }
    drawOverloadGlitch(ctx, width, height, intensity, time) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 38, 76, ${(intensity * 0.16).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
      const bars = 6;
      for (let i = 0; i < bars; i++) {
        const y = (Math.sin(time * 23 + i * 7.1) * 0.5 + 0.5) * height | 0;
        const h = 2 + i % 3 * 2;
        ctx.fillStyle = `rgba(255, 70, 100, ${(intensity * 0.25).toFixed(3)})`;
        ctx.fillRect(0, y, width, h);
      }
      ctx.restore();
    }
  };

  // src/waves.ts
  var CITY_NAMES = [
    "NORTHPOINT",
    "HELIOS BAY",
    "VERDANT",
    "SOLARIS",
    "AETHERIA",
    "IRONCREST",
    "DELTA PORT",
    "CYGNUS",
    "MERIDIAN",
    "VALKYRIE",
    "ORION HUB",
    "POLARIS",
    "KESTREL",
    "ZENITH",
    "AURORA",
    "CASCADE"
  ];
  var WAVES = [
    {
      waveNumber: 1,
      title: "SECTOR CALIBRATION",
      subtitle: "Standard Form \xB7 Quadrant I",
      threatCount: 3,
      maxSimultaneous: 1,
      forms: ["standard"],
      allowNegativeCenter: false,
      minRadius: 2,
      maxRadius: 4,
      stormDuration: 34
    },
    {
      waveNumber: 2,
      title: "SIGN-FLIP SQUALL",
      subtitle: "Standard Form \xB7 All Quadrants",
      threatCount: 4,
      maxSimultaneous: 1,
      forms: ["standard"],
      allowNegativeCenter: true,
      minRadius: 2,
      maxRadius: 5,
      stormDuration: 32
    },
    {
      waveNumber: 3,
      title: "SIGNAL INTERFERENCE",
      subtitle: "Standard & General Form",
      threatCount: 4,
      maxSimultaneous: 2,
      forms: ["standard", "general"],
      allowNegativeCenter: true,
      minRadius: 2,
      maxRadius: 5,
      stormDuration: 38
    },
    {
      waveNumber: 4,
      title: "SCRAMBLED FRONTS",
      subtitle: "General Form \xB7 Complete the Square",
      threatCount: 4,
      maxSimultaneous: 2,
      forms: ["general"],
      allowNegativeCenter: true,
      minRadius: 2,
      maxRadius: 5,
      stormDuration: 42
    },
    {
      waveNumber: 5,
      title: "SUPERCELL CONVERGENCE",
      subtitle: "High-Intensity Mixed Transmissions",
      threatCount: 5,
      maxSimultaneous: 2,
      forms: ["standard", "general"],
      allowNegativeCenter: true,
      minRadius: 3,
      maxRadius: 6,
      stormDuration: 36
    }
  ];

  // src/main.ts
  var BEST_SCORE_KEY = "circle_radar_best_score";
  var STANDBY_CITIES = [
    { h: -6, k: 5, name: "VANGUARD" },
    { h: 7, k: 4, name: "EASTGATE" },
    { h: -5, k: -6, name: "SOUTHPORT" },
    { h: 6, k: -5, name: "CALDERA" }
  ];
  var CircleRadarGame = class {
    canvas;
    renderer;
    // DOM Elements
    hudWave = document.getElementById("hud-wave");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudIntegrity = document.getElementById("hud-integrity");
    hudEnergy = document.getElementById("hud-energy");
    integrityFill = document.getElementById("integrity-fill");
    energyFill = document.getElementById("energy-fill");
    btnMute = document.getElementById("btn-mute");
    btnHelp = document.getElementById("btn-help");
    btnCloseHelp = document.getElementById("btn-close-help");
    waveToast = document.getElementById("wave-toast");
    overloadBanner = document.getElementById("overload-banner");
    formBadge = document.getElementById("form-badge");
    threatListEl = document.getElementById("threat-list");
    equationCard = document.getElementById("equation-card");
    targetCityName = document.getElementById("target-city-name");
    targetUrgency = document.getElementById("target-urgency");
    equationDisplay = document.getElementById("equation-display");
    decoderBox = document.getElementById("decoder-box");
    decoderToggle = document.getElementById("decoder-toggle");
    decoderStepsEl = document.getElementById("decoder-steps");
    previewSummary = document.getElementById("preview-summary");
    inputH = document.getElementById("input-h");
    inputK = document.getElementById("input-k");
    inputR = document.getElementById("input-r");
    deployBtn = document.getElementById("deploy-btn");
    feedbackBox = document.getElementById("feedback-box");
    controlTip = document.getElementById("control-tip");
    titleOverlay = document.getElementById("title-overlay");
    helpOverlay = document.getElementById("help-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    summaryTitle = document.getElementById("summary-title");
    summarySubtitle = document.getElementById("summary-subtitle");
    sumScore = document.getElementById("sum-score");
    sumBest = document.getElementById("sum-best");
    sumSolved = document.getElementById("sum-solved");
    sumAccuracy = document.getElementById("sum-accuracy");
    btnStart = document.getElementById("btn-start");
    btnReplay = document.getElementById("btn-replay");
    // Game State
    screen = "title";
    paused = false;
    time = 0;
    sweepAngle = -Math.PI * 0.5;
    lastRafMs = 0;
    score = 0;
    bestScore = 0;
    integrity = 100;
    energy = 100;
    streak = 0;
    solvedCount = 0;
    totalAttempts = 0;
    waveIndex = 0;
    waveSpawned = 0;
    waveSolved = 0;
    spawnCooldown = 0;
    nextThreatId = 1;
    nextDomeId = 1;
    cityPoolIdx = 0;
    threats = [];
    selectedThreatId = null;
    domes = [];
    bursts = [];
    ripples = [];
    // Player Shield Cursor
    playerH = 0;
    playerK = 0;
    playerR = 3;
    // Pointer Drag State
    isDragging = false;
    dragStartPx = { x: 0, y: 0 };
    dragMoved = false;
    activePointerId = null;
    // Juice / Overload
    overloadFlash = 0;
    shakeIntensity = 0;
    waveToastTimer = 0;
    gamepadCooldown = 0;
    constructor() {
      this.canvas = document.getElementById("radar-canvas");
      this.renderer = new RadarRenderer(this.canvas);
      document.body.classList.add("screen-title");
      this.initPlatformAndAudio();
      this.bindEvents();
      this.updateDeviceTip();
      this.renderer.resize();
      this.registerWindowHandle();
      this.syncConsoleInputs();
      this.refreshHud();
      void document.fonts?.ready.then(() => {
        this.renderer.resize();
      });
      this.lastRafMs = performance.now();
      requestAnimationFrame(this.loop);
    }
    initPlatformAndAudio() {
      void radarAudio.preload();
      void loadState(BEST_SCORE_KEY, 0).then((val) => {
        if (typeof val === "number" && Number.isFinite(val)) {
          this.bestScore = Math.max(this.bestScore, val);
        }
      });
      this.updateMuteButton();
    }
    updateDeviceTip() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlTip.textContent = isCoarse ? "Drag on radar grid to size dome, or tap \u2212 / + and Deploy" : "Click & drag on radar grid, or enter (h, k, r) and press Enter";
    }
    bindEvents() {
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("keydown", this.handleKeyDown);
      this.btnStart.addEventListener("click", () => {
        radarAudio.unlockAndStartBgm();
        radarAudio.play("click");
        this.startNewGame();
      });
      this.btnReplay.addEventListener("click", () => {
        radarAudio.unlockAndStartBgm();
        radarAudio.play("click");
        this.startNewGame();
      });
      this.btnHelp.addEventListener("click", () => {
        radarAudio.unlockAndStartBgm();
        radarAudio.play("click");
        this.helpOverlay.classList.remove("hidden");
        this.paused = true;
      });
      this.btnCloseHelp.addEventListener("click", () => {
        radarAudio.play("click");
        this.helpOverlay.classList.add("hidden");
        this.paused = false;
      });
      this.btnMute.addEventListener("click", () => {
        radarAudio.unlockAndStartBgm();
        radarAudio.toggleMute();
        this.updateMuteButton();
      });
      document.querySelectorAll(".step-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          radarAudio.unlockAndStartBgm();
          radarAudio.play("click", { volume: 0.45 });
          const param = btn.dataset.param;
          const delta = Number(btn.dataset.delta || 0);
          this.adjustParam(param, delta);
        });
      });
      const onInputChange = () => {
        const h = this.clampInt(Number(this.inputH.value), -10, 10, this.playerH);
        const k = this.clampInt(Number(this.inputK.value), -10, 10, this.playerK);
        const r = this.clampInt(Number(this.inputR.value), 1, 50, this.playerR);
        this.playerH = h;
        this.playerK = k;
        this.playerR = r;
        this.updatePreviewSummary();
      };
      this.inputH.addEventListener("input", onInputChange);
      this.inputK.addEventListener("input", onInputChange);
      this.inputR.addEventListener("input", onInputChange);
      this.deployBtn.addEventListener("click", () => {
        radarAudio.unlockAndStartBgm();
        this.deployShield();
      });
      this.decoderToggle.addEventListener("click", () => {
        radarAudio.unlockAndStartBgm();
        radarAudio.play("click");
        const threat = this.getSelectedThreat();
        if (!threat || threat.equation.form !== "general") return;
        if (threat.decoderStep < 3) {
          threat.decoderStep += 1;
          this.renderEquationCard();
        }
      });
      this.canvas.addEventListener("pointerdown", this.handlePointerDown);
      window.addEventListener("pointermove", this.handlePointerMove);
      window.addEventListener("pointerup", this.handlePointerUp);
      window.addEventListener("pointercancel", this.handlePointerUp);
    }
    handleResize = () => {
      this.renderer.resize();
    };
    handleKeyDown = (e) => {
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          radarAudio.unlockAndStartBgm();
          this.startNewGame();
        }
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      const activeTag = document.activeElement?.tagName;
      const isTypingInInput = activeTag === "INPUT";
      if (e.key === "Enter") {
        e.preventDefault();
        radarAudio.unlockAndStartBgm();
        this.deployShield();
        return;
      }
      if (isTypingInInput) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        this.adjustParam("h", -1);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        this.adjustParam("h", 1);
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        this.adjustParam("k", 1);
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        this.adjustParam("k", -1);
      } else if (e.key === "+" || e.key === "=" || e.key === "]") {
        e.preventDefault();
        this.adjustParam("r", 1);
      } else if (e.key === "-" || e.key === "_" || e.key === "[") {
        e.preventDefault();
        this.adjustParam("r", -1);
      } else if (e.key === "Tab" && this.threats.length > 1) {
        e.preventDefault();
        const idx = this.threats.findIndex((t) => t.id === this.selectedThreatId);
        const next = this.threats[(idx + 1) % this.threats.length];
        if (next) this.selectThreat(next.id);
      } else if (e.key === " ") {
        e.preventDefault();
        this.deployShield();
      }
    };
    handlePointerDown = (e) => {
      if (this.screen !== "playing" || this.paused) return;
      radarAudio.unlockAndStartBgm();
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const grid = this.renderer.screenToGrid(sx, sy);
      const snappedH = this.clampInt(Math.round(grid.x), -10, 10, 0);
      const snappedK = this.clampInt(Math.round(grid.y), -10, 10, 0);
      this.isDragging = true;
      this.activePointerId = e.pointerId;
      this.dragStartPx = { x: sx, y: sy };
      this.dragMoved = false;
      this.playerH = snappedH;
      this.playerK = snappedK;
      this.syncConsoleInputs();
      radarAudio.play("click", { volume: 0.35 });
    };
    handlePointerMove = (e) => {
      if (!this.isDragging || e.pointerId !== this.activePointerId) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const distPx = Math.hypot(sx - this.dragStartPx.x, sy - this.dragStartPx.y);
      if (distPx > 12) {
        this.dragMoved = true;
        const grid = this.renderer.screenToGrid(sx, sy);
        const rawR = Math.hypot(grid.x - this.playerH, grid.y - this.playerK);
        const snappedR = this.clampInt(Math.round(rawR), 1, 14, 1);
        if (snappedR !== this.playerR) {
          this.playerR = snappedR;
          this.syncConsoleInputs();
        }
      }
    };
    handlePointerUp = (e) => {
      if (!this.isDragging || e.pointerId !== this.activePointerId) return;
      const didDrag = this.dragMoved;
      this.isDragging = false;
      this.activePointerId = null;
      this.dragMoved = false;
      if (didDrag && this.screen === "playing" && !this.paused) {
        this.deployShield();
      }
    };
    clampInt(val, min, max, fallback) {
      if (!Number.isFinite(val)) return fallback;
      return Math.max(min, Math.min(max, Math.round(val)));
    }
    adjustParam(param, delta) {
      if (param === "h") {
        this.playerH = this.clampInt(this.playerH + delta, -10, 10, 0);
      } else if (param === "k") {
        this.playerK = this.clampInt(this.playerK + delta, -10, 10, 0);
      } else {
        this.playerR = this.clampInt(this.playerR + delta, 1, 50, 1);
      }
      this.syncConsoleInputs();
    }
    syncConsoleInputs() {
      this.inputH.value = String(this.playerH);
      this.inputK.value = String(this.playerK);
      this.inputR.value = String(this.playerR);
      this.updatePreviewSummary();
    }
    updatePreviewSummary() {
      this.previewSummary.textContent = `(${this.playerH}, ${this.playerK}) \xB7 r=${this.playerR}`;
    }
    updateMuteButton() {
      this.btnMute.textContent = radarAudio.isMuted() ? "MUTED" : "SFX ON";
    }
    startNewGame() {
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.integrity = 100;
      this.energy = 100;
      this.streak = 0;
      this.solvedCount = 0;
      this.totalAttempts = 0;
      this.waveIndex = 0;
      this.waveSpawned = 0;
      this.waveSolved = 0;
      this.spawnCooldown = 0.25;
      this.threats = [];
      this.selectedThreatId = null;
      this.domes = [];
      this.bursts = [];
      this.ripples = [];
      this.overloadFlash = 0;
      this.shakeIntensity = 0;
      this.playerH = 0;
      this.playerK = 0;
      this.playerR = 3;
      this.syncConsoleInputs();
      document.body.classList.remove("screen-title");
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.helpOverlay.classList.add("hidden");
      this.renderer.resize();
      this.setFeedback(
        "Decode the incoming circle equation to find center <strong>(h, k)</strong> and radius <strong>r = \u221Ar\xB2</strong>.",
        "neutral"
      );
      this.announceWave(WAVES[0].waveNumber, `${WAVES[0].title} \xB7 ${WAVES[0].subtitle}`);
      this.spawnThreatForCurrentWave();
      this.refreshHud();
    }
    announceWave(num, subtitle) {
      this.waveToast.textContent = `WAVE ${num} \xB7 ${subtitle}`;
      this.waveToast.classList.add("visible");
      this.waveToastTimer = 3.2;
    }
    spawnThreatForCurrentWave() {
      const wave = WAVES[this.waveIndex];
      if (!wave || this.waveSpawned >= wave.threatCount) return;
      const form = wave.forms[this.waveSpawned % wave.forms.length];
      const avoid = [
        ...this.threats.map((t) => ({ h: t.equation.h, k: t.equation.k })),
        ...this.domes.slice(-3).map((d) => ({ h: d.h, k: d.k }))
      ];
      const equation = generateEquation({
        form,
        allowNegativeCenter: wave.allowNegativeCenter,
        minRadius: wave.minRadius,
        maxRadius: wave.maxRadius,
        avoidCenters: avoid
      });
      const cityName = CITY_NAMES[this.cityPoolIdx % CITY_NAMES.length];
      this.cityPoolIdx += 1;
      const threat = {
        id: this.nextThreatId++,
        cityName,
        equation,
        progress: 0.04,
        duration: wave.stormDuration,
        illumination: 0.9,
        attempts: 0,
        decoderStep: 0,
        blackoutTimer: 0,
        scrambleTimer: 0
      };
      this.threats.push(threat);
      this.waveSpawned += 1;
      if (this.selectedThreatId === null) {
        this.selectedThreatId = threat.id;
      }
      this.ripples.push({
        h: equation.h,
        k: equation.k,
        maxR: equation.r * 1.15,
        age: 0,
        duration: 0.9,
        color: "#ffb020"
      });
      radarAudio.play("ping", { volume: 0.55 });
      this.renderThreatList();
      this.renderEquationCard();
    }
    selectThreat(id) {
      if (!this.threats.some((t) => t.id === id)) return;
      this.selectedThreatId = id;
      this.renderThreatList();
      this.renderEquationCard();
    }
    getSelectedThreat() {
      if (this.selectedThreatId === null) return this.threats[0] ?? null;
      return this.threats.find((t) => t.id === this.selectedThreatId) ?? this.threats[0] ?? null;
    }
    deployShield(overrideH, overrideK, overrideR) {
      if (this.screen !== "playing" || this.paused) return;
      const threat = this.getSelectedThreat();
      if (!threat) return;
      if (typeof overrideH === "number") this.playerH = this.clampInt(overrideH, -10, 10, 0);
      if (typeof overrideK === "number") this.playerK = this.clampInt(overrideK, -10, 10, 0);
      if (typeof overrideR === "number") this.playerR = this.clampInt(overrideR, 1, 50, 1);
      this.syncConsoleInputs();
      this.totalAttempts += 1;
      threat.attempts += 1;
      const evalResult = evaluateDeployment(threat.equation, this.playerH, this.playerK, this.playerR);
      if (evalResult.correct) {
        this.handleCorrectDeployment(threat, evalResult.message);
      } else {
        this.handleWrongDeployment(threat, evalResult);
      }
      this.refreshHud();
    }
    handleCorrectDeployment(threat, message) {
      const { h, k, r, form } = threat.equation;
      this.solvedCount += 1;
      this.waveSolved += 1;
      this.streak += 1;
      const basePts = form === "general" ? 220 : 140;
      const speedBonus = Math.round((1 - threat.progress) * 80);
      const noHintBonus = form === "general" && threat.decoderStep === 0 ? 60 : 0;
      const firstTryBonus = threat.attempts === 1 ? 40 : 0;
      const multiplier = Math.min(4, 1 + Math.floor((this.streak - 1) / 2) * 0.5);
      const gained = Math.round((basePts + speedBonus + noHintBonus + firstTryBonus) * multiplier);
      this.score += gained;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState(BEST_SCORE_KEY, this.bestScore);
      }
      this.energy = Math.min(100, this.energy + (threat.attempts === 1 ? 16 : 9));
      this.bursts = [];
      this.domes.push({
        id: this.nextDomeId++,
        cityName: threat.cityName,
        h,
        k,
        r,
        deployAnim: 0,
        age: 0
      });
      this.ripples.push({
        h,
        k,
        maxR: r * 1.45,
        age: 0,
        duration: 0.75,
        color: "#10e898"
      });
      this.threats = this.threats.filter((t) => t.id !== threat.id);
      this.selectedThreatId = this.threats[0]?.id ?? null;
      radarAudio.play("lock", { volume: 0.7 });
      radarAudio.play("deploy", { volume: 0.65 });
      this.setFeedback(`${message} <strong>+${gained} pts</strong>`, "success");
      const wave = WAVES[this.waveIndex];
      if (this.waveSolved >= wave.threatCount) {
        this.advanceWave();
      } else if (this.threats.length === 0 && this.waveSpawned < wave.threatCount) {
        this.spawnCooldown = 0.7;
      }
      this.renderThreatList();
      this.renderEquationCard();
    }
    handleWrongDeployment(threat, evalResult) {
      this.streak = 0;
      this.energy = Math.max(0, this.energy - evalResult.energyPenalty);
      const isRootMistake = evalResult.mistakeType === "forgot_sqrt";
      this.bursts.push({
        h: this.playerH,
        k: this.playerK,
        r: isRootMistake ? Math.max(this.playerR, threat.equation.r2) : this.playerR,
        age: 0,
        duration: isRootMistake ? 1.75 : 1.1,
        isRootMistake,
        label: isRootMistake ? `OVER-INFLATED! r = ${this.playerR} (use \u221A${threat.equation.r2} = ${threat.equation.r})` : evalResult.mistakeType === "sign_flip" ? "SIGN-FLIP ERROR!" : "SHIELD MISALIGNED"
      });
      this.shakeIntensity = isRootMistake ? 1 : 0.48;
      radarAudio.play(isRootMistake ? "inflate" : "error", { volume: 0.78 });
      this.setFeedback(evalResult.message, isRootMistake ? "danger" : "warn");
      if (this.energy <= 0) {
        this.triggerGridOverload("REACTOR ENERGY DEPLETED \u2014 EMERGENCY RECHARGE");
        this.energy = 45;
      }
    }
    triggerGridOverload(reason) {
      this.integrity = Math.max(0, this.integrity - 20);
      this.overloadFlash = 1;
      this.shakeIntensity = 1;
      radarAudio.play("overload", { volume: 0.85 });
      for (const t of this.threats) {
        t.scrambleTimer = 2.6;
        t.blackoutTimer = 2.6;
      }
      this.overloadBanner.textContent = `\u26A0 GRID OVERLOAD \u2014 ${reason}`;
      this.overloadBanner.classList.add("visible");
      if (this.integrity <= 0) {
        this.endGame(false);
      }
    }
    advanceWave() {
      if (this.waveIndex + 1 >= WAVES.length) {
        this.endGame(true);
        return;
      }
      this.waveIndex += 1;
      this.waveSpawned = 0;
      this.waveSolved = 0;
      this.spawnCooldown = 1.15;
      this.integrity = Math.min(100, this.integrity + 12);
      this.energy = Math.min(100, this.energy + 25);
      const nextWave = WAVES[this.waveIndex];
      radarAudio.play("wave", { volume: 0.75 });
      this.announceWave(nextWave.waveNumber, `${nextWave.title} \xB7 ${nextWave.subtitle}`);
      this.setFeedback(
        `Wave ${nextWave.waveNumber} initialized: <strong>${nextWave.subtitle}</strong>.`,
        "success"
      );
    }
    endGame(victory) {
      this.screen = victory ? "victory" : "gameover";
      if (victory) {
        radarAudio.play("wave", { volume: 0.85 });
      } else {
        radarAudio.play("overload", { volume: 0.85 });
      }
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState(BEST_SCORE_KEY, this.bestScore);
      }
      const accuracy = this.totalAttempts > 0 ? Math.round(this.solvedCount / this.totalAttempts * 100) : 100;
      this.summaryTitle.textContent = victory ? "SECTOR SECURED" : "GRID COLLAPSE";
      this.summaryTitle.style.color = victory ? "#10e898" : "#ff3b5c";
      this.summarySubtitle.textContent = victory ? "All 5 Meteorological Storm Waves Neutralized" : `Station Integrity Lost on Wave ${this.waveIndex + 1}`;
      this.sumScore.textContent = String(this.score);
      this.sumBest.textContent = String(this.bestScore);
      this.sumSolved.textContent = String(this.solvedCount);
      this.sumAccuracy.textContent = `${accuracy}%`;
      this.summaryOverlay.classList.remove("hidden");
      this.refreshHud();
    }
    setFeedback(html, tone) {
      this.feedbackBox.innerHTML = html;
      this.feedbackBox.className = tone === "neutral" ? "" : tone;
    }
    renderThreatList() {
      if (this.threats.length === 0) {
        this.threatListEl.innerHTML = `<div style="font-size:12px;color:var(--text-muted);">Scanning radar perimeter...</div>`;
        return;
      }
      this.threatListEl.innerHTML = "";
      for (const t of this.threats) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `threat-chip${t.id === this.selectedThreatId ? " active" : ""}`;
        const pct = Math.min(100, Math.round(t.progress * 100));
        btn.innerHTML = `
        <div class="threat-chip-top">
          <span>${t.cityName}</span>
          <span style="font-family:var(--font-mono);color:${pct > 70 ? "#ff3b5c" : "#ffb020"}">${pct}%</span>
        </div>
        <div class="threat-chip-bar"><div class="threat-chip-fill" style="width:${pct}%"></div></div>
      `;
        btn.addEventListener("click", () => {
          radarAudio.unlockAndStartBgm();
          radarAudio.play("click", { volume: 0.4 });
          this.selectThreat(t.id);
        });
        this.threatListEl.appendChild(btn);
      }
    }
    renderEquationCard() {
      const threat = this.getSelectedThreat();
      if (!threat) {
        this.targetCityName.textContent = "SECTOR SCANNING";
        this.targetUrgency.textContent = "---";
        this.equationDisplay.innerHTML = "Awaiting transmission...";
        this.decoderBox.classList.remove("available");
        this.equationCard.classList.remove("scrambled");
        return;
      }
      const eq = threat.equation;
      const isGeneral = eq.form === "general";
      this.formBadge.textContent = isGeneral ? "GENERAL FORM" : "STANDARD FORM";
      this.formBadge.className = isGeneral ? "form-badge general" : "form-badge";
      this.targetCityName.textContent = `TARGET: ${threat.cityName}`;
      const secsLeft = Math.max(0, Math.ceil((1 - threat.progress) * threat.duration));
      this.targetUrgency.textContent = `ETA ${secsLeft}s`;
      this.targetUrgency.style.color = secsLeft <= 8 ? "#ff3b5c" : "#ffb020";
      const rawHtml = isGeneral ? eq.generalHtml : eq.standardHtml;
      if (threat.scrambleTimer > 0) {
        this.equationCard.classList.add("scrambled");
        this.equationDisplay.innerHTML = scrambleEquationHtml(rawHtml, Math.floor(this.time * 12));
      } else {
        this.equationCard.classList.remove("scrambled");
        this.equationDisplay.innerHTML = rawHtml;
      }
      if (isGeneral) {
        this.decoderBox.classList.add("available");
        const nextStep = Math.min(3, threat.decoderStep + 1);
        this.decoderToggle.textContent = threat.decoderStep >= 3 ? "SQUARE COMPLETED (STANDARD FORM READY)" : `DECODE: COMPLETE THE SQUARE (STEP ${nextStep}/3)`;
        this.decoderToggle.disabled = threat.decoderStep >= 3;
        let stepsHtml = "";
        if (threat.decoderStep >= 1) {
          stepsHtml += `<div class="decoder-step"><span>1. GROUP &amp; MOVE CONSTANT</span>${eq.steps.step1}</div>`;
        }
        if (threat.decoderStep >= 2) {
          stepsHtml += `<div class="decoder-step"><span>2. ADD (D/2)\xB2 AND (E/2)\xB2 TO BOTH SIDES</span>${eq.steps.step2}</div>`;
        }
        if (threat.decoderStep >= 3) {
          stepsHtml += `<div class="decoder-step"><span>3. FACTOR INTO STANDARD FORM</span>${eq.steps.step3}</div>`;
        }
        this.decoderStepsEl.innerHTML = stepsHtml;
      } else {
        this.decoderBox.classList.remove("available");
        this.decoderStepsEl.innerHTML = "";
      }
    }
    refreshHud() {
      this.hudWave.textContent = `${this.waveIndex + 1}/${WAVES.length}`;
      this.hudScore.textContent = String(this.score);
      this.hudStreak.textContent = `\xD7${Math.max(1, this.streak)}`;
      this.hudIntegrity.textContent = `${Math.round(this.integrity)}%`;
      this.hudEnergy.textContent = `${Math.round(this.energy)}%`;
      this.integrityFill.style.width = `${Math.max(0, Math.min(100, this.integrity))}%`;
      this.integrityFill.style.background = this.integrity <= 35 ? "linear-gradient(90deg, #ff3b5c, #ff7a45)" : "linear-gradient(90deg, #0fd88c, #38e8ff)";
      this.energyFill.style.width = `${Math.max(0, Math.min(100, this.energy))}%`;
      this.energyFill.style.background = this.energy <= 25 ? "linear-gradient(90deg, #ff3b5c, #ffb020)" : "linear-gradient(90deg, #00b8d4, #10e898)";
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || this.paused) return;
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      let acted = false;
      if (ax < -0.5 || pad.buttons[14]?.pressed) {
        this.adjustParam("h", -1);
        acted = true;
      } else if (ax > 0.5 || pad.buttons[15]?.pressed) {
        this.adjustParam("h", 1);
        acted = true;
      }
      if (ay < -0.5 || pad.buttons[12]?.pressed) {
        this.adjustParam("k", 1);
        acted = true;
      } else if (ay > 0.5 || pad.buttons[13]?.pressed) {
        this.adjustParam("k", -1);
        acted = true;
      }
      if (pad.buttons[4]?.pressed) {
        this.adjustParam("r", -1);
        acted = true;
      } else if (pad.buttons[5]?.pressed) {
        this.adjustParam("r", 1);
        acted = true;
      }
      if (pad.buttons[0]?.pressed) {
        this.deployShield();
        this.gamepadCooldown = 0.35;
        return;
      }
      if (acted) {
        this.gamepadCooldown = 0.16;
      }
    }
    stepSim(dt) {
      const safeDt = Math.min(0.1, Math.max(0, dt));
      this.time += safeDt;
      const prevSweep = this.sweepAngle;
      this.sweepAngle = (this.sweepAngle + safeDt * 1.18) % (Math.PI * 2);
      if (this.overloadFlash > 0) {
        this.overloadFlash = Math.max(0, this.overloadFlash - safeDt * 0.45);
        if (this.overloadFlash <= 0.02) {
          this.overloadBanner.classList.remove("visible");
        }
      }
      if (this.shakeIntensity > 0) {
        this.shakeIntensity = Math.max(0, this.shakeIntensity - safeDt * 2.2);
      }
      if (this.waveToastTimer > 0) {
        this.waveToastTimer -= safeDt;
        if (this.waveToastTimer <= 0) {
          this.waveToast.classList.remove("visible");
        }
      }
      for (const dome of this.domes) {
        dome.deployAnim = Math.min(1, dome.deployAnim + safeDt * 3.4);
        dome.age += safeDt;
      }
      if (this.domes.length > 8) {
        this.domes.shift();
      }
      for (const b of this.bursts) b.age += safeDt;
      this.bursts = this.bursts.filter((b) => b.age < b.duration);
      for (const r of this.ripples) r.age += safeDt;
      this.ripples = this.ripples.filter((r) => r.age < r.duration);
      if (this.screen !== "playing" || this.paused) return;
      this.pollGamepad(safeDt);
      if (this.energy < 100) {
        this.energy = Math.min(100, this.energy + safeDt * 3.2);
      }
      const wave = WAVES[this.waveIndex];
      if (wave && this.waveSpawned < wave.threatCount && this.threats.length < wave.maxSimultaneous) {
        this.spawnCooldown -= safeDt;
        if (this.spawnCooldown <= 0) {
          this.spawnThreatForCurrentWave();
          this.spawnCooldown = 3.2;
        }
      }
      const breached = [];
      let needsCardRefresh = false;
      for (const threat of this.threats) {
        threat.progress += safeDt / threat.duration;
        threat.illumination = Math.max(0, threat.illumination - safeDt * 0.32);
        if (threat.blackoutTimer > 0) {
          threat.blackoutTimer = Math.max(0, threat.blackoutTimer - safeDt);
        }
        if (threat.scrambleTimer > 0) {
          threat.scrambleTimer = Math.max(0, threat.scrambleTimer - safeDt);
          needsCardRefresh = true;
        }
        const angleToCity = Math.atan2(-threat.equation.k, threat.equation.h);
        const normCity = (angleToCity + Math.PI * 2) % (Math.PI * 2);
        const crossed = prevSweep <= this.sweepAngle ? normCity >= prevSweep && normCity <= this.sweepAngle : normCity >= prevSweep || normCity <= this.sweepAngle;
        if (crossed) {
          threat.illumination = 1;
          radarAudio.play("ping", { volume: 0.25, rate: 1.05 });
        }
        if (threat.progress >= 1) {
          breached.push(threat);
        }
      }
      for (const b of breached) {
        this.streak = 0;
        this.threats = this.threats.filter((t) => t.id !== b.id);
        if (this.selectedThreatId === b.id) {
          this.selectedThreatId = this.threats[0]?.id ?? null;
        }
        this.ripples.push({
          h: b.equation.h,
          k: b.equation.k,
          maxR: b.equation.r * 1.6,
          age: 0,
          duration: 1,
          color: "#ff3b5c"
        });
        this.setFeedback(
          `<strong>BREACH AT ${b.cityName}!</strong> Storm hit before shield deployed. Grid overloaded!`,
          "danger"
        );
        this.triggerGridOverload(`STORM BREACH AT ${b.cityName}`);
        if (this.screen === "playing") {
          this.waveSpawned = Math.max(0, this.waveSpawned - 1);
          this.spawnCooldown = 1.4;
        }
      }
      if (breached.length > 0 || needsCardRefresh || Math.floor((this.time - safeDt) * 4) !== Math.floor(this.time * 4)) {
        this.renderThreatList();
        this.renderEquationCard();
        this.refreshHud();
      }
    }
    renderFrame() {
      this.renderer.render({
        time: this.time,
        sweepAngle: this.sweepAngle,
        threats: this.threats,
        selectedThreatId: this.selectedThreatId,
        domes: this.domes,
        bursts: this.bursts,
        ripples: this.ripples,
        playerH: this.playerH,
        playerK: this.playerK,
        playerR: this.playerR,
        isDragging: this.isDragging,
        overloadFlash: this.overloadFlash,
        shakeIntensity: this.shakeIntensity,
        standbyCities: STANDBY_CITIES
      });
    }
    loop = (nowMs) => {
      const dt = Math.min(0.1, Math.max(0, (nowMs - this.lastRafMs) / 1e3));
      this.lastRafMs = nowMs;
      this.stepSim(dt);
      this.renderFrame();
      requestAnimationFrame(this.loop);
    };
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: Math.ceil(this.integrity / 25),
        integrity: Math.round(this.integrity),
        energy: Math.round(this.energy),
        wave: this.waveIndex + 1,
        totalWaves: WAVES.length,
        streak: this.streak,
        solvedCount: this.solvedCount,
        totalAttempts: this.totalAttempts,
        activeThreats: this.threats.length,
        selectedThreatId: this.selectedThreatId,
        player: {
          h: this.playerH,
          k: this.playerK,
          r: this.playerR
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSim(stepDt);
          }
          self.renderFrame();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        deploy(h, k, r) {
          self.deployShield(h, k, r);
        },
        selectThreat(id) {
          self.selectThreat(id);
        },
        getSelectedEquation() {
          return self.getSelectedThreat()?.equation ?? null;
        }
      };
      window.game = handle;
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new CircleRadarGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZXF1YXRpb25zLnRzIiwgIi4uL3NyYy9yYWRhclJlbmRlcmVyLnRzIiwgIi4uL3NyYy93YXZlcy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwaW5nJ1xuICB8ICdsb2NrJ1xuICB8ICdkZXBsb3knXG4gIHwgJ2Vycm9yJ1xuICB8ICdpbmZsYXRlJ1xuICB8ICdvdmVybG9hZCdcbiAgfCAnY2xpY2snXG4gIHwgJ3dhdmUnO1xuXG5jbGFzcyBSYWRhckF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjaXJjbGVfcmFkYXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3JhZGFyLm1wMycsXG4gICAgICBwaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9waW5nLndhdicsXG4gICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NrLndhdicsXG4gICAgICBkZXBsb3k6ICdhc3NldHMvYXVkaW8vc2Z4X2RlcGxveS53YXYnLFxuICAgICAgZXJyb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2Vycm9yLndhdicsXG4gICAgICBpbmZsYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9pbmZsYXRlLndhdicsXG4gICAgICBvdmVybG9hZDogJ2Fzc2V0cy9hdWRpby9zZnhfb3ZlcmxvYWQud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgd2F2ZTogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgcmFkYXJBdWRpbyA9IG5ldyBSYWRhckF1ZGlvKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBDaXJjbGVFcXVhdGlvbiwgQ29tcGxldGluZ1NxdWFyZVN0ZXBzLCBFcXVhdGlvbkZvcm0gfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZm9ybWF0TGluZWFyVGVybShjb2VmZjogbnVtYmVyLCB2YXJpYWJsZTogJ3gnIHwgJ3knKTogc3RyaW5nIHtcbiAgaWYgKGNvZWZmID09PSAwKSByZXR1cm4gJyc7XG4gIGNvbnN0IHNpZ24gPSBjb2VmZiA+IDAgPyAnICsgJyA6ICcgXHUyMjEyICc7XG4gIGNvbnN0IGFicyA9IE1hdGguYWJzKGNvZWZmKTtcbiAgcmV0dXJuIGAke3NpZ259JHthYnMgPT09IDEgPyAnJyA6IGFic30ke3ZhcmlhYmxlfWA7XG59XG5cbmZ1bmN0aW9uIGZvcm1hdENvbnN0YW50VGVybSh2YWx1ZTogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKHZhbHVlID09PSAwKSByZXR1cm4gJyc7XG4gIHJldHVybiB2YWx1ZSA+IDAgPyBgICsgJHt2YWx1ZX1gIDogYCBcdTIyMTIgJHtNYXRoLmFicyh2YWx1ZSl9YDtcbn1cblxuZnVuY3Rpb24gZm9ybWF0U3F1YXJlZEZhY3Rvcih2YXJpYWJsZTogJ3gnIHwgJ3knLCBjZW50ZXJDb29yZDogbnVtYmVyLCBodG1sOiBib29sZWFuKTogc3RyaW5nIHtcbiAgY29uc3Qgc3VwID0gaHRtbCA/ICc8c3VwPjI8L3N1cD4nIDogJ14yJztcbiAgaWYgKGNlbnRlckNvb3JkID09PSAwKSB7XG4gICAgcmV0dXJuIGAke3ZhcmlhYmxlfSR7c3VwfWA7XG4gIH1cbiAgY29uc3Qgc2lnbiA9IGNlbnRlckNvb3JkID4gMCA/ICcgXHUyMjEyICcgOiAnICsgJztcbiAgcmV0dXJuIGAoJHt2YXJpYWJsZX0ke3NpZ259JHtNYXRoLmFicyhjZW50ZXJDb29yZCl9KSR7c3VwfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZENpcmNsZUVxdWF0aW9uKGg6IG51bWJlciwgazogbnVtYmVyLCByOiBudW1iZXIsIGZvcm06IEVxdWF0aW9uRm9ybSk6IENpcmNsZUVxdWF0aW9uIHtcbiAgY29uc3QgcjIgPSByICogcjtcbiAgY29uc3QgRCA9IC0yICogaDtcbiAgY29uc3QgRSA9IC0yICogaztcbiAgY29uc3QgRiA9IGggKiBoICsgayAqIGsgLSByMjtcblxuICBjb25zdCBzdGFuZGFyZEh0bWwgPSBgJHtmb3JtYXRTcXVhcmVkRmFjdG9yKCd4JywgaCwgdHJ1ZSl9ICsgJHtmb3JtYXRTcXVhcmVkRmFjdG9yKCd5JywgaywgdHJ1ZSl9ID0gJHtyMn1gO1xuICBjb25zdCBzdGFuZGFyZFBsYWluID0gYCR7Zm9ybWF0U3F1YXJlZEZhY3RvcigneCcsIGgsIGZhbHNlKX0gKyAke2Zvcm1hdFNxdWFyZWRGYWN0b3IoJ3knLCBrLCBmYWxzZSl9ID0gJHtyMn1gO1xuXG4gIGNvbnN0IGdlbmVyYWxIdG1sID0gYHg8c3VwPjI8L3N1cD4gKyB5PHN1cD4yPC9zdXA+JHtmb3JtYXRMaW5lYXJUZXJtKEQsICd4Jyl9JHtmb3JtYXRMaW5lYXJUZXJtKEUsICd5Jyl9JHtmb3JtYXRDb25zdGFudFRlcm0oRil9ID0gMGA7XG4gIGNvbnN0IGdlbmVyYWxQbGFpbiA9IGB4XjIgKyB5XjIke2Zvcm1hdExpbmVhclRlcm0oRCwgJ3gnKX0ke2Zvcm1hdExpbmVhclRlcm0oRSwgJ3knKX0ke2Zvcm1hdENvbnN0YW50VGVybShGKX0gPSAwYDtcblxuICBjb25zdCBoYWxmRDIgPSBoICogaDtcbiAgY29uc3QgaGFsZkUyID0gayAqIGs7XG4gIGNvbnN0IHJoc1N0ZXAxID0gLUY7XG5cbiAgY29uc3QgeEdyb3VwMSA9IEQgPT09IDAgPyAneFx1MDBCMicgOiBgKHhcdTAwQjIke2Zvcm1hdExpbmVhclRlcm0oRCwgJ3gnKX0pYDtcbiAgY29uc3QgeUdyb3VwMSA9IEUgPT09IDAgPyAneVx1MDBCMicgOiBgKHlcdTAwQjIke2Zvcm1hdExpbmVhclRlcm0oRSwgJ3knKX0pYDtcblxuICBjb25zdCB4R3JvdXAyID0gRCA9PT0gMCA/ICd4XHUwMEIyJyA6IGAoeFx1MDBCMiR7Zm9ybWF0TGluZWFyVGVybShELCAneCcpfSArICR7aGFsZkQyfSlgO1xuICBjb25zdCB5R3JvdXAyID0gRSA9PT0gMCA/ICd5XHUwMEIyJyA6IGAoeVx1MDBCMiR7Zm9ybWF0TGluZWFyVGVybShFLCAneScpfSArICR7aGFsZkUyfSlgO1xuXG4gIGNvbnN0IHJoc0FkZGl0aW9uczogc3RyaW5nW10gPSBbYCR7cmhzU3RlcDF9YF07XG4gIGlmIChoYWxmRDIgPiAwKSByaHNBZGRpdGlvbnMucHVzaChgKyAke2hhbGZEMn1gKTtcbiAgaWYgKGhhbGZFMiA+IDApIHJoc0FkZGl0aW9ucy5wdXNoKGArICR7aGFsZkUyfWApO1xuXG4gIGNvbnN0IHN0ZXBzOiBDb21wbGV0aW5nU3F1YXJlU3RlcHMgPSB7XG4gICAgc3RlcDE6IGAke3hHcm91cDF9ICsgJHt5R3JvdXAxfSA9ICR7cmhzU3RlcDF9YCxcbiAgICBzdGVwMjogYCR7eEdyb3VwMn0gKyAke3lHcm91cDJ9ID0gJHtyaHNBZGRpdGlvbnMuam9pbignICcpfSA9ICR7cjJ9YCxcbiAgICBzdGVwMzogYCR7c3RhbmRhcmRQbGFpbn0gIFx1MjFEMiAgY2VudGVyICgke2h9LCAke2t9KSwgciA9IFx1MjIxQSR7cjJ9ID0gJHtyfWAsXG4gIH07XG5cbiAgcmV0dXJuIHtcbiAgICBoLFxuICAgIGssXG4gICAgcixcbiAgICByMixcbiAgICBELFxuICAgIEUsXG4gICAgRixcbiAgICBmb3JtLFxuICAgIHN0YW5kYXJkSHRtbCxcbiAgICBzdGFuZGFyZFBsYWluLFxuICAgIGdlbmVyYWxIdG1sLFxuICAgIGdlbmVyYWxQbGFpbixcbiAgICBzdGVwcyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlRXF1YXRpb24ob3B0czoge1xuICBmb3JtOiBFcXVhdGlvbkZvcm07XG4gIGFsbG93TmVnYXRpdmVDZW50ZXI6IGJvb2xlYW47XG4gIG1pblJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYXZvaWRDZW50ZXJzOiBBcnJheTx7IGg6IG51bWJlcjsgazogbnVtYmVyIH0+O1xufSk6IENpcmNsZUVxdWF0aW9uIHtcbiAgY29uc3QgeyBmb3JtLCBhbGxvd05lZ2F0aXZlQ2VudGVyLCBtaW5SYWRpdXMsIG1heFJhZGl1cywgYXZvaWRDZW50ZXJzIH0gPSBvcHRzO1xuXG4gIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgNjA7IGF0dGVtcHQrKykge1xuICAgIGNvbnN0IHIgPSBtaW5SYWRpdXMgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAobWF4UmFkaXVzIC0gbWluUmFkaXVzICsgMSkpO1xuICAgIC8vIEtlZXAgY2lyY2xlIG1vc3RseSBpbnNpZGUgWy0xMCwgMTBdIHNvIHRoZSB3aG9sZSBkb21lIGlzIGNsZWFybHkgdmlzaWJsZSBvbiB0aGUgcmFkYXIgZ3JpZFxuICAgIGNvbnN0IG1heENvb3JkID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oNywgMTAgLSByKSk7XG4gICAgY29uc3QgbWluQ29vcmQgPSBhbGxvd05lZ2F0aXZlQ2VudGVyID8gLW1heENvb3JkIDogMDtcblxuICAgIGxldCBoID0gbWluQ29vcmQgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAobWF4Q29vcmQgLSBtaW5Db29yZCArIDEpKTtcbiAgICBsZXQgayA9IG1pbkNvb3JkICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKG1heENvb3JkIC0gbWluQ29vcmQgKyAxKSk7XG5cbiAgICAvLyBGb3IgbmVnYXRpdmUtY2VudGVyIHdhdmVzLCBtYWtlIHN1cmUgYXQgbGVhc3Qgb25lIGNvb3JkaW5hdGUgaXMgbm9uLXplcm8gKGFuZCBwcmVmZXIgYXQgbGVhc3Qgb25lIG5lZ2F0aXZlKVxuICAgIGlmIChhbGxvd05lZ2F0aXZlQ2VudGVyICYmIGggPj0gMCAmJiBrID49IDAgJiYgYXR0ZW1wdCA8IDQwKSB7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNSkgaCA9IC1NYXRoLm1heCgxLCBNYXRoLmFicyhoKSk7XG4gICAgICBlbHNlIGsgPSAtTWF0aC5tYXgoMSwgTWF0aC5hYnMoaykpO1xuICAgIH1cblxuICAgIC8vIEF2b2lkIG9yaWdpbi1vbmx5IGV2ZXJ5IHRpbWUgb24gd2F2ZSAxXG4gICAgaWYgKCFhbGxvd05lZ2F0aXZlQ2VudGVyICYmIGggPT09IDAgJiYgayA9PT0gMCAmJiBhdHRlbXB0IDwgMzApIHtcbiAgICAgIGggPSAyICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogTWF0aC5tYXgoMSwgbWF4Q29vcmQgLSAxKSk7XG4gICAgfVxuXG4gICAgY29uc3QgdG9vQ2xvc2UgPSBhdm9pZENlbnRlcnMuc29tZSgoYykgPT4gTWF0aC5oeXBvdChjLmggLSBoLCBjLmsgLSBrKSA8IDMuNSk7XG4gICAgaWYgKCF0b29DbG9zZSkge1xuICAgICAgcmV0dXJuIGJ1aWxkQ2lyY2xlRXF1YXRpb24oaCwgaywgciwgZm9ybSk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGJ1aWxkQ2lyY2xlRXF1YXRpb24oYWxsb3dOZWdhdGl2ZUNlbnRlciA/IC0zIDogMywgYWxsb3dOZWdhdGl2ZUNlbnRlciA/IDIgOiAyLCBtaW5SYWRpdXMsIGZvcm0pO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIERlcGxveW1lbnRFdmFsdWF0aW9uIHtcbiAgY29ycmVjdDogYm9vbGVhbjtcbiAgbWlzdGFrZVR5cGU6ICdub25lJyB8ICdmb3Jnb3Rfc3FydCcgfCAnc2lnbl9mbGlwJyB8ICdjZW50ZXJfbWlzbWF0Y2gnIHwgJ3JhZGl1c19taXNtYXRjaCcgfCAnYm90aF9taXNtYXRjaCc7XG4gIGVuZXJneVBlbmFsdHk6IG51bWJlcjtcbiAgbWVzc2FnZTogc3RyaW5nO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVEZXBsb3ltZW50KFxuICBlcTogQ2lyY2xlRXF1YXRpb24sXG4gIGlucHV0SDogbnVtYmVyLFxuICBpbnB1dEs6IG51bWJlcixcbiAgaW5wdXRSOiBudW1iZXJcbik6IERlcGxveW1lbnRFdmFsdWF0aW9uIHtcbiAgY29uc3QgY2VudGVyRXhhY3QgPSBpbnB1dEggPT09IGVxLmggJiYgaW5wdXRLID09PSBlcS5rO1xuICBjb25zdCByYWRpdXNFeGFjdCA9IGlucHV0UiA9PT0gZXEucjtcblxuICBpZiAoY2VudGVyRXhhY3QgJiYgcmFkaXVzRXhhY3QpIHtcbiAgICByZXR1cm4ge1xuICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgIG1pc3Rha2VUeXBlOiAnbm9uZScsXG4gICAgICBlbmVyZ3lQZW5hbHR5OiAwLFxuICAgICAgbWVzc2FnZTogYFNISUVMRCBMT0NLRUQhIENlbnRlciAoJHtlcS5ofSwgJHtlcS5rfSksIHJhZGl1cyByID0gXHUyMjFBJHtlcS5yMn0gPSAke2VxLnJ9LmAsXG4gICAgfTtcbiAgfVxuXG4gIC8vIENsYXNzaWMgbWlzdGFrZSAjMTogRm9yZ2V0dGluZyB0byB0YWtlIHRoZSBzcXVhcmUgcm9vdCBvZiByXjIhXG4gIGlmIChpbnB1dFIgPT09IGVxLnIyICYmIGVxLnIgPiAxKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgbWlzdGFrZVR5cGU6ICdmb3Jnb3Rfc3FydCcsXG4gICAgICBlbmVyZ3lQZW5hbHR5OiAyMixcbiAgICAgIG1lc3NhZ2U6IGBPVkVSLUlORkxBVEVEIERPTUUhIFlvdSBlbnRlcmVkIHJcdTAwQjIgPSAke2VxLnIyfSBpbnN0ZWFkIG9mIFx1MjIxQSR7ZXEucjJ9LiBSZW1lbWJlciB0byB0YWtlIFx1MjIxQXJcdTAwQjIgXHUyMTkyIHIgPSAke2VxLnJ9IWAsXG4gICAgfTtcbiAgfVxuXG4gIC8vIENsYXNzaWMgbWlzdGFrZSAjMjogU2lnbiBmbGlwIG9uIGggb3IgayBpbnNpZGUgKHggLSBoKV4yICsgKHkgLSBrKV4yXG4gIGNvbnN0IGZsaXBwZWRIID0gZXEuaCAhPT0gMCAmJiBpbnB1dEggPT09IC1lcS5oO1xuICBjb25zdCBmbGlwcGVkSyA9IGVxLmsgIT09IDAgJiYgaW5wdXRLID09PSAtZXEuaztcbiAgaWYgKGZsaXBwZWRIIHx8IGZsaXBwZWRLKSB7XG4gICAgY29uc3Qgd2hpY2ggPSBmbGlwcGVkSCAmJiBmbGlwcGVkSyA/ICdib3RoIGggYW5kIGsnIDogZmxpcHBlZEggPyAnaCAoeC1jb29yZGluYXRlKScgOiAnayAoeS1jb29yZGluYXRlKSc7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgbWlzdGFrZVR5cGU6ICdzaWduX2ZsaXAnLFxuICAgICAgZW5lcmd5UGVuYWx0eTogMTIsXG4gICAgICBtZXNzYWdlOiBgU0lHTi1GTElQIEFMRVJUIG9uICR7d2hpY2h9ISBJbnNpZGUgKHggXHUyMjEyIGgpXHUwMEIyICsgKHkgXHUyMjEyIGspXHUwMEIyLCBmbGlwIHRoZSBzaWducyB0byBnZXQgY2VudGVyICgke2VxLmh9LCAke2VxLmt9KS5gLFxuICAgIH07XG4gIH1cblxuICBpZiAoIWNlbnRlckV4YWN0ICYmIHJhZGl1c0V4YWN0KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgbWlzdGFrZVR5cGU6ICdjZW50ZXJfbWlzbWF0Y2gnLFxuICAgICAgZW5lcmd5UGVuYWx0eTogMTAsXG4gICAgICBtZXNzYWdlOiBgUmFkaXVzIHIgPSAke2lucHV0Un0gaXMgcmlnaHQsIGJ1dCBjZW50ZXIgKCR7aW5wdXRIfSwgJHtpbnB1dEt9KSBtaXNzZWQgdGhlIGNpdHkuIENoZWNrIChoLCBrKSFgLFxuICAgIH07XG4gIH1cblxuICBpZiAoY2VudGVyRXhhY3QgJiYgIXJhZGl1c0V4YWN0KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgbWlzdGFrZVR5cGU6ICdyYWRpdXNfbWlzbWF0Y2gnLFxuICAgICAgZW5lcmd5UGVuYWx0eTogMTAsXG4gICAgICBtZXNzYWdlOiBgQ2VudGVyICgke2lucHV0SH0sICR7aW5wdXRLfSkgaXMgbG9ja2VkLCBidXQgcmFkaXVzIHIgPSAke2lucHV0Un0gaXMgb2ZmLiBSZW1lbWJlciByID0gXHUyMjFBJHtlcS5yMn0hYCxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICBtaXN0YWtlVHlwZTogJ2JvdGhfbWlzbWF0Y2gnLFxuICAgIGVuZXJneVBlbmFsdHk6IDEyLFxuICAgIG1lc3NhZ2U6IGBTaGllbGQgbWlzc2VkIHRhcmdldCEgUmUtY2hlY2sgY2VudGVyIChoLCBrKSBhbmQgcmFkaXVzIHIgPSBcdTIyMUEke2VxLnIyfS5gLFxuICB9O1xufVxuXG5jb25zdCBHTElUQ0hfQ0hBUlMgPSBbJyMnLCAnJScsICc/JywgJyYnLCAnIScsICcqJywgJ1x1MDBBNycsICdcdTAwRDgnXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHNjcmFtYmxlRXF1YXRpb25IdG1sKGh0bWw6IHN0cmluZywgc2VlZDogbnVtYmVyKTogc3RyaW5nIHtcbiAgLy8gUmVwbGFjZSBhIGZldyBkaWdpdHMvc2lnbnMgb3V0c2lkZSBIVE1MIHRhZ3Mgd2l0aCBnbGl0Y2ggZ2x5cGhzXG4gIGxldCBvdXQgPSAnJztcbiAgbGV0IGluVGFnID0gZmFsc2U7XG4gIGxldCBpZHggPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGh0bWwubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBjaCA9IGh0bWxbaV07XG4gICAgaWYgKGNoID09PSAnPCcpIHtcbiAgICAgIGluVGFnID0gdHJ1ZTtcbiAgICAgIG91dCArPSBjaDtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICBpZiAoY2ggPT09ICc+Jykge1xuICAgICAgaW5UYWcgPSBmYWxzZTtcbiAgICAgIG91dCArPSBjaDtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICBpZiAoIWluVGFnICYmIC9bMC05K1xcLVx1MjIxMl0vLnRlc3QoY2gpKSB7XG4gICAgICBjb25zdCBoYXNoID0gTWF0aC5hYnMoTWF0aC5zaW4oKHNlZWQgKiAxNy4zICsgaWR4ICogMzEuNykpICogMTAwMCkgJSAxO1xuICAgICAgaWYgKGhhc2ggPCAwLjQyKSB7XG4gICAgICAgIG91dCArPSBHTElUQ0hfQ0hBUlNbTWF0aC5mbG9vcigoaGFzaCAvIDAuNDIpICogR0xJVENIX0NIQVJTLmxlbmd0aCkgJSBHTElUQ0hfQ0hBUlMubGVuZ3RoXTtcbiAgICAgICAgaWR4Kys7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBvdXQgKz0gY2g7XG4gICAgaWR4Kys7XG4gIH1cbiAgcmV0dXJuIG91dDtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IE92ZXJJbmZsYXRlZEJ1cnN0LCBSaXBwbGVFZmZlY3QsIFNoaWVsZERvbWUsIFRocmVhdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJhZGFyTGF5b3V0IHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGNlbnRlclg6IG51bWJlcjtcbiAgY2VudGVyWTogbnVtYmVyO1xuICByYWRpdXNQeDogbnVtYmVyO1xuICB1bml0UHg6IG51bWJlcjsgLy8gcGl4ZWxzIHBlciAxIGNvb3JkaW5hdGUgdW5pdCAoLTEwLi4xMCBzcGFucyAyMCB1bml0cylcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJTdGF0ZSB7XG4gIHRpbWU6IG51bWJlcjtcbiAgc3dlZXBBbmdsZTogbnVtYmVyO1xuICB0aHJlYXRzOiBUaHJlYXRbXTtcbiAgc2VsZWN0ZWRUaHJlYXRJZDogbnVtYmVyIHwgbnVsbDtcbiAgZG9tZXM6IFNoaWVsZERvbWVbXTtcbiAgYnVyc3RzOiBPdmVySW5mbGF0ZWRCdXJzdFtdO1xuICByaXBwbGVzOiBSaXBwbGVFZmZlY3RbXTtcbiAgcGxheWVySDogbnVtYmVyO1xuICBwbGF5ZXJLOiBudW1iZXI7XG4gIHBsYXllclI6IG51bWJlcjtcbiAgaXNEcmFnZ2luZzogYm9vbGVhbjtcbiAgb3ZlcmxvYWRGbGFzaDogbnVtYmVyO1xuICBzaGFrZUludGVuc2l0eTogbnVtYmVyO1xuICBzdGFuZGJ5Q2l0aWVzOiBBcnJheTx7IGg6IG51bWJlcjsgazogbnVtYmVyOyBuYW1lOiBzdHJpbmcgfT47XG59XG5cbmV4cG9ydCBjbGFzcyBSYWRhclJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgbGF5b3V0OiBSYWRhckxheW91dCA9IHtcbiAgICB3aWR0aDogNjAwLFxuICAgIGhlaWdodDogNjAwLFxuICAgIGNlbnRlclg6IDMwMCxcbiAgICBjZW50ZXJZOiAzMDAsXG4gICAgcmFkaXVzUHg6IDI2MCxcbiAgICB1bml0UHg6IDI2LFxuICB9O1xuXG4gIHByaXZhdGUgY2l0eVNwcml0ZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBzdG9ybVNwcml0ZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBjaXR5UmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdG9ybVJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuXG4gICAgdGhpcy5jaXR5U3ByaXRlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5jaXR5U3ByaXRlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuY2l0eVJlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuY2l0eVNwcml0ZS5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvY2l0eV9iZWFjb24ucG5nJztcblxuICAgIHRoaXMuc3Rvcm1TcHJpdGUgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLnN0b3JtU3ByaXRlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc3Rvcm1SZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLnN0b3JtU3ByaXRlLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9zdG9ybV9jZWxsLnBuZyc7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IFJhZGFyTGF5b3V0IHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3Qgd2lkdGggPSBNYXRoLm1heCgyMDAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIGNvbnN0IGhlaWdodCA9IE1hdGgubWF4KDIwMCwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCkpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3Iod2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihoZWlnaHQgKiB0aGlzLmRwcik7XG5cbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KTtcbiAgICBjb25zdCBtYXJnaW4gPSBNYXRoLm1heCgyMiwgTWF0aC5taW4oMzgsIG1pbkRpbSAqIDAuMDY1KSk7XG4gICAgY29uc3QgcmFkaXVzUHggPSBNYXRoLm1heCg4MCwgbWluRGltICogMC41IC0gbWFyZ2luKTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgd2lkdGgsXG4gICAgICBoZWlnaHQsXG4gICAgICBjZW50ZXJYOiB3aWR0aCAqIDAuNSxcbiAgICAgIGNlbnRlclk6IGhlaWdodCAqIDAuNSxcbiAgICAgIHJhZGl1c1B4LFxuICAgICAgdW5pdFB4OiByYWRpdXNQeCAvIDEwLFxuICAgIH07XG4gICAgcmV0dXJuIHRoaXMubGF5b3V0O1xuICB9XG5cbiAgcHVibGljIGdldExheW91dCgpOiBSYWRhckxheW91dCB7XG4gICAgcmV0dXJuIHRoaXMubGF5b3V0O1xuICB9XG5cbiAgcHVibGljIGdyaWRUb1NjcmVlbih4OiBudW1iZXIsIHk6IG51bWJlcik6IHsgc3g6IG51bWJlcjsgc3k6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgc3g6IHRoaXMubGF5b3V0LmNlbnRlclggKyB4ICogdGhpcy5sYXlvdXQudW5pdFB4LFxuICAgICAgc3k6IHRoaXMubGF5b3V0LmNlbnRlclkgLSB5ICogdGhpcy5sYXlvdXQudW5pdFB4LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2NyZWVuVG9HcmlkKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSB0aGlzLmxheW91dC5jZW50ZXJYKSAvIHRoaXMubGF5b3V0LnVuaXRQeCxcbiAgICAgIHk6ICh0aGlzLmxheW91dC5jZW50ZXJZIC0gc3kpIC8gdGhpcy5sYXlvdXQudW5pdFB4LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgY2VudGVyWCwgY2VudGVyWSwgcmFkaXVzUHgsIHVuaXRQeCB9ID0gdGhpcy5sYXlvdXQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgLy8gU3VidGxlIGNhbWVyYSBzaGFrZSBvbiBvdmVybG9hZCBvciBvdmVyLWluZmxhdGlvblxuICAgIGlmIChzdGF0ZS5zaGFrZUludGVuc2l0eSA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IG1hZyA9IHN0YXRlLnNoYWtlSW50ZW5zaXR5ICogNztcbiAgICAgIGNvbnN0IG94ID0gKE1hdGguc2luKHN0YXRlLnRpbWUgKiA1NykgKiAwLjYgKyBNYXRoLmNvcyhzdGF0ZS50aW1lICogOTEpICogMC40KSAqIG1hZztcbiAgICAgIGNvbnN0IG95ID0gKE1hdGguY29zKHN0YXRlLnRpbWUgKiA2MykgKiAwLjYgKyBNYXRoLnNpbihzdGF0ZS50aW1lICogODMpICogMC40KSAqIG1hZztcbiAgICAgIGN0eC50cmFuc2xhdGUob3gsIG95KTtcbiAgICB9XG5cbiAgICBjdHguY2xlYXJSZWN0KC0yMCwgLTIwLCB3aWR0aCArIDQwLCBoZWlnaHQgKyA0MCk7XG5cbiAgICAvLyAxLiBEZWVwIG9ic2lkaWFuIHJhZGFyIGRpc2MgYmFja2Ryb3BcbiAgICBjb25zdCBkaXNjR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjZW50ZXJYLCBjZW50ZXJZLCByYWRpdXNQeCAqIDAuMDUsIGNlbnRlclgsIGNlbnRlclksIHJhZGl1c1B4ICogMS4wNik7XG4gICAgZGlzY0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMDkyMjMwJyk7XG4gICAgZGlzY0dyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMDYxNTIwJyk7XG4gICAgZGlzY0dyYWQuYWRkQ29sb3JTdG9wKDAuOTIsICcjMDQwYzE1Jyk7XG4gICAgZGlzY0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDIwNzBkJyk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjZW50ZXJYLCBjZW50ZXJZLCByYWRpdXNQeCArIDEwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGRpc2NHcmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBPdXRlciBtZXRhbGxpYyBiZXplbFxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGNlbnRlclgsIGNlbnRlclksIHJhZGl1c1B4ICsgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNiwgMjMyLCAxNTIsIDAuMzQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBEZWdyZWUgdGljayBtYXJrcyBhcm91bmQgb3V0ZXIgYmV6ZWxcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2LCAyMzIsIDE1MiwgMC4yOCknO1xuICAgIGZvciAobGV0IGRlZyA9IDA7IGRlZyA8IDM2MDsgZGVnICs9IDE1KSB7XG4gICAgICBjb25zdCByYWQgPSAoZGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBpbm5lciA9IGRlZyAlIDQ1ID09PSAwID8gcmFkaXVzUHggKyAyIDogcmFkaXVzUHggKyA1O1xuICAgICAgY29uc3Qgb3V0ZXIgPSByYWRpdXNQeCArIDEwO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGRlZyAlIDkwID09PSAwID8gMiA6IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGNlbnRlclggKyBNYXRoLmNvcyhyYWQpICogaW5uZXIsIGNlbnRlclkgKyBNYXRoLnNpbihyYWQpICogaW5uZXIpO1xuICAgICAgY3R4LmxpbmVUbyhjZW50ZXJYICsgTWF0aC5jb3MocmFkKSAqIG91dGVyLCBjZW50ZXJZICsgTWF0aC5zaW4ocmFkKSAqIG91dGVyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENsaXAgaW50ZXJpb3Igb2YgcmFkYXIgc2NvcGUgZm9yIGdyaWQsIHN3ZWVwLCBkb21lcywgc3Rvcm1zXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjZW50ZXJYLCBjZW50ZXJZLCByYWRpdXNQeCArIDEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gMi4gQ29vcmRpbmF0ZSBHcmlkICgtMTAgdG8gKzEwKVxuICAgIHRoaXMuZHJhd0Nvb3JkaW5hdGVHcmlkKGN0eCwgY2VudGVyWCwgY2VudGVyWSwgcmFkaXVzUHgsIHVuaXRQeCk7XG5cbiAgICAvLyAzLiBDb25jZW50cmljIEVtZXJhbGQgUmFkYXIgUmluZ3MgKHIgPSAyLCA0LCA2LCA4LCAxMClcbiAgICB0aGlzLmRyYXdDb25jZW50cmljUmluZ3MoY3R4LCBjZW50ZXJYLCBjZW50ZXJZLCB1bml0UHgpO1xuXG4gICAgLy8gNC4gUm90YXRpbmcgUmFkYXIgU3dlZXAgUGhvc3Bob3IgQ29uZVxuICAgIHRoaXMuZHJhd1N3ZWVwQmVhbShjdHgsIGNlbnRlclgsIGNlbnRlclksIHJhZGl1c1B4LCBzdGF0ZS5zd2VlcEFuZ2xlKTtcblxuICAgIC8vIDUuIFN0YW5kYnkgLyBCYWNrZ3JvdW5kIENpdGllc1xuICAgIGZvciAoY29uc3QgY2l0eSBvZiBzdGF0ZS5zdGFuZGJ5Q2l0aWVzKSB7XG4gICAgICBjb25zdCBvY2N1cGllZCA9XG4gICAgICAgIHN0YXRlLnRocmVhdHMuc29tZSgodCkgPT4gdC5lcXVhdGlvbi5oID09PSBjaXR5LmggJiYgdC5lcXVhdGlvbi5rID09PSBjaXR5LmspIHx8XG4gICAgICAgIHN0YXRlLmRvbWVzLnNvbWUoKGQpID0+IGQuaCA9PT0gY2l0eS5oICYmIGQuayA9PT0gY2l0eS5rKTtcbiAgICAgIGlmICghb2NjdXBpZWQpIHtcbiAgICAgICAgdGhpcy5kcmF3U3RhbmRieUNpdHkoY3R4LCBjaXR5LmgsIGNpdHkuaywgY2l0eS5uYW1lKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBEZXBsb3llZCBTaGllbGQgRG9tZXNcbiAgICBmb3IgKGNvbnN0IGRvbWUgb2Ygc3RhdGUuZG9tZXMpIHtcbiAgICAgIHRoaXMuZHJhd1NoaWVsZERvbWUoY3R4LCBkb21lLCBzdGF0ZS50aW1lKTtcbiAgICB9XG5cbiAgICAvLyA3LiBSaXBwbGUgRWZmZWN0c1xuICAgIGZvciAoY29uc3QgcmlwcGxlIG9mIHN0YXRlLnJpcHBsZXMpIHtcbiAgICAgIHRoaXMuZHJhd1JpcHBsZShjdHgsIHJpcHBsZSk7XG4gICAgfVxuXG4gICAgLy8gOC4gQWN0aXZlIFRocmVhdGVuZWQgQ2l0aWVzICYgRXhwYW5kaW5nIFN0b3JtIEZyb250c1xuICAgIGZvciAoY29uc3QgdGhyZWF0IG9mIHN0YXRlLnRocmVhdHMpIHtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aHJlYXQuaWQgPT09IHN0YXRlLnNlbGVjdGVkVGhyZWF0SWQ7XG4gICAgICB0aGlzLmRyYXdUaHJlYXQoY3R4LCB0aHJlYXQsIGlzU2VsZWN0ZWQsIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIC8vIDkuIE92ZXItSW5mbGF0ZWQgRW5lcmd5LURyYWluaW5nIEJ1cnN0cyAoZS5nLiBmb3JnZXR0aW5nIHNxcnQocl4yKSlcbiAgICBmb3IgKGNvbnN0IGJ1cnN0IG9mIHN0YXRlLmJ1cnN0cykge1xuICAgICAgdGhpcy5kcmF3T3ZlckluZmxhdGVkQnVyc3QoY3R4LCBidXJzdCwgc3RhdGUudGltZSk7XG4gICAgfVxuXG4gICAgLy8gMTAuIFBsYXllciBJbnRlcmFjdGl2ZSBTaGllbGQgUHJldmlldyBDaXJjbGVcbiAgICB0aGlzLmRyYXdQbGF5ZXJQcmV2aWV3KGN0eCwgc3RhdGUucGxheWVySCwgc3RhdGUucGxheWVySywgc3RhdGUucGxheWVyUiwgc3RhdGUuaXNEcmFnZ2luZywgc3RhdGUudGltZSk7XG5cbiAgICAvLyAxMS4gU3VidGxlIENSVCAvIFJhZGFyIFNjYW5saW5lcyAmIE92ZXJsb2FkIEdsaXRjaCBPdmVybGF5XG4gICAgaWYgKHN0YXRlLm92ZXJsb2FkRmxhc2ggPiAwLjAxKSB7XG4gICAgICB0aGlzLmRyYXdPdmVybG9hZEdsaXRjaChjdHgsIHdpZHRoLCBoZWlnaHQsIHN0YXRlLm92ZXJsb2FkRmxhc2gsIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIEVuZCBjbGlwXG5cbiAgICAvLyBPdXRlciBjcmlzcCByaW0gaGlnaGxpZ2h0XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY2VudGVyWCwgY2VudGVyWSwgcmFkaXVzUHggKyAxLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUub3ZlcmxvYWRGbGFzaCA+IDAuMVxuICAgICAgPyBgcmdiYSgyNTUsIDU5LCA5MiwgJHswLjQ1ICsgc3RhdGUub3ZlcmxvYWRGbGFzaCAqIDAuNX0pYFxuICAgICAgOiAncmdiYSgxNiwgMjMyLCAxNTIsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEF4aXMgZW5kIGxhYmVscyAoWCwgWSkganVzdCBvdXRzaWRlIHRoZSBjaXJjbGUgcmltIGZvciBpbnN0YW50IGxlZ2liaWxpdHlcbiAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLm1heCgxMSwgTWF0aC5taW4oMTQsIHVuaXRQeCAqIDAuNTIpKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzOGU4ZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCcrWCcsIGNlbnRlclggKyByYWRpdXNQeCArIDE4LCBjZW50ZXJZKTtcbiAgICBjdHguZmlsbFRleHQoJ1x1MjIxMlgnLCBjZW50ZXJYIC0gcmFkaXVzUHggLSAxOCwgY2VudGVyWSk7XG4gICAgY3R4LmZpbGxUZXh0KCcrWScsIGNlbnRlclgsIGNlbnRlclkgLSByYWRpdXNQeCAtIDE2KTtcbiAgICBjdHguZmlsbFRleHQoJ1x1MjIxMlknLCBjZW50ZXJYLCBjZW50ZXJZICsgcmFkaXVzUHggKyAxNik7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29vcmRpbmF0ZUdyaWQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1c1B4OiBudW1iZXIsXG4gICAgdW5pdFB4OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gTWlub3IgJiBtYWpvciBncmlkIGxpbmVzXG4gICAgZm9yIChsZXQgaSA9IC0xMDsgaSA8PSAxMDsgaSsrKSB7XG4gICAgICBpZiAoaSA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBpc01ham9yID0gaSAlIDUgPT09IDA7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc01ham9yID8gJ3JnYmEoMTYsIDIzMiwgMTUyLCAwLjIyKScgOiAncmdiYSgxNiwgMjMyLCAxNTIsIDAuMDg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNNYWpvciA/IDEuMSA6IDAuNzU7XG5cbiAgICAgIGNvbnN0IHhQb3MgPSBjeCArIGkgKiB1bml0UHg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHhQb3MsIGN5IC0gcmFkaXVzUHgpO1xuICAgICAgY3R4LmxpbmVUbyh4UG9zLCBjeSArIHJhZGl1c1B4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY29uc3QgeVBvcyA9IGN5IC0gaSAqIHVuaXRQeDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSByYWRpdXNQeCwgeVBvcyk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgcmFkaXVzUHgsIHlQb3MpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIE1haW4gWCBhbmQgWSBBeGVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTYsIDIzMiwgMTUyLCAwLjU4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIHJhZGl1c1B4LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIHJhZGl1c1B4LCBjeSk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kgLSByYWRpdXNQeCk7XG4gICAgY3R4LmxpbmVUbyhjeCwgY3kgKyByYWRpdXNQeCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ29vcmRpbmF0ZSB0aWNrIG1hcmtzICYgbnVtZXJpYyBsYWJlbHNcbiAgICBjb25zdCBsYWJlbEZvbnRQeCA9IE1hdGgubWF4KDksIE1hdGgubWluKDExLCBNYXRoLmZsb29yKHVuaXRQeCAqIDAuNDIpKSk7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7bGFiZWxGb250UHh9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2MCwgMjQwLCAyMTIsIDAuNzgpJztcblxuICAgIGZvciAobGV0IGkgPSAtODsgaSA8PSA4OyBpICs9IDIpIHtcbiAgICAgIGlmIChpID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHhQb3MgPSBjeCArIGkgKiB1bml0UHg7XG4gICAgICBjb25zdCB5UG9zID0gY3kgLSBpICogdW5pdFB4O1xuXG4gICAgICAvLyBYIHRpY2tzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNiwgMjMyLCAxNTIsIDAuNzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHhQb3MsIGN5IC0gMy41KTtcbiAgICAgIGN0eC5saW5lVG8oeFBvcywgY3kgKyAzLjUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgICBjdHguZmlsbFRleHQoU3RyaW5nKGkpLCB4UG9zLCBjeSArIDUpO1xuXG4gICAgICAvLyBZIHRpY2tzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4IC0gMy41LCB5UG9zKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyAzLjUsIHlQb3MpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChTdHJpbmcoaSksIGN4IC0gNiwgeVBvcyk7XG4gICAgfVxuXG4gICAgLy8gT3JpZ2luIGxhYmVsXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NiwgMjMyLCAyNTUsIDAuODUpJztcbiAgICBjdHguZmlsbFRleHQoJzAnLCBjeCAtIDUsIGN5ICsgNCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb25jZW50cmljUmluZ3MoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHVuaXRQeDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGZvciAobGV0IHIgPSAyOyByIDw9IDEwOyByICs9IDIpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByICogdW5pdFB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByID09PSAxMCA/ICdyZ2JhKDE2LCAyMzIsIDE1MiwgMC4zNCknIDogJ3JnYmEoMTYsIDIzMiwgMTUyLCAwLjE2KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gciAlIDQgPT09IDAgPyAxLjE1IDogMC44NTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChyICUgNCA9PT0gMCA/IFtdIDogWzQsIDRdKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N3ZWVwQmVhbShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcmFkaXVzUHg6IG51bWJlcixcbiAgICBzd2VlcEFuZ2xlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gRHJhdyB0cmFpbGluZyB3ZWRnZSBpbiAxNiBzbW9vdGggc2xpY2VzIGZvciB1bml2ZXJzYWwgYnJvd3NlciBzdXBwb3J0XG4gICAgY29uc3QgdHJhaWxTcGFuID0gMC42ODsgLy8gcmFkaWFucyAofjM5IGRlZylcbiAgICBjb25zdCBzdGVwcyA9IDE2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdDAgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCB0MSA9IChpICsgMSkgLyBzdGVwcztcbiAgICAgIGNvbnN0IGEwID0gc3dlZXBBbmdsZSAtIHRyYWlsU3BhbiAqICgxIC0gdDApO1xuICAgICAgY29uc3QgYTEgPSBzd2VlcEFuZ2xlIC0gdHJhaWxTcGFuICogKDEgLSB0MSk7XG4gICAgICBjb25zdCBhbHBoYSA9IHQxICogdDEgKiAwLjE4O1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzUHgsIGEwLCBhMSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTYsIDIzMiwgMTUyLCAke2FscGhhLnRvRml4ZWQoNCl9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIExlYWRpbmcgYnJpZ2h0IHN3ZWVwIG5lZWRsZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKHN3ZWVwQW5nbGUpICogcmFkaXVzUHgsIGN5ICsgTWF0aC5zaW4oc3dlZXBBbmdsZSkgKiByYWRpdXNQeCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoODQsIDI1NSwgMTk4LCAwLjkpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzEwZTg5OCc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhbmRieUNpdHkoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGg6IG51bWJlciwgazogbnVtYmVyLCBuYW1lOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB7IHN4LCBzeSB9ID0gdGhpcy5ncmlkVG9TY3JlZW4oaCwgayk7XG4gICAgY29uc3Qgc2l6ZSA9IE1hdGgubWF4KDE2LCB0aGlzLmxheW91dC51bml0UHggKiAwLjc4KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMzQ7XG4gICAgaWYgKHRoaXMuY2l0eVJlYWR5KSB7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuY2l0eVNwcml0ZSwgc3ggLSBzaXplICogMC41LCBzeSAtIHNpemUgKiAwLjUsIHNpemUsIHNpemUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMTBlODk4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5mb250ID0gYDcwMCA5cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2FjNWIwJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dChuYW1lLCBzeCwgc3kgKyBzaXplICogMC41Mik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NoaWVsZERvbWUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGRvbWU6IFNoaWVsZERvbWUsIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgc3gsIHN5IH0gPSB0aGlzLmdyaWRUb1NjcmVlbihkb21lLmgsIGRvbWUuayk7XG4gICAgY29uc3QgYW5pbVNjYWxlID0gTWF0aC5taW4oMSwgZG9tZS5kZXBsb3lBbmltKTtcbiAgICBjb25zdCBlYXNlZCA9IDEgLSBNYXRoLnBvdygxIC0gYW5pbVNjYWxlLCAzKTtcbiAgICBjb25zdCByUHggPSBkb21lLnIgKiB0aGlzLmxheW91dC51bml0UHggKiBlYXNlZDtcbiAgICBjb25zdCBmYWRlID0gZG9tZS5hZ2UgPiA5ID8gTWF0aC5tYXgoMC4yOCwgMSAtIChkb21lLmFnZSAtIDkpICogMC4wOCkgOiAxO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBmYWRlO1xuXG4gICAgLy8gVHJhbnNsdWNlbnQgY3lhbi9lbWVyYWxkIGRvbWUgZmlsbFxuICAgIGNvbnN0IGRvbWVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN4LCBzeSwgclB4ICogMC4xLCBzeCwgc3ksIE1hdGgubWF4KDEsIHJQeCkpO1xuICAgIGRvbWVHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMjMyLCAyNTUsIDAuMDgpJyk7XG4gICAgZG9tZUdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICdyZ2JhKDE2LCAyMzIsIDE1MiwgMC4xNiknKTtcbiAgICBkb21lR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDIzMiwgMjU1LCAwLjM0KScpO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3gsIHN5LCByUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZG9tZUdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEdsb3dpbmcgc2hpZWxkIHJpbVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN4LCBzeSwgclB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOGU4ZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyMxMGU4OTgnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIEFuaW1hdGVkIGlubmVyIHRlbGVtZXRyeSByaW5nXG4gICAgY29uc3QgcHVsc2VSID0gclB4ICogKDAuODYgKyAwLjA0ICogTWF0aC5zaW4odGltZSAqIDMgKyBkb21lLmlkKSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3gsIHN5LCBNYXRoLm1heCgyLCBwdWxzZVIpLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTYsIDIzMiwgMTUyLCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA1XSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBQcm90ZWN0ZWQgY2l0eSBiZWFjb24gaWNvbiBhdCBjZW50ZXJcbiAgICBjb25zdCBpY29uU2l6ZSA9IE1hdGgubWF4KDIyLCB0aGlzLmxheW91dC51bml0UHggKiAwLjk1KTtcbiAgICBpZiAodGhpcy5jaXR5UmVhZHkpIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5jaXR5U3ByaXRlLCBzeCAtIGljb25TaXplICogMC41LCBzeSAtIGljb25TaXplICogMC41LCBpY29uU2l6ZSwgaWNvblNpemUpO1xuICAgIH1cblxuICAgIC8vIExhYmVsXG4gICAgY3R4LmZvbnQgPSBgNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYzRmZmYwJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dChgJHtkb21lLmNpdHlOYW1lfSAoJHtkb21lLmh9LCR7ZG9tZS5rfSkgcj0ke2RvbWUucn1gLCBzeCwgc3kgKyBpY29uU2l6ZSAqIDAuNTQpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RocmVhdChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGhyZWF0OiBUaHJlYXQsIGlzU2VsZWN0ZWQ6IGJvb2xlYW4sIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgaCwgaywgciB9ID0gdGhyZWF0LmVxdWF0aW9uO1xuICAgIGNvbnN0IHsgc3gsIHN5IH0gPSB0aGlzLmdyaWRUb1NjcmVlbihoLCBrKTtcbiAgICBjb25zdCB1bml0UHggPSB0aGlzLmxheW91dC51bml0UHg7XG5cbiAgICAvLyBJbGx1bWluYXRpb24gZnJvbSByYWRhciBzd2VlcCBtYWtlcyBoaWRkZW4vZGltIHN0b3JtIGNlbGxzIGJsYXplIGJyaWdodGx5XG4gICAgY29uc3QgdmlzID0gMC40MiArIDAuNTggKiB0aHJlYXQuaWxsdW1pbmF0aW9uO1xuICAgIGNvbnN0IHVyZ2VudCA9IHRocmVhdC5wcm9ncmVzcyA+IDAuNztcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyAxLiBFeHBhbmRpbmcgU3Rvcm0gRnJvbnQgQ2lyY2xlIChncm93cyBsYXJnZXIgb3ZlciB0aW1lIHRvd2FyZCBicmVhY2gpXG4gICAgY29uc3Qgc3Rvcm1SYWRpdXNQeCA9IE1hdGgubWF4KHVuaXRQeCAqIDAuNTUsICgwLjI4ICsgdGhyZWF0LnByb2dyZXNzICogMC45MikgKiByICogdW5pdFB4KTtcbiAgICBjb25zdCBmcm9udEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3gsIHN5LCBzdG9ybVJhZGl1c1B4ICogMC4yNSwgc3gsIHN5LCBzdG9ybVJhZGl1c1B4KTtcbiAgICBmcm9udEdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgNTksIDkyLCAkeygwLjA0ICogdmlzKS50b0ZpeGVkKDMpfSlgKTtcbiAgICBmcm9udEdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsIGByZ2JhKDI1NSwgOTIsIDU2LCAkeygwLjE0ICogdmlzKS50b0ZpeGVkKDMpfSlgKTtcbiAgICBmcm9udEdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI1NSwgNTksIDkyLCAkeygwLjM2ICogdmlzKS50b0ZpeGVkKDMpfSlgKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN4LCBzeSwgc3Rvcm1SYWRpdXNQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmcm9udEdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN4LCBzeSwgc3Rvcm1SYWRpdXNQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHVyZ2VudFxuICAgICAgPyBgcmdiYSgyNTUsIDU5LCA5MiwgJHsoMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aW1lICogMTIpKS50b0ZpeGVkKDMpfSlgXG4gICAgICA6IGByZ2JhKDI1NSwgMTQwLCA0OCwgJHsoMC40NSArIDAuNDUgKiB0aHJlYXQuaWxsdW1pbmF0aW9uKS50b0ZpeGVkKDMpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi40IDogMS43O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNV0pO1xuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aW1lICogMjQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyAyLiBTd2lybGluZyBTdG9ybSBDZWxsIEljb25zIG9yYml0aW5nIHRoZSBleHBhbmRpbmcgc3Rvcm0gZnJvbnRcbiAgICBjb25zdCBzdG9ybUljb25TaXplID0gTWF0aC5tYXgoMjIsIHVuaXRQeCAqIDEuMDUpO1xuICAgIGNvbnN0IGNlbGxDb3VudCA9IDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZWxsQ291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgb3JiaXRBbmdsZSA9IHRpbWUgKiAwLjg1ICsgdGhyZWF0LmlkICogMS43ICsgaSAqIE1hdGguUEk7XG4gICAgICBjb25zdCBjeCA9IHN4ICsgTWF0aC5jb3Mob3JiaXRBbmdsZSkgKiBzdG9ybVJhZGl1c1B4O1xuICAgICAgY29uc3QgY3kgPSBzeSArIE1hdGguc2luKG9yYml0QW5nbGUpICogc3Rvcm1SYWRpdXNQeDtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgIGN0eC5yb3RhdGUoLXRpbWUgKiAyLjIpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC40NSArIDAuNTUgKiB0aHJlYXQuaWxsdW1pbmF0aW9uO1xuICAgICAgaWYgKHRoaXMuc3Rvcm1SZWFkeSkge1xuICAgICAgICBjdHguZHJhd0ltYWdlKHRoaXMuc3Rvcm1TcHJpdGUsIC1zdG9ybUljb25TaXplICogMC41LCAtc3Rvcm1JY29uU2l6ZSAqIDAuNSwgc3Rvcm1JY29uU2l6ZSwgc3Rvcm1JY29uU2l6ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjNiNWMnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBUYXJnZXQgQ2l0eSBIdWIgYXQgKGgsIGspIFx1MjAxNCBmbGlja2VycyBkYXJrIGlmIGJsYWNrb3V0VGltZXIgPiAwXG4gICAgY29uc3QgY2l0eVNpemUgPSBNYXRoLm1heCgyNCwgdW5pdFB4ICogMS4wMik7XG4gICAgY29uc3QgYmxhY2tvdXRGbGlja2VyID0gdGhyZWF0LmJsYWNrb3V0VGltZXIgPiAwICYmIE1hdGguc2luKHRpbWUgKiAzNikgPiAwO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBibGFja291dEZsaWNrZXIgPyAwLjE4IDogMC45MjtcbiAgICBpZiAodGhpcy5jaXR5UmVhZHkpIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5jaXR5U3ByaXRlLCBzeCAtIGNpdHlTaXplICogMC41LCBzeSAtIGNpdHlTaXplICogMC41LCBjaXR5U2l6ZSwgY2l0eVNpemUpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gVGFyZ2V0IHJldGljbGUgYnJhY2tldHMgZm9yIHNlbGVjdGVkIHRocmVhdFxuICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICBjb25zdCBiID0gY2l0eVNpemUgKiAwLjY4ICsgTWF0aC5zaW4odGltZSAqIDUpICogMjtcbiAgICAgIGNvbnN0IGFybSA9IDc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4ZThmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGNvbnN0IGNvcm5lcnMgPSBbXG4gICAgICAgIFstMSwgLTFdLFxuICAgICAgICBbMSwgLTFdLFxuICAgICAgICBbMSwgMV0sXG4gICAgICAgIFstMSwgMV0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBjb3JuZXJzKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzeCArIGR4ICogYiwgc3kgKyBkeSAqIChiIC0gYXJtKSk7XG4gICAgICAgIGN0eC5saW5lVG8oc3ggKyBkeCAqIGIsIHN5ICsgZHkgKiBiKTtcbiAgICAgICAgY3R4LmxpbmVUbyhzeCArIGR4ICogKGIgLSBhcm0pLCBzeSArIGR5ICogYik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaXR5IE5hbWUgVGFnICYgUHJvZ3Jlc3MgUmVhZG91dFxuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCh0aHJlYXQucHJvZ3Jlc3MgKiAxMDApKTtcbiAgICBjdHguZm9udCA9IGA3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjb25zdCB0YWcgPSBgJHt0aHJlYXQuY2l0eU5hbWV9IFx1MDBCNyAke3BjdH0lYDtcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0YWcpLndpZHRoICsgMTI7XG4gICAgY29uc3QgdGFnWSA9IHN5ICsgY2l0eVNpemUgKiAwLjYyO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzU2VsZWN0ZWQgPyAncmdiYSg2LCAyNiwgMzgsIDAuOSknIDogJ3JnYmEoMjAsIDgsIDE0LCAwLjg1KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdXJnZW50ID8gJyNmZjNiNWMnIDogaXNTZWxlY3RlZCA/ICcjMzhlOGZmJyA6ICcjZmZiMDIwJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChzeCAtIHR3ICogMC41LCB0YWdZLCB0dywgMTgsIDQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IHVyZ2VudCA/ICcjZmZkMGQ5JyA6ICcjZmZmZmZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0YWcsIHN4LCB0YWdZICsgOSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3ZlckluZmxhdGVkQnVyc3QoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGJ1cnN0OiBPdmVySW5mbGF0ZWRCdXJzdCwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKGJ1cnN0LmgsIGJ1cnN0LmspO1xuICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCBidXJzdC5hZ2UgLyBidXJzdC5kdXJhdGlvbik7XG4gICAgY29uc3QgZXhwYW5kID0gTWF0aC5taW4oMSwgYnVyc3QuYWdlICogNS4yKTtcbiAgICBjb25zdCBhbHBoYSA9ICgxIC0gdCkgKiAoMC43MiArIDAuMjggKiBNYXRoLnNpbih0aW1lICogMjgpKTtcbiAgICBjb25zdCByUHggPSBidXJzdC5yICogdGhpcy5sYXlvdXQudW5pdFB4ICogZXhwYW5kO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBhbHBoYSk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzeCwgc3ksIHJQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBidXJzdC5pc1Jvb3RNaXN0YWtlID8gJ3JnYmEoMjU1LCA1OSwgOTIsIDAuMjQpJyA6ICdyZ2JhKDI1NSwgMTc2LCAzMiwgMC4xOCknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBidXJzdC5pc1Jvb3RNaXN0YWtlID8gJyNmZjNiNWMnIDogJyNmZmIwMjAnO1xuICAgIGN0eC5saW5lV2lkdGggPSBidXJzdC5pc1Jvb3RNaXN0YWtlID8gNCA6IDIuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzEwLCA2XSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBXYXJuaW5nIGJhZGdlIG9mZnNldCBjbGVhcmx5IGF3YXkgZnJvbSB0aGUgcGxheWVyIGNvb3JkaW5hdGUgcGlsbFxuICAgIGNvbnN0IGxhYmVsWCA9IE1hdGgubWF4KHRoaXMubGF5b3V0LmNlbnRlclggLSB0aGlzLmxheW91dC5yYWRpdXNQeCAqIDAuNTgsIE1hdGgubWluKHRoaXMubGF5b3V0LmNlbnRlclggKyB0aGlzLmxheW91dC5yYWRpdXNQeCAqIDAuNTgsIHN4KSk7XG4gICAgY29uc3QgcmF3TGFiZWxZID0gc3kgLSA1MCA8IHRoaXMubGF5b3V0LmNlbnRlclkgLSB0aGlzLmxheW91dC5yYWRpdXNQeCArIDIwID8gc3kgKyA0NCA6IHN5IC0gNTA7XG4gICAgY29uc3QgbGFiZWxZID0gTWF0aC5tYXgodGhpcy5sYXlvdXQuY2VudGVyWSAtIHRoaXMubGF5b3V0LnJhZGl1c1B4ICogMC43MiwgTWF0aC5taW4odGhpcy5sYXlvdXQuY2VudGVyWSArIHRoaXMubGF5b3V0LnJhZGl1c1B4ICogMC43MiwgcmF3TGFiZWxZKSk7XG5cbiAgICBjdHguZm9udCA9IGA3MDAgMTNweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjb25zdCB0ZXh0VyA9IGN0eC5tZWFzdXJlVGV4dChidXJzdC5sYWJlbCkud2lkdGggKyAxODtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNDIsIDYsIDE1LCAwLjk0KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYnVyc3QuaXNSb290TWlzdGFrZSA/ICcjZmYzYjVjJyA6ICcjZmZiMDIwJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KGxhYmVsWCAtIHRleHRXICogMC41LCBsYWJlbFkgLSAxMywgdGV4dFcsIDI2LCA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTZlYSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoYnVyc3QubGFiZWwsIGxhYmVsWCwgbGFiZWxZKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaXBwbGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHJpcHBsZTogUmlwcGxlRWZmZWN0KTogdm9pZCB7XG4gICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHJpcHBsZS5oLCByaXBwbGUuayk7XG4gICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHJpcHBsZS5hZ2UgLyByaXBwbGUuZHVyYXRpb24pO1xuICAgIGNvbnN0IHJQeCA9IHJpcHBsZS5tYXhSICogdGhpcy5sYXlvdXQudW5pdFB4ICogKDAuMyArIDAuODUgKiB0KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIDEgLSB0KSAqIDAuNztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzeCwgc3ksIHJQeCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJpcHBsZS5jb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi41ICogKDEgLSB0KSArIDAuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BsYXllclByZXZpZXcoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgaDogbnVtYmVyLFxuICAgIGs6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgaXNEcmFnZ2luZzogYm9vbGVhbixcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKGgsIGspO1xuICAgIGNvbnN0IHJQeCA9IE1hdGgubWF4KDEsIHIpICogdGhpcy5sYXlvdXQudW5pdFB4O1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIFByZXZpZXcgY2lyY2xlIGZpbGwgJiBkYXNoZWQgcGVyaW1ldGVyXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3gsIHN5LCByUHgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaXNEcmFnZ2luZyA/ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC4xNCknIDogJ3JnYmEoMTYsIDIzMiwgMTUyLCAwLjA3KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN4LCBzeSwgclB4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNEcmFnZ2luZyA/ICcjMzhlOGZmJyA6ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC43OCknO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0RyYWdnaW5nID8gMi42IDogMS45O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aW1lICogMTg7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBSYWRpdXMgbWVhc3VyZW1lbnQgdmVjdG9yIGxpbmUgZnJvbSBjZW50ZXIgdG8gcmlnaHQgZWRnZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgY3R4LmxpbmVUbyhzeCArIHJQeCwgc3kpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2VudGVyIGNyb3NzaGFpciBkb3RcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzeCwgc3ksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4ZThmZic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzAzMTMxZCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb21wYWN0IGxpdmUgY29vcmRpbmF0ZSAmIHJhZGl1cyBwaWxsIG9uIHRoZSBjYW52YXNcbiAgICBjb25zdCBwaWxsVGV4dCA9IGAoJHtofSwgJHtrfSkgIHI9JHtyfWA7XG4gICAgY3R4LmZvbnQgPSBgNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY29uc3QgcHcgPSBjdHgubWVhc3VyZVRleHQocGlsbFRleHQpLndpZHRoICsgMTQ7XG4gICAgY29uc3QgcHggPSBNYXRoLm1heChcbiAgICAgIHRoaXMubGF5b3V0LmNlbnRlclggLSB0aGlzLmxheW91dC5yYWRpdXNQeCArIHB3ICogMC41ICsgNixcbiAgICAgIE1hdGgubWluKHRoaXMubGF5b3V0LmNlbnRlclggKyB0aGlzLmxheW91dC5yYWRpdXNQeCAtIHB3ICogMC41IC0gNiwgc3gpXG4gICAgKTtcbiAgICBjb25zdCBweSA9IHN5IC0gMjIgPCB0aGlzLmxheW91dC5jZW50ZXJZIC0gdGhpcy5sYXlvdXQucmFkaXVzUHggKyAxNCA/IHN5ICsgMjIgOiBzeSAtIDIyO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDE2LCAyNiwgMC45MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzRHJhZ2dpbmcgPyAnIzM4ZThmZicgOiAncmdiYSg1NiwgMjMyLCAyNTUsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHB4IC0gcHcgKiAwLjUsIHB5IC0gMTAsIHB3LCAyMCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNiNmY2ZmYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHBpbGxUZXh0LCBweCwgcHkpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd092ZXJsb2FkR2xpdGNoKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgaGVpZ2h0OiBudW1iZXIsXG4gICAgaW50ZW5zaXR5OiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMzgsIDc2LCAkeyhpbnRlbnNpdHkgKiAwLjE2KS50b0ZpeGVkKDMpfSlgO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIEhvcml6b250YWwgZ2xpdGNoIHNjYW4gYmFyc1xuICAgIGNvbnN0IGJhcnMgPSA2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmFyczsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gKChNYXRoLnNpbih0aW1lICogMjMgKyBpICogNy4xKSAqIDAuNSArIDAuNSkgKiBoZWlnaHQpIHwgMDtcbiAgICAgIGNvbnN0IGggPSAyICsgKGkgJSAzKSAqIDI7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCA3MCwgMTAwLCAkeyhpbnRlbnNpdHkgKiAwLjI1KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIHksIHdpZHRoLCBoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgV2F2ZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0lUWV9OQU1FUzogc3RyaW5nW10gPSBbXG4gICdOT1JUSFBPSU5UJyxcbiAgJ0hFTElPUyBCQVknLFxuICAnVkVSREFOVCcsXG4gICdTT0xBUklTJyxcbiAgJ0FFVEhFUklBJyxcbiAgJ0lST05DUkVTVCcsXG4gICdERUxUQSBQT1JUJyxcbiAgJ0NZR05VUycsXG4gICdNRVJJRElBTicsXG4gICdWQUxLWVJJRScsXG4gICdPUklPTiBIVUInLFxuICAnUE9MQVJJUycsXG4gICdLRVNUUkVMJyxcbiAgJ1pFTklUSCcsXG4gICdBVVJPUkEnLFxuICAnQ0FTQ0FERScsXG5dO1xuXG5leHBvcnQgY29uc3QgV0FWRVM6IFdhdmVDb25maWdbXSA9IFtcbiAge1xuICAgIHdhdmVOdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdTRUNUT1IgQ0FMSUJSQVRJT04nLFxuICAgIHN1YnRpdGxlOiAnU3RhbmRhcmQgRm9ybSBcdTAwQjcgUXVhZHJhbnQgSScsXG4gICAgdGhyZWF0Q291bnQ6IDMsXG4gICAgbWF4U2ltdWx0YW5lb3VzOiAxLFxuICAgIGZvcm1zOiBbJ3N0YW5kYXJkJ10sXG4gICAgYWxsb3dOZWdhdGl2ZUNlbnRlcjogZmFsc2UsXG4gICAgbWluUmFkaXVzOiAyLFxuICAgIG1heFJhZGl1czogNCxcbiAgICBzdG9ybUR1cmF0aW9uOiAzNCxcbiAgfSxcbiAge1xuICAgIHdhdmVOdW1iZXI6IDIsXG4gICAgdGl0bGU6ICdTSUdOLUZMSVAgU1FVQUxMJyxcbiAgICBzdWJ0aXRsZTogJ1N0YW5kYXJkIEZvcm0gXHUwMEI3IEFsbCBRdWFkcmFudHMnLFxuICAgIHRocmVhdENvdW50OiA0LFxuICAgIG1heFNpbXVsdGFuZW91czogMSxcbiAgICBmb3JtczogWydzdGFuZGFyZCddLFxuICAgIGFsbG93TmVnYXRpdmVDZW50ZXI6IHRydWUsXG4gICAgbWluUmFkaXVzOiAyLFxuICAgIG1heFJhZGl1czogNSxcbiAgICBzdG9ybUR1cmF0aW9uOiAzMixcbiAgfSxcbiAge1xuICAgIHdhdmVOdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdTSUdOQUwgSU5URVJGRVJFTkNFJyxcbiAgICBzdWJ0aXRsZTogJ1N0YW5kYXJkICYgR2VuZXJhbCBGb3JtJyxcbiAgICB0aHJlYXRDb3VudDogNCxcbiAgICBtYXhTaW11bHRhbmVvdXM6IDIsXG4gICAgZm9ybXM6IFsnc3RhbmRhcmQnLCAnZ2VuZXJhbCddLFxuICAgIGFsbG93TmVnYXRpdmVDZW50ZXI6IHRydWUsXG4gICAgbWluUmFkaXVzOiAyLFxuICAgIG1heFJhZGl1czogNSxcbiAgICBzdG9ybUR1cmF0aW9uOiAzOCxcbiAgfSxcbiAge1xuICAgIHdhdmVOdW1iZXI6IDQsXG4gICAgdGl0bGU6ICdTQ1JBTUJMRUQgRlJPTlRTJyxcbiAgICBzdWJ0aXRsZTogJ0dlbmVyYWwgRm9ybSBcdTAwQjcgQ29tcGxldGUgdGhlIFNxdWFyZScsXG4gICAgdGhyZWF0Q291bnQ6IDQsXG4gICAgbWF4U2ltdWx0YW5lb3VzOiAyLFxuICAgIGZvcm1zOiBbJ2dlbmVyYWwnXSxcbiAgICBhbGxvd05lZ2F0aXZlQ2VudGVyOiB0cnVlLFxuICAgIG1pblJhZGl1czogMixcbiAgICBtYXhSYWRpdXM6IDUsXG4gICAgc3Rvcm1EdXJhdGlvbjogNDIsXG4gIH0sXG4gIHtcbiAgICB3YXZlTnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnU1VQRVJDRUxMIENPTlZFUkdFTkNFJyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtSW50ZW5zaXR5IE1peGVkIFRyYW5zbWlzc2lvbnMnLFxuICAgIHRocmVhdENvdW50OiA1LFxuICAgIG1heFNpbXVsdGFuZW91czogMixcbiAgICBmb3JtczogWydzdGFuZGFyZCcsICdnZW5lcmFsJ10sXG4gICAgYWxsb3dOZWdhdGl2ZUNlbnRlcjogdHJ1ZSxcbiAgICBtaW5SYWRpdXM6IDMsXG4gICAgbWF4UmFkaXVzOiA2LFxuICAgIHN0b3JtRHVyYXRpb246IDM2LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgcmFkYXJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgZXZhbHVhdGVEZXBsb3ltZW50LCBnZW5lcmF0ZUVxdWF0aW9uLCBzY3JhbWJsZUVxdWF0aW9uSHRtbCB9IGZyb20gJy4vZXF1YXRpb25zJztcbmltcG9ydCB7IFJhZGFyUmVuZGVyZXIgfSBmcm9tICcuL3JhZGFyUmVuZGVyZXInO1xuaW1wb3J0IHR5cGUge1xuICBDaXJjbGVFcXVhdGlvbixcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE92ZXJJbmZsYXRlZEJ1cnN0LFxuICBSaXBwbGVFZmZlY3QsXG4gIFNjcmVlblN0YXRlLFxuICBTaGllbGREb21lLFxuICBUaHJlYXQsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ0lUWV9OQU1FUywgV0FWRVMgfSBmcm9tICcuL3dhdmVzJztcblxuY29uc3QgQkVTVF9TQ09SRV9LRVkgPSAnY2lyY2xlX3JhZGFyX2Jlc3Rfc2NvcmUnO1xuXG5jb25zdCBTVEFOREJZX0NJVElFUyA9IFtcbiAgeyBoOiAtNiwgazogNSwgbmFtZTogJ1ZBTkdVQVJEJyB9LFxuICB7IGg6IDcsIGs6IDQsIG5hbWU6ICdFQVNUR0FURScgfSxcbiAgeyBoOiAtNSwgazogLTYsIG5hbWU6ICdTT1VUSFBPUlQnIH0sXG4gIHsgaDogNiwgazogLTUsIG5hbWU6ICdDQUxERVJBJyB9LFxuXTtcblxuY2xhc3MgQ2lyY2xlUmFkYXJHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBSYWRhclJlbmRlcmVyO1xuXG4gIC8vIERPTSBFbGVtZW50c1xuICBwcml2YXRlIGh1ZFdhdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdhdmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEludGVncml0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaW50ZWdyaXR5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRW5lcmd5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbmVyZ3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ludGVncml0eS1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5lcmd5RmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmVyZ3ktZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xvc2VIZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1oZWxwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3YXZlVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2F2ZS10b2FzdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsb2FkQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsb2FkLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZm9ybUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zvcm0tYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aHJlYXRMaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGhyZWF0LWxpc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlcXVhdGlvbkNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXF1YXRpb24tY2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhcmdldENpdHlOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1jaXR5LW5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0YXJnZXRVcmdlbmN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC11cmdlbmN5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXF1YXRpb25EaXNwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxdWF0aW9uLWRpc3BsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWNvZGVyQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlY29kZXItYm94JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVjb2RlclRvZ2dsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWNvZGVyLXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGRlY29kZXJTdGVwc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlY29kZXItc3RlcHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcmV2aWV3U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmV2aWV3LXN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGlucHV0SCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnB1dC1oJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBpbnB1dEsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5wdXQtaycpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5wdXRSID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lucHV0LXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGRlcGxveUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXBsb3ktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYm94JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLXRpcCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWxwT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWxwLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN1YnRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYmVzdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bVNvbHZlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc29sdmVkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtQWNjdXJhY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWFjY3VyYWN5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBHYW1lIFN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgc3dlZXBBbmdsZSA9IC1NYXRoLlBJICogMC41O1xuICBwcml2YXRlIGxhc3RSYWZNcyA9IDA7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHkgPSAxMDA7XG4gIHByaXZhdGUgZW5lcmd5ID0gMTAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgc29sdmVkQ291bnQgPSAwO1xuICBwcml2YXRlIHRvdGFsQXR0ZW1wdHMgPSAwO1xuXG4gIHByaXZhdGUgd2F2ZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSB3YXZlU3Bhd25lZCA9IDA7XG4gIHByaXZhdGUgd2F2ZVNvbHZlZCA9IDA7XG4gIHByaXZhdGUgc3Bhd25Db29sZG93biA9IDA7XG4gIHByaXZhdGUgbmV4dFRocmVhdElkID0gMTtcbiAgcHJpdmF0ZSBuZXh0RG9tZUlkID0gMTtcbiAgcHJpdmF0ZSBjaXR5UG9vbElkeCA9IDA7XG5cbiAgcHJpdmF0ZSB0aHJlYXRzOiBUaHJlYXRbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkVGhyZWF0SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRvbWVzOiBTaGllbGREb21lW10gPSBbXTtcbiAgcHJpdmF0ZSBidXJzdHM6IE92ZXJJbmZsYXRlZEJ1cnN0W10gPSBbXTtcbiAgcHJpdmF0ZSByaXBwbGVzOiBSaXBwbGVFZmZlY3RbXSA9IFtdO1xuXG4gIC8vIFBsYXllciBTaGllbGQgQ3Vyc29yXG4gIHByaXZhdGUgcGxheWVySCA9IDA7XG4gIHByaXZhdGUgcGxheWVySyA9IDA7XG4gIHByaXZhdGUgcGxheWVyUiA9IDM7XG5cbiAgLy8gUG9pbnRlciBEcmFnIFN0YXRlXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFB4ID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgYWN0aXZlUG9pbnRlcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBKdWljZSAvIE92ZXJsb2FkXG4gIHByaXZhdGUgb3ZlcmxvYWRGbGFzaCA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIHdhdmVUb2FzdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgUmFkYXJSZW5kZXJlcih0aGlzLmNhbnZhcyk7XG5cbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5hZGQoJ3NjcmVlbi10aXRsZScpO1xuICAgIHRoaXMuaW5pdFBsYXRmb3JtQW5kQXVkaW8oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZURldmljZVRpcCgpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3luY0NvbnNvbGVJbnB1dHMoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIC8vIEtpY2sgb2ZmIGFuaW1hdGlvbiBsb29wIG9uY2UgZm9udHMgYXJlIHJlYWR5IChvciBpbW1lZGlhdGVseSB3aXRoIGZhbGxiYWNrKVxuICAgIHZvaWQgZG9jdW1lbnQuZm9udHM/LnJlYWR5LnRoZW4oKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmxhc3RSYWZNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGxhdGZvcm1BbmRBdWRpbygpOiB2b2lkIHtcbiAgICB2b2lkIHJhZGFyQXVkaW8ucHJlbG9hZCgpO1xuICAgIHZvaWQgbG9hZFN0YXRlPG51bWJlcj4oQkVTVF9TQ09SRV9LRVksIDApLnRoZW4oKHZhbCkgPT4ge1xuICAgICAgaWYgKHR5cGVvZiB2YWwgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2YWwpKSB7XG4gICAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHZhbCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZVRpcCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmNvbnRyb2xUaXAudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnRHJhZyBvbiByYWRhciBncmlkIHRvIHNpemUgZG9tZSwgb3IgdGFwIFx1MjIxMiAvICsgYW5kIERlcGxveSdcbiAgICAgIDogJ0NsaWNrICYgZHJhZyBvbiByYWRhciBncmlkLCBvciBlbnRlciAoaCwgaywgcikgYW5kIHByZXNzIEVudGVyJztcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5oYW5kbGVLZXlEb3duKTtcblxuICAgIC8vIFRpdGxlICYgU3VtbWFyeSBDVEFzXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHJhZGFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHJhZGFyQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHJhZGFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHJhZGFyQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBIZWxwICYgTXV0ZSBidXR0b25zXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcmFkYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcmFkYXJBdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VIZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcmFkYXJBdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICByYWRhckF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICByYWRhckF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29uc29sZSBTdGVwcGVyIEJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnN0ZXAtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHJhZGFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgcmFkYXJBdWRpby5wbGF5KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgICBjb25zdCBwYXJhbSA9IGJ0bi5kYXRhc2V0LnBhcmFtIGFzICdoJyB8ICdrJyB8ICdyJztcbiAgICAgICAgY29uc3QgZGVsdGEgPSBOdW1iZXIoYnRuLmRhdGFzZXQuZGVsdGEgfHwgMCk7XG4gICAgICAgIHRoaXMuYWRqdXN0UGFyYW0ocGFyYW0sIGRlbHRhKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gRGlyZWN0IG51bWVyaWMgaW5wdXRzXG4gICAgY29uc3Qgb25JbnB1dENoYW5nZSA9ICgpID0+IHtcbiAgICAgIGNvbnN0IGggPSB0aGlzLmNsYW1wSW50KE51bWJlcih0aGlzLmlucHV0SC52YWx1ZSksIC0xMCwgMTAsIHRoaXMucGxheWVySCk7XG4gICAgICBjb25zdCBrID0gdGhpcy5jbGFtcEludChOdW1iZXIodGhpcy5pbnB1dEsudmFsdWUpLCAtMTAsIDEwLCB0aGlzLnBsYXllckspO1xuICAgICAgY29uc3QgciA9IHRoaXMuY2xhbXBJbnQoTnVtYmVyKHRoaXMuaW5wdXRSLnZhbHVlKSwgMSwgNTAsIHRoaXMucGxheWVyUik7XG4gICAgICB0aGlzLnBsYXllckggPSBoO1xuICAgICAgdGhpcy5wbGF5ZXJLID0gaztcbiAgICAgIHRoaXMucGxheWVyUiA9IHI7XG4gICAgICB0aGlzLnVwZGF0ZVByZXZpZXdTdW1tYXJ5KCk7XG4gICAgfTtcbiAgICB0aGlzLmlucHV0SC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIG9uSW5wdXRDaGFuZ2UpO1xuICAgIHRoaXMuaW5wdXRLLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0Jywgb25JbnB1dENoYW5nZSk7XG4gICAgdGhpcy5pbnB1dFIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBvbklucHV0Q2hhbmdlKTtcblxuICAgIC8vIERlcGxveSBidXR0b25cbiAgICB0aGlzLmRlcGxveUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHJhZGFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuZGVwbG95U2hpZWxkKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDb21wbGV0aW5nLXRoZS1TcXVhcmUgaW50ZXJhY3RpdmUgZGVjb2RlciBidXR0b25cbiAgICB0aGlzLmRlY29kZXJUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICByYWRhckF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICByYWRhckF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBjb25zdCB0aHJlYXQgPSB0aGlzLmdldFNlbGVjdGVkVGhyZWF0KCk7XG4gICAgICBpZiAoIXRocmVhdCB8fCB0aHJlYXQuZXF1YXRpb24uZm9ybSAhPT0gJ2dlbmVyYWwnKSByZXR1cm47XG4gICAgICBpZiAodGhyZWF0LmRlY29kZXJTdGVwIDwgMykge1xuICAgICAgICB0aHJlYXQuZGVjb2RlclN0ZXAgKz0gMTtcbiAgICAgICAgdGhpcy5yZW5kZXJFcXVhdGlvbkNhcmQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIENhbnZhcyBQb2ludGVyIENsaWNrICYgRHJhZ1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5oYW5kbGVQb2ludGVyRG93bik7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgcmFkYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBhY3RpdmVUYWcgPSAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCBhcyBIVE1MRWxlbWVudCB8IG51bGwpPy50YWdOYW1lO1xuICAgIGNvbnN0IGlzVHlwaW5nSW5JbnB1dCA9IGFjdGl2ZVRhZyA9PT0gJ0lOUFVUJztcblxuICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgcmFkYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5kZXBsb3lTaGllbGQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoaXNUeXBpbmdJbklucHV0KSByZXR1cm47XG5cbiAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hZGp1c3RQYXJhbSgnaCcsIC0xKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmFkanVzdFBhcmFtKCdoJywgMSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93VXAnIHx8IGUua2V5ID09PSAndycgfHwgZS5rZXkgPT09ICdXJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hZGp1c3RQYXJhbSgnaycsIDEpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hZGp1c3RQYXJhbSgnaycsIC0xKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnKycgfHwgZS5rZXkgPT09ICc9JyB8fCBlLmtleSA9PT0gJ10nKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmFkanVzdFBhcmFtKCdyJywgMSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJy0nIHx8IGUua2V5ID09PSAnXycgfHwgZS5rZXkgPT09ICdbJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hZGp1c3RQYXJhbSgncicsIC0xKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnVGFiJyAmJiB0aGlzLnRocmVhdHMubGVuZ3RoID4gMSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3QgaWR4ID0gdGhpcy50aHJlYXRzLmZpbmRJbmRleCgodCkgPT4gdC5pZCA9PT0gdGhpcy5zZWxlY3RlZFRocmVhdElkKTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLnRocmVhdHNbKGlkeCArIDEpICUgdGhpcy50aHJlYXRzLmxlbmd0aF07XG4gICAgICBpZiAobmV4dCkgdGhpcy5zZWxlY3RUaHJlYXQobmV4dC5pZCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmRlcGxveVNoaWVsZCgpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJEb3duID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgcmFkYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBzeCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBzeSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IGdyaWQgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvR3JpZChzeCwgc3kpO1xuXG4gICAgY29uc3Qgc25hcHBlZEggPSB0aGlzLmNsYW1wSW50KE1hdGgucm91bmQoZ3JpZC54KSwgLTEwLCAxMCwgMCk7XG4gICAgY29uc3Qgc25hcHBlZEsgPSB0aGlzLmNsYW1wSW50KE1hdGgucm91bmQoZ3JpZC55KSwgLTEwLCAxMCwgMCk7XG5cbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgIHRoaXMuYWN0aXZlUG9pbnRlcklkID0gZS5wb2ludGVySWQ7XG4gICAgdGhpcy5kcmFnU3RhcnRQeCA9IHsgeDogc3gsIHk6IHN5IH07XG4gICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcblxuICAgIHRoaXMucGxheWVySCA9IHNuYXBwZWRIO1xuICAgIHRoaXMucGxheWVySyA9IHNuYXBwZWRLO1xuICAgIHRoaXMuc3luY0NvbnNvbGVJbnB1dHMoKTtcbiAgICByYWRhckF1ZGlvLnBsYXkoJ2NsaWNrJywgeyB2b2x1bWU6IDAuMzUgfSk7XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZSA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyB8fCBlLnBvaW50ZXJJZCAhPT0gdGhpcy5hY3RpdmVQb2ludGVySWQpIHJldHVybjtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3Qgc3ggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3Qgc3kgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICBjb25zdCBkaXN0UHggPSBNYXRoLmh5cG90KHN4IC0gdGhpcy5kcmFnU3RhcnRQeC54LCBzeSAtIHRoaXMuZHJhZ1N0YXJ0UHgueSk7XG5cbiAgICBpZiAoZGlzdFB4ID4gMTIpIHtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGdyaWQgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvR3JpZChzeCwgc3kpO1xuICAgICAgY29uc3QgcmF3UiA9IE1hdGguaHlwb3QoZ3JpZC54IC0gdGhpcy5wbGF5ZXJILCBncmlkLnkgLSB0aGlzLnBsYXllckspO1xuICAgICAgY29uc3Qgc25hcHBlZFIgPSB0aGlzLmNsYW1wSW50KE1hdGgucm91bmQocmF3UiksIDEsIDE0LCAxKTtcbiAgICAgIGlmIChzbmFwcGVkUiAhPT0gdGhpcy5wbGF5ZXJSKSB7XG4gICAgICAgIHRoaXMucGxheWVyUiA9IHNuYXBwZWRSO1xuICAgICAgICB0aGlzLnN5bmNDb25zb2xlSW5wdXRzKCk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlclVwID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5pc0RyYWdnaW5nIHx8IGUucG9pbnRlcklkICE9PSB0aGlzLmFjdGl2ZVBvaW50ZXJJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGRpZERyYWcgPSB0aGlzLmRyYWdNb3ZlZDtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZVBvaW50ZXJJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcblxuICAgIGlmIChkaWREcmFnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLmRlcGxveVNoaWVsZCgpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIGNsYW1wSW50KHZhbDogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIsIGZhbGxiYWNrOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGlmICghTnVtYmVyLmlzRmluaXRlKHZhbCkpIHJldHVybiBmYWxsYmFjaztcbiAgICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIE1hdGgucm91bmQodmFsKSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RQYXJhbShwYXJhbTogJ2gnIHwgJ2snIHwgJ3InLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHBhcmFtID09PSAnaCcpIHtcbiAgICAgIHRoaXMucGxheWVySCA9IHRoaXMuY2xhbXBJbnQodGhpcy5wbGF5ZXJIICsgZGVsdGEsIC0xMCwgMTAsIDApO1xuICAgIH0gZWxzZSBpZiAocGFyYW0gPT09ICdrJykge1xuICAgICAgdGhpcy5wbGF5ZXJLID0gdGhpcy5jbGFtcEludCh0aGlzLnBsYXllcksgKyBkZWx0YSwgLTEwLCAxMCwgMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheWVyUiA9IHRoaXMuY2xhbXBJbnQodGhpcy5wbGF5ZXJSICsgZGVsdGEsIDEsIDUwLCAxKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jQ29uc29sZUlucHV0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQ29uc29sZUlucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0SC52YWx1ZSA9IFN0cmluZyh0aGlzLnBsYXllckgpO1xuICAgIHRoaXMuaW5wdXRLLnZhbHVlID0gU3RyaW5nKHRoaXMucGxheWVySyk7XG4gICAgdGhpcy5pbnB1dFIudmFsdWUgPSBTdHJpbmcodGhpcy5wbGF5ZXJSKTtcbiAgICB0aGlzLnVwZGF0ZVByZXZpZXdTdW1tYXJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVByZXZpZXdTdW1tYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMucHJldmlld1N1bW1hcnkudGV4dENvbnRlbnQgPSBgKCR7dGhpcy5wbGF5ZXJIfSwgJHt0aGlzLnBsYXllckt9KSBcdTAwQjcgcj0ke3RoaXMucGxheWVyUn1gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHJhZGFyQXVkaW8uaXNNdXRlZCgpID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gMTAwO1xuICAgIHRoaXMuZW5lcmd5ID0gMTAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnNvbHZlZENvdW50ID0gMDtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMud2F2ZUluZGV4ID0gMDtcbiAgICB0aGlzLndhdmVTcGF3bmVkID0gMDtcbiAgICB0aGlzLndhdmVTb2x2ZWQgPSAwO1xuICAgIHRoaXMuc3Bhd25Db29sZG93biA9IDAuMjU7XG4gICAgdGhpcy50aHJlYXRzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFRocmVhdElkID0gbnVsbDtcbiAgICB0aGlzLmRvbWVzID0gW107XG4gICAgdGhpcy5idXJzdHMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLm92ZXJsb2FkRmxhc2ggPSAwO1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMucGxheWVySCA9IDA7XG4gICAgdGhpcy5wbGF5ZXJLID0gMDtcbiAgICB0aGlzLnBsYXllclIgPSAzO1xuICAgIHRoaXMuc3luY0NvbnNvbGVJbnB1dHMoKTtcblxuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnc2NyZWVuLXRpdGxlJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhlbHBPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG5cbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgJ0RlY29kZSB0aGUgaW5jb21pbmcgY2lyY2xlIGVxdWF0aW9uIHRvIGZpbmQgY2VudGVyIDxzdHJvbmc+KGgsIGspPC9zdHJvbmc+IGFuZCByYWRpdXMgPHN0cm9uZz5yID0gXHUyMjFBclx1MDBCMjwvc3Ryb25nPi4nLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLmFubm91bmNlV2F2ZShXQVZFU1swXS53YXZlTnVtYmVyLCBgJHtXQVZFU1swXS50aXRsZX0gXHUwMEI3ICR7V0FWRVNbMF0uc3VidGl0bGV9YCk7XG4gICAgdGhpcy5zcGF3blRocmVhdEZvckN1cnJlbnRXYXZlKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGFubm91bmNlV2F2ZShudW06IG51bWJlciwgc3VidGl0bGU6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMud2F2ZVRvYXN0LnRleHRDb250ZW50ID0gYFdBVkUgJHtudW19IFx1MDBCNyAke3N1YnRpdGxlfWA7XG4gICAgdGhpcy53YXZlVG9hc3QuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMud2F2ZVRvYXN0VGltZXIgPSAzLjI7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGhyZWF0Rm9yQ3VycmVudFdhdmUoKTogdm9pZCB7XG4gICAgY29uc3Qgd2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICBpZiAoIXdhdmUgfHwgdGhpcy53YXZlU3Bhd25lZCA+PSB3YXZlLnRocmVhdENvdW50KSByZXR1cm47XG5cbiAgICBjb25zdCBmb3JtID0gd2F2ZS5mb3Jtc1t0aGlzLndhdmVTcGF3bmVkICUgd2F2ZS5mb3Jtcy5sZW5ndGhdO1xuICAgIGNvbnN0IGF2b2lkID0gW1xuICAgICAgLi4udGhpcy50aHJlYXRzLm1hcCgodCkgPT4gKHsgaDogdC5lcXVhdGlvbi5oLCBrOiB0LmVxdWF0aW9uLmsgfSkpLFxuICAgICAgLi4udGhpcy5kb21lcy5zbGljZSgtMykubWFwKChkKSA9PiAoeyBoOiBkLmgsIGs6IGQuayB9KSksXG4gICAgXTtcblxuICAgIGNvbnN0IGVxdWF0aW9uID0gZ2VuZXJhdGVFcXVhdGlvbih7XG4gICAgICBmb3JtLFxuICAgICAgYWxsb3dOZWdhdGl2ZUNlbnRlcjogd2F2ZS5hbGxvd05lZ2F0aXZlQ2VudGVyLFxuICAgICAgbWluUmFkaXVzOiB3YXZlLm1pblJhZGl1cyxcbiAgICAgIG1heFJhZGl1czogd2F2ZS5tYXhSYWRpdXMsXG4gICAgICBhdm9pZENlbnRlcnM6IGF2b2lkLFxuICAgIH0pO1xuXG4gICAgY29uc3QgY2l0eU5hbWUgPSBDSVRZX05BTUVTW3RoaXMuY2l0eVBvb2xJZHggJSBDSVRZX05BTUVTLmxlbmd0aF07XG4gICAgdGhpcy5jaXR5UG9vbElkeCArPSAxO1xuXG4gICAgY29uc3QgdGhyZWF0OiBUaHJlYXQgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0VGhyZWF0SWQrKyxcbiAgICAgIGNpdHlOYW1lLFxuICAgICAgZXF1YXRpb24sXG4gICAgICBwcm9ncmVzczogMC4wNCxcbiAgICAgIGR1cmF0aW9uOiB3YXZlLnN0b3JtRHVyYXRpb24sXG4gICAgICBpbGx1bWluYXRpb246IDAuOSxcbiAgICAgIGF0dGVtcHRzOiAwLFxuICAgICAgZGVjb2RlclN0ZXA6IDAsXG4gICAgICBibGFja291dFRpbWVyOiAwLFxuICAgICAgc2NyYW1ibGVUaW1lcjogMCxcbiAgICB9O1xuXG4gICAgdGhpcy50aHJlYXRzLnB1c2godGhyZWF0KTtcbiAgICB0aGlzLndhdmVTcGF3bmVkICs9IDE7XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFRocmVhdElkID09PSBudWxsKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVGhyZWF0SWQgPSB0aHJlYXQuaWQ7XG4gICAgfVxuXG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgaDogZXF1YXRpb24uaCxcbiAgICAgIGs6IGVxdWF0aW9uLmssXG4gICAgICBtYXhSOiBlcXVhdGlvbi5yICogMS4xNSxcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjksXG4gICAgICBjb2xvcjogJyNmZmIwMjAnLFxuICAgIH0pO1xuXG4gICAgcmFkYXJBdWRpby5wbGF5KCdwaW5nJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgdGhpcy5yZW5kZXJUaHJlYXRMaXN0KCk7XG4gICAgdGhpcy5yZW5kZXJFcXVhdGlvbkNhcmQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RUaHJlYXQoaWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy50aHJlYXRzLnNvbWUoKHQpID0+IHQuaWQgPT09IGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRUaHJlYXRJZCA9IGlkO1xuICAgIHRoaXMucmVuZGVyVGhyZWF0TGlzdCgpO1xuICAgIHRoaXMucmVuZGVyRXF1YXRpb25DYXJkKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VsZWN0ZWRUaHJlYXQoKTogVGhyZWF0IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUaHJlYXRJZCA9PT0gbnVsbCkgcmV0dXJuIHRoaXMudGhyZWF0c1swXSA/PyBudWxsO1xuICAgIHJldHVybiB0aGlzLnRocmVhdHMuZmluZCgodCkgPT4gdC5pZCA9PT0gdGhpcy5zZWxlY3RlZFRocmVhdElkKSA/PyB0aGlzLnRocmVhdHNbMF0gPz8gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBkZXBsb3lTaGllbGQob3ZlcnJpZGVIPzogbnVtYmVyLCBvdmVycmlkZUs/OiBudW1iZXIsIG92ZXJyaWRlUj86IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgdGhyZWF0ID0gdGhpcy5nZXRTZWxlY3RlZFRocmVhdCgpO1xuICAgIGlmICghdGhyZWF0KSByZXR1cm47XG5cbiAgICBpZiAodHlwZW9mIG92ZXJyaWRlSCA9PT0gJ251bWJlcicpIHRoaXMucGxheWVySCA9IHRoaXMuY2xhbXBJbnQob3ZlcnJpZGVILCAtMTAsIDEwLCAwKTtcbiAgICBpZiAodHlwZW9mIG92ZXJyaWRlSyA9PT0gJ251bWJlcicpIHRoaXMucGxheWVySyA9IHRoaXMuY2xhbXBJbnQob3ZlcnJpZGVLLCAtMTAsIDEwLCAwKTtcbiAgICBpZiAodHlwZW9mIG92ZXJyaWRlUiA9PT0gJ251bWJlcicpIHRoaXMucGxheWVyUiA9IHRoaXMuY2xhbXBJbnQob3ZlcnJpZGVSLCAxLCA1MCwgMSk7XG4gICAgdGhpcy5zeW5jQ29uc29sZUlucHV0cygpO1xuXG4gICAgdGhpcy50b3RhbEF0dGVtcHRzICs9IDE7XG4gICAgdGhyZWF0LmF0dGVtcHRzICs9IDE7XG5cbiAgICBjb25zdCBldmFsUmVzdWx0ID0gZXZhbHVhdGVEZXBsb3ltZW50KHRocmVhdC5lcXVhdGlvbiwgdGhpcy5wbGF5ZXJILCB0aGlzLnBsYXllckssIHRoaXMucGxheWVyUik7XG5cbiAgICBpZiAoZXZhbFJlc3VsdC5jb3JyZWN0KSB7XG4gICAgICB0aGlzLmhhbmRsZUNvcnJlY3REZXBsb3ltZW50KHRocmVhdCwgZXZhbFJlc3VsdC5tZXNzYWdlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oYW5kbGVXcm9uZ0RlcGxveW1lbnQodGhyZWF0LCBldmFsUmVzdWx0KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29ycmVjdERlcGxveW1lbnQodGhyZWF0OiBUaHJlYXQsIG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHsgaCwgaywgciwgZm9ybSB9ID0gdGhyZWF0LmVxdWF0aW9uO1xuICAgIHRoaXMuc29sdmVkQ291bnQgKz0gMTtcbiAgICB0aGlzLndhdmVTb2x2ZWQgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuXG4gICAgY29uc3QgYmFzZVB0cyA9IGZvcm0gPT09ICdnZW5lcmFsJyA/IDIyMCA6IDE0MDtcbiAgICBjb25zdCBzcGVlZEJvbnVzID0gTWF0aC5yb3VuZCgoMSAtIHRocmVhdC5wcm9ncmVzcykgKiA4MCk7XG4gICAgY29uc3Qgbm9IaW50Qm9udXMgPSBmb3JtID09PSAnZ2VuZXJhbCcgJiYgdGhyZWF0LmRlY29kZXJTdGVwID09PSAwID8gNjAgOiAwO1xuICAgIGNvbnN0IGZpcnN0VHJ5Qm9udXMgPSB0aHJlYXQuYXR0ZW1wdHMgPT09IDEgPyA0MCA6IDA7XG4gICAgY29uc3QgbXVsdGlwbGllciA9IE1hdGgubWluKDQsIDEgKyBNYXRoLmZsb29yKCh0aGlzLnN0cmVhayAtIDEpIC8gMikgKiAwLjUpO1xuXG4gICAgY29uc3QgZ2FpbmVkID0gTWF0aC5yb3VuZCgoYmFzZVB0cyArIHNwZWVkQm9udXMgKyBub0hpbnRCb251cyArIGZpcnN0VHJ5Qm9udXMpICogbXVsdGlwbGllcik7XG4gICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoQkVTVF9TQ09SRV9LRVksIHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG5cbiAgICAvLyBSZXN0b3JlIHJlYWN0b3IgZW5lcmd5IG9uIGNsZWFuIGxvY2sgYW5kIGNsZWFyIGFueSBzdGFsZSBtaXN0YWtlIGJ1cnN0c1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArICh0aHJlYXQuYXR0ZW1wdHMgPT09IDEgPyAxNiA6IDkpKTtcbiAgICB0aGlzLmJ1cnN0cyA9IFtdO1xuXG4gICAgdGhpcy5kb21lcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHREb21lSWQrKyxcbiAgICAgIGNpdHlOYW1lOiB0aHJlYXQuY2l0eU5hbWUsXG4gICAgICBoLFxuICAgICAgayxcbiAgICAgIHIsXG4gICAgICBkZXBsb3lBbmltOiAwLFxuICAgICAgYWdlOiAwLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgaCxcbiAgICAgIGssXG4gICAgICBtYXhSOiByICogMS40NSxcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjc1LFxuICAgICAgY29sb3I6ICcjMTBlODk4JyxcbiAgICB9KTtcblxuICAgIC8vIFJlbW92ZSBzb2x2ZWQgdGhyZWF0XG4gICAgdGhpcy50aHJlYXRzID0gdGhpcy50aHJlYXRzLmZpbHRlcigodCkgPT4gdC5pZCAhPT0gdGhyZWF0LmlkKTtcbiAgICB0aGlzLnNlbGVjdGVkVGhyZWF0SWQgPSB0aGlzLnRocmVhdHNbMF0/LmlkID8/IG51bGw7XG5cbiAgICByYWRhckF1ZGlvLnBsYXkoJ2xvY2snLCB7IHZvbHVtZTogMC43IH0pO1xuICAgIHJhZGFyQXVkaW8ucGxheSgnZGVwbG95JywgeyB2b2x1bWU6IDAuNjUgfSk7XG5cbiAgICB0aGlzLnNldEZlZWRiYWNrKGAke21lc3NhZ2V9IDxzdHJvbmc+KyR7Z2FpbmVkfSBwdHM8L3N0cm9uZz5gLCAnc3VjY2VzcycpO1xuXG4gICAgLy8gQ2hlY2sgd2F2ZSBjb21wbGV0aW9uXG4gICAgY29uc3Qgd2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICBpZiAodGhpcy53YXZlU29sdmVkID49IHdhdmUudGhyZWF0Q291bnQpIHtcbiAgICAgIHRoaXMuYWR2YW5jZVdhdmUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudGhyZWF0cy5sZW5ndGggPT09IDAgJiYgdGhpcy53YXZlU3Bhd25lZCA8IHdhdmUudGhyZWF0Q291bnQpIHtcbiAgICAgIHRoaXMuc3Bhd25Db29sZG93biA9IDAuNztcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclRocmVhdExpc3QoKTtcbiAgICB0aGlzLnJlbmRlckVxdWF0aW9uQ2FyZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXcm9uZ0RlcGxveW1lbnQoXG4gICAgdGhyZWF0OiBUaHJlYXQsXG4gICAgZXZhbFJlc3VsdDogUmV0dXJuVHlwZTx0eXBlb2YgZXZhbHVhdGVEZXBsb3ltZW50PlxuICApOiB2b2lkIHtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLmVuZXJneSAtIGV2YWxSZXN1bHQuZW5lcmd5UGVuYWx0eSk7XG5cbiAgICBjb25zdCBpc1Jvb3RNaXN0YWtlID0gZXZhbFJlc3VsdC5taXN0YWtlVHlwZSA9PT0gJ2ZvcmdvdF9zcXJ0JztcbiAgICB0aGlzLmJ1cnN0cy5wdXNoKHtcbiAgICAgIGg6IHRoaXMucGxheWVySCxcbiAgICAgIGs6IHRoaXMucGxheWVySyxcbiAgICAgIHI6IGlzUm9vdE1pc3Rha2UgPyBNYXRoLm1heCh0aGlzLnBsYXllclIsIHRocmVhdC5lcXVhdGlvbi5yMikgOiB0aGlzLnBsYXllclIsXG4gICAgICBhZ2U6IDAsXG4gICAgICBkdXJhdGlvbjogaXNSb290TWlzdGFrZSA/IDEuNzUgOiAxLjEsXG4gICAgICBpc1Jvb3RNaXN0YWtlLFxuICAgICAgbGFiZWw6IGlzUm9vdE1pc3Rha2VcbiAgICAgICAgPyBgT1ZFUi1JTkZMQVRFRCEgciA9ICR7dGhpcy5wbGF5ZXJSfSAodXNlIFx1MjIxQSR7dGhyZWF0LmVxdWF0aW9uLnIyfSA9ICR7dGhyZWF0LmVxdWF0aW9uLnJ9KWBcbiAgICAgICAgOiBldmFsUmVzdWx0Lm1pc3Rha2VUeXBlID09PSAnc2lnbl9mbGlwJ1xuICAgICAgICAgID8gJ1NJR04tRkxJUCBFUlJPUiEnXG4gICAgICAgICAgOiAnU0hJRUxEIE1JU0FMSUdORUQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IGlzUm9vdE1pc3Rha2UgPyAxLjAgOiAwLjQ4O1xuICAgIHJhZGFyQXVkaW8ucGxheShpc1Jvb3RNaXN0YWtlID8gJ2luZmxhdGUnIDogJ2Vycm9yJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhldmFsUmVzdWx0Lm1lc3NhZ2UsIGlzUm9vdE1pc3Rha2UgPyAnZGFuZ2VyJyA6ICd3YXJuJyk7XG5cbiAgICBpZiAodGhpcy5lbmVyZ3kgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR3JpZE92ZXJsb2FkKCdSRUFDVE9SIEVORVJHWSBERVBMRVRFRCBcdTIwMTQgRU1FUkdFTkNZIFJFQ0hBUkdFJyk7XG4gICAgICB0aGlzLmVuZXJneSA9IDQ1O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdyaWRPdmVybG9hZChyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5pbnRlZ3JpdHkgLSAyMCk7XG4gICAgdGhpcy5vdmVybG9hZEZsYXNoID0gMS4wO1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAxLjA7XG4gICAgcmFkYXJBdWRpby5wbGF5KCdvdmVybG9hZCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuXG4gICAgLy8gU2NyYW1ibGUgYWN0aXZlIHRyYW5zbWlzc2lvbnMgYnJpZWZseSAmIGZsaWNrZXIgY2l0eSBwb3dlclxuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRocmVhdHMpIHtcbiAgICAgIHQuc2NyYW1ibGVUaW1lciA9IDIuNjtcbiAgICAgIHQuYmxhY2tvdXRUaW1lciA9IDIuNjtcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsb2FkQmFubmVyLnRleHRDb250ZW50ID0gYFx1MjZBMCBHUklEIE9WRVJMT0FEIFx1MjAxNCAke3JlYXNvbn1gO1xuICAgIHRoaXMub3ZlcmxvYWRCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuXG4gICAgaWYgKHRoaXMuaW50ZWdyaXR5IDw9IDApIHtcbiAgICAgIHRoaXMuZW5kR2FtZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlV2F2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy53YXZlSW5kZXggKyAxID49IFdBVkVTLmxlbmd0aCkge1xuICAgICAgdGhpcy5lbmRHYW1lKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMud2F2ZUluZGV4ICs9IDE7XG4gICAgdGhpcy53YXZlU3Bhd25lZCA9IDA7XG4gICAgdGhpcy53YXZlU29sdmVkID0gMDtcbiAgICB0aGlzLnNwYXduQ29vbGRvd24gPSAxLjE1O1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmludGVncml0eSArIDEyKTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKDEwMCwgdGhpcy5lbmVyZ3kgKyAyNSk7XG5cbiAgICBjb25zdCBuZXh0V2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICByYWRhckF1ZGlvLnBsYXkoJ3dhdmUnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICB0aGlzLmFubm91bmNlV2F2ZShuZXh0V2F2ZS53YXZlTnVtYmVyLCBgJHtuZXh0V2F2ZS50aXRsZX0gXHUwMEI3ICR7bmV4dFdhdmUuc3VidGl0bGV9YCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgIGBXYXZlICR7bmV4dFdhdmUud2F2ZU51bWJlcn0gaW5pdGlhbGl6ZWQ6IDxzdHJvbmc+JHtuZXh0V2F2ZS5zdWJ0aXRsZX08L3N0cm9uZz4uYCxcbiAgICAgICdzdWNjZXNzJ1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGVuZEdhbWUodmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdmljdG9yeSA/ICd2aWN0b3J5JyA6ICdnYW1lb3Zlcic7XG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIHJhZGFyQXVkaW8ucGxheSgnd2F2ZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYWRhckF1ZGlvLnBsYXkoJ292ZXJsb2FkJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoQkVTVF9TQ09SRV9LRVksIHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG5cbiAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgodGhpcy5zb2x2ZWRDb3VudCAvIHRoaXMudG90YWxBdHRlbXB0cykgKiAxMDApIDogMTAwO1xuXG4gICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSB2aWN0b3J5ID8gJ1NFQ1RPUiBTRUNVUkVEJyA6ICdHUklEIENPTExBUFNFJztcbiAgICB0aGlzLnN1bW1hcnlUaXRsZS5zdHlsZS5jb2xvciA9IHZpY3RvcnkgPyAnIzEwZTg5OCcgOiAnI2ZmM2I1Yyc7XG4gICAgdGhpcy5zdW1tYXJ5U3VidGl0bGUudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/ICdBbGwgNSBNZXRlb3JvbG9naWNhbCBTdG9ybSBXYXZlcyBOZXV0cmFsaXplZCdcbiAgICAgIDogYFN0YXRpb24gSW50ZWdyaXR5IExvc3Qgb24gV2F2ZSAke3RoaXMud2F2ZUluZGV4ICsgMX1gO1xuICAgIHRoaXMuc3VtU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5zdW1CZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB0aGlzLnN1bVNvbHZlZC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNvbHZlZENvdW50KTtcbiAgICB0aGlzLnN1bUFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG5cbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayhodG1sOiBzdHJpbmcsIHRvbmU6ICduZXV0cmFsJyB8ICdzdWNjZXNzJyB8ICd3YXJuJyB8ICdkYW5nZXInKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0JveC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMuZmVlZGJhY2tCb3guY2xhc3NOYW1lID0gdG9uZSA9PT0gJ25ldXRyYWwnID8gJycgOiB0b25lO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaHJlYXRMaXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRocmVhdHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnRocmVhdExpc3RFbC5pbm5lckhUTUwgPSBgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOnZhcigtLXRleHQtbXV0ZWQpO1wiPlNjYW5uaW5nIHJhZGFyIHBlcmltZXRlci4uLjwvZGl2PmA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy50aHJlYXRMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGhyZWF0cykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGB0aHJlYXQtY2hpcCR7dC5pZCA9PT0gdGhpcy5zZWxlY3RlZFRocmVhdElkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCh0LnByb2dyZXNzICogMTAwKSk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidGhyZWF0LWNoaXAtdG9wXCI+XG4gICAgICAgICAgPHNwYW4+JHt0LmNpdHlOYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBzdHlsZT1cImZvbnQtZmFtaWx5OnZhcigtLWZvbnQtbW9ubyk7Y29sb3I6JHtwY3QgPiA3MCA/ICcjZmYzYjVjJyA6ICcjZmZiMDIwJ31cIj4ke3BjdH0lPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRocmVhdC1jaGlwLWJhclwiPjxkaXYgY2xhc3M9XCJ0aHJlYXQtY2hpcC1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3BjdH0lXCI+PC9kaXY+PC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICByYWRhckF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHJhZGFyQXVkaW8ucGxheSgnY2xpY2snLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgICB0aGlzLnNlbGVjdFRocmVhdCh0LmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy50aHJlYXRMaXN0RWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVxdWF0aW9uQ2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aHJlYXQgPSB0aGlzLmdldFNlbGVjdGVkVGhyZWF0KCk7XG4gICAgaWYgKCF0aHJlYXQpIHtcbiAgICAgIHRoaXMudGFyZ2V0Q2l0eU5hbWUudGV4dENvbnRlbnQgPSAnU0VDVE9SIFNDQU5OSU5HJztcbiAgICAgIHRoaXMudGFyZ2V0VXJnZW5jeS50ZXh0Q29udGVudCA9ICctLS0nO1xuICAgICAgdGhpcy5lcXVhdGlvbkRpc3BsYXkuaW5uZXJIVE1MID0gJ0F3YWl0aW5nIHRyYW5zbWlzc2lvbi4uLic7XG4gICAgICB0aGlzLmRlY29kZXJCb3guY2xhc3NMaXN0LnJlbW92ZSgnYXZhaWxhYmxlJyk7XG4gICAgICB0aGlzLmVxdWF0aW9uQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdzY3JhbWJsZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBlcSA9IHRocmVhdC5lcXVhdGlvbjtcbiAgICBjb25zdCBpc0dlbmVyYWwgPSBlcS5mb3JtID09PSAnZ2VuZXJhbCc7XG4gICAgdGhpcy5mb3JtQmFkZ2UudGV4dENvbnRlbnQgPSBpc0dlbmVyYWwgPyAnR0VORVJBTCBGT1JNJyA6ICdTVEFOREFSRCBGT1JNJztcbiAgICB0aGlzLmZvcm1CYWRnZS5jbGFzc05hbWUgPSBpc0dlbmVyYWwgPyAnZm9ybS1iYWRnZSBnZW5lcmFsJyA6ICdmb3JtLWJhZGdlJztcblxuICAgIHRoaXMudGFyZ2V0Q2l0eU5hbWUudGV4dENvbnRlbnQgPSBgVEFSR0VUOiAke3RocmVhdC5jaXR5TmFtZX1gO1xuICAgIGNvbnN0IHNlY3NMZWZ0ID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKCgxIC0gdGhyZWF0LnByb2dyZXNzKSAqIHRocmVhdC5kdXJhdGlvbikpO1xuICAgIHRoaXMudGFyZ2V0VXJnZW5jeS50ZXh0Q29udGVudCA9IGBFVEEgJHtzZWNzTGVmdH1zYDtcbiAgICB0aGlzLnRhcmdldFVyZ2VuY3kuc3R5bGUuY29sb3IgPSBzZWNzTGVmdCA8PSA4ID8gJyNmZjNiNWMnIDogJyNmZmIwMjAnO1xuXG4gICAgY29uc3QgcmF3SHRtbCA9IGlzR2VuZXJhbCA/IGVxLmdlbmVyYWxIdG1sIDogZXEuc3RhbmRhcmRIdG1sO1xuICAgIGlmICh0aHJlYXQuc2NyYW1ibGVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZXF1YXRpb25DYXJkLmNsYXNzTGlzdC5hZGQoJ3NjcmFtYmxlZCcpO1xuICAgICAgdGhpcy5lcXVhdGlvbkRpc3BsYXkuaW5uZXJIVE1MID0gc2NyYW1ibGVFcXVhdGlvbkh0bWwocmF3SHRtbCwgTWF0aC5mbG9vcih0aGlzLnRpbWUgKiAxMikpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVxdWF0aW9uQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdzY3JhbWJsZWQnKTtcbiAgICAgIHRoaXMuZXF1YXRpb25EaXNwbGF5LmlubmVySFRNTCA9IHJhd0h0bWw7XG4gICAgfVxuXG4gICAgaWYgKGlzR2VuZXJhbCkge1xuICAgICAgdGhpcy5kZWNvZGVyQm94LmNsYXNzTGlzdC5hZGQoJ2F2YWlsYWJsZScpO1xuICAgICAgY29uc3QgbmV4dFN0ZXAgPSBNYXRoLm1pbigzLCB0aHJlYXQuZGVjb2RlclN0ZXAgKyAxKTtcbiAgICAgIHRoaXMuZGVjb2RlclRvZ2dsZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHRocmVhdC5kZWNvZGVyU3RlcCA+PSAzXG4gICAgICAgICAgPyAnU1FVQVJFIENPTVBMRVRFRCAoU1RBTkRBUkQgRk9STSBSRUFEWSknXG4gICAgICAgICAgOiBgREVDT0RFOiBDT01QTEVURSBUSEUgU1FVQVJFIChTVEVQICR7bmV4dFN0ZXB9LzMpYDtcbiAgICAgIHRoaXMuZGVjb2RlclRvZ2dsZS5kaXNhYmxlZCA9IHRocmVhdC5kZWNvZGVyU3RlcCA+PSAzO1xuXG4gICAgICBsZXQgc3RlcHNIdG1sID0gJyc7XG4gICAgICBpZiAodGhyZWF0LmRlY29kZXJTdGVwID49IDEpIHtcbiAgICAgICAgc3RlcHNIdG1sICs9IGA8ZGl2IGNsYXNzPVwiZGVjb2Rlci1zdGVwXCI+PHNwYW4+MS4gR1JPVVAgJmFtcDsgTU9WRSBDT05TVEFOVDwvc3Bhbj4ke2VxLnN0ZXBzLnN0ZXAxfTwvZGl2PmA7XG4gICAgICB9XG4gICAgICBpZiAodGhyZWF0LmRlY29kZXJTdGVwID49IDIpIHtcbiAgICAgICAgc3RlcHNIdG1sICs9IGA8ZGl2IGNsYXNzPVwiZGVjb2Rlci1zdGVwXCI+PHNwYW4+Mi4gQUREIChELzIpXHUwMEIyIEFORCAoRS8yKVx1MDBCMiBUTyBCT1RIIFNJREVTPC9zcGFuPiR7ZXEuc3RlcHMuc3RlcDJ9PC9kaXY+YDtcbiAgICAgIH1cbiAgICAgIGlmICh0aHJlYXQuZGVjb2RlclN0ZXAgPj0gMykge1xuICAgICAgICBzdGVwc0h0bWwgKz0gYDxkaXYgY2xhc3M9XCJkZWNvZGVyLXN0ZXBcIj48c3Bhbj4zLiBGQUNUT1IgSU5UTyBTVEFOREFSRCBGT1JNPC9zcGFuPiR7ZXEuc3RlcHMuc3RlcDN9PC9kaXY+YDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVjb2RlclN0ZXBzRWwuaW5uZXJIVE1MID0gc3RlcHNIdG1sO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRlY29kZXJCb3guY2xhc3NMaXN0LnJlbW92ZSgnYXZhaWxhYmxlJyk7XG4gICAgICB0aGlzLmRlY29kZXJTdGVwc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFdhdmUudGV4dENvbnRlbnQgPSBgJHt0aGlzLndhdmVJbmRleCArIDF9LyR7V0FWRVMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFN0cmVhay50ZXh0Q29udGVudCA9IGBcdTAwRDcke01hdGgubWF4KDEsIHRoaXMuc3RyZWFrKX1gO1xuICAgIHRoaXMuaHVkSW50ZWdyaXR5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0aGlzLmludGVncml0eSl9JWA7XG4gICAgdGhpcy5odWRFbmVyZ3kudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMuZW5lcmd5KX0lYDtcblxuICAgIHRoaXMuaW50ZWdyaXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkpKX0lYDtcbiAgICB0aGlzLmludGVncml0eUZpbGwuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICB0aGlzLmludGVncml0eSA8PSAzNVxuICAgICAgICA/ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjNiNWMsICNmZjdhNDUpJ1xuICAgICAgICA6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMwZmQ4OGMsICMzOGU4ZmYpJztcblxuICAgIHRoaXMuZW5lcmd5RmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5lbmVyZ3kpKX0lYDtcbiAgICB0aGlzLmVuZXJneUZpbGwuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICB0aGlzLmVuZXJneSA8PSAyNVxuICAgICAgICA/ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjNiNWMsICNmZmIwMjApJ1xuICAgICAgICA6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMwMGI4ZDQsICMxMGU4OTgpJztcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gLT0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGF4ID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBheSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgbGV0IGFjdGVkID0gZmFsc2U7XG4gICAgaWYgKGF4IDwgLTAuNSB8fCBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuYWRqdXN0UGFyYW0oJ2gnLCAtMSk7XG4gICAgICBhY3RlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChheCA+IDAuNSB8fCBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuYWRqdXN0UGFyYW0oJ2gnLCAxKTtcbiAgICAgIGFjdGVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKGF5IDwgLTAuNSB8fCBwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuYWRqdXN0UGFyYW0oJ2snLCAxKTtcbiAgICAgIGFjdGVkID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKGF5ID4gMC41IHx8IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5hZGp1c3RQYXJhbSgnaycsIC0xKTtcbiAgICAgIGFjdGVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmFkanVzdFBhcmFtKCdyJywgLTEpO1xuICAgICAgYWN0ZWQgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbNV0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuYWRqdXN0UGFyYW0oJ3InLCAxKTtcbiAgICAgIGFjdGVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmRlcGxveVNoaWVsZCgpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoYWN0ZWQpIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xNjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMudGltZSArPSBzYWZlRHQ7XG5cbiAgICAvLyBDb250aW51b3VzbHkgcm90YXRlIHJhZGFyIHN3ZWVwIGxpbmUgZXZlbiBvbiB0aXRsZSBzY3JlZW4gZm9yIGxpdmUgYW5pbWF0ZWQgYmFja2Ryb3BcbiAgICBjb25zdCBwcmV2U3dlZXAgPSB0aGlzLnN3ZWVwQW5nbGU7XG4gICAgdGhpcy5zd2VlcEFuZ2xlID0gKHRoaXMuc3dlZXBBbmdsZSArIHNhZmVEdCAqIDEuMTgpICUgKE1hdGguUEkgKiAyKTtcblxuICAgIC8vIERlY2F5IHZpc3VhbCBlZmZlY3RzXG4gICAgaWYgKHRoaXMub3ZlcmxvYWRGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMub3ZlcmxvYWRGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMub3ZlcmxvYWRGbGFzaCAtIHNhZmVEdCAqIDAuNDUpO1xuICAgICAgaWYgKHRoaXMub3ZlcmxvYWRGbGFzaCA8PSAwLjAyKSB7XG4gICAgICAgIHRoaXMub3ZlcmxvYWRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5zaGFrZUludGVuc2l0eSA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlSW50ZW5zaXR5IC0gc2FmZUR0ICogMi4yKTtcbiAgICB9XG4gICAgaWYgKHRoaXMud2F2ZVRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLndhdmVUb2FzdFRpbWVyIC09IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLndhdmVUb2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy53YXZlVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgZG9tZXMsIGJ1cnN0cywgcmlwcGxlc1xuICAgIGZvciAoY29uc3QgZG9tZSBvZiB0aGlzLmRvbWVzKSB7XG4gICAgICBkb21lLmRlcGxveUFuaW0gPSBNYXRoLm1pbigxLCBkb21lLmRlcGxveUFuaW0gKyBzYWZlRHQgKiAzLjQpO1xuICAgICAgZG9tZS5hZ2UgKz0gc2FmZUR0O1xuICAgIH1cbiAgICBpZiAodGhpcy5kb21lcy5sZW5ndGggPiA4KSB7XG4gICAgICB0aGlzLmRvbWVzLnNoaWZ0KCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVyc3RzKSBiLmFnZSArPSBzYWZlRHQ7XG4gICAgdGhpcy5idXJzdHMgPSB0aGlzLmJ1cnN0cy5maWx0ZXIoKGIpID0+IGIuYWdlIDwgYi5kdXJhdGlvbik7XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaXBwbGVzKSByLmFnZSArPSBzYWZlRHQ7XG4gICAgdGhpcy5yaXBwbGVzID0gdGhpcy5yaXBwbGVzLmZpbHRlcigocikgPT4gci5hZ2UgPCByLmR1cmF0aW9uKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKHNhZmVEdCk7XG5cbiAgICAvLyBQYXNzaXZlIGVuZXJneSByZWNoYXJnZVxuICAgIGlmICh0aGlzLmVuZXJneSA8IDEwMCkge1xuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMuZW5lcmd5ICsgc2FmZUR0ICogMy4yKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBsb2dpYyBmb3IgYWN0aXZlIHdhdmVcbiAgICBjb25zdCB3YXZlID0gV0FWRVNbdGhpcy53YXZlSW5kZXhdO1xuICAgIGlmICh3YXZlICYmIHRoaXMud2F2ZVNwYXduZWQgPCB3YXZlLnRocmVhdENvdW50ICYmIHRoaXMudGhyZWF0cy5sZW5ndGggPCB3YXZlLm1heFNpbXVsdGFuZW91cykge1xuICAgICAgdGhpcy5zcGF3bkNvb2xkb3duIC09IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLnNwYXduQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduVGhyZWF0Rm9yQ3VycmVudFdhdmUoKTtcbiAgICAgICAgdGhpcy5zcGF3bkNvb2xkb3duID0gMy4yO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhY3RpdmUgc3Rvcm0gdGhyZWF0cyAmIHJhZGFyIHN3ZWVwIGlsbHVtaW5hdGlvblxuICAgIGNvbnN0IGJyZWFjaGVkOiBUaHJlYXRbXSA9IFtdO1xuICAgIGxldCBuZWVkc0NhcmRSZWZyZXNoID0gZmFsc2U7XG5cbiAgICBmb3IgKGNvbnN0IHRocmVhdCBvZiB0aGlzLnRocmVhdHMpIHtcbiAgICAgIHRocmVhdC5wcm9ncmVzcyArPSBzYWZlRHQgLyB0aHJlYXQuZHVyYXRpb247XG4gICAgICB0aHJlYXQuaWxsdW1pbmF0aW9uID0gTWF0aC5tYXgoMCwgdGhyZWF0LmlsbHVtaW5hdGlvbiAtIHNhZmVEdCAqIDAuMzIpO1xuXG4gICAgICBpZiAodGhyZWF0LmJsYWNrb3V0VGltZXIgPiAwKSB7XG4gICAgICAgIHRocmVhdC5ibGFja291dFRpbWVyID0gTWF0aC5tYXgoMCwgdGhyZWF0LmJsYWNrb3V0VGltZXIgLSBzYWZlRHQpO1xuICAgICAgfVxuICAgICAgaWYgKHRocmVhdC5zY3JhbWJsZVRpbWVyID4gMCkge1xuICAgICAgICB0aHJlYXQuc2NyYW1ibGVUaW1lciA9IE1hdGgubWF4KDAsIHRocmVhdC5zY3JhbWJsZVRpbWVyIC0gc2FmZUR0KTtcbiAgICAgICAgbmVlZHNDYXJkUmVmcmVzaCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIHJvdGF0aW5nIHJhZGFyIHN3ZWVwIGxpbmUganVzdCBwYXNzZWQgb3ZlciB0aGlzIGNpdHkvc3Rvcm0gYW5nbGVcbiAgICAgIGNvbnN0IGFuZ2xlVG9DaXR5ID0gTWF0aC5hdGFuMigtdGhyZWF0LmVxdWF0aW9uLmssIHRocmVhdC5lcXVhdGlvbi5oKTtcbiAgICAgIGNvbnN0IG5vcm1DaXR5ID0gKGFuZ2xlVG9DaXR5ICsgTWF0aC5QSSAqIDIpICUgKE1hdGguUEkgKiAyKTtcbiAgICAgIGNvbnN0IGNyb3NzZWQgPVxuICAgICAgICBwcmV2U3dlZXAgPD0gdGhpcy5zd2VlcEFuZ2xlXG4gICAgICAgICAgPyBub3JtQ2l0eSA+PSBwcmV2U3dlZXAgJiYgbm9ybUNpdHkgPD0gdGhpcy5zd2VlcEFuZ2xlXG4gICAgICAgICAgOiBub3JtQ2l0eSA+PSBwcmV2U3dlZXAgfHwgbm9ybUNpdHkgPD0gdGhpcy5zd2VlcEFuZ2xlO1xuXG4gICAgICBpZiAoY3Jvc3NlZCkge1xuICAgICAgICB0aHJlYXQuaWxsdW1pbmF0aW9uID0gMS4wO1xuICAgICAgICByYWRhckF1ZGlvLnBsYXkoJ3BpbmcnLCB7IHZvbHVtZTogMC4yNSwgcmF0ZTogMS4wNSB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRocmVhdC5wcm9ncmVzcyA+PSAxLjApIHtcbiAgICAgICAgYnJlYWNoZWQucHVzaCh0aHJlYXQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhbmRsZSBzdG9ybSBicmVhY2hlc1xuICAgIGZvciAoY29uc3QgYiBvZiBicmVhY2hlZCkge1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy50aHJlYXRzID0gdGhpcy50aHJlYXRzLmZpbHRlcigodCkgPT4gdC5pZCAhPT0gYi5pZCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFRocmVhdElkID09PSBiLmlkKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUaHJlYXRJZCA9IHRoaXMudGhyZWF0c1swXT8uaWQgPz8gbnVsbDtcbiAgICAgIH1cbiAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgICAgaDogYi5lcXVhdGlvbi5oLFxuICAgICAgICBrOiBiLmVxdWF0aW9uLmssXG4gICAgICAgIG1heFI6IGIuZXF1YXRpb24uciAqIDEuNixcbiAgICAgICAgYWdlOiAwLFxuICAgICAgICBkdXJhdGlvbjogMS4wLFxuICAgICAgICBjb2xvcjogJyNmZjNiNWMnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgIGA8c3Ryb25nPkJSRUFDSCBBVCAke2IuY2l0eU5hbWV9ITwvc3Ryb25nPiBTdG9ybSBoaXQgYmVmb3JlIHNoaWVsZCBkZXBsb3llZC4gR3JpZCBvdmVybG9hZGVkIWAsXG4gICAgICAgICdkYW5nZXInXG4gICAgICApO1xuICAgICAgdGhpcy50cmlnZ2VyR3JpZE92ZXJsb2FkKGBTVE9STSBCUkVBQ0ggQVQgJHtiLmNpdHlOYW1lfWApO1xuXG4gICAgICAvLyBSZS1xdWV1ZSBhIHJlcGxhY2VtZW50IHRocmVhdCBzbyB0aGUgcGxheWVyIGNhbiBzdGlsbCBjb21wbGV0ZSB0aGUgd2F2ZSBpZiBhbGl2ZVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy53YXZlU3Bhd25lZCA9IE1hdGgubWF4KDAsIHRoaXMud2F2ZVNwYXduZWQgLSAxKTtcbiAgICAgICAgdGhpcy5zcGF3bkNvb2xkb3duID0gMS40O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIFVJIHVwZGF0ZXMgKHByb2dyZXNzIGJhcnMgJiBFVEEpXG4gICAgaWYgKGJyZWFjaGVkLmxlbmd0aCA+IDAgfHwgbmVlZHNDYXJkUmVmcmVzaCB8fCBNYXRoLmZsb29yKCh0aGlzLnRpbWUgLSBzYWZlRHQpICogNCkgIT09IE1hdGguZmxvb3IodGhpcy50aW1lICogNCkpIHtcbiAgICAgIHRoaXMucmVuZGVyVGhyZWF0TGlzdCgpO1xuICAgICAgdGhpcy5yZW5kZXJFcXVhdGlvbkNhcmQoKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoe1xuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgc3dlZXBBbmdsZTogdGhpcy5zd2VlcEFuZ2xlLFxuICAgICAgdGhyZWF0czogdGhpcy50aHJlYXRzLFxuICAgICAgc2VsZWN0ZWRUaHJlYXRJZDogdGhpcy5zZWxlY3RlZFRocmVhdElkLFxuICAgICAgZG9tZXM6IHRoaXMuZG9tZXMsXG4gICAgICBidXJzdHM6IHRoaXMuYnVyc3RzLFxuICAgICAgcmlwcGxlczogdGhpcy5yaXBwbGVzLFxuICAgICAgcGxheWVySDogdGhpcy5wbGF5ZXJILFxuICAgICAgcGxheWVySzogdGhpcy5wbGF5ZXJLLFxuICAgICAgcGxheWVyUjogdGhpcy5wbGF5ZXJSLFxuICAgICAgaXNEcmFnZ2luZzogdGhpcy5pc0RyYWdnaW5nLFxuICAgICAgb3ZlcmxvYWRGbGFzaDogdGhpcy5vdmVybG9hZEZsYXNoLFxuICAgICAgc2hha2VJbnRlbnNpdHk6IHRoaXMuc2hha2VJbnRlbnNpdHksXG4gICAgICBzdGFuZGJ5Q2l0aWVzOiBTVEFOREJZX0NJVElFUyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3dNczogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIChub3dNcyAtIHRoaXMubGFzdFJhZk1zKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RSYWZNcyA9IG5vd01zO1xuXG4gICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5jZWlsKHRoaXMuaW50ZWdyaXR5IC8gMjUpLFxuICAgICAgaW50ZWdyaXR5OiBNYXRoLnJvdW5kKHRoaXMuaW50ZWdyaXR5KSxcbiAgICAgIGVuZXJneTogTWF0aC5yb3VuZCh0aGlzLmVuZXJneSksXG4gICAgICB3YXZlOiB0aGlzLndhdmVJbmRleCArIDEsXG4gICAgICB0b3RhbFdhdmVzOiBXQVZFUy5sZW5ndGgsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgc29sdmVkQ291bnQ6IHRoaXMuc29sdmVkQ291bnQsXG4gICAgICB0b3RhbEF0dGVtcHRzOiB0aGlzLnRvdGFsQXR0ZW1wdHMsXG4gICAgICBhY3RpdmVUaHJlYXRzOiB0aGlzLnRocmVhdHMubGVuZ3RoLFxuICAgICAgc2VsZWN0ZWRUaHJlYXRJZDogdGhpcy5zZWxlY3RlZFRocmVhdElkLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGg6IHRoaXMucGxheWVySCxcbiAgICAgICAgazogdGhpcy5wbGF5ZXJLLFxuICAgICAgICByOiB0aGlzLnBsYXllclIsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW0oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlckZyYW1lKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgZGVwbG95KGg/OiBudW1iZXIsIGs/OiBudW1iZXIsIHI/OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5kZXBsb3lTaGllbGQoaCwgaywgcik7XG4gICAgICB9LFxuICAgICAgc2VsZWN0VGhyZWF0KGlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zZWxlY3RUaHJlYXQoaWQpO1xuICAgICAgfSxcbiAgICAgIGdldFNlbGVjdGVkRXF1YXRpb24oKTogQ2lyY2xlRXF1YXRpb24gfCBudWxsIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U2VsZWN0ZWRUaHJlYXQoKT8uZXF1YXRpb24gPz8gbnVsbDtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IENpcmNsZVJhZGFyR2FtZSgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFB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
