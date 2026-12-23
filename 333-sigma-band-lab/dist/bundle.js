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

  // src/math.ts
  var SQRT_2PI = Math.sqrt(2 * Math.PI);
  function gaussianPdf(x, mu, sigma) {
    const s = Math.max(0.05, sigma);
    const z = (x - mu) / s;
    return Math.exp(-0.5 * z * z) / (s * SQRT_2PI);
  }
  function empiricalPercent(band) {
    if (band === 1) return "68%";
    if (band === 2) return "95%";
    return "99.7%";
  }
  function classifyZ(z) {
    const az = Math.abs(z);
    if (az <= 2) return "pass";
    if (az <= 3) return "warn";
    return "crit";
  }
  function formatSigned(val, digits = 2) {
    const fixed = val.toFixed(digits);
    return val > 0 ? `+${fixed}` : fixed;
  }
  var challengeSeq = 1;
  var MACHINE_NAMES = [
    "Lathe-04",
    "CNC Mill-09",
    "Grinder-12",
    "Laser Bore-02",
    "Spindle-07",
    "Bearing Press-15"
  ];
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function generateCalibrationChallenge(forceKind) {
    const id = challengeSeq++;
    const kind = forceKind ?? (id % 2 === 1 ? "curve_fit" : "empirical_band");
    const machineName = pick(MACHINE_NAMES);
    const muChoices = [45, 46.5, 48, 49.5, 50, 51.5, 52.5, 54, 55];
    const sigmaChoices = [1, 1.25, 1.5, 2, 2.5, 3];
    const targetMu = pick(muChoices);
    const targetSigma = pick(sigmaChoices);
    if (kind === "curve_fit") {
      const useEmpiricalClue = Math.random() < 0.45;
      if (useEmpiricalClue) {
        const band = Math.random() < 0.5 ? 1 : 2;
        const pct = band === 1 ? "68%" : "95%";
        const low2 = (targetMu - band * targetSigma).toFixed(2).replace(/\.00$/, ".0");
        const high2 = (targetMu + band * targetSigma).toFixed(2).replace(/\.00$/, ".0");
        return {
          id,
          kind,
          machineName,
          prompt: `${machineName}: Fit the curve so ${pct} of parts fall between ${low2} mm and ${high2} mm.`,
          formulaHint: `${pct} = \u03BC \xB1 ${band}\u03C3`,
          targetMu,
          targetSigma,
          targetBand: band,
          intervalLow: targetMu - band * targetSigma,
          intervalHigh: targetMu + band * targetSigma
        };
      }
      return {
        id,
        kind,
        machineName,
        prompt: `${machineName}: Align sliders to target \u03BC = ${targetMu.toFixed(1)} mm and \u03C3 = ${targetSigma.toFixed(2)} mm.`,
        formulaHint: `Match dashed spec curve`,
        targetMu,
        targetSigma
      };
    }
    const targetBand = pick([1, 2, 3]);
    const low = targetMu - targetBand * targetSigma;
    const high = targetMu + targetBand * targetSigma;
    return {
      id,
      kind: "empirical_band",
      machineName,
      prompt: `${machineName} (\u03BC=${targetMu.toFixed(1)}, \u03C3=${targetSigma.toFixed(2)}): Select the sigma band covering ${low.toFixed(2)} mm to ${high.toFixed(2)} mm.`,
      formulaHint: `68% (\xB11\u03C3) | 95% (\xB12\u03C3) | 99.7% (\xB13\u03C3)`,
      targetMu,
      targetSigma,
      targetBand,
      intervalLow: low,
      intervalHigh: high
    };
  }
  function generateZScoreChallenge() {
    const id = challengeSeq++;
    const kindRoll = id % 3;
    const kind = kindRoll === 1 ? "more_extreme" : kindRoll === 2 ? "closer_to_spec" : "compute_z";
    const muA = pick([40, 45, 50, 55, 60]);
    const sigmaA = pick([1, 1.5, 2, 2.5]);
    const zPool = [-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3];
    const zA = pick(zPool);
    const xA = Number((muA + zA * sigmaA).toFixed(2));
    const muB = pick([70, 80, 90, 100, 120]);
    const sigmaB = pick([2, 3, 4, 5]);
    const validZB = zPool.filter((z) => Math.abs(Math.abs(z) - Math.abs(zA)) >= 0.5);
    const zB = pick(validZB);
    const xB = Number((muB + zB * sigmaB).toFixed(2));
    const machineA = { name: "Micro-Lathe A", mu: muA, sigma: sigmaA, x: xA, z: zA };
    const machineB = { name: "CNC Mill B", mu: muB, sigma: sigmaB, x: xB, z: zB };
    if (kind === "compute_z") {
      const target = machineA;
      const distractors = /* @__PURE__ */ new Set([target.z]);
      const candidates = [
        -target.z,
        Number((target.z + 0.5).toFixed(2)),
        Number((target.z - 0.5).toFixed(2)),
        Number((target.z + 1).toFixed(2)),
        Number((target.z - 1).toFixed(2)),
        Number((target.x - target.mu).toFixed(2))
      ];
      for (const c of candidates) {
        if (distractors.size >= 4) break;
        if (Math.abs(c - target.z) >= 0.4 && Math.abs(c) <= 6) {
          distractors.add(c);
        }
      }
      const choices2 = Array.from(distractors).sort((a, b) => a - b).map((val, idx) => ({
        id: `z-${idx}`,
        label: `z = ${formatSigned(val, 2)}`,
        isCorrect: Math.abs(val - target.z) < 0.01
      }));
      return {
        id,
        kind,
        prompt: `Standardize Machine A's bearing (x = ${xA.toFixed(1)} mm): what is its z-score?`,
        formulaHint: `z = (${xA.toFixed(1)} \u2212 ${muA.toFixed(1)}) / ${sigmaA.toFixed(1)}`,
        machineA,
        machineB,
        choices: choices2,
        explanation: `z_A = (${xA.toFixed(1)} \u2212 ${muA.toFixed(1)}) / ${sigmaA.toFixed(1)} = ${formatSigned(zA, 2)}`,
        revealed: false
      };
    }
    const aMoreExtreme = Math.abs(zA) > Math.abs(zB);
    const askExtreme = kind === "more_extreme";
    const aIsCorrect = askExtreme ? aMoreExtreme : !aMoreExtreme;
    const choices = [
      {
        id: "pick-a",
        label: `Machine A (x = ${xA.toFixed(1)} mm)`,
        isCorrect: aIsCorrect
      },
      {
        id: "pick-b",
        label: `Machine B (x = ${xB.toFixed(1)} mm)`,
        isCorrect: !aIsCorrect
      }
    ];
    const prompt = askExtreme ? "Which bearing is MORE EXTREME (larger |z|) relative to its machine?" : "Which bearing is CLOSER TO SPEC (smaller |z|) relative to its machine?";
    const explanation = `z_A = ${formatSigned(zA, 2)}, z_B = ${formatSigned(zB, 2)} \u2192 ${aIsCorrect ? "Machine A" : "Machine B"} (${askExtreme ? "larger" : "smaller"} |z|).`;
    return {
      id,
      kind,
      prompt,
      formulaHint: "Compare |z| = |x \u2212 \u03BC| / \u03C3",
      machineA,
      machineB,
      choices,
      explanation,
      revealed: false
    };
  }
  var partSeq = 1;
  function generateLivePart(mu, sigma, batchCount) {
    const id = partSeq++;
    const roll = Math.random();
    let z;
    if (roll < 0.48) {
      z = (Math.random() * 1.75 + 0.1) * (Math.random() < 0.5 ? -1 : 1);
    } else if (roll < 0.78) {
      z = (2.15 + Math.random() * 0.73) * (Math.random() < 0.5 ? -1 : 1);
    } else {
      z = (3.12 + Math.random() * 0.73) * (Math.random() < 0.5 ? -1 : 1);
    }
    z = Number(z.toFixed(2));
    const x = Number((mu + z * sigma).toFixed(2));
    const severity = classifyZ(z);
    const timeLimit = Math.max(5.5, 9.5 - Math.min(batchCount, 12) * 0.25);
    return {
      id,
      x,
      z,
      severity,
      age: 0,
      timeLimit,
      classified: false
    };
  }

  // src/renderer.ts
  var LabRenderer = class {
    canvas;
    ctx;
    bgImg;
    bgReady = false;
    bearingImg;
    bearingReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    lastPlot = { x: 100, y: 150, w: 1080, h: 360, xMin: 36, xMax: 64 };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgReady = true;
      };
      this.bgImg.src = "assets/bg_lab.png";
      this.bearingImg = new Image();
      this.bearingImg.onload = () => {
        this.bearingReady = true;
      };
      this.bearingImg.src = "assets/part_bearing.png";
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
      this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    /** Hit-test click/tap on the bell curve to select a sigma band (1, 2, or 3) */
    hitTestSigmaBand(clientX, clientY, state) {
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const p = this.lastPlot;
      if (px < p.x || px > p.x + p.w || py < p.y || py > p.y + p.h) {
        return null;
      }
      const xVal = p.xMin + (px - p.x) / p.w * (p.xMax - p.xMin);
      const zAbs = Math.abs((xVal - state.mu) / Math.max(0.1, state.sigma));
      if (zAbs <= 1) return 1;
      if (zAbs <= 2) return 2;
      if (zAbs <= 3.2) return 3;
      return null;
    }
    render(state) {
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      ctx.clearRect(0, 0, W, H);
      this.drawBackground(ctx, W, H);
      this.drawWireframeSchematics(ctx, W, H, state.time, state.status === "SHUTDOWN");
      const compact = H < 500;
      const topMargin = state.screen === "title" ? Math.round(H * 0.14) : compact ? 98 : 138;
      const bottomMargin = state.screen === "title" ? Math.round(H * 0.14) : compact ? 132 : 178;
      const sideMargin = Math.max(24, Math.min(92, Math.round(W * 0.065)));
      const plotW = Math.max(240, W - sideMargin * 2);
      const plotH = Math.max(130, H - topMargin - bottomMargin);
      const plotX = sideMargin;
      const plotY = topMargin;
      const isZMode = state.screen !== "title" && state.mode === "zscore";
      const xMin = isZMode ? -4.2 : 36;
      const xMax = isZMode ? 4.2 : 64;
      this.lastPlot = { x: plotX, y: plotY, w: plotW, h: plotH, xMin, xMax };
      this.drawAnalyzerFrame(ctx, plotX, plotY, plotW, plotH, state.status === "SHUTDOWN");
      if (isZMode) {
        this.drawZScoreCurve(ctx, this.lastPlot, state);
      } else {
        this.drawPhysicalBellCurve(ctx, this.lastPlot, state);
      }
      if (state.flash.intensity > 0.01) {
        this.drawStatusFlash(ctx, W, H, state.flash.color, state.flash.intensity);
      }
    }
    drawBackground(ctx, W, H) {
      if (this.bgReady) {
        const imgAspect = this.bgImg.width / this.bgImg.height;
        const viewAspect = W / H;
        let drawW = W;
        let drawH = H;
        let ox = 0;
        let oy = 0;
        if (viewAspect > imgAspect) {
          drawH = W / imgAspect;
          oy = (H - drawH) * 0.5;
        } else {
          drawW = H * imgAspect;
          ox = (W - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "#07111f");
        grad.addColorStop(1, "#0d1b2d");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = "rgba(6, 15, 28, 0.58)";
      ctx.fillRect(0, 0, W, H);
    }
    /** Slowly scrolling technical wireframe schematics on giant background monitors */
    drawWireframeSchematics(ctx, W, H, time, isShutdown) {
      ctx.save();
      const strokeCol = isShutdown ? "rgba(244, 63, 94, 0.16)" : "rgba(34, 211, 238, 0.13)";
      const accentCol = isShutdown ? "rgba(245, 158, 11, 0.18)" : "rgba(20, 184, 166, 0.16)";
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1;
      const scrollX = time * 12 % 48;
      const scrollY = time * 8 % 48;
      ctx.beginPath();
      for (let x = -48 + scrollX; x < W + 48; x += 48) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
      }
      for (let y = -48 + scrollY; y < H + 48; y += 48) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
      const leftCx = W * 0.12;
      const leftCy = H * 0.44;
      const rOuter = Math.min(W, H) * 0.095;
      ctx.save();
      ctx.translate(leftCx, leftCy);
      ctx.rotate(time * 0.12);
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, rOuter * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        const bx = Math.cos(a) * rOuter * 0.81;
        const by = Math.sin(a) * rOuter * 0.81;
        ctx.beginPath();
        ctx.arc(bx, by, rOuter * 0.13, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      const rightX = W * 0.82;
      const rightW = W * 0.15;
      const rightY = H * 0.32;
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const px = rightX + t * rightW;
        const py = rightY + Math.sin(t * 10 + time * 1.4) * 18 + Math.cos(t * 4 - time * 0.8) * 9;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      const barY = time * 18 % 90;
      for (let i = 0; i < 6; i++) {
        const y = H * 0.48 + (i * 18 + barY) % 108;
        const len = 18 + i * 23 % 48;
        ctx.beginPath();
        ctx.moveTo(rightX, y);
        ctx.lineTo(rightX + len, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawAnalyzerFrame(ctx, x, y, w, h, isShutdown) {
      ctx.save();
      ctx.fillStyle = isShutdown ? "rgba(30, 8, 16, 0.78)" : "rgba(7, 17, 30, 0.78)";
      ctx.strokeStyle = isShutdown ? "rgba(244, 63, 94, 0.65)" : "rgba(34, 211, 238, 0.36)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, x, y, w, h, 12);
      ctx.fill();
      ctx.stroke();
      const b = 14;
      ctx.strokeStyle = isShutdown ? "#f43f5e" : "#22d3ee";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y + b);
      ctx.lineTo(x, y);
      ctx.lineTo(x + b, y);
      ctx.moveTo(x + w - b, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + b);
      ctx.moveTo(x, y + h - b);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + b, y + h);
      ctx.moveTo(x + w - b, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w, y + h - b);
      ctx.stroke();
      ctx.restore();
    }
    drawPhysicalBellCurve(ctx, plot, state) {
      const padL = 28;
      const padR = 28;
      const padT = state.mode === "liveline" ? 54 : 36;
      const padB = 46;
      const gx = plot.x + padL;
      const gy = plot.y + padT;
      const gw = plot.w - padL - padR;
      const gh = plot.h - padT - padB;
      const baseY = gy + gh;
      const { mu, sigma } = state;
      const xMin = plot.xMin;
      const xMax = plot.xMax;
      const toPxX = (xVal) => gx + (xVal - xMin) / (xMax - xMin) * gw;
      const peakRef = gaussianPdf(0, 0, Math.min(sigma, 1));
      const maxPdf = Math.max(peakRef, gaussianPdf(mu, mu, sigma)) * 1.08;
      const toPxY = (pdfVal) => baseY - pdfVal / maxPdf * (gh * 0.92);
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const ly = baseY - gh * i / 4;
        ctx.beginPath();
        ctx.moveTo(gx, ly);
        ctx.lineTo(gx + gw, ly);
        ctx.stroke();
      }
      const band = state.activeBand;
      const bandConfigs = [
        {
          k: 3,
          fill: "rgba(245, 158, 11, 0.08)",
          activeFill: "rgba(245, 158, 11, 0.28)",
          stroke: "rgba(245, 158, 11, 0.55)",
          label: "99.7% (\xB13\u03C3)"
        },
        {
          k: 2,
          fill: "rgba(56, 189, 248, 0.11)",
          activeFill: "rgba(56, 189, 248, 0.30)",
          stroke: "rgba(56, 189, 248, 0.65)",
          label: "95% (\xB12\u03C3)"
        },
        {
          k: 1,
          fill: "rgba(20, 184, 166, 0.16)",
          activeFill: "rgba(20, 184, 166, 0.38)",
          stroke: "rgba(45, 212, 191, 0.8)",
          label: "68% (\xB11\u03C3)"
        }
      ];
      for (const cfg of bandConfigs) {
        const isHighlighted = band === 0 || band === cfg.k;
        const fill = band === cfg.k ? cfg.activeFill : isHighlighted ? cfg.fill : "rgba(148, 163, 184, 0.03)";
        this.fillCurveRange(ctx, mu - cfg.k * sigma, mu + cfg.k * sigma, mu, sigma, xMin, xMax, toPxX, toPxY, baseY, fill);
      }
      if (state.screen === "playing" && state.mode === "calibration" && state.calibration?.intervalLow !== void 0 && state.calibration?.intervalHigh !== void 0) {
        const lowX = toPxX(state.calibration.intervalLow);
        const highX = toPxX(state.calibration.intervalHigh);
        const bracketY = gy + 10;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(lowX, bracketY);
        ctx.lineTo(lowX, baseY);
        ctx.moveTo(highX, bracketY);
        ctx.lineTo(highX, baseY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(lowX, bracketY);
        ctx.lineTo(highX, bracketY);
        ctx.stroke();
        ctx.fillStyle = "#fde68a";
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(
          `TARGET SPAN: ${state.calibration.intervalLow.toFixed(1)} \u2013 ${state.calibration.intervalHigh.toFixed(1)} mm`,
          (lowX + highX) * 0.5,
          bracketY - 6
        );
      }
      const showTargetCurve = state.screen === "playing" && state.mode === "calibration" && state.calibration?.kind === "curve_fit" || state.status === "SHUTDOWN";
      if (showTargetCurve) {
        const tMu = state.status === "SHUTDOWN" ? state.shutdownTargetMu : state.calibration.targetMu;
        const tSigma = state.status === "SHUTDOWN" ? state.shutdownTargetSigma : state.calibration.targetSigma;
        const isAligned = Math.abs(mu - tMu) < 0.05 && Math.abs(sigma - tSigma) < 0.05;
        ctx.save();
        ctx.strokeStyle = isAligned ? "#34d399" : "#f59e0b";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        this.strokeCurve(ctx, tMu, tSigma, xMin, xMax, toPxX, toPxY);
        ctx.restore();
      }
      for (let k = -3; k <= 3; k++) {
        const xVal = mu + k * sigma;
        if (xVal < xMin || xVal > xMax) continue;
        const px = toPxX(xVal);
        const py = toPxY(gaussianPdf(xVal, mu, sigma));
        ctx.strokeStyle = k === 0 ? "rgba(34, 211, 238, 0.85)" : Math.abs(k) === 1 ? "rgba(45, 212, 191, 0.45)" : Math.abs(k) === 2 ? "rgba(56, 189, 248, 0.42)" : "rgba(245, 158, 11, 0.48)";
        ctx.lineWidth = k === 0 ? 2 : 1.2;
        ctx.setLineDash(k === 0 ? [] : [4, 4]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, baseY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = k === 0 ? "#22d3ee" : Math.abs(k) === 3 ? "#fbbf24" : "#94a3b8";
        ctx.font = k === 0 ? '700 12px "Space Mono", monospace' : '400 11px "Space Mono", monospace';
        ctx.textAlign = "center";
        const sigTxt = k === 0 ? "\u03BC" : `${k > 0 ? "+" : ""}${k}\u03C3`;
        ctx.fillText(sigTxt, px, baseY + 16);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = '400 10px "Space Mono", monospace';
        ctx.fillText(xVal.toFixed(1), px, baseY + 30);
      }
      ctx.save();
      ctx.strokeStyle = state.status === "SHUTDOWN" ? "#fb7185" : "#22d3ee";
      ctx.lineWidth = 3;
      ctx.shadowColor = state.status === "SHUTDOWN" ? "#f43f5e" : "#22d3ee";
      ctx.shadowBlur = 14;
      this.strokeCurve(ctx, mu, sigma, xMin, xMax, toPxX, toPxY);
      ctx.restore();
      ctx.strokeStyle = "rgba(226, 241, 255, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, baseY);
      ctx.lineTo(gx + gw, baseY);
      ctx.stroke();
      if (state.screen !== "title") {
        const pctText = band === 0 ? "68%  |  95%  |  99.7%" : band === 1 ? "68%  (\xB11\u03C3)" : band === 2 ? "95%  (\xB12\u03C3)" : "99.7%  (\xB13\u03C3)";
        const badgeW = band === 0 ? 186 : 132;
        const badgeX = Math.max(gx + badgeW * 0.5, Math.min(gx + gw - badgeW * 0.5, toPxX(mu)));
        const badgeY = gy + 26;
        ctx.fillStyle = "rgba(6, 18, 32, 0.86)";
        ctx.strokeStyle = band === 3 ? "#f59e0b" : "#22d3ee";
        ctx.lineWidth = 1.25;
        this.roundRect(ctx, badgeX - badgeW * 0.5, badgeY - 13, badgeW, 24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f0f9ff";
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(pctText, badgeX, badgeY + 3);
      }
      if (state.screen === "playing" && state.mode === "liveline") {
        this.drawLiveLineOverlay(ctx, plot, gx, gy, gw, baseY, toPxX, toPxY, state);
      }
      ctx.restore();
    }
    drawLiveLineOverlay(ctx, plot, gx, gy, gw, baseY, toPxX, toPxY, state) {
      for (const dot of state.liveHistory) {
        const px = toPxX(Math.max(plot.xMin, Math.min(plot.xMax, dot.x)));
        const py = toPxY(gaussianPdf(dot.x, state.mu, state.sigma));
        ctx.fillStyle = dot.severity === "pass" ? `rgba(52, 211, 153, ${dot.alpha})` : dot.severity === "warn" ? `rgba(245, 158, 11, ${dot.alpha})` : `rgba(244, 63, 94, ${dot.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const part = state.livePart;
      if (!part) return;
      const barY = plot.y + 12;
      const progress = Math.min(1, part.age / part.timeLimit);
      ctx.fillStyle = "rgba(15, 32, 54, 0.9)";
      this.roundRect(ctx, gx, barY, gw, 26, 6);
      ctx.fill();
      const remain = Math.max(0, 1 - progress);
      const barCol = remain > 0.4 ? "#22d3ee" : remain > 0.2 ? "#f59e0b" : "#f43f5e";
      ctx.fillStyle = barCol;
      ctx.globalAlpha = 0.25;
      this.roundRect(ctx, gx + 2, barY + 2, (gw - 4) * remain, 22, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      const clampedX = Math.max(plot.xMin + 0.5, Math.min(plot.xMax - 0.5, part.x));
      const targetPx = toPxX(clampedX);
      const entryEase = Math.min(1, part.age / 0.35);
      const bearingPx = gx + 20 + (targetPx - (gx + 20)) * (1 - Math.pow(1 - entryEase, 3));
      if (this.bearingReady) {
        ctx.drawImage(this.bearingImg, bearingPx - 16, barY - 3, 32, 32);
      } else {
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.arc(bearingPx, barY + 13, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      const curvePy = toPxY(gaussianPdf(clampedX, state.mu, state.sigma));
      const pinColor = part.severity === "pass" ? "#34d399" : part.severity === "warn" ? "#f59e0b" : "#f43f5e";
      ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(bearingPx, barY + 28);
      ctx.lineTo(targetPx, curvePy);
      ctx.stroke();
      ctx.setLineDash([]);
      const pulse = 7 + Math.sin(state.time * 10) * 2;
      ctx.fillStyle = pinColor;
      ctx.shadowColor = pinColor;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(targetPx, curvePy, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      const labelY = Math.max(gy + 16, curvePy - 20);
      ctx.fillStyle = "rgba(4, 12, 22, 0.92)";
      ctx.strokeStyle = pinColor;
      ctx.lineWidth = 1.25;
      const chipX = Math.max(gx + 58, Math.min(gx + gw - 58, targetPx));
      this.roundRect(ctx, chipX - 58, labelY - 14, 116, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`x=${part.x.toFixed(1)} (${formatSigned(part.z, 2)}\u03C3)`, chipX, labelY + 1);
    }
    /** Standardized Normal Distribution N(0, 1) view for Z-Score Mode */
    drawZScoreCurve(ctx, plot, state) {
      const padL = 28;
      const padR = 28;
      const padT = 36;
      const padB = 46;
      const gx = plot.x + padL;
      const gy = plot.y + padT;
      const gw = plot.w - padL - padR;
      const gh = plot.h - padT - padB;
      const baseY = gy + gh;
      const zMin = plot.xMin;
      const zMax = plot.xMax;
      const toPxX = (z) => gx + (z - zMin) / (zMax - zMin) * gw;
      const maxPdf = gaussianPdf(0, 0, 1) * 1.12;
      const toPxY = (pdfVal) => baseY - pdfVal / maxPdf * (gh * 0.9);
      ctx.save();
      this.fillCurveRange(ctx, -3, 3, 0, 1, zMin, zMax, toPxX, toPxY, baseY, "rgba(245, 158, 11, 0.08)");
      this.fillCurveRange(ctx, -2, 2, 0, 1, zMin, zMax, toPxX, toPxY, baseY, "rgba(56, 189, 248, 0.13)");
      this.fillCurveRange(ctx, -1, 1, 0, 1, zMin, zMax, toPxX, toPxY, baseY, "rgba(20, 184, 166, 0.20)");
      for (let z = -3; z <= 3; z++) {
        const px = toPxX(z);
        const py = toPxY(gaussianPdf(z, 0, 1));
        ctx.strokeStyle = z === 0 ? "rgba(34, 211, 238, 0.8)" : "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = z === 0 ? 2 : 1;
        ctx.setLineDash(z === 0 ? [] : [4, 4]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, baseY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = z === 0 ? "#22d3ee" : "#cbd5e1";
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(z === 0 ? "z = 0" : `${z > 0 ? "+" : ""}${z}\u03C3`, px, baseY + 18);
      }
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 12;
      this.strokeCurve(ctx, 0, 1, zMin, zMax, toPxX, toPxY);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(226, 241, 255, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, baseY);
      ctx.lineTo(gx + gw, baseY);
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText("STANDARD NORMAL DISTRIBUTION  N(0, 1)", gx + 4, gy - 10);
      const zc = state.zscore;
      if (zc) {
        if (zc.revealed) {
          this.drawZPin(ctx, toPxX, toPxY, baseY, zc.machineA.z, "#22d3ee", `A: z=${formatSigned(zc.machineA.z, 2)}`, 0);
          if (zc.kind !== "compute_z") {
            this.drawZPin(ctx, toPxX, toPxY, baseY, zc.machineB.z, "#f59e0b", `B: z=${formatSigned(zc.machineB.z, 2)}`, 26);
          }
        } else {
          ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
          ctx.font = '700 13px "Chakra Petch", sans-serif';
          ctx.textAlign = "center";
          ctx.fillText("Select an answer below to plot standardized z-scores on N(0, 1)", gx + gw * 0.5, gy + 24);
        }
      }
      ctx.restore();
    }
    drawZPin(ctx, toPxX, toPxY, baseY, z, color, label, yOffset) {
      const cz = Math.max(-3.9, Math.min(3.9, z));
      const px = toPxX(cz);
      const py = toPxY(gaussianPdf(cz, 0, 1));
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, baseY);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fill();
      const chipY = Math.max(py - 28 - yOffset, 60);
      ctx.fillStyle = "rgba(5, 14, 26, 0.94)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, px - 54, chipY - 12, 108, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(label, px, chipY + 3);
    }
    fillCurveRange(ctx, a, b, mu, sigma, xMin, xMax, toPxX, toPxY, baseY, fillStyle) {
      const lo = Math.max(xMin, a);
      const hi = Math.min(xMax, b);
      if (lo >= hi) return;
      const steps = 64;
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(toPxX(lo), baseY);
      for (let i = 0; i <= steps; i++) {
        const xv = lo + (hi - lo) * i / steps;
        ctx.lineTo(toPxX(xv), toPxY(gaussianPdf(xv, mu, sigma)));
      }
      ctx.lineTo(toPxX(hi), baseY);
      ctx.closePath();
      ctx.fill();
    }
    strokeCurve(ctx, mu, sigma, xMin, xMax, toPxX, toPxY) {
      const steps = 140;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const xv = xMin + (xMax - xMin) * i / steps;
        const px = toPxX(xv);
        const py = toPxY(gaussianPdf(xv, mu, sigma));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    drawStatusFlash(ctx, W, H, color, intensity) {
      const rgb = color === "emerald" ? "52, 211, 153" : color === "amber" ? "245, 158, 11" : "244, 63, 94";
      ctx.save();
      const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.15, W * 0.5, H * 0.5, Math.max(W, H) * 0.65);
      grad.addColorStop(0, `rgba(${rgb}, 0)`);
      grad.addColorStop(1, `rgba(${rgb}, ${(intensity * 0.36).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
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

  // src/main.ts
  var HIGH_SCORE_KEY = "sigma_band_lab_high_score";
  var audio = createAudio({
    bgmVolume: 0.32,
    sfxVolume: 0.72,
    muteStorageKey: "sigma_band_lab_muted",
    defaultSfxMinGapMs: 40
  });
  var audioLoaded = false;
  var audioUnlocked = false;
  async function ensureAudioReady() {
    if (!audioUnlocked) {
      audioUnlocked = true;
      audio.unlock();
    }
    if (!audioLoaded) {
      audioLoaded = true;
      await audio.load({
        bgm: "assets/audio/bgm_lab.mp3",
        ping: "assets/audio/ping.wav",
        success: "assets/audio/success.wav",
        warning: "assets/audio/warning.wav",
        error: "assets/audio/error.wav",
        shutdown: "assets/audio/shutdown.wav",
        tick: "assets/audio/tick.wav",
        click: "assets/audio/click.wav"
      });
    }
    if (!audio.isMuted()) {
      audio.playBgm("bgm", { loop: true, volume: 0.3, fadeMs: 600 });
    }
  }
  function playSfx(name, volume = 0.75) {
    if (!audioUnlocked) return;
    audio.playSfx(name, { volume });
  }
  var SigmaBandLab = class {
    state;
    renderer;
    selectedTitleMode = "calibration";
    feedbackTimer = 0;
    nextChallengeTimer = 0;
    lastFrameMs = 0;
    rafId = 0;
    lastGamepadBtns = [];
    // DOM refs
    canvas;
    titleScreen;
    hudLayer;
    statusDot;
    machineStatusEl;
    hudScore;
    hudStreak;
    hudIntegrity;
    btnMute;
    muteIcon;
    missionBadge;
    missionPrompt;
    missionFormula;
    feedbackBar;
    feedbackIcon;
    feedbackMsg;
    controlsCalibration;
    controlsZscore;
    controlsLiveline;
    controlsShutdown;
    sliderMu;
    sliderSigma;
    valMu;
    valSigma;
    btnSubmitCalibration;
    zaName;
    zaMu;
    zaSigma;
    zaX;
    zbName;
    zbMu;
    zbSigma;
    zbX;
    cardMachineB;
    zscoreChoicesEl;
    liveSpec;
    liveX;
    liveZ;
    liveCount;
    shutdownMu;
    shutdownSigma;
    valShutdownMu;
    valShutdownSigma;
    shutdownTargetText;
    constructor() {
      this.canvas = this.getEl("lab-canvas");
      this.renderer = new LabRenderer(this.canvas);
      this.titleScreen = this.getEl("title-screen");
      this.hudLayer = this.getEl("hud-layer");
      this.statusDot = this.getEl("status-dot");
      this.machineStatusEl = this.getEl("machine-status");
      this.hudScore = this.getEl("hud-score");
      this.hudStreak = this.getEl("hud-streak");
      this.hudIntegrity = this.getEl("hud-integrity");
      this.btnMute = this.getEl("btn-mute");
      this.muteIcon = this.getEl("mute-icon");
      this.missionBadge = this.getEl("mission-badge");
      this.missionPrompt = this.getEl("mission-prompt");
      this.missionFormula = this.getEl("mission-formula");
      this.feedbackBar = this.getEl("feedback-bar");
      this.feedbackIcon = this.getEl("feedback-icon");
      this.feedbackMsg = this.getEl("feedback-msg");
      this.controlsCalibration = this.getEl("controls-calibration");
      this.controlsZscore = this.getEl("controls-zscore");
      this.controlsLiveline = this.getEl("controls-liveline");
      this.controlsShutdown = this.getEl("controls-shutdown");
      this.sliderMu = this.getEl("slider-mu");
      this.sliderSigma = this.getEl("slider-sigma");
      this.valMu = this.getEl("val-mu");
      this.valSigma = this.getEl("val-sigma");
      this.btnSubmitCalibration = this.getEl("btn-submit-calibration");
      this.zaName = this.getEl("za-name");
      this.zaMu = this.getEl("za-mu");
      this.zaSigma = this.getEl("za-sigma");
      this.zaX = this.getEl("za-x");
      this.zbName = this.getEl("zb-name");
      this.zbMu = this.getEl("zb-mu");
      this.zbSigma = this.getEl("zb-sigma");
      this.zbX = this.getEl("zb-x");
      this.cardMachineB = this.getEl("card-machine-b");
      this.zscoreChoicesEl = this.getEl("zscore-choices");
      this.liveSpec = this.getEl("live-spec");
      this.liveX = this.getEl("live-x");
      this.liveZ = this.getEl("live-z");
      this.liveCount = this.getEl("live-count");
      this.shutdownMu = this.getEl("shutdown-mu");
      this.shutdownSigma = this.getEl("shutdown-sigma");
      this.valShutdownMu = this.getEl("val-shutdown-mu");
      this.valShutdownSigma = this.getEl("val-shutdown-sigma");
      this.shutdownTargetText = this.getEl("shutdown-target-text");
      this.state = {
        screen: "title",
        mode: "calibration",
        status: "ONLINE",
        score: 0,
        highScore: 0,
        streak: 0,
        lives: 3,
        maxLives: 3,
        mu: 50,
        sigma: 2,
        activeBand: 1,
        calibration: null,
        zscore: null,
        livePart: null,
        liveBatchCount: 0,
        liveHistory: [],
        shutdownTargetMu: 50,
        shutdownTargetSigma: 1.5,
        flash: { color: "emerald", intensity: 0 },
        time: 0,
        paused: false,
        player: {
          mu: 50,
          sigma: 2,
          activeBand: 1,
          status: "ONLINE"
        }
      };
      this.bindEvents();
      this.hydrateStorage();
      this.syncMuteUI();
      this.exposeHandle();
      document.fonts?.ready.catch(() => void 0);
      this.lastFrameMs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    getEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    async hydrateStorage() {
      const saved = await loadState(HIGH_SCORE_KEY, 0);
      if (typeof saved === "number" && Number.isFinite(saved)) {
        this.state.highScore = Math.max(this.state.highScore, saved);
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      document.querySelectorAll("[data-start-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ensureAudioReady();
          playSfx("click", 0.6);
          const mode = btn.dataset.startMode;
          this.selectedTitleMode = mode;
          document.querySelectorAll("[data-start-mode]").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
        });
      });
      this.getEl("btn-start-lab").addEventListener("click", () => {
        ensureAudioReady();
        playSfx("ping", 0.8);
        this.startMode(this.selectedTitleMode);
      });
      document.querySelectorAll(".mode-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          ensureAudioReady();
          playSfx("click", 0.65);
          const mode = tab.dataset.mode;
          this.startMode(mode);
        });
      });
      this.btnMute.addEventListener("click", () => {
        ensureAudioReady();
        audio.toggleMute();
        this.syncMuteUI();
        if (!audio.isMuted()) {
          audio.playBgm("bgm", { loop: true, volume: 0.3, fadeMs: 300 });
          playSfx("click", 0.5);
        }
      });
      this.sliderMu.addEventListener("input", () => {
        ensureAudioReady();
        this.setMu(parseFloat(this.sliderMu.value));
        playSfx("tick", 0.35);
      });
      this.sliderSigma.addEventListener("input", () => {
        ensureAudioReady();
        this.setSigma(parseFloat(this.sliderSigma.value));
        playSfx("tick", 0.35);
      });
      document.querySelectorAll(".band-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          ensureAudioReady();
          const band = Number(btn.dataset.band);
          this.setActiveBand(band);
          playSfx("ping", 0.55);
        });
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.state.screen !== "playing" || this.state.mode !== "calibration") return;
        ensureAudioReady();
        const hit = this.renderer.hitTestSigmaBand(e.clientX, e.clientY, this.state);
        if (hit !== null) {
          this.setActiveBand(hit);
          playSfx("ping", 0.55);
        }
      });
      this.btnSubmitCalibration.addEventListener("click", () => {
        ensureAudioReady();
        this.submitCalibration();
      });
      this.getEl("btn-live-pass").addEventListener("click", () => {
        ensureAudioReady();
        this.classifyLivePart("pass");
      });
      this.getEl("btn-live-warn").addEventListener("click", () => {
        ensureAudioReady();
        this.classifyLivePart("warn");
      });
      this.getEl("btn-live-crit").addEventListener("click", () => {
        ensureAudioReady();
        this.classifyLivePart("crit");
      });
      this.shutdownMu.addEventListener("input", () => {
        ensureAudioReady();
        this.setMu(parseFloat(this.shutdownMu.value));
        playSfx("tick", 0.35);
      });
      this.shutdownSigma.addEventListener("input", () => {
        ensureAudioReady();
        this.setSigma(parseFloat(this.shutdownSigma.value));
        playSfx("tick", 0.35);
      });
      this.getEl("btn-reboot-line").addEventListener("click", () => {
        ensureAudioReady();
        this.attemptRebootLine();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          ensureAudioReady();
          audio.toggleMute();
          this.syncMuteUI();
          return;
        }
        if (this.state.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            ensureAudioReady();
            playSfx("ping", 0.8);
            this.startMode(this.selectedTitleMode);
          }
          return;
        }
        if (this.state.status === "SHUTDOWN") {
          if (e.key === "Enter") {
            this.attemptRebootLine();
          }
          return;
        }
        if (this.state.mode === "calibration") {
          if (e.key === "1") this.setActiveBand(1);
          else if (e.key === "2") this.setActiveBand(2);
          else if (e.key === "3") this.setActiveBand(3);
          else if (e.key === "0") this.setActiveBand(0);
          else if (e.key === "Enter") this.submitCalibration();
        } else if (this.state.mode === "liveline") {
          if (e.key === "1") this.classifyLivePart("pass");
          else if (e.key === "2") this.classifyLivePart("warn");
          else if (e.key === "3") this.classifyLivePart("crit");
        }
      });
    }
    syncMuteUI() {
      const muted = audio.isMuted();
      this.muteIcon.textContent = muted ? "MUTED" : "AUDIO ON";
      this.btnMute.classList.toggle("muted", muted);
    }
    setMu(val) {
      const clamped = Math.max(40, Math.min(60, Math.round(val * 2) / 2));
      this.state.mu = clamped;
      this.state.player.mu = clamped;
      this.sliderMu.value = String(clamped);
      this.shutdownMu.value = String(clamped);
      this.valMu.textContent = `${clamped.toFixed(1)} mm`;
      this.valShutdownMu.textContent = `${clamped.toFixed(1)} mm`;
    }
    setSigma(val) {
      const clamped = Math.max(0.5, Math.min(4, Math.round(val * 4) / 4));
      this.state.sigma = clamped;
      this.state.player.sigma = clamped;
      this.sliderSigma.value = String(clamped);
      this.shutdownSigma.value = String(clamped);
      this.valSigma.textContent = `${clamped.toFixed(2)} mm`;
      this.valShutdownSigma.textContent = `${clamped.toFixed(2)} mm`;
    }
    setActiveBand(band) {
      this.state.activeBand = band;
      this.state.player.activeBand = band;
      document.querySelectorAll(".band-btn").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.band) === band);
      });
    }
    startMode(mode) {
      this.state.screen = "playing";
      this.state.mode = mode;
      this.state.status = "ONLINE";
      this.state.player.status = "ONLINE";
      this.state.lives = this.state.maxLives;
      this.nextChallengeTimer = 0;
      this.titleScreen.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      document.querySelectorAll(".mode-tab").forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.mode === mode);
      });
      this.controlsCalibration.classList.toggle("hidden", mode !== "calibration");
      this.controlsZscore.classList.toggle("hidden", mode !== "zscore");
      this.controlsLiveline.classList.toggle("hidden", mode !== "liveline");
      this.controlsShutdown.classList.add("hidden");
      if (mode === "calibration") {
        this.loadNextCalibration("curve_fit");
      } else if (mode === "zscore") {
        this.loadNextZScore();
      } else {
        this.startLiveLineRun();
      }
      this.updateHUD();
    }
    loadNextCalibration(forceKind) {
      const ch = generateCalibrationChallenge(forceKind);
      this.state.calibration = ch;
      if (ch.kind === "curve_fit") {
        const startMu = ch.targetMu >= 50 ? ch.targetMu - 3.5 : ch.targetMu + 3.5;
        const startSigma = ch.targetSigma >= 2 ? 1 : 2.5;
        this.setMu(startMu);
        this.setSigma(startSigma);
        this.setActiveBand(ch.targetBand ?? 1);
        this.sliderMu.disabled = false;
        this.sliderSigma.disabled = false;
        this.btnSubmitCalibration.textContent = "LOCK CALIBRATION";
        this.missionBadge.textContent = "CURVE FIT";
      } else {
        this.setMu(ch.targetMu);
        this.setSigma(ch.targetSigma);
        this.setActiveBand(0);
        this.sliderMu.disabled = true;
        this.sliderSigma.disabled = true;
        this.btnSubmitCalibration.textContent = "CONFIRM BAND";
        this.missionBadge.textContent = "EMPIRICAL RULE";
      }
      this.missionPrompt.textContent = ch.prompt;
      this.missionFormula.textContent = ch.formulaHint;
    }
    submitCalibration() {
      const ch = this.state.calibration;
      if (!ch) return;
      if (ch.kind === "curve_fit") {
        const muOk = Math.abs(this.state.mu - ch.targetMu) <= 0.25;
        const sigOk = Math.abs(this.state.sigma - ch.targetSigma) <= 0.15;
        if (muOk && sigOk) {
          this.recordSuccess(
            150,
            `Calibrated! \u03BC = ${ch.targetMu.toFixed(1)} mm, \u03C3 = ${ch.targetSigma.toFixed(2)} mm aligned to spec.`
          );
          this.nextChallengeTimer = 1.6;
        } else {
          const diffMu = this.state.mu - ch.targetMu;
          const diffSig = this.state.sigma - ch.targetSigma;
          const hint = !muOk ? `Shift \u03BC ${diffMu > 0 ? "left" : "right"} toward ${ch.targetMu.toFixed(1)} mm.` : `Adjust \u03C3 ${diffSig > 0 ? "narrower" : "wider"} toward ${ch.targetSigma.toFixed(2)} mm.`;
          this.recordError(`Off target \u2014 ${hint}`);
        }
        return;
      }
      if (this.state.activeBand === ch.targetBand && ch.targetBand) {
        const pct = empiricalPercent(ch.targetBand);
        this.recordSuccess(
          150,
          `Exact! ${ch.intervalLow?.toFixed(1)} to ${ch.intervalHigh?.toFixed(1)} mm is \u03BC \xB1 ${ch.targetBand}\u03C3 = ${pct} of parts.`
        );
        this.nextChallengeTimer = 1.8;
      } else {
        const span = ((ch.intervalHigh ?? 0) - ch.targetMu) / ch.targetSigma;
        this.recordError(
          `Check distance from \u03BC: (${ch.intervalHigh?.toFixed(1)} \u2212 ${ch.targetMu.toFixed(1)}) / ${ch.targetSigma.toFixed(2)} = ${Math.round(span)}\u03C3.`
        );
      }
    }
    loadNextZScore() {
      const ch = generateZScoreChallenge();
      this.state.zscore = ch;
      this.missionBadge.textContent = "Z-SCORE";
      this.missionPrompt.textContent = ch.prompt;
      this.missionFormula.textContent = ch.formulaHint;
      this.zaName.textContent = ch.machineA.name;
      this.zaMu.textContent = ch.machineA.mu.toFixed(1);
      this.zaSigma.textContent = ch.machineA.sigma.toFixed(1);
      this.zaX.textContent = ch.machineA.x.toFixed(1);
      this.zbName.textContent = ch.machineB.name;
      this.zbMu.textContent = ch.machineB.mu.toFixed(1);
      this.zbSigma.textContent = ch.machineB.sigma.toFixed(1);
      this.zbX.textContent = ch.machineB.x.toFixed(1);
      this.cardMachineB.classList.toggle("hidden", ch.kind === "compute_z");
      this.zscoreChoicesEl.innerHTML = "";
      for (const choice of ch.choices) {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.textContent = choice.label;
        btn.addEventListener("click", () => {
          ensureAudioReady();
          this.submitZScoreChoice(choice.isCorrect);
        });
        this.zscoreChoicesEl.appendChild(btn);
      }
    }
    submitZScoreChoice(isCorrect) {
      const ch = this.state.zscore;
      if (!ch || ch.revealed) return;
      ch.revealed = true;
      if (isCorrect) {
        this.recordSuccess(175, `Correct! ${ch.explanation}`);
      } else {
        this.recordError(`Not quite \u2014 ${ch.explanation}`);
      }
      this.nextChallengeTimer = 2.2;
    }
    startLiveLineRun() {
      this.state.status = "ONLINE";
      this.state.player.status = "ONLINE";
      this.state.lives = this.state.maxLives;
      this.state.liveBatchCount = 0;
      this.state.liveHistory = [];
      this.setMu(50);
      this.setSigma(1.5);
      this.setActiveBand(0);
      this.controlsLiveline.classList.remove("hidden");
      this.controlsShutdown.classList.add("hidden");
      this.missionBadge.textContent = "LIVE LINE";
      this.missionPrompt.textContent = "Classify incoming bearings: PASS (\u22642\u03C3), FLAG warning (2\u20133\u03C3), or CRITICAL (>3\u03C3).";
      this.missionFormula.textContent = "PASS \u22642\u03C3 | WARN 2-3\u03C3 | CRIT >3\u03C3";
      this.spawnNextLivePart();
    }
    spawnNextLivePart() {
      const part = generateLivePart(this.state.mu, this.state.sigma, this.state.liveBatchCount);
      this.state.livePart = part;
      this.updateLiveTelemetry();
      playSfx("ping", 0.45);
    }
    updateLiveTelemetry() {
      const p = this.state.livePart;
      this.liveSpec.textContent = `\u03BC=${this.state.mu.toFixed(1)} \u03C3=${this.state.sigma.toFixed(2)}`;
      this.liveCount.textContent = String(this.state.liveBatchCount);
      if (p) {
        this.liveX.textContent = `${p.x.toFixed(2)} mm`;
        this.liveZ.textContent = `z = ${formatSigned(p.z, 2)}`;
      }
    }
    classifyLivePart(choice) {
      if (this.state.mode !== "liveline" || this.state.status === "SHUTDOWN") return;
      const part = this.state.livePart;
      if (!part || part.classified) return;
      part.classified = true;
      this.state.liveHistory.push({
        x: part.x,
        z: part.z,
        severity: part.severity,
        alpha: 0.9
      });
      if (this.state.liveHistory.length > 26) {
        this.state.liveHistory.shift();
      }
      if (choice === part.severity) {
        part.classificationResult = "correct";
        this.state.liveBatchCount += 1;
        const pts = part.severity === "crit" ? 160 : part.severity === "warn" ? 120 : 90;
        const label = part.severity === "pass" ? "In spec (|z| \u2264 2\u03C3)" : part.severity === "warn" ? "Flagged \xB12\u03C3 warning" : "Stopped \xB13\u03C3 critical defect";
        this.recordSuccess(pts, `${label}: z = ${formatSigned(part.z, 2)}.`);
        this.nextChallengeTimer = 0.65;
      } else {
        part.classificationResult = "wrong";
        const expected = part.severity === "pass" ? "PASS (|z| \u2264 2)" : part.severity === "warn" ? "FLAG \xB12\u03C3 (2 < |z| \u2264 3)" : "CRITICAL \xB13\u03C3 (|z| > 3)";
        this.applySafetyStrike(`Missed! z = ${formatSigned(part.z, 2)} required ${expected}.`);
      }
      this.updateLiveTelemetry();
      this.updateHUD();
    }
    applySafetyStrike(reason) {
      this.state.lives = Math.max(0, this.state.lives - 1);
      this.state.streak = 0;
      if (this.state.lives <= 0) {
        this.triggerMachineShutdown();
      } else {
        this.state.status = this.state.lives === 1 ? "WARNING" : "ONLINE";
        this.state.player.status = this.state.status;
        this.triggerFlash(this.state.lives === 1 ? "amber" : "crimson", 0.85);
        playSfx(this.state.lives === 1 ? "warning" : "error", 0.8);
        this.showFeedback("error", reason);
        this.nextChallengeTimer = 1.2;
      }
      this.updateHUD();
    }
    triggerMachineShutdown() {
      this.state.status = "SHUTDOWN";
      this.state.player.status = "SHUTDOWN";
      this.state.livePart = null;
      this.nextChallengeTimer = 0;
      this.state.shutdownTargetMu = 50;
      this.state.shutdownTargetSigma = 1.5;
      this.setMu(45.5);
      this.setSigma(2.75);
      this.controlsLiveline.classList.add("hidden");
      this.controlsShutdown.classList.remove("hidden");
      this.missionBadge.textContent = "SHUTDOWN";
      this.missionPrompt.textContent = "SAFETY LIMIT EXCEEDED! Production line halted. Recalibrate \u03BC = 50.0 mm and \u03C3 = 1.50 mm to reboot.";
      this.missionFormula.textContent = "TARGET: \u03BC=50.0  \u03C3=1.50";
      this.shutdownTargetText.textContent = "Align sliders to \u03BC = 50.0 mm, \u03C3 = 1.50 mm, then press REBOOT LINE.";
      this.triggerFlash("crimson", 1);
      playSfx("shutdown", 0.9);
      this.showFeedback("error", "Machine Shutdown triggered! Align sliders to the dashed target curve to reboot.");
      this.updateHUD();
    }
    attemptRebootLine() {
      const muOk = Math.abs(this.state.mu - this.state.shutdownTargetMu) <= 0.25;
      const sigOk = Math.abs(this.state.sigma - this.state.shutdownTargetSigma) <= 0.15;
      if (muOk && sigOk) {
        playSfx("success", 0.9);
        this.triggerFlash("emerald", 1);
        this.showFeedback("success", "Recalibration verified! Production line back ONLINE.");
        this.startLiveLineRun();
      } else {
        playSfx("error", 0.75);
        this.triggerFlash("amber", 0.7);
        this.showFeedback(
          "error",
          `Still off target \u2014 set \u03BC = ${this.state.shutdownTargetMu.toFixed(1)} mm and \u03C3 = ${this.state.shutdownTargetSigma.toFixed(2)} mm.`
        );
      }
    }
    recordSuccess(points, message) {
      this.state.streak += 1;
      const bonus = Math.min(100, (this.state.streak - 1) * 20);
      this.state.score += points + bonus;
      if (this.state.score > this.state.highScore) {
        this.state.highScore = this.state.score;
        saveState(HIGH_SCORE_KEY, this.state.highScore).catch(() => void 0);
      }
      this.triggerFlash("emerald", 0.9);
      playSfx("success", 0.85);
      this.showFeedback("success", message);
      this.updateHUD();
    }
    recordError(message) {
      this.state.streak = 0;
      this.triggerFlash("crimson", 0.75);
      playSfx("error", 0.8);
      this.showFeedback("error", message);
      this.updateHUD();
    }
    triggerFlash(color, intensity) {
      this.state.flash.color = color;
      this.state.flash.intensity = intensity;
    }
    showFeedback(kind, msg) {
      this.feedbackBar.classList.remove("hidden", "success", "error", "info");
      this.feedbackBar.classList.add(kind);
      this.feedbackIcon.textContent = kind === "success" ? "\u2713" : kind === "error" ? "!" : "i";
      this.feedbackMsg.textContent = msg;
      this.feedbackTimer = 3.2;
    }
    updateHUD() {
      this.hudScore.textContent = String(this.state.score);
      this.hudStreak.textContent = String(this.state.streak);
      const statusLower = this.state.status.toLowerCase();
      this.machineStatusEl.textContent = this.state.status;
      this.machineStatusEl.className = `status-pill ${statusLower}`;
      this.statusDot.className = `brand-dot ${statusLower}`;
      const pips = this.hudIntegrity.querySelectorAll(".pip");
      pips.forEach((pip, idx) => {
        pip.classList.toggle("active", idx < this.state.lives);
      });
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const gp = pads.find((p) => p && p.connected);
      if (!gp) return;
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.lastGamepadBtns[idx];
      if (this.state.screen === "title" && justPressed(0)) {
        ensureAudioReady();
        this.startMode(this.selectedTitleMode);
      } else if (this.state.screen === "playing") {
        const axisX = gp.axes[0] ?? 0;
        const axisY = gp.axes[1] ?? 0;
        if (this.state.mode === "calibration" || this.state.status === "SHUTDOWN") {
          if (Math.abs(axisX) > 0.25) this.setMu(this.state.mu + axisX * 8 * dt);
          if (Math.abs(axisY) > 0.25) this.setSigma(this.state.sigma - axisY * 2.5 * dt);
          if (justPressed(0)) {
            if (this.state.status === "SHUTDOWN") this.attemptRebootLine();
            else this.submitCalibration();
          }
        } else if (this.state.mode === "liveline") {
          if (justPressed(0)) this.classifyLivePart("pass");
          if (justPressed(2)) this.classifyLivePart("warn");
          if (justPressed(1)) this.classifyLivePart("crit");
        }
      }
      this.lastGamepadBtns = gp.buttons.map((b) => b.pressed);
    }
    step(dt) {
      if (this.state.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.state.time += clampedDt;
      if (this.state.screen === "title") {
        this.state.mu = 50 + Math.sin(this.state.time * 0.55) * 3.2;
        this.state.sigma = 2 + Math.cos(this.state.time * 0.42) * 0.55;
        this.state.activeBand = Math.floor(this.state.time / 3.2) % 3 + 1;
      }
      if (this.state.flash.intensity > 0) {
        this.state.flash.intensity = Math.max(0, this.state.flash.intensity - clampedDt * 2.2);
      }
      if (this.feedbackTimer > 0) {
        this.feedbackTimer -= clampedDt;
        if (this.feedbackTimer <= 0) {
          this.feedbackBar.classList.add("hidden");
        }
      }
      if (this.nextChallengeTimer > 0) {
        this.nextChallengeTimer -= clampedDt;
        if (this.nextChallengeTimer <= 0 && this.state.screen === "playing" && this.state.status !== "SHUTDOWN") {
          if (this.state.mode === "calibration") {
            this.loadNextCalibration();
          } else if (this.state.mode === "zscore") {
            this.loadNextZScore();
          } else if (this.state.mode === "liveline") {
            this.spawnNextLivePart();
          }
        }
      }
      if (this.state.screen === "playing" && this.state.mode === "liveline" && this.state.status !== "SHUTDOWN" && this.state.livePart && !this.state.livePart.classified) {
        this.state.livePart.age += clampedDt;
        if (this.state.livePart.age >= this.state.livePart.timeLimit) {
          this.state.livePart.classified = true;
          this.state.livePart.classificationResult = "missed";
          this.applySafetyStrike(
            `Timeout! Bearing (z = ${formatSigned(this.state.livePart.z, 2)}) slipped past inspection.`
          );
        }
      }
      this.pollGamepad(clampedDt);
    }
    loop = (nowMs) => {
      const dt = (nowMs - this.lastFrameMs) / 1e3;
      this.lastFrameMs = nowMs;
      this.step(dt);
      this.renderer.render(this.state);
      this.rafId = requestAnimationFrame(this.loop);
    };
    exposeHandle() {
      window.game = {
        state: this.state,
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.renderer.render(this.state);
        },
        pause: () => {
          this.state.paused = true;
        },
        resume: () => {
          this.state.paused = false;
        },
        startMode: (mode) => {
          this.startMode(mode);
        }
      };
    }
  };
  new SigmaBandLab();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9tYXRoLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ2FsaWJyYXRpb25DaGFsbGVuZ2UsXG4gIExpdmVQYXJ0LFxuICBQYXJ0U2V2ZXJpdHksXG4gIFpTY29yZUNoYWxsZW5nZSxcbiAgWlNjb3JlQ2hvaWNlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNRUlRfMlBJID0gTWF0aC5zcXJ0KDIgKiBNYXRoLlBJKTtcblxuLyoqIFN0YW5kYXJkIG9yIGdlbmVyYWwgR2F1c3NpYW4gcHJvYmFiaWxpdHkgZGVuc2l0eSBmdW5jdGlvbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdhdXNzaWFuUGRmKHg6IG51bWJlciwgbXU6IG51bWJlciwgc2lnbWE6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHMgPSBNYXRoLm1heCgwLjA1LCBzaWdtYSk7XG4gIGNvbnN0IHogPSAoeCAtIG11KSAvIHM7XG4gIHJldHVybiBNYXRoLmV4cCgtMC41ICogeiAqIHopIC8gKHMgKiBTUVJUXzJQSSk7XG59XG5cbi8qKiBaLXNjb3JlIHN0YW5kYXJkaXphdGlvbjogeiA9ICh4IC0gbXUpIC8gc2lnbWEgKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlWlNjb3JlKHg6IG51bWJlciwgbXU6IG51bWJlciwgc2lnbWE6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAoeCAtIG11KSAvIE1hdGgubWF4KDAuMDUsIHNpZ21hKTtcbn1cblxuLyoqIEVtcGlyaWNhbCBSdWxlIHBlcmNlbnRhZ2UgZm9yICsvLSBrIHNpZ21hICovXG5leHBvcnQgZnVuY3Rpb24gZW1waXJpY2FsUGVyY2VudChiYW5kOiAxIHwgMiB8IDMpOiBzdHJpbmcge1xuICBpZiAoYmFuZCA9PT0gMSkgcmV0dXJuICc2OCUnO1xuICBpZiAoYmFuZCA9PT0gMikgcmV0dXJuICc5NSUnO1xuICByZXR1cm4gJzk5LjclJztcbn1cblxuLyoqIENsYXNzaWZ5IHBhcnQgYnkgfHp8IHRocmVzaG9sZCAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5Wih6OiBudW1iZXIpOiBQYXJ0U2V2ZXJpdHkge1xuICBjb25zdCBheiA9IE1hdGguYWJzKHopO1xuICBpZiAoYXogPD0gMi4wKSByZXR1cm4gJ3Bhc3MnO1xuICBpZiAoYXogPD0gMy4wKSByZXR1cm4gJ3dhcm4nO1xuICByZXR1cm4gJ2NyaXQnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0U2lnbmVkKHZhbDogbnVtYmVyLCBkaWdpdHMgPSAyKTogc3RyaW5nIHtcbiAgY29uc3QgZml4ZWQgPSB2YWwudG9GaXhlZChkaWdpdHMpO1xuICByZXR1cm4gdmFsID4gMCA/IGArJHtmaXhlZH1gIDogZml4ZWQ7XG59XG5cbmxldCBjaGFsbGVuZ2VTZXEgPSAxO1xuXG5jb25zdCBNQUNISU5FX05BTUVTID0gW1xuICAnTGF0aGUtMDQnLFxuICAnQ05DIE1pbGwtMDknLFxuICAnR3JpbmRlci0xMicsXG4gICdMYXNlciBCb3JlLTAyJyxcbiAgJ1NwaW5kbGUtMDcnLFxuICAnQmVhcmluZyBQcmVzcy0xNScsXG5dO1xuXG5mdW5jdGlvbiBwaWNrPFQ+KGFycjogcmVhZG9ubHkgVFtdKTogVCB7XG4gIHJldHVybiBhcnJbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYXJyLmxlbmd0aCldO1xufVxuXG4vKiogR2VuZXJhdGUgYSBDYWxpYnJhdGlvbiBjaGFsbGVuZ2UgKGFsdGVybmF0aW5nIEN1cnZlIEZpdCAmIEVtcGlyaWNhbCBSdWxlIEJhbmQpICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVDYWxpYnJhdGlvbkNoYWxsZW5nZShmb3JjZUtpbmQ/OiAnY3VydmVfZml0JyB8ICdlbXBpcmljYWxfYmFuZCcpOiBDYWxpYnJhdGlvbkNoYWxsZW5nZSB7XG4gIGNvbnN0IGlkID0gY2hhbGxlbmdlU2VxKys7XG4gIGNvbnN0IGtpbmQgPSBmb3JjZUtpbmQgPz8gKGlkICUgMiA9PT0gMSA/ICdjdXJ2ZV9maXQnIDogJ2VtcGlyaWNhbF9iYW5kJyk7XG4gIGNvbnN0IG1hY2hpbmVOYW1lID0gcGljayhNQUNISU5FX05BTUVTKTtcblxuICAvLyBDbGVhbiBoYWxmLWludGVnZXIgbXUgaW4gWzQ0LCA1Nl0sIGNsZWFuIHF1YXJ0ZXIvaGFsZiBzaWdtYSBpbiBbMS4wLCAzLjBdXG4gIGNvbnN0IG11Q2hvaWNlcyA9IFs0NSwgNDYuNSwgNDgsIDQ5LjUsIDUwLCA1MS41LCA1Mi41LCA1NCwgNTVdO1xuICBjb25zdCBzaWdtYUNob2ljZXMgPSBbMS4wLCAxLjI1LCAxLjUsIDIuMCwgMi41LCAzLjBdO1xuICBjb25zdCB0YXJnZXRNdSA9IHBpY2sobXVDaG9pY2VzKTtcbiAgY29uc3QgdGFyZ2V0U2lnbWEgPSBwaWNrKHNpZ21hQ2hvaWNlcyk7XG5cbiAgaWYgKGtpbmQgPT09ICdjdXJ2ZV9maXQnKSB7XG4gICAgY29uc3QgdXNlRW1waXJpY2FsQ2x1ZSA9IE1hdGgucmFuZG9tKCkgPCAwLjQ1O1xuICAgIGlmICh1c2VFbXBpcmljYWxDbHVlKSB7XG4gICAgICBjb25zdCBiYW5kOiAxIHwgMiA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogMjtcbiAgICAgIGNvbnN0IHBjdCA9IGJhbmQgPT09IDEgPyAnNjglJyA6ICc5NSUnO1xuICAgICAgY29uc3QgbG93ID0gKHRhcmdldE11IC0gYmFuZCAqIHRhcmdldFNpZ21hKS50b0ZpeGVkKDIpLnJlcGxhY2UoL1xcLjAwJC8sICcuMCcpO1xuICAgICAgY29uc3QgaGlnaCA9ICh0YXJnZXRNdSArIGJhbmQgKiB0YXJnZXRTaWdtYSkudG9GaXhlZCgyKS5yZXBsYWNlKC9cXC4wMCQvLCAnLjAnKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGlkLFxuICAgICAgICBraW5kLFxuICAgICAgICBtYWNoaW5lTmFtZSxcbiAgICAgICAgcHJvbXB0OiBgJHttYWNoaW5lTmFtZX06IEZpdCB0aGUgY3VydmUgc28gJHtwY3R9IG9mIHBhcnRzIGZhbGwgYmV0d2VlbiAke2xvd30gbW0gYW5kICR7aGlnaH0gbW0uYCxcbiAgICAgICAgZm9ybXVsYUhpbnQ6IGAke3BjdH0gPSBcXHUwM2JjIFxcdTAwYjEgJHtiYW5kfVxcdTAzYzNgLFxuICAgICAgICB0YXJnZXRNdSxcbiAgICAgICAgdGFyZ2V0U2lnbWEsXG4gICAgICAgIHRhcmdldEJhbmQ6IGJhbmQsXG4gICAgICAgIGludGVydmFsTG93OiB0YXJnZXRNdSAtIGJhbmQgKiB0YXJnZXRTaWdtYSxcbiAgICAgICAgaW50ZXJ2YWxIaWdoOiB0YXJnZXRNdSArIGJhbmQgKiB0YXJnZXRTaWdtYSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAga2luZCxcbiAgICAgIG1hY2hpbmVOYW1lLFxuICAgICAgcHJvbXB0OiBgJHttYWNoaW5lTmFtZX06IEFsaWduIHNsaWRlcnMgdG8gdGFyZ2V0IFxcdTAzYmMgPSAke3RhcmdldE11LnRvRml4ZWQoMSl9IG1tIGFuZCBcXHUwM2MzID0gJHt0YXJnZXRTaWdtYS50b0ZpeGVkKDIpfSBtbS5gLFxuICAgICAgZm9ybXVsYUhpbnQ6IGBNYXRjaCBkYXNoZWQgc3BlYyBjdXJ2ZWAsXG4gICAgICB0YXJnZXRNdSxcbiAgICAgIHRhcmdldFNpZ21hLFxuICAgIH07XG4gIH1cblxuICAvLyBFbXBpcmljYWwgUnVsZSBCYW5kIElkZW50aWZpY2F0aW9uXG4gIGNvbnN0IHRhcmdldEJhbmQ6IDEgfCAyIHwgMyA9IHBpY2soWzEsIDIsIDNdIGFzIGNvbnN0KTtcbiAgY29uc3QgbG93ID0gdGFyZ2V0TXUgLSB0YXJnZXRCYW5kICogdGFyZ2V0U2lnbWE7XG4gIGNvbnN0IGhpZ2ggPSB0YXJnZXRNdSArIHRhcmdldEJhbmQgKiB0YXJnZXRTaWdtYTtcbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICBraW5kOiAnZW1waXJpY2FsX2JhbmQnLFxuICAgIG1hY2hpbmVOYW1lLFxuICAgIHByb21wdDogYCR7bWFjaGluZU5hbWV9IChcXHUwM2JjPSR7dGFyZ2V0TXUudG9GaXhlZCgxKX0sIFxcdTAzYzM9JHt0YXJnZXRTaWdtYS50b0ZpeGVkKDIpfSk6IFNlbGVjdCB0aGUgc2lnbWEgYmFuZCBjb3ZlcmluZyAke2xvdy50b0ZpeGVkKDIpfSBtbSB0byAke2hpZ2gudG9GaXhlZCgyKX0gbW0uYCxcbiAgICBmb3JtdWxhSGludDogYDY4JSAoXFx1MDBiMTFcXHUwM2MzKSB8IDk1JSAoXFx1MDBiMTJcXHUwM2MzKSB8IDk5LjclIChcXHUwMGIxM1xcdTAzYzMpYCxcbiAgICB0YXJnZXRNdSxcbiAgICB0YXJnZXRTaWdtYSxcbiAgICB0YXJnZXRCYW5kLFxuICAgIGludGVydmFsTG93OiBsb3csXG4gICAgaW50ZXJ2YWxIaWdoOiBoaWdoLFxuICB9O1xufVxuXG4vKiogR2VuZXJhdGUgYSBaLVNjb3JlIFN0YW5kYXJkaXphdGlvbiBjaGFsbGVuZ2UgY29tcGFyaW5nIHR3byBkaWZmZXJlbnQgbWFjaGluZXMgKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVpTY29yZUNoYWxsZW5nZSgpOiBaU2NvcmVDaGFsbGVuZ2Uge1xuICBjb25zdCBpZCA9IGNoYWxsZW5nZVNlcSsrO1xuICBjb25zdCBraW5kUm9sbCA9IGlkICUgMztcbiAgY29uc3Qga2luZCA9IGtpbmRSb2xsID09PSAxID8gJ21vcmVfZXh0cmVtZScgOiBraW5kUm9sbCA9PT0gMiA/ICdjbG9zZXJfdG9fc3BlYycgOiAnY29tcHV0ZV96JztcblxuICBjb25zdCBtdUEgPSBwaWNrKFs0MCwgNDUsIDUwLCA1NSwgNjBdKTtcbiAgY29uc3Qgc2lnbWFBID0gcGljayhbMS4wLCAxLjUsIDIuMCwgMi41XSk7XG4gIGNvbnN0IHpQb29sID0gWy0yLjUsIC0yLjAsIC0xLjUsIC0xLjAsIC0wLjUsIDAuNSwgMS4wLCAxLjUsIDIuMCwgMi41LCAzLjBdO1xuICBjb25zdCB6QSA9IHBpY2soelBvb2wpO1xuICBjb25zdCB4QSA9IE51bWJlcigobXVBICsgekEgKiBzaWdtYUEpLnRvRml4ZWQoMikpO1xuXG4gIGNvbnN0IG11QiA9IHBpY2soWzcwLCA4MCwgOTAsIDEwMCwgMTIwXSk7XG4gIGNvbnN0IHNpZ21hQiA9IHBpY2soWzIuMCwgMy4wLCA0LjAsIDUuMF0pO1xuICAvLyBFbnN1cmUgfHpCfCAhPSB8ekF8IGZvciB1bmFtYmlndW91cyBjb21wYXJpc29uc1xuICBjb25zdCB2YWxpZFpCID0gelBvb2wuZmlsdGVyKCh6KSA9PiBNYXRoLmFicyhNYXRoLmFicyh6KSAtIE1hdGguYWJzKHpBKSkgPj0gMC41KTtcbiAgY29uc3QgekIgPSBwaWNrKHZhbGlkWkIpO1xuICBjb25zdCB4QiA9IE51bWJlcigobXVCICsgekIgKiBzaWdtYUIpLnRvRml4ZWQoMikpO1xuXG4gIGNvbnN0IG1hY2hpbmVBID0geyBuYW1lOiAnTWljcm8tTGF0aGUgQScsIG11OiBtdUEsIHNpZ21hOiBzaWdtYUEsIHg6IHhBLCB6OiB6QSB9O1xuICBjb25zdCBtYWNoaW5lQiA9IHsgbmFtZTogJ0NOQyBNaWxsIEInLCBtdTogbXVCLCBzaWdtYTogc2lnbWFCLCB4OiB4QiwgejogekIgfTtcblxuICBpZiAoa2luZCA9PT0gJ2NvbXB1dGVfeicpIHtcbiAgICBjb25zdCB0YXJnZXQgPSBtYWNoaW5lQTtcbiAgICBjb25zdCBkaXN0cmFjdG9ycyA9IG5ldyBTZXQ8bnVtYmVyPihbdGFyZ2V0LnpdKTtcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gW1xuICAgICAgLXRhcmdldC56LFxuICAgICAgTnVtYmVyKCh0YXJnZXQueiArIDAuNSkudG9GaXhlZCgyKSksXG4gICAgICBOdW1iZXIoKHRhcmdldC56IC0gMC41KS50b0ZpeGVkKDIpKSxcbiAgICAgIE51bWJlcigodGFyZ2V0LnogKyAxLjApLnRvRml4ZWQoMikpLFxuICAgICAgTnVtYmVyKCh0YXJnZXQueiAtIDEuMCkudG9GaXhlZCgyKSksXG4gICAgICBOdW1iZXIoKCh0YXJnZXQueCAtIHRhcmdldC5tdSkpLnRvRml4ZWQoMikpLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBjIG9mIGNhbmRpZGF0ZXMpIHtcbiAgICAgIGlmIChkaXN0cmFjdG9ycy5zaXplID49IDQpIGJyZWFrO1xuICAgICAgaWYgKE1hdGguYWJzKGMgLSB0YXJnZXQueikgPj0gMC40ICYmIE1hdGguYWJzKGMpIDw9IDYpIHtcbiAgICAgICAgZGlzdHJhY3RvcnMuYWRkKGMpO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBjaG9pY2VzOiBaU2NvcmVDaG9pY2VbXSA9IEFycmF5LmZyb20oZGlzdHJhY3RvcnMpXG4gICAgICAuc29ydCgoYSwgYikgPT4gYSAtIGIpXG4gICAgICAubWFwKCh2YWwsIGlkeCkgPT4gKHtcbiAgICAgICAgaWQ6IGB6LSR7aWR4fWAsXG4gICAgICAgIGxhYmVsOiBgeiA9ICR7Zm9ybWF0U2lnbmVkKHZhbCwgMil9YCxcbiAgICAgICAgaXNDb3JyZWN0OiBNYXRoLmFicyh2YWwgLSB0YXJnZXQueikgPCAwLjAxLFxuICAgICAgfSkpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkLFxuICAgICAga2luZCxcbiAgICAgIHByb21wdDogYFN0YW5kYXJkaXplIE1hY2hpbmUgQSdzIGJlYXJpbmcgKHggPSAke3hBLnRvRml4ZWQoMSl9IG1tKTogd2hhdCBpcyBpdHMgei1zY29yZT9gLFxuICAgICAgZm9ybXVsYUhpbnQ6IGB6ID0gKCR7eEEudG9GaXhlZCgxKX0gXFx1MjIxMiAke211QS50b0ZpeGVkKDEpfSkgLyAke3NpZ21hQS50b0ZpeGVkKDEpfWAsXG4gICAgICBtYWNoaW5lQSxcbiAgICAgIG1hY2hpbmVCLFxuICAgICAgY2hvaWNlcyxcbiAgICAgIGV4cGxhbmF0aW9uOiBgel9BID0gKCR7eEEudG9GaXhlZCgxKX0gXFx1MjIxMiAke211QS50b0ZpeGVkKDEpfSkgLyAke3NpZ21hQS50b0ZpeGVkKDEpfSA9ICR7Zm9ybWF0U2lnbmVkKHpBLCAyKX1gLFxuICAgICAgcmV2ZWFsZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBhTW9yZUV4dHJlbWUgPSBNYXRoLmFicyh6QSkgPiBNYXRoLmFicyh6Qik7XG4gIGNvbnN0IGFza0V4dHJlbWUgPSBraW5kID09PSAnbW9yZV9leHRyZW1lJztcbiAgY29uc3QgYUlzQ29ycmVjdCA9IGFza0V4dHJlbWUgPyBhTW9yZUV4dHJlbWUgOiAhYU1vcmVFeHRyZW1lO1xuXG4gIGNvbnN0IGNob2ljZXM6IFpTY29yZUNob2ljZVtdID0gW1xuICAgIHtcbiAgICAgIGlkOiAncGljay1hJyxcbiAgICAgIGxhYmVsOiBgTWFjaGluZSBBICh4ID0gJHt4QS50b0ZpeGVkKDEpfSBtbSlgLFxuICAgICAgaXNDb3JyZWN0OiBhSXNDb3JyZWN0LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdwaWNrLWInLFxuICAgICAgbGFiZWw6IGBNYWNoaW5lIEIgKHggPSAke3hCLnRvRml4ZWQoMSl9IG1tKWAsXG4gICAgICBpc0NvcnJlY3Q6ICFhSXNDb3JyZWN0LFxuICAgIH0sXG4gIF07XG5cbiAgY29uc3QgcHJvbXB0ID0gYXNrRXh0cmVtZVxuICAgID8gJ1doaWNoIGJlYXJpbmcgaXMgTU9SRSBFWFRSRU1FIChsYXJnZXIgfHp8KSByZWxhdGl2ZSB0byBpdHMgbWFjaGluZT8nXG4gICAgOiAnV2hpY2ggYmVhcmluZyBpcyBDTE9TRVIgVE8gU1BFQyAoc21hbGxlciB8enwpIHJlbGF0aXZlIHRvIGl0cyBtYWNoaW5lPyc7XG5cbiAgY29uc3QgZXhwbGFuYXRpb24gPSBgel9BID0gJHtmb3JtYXRTaWduZWQoekEsIDIpfSwgel9CID0gJHtmb3JtYXRTaWduZWQoekIsIDIpfSBcXHUyMTkyICR7XG4gICAgYUlzQ29ycmVjdCA/ICdNYWNoaW5lIEEnIDogJ01hY2hpbmUgQidcbiAgfSAoJHthc2tFeHRyZW1lID8gJ2xhcmdlcicgOiAnc21hbGxlcid9IHx6fCkuYDtcblxuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIGtpbmQsXG4gICAgcHJvbXB0LFxuICAgIGZvcm11bGFIaW50OiAnQ29tcGFyZSB8enwgPSB8eCBcXHUyMjEyIFxcdTAzYmN8IC8gXFx1MDNjMycsXG4gICAgbWFjaGluZUEsXG4gICAgbWFjaGluZUIsXG4gICAgY2hvaWNlcyxcbiAgICBleHBsYW5hdGlvbixcbiAgICByZXZlYWxlZDogZmFsc2UsXG4gIH07XG59XG5cbmxldCBwYXJ0U2VxID0gMTtcblxuLyoqIEdlbmVyYXRlIGFuIGluY29taW5nIHBhcnQgb24gdGhlIExpdmUgUHJvZHVjdGlvbiBMaW5lICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVMaXZlUGFydChtdTogbnVtYmVyLCBzaWdtYTogbnVtYmVyLCBiYXRjaENvdW50OiBudW1iZXIpOiBMaXZlUGFydCB7XG4gIGNvbnN0IGlkID0gcGFydFNlcSsrO1xuICAvLyBXZWlnaHRlZCBtaXggc28gcGxheWVyIHJlZ3VsYXJseSBwcmFjdGljZXMgUGFzcyAofHp8PD0yKSwgV2FybmluZyAoMjx8enw8PTMpLCBhbmQgQ3JpdGljYWwgKHx6fD4zKVxuICBjb25zdCByb2xsID0gTWF0aC5yYW5kb20oKTtcbiAgbGV0IHo6IG51bWJlcjtcbiAgaWYgKHJvbGwgPCAwLjQ4KSB7XG4gICAgLy8gSW4tc3BlYyBwYXNzOiB8enwgaW4gWzAuMSwgMS44NV1cbiAgICB6ID0gKE1hdGgucmFuZG9tKCkgKiAxLjc1ICsgMC4xKSAqIChNYXRoLnJhbmRvbSgpIDwgMC41ID8gLTEgOiAxKTtcbiAgfSBlbHNlIGlmIChyb2xsIDwgMC43OCkge1xuICAgIC8vIFdhcm5pbmc6IHx6fCBpbiBbMi4xNSwgMi44OF1cbiAgICB6ID0gKDIuMTUgKyBNYXRoLnJhbmRvbSgpICogMC43MykgKiAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMSk7XG4gIH0gZWxzZSB7XG4gICAgLy8gQ3JpdGljYWw6IHx6fCBpbiBbMy4xMiwgMy44NV1cbiAgICB6ID0gKDMuMTIgKyBNYXRoLnJhbmRvbSgpICogMC43MykgKiAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMSk7XG4gIH1cblxuICB6ID0gTnVtYmVyKHoudG9GaXhlZCgyKSk7XG4gIGNvbnN0IHggPSBOdW1iZXIoKG11ICsgeiAqIHNpZ21hKS50b0ZpeGVkKDIpKTtcbiAgY29uc3Qgc2V2ZXJpdHkgPSBjbGFzc2lmeVooeik7XG4gIGNvbnN0IHRpbWVMaW1pdCA9IE1hdGgubWF4KDUuNSwgOS41IC0gTWF0aC5taW4oYmF0Y2hDb3VudCwgMTIpICogMC4yNSk7XG5cbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICB4LFxuICAgIHosXG4gICAgc2V2ZXJpdHksXG4gICAgYWdlOiAwLFxuICAgIHRpbWVMaW1pdCxcbiAgICBjbGFzc2lmaWVkOiBmYWxzZSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBnYXVzc2lhblBkZiwgZm9ybWF0U2lnbmVkIH0gZnJvbSAnLi9tYXRoJztcbmltcG9ydCB0eXBlIHsgTGFiU3RhdGUsIFNpZ21hQmFuZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBsb3RSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICB4TWluOiBudW1iZXI7XG4gIHhNYXg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZWFyaW5nSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJlYXJpbmdSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBsYXN0UGxvdDogUGxvdFJlY3QgPSB7IHg6IDEwMCwgeTogMTUwLCB3OiAxMDgwLCBoOiAzNjAsIHhNaW46IDM2LCB4TWF4OiA2NCB9O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuYmdJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1nLnNyYyA9ICdhc3NldHMvYmdfbGFiLnBuZyc7XG5cbiAgICB0aGlzLmJlYXJpbmdJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJlYXJpbmdJbWcub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZWFyaW5nUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZWFyaW5nSW1nLnNyYyA9ICdhc3NldHMvcGFydF9iZWFyaW5nLnBuZyc7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIE1hdGgucm91bmQocmVjdC5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KSk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcblxuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICAvKiogSGl0LXRlc3QgY2xpY2svdGFwIG9uIHRoZSBiZWxsIGN1cnZlIHRvIHNlbGVjdCBhIHNpZ21hIGJhbmQgKDEsIDIsIG9yIDMpICovXG4gIHB1YmxpYyBoaXRUZXN0U2lnbWFCYW5kKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyLCBzdGF0ZTogTGFiU3RhdGUpOiBTaWdtYUJhbmQgfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgcHggPSBjbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIGNvbnN0IHB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IHAgPSB0aGlzLmxhc3RQbG90O1xuICAgIGlmIChweCA8IHAueCB8fCBweCA+IHAueCArIHAudyB8fCBweSA8IHAueSB8fCBweSA+IHAueSArIHAuaCkge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgeFZhbCA9IHAueE1pbiArICgocHggLSBwLngpIC8gcC53KSAqIChwLnhNYXggLSBwLnhNaW4pO1xuICAgIGNvbnN0IHpBYnMgPSBNYXRoLmFicygoeFZhbCAtIHN0YXRlLm11KSAvIE1hdGgubWF4KDAuMSwgc3RhdGUuc2lnbWEpKTtcbiAgICBpZiAoekFicyA8PSAxLjApIHJldHVybiAxO1xuICAgIGlmICh6QWJzIDw9IDIuMCkgcmV0dXJuIDI7XG4gICAgaWYgKHpBYnMgPD0gMy4yKSByZXR1cm4gMztcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IExhYlN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgVyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgSCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBXLCBIKTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgbGFiIGltYWdlICsgYXRtb3NwaGVyaWMgZGFyayBzbGF0ZSBvdmVybGF5XG4gICAgdGhpcy5kcmF3QmFja2dyb3VuZChjdHgsIFcsIEgpO1xuXG4gICAgLy8gMi4gR2lhbnQgYmFja2dyb3VuZCBtb25pdG9ycyB3aXRoIHNsb3dseSBzY3JvbGxpbmcgdGVjaG5pY2FsIHdpcmVmcmFtZSBzY2hlbWF0aWNzXG4gICAgdGhpcy5kcmF3V2lyZWZyYW1lU2NoZW1hdGljcyhjdHgsIFcsIEgsIHN0YXRlLnRpbWUsIHN0YXRlLnN0YXR1cyA9PT0gJ1NIVVRET1dOJyk7XG5cbiAgICAvLyAzLiBDb21wdXRlIHNhZmUgcGxvdCByZWN0YW5nbGUgYmV0d2VlbiB0b3AgSFVEL21pc3Npb24gYmFyIGFuZCBib3R0b20gY29udHJvbCBkZWNrXG4gICAgY29uc3QgY29tcGFjdCA9IEggPCA1MDA7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnID8gTWF0aC5yb3VuZChIICogMC4xNCkgOiBjb21wYWN0ID8gOTggOiAxMzg7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gc3RhdGUuc2NyZWVuID09PSAndGl0bGUnID8gTWF0aC5yb3VuZChIICogMC4xNCkgOiBjb21wYWN0ID8gMTMyIDogMTc4O1xuICAgIGNvbnN0IHNpZGVNYXJnaW4gPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oOTIsIE1hdGgucm91bmQoVyAqIDAuMDY1KSkpO1xuXG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgyNDAsIFcgLSBzaWRlTWFyZ2luICogMik7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCgxMzAsIEggLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuICAgIGNvbnN0IHBsb3RYID0gc2lkZU1hcmdpbjtcbiAgICBjb25zdCBwbG90WSA9IHRvcE1hcmdpbjtcblxuICAgIGNvbnN0IGlzWk1vZGUgPSBzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScgJiYgc3RhdGUubW9kZSA9PT0gJ3pzY29yZSc7XG4gICAgY29uc3QgeE1pbiA9IGlzWk1vZGUgPyAtNC4yIDogMzY7XG4gICAgY29uc3QgeE1heCA9IGlzWk1vZGUgPyA0LjIgOiA2NDtcbiAgICB0aGlzLmxhc3RQbG90ID0geyB4OiBwbG90WCwgeTogcGxvdFksIHc6IHBsb3RXLCBoOiBwbG90SCwgeE1pbiwgeE1heCB9O1xuXG4gICAgLy8gNC4gTWFpbiBhbmFseXplciBnbGFzcyBmcmFtZVxuICAgIHRoaXMuZHJhd0FuYWx5emVyRnJhbWUoY3R4LCBwbG90WCwgcGxvdFksIHBsb3RXLCBwbG90SCwgc3RhdGUuc3RhdHVzID09PSAnU0hVVERPV04nKTtcblxuICAgIC8vIDUuIFJlbmRlciBHYXVzc2lhbiBjdXJ2ZSAmIG1vZGUtc3BlY2lmaWMgb3ZlcmxheXNcbiAgICBpZiAoaXNaTW9kZSkge1xuICAgICAgdGhpcy5kcmF3WlNjb3JlQ3VydmUoY3R4LCB0aGlzLmxhc3RQbG90LCBzdGF0ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd1BoeXNpY2FsQmVsbEN1cnZlKGN0eCwgdGhpcy5sYXN0UGxvdCwgc3RhdGUpO1xuICAgIH1cblxuICAgIC8vIDYuIFN0YXR1cyBmbGFzaCBzd2VlcCAoZ3JlZW4gY2FsaWJyYXRpb24gZmxhc2ggLyBhbWJlciB3YXJuaW5nIC8gY3JpbXNvbiBzaHV0ZG93bilcbiAgICBpZiAoc3RhdGUuZmxhc2guaW50ZW5zaXR5ID4gMC4wMSkge1xuICAgICAgdGhpcy5kcmF3U3RhdHVzRmxhc2goY3R4LCBXLCBILCBzdGF0ZS5mbGFzaC5jb2xvciwgc3RhdGUuZmxhc2guaW50ZW5zaXR5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZ3JvdW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBXOiBudW1iZXIsIEg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnUmVhZHkpIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWcud2lkdGggLyB0aGlzLmJnSW1nLmhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdBc3BlY3QgPSBXIC8gSDtcbiAgICAgIGxldCBkcmF3VyA9IFc7XG4gICAgICBsZXQgZHJhd0ggPSBIO1xuICAgICAgbGV0IG94ID0gMDtcbiAgICAgIGxldCBveSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkcmF3SCA9IFcgLyBpbWdBc3BlY3Q7XG4gICAgICAgIG95ID0gKEggLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IEggKiBpbWdBc3BlY3Q7XG4gICAgICAgIG94ID0gKFcgLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIG94LCBveSwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBIKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMDcxMTFmJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzBkMWIyZCcpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGRhcmsgbmF2eSB0aW50IHNvIGZvcmVncm91bmQgdGVsZW1ldHJ5ICYgc2lnbWEgem9uZXMgc3RheSB1bHRyYS1jcmlzcFxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCAxNSwgMjgsIDAuNTgpJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG4gIH1cblxuICAvKiogU2xvd2x5IHNjcm9sbGluZyB0ZWNobmljYWwgd2lyZWZyYW1lIHNjaGVtYXRpY3Mgb24gZ2lhbnQgYmFja2dyb3VuZCBtb25pdG9ycyAqL1xuICBwcml2YXRlIGRyYXdXaXJlZnJhbWVTY2hlbWF0aWNzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIFc6IG51bWJlcixcbiAgICBIOiBudW1iZXIsXG4gICAgdGltZTogbnVtYmVyLFxuICAgIGlzU2h1dGRvd246IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBzdHJva2VDb2wgPSBpc1NodXRkb3duID8gJ3JnYmEoMjQ0LCA2MywgOTQsIDAuMTYpJyA6ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4xMyknO1xuICAgIGNvbnN0IGFjY2VudENvbCA9IGlzU2h1dGRvd24gPyAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMTgpJyA6ICdyZ2JhKDIwLCAxODQsIDE2NiwgMC4xNiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZUNvbDtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcblxuICAgIC8vIFN1YnRsZSBzY3JvbGxpbmcgYmx1ZXByaW50IGdyaWQgaW4gYmFja2dyb3VuZFxuICAgIGNvbnN0IHNjcm9sbFggPSAodGltZSAqIDEyKSAlIDQ4O1xuICAgIGNvbnN0IHNjcm9sbFkgPSAodGltZSAqIDgpICUgNDg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAtNDggKyBzY3JvbGxYOyB4IDwgVyArIDQ4OyB4ICs9IDQ4KSB7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBIKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IC00OCArIHNjcm9sbFk7IHkgPCBIICsgNDg7IHkgKz0gNDgpIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKFcsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBMZWZ0IGdpYW50IG1vbml0b3Igd2lyZWZyYW1lOiByb3RhdGluZyBwcmVjaXNpb24gYmVhcmluZyBDQUQgYmx1ZXByaW50XG4gICAgY29uc3QgbGVmdEN4ID0gVyAqIDAuMTI7XG4gICAgY29uc3QgbGVmdEN5ID0gSCAqIDAuNDQ7XG4gICAgY29uc3Qgck91dGVyID0gTWF0aC5taW4oVywgSCkgKiAwLjA5NTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUobGVmdEN4LCBsZWZ0Q3kpO1xuICAgIGN0eC5yb3RhdGUodGltZSAqIDAuMTIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudENvbDtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCByT3V0ZXIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgck91dGVyICogMC42MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gOCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGJ4ID0gTWF0aC5jb3MoYSkgKiByT3V0ZXIgKiAwLjgxO1xuICAgICAgY29uc3QgYnkgPSBNYXRoLnNpbihhKSAqIHJPdXRlciAqIDAuODE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGJ4LCBieSwgck91dGVyICogMC4xMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gUmlnaHQgZ2lhbnQgbW9uaXRvciB3aXJlZnJhbWU6IHNjcm9sbGluZyBjYWxpcGVyICYgaGFybW9uaWMgdHJhY2VcbiAgICBjb25zdCByaWdodFggPSBXICogMC44MjtcbiAgICBjb25zdCByaWdodFcgPSBXICogMC4xNTtcbiAgICBjb25zdCByaWdodFkgPSBIICogMC4zMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhY2NlbnRDb2w7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDQwOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gNDA7XG4gICAgICBjb25zdCBweCA9IHJpZ2h0WCArIHQgKiByaWdodFc7XG4gICAgICBjb25zdCBweSA9IHJpZ2h0WSArIE1hdGguc2luKHQgKiAxMCArIHRpbWUgKiAxLjQpICogMTggKyBNYXRoLmNvcyh0ICogNCAtIHRpbWUgKiAwLjgpICogOTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVmVydGljYWwgc2Nyb2xsaW5nIHdpcmVmcmFtZSB0aWNrIGxpbmVzIG9uIHJpZ2h0IG1vbml0b3JcbiAgICBjb25zdCBiYXJZID0gKHRpbWUgKiAxOCkgJSA5MDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgeSA9IEggKiAwLjQ4ICsgKChpICogMTggKyBiYXJZKSAlIDEwOCk7XG4gICAgICBjb25zdCBsZW4gPSAxOCArICgoaSAqIDIzKSAlIDQ4KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocmlnaHRYLCB5KTtcbiAgICAgIGN0eC5saW5lVG8ocmlnaHRYICsgbGVuLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FuYWx5emVyRnJhbWUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGlzU2h1dGRvd246IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaXNTaHV0ZG93biA/ICdyZ2JhKDMwLCA4LCAxNiwgMC43OCknIDogJ3JnYmEoNywgMTcsIDMwLCAwLjc4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTaHV0ZG93biA/ICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjY1KScgOiAncmdiYSgzNCwgMjExLCAyMzgsIDAuMzYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuXG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4LCB5LCB3LCBoLCAxMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb3JuZXIgdGVsZW1ldHJ5IGJyYWNrZXRzXG4gICAgY29uc3QgYiA9IDE0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2h1dGRvd24gPyAnI2Y0M2Y1ZScgOiAnIzIyZDNlZSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgLy8gVExcbiAgICBjdHgubW92ZVRvKHgsIHkgKyBiKTtcbiAgICBjdHgubGluZVRvKHgsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIGIsIHkpO1xuICAgIC8vIFRSXG4gICAgY3R4Lm1vdmVUbyh4ICsgdyAtIGIsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBiKTtcbiAgICAvLyBCTFxuICAgIGN0eC5tb3ZlVG8oeCwgeSArIGggLSBiKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyBiLCB5ICsgaCk7XG4gICAgLy8gQlJcbiAgICBjdHgubW92ZVRvKHggKyB3IC0gYiwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIGIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGh5c2ljYWxCZWxsQ3VydmUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHBsb3Q6IFBsb3RSZWN0LCBzdGF0ZTogTGFiU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRMID0gMjg7XG4gICAgY29uc3QgcGFkUiA9IDI4O1xuICAgIGNvbnN0IHBhZFQgPSBzdGF0ZS5tb2RlID09PSAnbGl2ZWxpbmUnID8gNTQgOiAzNjtcbiAgICBjb25zdCBwYWRCID0gNDY7XG5cbiAgICBjb25zdCBneCA9IHBsb3QueCArIHBhZEw7XG4gICAgY29uc3QgZ3kgPSBwbG90LnkgKyBwYWRUO1xuICAgIGNvbnN0IGd3ID0gcGxvdC53IC0gcGFkTCAtIHBhZFI7XG4gICAgY29uc3QgZ2ggPSBwbG90LmggLSBwYWRUIC0gcGFkQjtcbiAgICBjb25zdCBiYXNlWSA9IGd5ICsgZ2g7XG5cbiAgICBjb25zdCB7IG11LCBzaWdtYSB9ID0gc3RhdGU7XG4gICAgY29uc3QgeE1pbiA9IHBsb3QueE1pbjtcbiAgICBjb25zdCB4TWF4ID0gcGxvdC54TWF4O1xuICAgIGNvbnN0IHRvUHhYID0gKHhWYWw6IG51bWJlcikgPT4gZ3ggKyAoKHhWYWwgLSB4TWluKSAvICh4TWF4IC0geE1pbikpICogZ3c7XG5cbiAgICAvLyBOb3JtYWxpemUgcGVhayBoZWlnaHQgc21vb3RobHkgcmVsYXRpdmUgdG8gc2lnbWEgc28gY3VydmUgc3RheXMgcHJvbWluZW50ICYgbGVnaWJsZVxuICAgIGNvbnN0IHBlYWtSZWYgPSBnYXVzc2lhblBkZigwLCAwLCBNYXRoLm1pbihzaWdtYSwgMS4wKSk7XG4gICAgY29uc3QgbWF4UGRmID0gTWF0aC5tYXgocGVha1JlZiwgZ2F1c3NpYW5QZGYobXUsIG11LCBzaWdtYSkpICogMS4wODtcbiAgICBjb25zdCB0b1B4WSA9IChwZGZWYWw6IG51bWJlcikgPT4gYmFzZVkgLSAocGRmVmFsIC8gbWF4UGRmKSAqIChnaCAqIDAuOTIpO1xuXG4gICAgLy8gU3VidGxlIGhvcml6b250YWwgZ3JpZGxpbmVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjEyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gNDsgaSsrKSB7XG4gICAgICBjb25zdCBseSA9IGJhc2VZIC0gKGdoICogaSkgLyA0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgbHkpO1xuICAgICAgY3R4LmxpbmVUbyhneCArIGd3LCBseSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gMS4gU2hhZGVkIFNpZ21hIFByb2JhYmlsaXR5IEJhbmRzIChcdTAwQjEzXHUwM0MzIG91dGVyLCBcdTAwQjEyXHUwM0MzIG1pZCwgXHUwMEIxMVx1MDNDMyBpbm5lcilcbiAgICBjb25zdCBiYW5kID0gc3RhdGUuYWN0aXZlQmFuZDtcbiAgICBjb25zdCBiYW5kQ29uZmlnczogQXJyYXk8eyBrOiAxIHwgMiB8IDM7IGZpbGw6IHN0cmluZzsgYWN0aXZlRmlsbDogc3RyaW5nOyBzdHJva2U6IHN0cmluZzsgbGFiZWw6IHN0cmluZyB9PiA9IFtcbiAgICAgIHtcbiAgICAgICAgazogMyxcbiAgICAgICAgZmlsbDogJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjA4KScsXG4gICAgICAgIGFjdGl2ZUZpbGw6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4yOCknLFxuICAgICAgICBzdHJva2U6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC41NSknLFxuICAgICAgICBsYWJlbDogJzk5LjclIChcdTAwQjEzXHUwM0MzKScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrOiAyLFxuICAgICAgICBmaWxsOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTEpJyxcbiAgICAgICAgYWN0aXZlRmlsbDogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjMwKScsXG4gICAgICAgIHN0cm9rZTogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjY1KScsXG4gICAgICAgIGxhYmVsOiAnOTUlIChcdTAwQjEyXHUwM0MzKScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrOiAxLFxuICAgICAgICBmaWxsOiAncmdiYSgyMCwgMTg0LCAxNjYsIDAuMTYpJyxcbiAgICAgICAgYWN0aXZlRmlsbDogJ3JnYmEoMjAsIDE4NCwgMTY2LCAwLjM4KScsXG4gICAgICAgIHN0cm9rZTogJ3JnYmEoNDUsIDIxMiwgMTkxLCAwLjgpJyxcbiAgICAgICAgbGFiZWw6ICc2OCUgKFx1MDBCMTFcdTAzQzMpJyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgY2ZnIG9mIGJhbmRDb25maWdzKSB7XG4gICAgICBjb25zdCBpc0hpZ2hsaWdodGVkID0gYmFuZCA9PT0gMCB8fCBiYW5kID09PSBjZmcuaztcbiAgICAgIGNvbnN0IGZpbGwgPSBiYW5kID09PSBjZmcuayA/IGNmZy5hY3RpdmVGaWxsIDogaXNIaWdobGlnaHRlZCA/IGNmZy5maWxsIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4wMyknO1xuICAgICAgdGhpcy5maWxsQ3VydmVSYW5nZShjdHgsIG11IC0gY2ZnLmsgKiBzaWdtYSwgbXUgKyBjZmcuayAqIHNpZ21hLCBtdSwgc2lnbWEsIHhNaW4sIHhNYXgsIHRvUHhYLCB0b1B4WSwgYmFzZVksIGZpbGwpO1xuICAgIH1cblxuICAgIC8vIDIuIEVtcGlyaWNhbCBSdWxlIFRhcmdldCBJbnRlcnZhbCBCcmFja2V0ICh3aGVuIENhbGlicmF0aW9uIGNoYWxsZW5nZSBzcGVjaWZpZXMgYW4gaW50ZXJ2YWwpXG4gICAgaWYgKFxuICAgICAgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgIHN0YXRlLm1vZGUgPT09ICdjYWxpYnJhdGlvbicgJiZcbiAgICAgIHN0YXRlLmNhbGlicmF0aW9uPy5pbnRlcnZhbExvdyAhPT0gdW5kZWZpbmVkICYmXG4gICAgICBzdGF0ZS5jYWxpYnJhdGlvbj8uaW50ZXJ2YWxIaWdoICE9PSB1bmRlZmluZWRcbiAgICApIHtcbiAgICAgIGNvbnN0IGxvd1ggPSB0b1B4WChzdGF0ZS5jYWxpYnJhdGlvbi5pbnRlcnZhbExvdyk7XG4gICAgICBjb25zdCBoaWdoWCA9IHRvUHhYKHN0YXRlLmNhbGlicmF0aW9uLmludGVydmFsSGlnaCk7XG4gICAgICBjb25zdCBicmFja2V0WSA9IGd5ICsgMTA7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmJiZjI0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGxvd1gsIGJyYWNrZXRZKTtcbiAgICAgIGN0eC5saW5lVG8obG93WCwgYmFzZVkpO1xuICAgICAgY3R4Lm1vdmVUbyhoaWdoWCwgYnJhY2tldFkpO1xuICAgICAgY3R4LmxpbmVUbyhoaWdoWCwgYmFzZVkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gVG9wIHNwYW4gYmFyXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGxvd1gsIGJyYWNrZXRZKTtcbiAgICAgIGN0eC5saW5lVG8oaGlnaFgsIGJyYWNrZXRZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlNjhhJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBgVEFSR0VUIFNQQU46ICR7c3RhdGUuY2FsaWJyYXRpb24uaW50ZXJ2YWxMb3cudG9GaXhlZCgxKX0gXHUyMDEzICR7c3RhdGUuY2FsaWJyYXRpb24uaW50ZXJ2YWxIaWdoLnRvRml4ZWQoMSl9IG1tYCxcbiAgICAgICAgKGxvd1ggKyBoaWdoWCkgKiAwLjUsXG4gICAgICAgIGJyYWNrZXRZIC0gNlxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyAzLiBUYXJnZXQgR2hvc3QgQ3VydmUgKENhbGlicmF0aW9uIGN1cnZlX2ZpdCBPUiBNYWNoaW5lIFNodXRkb3duIHJlY2FsaWJyYXRpb24pXG4gICAgY29uc3Qgc2hvd1RhcmdldEN1cnZlID1cbiAgICAgIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzdGF0ZS5tb2RlID09PSAnY2FsaWJyYXRpb24nICYmIHN0YXRlLmNhbGlicmF0aW9uPy5raW5kID09PSAnY3VydmVfZml0JykgfHxcbiAgICAgIHN0YXRlLnN0YXR1cyA9PT0gJ1NIVVRET1dOJztcblxuICAgIGlmIChzaG93VGFyZ2V0Q3VydmUpIHtcbiAgICAgIGNvbnN0IHRNdSA9IHN0YXRlLnN0YXR1cyA9PT0gJ1NIVVRET1dOJyA/IHN0YXRlLnNodXRkb3duVGFyZ2V0TXUgOiBzdGF0ZS5jYWxpYnJhdGlvbiEudGFyZ2V0TXU7XG4gICAgICBjb25zdCB0U2lnbWEgPSBzdGF0ZS5zdGF0dXMgPT09ICdTSFVURE9XTicgPyBzdGF0ZS5zaHV0ZG93blRhcmdldFNpZ21hIDogc3RhdGUuY2FsaWJyYXRpb24hLnRhcmdldFNpZ21hO1xuICAgICAgY29uc3QgaXNBbGlnbmVkID0gTWF0aC5hYnMobXUgLSB0TXUpIDwgMC4wNSAmJiBNYXRoLmFicyhzaWdtYSAtIHRTaWdtYSkgPCAwLjA1O1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNBbGlnbmVkID8gJyMzNGQzOTknIDogJyNmNTllMGInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgNl0pO1xuICAgICAgdGhpcy5zdHJva2VDdXJ2ZShjdHgsIHRNdSwgdFNpZ21hLCB4TWluLCB4TWF4LCB0b1B4WCwgdG9QeFkpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBTaWdtYSB2ZXJ0aWNhbCBkaXZpZGVycyAoLTNcdTAzQzMgLi4gKzNcdTAzQzMpXG4gICAgZm9yIChsZXQgayA9IC0zOyBrIDw9IDM7IGsrKykge1xuICAgICAgY29uc3QgeFZhbCA9IG11ICsgayAqIHNpZ21hO1xuICAgICAgaWYgKHhWYWwgPCB4TWluIHx8IHhWYWwgPiB4TWF4KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHB4ID0gdG9QeFgoeFZhbCk7XG4gICAgICBjb25zdCBweSA9IHRvUHhZKGdhdXNzaWFuUGRmKHhWYWwsIG11LCBzaWdtYSkpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgICBrID09PSAwXG4gICAgICAgICAgPyAncmdiYSgzNCwgMjExLCAyMzgsIDAuODUpJ1xuICAgICAgICAgIDogTWF0aC5hYnMoaykgPT09IDFcbiAgICAgICAgICA/ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC40NSknXG4gICAgICAgICAgOiBNYXRoLmFicyhrKSA9PT0gMlxuICAgICAgICAgID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQyKSdcbiAgICAgICAgICA6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC40OCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGsgPT09IDAgPyAyIDogMS4yO1xuICAgICAgY3R4LnNldExpbmVEYXNoKGsgPT09IDAgPyBbXSA6IFs0LCA0XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBjdHgubGluZVRvKHB4LCBiYXNlWSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBTaWdtYSBsYWJlbCBiZWxvdyBYLWF4aXNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBrID09PSAwID8gJyMyMmQzZWUnIDogTWF0aC5hYnMoaykgPT09IDMgPyAnI2ZiYmYyNCcgOiAnIzk0YTNiOCc7XG4gICAgICBjdHguZm9udCA9IGsgPT09IDAgPyAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScgOiAnNDAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjb25zdCBzaWdUeHQgPSBrID09PSAwID8gJ1x1MDNCQycgOiBgJHtrID4gMCA/ICcrJyA6ICcnfSR7a31cdTAzQzNgO1xuICAgICAgY3R4LmZpbGxUZXh0KHNpZ1R4dCwgcHgsIGJhc2VZICsgMTYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjY2JkNWUxJztcbiAgICAgIGN0eC5mb250ID0gJzQwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxUZXh0KHhWYWwudG9GaXhlZCgxKSwgcHgsIGJhc2VZICsgMzApO1xuICAgIH1cblxuICAgIC8vIDUuIE1haW4gR2xvd2luZyBHYXVzc2lhbiBDdXJ2ZSBzdHJva2VcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLnN0YXR1cyA9PT0gJ1NIVVRET1dOJyA/ICcjZmI3MTg1JyA6ICcjMjJkM2VlJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc2hhZG93Q29sb3IgPSBzdGF0ZS5zdGF0dXMgPT09ICdTSFVURE9XTicgPyAnI2Y0M2Y1ZScgOiAnIzIyZDNlZSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICB0aGlzLnN0cm9rZUN1cnZlKGN0eCwgbXUsIHNpZ21hLCB4TWluLCB4TWF4LCB0b1B4WCwgdG9QeFkpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA2LiBCYXNlbGluZSBYLUF4aXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMjYsIDI0MSwgMjU1LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhneCwgYmFzZVkpO1xuICAgIGN0eC5saW5lVG8oZ3ggKyBndywgYmFzZVkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDcuIENyaXNwIEVtcGlyaWNhbCBSdWxlIFBlcmNlbnRpbGUgUmVhZG91dCBCYWRnZSBpbnNpZGUgY3VydmVcbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCBwY3RUZXh0ID1cbiAgICAgICAgYmFuZCA9PT0gMFxuICAgICAgICAgID8gJzY4JSAgfCAgOTUlICB8ICA5OS43JSdcbiAgICAgICAgICA6IGJhbmQgPT09IDFcbiAgICAgICAgICA/ICc2OCUgIChcdTAwQjExXHUwM0MzKSdcbiAgICAgICAgICA6IGJhbmQgPT09IDJcbiAgICAgICAgICA/ICc5NSUgIChcdTAwQjEyXHUwM0MzKSdcbiAgICAgICAgICA6ICc5OS43JSAgKFx1MDBCMTNcdTAzQzMpJztcbiAgICAgIGNvbnN0IGJhZGdlVyA9IGJhbmQgPT09IDAgPyAxODYgOiAxMzI7XG4gICAgICBjb25zdCBiYWRnZVggPSBNYXRoLm1heChneCArIGJhZGdlVyAqIDAuNSwgTWF0aC5taW4oZ3ggKyBndyAtIGJhZGdlVyAqIDAuNSwgdG9QeFgobXUpKSk7XG4gICAgICBjb25zdCBiYWRnZVkgPSBneSArIDI2O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDE4LCAzMiwgMC44NiknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYmFuZCA9PT0gMyA/ICcjZjU5ZTBiJyA6ICcjMjJkM2VlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBiYWRnZVggLSBiYWRnZVcgKiAwLjUsIGJhZGdlWSAtIDEzLCBiYWRnZVcsIDI0LCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmMGY5ZmYnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQocGN0VGV4dCwgYmFkZ2VYLCBiYWRnZVkgKyAzKTtcbiAgICB9XG5cbiAgICAvLyA4LiBMaXZlIFByb2R1Y3Rpb24gTGluZSBPdmVybGF5OiBCYXRjaCBIaXN0b3J5ICsgSW5jb21pbmcgQmVhcmluZyBTY2FubmVyXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHN0YXRlLm1vZGUgPT09ICdsaXZlbGluZScpIHtcbiAgICAgIHRoaXMuZHJhd0xpdmVMaW5lT3ZlcmxheShjdHgsIHBsb3QsIGd4LCBneSwgZ3csIGJhc2VZLCB0b1B4WCwgdG9QeFksIHN0YXRlKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGl2ZUxpbmVPdmVybGF5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHBsb3Q6IFBsb3RSZWN0LFxuICAgIGd4OiBudW1iZXIsXG4gICAgZ3k6IG51bWJlcixcbiAgICBndzogbnVtYmVyLFxuICAgIGJhc2VZOiBudW1iZXIsXG4gICAgdG9QeFg6ICh2OiBudW1iZXIpID0+IG51bWJlcixcbiAgICB0b1B4WTogKHBkZjogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgc3RhdGU6IExhYlN0YXRlXG4gICk6IHZvaWQge1xuICAgIC8vIEhpc3RvcmljYWwgZG90cyBhbG9uZyB0aGUgY3VydmVcbiAgICBmb3IgKGNvbnN0IGRvdCBvZiBzdGF0ZS5saXZlSGlzdG9yeSkge1xuICAgICAgY29uc3QgcHggPSB0b1B4WChNYXRoLm1heChwbG90LnhNaW4sIE1hdGgubWluKHBsb3QueE1heCwgZG90LngpKSk7XG4gICAgICBjb25zdCBweSA9IHRvUHhZKGdhdXNzaWFuUGRmKGRvdC54LCBzdGF0ZS5tdSwgc3RhdGUuc2lnbWEpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPVxuICAgICAgICBkb3Quc2V2ZXJpdHkgPT09ICdwYXNzJ1xuICAgICAgICAgID8gYHJnYmEoNTIsIDIxMSwgMTUzLCAke2RvdC5hbHBoYX0pYFxuICAgICAgICAgIDogZG90LnNldmVyaXR5ID09PSAnd2FybidcbiAgICAgICAgICA/IGByZ2JhKDI0NSwgMTU4LCAxMSwgJHtkb3QuYWxwaGF9KWBcbiAgICAgICAgICA6IGByZ2JhKDI0NCwgNjMsIDk0LCAke2RvdC5hbHBoYX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY29uc3QgcGFydCA9IHN0YXRlLmxpdmVQYXJ0O1xuICAgIGlmICghcGFydCkgcmV0dXJuO1xuXG4gICAgLy8gVG9wIGxhc2VyIGNvbnZleW9yIHN0cmlwIGluc2lkZSBhbmFseXplclxuICAgIGNvbnN0IGJhclkgPSBwbG90LnkgKyAxMjtcbiAgICBjb25zdCBwcm9ncmVzcyA9IE1hdGgubWluKDEsIHBhcnQuYWdlIC8gcGFydC50aW1lTGltaXQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMzIsIDU0LCAwLjkpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGd4LCBiYXJZLCBndywgMjYsIDYpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDb3VudGRvd24gcHJvZ3Jlc3MgZmlsbFxuICAgIGNvbnN0IHJlbWFpbiA9IE1hdGgubWF4KDAsIDEgLSBwcm9ncmVzcyk7XG4gICAgY29uc3QgYmFyQ29sID0gcmVtYWluID4gMC40ID8gJyMyMmQzZWUnIDogcmVtYWluID4gMC4yID8gJyNmNTllMGInIDogJyNmNDNmNWUnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYXJDb2w7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC4yNTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGd4ICsgMiwgYmFyWSArIDIsIChndyAtIDQpICogcmVtYWluLCAyMiwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gQmVhcmluZyBzcHJpdGUgZ2xpZGluZyBhY3Jvc3Mgc2Nhbm5lclxuICAgIGNvbnN0IGNsYW1wZWRYID0gTWF0aC5tYXgocGxvdC54TWluICsgMC41LCBNYXRoLm1pbihwbG90LnhNYXggLSAwLjUsIHBhcnQueCkpO1xuICAgIGNvbnN0IHRhcmdldFB4ID0gdG9QeFgoY2xhbXBlZFgpO1xuICAgIGNvbnN0IGVudHJ5RWFzZSA9IE1hdGgubWluKDEsIHBhcnQuYWdlIC8gMC4zNSk7XG4gICAgY29uc3QgYmVhcmluZ1B4ID0gZ3ggKyAyMCArICh0YXJnZXRQeCAtIChneCArIDIwKSkgKiAoMSAtIE1hdGgucG93KDEgLSBlbnRyeUVhc2UsIDMpKTtcblxuICAgIGlmICh0aGlzLmJlYXJpbmdSZWFkeSkge1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJlYXJpbmdJbWcsIGJlYXJpbmdQeCAtIDE2LCBiYXJZIC0gMywgMzIsIDMyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjY2JkNWUxJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoYmVhcmluZ1B4LCBiYXJZICsgMTMsIDEwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFZlcnRpY2FsIGxhc2VyIGJlYW0gZnJvbSBiZWFyaW5nIGRvd24gdG8gYmVsbCBjdXJ2ZSBwb2ludFxuICAgIGNvbnN0IGN1cnZlUHkgPSB0b1B4WShnYXVzc2lhblBkZihjbGFtcGVkWCwgc3RhdGUubXUsIHN0YXRlLnNpZ21hKSk7XG4gICAgY29uc3QgcGluQ29sb3IgPSBwYXJ0LnNldmVyaXR5ID09PSAncGFzcycgPyAnIzM0ZDM5OScgOiBwYXJ0LnNldmVyaXR5ID09PSAnd2FybicgPyAnI2Y1OWUwYicgOiAnI2Y0M2Y1ZSc7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzNCwgMjExLCAyMzgsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGJlYXJpbmdQeCwgYmFyWSArIDI4KTtcbiAgICBjdHgubGluZVRvKHRhcmdldFB4LCBjdXJ2ZVB5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFB1bHNpbmcgdGFyZ2V0IG1hcmtlciBvbiBjdXJ2ZVxuICAgIGNvbnN0IHB1bHNlID0gNyArIE1hdGguc2luKHN0YXRlLnRpbWUgKiAxMCkgKiAyO1xuICAgIGN0eC5maWxsU3R5bGUgPSBwaW5Db2xvcjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBwaW5Db2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHRhcmdldFB4LCBjdXJ2ZVB5LCBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gRmxvYXRpbmcgcmVhZG91dCBjaGlwIGFib3ZlIG1hcmtlclxuICAgIGNvbnN0IGxhYmVsWSA9IE1hdGgubWF4KGd5ICsgMTYsIGN1cnZlUHkgLSAyMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDEyLCAyMiwgMC45MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHBpbkNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGNvbnN0IGNoaXBYID0gTWF0aC5tYXgoZ3ggKyA1OCwgTWF0aC5taW4oZ3ggKyBndyAtIDU4LCB0YXJnZXRQeCkpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY2hpcFggLSA1OCwgbGFiZWxZIC0gMTQsIDExNiwgMjIsIDUpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dChgeD0ke3BhcnQueC50b0ZpeGVkKDEpfSAoJHtmb3JtYXRTaWduZWQocGFydC56LCAyKX1cdTAzQzMpYCwgY2hpcFgsIGxhYmVsWSArIDEpO1xuICB9XG5cbiAgLyoqIFN0YW5kYXJkaXplZCBOb3JtYWwgRGlzdHJpYnV0aW9uIE4oMCwgMSkgdmlldyBmb3IgWi1TY29yZSBNb2RlICovXG4gIHByaXZhdGUgZHJhd1pTY29yZUN1cnZlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBwbG90OiBQbG90UmVjdCwgc3RhdGU6IExhYlN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcGFkTCA9IDI4O1xuICAgIGNvbnN0IHBhZFIgPSAyODtcbiAgICBjb25zdCBwYWRUID0gMzY7XG4gICAgY29uc3QgcGFkQiA9IDQ2O1xuXG4gICAgY29uc3QgZ3ggPSBwbG90LnggKyBwYWRMO1xuICAgIGNvbnN0IGd5ID0gcGxvdC55ICsgcGFkVDtcbiAgICBjb25zdCBndyA9IHBsb3QudyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IGdoID0gcGxvdC5oIC0gcGFkVCAtIHBhZEI7XG4gICAgY29uc3QgYmFzZVkgPSBneSArIGdoO1xuXG4gICAgY29uc3Qgek1pbiA9IHBsb3QueE1pbjtcbiAgICBjb25zdCB6TWF4ID0gcGxvdC54TWF4O1xuICAgIGNvbnN0IHRvUHhYID0gKHo6IG51bWJlcikgPT4gZ3ggKyAoKHogLSB6TWluKSAvICh6TWF4IC0gek1pbikpICogZ3c7XG4gICAgY29uc3QgbWF4UGRmID0gZ2F1c3NpYW5QZGYoMCwgMCwgMSkgKiAxLjEyO1xuICAgIGNvbnN0IHRvUHhZID0gKHBkZlZhbDogbnVtYmVyKSA9PiBiYXNlWSAtIChwZGZWYWwgLyBtYXhQZGYpICogKGdoICogMC45KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gU2hhZGVkIHN0YW5kYXJkIG5vcm1hbCBiYW5kc1xuICAgIHRoaXMuZmlsbEN1cnZlUmFuZ2UoY3R4LCAtMywgMywgMCwgMSwgek1pbiwgek1heCwgdG9QeFgsIHRvUHhZLCBiYXNlWSwgJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjA4KScpO1xuICAgIHRoaXMuZmlsbEN1cnZlUmFuZ2UoY3R4LCAtMiwgMiwgMCwgMSwgek1pbiwgek1heCwgdG9QeFgsIHRvUHhZLCBiYXNlWSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjEzKScpO1xuICAgIHRoaXMuZmlsbEN1cnZlUmFuZ2UoY3R4LCAtMSwgMSwgMCwgMSwgek1pbiwgek1heCwgdG9QeFgsIHRvUHhZLCBiYXNlWSwgJ3JnYmEoMjAsIDE4NCwgMTY2LCAwLjIwKScpO1xuXG4gICAgLy8gWi1heGlzIHRpY2tzICgtMyAuLiArMylcbiAgICBmb3IgKGxldCB6ID0gLTM7IHogPD0gMzsgeisrKSB7XG4gICAgICBjb25zdCBweCA9IHRvUHhYKHopO1xuICAgICAgY29uc3QgcHkgPSB0b1B4WShnYXVzc2lhblBkZih6LCAwLCAxKSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB6ID09PSAwID8gJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjgpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSB6ID09PSAwID8gMiA6IDE7XG4gICAgICBjdHguc2V0TGluZURhc2goeiA9PT0gMCA/IFtdIDogWzQsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIGJhc2VZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSB6ID09PSAwID8gJyMyMmQzZWUnIDogJyNjYmQ1ZTEnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoeiA9PT0gMCA/ICd6ID0gMCcgOiBgJHt6ID4gMCA/ICcrJyA6ICcnfSR7en1cdTAzQzNgLCBweCwgYmFzZVkgKyAxOCk7XG4gICAgfVxuXG4gICAgLy8gU3RhbmRhcmQgTm9ybWFsIEN1cnZlIHN0cm9rZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMjJkM2VlJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzIyZDNlZSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICB0aGlzLnN0cm9rZUN1cnZlKGN0eCwgMCwgMSwgek1pbiwgek1heCwgdG9QeFgsIHRvUHhZKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBYLUF4aXMgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNiwgMjQxLCAyNTUsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGd4LCBiYXNlWSk7XG4gICAgY3R4LmxpbmVUbyhneCArIGd3LCBiYXNlWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSGVhZGVyIHRhZ1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ1NUQU5EQVJEIE5PUk1BTCBESVNUUklCVVRJT04gIE4oMCwgMSknLCBneCArIDQsIGd5IC0gMTApO1xuXG4gICAgLy8gUGxvdCBNYWNoaW5lIEEgJiBNYWNoaW5lIEIgcGlucyAocmV2ZWFsZWQgYWZ0ZXIgYW5zd2VyLCBvciBzdWJ0bGUgcHJldmlldylcbiAgICBjb25zdCB6YyA9IHN0YXRlLnpzY29yZTtcbiAgICBpZiAoemMpIHtcbiAgICAgIGlmICh6Yy5yZXZlYWxlZCkge1xuICAgICAgICB0aGlzLmRyYXdaUGluKGN0eCwgdG9QeFgsIHRvUHhZLCBiYXNlWSwgemMubWFjaGluZUEueiwgJyMyMmQzZWUnLCBgQTogej0ke2Zvcm1hdFNpZ25lZCh6Yy5tYWNoaW5lQS56LCAyKX1gLCAwKTtcbiAgICAgICAgaWYgKHpjLmtpbmQgIT09ICdjb21wdXRlX3onKSB7XG4gICAgICAgICAgdGhpcy5kcmF3WlBpbihjdHgsIHRvUHhYLCB0b1B4WSwgYmFzZVksIHpjLm1hY2hpbmVCLnosICcjZjU5ZTBiJywgYEI6IHo9JHtmb3JtYXRTaWduZWQoemMubWFjaGluZUIueiwgMil9YCwgMjYpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC44NSknO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQoJ1NlbGVjdCBhbiBhbnN3ZXIgYmVsb3cgdG8gcGxvdCBzdGFuZGFyZGl6ZWQgei1zY29yZXMgb24gTigwLCAxKScsIGd4ICsgZ3cgKiAwLjUsIGd5ICsgMjQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdaUGluKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHRvUHhYOiAoejogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgdG9QeFk6IChwZGY6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIGJhc2VZOiBudW1iZXIsXG4gICAgejogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICB5T2Zmc2V0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3ogPSBNYXRoLm1heCgtMy45LCBNYXRoLm1pbigzLjksIHopKTtcbiAgICBjb25zdCBweCA9IHRvUHhYKGN6KTtcbiAgICBjb25zdCBweSA9IHRvUHhZKGdhdXNzaWFuUGRmKGN6LCAwLCAxKSk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB4LCBiYXNlWSk7XG4gICAgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhweCwgcHksIDYuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjb25zdCBjaGlwWSA9IE1hdGgubWF4KHB5IC0gMjggLSB5T2Zmc2V0LCA2MCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUsIDE0LCAyNiwgMC45NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBweCAtIDU0LCBjaGlwWSAtIDEyLCAxMDgsIDIyLCA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgcHgsIGNoaXBZICsgMyk7XG4gIH1cblxuICBwcml2YXRlIGZpbGxDdXJ2ZVJhbmdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGE6IG51bWJlcixcbiAgICBiOiBudW1iZXIsXG4gICAgbXU6IG51bWJlcixcbiAgICBzaWdtYTogbnVtYmVyLFxuICAgIHhNaW46IG51bWJlcixcbiAgICB4TWF4OiBudW1iZXIsXG4gICAgdG9QeFg6ICh4OiBudW1iZXIpID0+IG51bWJlcixcbiAgICB0b1B4WTogKHBkZjogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgYmFzZVk6IG51bWJlcixcbiAgICBmaWxsU3R5bGU6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBsbyA9IE1hdGgubWF4KHhNaW4sIGEpO1xuICAgIGNvbnN0IGhpID0gTWF0aC5taW4oeE1heCwgYik7XG4gICAgaWYgKGxvID49IGhpKSByZXR1cm47XG5cbiAgICBjb25zdCBzdGVwcyA9IDY0O1xuICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsU3R5bGU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odG9QeFgobG8pLCBiYXNlWSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgeHYgPSBsbyArICgoaGkgLSBsbykgKiBpKSAvIHN0ZXBzO1xuICAgICAgY3R4LmxpbmVUbyh0b1B4WCh4diksIHRvUHhZKGdhdXNzaWFuUGRmKHh2LCBtdSwgc2lnbWEpKSk7XG4gICAgfVxuICAgIGN0eC5saW5lVG8odG9QeFgoaGkpLCBiYXNlWSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZUN1cnZlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIG11OiBudW1iZXIsXG4gICAgc2lnbWE6IG51bWJlcixcbiAgICB4TWluOiBudW1iZXIsXG4gICAgeE1heDogbnVtYmVyLFxuICAgIHRvUHhYOiAoeDogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgdG9QeFk6IChwZGY6IG51bWJlcikgPT4gbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gMTQwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB4diA9IHhNaW4gKyAoKHhNYXggLSB4TWluKSAqIGkpIC8gc3RlcHM7XG4gICAgICBjb25zdCBweCA9IHRvUHhYKHh2KTtcbiAgICAgIGNvbnN0IHB5ID0gdG9QeFkoZ2F1c3NpYW5QZGYoeHYsIG11LCBzaWdtYSkpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGF0dXNGbGFzaChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBXOiBudW1iZXIsXG4gICAgSDogbnVtYmVyLFxuICAgIGNvbG9yOiAnZW1lcmFsZCcgfCAnYW1iZXInIHwgJ2NyaW1zb24nLFxuICAgIGludGVuc2l0eTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJnYiA9XG4gICAgICBjb2xvciA9PT0gJ2VtZXJhbGQnID8gJzUyLCAyMTEsIDE1MycgOiBjb2xvciA9PT0gJ2FtYmVyJyA/ICcyNDUsIDE1OCwgMTEnIDogJzI0NCwgNjMsIDk0JztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoVyAqIDAuNSwgSCAqIDAuNSwgTWF0aC5taW4oVywgSCkgKiAwLjE1LCBXICogMC41LCBIICogMC41LCBNYXRoLm1heChXLCBIKSAqIDAuNjUpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKCR7cmdifSwgMClgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgke3JnYn0sICR7KGludGVuc2l0eSAqIDAuMzYpLnRvRml4ZWQoMyl9KWApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgZW1waXJpY2FsUGVyY2VudCxcbiAgZm9ybWF0U2lnbmVkLFxuICBnZW5lcmF0ZUNhbGlicmF0aW9uQ2hhbGxlbmdlLFxuICBnZW5lcmF0ZUxpdmVQYXJ0LFxuICBnZW5lcmF0ZVpTY29yZUNoYWxsZW5nZSxcbn0gZnJvbSAnLi9tYXRoJztcbmltcG9ydCB7IExhYlJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVNb2RlLCBMYWJTdGF0ZSwgUGFydFNldmVyaXR5LCBTaWdtYUJhbmQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnc2lnbWFfYmFuZF9sYWJfaGlnaF9zY29yZSc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzIsXG4gIHNmeFZvbHVtZTogMC43MixcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdzaWdtYV9iYW5kX2xhYl9tdXRlZCcsXG4gIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG59KTtcblxubGV0IGF1ZGlvTG9hZGVkID0gZmFsc2U7XG5sZXQgYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuXG5hc3luYyBmdW5jdGlvbiBlbnN1cmVBdWRpb1JlYWR5KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoIWF1ZGlvVW5sb2NrZWQpIHtcbiAgICBhdWRpb1VubG9ja2VkID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgfVxuICBpZiAoIWF1ZGlvTG9hZGVkKSB7XG4gICAgYXVkaW9Mb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9sYWIubXAzJyxcbiAgICAgIHBpbmc6ICdhc3NldHMvYXVkaW8vcGluZy53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zdWNjZXNzLndhdicsXG4gICAgICB3YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL3dhcm5pbmcud2F2JyxcbiAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL2Vycm9yLndhdicsXG4gICAgICBzaHV0ZG93bjogJ2Fzc2V0cy9hdWRpby9zaHV0ZG93bi53YXYnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby90aWNrLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9jbGljay53YXYnLFxuICAgIH0pO1xuICB9XG4gIGlmICghYXVkaW8uaXNNdXRlZCgpKSB7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMywgZmFkZU1zOiA2MDAgfSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gcGxheVNmeChuYW1lOiBzdHJpbmcsIHZvbHVtZSA9IDAuNzUpOiB2b2lkIHtcbiAgaWYgKCFhdWRpb1VubG9ja2VkKSByZXR1cm47XG4gIGF1ZGlvLnBsYXlTZngobmFtZSwgeyB2b2x1bWUgfSk7XG59XG5cbmNsYXNzIFNpZ21hQmFuZExhYiB7XG4gIHB1YmxpYyBzdGF0ZTogTGFiU3RhdGU7XG4gIHByaXZhdGUgcmVuZGVyZXI6IExhYlJlbmRlcmVyO1xuICBwcml2YXRlIHNlbGVjdGVkVGl0bGVNb2RlOiBHYW1lTW9kZSA9ICdjYWxpYnJhdGlvbic7XG4gIHByaXZhdGUgZmVlZGJhY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgbmV4dENoYWxsZW5nZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkQnRuczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlU2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMYXllcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdHVzRG90OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYWNoaW5lU3RhdHVzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdHJlYWs6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEludGVncml0eTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUljb246IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbWlzc2lvbkJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uUHJvbXB0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uRm9ybXVsYTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja0JhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tJY29uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja01zZzogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb250cm9sc0NhbGlicmF0aW9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sc1pzY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbHNMaXZlbGluZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbHNTaHV0ZG93bjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJNdTogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJTaWdtYTogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxNdTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsU2lnbWE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN1Ym1pdENhbGlicmF0aW9uOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHphTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgemFNdTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgemFTaWdtYTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgemFYOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB6Yk5hbWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHpiTXU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHpiU2lnbWE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHpiWDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FyZE1hY2hpbmVCOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB6c2NvcmVDaG9pY2VzRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbGl2ZVNwZWM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxpdmVYOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsaXZlWjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGl2ZUNvdW50OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNodXRkb3duTXU6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2h1dGRvd25TaWdtYTogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxTaHV0ZG93bk11OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxTaHV0ZG93blNpZ21hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaHV0ZG93blRhcmdldFRleHQ6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gdGhpcy5nZXRFbDxIVE1MQ2FudmFzRWxlbWVudD4oJ2xhYi1jYW52YXMnKTtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IExhYlJlbmRlcmVyKHRoaXMuY2FudmFzKTtcblxuICAgIHRoaXMudGl0bGVTY3JlZW4gPSB0aGlzLmdldEVsKCd0aXRsZS1zY3JlZW4nKTtcbiAgICB0aGlzLmh1ZExheWVyID0gdGhpcy5nZXRFbCgnaHVkLWxheWVyJyk7XG4gICAgdGhpcy5zdGF0dXNEb3QgPSB0aGlzLmdldEVsKCdzdGF0dXMtZG90Jyk7XG4gICAgdGhpcy5tYWNoaW5lU3RhdHVzRWwgPSB0aGlzLmdldEVsKCdtYWNoaW5lLXN0YXR1cycpO1xuICAgIHRoaXMuaHVkU2NvcmUgPSB0aGlzLmdldEVsKCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmh1ZFN0cmVhayA9IHRoaXMuZ2V0RWwoJ2h1ZC1zdHJlYWsnKTtcbiAgICB0aGlzLmh1ZEludGVncml0eSA9IHRoaXMuZ2V0RWwoJ2h1ZC1pbnRlZ3JpdHknKTtcbiAgICB0aGlzLmJ0bk11dGUgPSB0aGlzLmdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgICB0aGlzLm11dGVJY29uID0gdGhpcy5nZXRFbCgnbXV0ZS1pY29uJyk7XG5cbiAgICB0aGlzLm1pc3Npb25CYWRnZSA9IHRoaXMuZ2V0RWwoJ21pc3Npb24tYmFkZ2UnKTtcbiAgICB0aGlzLm1pc3Npb25Qcm9tcHQgPSB0aGlzLmdldEVsKCdtaXNzaW9uLXByb21wdCcpO1xuICAgIHRoaXMubWlzc2lvbkZvcm11bGEgPSB0aGlzLmdldEVsKCdtaXNzaW9uLWZvcm11bGEnKTtcblxuICAgIHRoaXMuZmVlZGJhY2tCYXIgPSB0aGlzLmdldEVsKCdmZWVkYmFjay1iYXInKTtcbiAgICB0aGlzLmZlZWRiYWNrSWNvbiA9IHRoaXMuZ2V0RWwoJ2ZlZWRiYWNrLWljb24nKTtcbiAgICB0aGlzLmZlZWRiYWNrTXNnID0gdGhpcy5nZXRFbCgnZmVlZGJhY2stbXNnJyk7XG5cbiAgICB0aGlzLmNvbnRyb2xzQ2FsaWJyYXRpb24gPSB0aGlzLmdldEVsKCdjb250cm9scy1jYWxpYnJhdGlvbicpO1xuICAgIHRoaXMuY29udHJvbHNac2NvcmUgPSB0aGlzLmdldEVsKCdjb250cm9scy16c2NvcmUnKTtcbiAgICB0aGlzLmNvbnRyb2xzTGl2ZWxpbmUgPSB0aGlzLmdldEVsKCdjb250cm9scy1saXZlbGluZScpO1xuICAgIHRoaXMuY29udHJvbHNTaHV0ZG93biA9IHRoaXMuZ2V0RWwoJ2NvbnRyb2xzLXNodXRkb3duJyk7XG5cbiAgICB0aGlzLnNsaWRlck11ID0gdGhpcy5nZXRFbDxIVE1MSW5wdXRFbGVtZW50Pignc2xpZGVyLW11Jyk7XG4gICAgdGhpcy5zbGlkZXJTaWdtYSA9IHRoaXMuZ2V0RWw8SFRNTElucHV0RWxlbWVudD4oJ3NsaWRlci1zaWdtYScpO1xuICAgIHRoaXMudmFsTXUgPSB0aGlzLmdldEVsKCd2YWwtbXUnKTtcbiAgICB0aGlzLnZhbFNpZ21hID0gdGhpcy5nZXRFbCgndmFsLXNpZ21hJyk7XG4gICAgdGhpcy5idG5TdWJtaXRDYWxpYnJhdGlvbiA9IHRoaXMuZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3VibWl0LWNhbGlicmF0aW9uJyk7XG5cbiAgICB0aGlzLnphTmFtZSA9IHRoaXMuZ2V0RWwoJ3phLW5hbWUnKTtcbiAgICB0aGlzLnphTXUgPSB0aGlzLmdldEVsKCd6YS1tdScpO1xuICAgIHRoaXMuemFTaWdtYSA9IHRoaXMuZ2V0RWwoJ3phLXNpZ21hJyk7XG4gICAgdGhpcy56YVggPSB0aGlzLmdldEVsKCd6YS14Jyk7XG4gICAgdGhpcy56Yk5hbWUgPSB0aGlzLmdldEVsKCd6Yi1uYW1lJyk7XG4gICAgdGhpcy56Yk11ID0gdGhpcy5nZXRFbCgnemItbXUnKTtcbiAgICB0aGlzLnpiU2lnbWEgPSB0aGlzLmdldEVsKCd6Yi1zaWdtYScpO1xuICAgIHRoaXMuemJYID0gdGhpcy5nZXRFbCgnemIteCcpO1xuICAgIHRoaXMuY2FyZE1hY2hpbmVCID0gdGhpcy5nZXRFbCgnY2FyZC1tYWNoaW5lLWInKTtcbiAgICB0aGlzLnpzY29yZUNob2ljZXNFbCA9IHRoaXMuZ2V0RWwoJ3pzY29yZS1jaG9pY2VzJyk7XG5cbiAgICB0aGlzLmxpdmVTcGVjID0gdGhpcy5nZXRFbCgnbGl2ZS1zcGVjJyk7XG4gICAgdGhpcy5saXZlWCA9IHRoaXMuZ2V0RWwoJ2xpdmUteCcpO1xuICAgIHRoaXMubGl2ZVogPSB0aGlzLmdldEVsKCdsaXZlLXonKTtcbiAgICB0aGlzLmxpdmVDb3VudCA9IHRoaXMuZ2V0RWwoJ2xpdmUtY291bnQnKTtcblxuICAgIHRoaXMuc2h1dGRvd25NdSA9IHRoaXMuZ2V0RWw8SFRNTElucHV0RWxlbWVudD4oJ3NodXRkb3duLW11Jyk7XG4gICAgdGhpcy5zaHV0ZG93blNpZ21hID0gdGhpcy5nZXRFbDxIVE1MSW5wdXRFbGVtZW50Pignc2h1dGRvd24tc2lnbWEnKTtcbiAgICB0aGlzLnZhbFNodXRkb3duTXUgPSB0aGlzLmdldEVsKCd2YWwtc2h1dGRvd24tbXUnKTtcbiAgICB0aGlzLnZhbFNodXRkb3duU2lnbWEgPSB0aGlzLmdldEVsKCd2YWwtc2h1dGRvd24tc2lnbWEnKTtcbiAgICB0aGlzLnNodXRkb3duVGFyZ2V0VGV4dCA9IHRoaXMuZ2V0RWwoJ3NodXRkb3duLXRhcmdldC10ZXh0Jyk7XG5cbiAgICB0aGlzLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgbW9kZTogJ2NhbGlicmF0aW9uJyxcbiAgICAgIHN0YXR1czogJ09OTElORScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGhpZ2hTY29yZTogMCxcbiAgICAgIHN0cmVhazogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbWF4TGl2ZXM6IDMsXG4gICAgICBtdTogNTAuMCxcbiAgICAgIHNpZ21hOiAyLjAsXG4gICAgICBhY3RpdmVCYW5kOiAxLFxuICAgICAgY2FsaWJyYXRpb246IG51bGwsXG4gICAgICB6c2NvcmU6IG51bGwsXG4gICAgICBsaXZlUGFydDogbnVsbCxcbiAgICAgIGxpdmVCYXRjaENvdW50OiAwLFxuICAgICAgbGl2ZUhpc3Rvcnk6IFtdLFxuICAgICAgc2h1dGRvd25UYXJnZXRNdTogNTAuMCxcbiAgICAgIHNodXRkb3duVGFyZ2V0U2lnbWE6IDEuNSxcbiAgICAgIGZsYXNoOiB7IGNvbG9yOiAnZW1lcmFsZCcsIGludGVuc2l0eTogMCB9LFxuICAgICAgdGltZTogMCxcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbXU6IDUwLjAsXG4gICAgICAgIHNpZ21hOiAyLjAsXG4gICAgICAgIGFjdGl2ZUJhbmQ6IDEsXG4gICAgICAgIHN0YXR1czogJ09OTElORScsXG4gICAgICB9LFxuICAgIH07XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmh5ZHJhdGVTdG9yYWdlKCk7XG4gICAgdGhpcy5zeW5jTXV0ZVVJKCk7XG4gICAgdGhpcy5leHBvc2VIYW5kbGUoKTtcblxuICAgIC8vIFdhaXQgZm9yIE9GTCBmb250cyB0aGVuIGtpY2sgb2ZmIHJlbmRlciBsb29wXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RWw8VCBleHRlbmRzIEhUTUxFbGVtZW50ID0gSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsIGFzIFQ7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTdG9yYWdlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApO1xuICAgIGlmICh0eXBlb2Ygc2F2ZWQgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShzYXZlZCkpIHtcbiAgICAgIHRoaXMuc3RhdGUuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5oaWdoU2NvcmUsIHNhdmVkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMucmVuZGVyZXIucmVzaXplKCkpO1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIG1vZGUgY2FyZHNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtc3RhcnQtbW9kZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycsIDAuNik7XG4gICAgICAgIGNvbnN0IG1vZGUgPSBidG4uZGF0YXNldC5zdGFydE1vZGUgYXMgR2FtZU1vZGU7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUaXRsZU1vZGUgPSBtb2RlO1xuICAgICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1zdGFydC1tb2RlXScpLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKSk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IENUQVxuICAgIHRoaXMuZ2V0RWwoJ2J0bi1zdGFydC1sYWInKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHBsYXlTZngoJ3BpbmcnLCAwLjgpO1xuICAgICAgdGhpcy5zdGFydE1vZGUodGhpcy5zZWxlY3RlZFRpdGxlTW9kZSk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2RlIHRhYnMgaW4gdG9wIGJhclxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9kZS10YWInKS5mb3JFYWNoKCh0YWIpID0+IHtcbiAgICAgIHRhYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycsIDAuNjUpO1xuICAgICAgICBjb25zdCBtb2RlID0gdGFiLmRhdGFzZXQubW9kZSBhcyBHYW1lTW9kZTtcbiAgICAgICAgdGhpcy5zdGFydE1vZGUobW9kZSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZVVJKCk7XG4gICAgICBpZiAoIWF1ZGlvLmlzTXV0ZWQoKSkge1xuICAgICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zLCBmYWRlTXM6IDMwMCB9KTtcbiAgICAgICAgcGxheVNmeCgnY2xpY2snLCAwLjUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ2FsaWJyYXRpb24gc2xpZGVyc1xuICAgIHRoaXMuc2xpZGVyTXUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICB0aGlzLnNldE11KHBhcnNlRmxvYXQodGhpcy5zbGlkZXJNdS52YWx1ZSkpO1xuICAgICAgcGxheVNmeCgndGljaycsIDAuMzUpO1xuICAgIH0pO1xuICAgIHRoaXMuc2xpZGVyU2lnbWEuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICB0aGlzLnNldFNpZ21hKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJTaWdtYS52YWx1ZSkpO1xuICAgICAgcGxheVNmeCgndGljaycsIDAuMzUpO1xuICAgIH0pO1xuXG4gICAgLy8gU2lnbWEgYmFuZCB0b2dnbGUgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYmFuZC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgICBjb25zdCBiYW5kID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmJhbmQpIGFzIFNpZ21hQmFuZDtcbiAgICAgICAgdGhpcy5zZXRBY3RpdmVCYW5kKGJhbmQpO1xuICAgICAgICBwbGF5U2Z4KCdwaW5nJywgMC41NSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIERpcmVjdCBjYW52YXMgY2xpY2sgdG8gaGlnaGxpZ2h0IHNpZ21hIGJhbmRzXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGF0ZS5tb2RlICE9PSAnY2FsaWJyYXRpb24nKSByZXR1cm47XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RTaWdtYUJhbmQoZS5jbGllbnRYLCBlLmNsaWVudFksIHRoaXMuc3RhdGUpO1xuICAgICAgaWYgKGhpdCAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLnNldEFjdGl2ZUJhbmQoaGl0KTtcbiAgICAgICAgcGxheVNmeCgncGluZycsIDAuNTUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ2FsaWJyYXRpb24gc3VibWl0IGJ1dHRvblxuICAgIHRoaXMuYnRuU3VibWl0Q2FsaWJyYXRpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICB0aGlzLnN1Ym1pdENhbGlicmF0aW9uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBMaXZlIGxpbmUgYnV0dG9uc1xuICAgIHRoaXMuZ2V0RWwoJ2J0bi1saXZlLXBhc3MnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHRoaXMuY2xhc3NpZnlMaXZlUGFydCgncGFzcycpO1xuICAgIH0pO1xuICAgIHRoaXMuZ2V0RWwoJ2J0bi1saXZlLXdhcm4nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHRoaXMuY2xhc3NpZnlMaXZlUGFydCgnd2FybicpO1xuICAgIH0pO1xuICAgIHRoaXMuZ2V0RWwoJ2J0bi1saXZlLWNyaXQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHRoaXMuY2xhc3NpZnlMaXZlUGFydCgnY3JpdCcpO1xuICAgIH0pO1xuXG4gICAgLy8gU2h1dGRvd24gcmVjYWxpYnJhdGlvbiBzbGlkZXJzICsgcmVib290XG4gICAgdGhpcy5zaHV0ZG93bk11LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgdGhpcy5zZXRNdShwYXJzZUZsb2F0KHRoaXMuc2h1dGRvd25NdS52YWx1ZSkpO1xuICAgICAgcGxheVNmeCgndGljaycsIDAuMzUpO1xuICAgIH0pO1xuICAgIHRoaXMuc2h1dGRvd25TaWdtYS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHRoaXMuc2V0U2lnbWEocGFyc2VGbG9hdCh0aGlzLnNodXRkb3duU2lnbWEudmFsdWUpKTtcbiAgICAgIHBsYXlTZngoJ3RpY2snLCAwLjM1KTtcbiAgICB9KTtcbiAgICB0aGlzLmdldEVsKCdidG4tcmVib290LWxpbmUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgIHRoaXMuYXR0ZW1wdFJlYm9vdExpbmUoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgZW5zdXJlQXVkaW9SZWFkeSgpO1xuICAgICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc3luY011dGVVSSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICAgICAgcGxheVNmeCgncGluZycsIDAuOCk7XG4gICAgICAgICAgdGhpcy5zdGFydE1vZGUodGhpcy5zZWxlY3RlZFRpdGxlTW9kZSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5zdGF0dXMgPT09ICdTSFVURE9XTicpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0UmVib290TGluZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc3RhdGUubW9kZSA9PT0gJ2NhbGlicmF0aW9uJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy5zZXRBY3RpdmVCYW5kKDEpO1xuICAgICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB0aGlzLnNldEFjdGl2ZUJhbmQoMik7XG4gICAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHRoaXMuc2V0QWN0aXZlQmFuZCgzKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcwJykgdGhpcy5zZXRBY3RpdmVCYW5kKDApO1xuICAgICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJykgdGhpcy5zdWJtaXRDYWxpYnJhdGlvbigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLm1vZGUgPT09ICdsaXZlbGluZScpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuY2xhc3NpZnlMaXZlUGFydCgncGFzcycpO1xuICAgICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB0aGlzLmNsYXNzaWZ5TGl2ZVBhcnQoJ3dhcm4nKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5jbGFzc2lmeUxpdmVQYXJ0KCdjcml0Jyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlVUkoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSBhdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5tdXRlSWNvbi50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdBVURJTyBPTic7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ211dGVkJywgbXV0ZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRNdSh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCg0MCwgTWF0aC5taW4oNjAsIE1hdGgucm91bmQodmFsICogMikgLyAyKSk7XG4gICAgdGhpcy5zdGF0ZS5tdSA9IGNsYW1wZWQ7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIubXUgPSBjbGFtcGVkO1xuICAgIHRoaXMuc2xpZGVyTXUudmFsdWUgPSBTdHJpbmcoY2xhbXBlZCk7XG4gICAgdGhpcy5zaHV0ZG93bk11LnZhbHVlID0gU3RyaW5nKGNsYW1wZWQpO1xuICAgIHRoaXMudmFsTXUudGV4dENvbnRlbnQgPSBgJHtjbGFtcGVkLnRvRml4ZWQoMSl9IG1tYDtcbiAgICB0aGlzLnZhbFNodXRkb3duTXUudGV4dENvbnRlbnQgPSBgJHtjbGFtcGVkLnRvRml4ZWQoMSl9IG1tYDtcbiAgfVxuXG4gIHByaXZhdGUgc2V0U2lnbWEodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMC41LCBNYXRoLm1pbig0LjAsIE1hdGgucm91bmQodmFsICogNCkgLyA0KSk7XG4gICAgdGhpcy5zdGF0ZS5zaWdtYSA9IGNsYW1wZWQ7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuc2lnbWEgPSBjbGFtcGVkO1xuICAgIHRoaXMuc2xpZGVyU2lnbWEudmFsdWUgPSBTdHJpbmcoY2xhbXBlZCk7XG4gICAgdGhpcy5zaHV0ZG93blNpZ21hLnZhbHVlID0gU3RyaW5nKGNsYW1wZWQpO1xuICAgIHRoaXMudmFsU2lnbWEudGV4dENvbnRlbnQgPSBgJHtjbGFtcGVkLnRvRml4ZWQoMil9IG1tYDtcbiAgICB0aGlzLnZhbFNodXRkb3duU2lnbWEudGV4dENvbnRlbnQgPSBgJHtjbGFtcGVkLnRvRml4ZWQoMil9IG1tYDtcbiAgfVxuXG4gIHByaXZhdGUgc2V0QWN0aXZlQmFuZChiYW5kOiBTaWdtYUJhbmQpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUJhbmQgPSBiYW5kO1xuICAgIHRoaXMuc3RhdGUucGxheWVyLmFjdGl2ZUJhbmQgPSBiYW5kO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYmFuZC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBOdW1iZXIoYnRuLmRhdGFzZXQuYmFuZCkgPT09IGJhbmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TW9kZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5zdGF0ZS5zdGF0dXMgPSAnT05MSU5FJztcbiAgICB0aGlzLnN0YXRlLnBsYXllci5zdGF0dXMgPSAnT05MSU5FJztcbiAgICB0aGlzLnN0YXRlLmxpdmVzID0gdGhpcy5zdGF0ZS5tYXhMaXZlcztcbiAgICB0aGlzLm5leHRDaGFsbGVuZ2VUaW1lciA9IDA7XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1vZGUtdGFiJykuZm9yRWFjaCgodGFiKSA9PiB7XG4gICAgICB0YWIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGFiLmRhdGFzZXQubW9kZSA9PT0gbW9kZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbnRyb2xzQ2FsaWJyYXRpb24uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgbW9kZSAhPT0gJ2NhbGlicmF0aW9uJyk7XG4gICAgdGhpcy5jb250cm9sc1pzY29yZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBtb2RlICE9PSAnenNjb3JlJyk7XG4gICAgdGhpcy5jb250cm9sc0xpdmVsaW5lLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIG1vZGUgIT09ICdsaXZlbGluZScpO1xuICAgIHRoaXMuY29udHJvbHNTaHV0ZG93bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGlmIChtb2RlID09PSAnY2FsaWJyYXRpb24nKSB7XG4gICAgICB0aGlzLmxvYWROZXh0Q2FsaWJyYXRpb24oJ2N1cnZlX2ZpdCcpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ3pzY29yZScpIHtcbiAgICAgIHRoaXMubG9hZE5leHRaU2NvcmUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydExpdmVMaW5lUnVuKCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE5leHRDYWxpYnJhdGlvbihmb3JjZUtpbmQ/OiAnY3VydmVfZml0JyB8ICdlbXBpcmljYWxfYmFuZCcpOiB2b2lkIHtcbiAgICBjb25zdCBjaCA9IGdlbmVyYXRlQ2FsaWJyYXRpb25DaGFsbGVuZ2UoZm9yY2VLaW5kKTtcbiAgICB0aGlzLnN0YXRlLmNhbGlicmF0aW9uID0gY2g7XG5cbiAgICBpZiAoY2gua2luZCA9PT0gJ2N1cnZlX2ZpdCcpIHtcbiAgICAgIC8vIE9mZnNldCBzdGFydGluZyBzbGlkZXJzIGZyb20gdGFyZ2V0IHNvIHBsYXllciBhY3RpdmVseSBhbGlnbnMgdGhlbVxuICAgICAgY29uc3Qgc3RhcnRNdSA9IGNoLnRhcmdldE11ID49IDUwID8gY2gudGFyZ2V0TXUgLSAzLjUgOiBjaC50YXJnZXRNdSArIDMuNTtcbiAgICAgIGNvbnN0IHN0YXJ0U2lnbWEgPSBjaC50YXJnZXRTaWdtYSA+PSAyLjAgPyAxLjAgOiAyLjU7XG4gICAgICB0aGlzLnNldE11KHN0YXJ0TXUpO1xuICAgICAgdGhpcy5zZXRTaWdtYShzdGFydFNpZ21hKTtcbiAgICAgIHRoaXMuc2V0QWN0aXZlQmFuZChjaC50YXJnZXRCYW5kID8/IDEpO1xuICAgICAgdGhpcy5zbGlkZXJNdS5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zbGlkZXJTaWdtYS5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5TdWJtaXRDYWxpYnJhdGlvbi50ZXh0Q29udGVudCA9ICdMT0NLIENBTElCUkFUSU9OJztcbiAgICAgIHRoaXMubWlzc2lvbkJhZGdlLnRleHRDb250ZW50ID0gJ0NVUlZFIEZJVCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvY2sgc2xpZGVycyB0byB0aGUgbWFjaGluZSdzIGNhbGlicmF0ZWQgZGlzdHJpYnV0aW9uOyBwbGF5ZXIgc2VsZWN0cyB0aGUgZW1waXJpY2FsIGJhbmRcbiAgICAgIHRoaXMuc2V0TXUoY2gudGFyZ2V0TXUpO1xuICAgICAgdGhpcy5zZXRTaWdtYShjaC50YXJnZXRTaWdtYSk7XG4gICAgICB0aGlzLnNldEFjdGl2ZUJhbmQoMCk7XG4gICAgICB0aGlzLnNsaWRlck11LmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2xpZGVyU2lnbWEuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5TdWJtaXRDYWxpYnJhdGlvbi50ZXh0Q29udGVudCA9ICdDT05GSVJNIEJBTkQnO1xuICAgICAgdGhpcy5taXNzaW9uQmFkZ2UudGV4dENvbnRlbnQgPSAnRU1QSVJJQ0FMIFJVTEUnO1xuICAgIH1cblxuICAgIHRoaXMubWlzc2lvblByb21wdC50ZXh0Q29udGVudCA9IGNoLnByb21wdDtcbiAgICB0aGlzLm1pc3Npb25Gb3JtdWxhLnRleHRDb250ZW50ID0gY2guZm9ybXVsYUhpbnQ7XG4gIH1cblxuICBwcml2YXRlIHN1Ym1pdENhbGlicmF0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoID0gdGhpcy5zdGF0ZS5jYWxpYnJhdGlvbjtcbiAgICBpZiAoIWNoKSByZXR1cm47XG5cbiAgICBpZiAoY2gua2luZCA9PT0gJ2N1cnZlX2ZpdCcpIHtcbiAgICAgIGNvbnN0IG11T2sgPSBNYXRoLmFicyh0aGlzLnN0YXRlLm11IC0gY2gudGFyZ2V0TXUpIDw9IDAuMjU7XG4gICAgICBjb25zdCBzaWdPayA9IE1hdGguYWJzKHRoaXMuc3RhdGUuc2lnbWEgLSBjaC50YXJnZXRTaWdtYSkgPD0gMC4xNTtcbiAgICAgIGlmIChtdU9rICYmIHNpZ09rKSB7XG4gICAgICAgIHRoaXMucmVjb3JkU3VjY2VzcyhcbiAgICAgICAgICAxNTAsXG4gICAgICAgICAgYENhbGlicmF0ZWQhIFxcdTAzYmMgPSAke2NoLnRhcmdldE11LnRvRml4ZWQoMSl9IG1tLCBcXHUwM2MzID0gJHtjaC50YXJnZXRTaWdtYS50b0ZpeGVkKDIpfSBtbSBhbGlnbmVkIHRvIHNwZWMuYFxuICAgICAgICApO1xuICAgICAgICB0aGlzLm5leHRDaGFsbGVuZ2VUaW1lciA9IDEuNjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGRpZmZNdSA9IHRoaXMuc3RhdGUubXUgLSBjaC50YXJnZXRNdTtcbiAgICAgICAgY29uc3QgZGlmZlNpZyA9IHRoaXMuc3RhdGUuc2lnbWEgLSBjaC50YXJnZXRTaWdtYTtcbiAgICAgICAgY29uc3QgaGludCA9ICFtdU9rXG4gICAgICAgICAgPyBgU2hpZnQgXFx1MDNiYyAke2RpZmZNdSA+IDAgPyAnbGVmdCcgOiAncmlnaHQnfSB0b3dhcmQgJHtjaC50YXJnZXRNdS50b0ZpeGVkKDEpfSBtbS5gXG4gICAgICAgICAgOiBgQWRqdXN0IFxcdTAzYzMgJHtkaWZmU2lnID4gMCA/ICduYXJyb3dlcicgOiAnd2lkZXInfSB0b3dhcmQgJHtjaC50YXJnZXRTaWdtYS50b0ZpeGVkKDIpfSBtbS5gO1xuICAgICAgICB0aGlzLnJlY29yZEVycm9yKGBPZmYgdGFyZ2V0IFx1MjAxNCAke2hpbnR9YCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRW1waXJpY2FsIFJ1bGUgQmFuZCBjaGVja1xuICAgIGlmICh0aGlzLnN0YXRlLmFjdGl2ZUJhbmQgPT09IGNoLnRhcmdldEJhbmQgJiYgY2gudGFyZ2V0QmFuZCkge1xuICAgICAgY29uc3QgcGN0ID0gZW1waXJpY2FsUGVyY2VudChjaC50YXJnZXRCYW5kKTtcbiAgICAgIHRoaXMucmVjb3JkU3VjY2VzcyhcbiAgICAgICAgMTUwLFxuICAgICAgICBgRXhhY3QhICR7Y2guaW50ZXJ2YWxMb3c/LnRvRml4ZWQoMSl9IHRvICR7Y2guaW50ZXJ2YWxIaWdoPy50b0ZpeGVkKDEpfSBtbSBpcyBcXHUwM2JjIFxcdTAwYjEgJHtjaC50YXJnZXRCYW5kfVxcdTAzYzMgPSAke3BjdH0gb2YgcGFydHMuYFxuICAgICAgKTtcbiAgICAgIHRoaXMubmV4dENoYWxsZW5nZVRpbWVyID0gMS44O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzcGFuID0gKChjaC5pbnRlcnZhbEhpZ2ggPz8gMCkgLSBjaC50YXJnZXRNdSkgLyBjaC50YXJnZXRTaWdtYTtcbiAgICAgIHRoaXMucmVjb3JkRXJyb3IoXG4gICAgICAgIGBDaGVjayBkaXN0YW5jZSBmcm9tIFxcdTAzYmM6ICgke2NoLmludGVydmFsSGlnaD8udG9GaXhlZCgxKX0gXFx1MjIxMiAke2NoLnRhcmdldE11LnRvRml4ZWQoMSl9KSAvICR7Y2gudGFyZ2V0U2lnbWEudG9GaXhlZCgyKX0gPSAke01hdGgucm91bmQoc3Bhbil9XFx1MDNjMy5gXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9hZE5leHRaU2NvcmUoKTogdm9pZCB7XG4gICAgY29uc3QgY2ggPSBnZW5lcmF0ZVpTY29yZUNoYWxsZW5nZSgpO1xuICAgIHRoaXMuc3RhdGUuenNjb3JlID0gY2g7XG5cbiAgICB0aGlzLm1pc3Npb25CYWRnZS50ZXh0Q29udGVudCA9ICdaLVNDT1JFJztcbiAgICB0aGlzLm1pc3Npb25Qcm9tcHQudGV4dENvbnRlbnQgPSBjaC5wcm9tcHQ7XG4gICAgdGhpcy5taXNzaW9uRm9ybXVsYS50ZXh0Q29udGVudCA9IGNoLmZvcm11bGFIaW50O1xuXG4gICAgdGhpcy56YU5hbWUudGV4dENvbnRlbnQgPSBjaC5tYWNoaW5lQS5uYW1lO1xuICAgIHRoaXMuemFNdS50ZXh0Q29udGVudCA9IGNoLm1hY2hpbmVBLm11LnRvRml4ZWQoMSk7XG4gICAgdGhpcy56YVNpZ21hLnRleHRDb250ZW50ID0gY2gubWFjaGluZUEuc2lnbWEudG9GaXhlZCgxKTtcbiAgICB0aGlzLnphWC50ZXh0Q29udGVudCA9IGNoLm1hY2hpbmVBLngudG9GaXhlZCgxKTtcblxuICAgIHRoaXMuemJOYW1lLnRleHRDb250ZW50ID0gY2gubWFjaGluZUIubmFtZTtcbiAgICB0aGlzLnpiTXUudGV4dENvbnRlbnQgPSBjaC5tYWNoaW5lQi5tdS50b0ZpeGVkKDEpO1xuICAgIHRoaXMuemJTaWdtYS50ZXh0Q29udGVudCA9IGNoLm1hY2hpbmVCLnNpZ21hLnRvRml4ZWQoMSk7XG4gICAgdGhpcy56YlgudGV4dENvbnRlbnQgPSBjaC5tYWNoaW5lQi54LnRvRml4ZWQoMSk7XG5cbiAgICB0aGlzLmNhcmRNYWNoaW5lQi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBjaC5raW5kID09PSAnY29tcHV0ZV96Jyk7XG5cbiAgICB0aGlzLnpzY29yZUNob2ljZXNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNob2ljZSBvZiBjaC5jaG9pY2VzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBjaG9pY2UubGFiZWw7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGVuc3VyZUF1ZGlvUmVhZHkoKTtcbiAgICAgICAgdGhpcy5zdWJtaXRaU2NvcmVDaG9pY2UoY2hvaWNlLmlzQ29ycmVjdCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuenNjb3JlQ2hvaWNlc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdWJtaXRaU2NvcmVDaG9pY2UoaXNDb3JyZWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY2ggPSB0aGlzLnN0YXRlLnpzY29yZTtcbiAgICBpZiAoIWNoIHx8IGNoLnJldmVhbGVkKSByZXR1cm47XG4gICAgY2gucmV2ZWFsZWQgPSB0cnVlO1xuXG4gICAgaWYgKGlzQ29ycmVjdCkge1xuICAgICAgdGhpcy5yZWNvcmRTdWNjZXNzKDE3NSwgYENvcnJlY3QhICR7Y2guZXhwbGFuYXRpb259YCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVjb3JkRXJyb3IoYE5vdCBxdWl0ZSBcdTIwMTQgJHtjaC5leHBsYW5hdGlvbn1gKTtcbiAgICB9XG4gICAgdGhpcy5uZXh0Q2hhbGxlbmdlVGltZXIgPSAyLjI7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TGl2ZUxpbmVSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zdGF0dXMgPSAnT05MSU5FJztcbiAgICB0aGlzLnN0YXRlLnBsYXllci5zdGF0dXMgPSAnT05MSU5FJztcbiAgICB0aGlzLnN0YXRlLmxpdmVzID0gdGhpcy5zdGF0ZS5tYXhMaXZlcztcbiAgICB0aGlzLnN0YXRlLmxpdmVCYXRjaENvdW50ID0gMDtcbiAgICB0aGlzLnN0YXRlLmxpdmVIaXN0b3J5ID0gW107XG4gICAgdGhpcy5zZXRNdSg1MC4wKTtcbiAgICB0aGlzLnNldFNpZ21hKDEuNSk7XG4gICAgdGhpcy5zZXRBY3RpdmVCYW5kKDApO1xuXG4gICAgdGhpcy5jb250cm9sc0xpdmVsaW5lLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29udHJvbHNTaHV0ZG93bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIHRoaXMubWlzc2lvbkJhZGdlLnRleHRDb250ZW50ID0gJ0xJVkUgTElORSc7XG4gICAgdGhpcy5taXNzaW9uUHJvbXB0LnRleHRDb250ZW50ID1cbiAgICAgICdDbGFzc2lmeSBpbmNvbWluZyBiZWFyaW5nczogUEFTUyAoXFx1MjI2NDJcXHUwM2MzKSwgRkxBRyB3YXJuaW5nICgyXFx1MjAxMzNcXHUwM2MzKSwgb3IgQ1JJVElDQUwgKD4zXFx1MDNjMykuJztcbiAgICB0aGlzLm1pc3Npb25Gb3JtdWxhLnRleHRDb250ZW50ID0gJ1BBU1MgXFx1MjI2NDJcXHUwM2MzIHwgV0FSTiAyLTNcXHUwM2MzIHwgQ1JJVCA+M1xcdTAzYzMnO1xuXG4gICAgdGhpcy5zcGF3bk5leHRMaXZlUGFydCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5leHRMaXZlUGFydCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXJ0ID0gZ2VuZXJhdGVMaXZlUGFydCh0aGlzLnN0YXRlLm11LCB0aGlzLnN0YXRlLnNpZ21hLCB0aGlzLnN0YXRlLmxpdmVCYXRjaENvdW50KTtcbiAgICB0aGlzLnN0YXRlLmxpdmVQYXJ0ID0gcGFydDtcbiAgICB0aGlzLnVwZGF0ZUxpdmVUZWxlbWV0cnkoKTtcbiAgICBwbGF5U2Z4KCdwaW5nJywgMC40NSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxpdmVUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuc3RhdGUubGl2ZVBhcnQ7XG4gICAgdGhpcy5saXZlU3BlYy50ZXh0Q29udGVudCA9IGBcXHUwM2JjPSR7dGhpcy5zdGF0ZS5tdS50b0ZpeGVkKDEpfSBcXHUwM2MzPSR7dGhpcy5zdGF0ZS5zaWdtYS50b0ZpeGVkKDIpfWA7XG4gICAgdGhpcy5saXZlQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5saXZlQmF0Y2hDb3VudCk7XG4gICAgaWYgKHApIHtcbiAgICAgIHRoaXMubGl2ZVgudGV4dENvbnRlbnQgPSBgJHtwLngudG9GaXhlZCgyKX0gbW1gO1xuICAgICAgdGhpcy5saXZlWi50ZXh0Q29udGVudCA9IGB6ID0gJHtmb3JtYXRTaWduZWQocC56LCAyKX1gO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xhc3NpZnlMaXZlUGFydChjaG9pY2U6IFBhcnRTZXZlcml0eSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLm1vZGUgIT09ICdsaXZlbGluZScgfHwgdGhpcy5zdGF0ZS5zdGF0dXMgPT09ICdTSFVURE9XTicpIHJldHVybjtcbiAgICBjb25zdCBwYXJ0ID0gdGhpcy5zdGF0ZS5saXZlUGFydDtcbiAgICBpZiAoIXBhcnQgfHwgcGFydC5jbGFzc2lmaWVkKSByZXR1cm47XG5cbiAgICBwYXJ0LmNsYXNzaWZpZWQgPSB0cnVlO1xuICAgIHRoaXMuc3RhdGUubGl2ZUhpc3RvcnkucHVzaCh7XG4gICAgICB4OiBwYXJ0LngsXG4gICAgICB6OiBwYXJ0LnosXG4gICAgICBzZXZlcml0eTogcGFydC5zZXZlcml0eSxcbiAgICAgIGFscGhhOiAwLjksXG4gICAgfSk7XG4gICAgaWYgKHRoaXMuc3RhdGUubGl2ZUhpc3RvcnkubGVuZ3RoID4gMjYpIHtcbiAgICAgIHRoaXMuc3RhdGUubGl2ZUhpc3Rvcnkuc2hpZnQoKTtcbiAgICB9XG5cbiAgICBpZiAoY2hvaWNlID09PSBwYXJ0LnNldmVyaXR5KSB7XG4gICAgICBwYXJ0LmNsYXNzaWZpY2F0aW9uUmVzdWx0ID0gJ2NvcnJlY3QnO1xuICAgICAgdGhpcy5zdGF0ZS5saXZlQmF0Y2hDb3VudCArPSAxO1xuICAgICAgY29uc3QgcHRzID0gcGFydC5zZXZlcml0eSA9PT0gJ2NyaXQnID8gMTYwIDogcGFydC5zZXZlcml0eSA9PT0gJ3dhcm4nID8gMTIwIDogOTA7XG4gICAgICBjb25zdCBsYWJlbCA9XG4gICAgICAgIHBhcnQuc2V2ZXJpdHkgPT09ICdwYXNzJ1xuICAgICAgICAgID8gJ0luIHNwZWMgKHx6fCBcXHUyMjY0IDJcXHUwM2MzKSdcbiAgICAgICAgICA6IHBhcnQuc2V2ZXJpdHkgPT09ICd3YXJuJ1xuICAgICAgICAgID8gJ0ZsYWdnZWQgXFx1MDBiMTJcXHUwM2MzIHdhcm5pbmcnXG4gICAgICAgICAgOiAnU3RvcHBlZCBcXHUwMGIxM1xcdTAzYzMgY3JpdGljYWwgZGVmZWN0JztcbiAgICAgIHRoaXMucmVjb3JkU3VjY2VzcyhwdHMsIGAke2xhYmVsfTogeiA9ICR7Zm9ybWF0U2lnbmVkKHBhcnQueiwgMil9LmApO1xuICAgICAgdGhpcy5uZXh0Q2hhbGxlbmdlVGltZXIgPSAwLjY1O1xuICAgIH0gZWxzZSB7XG4gICAgICBwYXJ0LmNsYXNzaWZpY2F0aW9uUmVzdWx0ID0gJ3dyb25nJztcbiAgICAgIGNvbnN0IGV4cGVjdGVkID1cbiAgICAgICAgcGFydC5zZXZlcml0eSA9PT0gJ3Bhc3MnXG4gICAgICAgICAgPyAnUEFTUyAofHp8IFxcdTIyNjQgMiknXG4gICAgICAgICAgOiBwYXJ0LnNldmVyaXR5ID09PSAnd2FybidcbiAgICAgICAgICA/ICdGTEFHIFxcdTAwYjEyXFx1MDNjMyAoMiA8IHx6fCBcXHUyMjY0IDMpJ1xuICAgICAgICAgIDogJ0NSSVRJQ0FMIFxcdTAwYjEzXFx1MDNjMyAofHp8ID4gMyknO1xuICAgICAgdGhpcy5hcHBseVNhZmV0eVN0cmlrZShgTWlzc2VkISB6ID0gJHtmb3JtYXRTaWduZWQocGFydC56LCAyKX0gcmVxdWlyZWQgJHtleHBlY3RlZH0uYCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVMaXZlVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlTYWZldHlTdHJpa2UocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5saXZlcyAtIDEpO1xuICAgIHRoaXMuc3RhdGUuc3RyZWFrID0gMDtcblxuICAgIGlmICh0aGlzLnN0YXRlLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlck1hY2hpbmVTaHV0ZG93bigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRlLnN0YXR1cyA9IHRoaXMuc3RhdGUubGl2ZXMgPT09IDEgPyAnV0FSTklORycgOiAnT05MSU5FJztcbiAgICAgIHRoaXMuc3RhdGUucGxheWVyLnN0YXR1cyA9IHRoaXMuc3RhdGUuc3RhdHVzO1xuICAgICAgdGhpcy50cmlnZ2VyRmxhc2godGhpcy5zdGF0ZS5saXZlcyA9PT0gMSA/ICdhbWJlcicgOiAnY3JpbXNvbicsIDAuODUpO1xuICAgICAgcGxheVNmeCh0aGlzLnN0YXRlLmxpdmVzID09PSAxID8gJ3dhcm5pbmcnIDogJ2Vycm9yJywgMC44KTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdlcnJvcicsIHJlYXNvbik7XG4gICAgICB0aGlzLm5leHRDaGFsbGVuZ2VUaW1lciA9IDEuMjtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck1hY2hpbmVTaHV0ZG93bigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnN0YXR1cyA9ICdTSFVURE9XTic7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuc3RhdHVzID0gJ1NIVVRET1dOJztcbiAgICB0aGlzLnN0YXRlLmxpdmVQYXJ0ID0gbnVsbDtcbiAgICB0aGlzLm5leHRDaGFsbGVuZ2VUaW1lciA9IDA7XG5cbiAgICB0aGlzLnN0YXRlLnNodXRkb3duVGFyZ2V0TXUgPSA1MC4wO1xuICAgIHRoaXMuc3RhdGUuc2h1dGRvd25UYXJnZXRTaWdtYSA9IDEuNTtcbiAgICAvLyBEcmlmdCBjdXJyZW50IG1hY2hpbmUgcGFyYW1ldGVycyBvZmYtc3BlYyBzbyBwbGF5ZXIgbXVzdCByZWNhbGlicmF0ZSB0byByZWJvb3RcbiAgICB0aGlzLnNldE11KDQ1LjUpO1xuICAgIHRoaXMuc2V0U2lnbWEoMi43NSk7XG5cbiAgICB0aGlzLmNvbnRyb2xzTGl2ZWxpbmUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb250cm9sc1NodXRkb3duLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5taXNzaW9uQmFkZ2UudGV4dENvbnRlbnQgPSAnU0hVVERPV04nO1xuICAgIHRoaXMubWlzc2lvblByb21wdC50ZXh0Q29udGVudCA9XG4gICAgICAnU0FGRVRZIExJTUlUIEVYQ0VFREVEISBQcm9kdWN0aW9uIGxpbmUgaGFsdGVkLiBSZWNhbGlicmF0ZSBcXHUwM2JjID0gNTAuMCBtbSBhbmQgXFx1MDNjMyA9IDEuNTAgbW0gdG8gcmVib290Lic7XG4gICAgdGhpcy5taXNzaW9uRm9ybXVsYS50ZXh0Q29udGVudCA9ICdUQVJHRVQ6IFxcdTAzYmM9NTAuMCAgXFx1MDNjMz0xLjUwJztcbiAgICB0aGlzLnNodXRkb3duVGFyZ2V0VGV4dC50ZXh0Q29udGVudCA9ICdBbGlnbiBzbGlkZXJzIHRvIFxcdTAzYmMgPSA1MC4wIG1tLCBcXHUwM2MzID0gMS41MCBtbSwgdGhlbiBwcmVzcyBSRUJPT1QgTElORS4nO1xuXG4gICAgdGhpcy50cmlnZ2VyRmxhc2goJ2NyaW1zb24nLCAxLjApO1xuICAgIHBsYXlTZngoJ3NodXRkb3duJywgMC45KTtcbiAgICB0aGlzLnNob3dGZWVkYmFjaygnZXJyb3InLCAnTWFjaGluZSBTaHV0ZG93biB0cmlnZ2VyZWQhIEFsaWduIHNsaWRlcnMgdG8gdGhlIGRhc2hlZCB0YXJnZXQgY3VydmUgdG8gcmVib290LicpO1xuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRSZWJvb3RMaW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IG11T2sgPSBNYXRoLmFicyh0aGlzLnN0YXRlLm11IC0gdGhpcy5zdGF0ZS5zaHV0ZG93blRhcmdldE11KSA8PSAwLjI1O1xuICAgIGNvbnN0IHNpZ09rID0gTWF0aC5hYnModGhpcy5zdGF0ZS5zaWdtYSAtIHRoaXMuc3RhdGUuc2h1dGRvd25UYXJnZXRTaWdtYSkgPD0gMC4xNTtcbiAgICBpZiAobXVPayAmJiBzaWdPaykge1xuICAgICAgcGxheVNmeCgnc3VjY2VzcycsIDAuOSk7XG4gICAgICB0aGlzLnRyaWdnZXJGbGFzaCgnZW1lcmFsZCcsIDEuMCk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnc3VjY2VzcycsICdSZWNhbGlicmF0aW9uIHZlcmlmaWVkISBQcm9kdWN0aW9uIGxpbmUgYmFjayBPTkxJTkUuJyk7XG4gICAgICB0aGlzLnN0YXJ0TGl2ZUxpbmVSdW4oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcGxheVNmeCgnZXJyb3InLCAwLjc1KTtcbiAgICAgIHRoaXMudHJpZ2dlckZsYXNoKCdhbWJlcicsIDAuNyk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhcbiAgICAgICAgJ2Vycm9yJyxcbiAgICAgICAgYFN0aWxsIG9mZiB0YXJnZXQgXHUyMDE0IHNldCBcXHUwM2JjID0gJHt0aGlzLnN0YXRlLnNodXRkb3duVGFyZ2V0TXUudG9GaXhlZCgxKX0gbW0gYW5kIFxcdTAzYzMgPSAke3RoaXMuc3RhdGUuc2h1dGRvd25UYXJnZXRTaWdtYS50b0ZpeGVkKDIpfSBtbS5gXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkU3VjY2Vzcyhwb2ludHM6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zdHJlYWsgKz0gMTtcbiAgICBjb25zdCBib251cyA9IE1hdGgubWluKDEwMCwgKHRoaXMuc3RhdGUuc3RyZWFrIC0gMSkgKiAyMCk7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSArPSBwb2ludHMgKyBib251cztcbiAgICBpZiAodGhpcy5zdGF0ZS5zY29yZSA+IHRoaXMuc3RhdGUuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLnN0YXRlLmhpZ2hTY29yZSA9IHRoaXMuc3RhdGUuc2NvcmU7XG4gICAgICBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIHRoaXMuc3RhdGUuaGlnaFNjb3JlKS5jYXRjaCgoKSA9PiB1bmRlZmluZWQpO1xuICAgIH1cbiAgICB0aGlzLnRyaWdnZXJGbGFzaCgnZW1lcmFsZCcsIDAuOSk7XG4gICAgcGxheVNmeCgnc3VjY2VzcycsIDAuODUpO1xuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdzdWNjZXNzJywgbWVzc2FnZSk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkRXJyb3IobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgIHRoaXMudHJpZ2dlckZsYXNoKCdjcmltc29uJywgMC43NSk7XG4gICAgcGxheVNmeCgnZXJyb3InLCAwLjgpO1xuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdlcnJvcicsIG1lc3NhZ2UpO1xuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJGbGFzaChjb2xvcjogJ2VtZXJhbGQnIHwgJ2FtYmVyJyB8ICdjcmltc29uJywgaW50ZW5zaXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmZsYXNoLmNvbG9yID0gY29sb3I7XG4gICAgdGhpcy5zdGF0ZS5mbGFzaC5pbnRlbnNpdHkgPSBpbnRlbnNpdHk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayhraW5kOiAnc3VjY2VzcycgfCAnZXJyb3InIHwgJ2luZm8nLCBtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3N1Y2Nlc3MnLCAnZXJyb3InLCAnaW5mbycpO1xuICAgIHRoaXMuZmVlZGJhY2tCYXIuY2xhc3NMaXN0LmFkZChraW5kKTtcbiAgICB0aGlzLmZlZWRiYWNrSWNvbi50ZXh0Q29udGVudCA9IGtpbmQgPT09ICdzdWNjZXNzJyA/ICdcdTI3MTMnIDoga2luZCA9PT0gJ2Vycm9yJyA/ICchJyA6ICdpJztcbiAgICB0aGlzLmZlZWRiYWNrTXNnLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IDMuMjtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSFVEKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5zdHJlYWspO1xuXG4gICAgY29uc3Qgc3RhdHVzTG93ZXIgPSB0aGlzLnN0YXRlLnN0YXR1cy50b0xvd2VyQ2FzZSgpO1xuICAgIHRoaXMubWFjaGluZVN0YXR1c0VsLnRleHRDb250ZW50ID0gdGhpcy5zdGF0ZS5zdGF0dXM7XG4gICAgdGhpcy5tYWNoaW5lU3RhdHVzRWwuY2xhc3NOYW1lID0gYHN0YXR1cy1waWxsICR7c3RhdHVzTG93ZXJ9YDtcbiAgICB0aGlzLnN0YXR1c0RvdC5jbGFzc05hbWUgPSBgYnJhbmQtZG90ICR7c3RhdHVzTG93ZXJ9YDtcblxuICAgIGNvbnN0IHBpcHMgPSB0aGlzLmh1ZEludGVncml0eS5xdWVyeVNlbGVjdG9yQWxsKCcucGlwJyk7XG4gICAgcGlwcy5mb3JFYWNoKChwaXAsIGlkeCkgPT4ge1xuICAgICAgcGlwLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlkeCA8IHRoaXMuc3RhdGUubGl2ZXMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgZ3AgPSBwYWRzLmZpbmQoKHApID0+IHAgJiYgcC5jb25uZWN0ZWQpO1xuICAgIGlmICghZ3ApIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IEJvb2xlYW4oZ3AuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZChpZHgpICYmICF0aGlzLmxhc3RHYW1lcGFkQnRuc1tpZHhdO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICBlbnN1cmVBdWRpb1JlYWR5KCk7XG4gICAgICB0aGlzLnN0YXJ0TW9kZSh0aGlzLnNlbGVjdGVkVGl0bGVNb2RlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGF4aXNYID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXhpc1kgPSBncC5heGVzWzFdID8/IDA7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5tb2RlID09PSAnY2FsaWJyYXRpb24nIHx8IHRoaXMuc3RhdGUuc3RhdHVzID09PSAnU0hVVERPV04nKSB7XG4gICAgICAgIGlmIChNYXRoLmFicyhheGlzWCkgPiAwLjI1KSB0aGlzLnNldE11KHRoaXMuc3RhdGUubXUgKyBheGlzWCAqIDggKiBkdCk7XG4gICAgICAgIGlmIChNYXRoLmFicyhheGlzWSkgPiAwLjI1KSB0aGlzLnNldFNpZ21hKHRoaXMuc3RhdGUuc2lnbWEgLSBheGlzWSAqIDIuNSAqIGR0KTtcbiAgICAgICAgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgICAgaWYgKHRoaXMuc3RhdGUuc3RhdHVzID09PSAnU0hVVERPV04nKSB0aGlzLmF0dGVtcHRSZWJvb3RMaW5lKCk7XG4gICAgICAgICAgZWxzZSB0aGlzLnN1Ym1pdENhbGlicmF0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5tb2RlID09PSAnbGl2ZWxpbmUnKSB7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSkgdGhpcy5jbGFzc2lmeUxpdmVQYXJ0KCdwYXNzJyk7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgyKSkgdGhpcy5jbGFzc2lmeUxpdmVQYXJ0KCd3YXJuJyk7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy5jbGFzc2lmeUxpdmVQYXJ0KCdjcml0Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0R2FtZXBhZEJ0bnMgPSBncC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5zdGF0ZS50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIC8vIEdlbnRsZSBsaXZpbmcgZGVtbyBhbmltYXRpb24gb24gdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0YXRlLm11ID0gNTAgKyBNYXRoLnNpbih0aGlzLnN0YXRlLnRpbWUgKiAwLjU1KSAqIDMuMjtcbiAgICAgIHRoaXMuc3RhdGUuc2lnbWEgPSAyLjAgKyBNYXRoLmNvcyh0aGlzLnN0YXRlLnRpbWUgKiAwLjQyKSAqIDAuNTU7XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZUJhbmQgPSAoTWF0aC5mbG9vcih0aGlzLnN0YXRlLnRpbWUgLyAzLjIpICUgMyArIDEpIGFzIFNpZ21hQmFuZDtcbiAgICB9XG5cbiAgICAvLyBEZWNheSBmbGFzaCBlZmZlY3RcbiAgICBpZiAodGhpcy5zdGF0ZS5mbGFzaC5pbnRlbnNpdHkgPiAwKSB7XG4gICAgICB0aGlzLnN0YXRlLmZsYXNoLmludGVuc2l0eSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuZmxhc2guaW50ZW5zaXR5IC0gY2xhbXBlZER0ICogMi4yKTtcbiAgICB9XG5cbiAgICAvLyBGZWVkYmFjayB0b2FzdCBhdXRvLWhpZGVcbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmZlZWRiYWNrQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEF1dG8tYWR2YW5jZSB0aW1lciBiZXR3ZWVuIGNoYWxsZW5nZXMgLyBsaXZlIHBhcnRzXG4gICAgaWYgKHRoaXMubmV4dENoYWxsZW5nZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5uZXh0Q2hhbGxlbmdlVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMubmV4dENoYWxsZW5nZVRpbWVyIDw9IDAgJiYgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN0YXRlLnN0YXR1cyAhPT0gJ1NIVVRET1dOJykge1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5tb2RlID09PSAnY2FsaWJyYXRpb24nKSB7XG4gICAgICAgICAgdGhpcy5sb2FkTmV4dENhbGlicmF0aW9uKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5tb2RlID09PSAnenNjb3JlJykge1xuICAgICAgICAgIHRoaXMubG9hZE5leHRaU2NvcmUoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLm1vZGUgPT09ICdsaXZlbGluZScpIHtcbiAgICAgICAgICB0aGlzLnNwYXduTmV4dExpdmVQYXJ0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMaXZlIFByb2R1Y3Rpb24gTGluZSBwYXJ0IGNvdW50ZG93blxuICAgIGlmIChcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgIHRoaXMuc3RhdGUubW9kZSA9PT0gJ2xpdmVsaW5lJyAmJlxuICAgICAgdGhpcy5zdGF0ZS5zdGF0dXMgIT09ICdTSFVURE9XTicgJiZcbiAgICAgIHRoaXMuc3RhdGUubGl2ZVBhcnQgJiZcbiAgICAgICF0aGlzLnN0YXRlLmxpdmVQYXJ0LmNsYXNzaWZpZWRcbiAgICApIHtcbiAgICAgIHRoaXMuc3RhdGUubGl2ZVBhcnQuYWdlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmxpdmVQYXJ0LmFnZSA+PSB0aGlzLnN0YXRlLmxpdmVQYXJ0LnRpbWVMaW1pdCkge1xuICAgICAgICB0aGlzLnN0YXRlLmxpdmVQYXJ0LmNsYXNzaWZpZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnN0YXRlLmxpdmVQYXJ0LmNsYXNzaWZpY2F0aW9uUmVzdWx0ID0gJ21pc3NlZCc7XG4gICAgICAgIHRoaXMuYXBwbHlTYWZldHlTdHJpa2UoXG4gICAgICAgICAgYFRpbWVvdXQhIEJlYXJpbmcgKHogPSAke2Zvcm1hdFNpZ25lZCh0aGlzLnN0YXRlLmxpdmVQYXJ0LnosIDIpfSkgc2xpcHBlZCBwYXN0IGluc3BlY3Rpb24uYFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucG9sbEdhbWVwYWQoY2xhbXBlZER0KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3dNczogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSAobm93TXMgLSB0aGlzLmxhc3RGcmFtZU1zKSAvIDEwMDA7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IG5vd01zO1xuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZXhwb3NlSGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnN0YXRlKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRNb2RlOiAobW9kZTogR2FtZU1vZGUpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydE1vZGUobW9kZSk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxubmV3IFNpZ21hQmFuZExhYigpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEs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QixXQUFXLEtBQUssTUFBTSxTQUFTLFlBQVk7QUFDekMsaUJBQUssa0JBQWtCO0FBQUEsVUFDekI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFVBQ0UsS0FBSyxNQUFNLFdBQVcsYUFDdEIsS0FBSyxNQUFNLFNBQVMsY0FDcEIsS0FBSyxNQUFNLFdBQVcsY0FDdEIsS0FBSyxNQUFNLFlBQ1gsQ0FBQyxLQUFLLE1BQU0sU0FBUyxZQUNyQjtBQUNBLGFBQUssTUFBTSxTQUFTLE9BQU87QUFDM0IsWUFBSSxLQUFLLE1BQU0sU0FBUyxPQUFPLEtBQUssTUFBTSxTQUFTLFdBQVc7QUFDNUQsZUFBSyxNQUFNLFNBQVMsYUFBYTtBQUNqQyxlQUFLLE1BQU0sU0FBUyx1QkFBdUI7QUFDM0MsZUFBSztBQUFBLFlBQ0gseUJBQXlCLGFBQWEsS0FBSyxNQUFNLFNBQVMsR0FBRyxDQUFDLENBQUM7QUFBQSxVQUNqRTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsV0FBSyxZQUFZLFNBQVM7QUFBQSxJQUM1QjtBQUFBLElBRVEsT0FBTyxDQUFDLFVBQXdCO0FBQ3RDLFlBQU0sTUFBTSxRQUFRLEtBQUssZUFBZTtBQUN4QyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxLQUFLLEVBQUU7QUFDWixXQUFLLFNBQVMsT0FBTyxLQUFLLEtBQUs7QUFDL0IsV0FBSyxRQUFRLHNCQUFzQixLQUFLLElBQUk7QUFBQSxJQUM5QztBQUFBLElBRVEsZUFBcUI7QUFDM0IsYUFBTyxPQUFPO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLEtBQUssRUFBRTtBQUFBLFVBQ2Q7QUFDQSxlQUFLLFNBQVMsT0FBTyxLQUFLLEtBQUs7QUFBQSxRQUNqQztBQUFBLFFBQ0EsT0FBTyxNQUFNO0FBQ1gsZUFBSyxNQUFNLFNBQVM7QUFBQSxRQUN0QjtBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxNQUFNLFNBQVM7QUFBQSxRQUN0QjtBQUFBLFFBQ0EsV0FBVyxDQUFDLFNBQW1CO0FBQzdCLGVBQUssVUFBVSxJQUFJO0FBQUEsUUFDckI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLGFBQWE7IiwKICAibmFtZXMiOiBbImxvdyIsICJoaWdoIiwgImNob2ljZXMiXQp9Cg==
