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

  // src/vaults.ts
  var approxZero = (v) => Math.abs(v) < 1e-9;
  var VAULTS = [
    // VAULT 1: Classic SAT Plug-In — Quadratics & 0/1 trap
    {
      id: "v1_quad_expand",
      code: "V-01",
      title: "Binomial Relay",
      mode: "plugin",
      difficulty: 1,
      targetLabel: "(x + 2)\xB2 \u2212 (x \u2212 2)\xB2",
      strategyTag: "PLUG-IN \xB7 Dodge x = 0 trap",
      variables: [
        { name: "x", quickValues: [0, 1, 2, 3, 5, 10], defaultValue: 3 }
      ],
      evalTarget: ({ x }) => (x + 2) ** 2 - (x - 2) ** 2,
      trapValues: [0, 1],
      targetConflictTerm: "(x + 2)\xB2 \u2212 (x \u2212 2)\xB2",
      precisionHint: "At x = 0 three forms tie at 0, and at x = 1 all four tie at 8! Compare linear 8x vs. x\xB2 using x = 3 or x = 5.",
      recommendedTest: { x: 3 },
      correctId: "C",
      timeBonus: 18,
      candidates: [
        {
          id: "A",
          label: "8x\xB2",
          conflictTerm: "x\xB2",
          evalFn: ({ x }) => 8 * x * x
        },
        {
          id: "B",
          label: "4x + 4",
          conflictTerm: "+ 4",
          evalFn: ({ x }) => 4 * x + 4
        },
        {
          id: "C",
          label: "8x",
          conflictTerm: "8x",
          evalFn: ({ x }) => 8 * x
        },
        {
          id: "D",
          label: "2x\xB2 + 6x",
          conflictTerm: "2x\xB2",
          evalFn: ({ x }) => 2 * x * x + 6 * x
        }
      ]
    },
    // VAULT 2: Classic SAT Backsolve — Test middle choice B or C first!
    {
      id: "v2_backsolve_linear",
      code: "V-02",
      title: "Middle-Gate Equation",
      mode: "backsolve",
      difficulty: 1,
      targetLabel: "(3x \u2212 2) / 4 + 7 = 2x \u2212 1",
      strategyTag: "BACKSOLVE \xB7 Test middle choice B or C first",
      variables: [],
      evalLhs: (x) => (3 * x - 2) / 4 + 7,
      evalRhs: (x) => 2 * x - 1,
      trapValues: [],
      targetConflictTerm: "(3x \u2212 2) / 4 + 7",
      precisionHint: "Testing B (4) gives LHS 9.5 vs RHS 7 (need larger x), which immediately eliminates A & B\u2014then C (6) hits 11 = 11!",
      recommendedTest: { x: 6 },
      correctId: "C",
      timeBonus: 20,
      candidates: [
        { id: "A", label: "x = 2", conflictTerm: "2", numericValue: 2 },
        { id: "B", label: "x = 4", conflictTerm: "4", numericValue: 4 },
        { id: "C", label: "x = 6", conflictTerm: "6", numericValue: 6 },
        { id: "D", label: "x = 10", conflictTerm: "10", numericValue: 10 }
      ]
    },
    // VAULT 3: Rational expression with denominator trap at x = 1 and false tie at x = 0, 2
    {
      id: "v3_rational_split",
      code: "V-03",
      title: "Rational Fuse",
      mode: "plugin",
      difficulty: 1,
      targetLabel: "(x\xB2 + 2x \u2212 3) / (x \u2212 1)",
      strategyTag: "PLUG-IN \xB7 Avoid x = 1 (\xF70) & x = 0",
      variables: [
        { name: "x", quickValues: [0, 1, 2, 3, 5, 10], defaultValue: 5 }
      ],
      evalTarget: ({ x }) => approxZero(x - 1) ? null : (x * x + 2 * x - 3) / (x - 1),
      trapValues: [0, 1],
      targetConflictTerm: "(x \u2212 1)",
      precisionHint: "x = 1 triggers \xF70 undefined, and x = 0 ties x + 3 with 3 \u2212 x\xB2! Test x = 5 to separate linear vs. quadratic.",
      recommendedTest: { x: 5 },
      correctId: "B",
      timeBonus: 22,
      candidates: [
        {
          id: "A",
          label: "x \u2212 3",
          conflictTerm: "\u2212 3",
          evalFn: ({ x }) => x - 3
        },
        {
          id: "B",
          label: "x + 3",
          conflictTerm: "+ 3",
          evalFn: ({ x }) => x + 3
        },
        {
          id: "C",
          label: "3 \u2212 x\xB2",
          conflictTerm: "\u2212 x\xB2",
          evalFn: ({ x }) => 3 - x * x
        },
        {
          id: "D",
          label: "x\xB2 + 3",
          conflictTerm: "x\xB2",
          evalFn: ({ x }) => x * x + 3
        }
      ]
    },
    // VAULT 4: Multi-variable Plug-In (x and y!)
    {
      id: "v4_multivar_frac",
      code: "V-04",
      title: "Dual-Axis Conduit",
      mode: "plugin",
      difficulty: 2,
      targetLabel: "(2x / y) + (y / x)",
      strategyTag: "PLUG-IN \xB7 Use distinct primes (x = 2, y = 3)",
      variables: [
        { name: "x", quickValues: [0, 1, 2, 3, 5], defaultValue: 2 },
        { name: "y", quickValues: [0, 1, 2, 3, 5], defaultValue: 3 }
      ],
      evalTarget: ({ x, y }) => approxZero(x) || approxZero(y) ? null : 2 * x / y + y / x,
      trapValues: [0, 1],
      targetConflictTerm: "2x\xB2 + y\xB2",
      precisionHint: "Setting x = y or x = 1 creates false ties between 2x\xB2 + y\xB2 and x\xB2 + 2y\xB2! Use distinct numbers like x = 2, y = 5.",
      recommendedTest: { x: 2, y: 5 },
      correctId: "D",
      timeBonus: 25,
      candidates: [
        {
          id: "A",
          label: "(2x + y) / (x + y)",
          conflictTerm: "x + y",
          evalFn: ({ x, y }) => approxZero(x + y) ? null : (2 * x + y) / (x + y)
        },
        {
          id: "B",
          label: "(x\xB2 + 2y\xB2) / (xy)",
          conflictTerm: "2y\xB2",
          evalFn: ({ x, y }) => approxZero(x * y) ? null : (x * x + 2 * y * y) / (x * y)
        },
        {
          id: "C",
          label: "(2x + y) / (xy)",
          conflictTerm: "2x + y",
          evalFn: ({ x, y }) => approxZero(x * y) ? null : (2 * x + y) / (x * y)
        },
        {
          id: "D",
          label: "(2x\xB2 + y\xB2) / (xy)",
          conflictTerm: "2x\xB2 + y\xB2",
          evalFn: ({ x, y }) => approxZero(x * y) ? null : (2 * x * x + y * y) / (x * y)
        }
      ]
    },
    // VAULT 5: Backsolve — Radical / Nonlinear equation
    {
      id: "v5_backsolve_radical",
      code: "V-05",
      title: "Radical Lockbox",
      mode: "backsolve",
      difficulty: 2,
      targetLabel: "\u221A(2x + 7) + 4 = x",
      strategyTag: "BACKSOLVE \xB7 Watch for extraneous roots!",
      variables: [],
      evalLhs: (x) => 2 * x + 7 < 0 ? null : Math.sqrt(2 * x + 7) + 4,
      evalRhs: (x) => x,
      trapValues: [1],
      targetConflictTerm: "\u221A(2x + 7) + 4",
      precisionHint: "Squaring algebra yields x = 1 as an extraneous root (LHS 7 \u2260 RHS 1), while Backsolve catches x = 9 (9 = 9) instantly!",
      recommendedTest: { x: 9 },
      correctId: "C",
      timeBonus: 24,
      candidates: [
        { id: "A", label: "x = 1", conflictTerm: "1 (extraneous)", numericValue: 1 },
        { id: "B", label: "x = 5", conflictTerm: "5", numericValue: 5 },
        { id: "C", label: "x = 9", conflictTerm: "9", numericValue: 9 },
        { id: "D", label: "x = 14", conflictTerm: "14", numericValue: 14 }
      ]
    },
    // VAULT 6: Plug-In — Polynomial Division (Classic SAT Form)
    {
      id: "v6_poly_division",
      code: "V-06",
      title: "Quotient Cipher",
      mode: "plugin",
      difficulty: 2,
      targetLabel: "(2x\xB2 + 5x + 1) / (x + 2)",
      strategyTag: "PLUG-IN \xB7 Dodge x = \u22122 (\xF70) & x = 0",
      variables: [
        { name: "x", quickValues: [-2, 0, 1, 2, 3, 10], defaultValue: 3 }
      ],
      evalTarget: ({ x }) => approxZero(x + 2) ? null : (2 * x * x + 5 * x + 1) / (x + 2),
      trapValues: [-2, 0],
      targetConflictTerm: "\u2212 1 / (x + 2)",
      precisionHint: "At x = 0, choices A, C, and D all output 0.5! Test x = 3 to expose the exact \u22121/(x + 2) remainder.",
      recommendedTest: { x: 3 },
      correctId: "A",
      timeBonus: 26,
      candidates: [
        {
          id: "A",
          label: "2x + 1 \u2212 1/(x + 2)",
          conflictTerm: "\u2212 1/(x + 2)",
          evalFn: ({ x }) => approxZero(x + 2) ? null : 2 * x + 1 - 1 / (x + 2)
        },
        {
          id: "B",
          label: "2x + 1 + 1/(x + 2)",
          conflictTerm: "+ 1/(x + 2)",
          evalFn: ({ x }) => approxZero(x + 2) ? null : 2 * x + 1 + 1 / (x + 2)
        },
        {
          id: "C",
          label: "2x + 3 \u2212 5/(x + 2)",
          conflictTerm: "2x + 3",
          evalFn: ({ x }) => approxZero(x + 2) ? null : 2 * x + 3 - 5 / (x + 2)
        },
        {
          id: "D",
          label: "2x \u2212 1 + 3/(x + 2)",
          conflictTerm: "2x \u2212 1",
          evalFn: ({ x }) => approxZero(x + 2) ? null : 2 * x - 1 + 3 / (x + 2)
        }
      ]
    },
    // VAULT 7: Multi-variable Exponent Rules (0 & 1 are massive traps!)
    {
      id: "v7_exponent_trap",
      code: "V-07",
      title: "Exponent Core",
      mode: "plugin",
      difficulty: 3,
      targetLabel: "(x\xB3 \xB7 y\xB2)\xB2 / (x\xB2 \xB7 y)",
      strategyTag: "PLUG-IN \xB7 x = 1 or y = 1 ties ALL choices!",
      variables: [
        { name: "x", quickValues: [0, 1, 2, 3, 4], defaultValue: 2 },
        { name: "y", quickValues: [0, 1, 2, 3, 5], defaultValue: 3 }
      ],
      evalTarget: ({ x, y }) => approxZero(x) || approxZero(y) ? null : (x ** 3 * y ** 2) ** 2 / (x ** 2 * y),
      trapValues: [0, 1],
      targetConflictTerm: "(x\xB3)\xB2 \xF7 x\xB2 = x\u2074",
      precisionHint: "x = 1 or y = 1 makes every power collapse to 1! Inject x = 2, y = 3 so x\u2074y\xB3 separates cleanly from x\xB3y\xB3.",
      recommendedTest: { x: 2, y: 3 },
      correctId: "B",
      timeBonus: 28,
      candidates: [
        {
          id: "A",
          label: "x\xB3 \xB7 y\xB3",
          conflictTerm: "x\xB3",
          evalFn: ({ x, y }) => x ** 3 * y ** 3
        },
        {
          id: "B",
          label: "x\u2074 \xB7 y\xB3",
          conflictTerm: "x\u2074 \xB7 y\xB3",
          evalFn: ({ x, y }) => x ** 4 * y ** 3
        },
        {
          id: "C",
          label: "x\u2074 \xB7 y\u2074",
          conflictTerm: "y\u2074",
          evalFn: ({ x, y }) => x ** 4 * y ** 4
        },
        {
          id: "D",
          label: "x\u2076 \xB7 y\xB3",
          conflictTerm: "x\u2076",
          evalFn: ({ x, y }) => x ** 6 * y ** 3
        }
      ]
    },
    // VAULT 8: Final Master Backsolve — Rational Equation
    {
      id: "v8_backsolve_master",
      code: "V-08",
      title: "Apex Vault",
      mode: "backsolve",
      difficulty: 3,
      targetLabel: "16 / (x \u2212 2) + 16 / (x + 2) = 6",
      strategyTag: "BACKSOLVE \xB7 Test C (x = 8) or B (x = 6) first",
      variables: [],
      evalLhs: (x) => approxZero(x - 2) || approxZero(x + 2) ? null : 16 / (x - 2) + 16 / (x + 2),
      evalRhs: () => 6,
      trapValues: [2, -2],
      targetConflictTerm: "16/(x \u2212 2) + 16/(x + 2)",
      precisionHint: "As x increases, LHS decreases! At x = 8, LHS = 4.27 (too low \u2192 x must be smaller). Test B (6): 4 + 2 = 6!",
      recommendedTest: { x: 6 },
      correctId: "B",
      timeBonus: 30,
      candidates: [
        { id: "A", label: "x = 4", conflictTerm: "4", numericValue: 4 },
        { id: "B", label: "x = 6", conflictTerm: "6", numericValue: 6 },
        { id: "C", label: "x = 8", conflictTerm: "8", numericValue: 8 },
        { id: "D", label: "x = 10", conflictTerm: "10", numericValue: 10 }
      ]
    }
  ];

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
  var VaultAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "backsolve_vault_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_vault.mp3",
        click: "assets/audio/sfx_click.wav",
        inject: "assets/audio/sfx_inject.wav",
        match: "assets/audio/sfx_match.wav",
        trap: "assets/audio/sfx_trap.wav",
        mismatch: "assets/audio/sfx_mismatch.wav",
        boost: "assets/audio/sfx_boost.wav",
        unlock: "assets/audio/sfx_unlock.wav",
        surge: "assets/audio/sfx_surge.wav",
        perk: "assets/audio/sfx_perk.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      const next = this.manager.toggleMute();
      if (!next && this.bgmStarted) {
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 250 });
      }
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var vaultAudio = new VaultAudio();

  // src/engine.ts
  var DEFAULT_SAVE = {
    highScore: 0,
    bestVaults: 0,
    totalVaultsCracked: 0,
    muted: false
  };
  var EPS = 1e-6;
  function formatNum(n) {
    if (n === null || !Number.isFinite(n)) return "UNDEF";
    if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
    return Number(n.toFixed(3)).toString();
  }
  var VaultEngine = class {
    state;
    saveData = { ...DEFAULT_SAVE };
    // Per-vault transient state
    inputX = 3;
    inputY = 2;
    lastTargetValue = null;
    lastBacksolveRhs = null;
    lastInputLabel = "";
    candidateResults;
    eliminatedSet = /* @__PURE__ */ new Set();
    testLog = [];
    feedbackBanner = null;
    lastUnlockSummary = null;
    // Animation / VFX telemetry
    pulseFlash = 0;
    unlockBurst = 0;
    mismatchShake = 0;
    paused = false;
    listeners = /* @__PURE__ */ new Set();
    unsubscribeAutoSave = null;
    constructor() {
      this.state = this.createInitialState();
      this.candidateResults = this.createEmptyResults();
    }
    createInitialState() {
      return {
        screen: "title",
        score: 0,
        lives: 3,
        vaultIndex: 0,
        totalVaults: VAULTS.length,
        timeRemaining: 165,
        maxTime: 165,
        charges: 5,
        maxCharges: 5,
        reserveCharges: 0,
        surgeVoltage: 0,
        capacitorEnergy: 0,
        precisionBoostActive: false,
        hasTie: false,
        trapsTriggered: 0,
        trapsDodged: 0,
        smartTestsCount: 0,
        streak: 0,
        perks: {
          stabilizer: 0,
          capacitor: 0,
          battery: 0
        },
        player: { x: 0, y: 0 }
      };
    }
    createEmptyResults() {
      return {
        A: { id: "A", value: null, delta: null, status: "untested" },
        B: { id: "B", value: null, delta: null, status: "untested" },
        C: { id: "C", value: null, delta: null, status: "untested" },
        D: { id: "D", value: null, delta: null, status: "untested" }
      };
    }
    async hydrate() {
      const raw = await loadState("backsolve_vault_records", DEFAULT_SAVE);
      this.saveData = {
        highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
        bestVaults: Number.isFinite(raw?.bestVaults) ? Number(raw.bestVaults) : 0,
        totalVaultsCracked: Number.isFinite(raw?.totalVaultsCracked) ? Number(raw.totalVaultsCracked) : 0,
        muted: Boolean(raw?.muted)
      };
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          backsolve_vault_records: {
            ...this.saveData,
            highScore: Math.max(this.saveData.highScore, this.state.score),
            bestVaults: Math.max(this.saveData.bestVaults, this.state.vaultIndex)
          }
        }),
        { intervalMs: 12e3 }
      );
      this.emit();
    }
    dispose() {
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    emit() {
      for (const fn of this.listeners) fn();
    }
    get currentVault() {
      return VAULTS[Math.min(this.state.vaultIndex, VAULTS.length - 1)];
    }
    startHeist() {
      vaultAudio.unlockAndStartBgm();
      vaultAudio.play("unlock", { volume: 0.35, rate: 1.15 });
      this.state = this.createInitialState();
      this.state.screen = "playing";
      this.setupVault(0);
      this.emit();
    }
    setupVault(index) {
      this.state.vaultIndex = index;
      const vault = this.currentVault;
      this.eliminatedSet.clear();
      this.candidateResults = this.createEmptyResults();
      this.testLog = [];
      this.lastTargetValue = null;
      this.lastBacksolveRhs = null;
      this.lastInputLabel = "";
      this.state.precisionBoostActive = false;
      this.state.hasTie = false;
      this.state.surgeVoltage = 0;
      this.state.charges = this.state.maxCharges;
      if (vault.variables.length > 0) {
        this.inputX = vault.variables[0].defaultValue;
        this.inputY = vault.variables[1]?.defaultValue ?? 3;
      }
      this.feedbackBanner = {
        text: vault.mode === "plugin" ? "Pick smart test values (avoid 0, 1, or \xF70 traps) and inject signal." : "Backsolve strategy: test middle choice B or C first to split the field.",
        tone: "neutral"
      };
    }
    setInputVar(name, value) {
      if (!Number.isFinite(value)) return;
      const clamped = Math.max(-50, Math.min(50, Math.round(value * 10) / 10));
      if (name === "x") this.inputX = clamped;
      else this.inputY = clamped;
      this.state.player = { x: this.inputX, y: this.inputY };
      vaultAudio.play("click", { rate: 1.05 });
      this.emit();
    }
    /** Consume 1 working charge (or draw from Backup Battery reserve) */
    consumeCharge() {
      if (this.state.charges > 0) {
        this.state.charges -= 1;
        return true;
      }
      if (this.state.reserveCharges > 0) {
        this.state.reserveCharges -= 1;
        return true;
      }
      this.feedbackBanner = {
        text: "NO TEST CHARGES LEFT! Commit your best candidate to unlock the vault.",
        tone: "error"
      };
      vaultAudio.play("mismatch", { rate: 0.9 });
      this.emit();
      return false;
    }
    /** Plug-In Mode: inject (x, y) into target and all 4 candidate forms */
    injectTest(x = this.inputX, y = this.inputY) {
      if (this.state.screen !== "playing") return;
      const vault = this.currentVault;
      if (vault.mode !== "plugin" || !vault.evalTarget) return;
      this.inputX = x;
      this.inputY = y;
      this.state.player = { x, y };
      if (!this.consumeCharge()) return;
      const vars = { x, y };
      const hasY = vault.variables.length > 1;
      this.lastInputLabel = hasY ? `x = ${formatNum(x)}, y = ${formatNum(y)}` : `x = ${formatNum(x)}`;
      const targetVal = vault.evalTarget(vars);
      this.lastTargetValue = targetVal;
      this.pulseFlash = 1;
      const isZeroOrOne = x === 0 || x === 1 || hasY && (y === 0 || y === 1);
      const isExplicitTrap = vault.trapValues.includes(x) || hasY && vault.trapValues.includes(y);
      const isEqualMultiVar = hasY && x === y;
      if (targetVal === null) {
        this.state.trapsTriggered += 1;
        this.state.streak = 0;
        for (const c of vault.candidates) {
          const val = c.evalFn ? c.evalFn(vars) : null;
          this.candidateResults[c.id] = {
            id: c.id,
            value: val,
            delta: null,
            status: "undefined"
          };
        }
        this.testLog.unshift({
          inputLabel: this.lastInputLabel,
          targetOutput: null,
          matches: [],
          wasTrap: true,
          wasUndefined: true
        });
        this.feedbackBanner = {
          text: `TRAP VALUE (${this.lastInputLabel}): Denominator hit 0 (UNDEFINED)! Try a clean number like x = ${vault.recommendedTest.x}.`,
          tone: "error"
        };
        vaultAudio.play("trap");
        this.emit();
        return;
      }
      const matchingIds = [];
      const evalMap = { A: null, B: null, C: null, D: null };
      for (const c of vault.candidates) {
        const val = c.evalFn ? c.evalFn(vars) : null;
        evalMap[c.id] = val;
        if (val !== null && Math.abs(val - targetVal) <= EPS) {
          matchingIds.push(c.id);
        } else {
          this.eliminatedSet.add(c.id);
        }
      }
      const activeMatches = matchingIds.filter((id) => !this.eliminatedSet.has(id));
      const isTie = activeMatches.length > 1;
      const isFalseTieTrap = isTie && (isZeroOrOne || isExplicitTrap || isEqualMultiVar);
      this.state.hasTie = isTie;
      for (const c of vault.candidates) {
        const val = evalMap[c.id];
        const delta = val === null ? null : val - targetVal;
        let status;
        if (val === null) {
          status = "undefined";
        } else if (this.eliminatedSet.has(c.id)) {
          status = "eliminated";
        } else if (isTie && matchingIds.includes(c.id)) {
          status = "false_tie";
        } else if (matchingIds.includes(c.id)) {
          status = "match";
        } else {
          status = "eliminated";
        }
        this.candidateResults[c.id] = {
          id: c.id,
          value: val,
          delta,
          status
        };
      }
      this.testLog.unshift({
        inputLabel: this.lastInputLabel,
        targetOutput: targetVal,
        matches: activeMatches,
        wasTrap: isFalseTieTrap || isTie,
        wasUndefined: false
      });
      if (this.testLog.length > 4) this.testLog.pop();
      if (isTie) {
        this.state.trapsTriggered += isFalseTieTrap ? 1 : 0;
        this.state.streak = 0;
        this.feedbackBanner = {
          text: isFalseTieTrap ? `FALSE TIE TRAP (${this.lastInputLabel})! ${activeMatches.join(" & ")} both output ${formatNum(targetVal)}. Use PRECISION BOOST or pick a distinct smart number!` : `TIE DETECTED (${activeMatches.join(" & ")} = ${formatNum(targetVal)}). Activate PRECISION BOOST to spotlight the conflicting term!`,
          tone: "warn"
        };
        vaultAudio.play("trap");
      } else if (activeMatches.length === 1) {
        this.state.smartTestsCount += 1;
        if (!isZeroOrOne && !isExplicitTrap) {
          this.state.trapsDodged += 1;
        }
        this.feedbackBanner = {
          text: `UNIQUE SIGNAL LOCK! Only ${activeMatches[0]} matches target (${formatNum(targetVal)}). Click UNLOCK ${activeMatches[0]}!`,
          tone: "good"
        };
        vaultAudio.play("match");
      } else {
        vaultAudio.play("inject");
      }
      this.emit();
    }
    /** Backsolve Mode: test a specific answer choice A/B/C/D into LHS = RHS */
    testBacksolveChoice(id) {
      if (this.state.screen !== "playing") return;
      const vault = this.currentVault;
      if (vault.mode !== "backsolve" || !vault.evalLhs || !vault.evalRhs) return;
      const cand = vault.candidates.find((c) => c.id === id);
      if (!cand || cand.numericValue === void 0) return;
      if (!this.consumeCharge()) return;
      const x = cand.numericValue;
      this.inputX = x;
      this.state.player = { x, y: 0 };
      this.lastInputLabel = `Choice ${id} (x = ${x})`;
      this.pulseFlash = 1;
      const lhs = vault.evalLhs(x);
      const rhs = vault.evalRhs(x);
      this.lastTargetValue = lhs;
      this.lastBacksolveRhs = rhs;
      if (lhs === null || rhs === null) {
        this.eliminatedSet.add(id);
        this.candidateResults[id] = {
          id,
          value: lhs,
          rhsValue: rhs,
          delta: null,
          status: "undefined"
        };
        this.feedbackBanner = {
          text: `Choice ${id} (x = ${x}) is UNDEFINED (\xF70 or negative radical)! Eliminated.`,
          tone: "error"
        };
        vaultAudio.play("trap");
        this.emit();
        return;
      }
      const diff = lhs - rhs;
      const isExact = Math.abs(diff) <= EPS;
      const isMiddleFirst = this.testLog.length === 0 && (id === "B" || id === "C");
      if (isExact) {
        this.state.smartTestsCount += 1;
        if (isMiddleFirst) this.state.score += 75;
        this.candidateResults[id] = {
          id,
          value: lhs,
          rhsValue: rhs,
          delta: 0,
          status: "match",
          directionHint: "exact"
        };
        for (const other of vault.candidates) {
          if (other.id !== id) {
            this.eliminatedSet.add(other.id);
            if (this.candidateResults[other.id].status === "untested") {
              this.candidateResults[other.id].status = "eliminated";
            }
          }
        }
        this.feedbackBanner = {
          text: `EXACT BALANCE! Choice ${id} (x = ${x}) gives ${formatNum(lhs)} = ${formatNum(rhs)}.${isMiddleFirst ? " +75 MIDDLE-CHOICE BONUS!" : ""} Click UNLOCK ${id}!`,
          tone: "good"
        };
        vaultAudio.play("match");
      } else {
        this.eliminatedSet.add(id);
        const directionHint = diff < 0 ? "too_low" : "too_high";
        this.candidateResults[id] = {
          id,
          value: lhs,
          rhsValue: rhs,
          delta: diff,
          status: "eliminated",
          directionHint
        };
        const isExtraneousTrap = vault.trapValues.includes(x);
        if (isExtraneousTrap) {
          this.state.trapsDodged += 1;
        }
        this.feedbackBanner = {
          text: `Choice ${id} (x = ${x}): LHS ${formatNum(lhs)} \u2260 RHS ${formatNum(rhs)} (${diff < 0 ? "LHS < RHS" : "LHS > RHS"}).${isExtraneousTrap ? " Caught extraneous algebra trap!" : isMiddleFirst ? " Smart middle test\u2014narrow down!" : ""}`,
          tone: isExtraneousTrap ? "warn" : "neutral"
        };
        vaultAudio.play("inject");
      }
      this.testLog.unshift({
        inputLabel: `${id}: x=${x}`,
        targetOutput: lhs,
        matches: isExact ? [id] : [],
        wasTrap: false,
        wasUndefined: false
      });
      if (this.testLog.length > 4) this.testLog.pop();
      this.emit();
    }
    /** Precision Boost: highlights the conflicting variable term and recommends a smart number */
    activatePrecisionBoost() {
      if (this.state.screen !== "playing") return;
      if (this.state.precisionBoostActive) return;
      const vault = this.currentVault;
      this.state.precisionBoostActive = true;
      this.inputX = vault.recommendedTest.x;
      if (vault.recommendedTest.y !== void 0) {
        this.inputY = vault.recommendedTest.y;
      }
      this.feedbackBanner = {
        text: `PRECISION BOOST: ${vault.precisionHint}`,
        tone: "warn"
      };
      vaultAudio.play("boost");
      this.emit();
    }
    /** Surge Capacitor Power-Check: uses harvested voltage energy to eliminate 2 wrong candidates for free */
    activatePowerCheck() {
      if (this.state.screen !== "playing") return;
      if (this.state.perks.capacitor <= 0 || this.state.capacitorEnergy < 100) return;
      const vault = this.currentVault;
      const wrongRemaining = vault.candidates.map((c) => c.id).filter((id) => id !== vault.correctId && !this.eliminatedSet.has(id));
      const toEliminate = wrongRemaining.slice(0, 2);
      for (const id of toEliminate) {
        this.eliminatedSet.add(id);
        this.candidateResults[id] = {
          ...this.candidateResults[id],
          status: "eliminated"
        };
      }
      this.state.capacitorEnergy = 0;
      this.pulseFlash = 1;
      this.feedbackBanner = {
        text: `SURGE POWER-CHECK! Eliminated ${toEliminate.join(" & ")} using harvested voltage!`,
        tone: "good"
      };
      vaultAudio.play("boost", { rate: 1.25 });
      this.emit();
    }
    /** Commit a candidate to unlock the vault */
    commitChoice(id) {
      if (this.state.screen !== "playing") return;
      const vault = this.currentVault;
      if (id === vault.correctId) {
        this.state.streak += 1;
        const basePoints = 250 + vault.difficulty * 100;
        const streakBonus = this.state.streak * 50;
        const chargeBonus = this.state.charges * 25;
        const earned = basePoints + streakBonus + chargeBonus;
        this.state.score += earned;
        this.state.timeRemaining = Math.min(
          this.state.maxTime,
          this.state.timeRemaining + vault.timeBonus
        );
        this.unlockBurst = 1;
        this.lastUnlockSummary = {
          vaultCode: vault.code,
          vaultTitle: vault.title,
          pointsEarned: earned,
          timeBonus: vault.timeBonus,
          wasClean: this.testLog.length > 0 && !this.testLog.some((t) => t.wasTrap)
        };
        this.saveData.totalVaultsCracked += 1;
        this.saveData.highScore = Math.max(this.saveData.highScore, this.state.score);
        this.saveData.bestVaults = Math.max(this.saveData.bestVaults, this.state.vaultIndex + 1);
        void saveState("backsolve_vault_records", this.saveData);
        vaultAudio.play("unlock");
        if (this.state.vaultIndex + 1 >= VAULTS.length) {
          this.state.vaultIndex = VAULTS.length;
          this.state.score += Math.round(this.state.timeRemaining * 5);
          this.saveData.highScore = Math.max(this.saveData.highScore, this.state.score);
          void saveState("backsolve_vault_records", this.saveData);
          this.state.screen = "victory";
        } else {
          this.state.screen = "perk";
        }
        this.emit();
      } else {
        this.state.streak = 0;
        this.state.lives = Math.max(0, this.state.lives - 1);
        this.state.timeRemaining = Math.max(0, this.state.timeRemaining - 12);
        this.eliminatedSet.add(id);
        this.candidateResults[id] = {
          ...this.candidateResults[id],
          status: "eliminated"
        };
        this.mismatchShake = 1;
        vaultAudio.play("mismatch");
        if (this.state.lives <= 0 || this.state.timeRemaining <= 0) {
          this.triggerGameOver();
        } else {
          this.feedbackBanner = {
            text: `LOCKOUT FAULT! Choice ${id} failed verification (\u221212s, \u22121 shield). Verify with a smart test value first!`,
            tone: "error"
          };
          this.emit();
        }
      }
    }
    /** Between-round perk selection */
    selectPerk(perk) {
      if (this.state.screen !== "perk") return;
      this.state.perks[perk] += 1;
      if (perk === "battery") {
        this.state.reserveCharges += 1;
        this.state.maxCharges = Math.min(7, this.state.maxCharges + 1);
      } else if (perk === "capacitor") {
        this.state.capacitorEnergy = Math.min(100, this.state.capacitorEnergy + 50);
      }
      vaultAudio.play("perk");
      this.state.screen = "playing";
      this.setupVault(this.state.vaultIndex + 1);
      this.emit();
    }
    triggerGameOver() {
      this.state.screen = "gameover";
      this.saveData.highScore = Math.max(this.saveData.highScore, this.state.score);
      this.saveData.bestVaults = Math.max(this.saveData.bestVaults, this.state.vaultIndex);
      void saveState("backsolve_vault_records", this.saveData);
      this.emit();
    }
    /** Deterministic simulation step (called by rAF and window.game.sim) */
    step(dt) {
      if (this.paused) return;
      if (this.pulseFlash > 0) this.pulseFlash = Math.max(0, this.pulseFlash - dt * 2.2);
      if (this.unlockBurst > 0) this.unlockBurst = Math.max(0, this.unlockBurst - dt * 1.4);
      if (this.mismatchShake > 0) this.mismatchShake = Math.max(0, this.mismatchShake - dt * 3.2);
      if (this.state.screen !== "playing") return;
      this.state.timeRemaining = Math.max(0, this.state.timeRemaining - dt);
      if (this.state.timeRemaining <= 0) {
        this.triggerGameOver();
        return;
      }
      const stabilizerMult = Math.pow(0.72, this.state.perks.stabilizer);
      const difficultyRate = 4.6 + this.currentVault.difficulty * 1.4;
      const deltaVoltage = difficultyRate * stabilizerMult * dt;
      this.state.surgeVoltage += deltaVoltage;
      if (this.state.perks.capacitor > 0 && this.state.capacitorEnergy < 100) {
        const harvestRate = (1.15 + this.state.perks.capacitor * 0.45) * deltaVoltage;
        this.state.capacitorEnergy = Math.min(100, this.state.capacitorEnergy + harvestRate);
      }
      if (this.state.surgeVoltage >= 100) {
        this.state.surgeVoltage -= 100;
        if (this.state.charges > 1) {
          this.state.charges -= 1;
          this.feedbackBanner = {
            text: "LOCKDOWN SURGE! Rising voltage drained 1 working test charge.",
            tone: "warn"
          };
          vaultAudio.play("surge");
        } else if (this.state.reserveCharges > 0) {
          this.state.reserveCharges -= 1;
          this.feedbackBanner = {
            text: "BACKUP BATTERY ABSORBED SURGE! Reserve cell protected your working charge.",
            tone: "neutral"
          };
          vaultAudio.play("surge", { rate: 1.25 });
        }
        this.emit();
      }
    }
  };

  // src/waveformCanvas.ts
  var WaveformBackdrop = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    step(dt, telemetry) {
      this.time += dt;
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      if (telemetry.mismatchShake > 0.01) {
        const mag = telemetry.mismatchShake * 6;
        const sx = Math.sin(this.time * 55) * mag;
        const sy = Math.cos(this.time * 47) * mag * 0.6;
        ctx.translate(sx, sy);
      }
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "#070C17");
      bgGrad.addColorStop(0.55, "#0B1222");
      bgGrad.addColorStop(1, "#090F1D");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      const gridStep = w < 640 ? 32 : 44;
      ctx.strokeStyle = "rgba(51, 65, 85, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = this.time * 8 % gridStep; x < w; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      const centerY = telemetry.screen === "title" ? h * 0.52 : h * 0.5;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(w, centerY);
      ctx.stroke();
      const ringRadius = Math.min(w, h) * (telemetry.screen === "title" ? 0.34 : 0.38);
      ctx.save();
      ctx.translate(w * 0.5, centerY);
      ctx.rotate(this.time * 0.14);
      ctx.strokeStyle = telemetry.matchLocked ? "rgba(16, 185, 129, 0.22)" : "rgba(6, 182, 212, 0.11)";
      ctx.lineWidth = 2;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-this.time * 0.28);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 14]);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const isTitle = telemetry.screen === "title";
      const baseAmp = isTitle ? Math.min(h * 0.14, 78) : Math.min(h * 0.09, 52);
      const freqA = isTitle ? 0.011 : 0.012 + Math.abs(telemetry.targetNormalized) * 8e-3;
      const freqB = isTitle ? 0.011 + Math.sin(this.time * 0.4) * 2e-3 : telemetry.matchLocked ? freqA : 0.015 + Math.abs(telemetry.candidateNormalized) * 9e-3;
      const phaseShift = isTitle ? Math.sin(this.time * 0.65) * 1.1 : telemetry.matchLocked ? 0 : 1.35 + (telemetry.candidateNormalized - telemetry.targetNormalized) * 1.4;
      const waveAlpha = isTitle ? 0.62 : 0.26 + telemetry.pulseFlash * 0.38;
      this.drawWave(
        ctx,
        w,
        centerY,
        baseAmp * (0.75 + Math.abs(telemetry.targetNormalized) * 0.35),
        freqA,
        this.time * 2.1,
        `rgba(245, 158, 11, ${waveAlpha.toFixed(3)})`,
        isTitle ? 2.8 : 2.1
      );
      const candColor = telemetry.trapActive ? `rgba(244, 63, 94, ${(waveAlpha + 0.1).toFixed(3)})` : telemetry.matchLocked ? `rgba(16, 185, 129, ${(waveAlpha + 0.15).toFixed(3)})` : `rgba(6, 182, 212, ${waveAlpha.toFixed(3)})`;
      this.drawWave(
        ctx,
        w,
        centerY,
        baseAmp * (0.75 + Math.abs(telemetry.candidateNormalized) * 0.35),
        freqB,
        this.time * 2.1 + phaseShift,
        candColor,
        isTitle ? 2.6 : 2
      );
      if (telemetry.surgeRatio > 0.55 && telemetry.screen === "playing") {
        const intensity = (telemetry.surgeRatio - 0.55) / 0.45 * (0.12 + 0.08 * Math.sin(this.time * 12));
        const edgeGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        edgeGrad.addColorStop(0, "rgba(244, 63, 94, 0)");
        edgeGrad.addColorStop(1, `rgba(244, 63, 94, ${intensity.toFixed(3)})`);
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, w, h);
      }
      if (telemetry.unlockBurst > 0.01) {
        const progress = 1 - telemetry.unlockBurst;
        const r = progress * Math.max(w, h) * 0.65;
        ctx.strokeStyle = `rgba(16, 185, 129, ${(telemetry.unlockBurst * 0.7).toFixed(3)})`;
        ctx.lineWidth = 4 * telemetry.unlockBurst + 1;
        ctx.beginPath();
        ctx.arc(w * 0.5, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawWave(ctx, w, centerY, amp, freq, phase, strokeStyle, lineWidth) {
      ctx.save();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      const step = w > 900 ? 8 : 6;
      for (let x = 0; x <= w; x += step) {
        const norm = x / w;
        const envelope = Math.sin(norm * Math.PI);
        const y = centerY + (Math.sin(x * freq + phase) * 0.68 + Math.sin(x * freq * 2.1 - phase * 0.7) * 0.32) * amp * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };
  function drawMiniGauge(canvas, targetVal, candVal, status, timePhase) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    if (targetVal === null && candVal === null) {
      ctx.strokeStyle = "rgba(100, 116, 139, 0.4)";
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = h / 2 + Math.sin(x * 0.08 + timePhase * 2) * 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      return;
    }
    const maxAbs = Math.max(1, Math.abs(targetVal ?? 0), Math.abs(candVal ?? 0));
    const minAmp = h * 0.14;
    const tAmp = targetVal === null ? minAmp : Math.max(minAmp, Math.min(1, Math.abs(targetVal) / maxAbs) * (h * 0.36));
    const cAmp = candVal === null ? minAmp : Math.max(minAmp, Math.min(1, Math.abs(candVal) / maxAbs) * (h * 0.36));
    const tSign = targetVal !== null && targetVal < 0 ? -1 : 1;
    const cSign = candVal !== null && candVal < 0 ? -1 : 1;
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const env = Math.sin(x / w * Math.PI);
      const y = h / 2 - tSign * Math.sin(x * 0.09 + timePhase * 2.5) * tAmp * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const cColor = status === "match" ? "#10B981" : status === "false_tie" ? "#F43F5E" : status === "eliminated" || status === "undefined" ? "rgba(244, 63, 94, 0.65)" : "#06B6D4";
    const phaseOffset = status === "match" || status === "false_tie" ? 0 : 1.5;
    ctx.strokeStyle = cColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const env = Math.sin(x / w * Math.PI);
      const y = h / 2 - cSign * Math.sin(x * 0.09 + timePhase * 2.5 + phaseOffset) * cAmp * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // src/main.ts
  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function highlightTerm(expr, term, active) {
    const safeExpr = escapeHtml(expr);
    if (!active || !term) return safeExpr;
    const safeTerm = escapeHtml(term);
    const idx = safeExpr.indexOf(safeTerm);
    if (idx === -1) return safeExpr;
    return safeExpr.slice(0, idx) + `<span class="conflict-mark">${safeTerm}</span>` + safeExpr.slice(idx + safeTerm.length);
  }
  function formatTime(sec) {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  var BacksolveVaultApp = class {
    engine = new VaultEngine();
    backdrop;
    animPhase = 0;
    lastTs = 0;
    rafId = 0;
    miniCanvases = /* @__PURE__ */ new Map();
    lastGamepadButtons = [];
    // Cached DOM references
    hudBar = document.getElementById("hud-bar");
    playDashboard = document.getElementById("play-dashboard");
    titleOverlay = document.getElementById("title-overlay");
    perkOverlay = document.getElementById("perk-overlay");
    endOverlay = document.getElementById("end-overlay");
    hudVaultBadge = document.getElementById("hud-vault-badge");
    hudModeBadge = document.getElementById("hud-mode-badge");
    hudShields = document.getElementById("hud-shields");
    hudChargesText = document.getElementById("hud-charges-text");
    hudSurgeFill = document.getElementById("hud-surge-fill");
    hudTimer = document.getElementById("hud-timer");
    hudScore = document.getElementById("hud-score");
    btnMute = document.getElementById("btn-mute");
    vaultTitle = document.getElementById("vault-title");
    vaultStrategyTag = document.getElementById("vault-strategy-tag");
    targetExpression = document.getElementById("target-expression");
    targetOutputVal = document.getElementById("target-output-val");
    pluginControls = document.getElementById("plugin-controls");
    varControlsContainer = document.getElementById("var-controls-container");
    btnInject = document.getElementById("btn-inject");
    backsolveControls = document.getElementById("backsolve-controls");
    backsolveTestRow = document.getElementById("backsolve-test-row");
    btnPrecision = document.getElementById("btn-precision");
    btnCapacitor = document.getElementById("btn-capacitor");
    capPct = document.getElementById("cap-pct");
    feedbackBanner = document.getElementById("feedback-banner");
    testLogEl = document.getElementById("test-log");
    candidatesGrid = document.getElementById("candidates-grid");
    titleRecords = document.getElementById("title-records");
    perkVaultSummary = document.getElementById("perk-vault-summary");
    perkRankStabilizer = document.getElementById("perk-rank-stabilizer");
    perkRankCapacitor = document.getElementById("perk-rank-capacitor");
    perkRankBattery = document.getElementById("perk-rank-battery");
    endBadge = document.getElementById("end-badge");
    endTitle = document.getElementById("end-title");
    endStats = document.getElementById("end-stats");
    constructor() {
      const canvas = document.getElementById("waveform-canvas");
      this.backdrop = new WaveformBackdrop(canvas);
      this.bindEvents();
      this.registerWindowHandle();
      this.engine.subscribe(() => this.renderUI());
      void vaultAudio.init();
      void this.engine.hydrate();
      this.renderUI();
      window.addEventListener("resize", () => this.backdrop.resize());
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    bindEvents() {
      const btnStart = document.getElementById("btn-start");
      const btnRestart = document.getElementById("btn-restart");
      btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        this.engine.startHeist();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.engine.startHeist();
        }
      });
      btnRestart.addEventListener("click", () => this.engine.startHeist());
      this.btnInject.addEventListener("click", () => this.engine.injectTest());
      this.btnPrecision.addEventListener("click", () => this.engine.activatePrecisionBoost());
      this.btnCapacitor.addEventListener("click", () => this.engine.activatePowerCheck());
      this.btnMute.addEventListener("click", () => {
        const muted = vaultAudio.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      document.querySelectorAll(".perk-card").forEach((card) => {
        card.addEventListener("click", () => {
          const perk = card.dataset.perk;
          if (perk) this.engine.selectPerk(perk);
        });
      });
      window.addEventListener("keydown", (e) => {
        const key = e.key.toLowerCase();
        if (this.engine.state.screen === "title" && (key === "enter" || key === " ")) {
          e.preventDefault();
          this.engine.startHeist();
          return;
        }
        if ((this.engine.state.screen === "gameover" || this.engine.state.screen === "victory") && (key === "enter" || key === " ")) {
          e.preventDefault();
          this.engine.startHeist();
          return;
        }
        if (this.engine.state.screen === "perk") {
          if (key === "1") this.engine.selectPerk("stabilizer");
          if (key === "2") this.engine.selectPerk("capacitor");
          if (key === "3") this.engine.selectPerk("battery");
          return;
        }
        if (this.engine.state.screen !== "playing") return;
        if (key === "enter" || key === " ") {
          if (this.engine.currentVault.mode === "plugin") {
            e.preventDefault();
            this.engine.injectTest();
          }
        } else if (key === "p") {
          this.engine.activatePrecisionBoost();
        } else if (key === "e") {
          this.engine.activatePowerCheck();
        } else if (key === "m") {
          const muted = vaultAudio.toggleMute();
          this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
        } else if (key === "1" || key === "2" || key === "3" || key === "4") {
          const ids = ["A", "B", "C", "D"];
          const chosen = ids[Number(key) - 1];
          if (this.engine.currentVault.mode === "backsolve") {
            this.engine.testBacksolveChoice(chosen);
          } else {
            this.engine.commitChoice(chosen);
          }
        }
      });
    }
    pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
      const justPressed = (idx) => pressed[idx] && !this.lastGamepadButtons[idx];
      if (this.engine.state.screen === "title" && (justPressed(0) || justPressed(9))) {
        this.engine.startHeist();
      } else if (this.engine.state.screen === "playing") {
        if (justPressed(0)) {
          if (this.engine.currentVault.mode === "plugin") this.engine.injectTest();
          else this.engine.testBacksolveChoice("B");
        }
        if (justPressed(1)) this.engine.activatePrecisionBoost();
        if (justPressed(2)) this.engine.activatePowerCheck();
      } else if ((this.engine.state.screen === "gameover" || this.engine.state.screen === "victory") && (justPressed(0) || justPressed(9))) {
        this.engine.startHeist();
      }
      this.lastGamepadButtons = pressed;
    }
    registerWindowHandle() {
      window.game = {
        get state() {
          return this.engineRef.state;
        },
        engineRef: this.engine,
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.engine.step(dt);
            this.animPhase += dt;
          }
          this.updateDynamicBars();
          this.backdrop.step(0, this.getTelemetry());
        },
        pause: () => {
          this.engine.paused = true;
        },
        resume: () => {
          this.engine.paused = false;
        },
        startHeist: () => this.engine.startHeist(),
        injectTest: (x, y) => this.engine.injectTest(x, y),
        testBacksolveChoice: (id) => this.engine.testBacksolveChoice(id),
        commitChoice: (id) => this.engine.commitChoice(id),
        activatePrecisionBoost: () => this.engine.activatePrecisionBoost(),
        activatePowerCheck: () => this.engine.activatePowerCheck(),
        selectPerk: (perk) => this.engine.selectPerk(perk)
      };
    }
    getTelemetry() {
      const s = this.engine.state;
      const matchLocked = Object.values(this.engine.candidateResults).some(
        (r) => r.status === "match"
      );
      const trapActive = Object.values(this.engine.candidateResults).some(
        (r) => r.status === "false_tie" || r.status === "undefined"
      );
      const targetNorm = this.engine.lastTargetValue === null ? 0.2 : Math.tanh(this.engine.lastTargetValue / 18);
      const candNorm = matchLocked ? targetNorm : -targetNorm * 0.75;
      return {
        screen: s.screen,
        targetNormalized: targetNorm,
        candidateNormalized: candNorm,
        matchLocked,
        trapActive,
        surgeRatio: s.surgeVoltage / 100,
        pulseFlash: this.engine.pulseFlash,
        unlockBurst: this.engine.unlockBurst,
        mismatchShake: this.engine.mismatchShake
      };
    }
    updateDynamicBars() {
      const s = this.engine.state;
      this.hudTimer.textContent = formatTime(s.timeRemaining);
      this.hudTimer.classList.toggle("urgent", s.timeRemaining <= 25);
      this.hudScore.textContent = String(s.score);
      this.hudSurgeFill.style.width = `${Math.min(100, Math.round(s.surgeVoltage))}%`;
      const reserveStr = s.reserveCharges > 0 ? ` (+${s.reserveCharges})` : "";
      this.hudChargesText.textContent = `${s.charges}/${s.maxCharges}${reserveStr} \u26A1`;
      if (s.perks.capacitor > 0) {
        this.btnCapacitor.classList.remove("hidden");
        const pct = Math.min(100, Math.floor(s.capacitorEnergy));
        this.capPct.textContent = `${pct}%`;
        this.btnCapacitor.disabled = pct < 100;
        this.btnCapacitor.classList.toggle("ready", pct >= 100);
      } else {
        this.btnCapacitor.classList.add("hidden");
      }
    }
    renderUI() {
      const s = this.engine.state;
      const vault = this.engine.currentVault;
      this.titleOverlay.classList.toggle("hidden", s.screen !== "title");
      this.perkOverlay.classList.toggle("hidden", s.screen !== "perk");
      this.endOverlay.classList.toggle("hidden", s.screen !== "gameover" && s.screen !== "victory");
      const inGame = s.screen === "playing" || s.screen === "perk";
      this.hudBar.classList.toggle("hidden", !inGame);
      this.playDashboard.classList.toggle("hidden", !inGame);
      this.titleRecords.textContent = `BEST SCORE: ${this.engine.saveData.highScore} \xB7 BEST VAULTS: ${this.engine.saveData.bestVaults}/${s.totalVaults}`;
      this.btnMute.textContent = vaultAudio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      if (s.screen === "perk" && this.engine.lastUnlockSummary) {
        const u = this.engine.lastUnlockSummary;
        this.perkVaultSummary.textContent = `${u.vaultCode} ${u.vaultTitle} \xB7 +${u.pointsEarned} pts \xB7 +${u.timeBonus}s`;
        this.perkRankStabilizer.textContent = `RANK ${s.perks.stabilizer} \u2192 ${s.perks.stabilizer + 1}`;
        this.perkRankCapacitor.textContent = `RANK ${s.perks.capacitor} \u2192 ${s.perks.capacitor + 1}`;
        this.perkRankBattery.textContent = `RANK ${s.perks.battery} \u2192 ${s.perks.battery + 1}`;
      }
      if (s.screen === "gameover" || s.screen === "victory") {
        const won = s.screen === "victory";
        this.endBadge.textContent = won ? "HEIST COMPLETE" : "LOCKDOWN TRIGGERED";
        this.endTitle.textContent = won ? "ALL 8 VAULTS CRACKED" : "SECTION TIME / SHIELDS DEPLETED";
        this.endStats.innerHTML = `
        <div class="end-stat-box">
          <span class="end-stat-label">FINAL SCORE</span>
          <span class="end-stat-val">${s.score}</span>
        </div>
        <div class="end-stat-box">
          <span class="end-stat-label">BEST SCORE</span>
          <span class="end-stat-val">${this.engine.saveData.highScore}</span>
        </div>
        <div class="end-stat-box">
          <span class="end-stat-label">VAULTS CRACKED</span>
          <span class="end-stat-val">${s.vaultIndex}/${s.totalVaults}</span>
        </div>
        <div class="end-stat-box">
          <span class="end-stat-label">SMART TESTS \xB7 TRAPS DODGED</span>
          <span class="end-stat-val">${s.smartTestsCount} \xB7 ${s.trapsDodged}</span>
        </div>
      `;
      }
      if (!inGame) return;
      this.hudVaultBadge.textContent = `${vault.code} \xB7 ${s.vaultIndex + 1}/${s.totalVaults}`;
      this.hudModeBadge.textContent = vault.mode === "plugin" ? "PLUG-IN" : "BACKSOLVE";
      this.hudModeBadge.classList.toggle("backsolve", vault.mode === "backsolve");
      this.hudShields.textContent = "\u25C6".repeat(s.lives) + "\u25C7".repeat(Math.max(0, 3 - s.lives));
      this.updateDynamicBars();
      this.vaultTitle.textContent = vault.title;
      this.vaultStrategyTag.textContent = vault.strategyTag;
      this.targetExpression.innerHTML = highlightTerm(
        vault.targetLabel,
        vault.targetConflictTerm,
        s.precisionBoostActive
      );
      if (vault.mode === "plugin") {
        this.targetOutputVal.textContent = this.engine.lastTargetValue === null && !this.engine.lastInputLabel ? "\u2014" : `${formatNum(this.engine.lastTargetValue)} (${this.engine.lastInputLabel})`;
      } else {
        this.targetOutputVal.textContent = this.engine.lastTargetValue === null ? "Test B or C" : `LHS ${formatNum(this.engine.lastTargetValue)} vs RHS ${formatNum(this.engine.lastBacksolveRhs)}`;
      }
      this.pluginControls.classList.toggle("hidden", vault.mode !== "plugin");
      this.backsolveControls.classList.toggle("hidden", vault.mode !== "backsolve");
      if (vault.mode === "plugin") {
        this.renderVarControls();
      } else {
        this.renderBacksolveControls();
      }
      this.btnPrecision.classList.toggle("highlight", s.hasTie && !s.precisionBoostActive);
      this.btnPrecision.disabled = s.precisionBoostActive;
      this.btnPrecision.innerHTML = s.precisionBoostActive ? '<span class="tool-icon">\u2713</span> BOOST ACTIVE' : '<span class="tool-icon">\u25CE</span> PRECISION BOOST';
      if (this.engine.feedbackBanner) {
        this.feedbackBanner.textContent = this.engine.feedbackBanner.text;
        this.feedbackBanner.className = `feedback-banner tone-${this.engine.feedbackBanner.tone}`;
      }
      this.testLogEl.innerHTML = this.engine.testLog.map(
        (entry) => `
        <div class="log-item ${entry.wasTrap ? "trap" : ""}">
          <span>${escapeHtml(entry.inputLabel)} \u2192 ${formatNum(entry.targetOutput)}</span>
          <span>${entry.wasUndefined ? "\xF70 TRAP" : entry.matches.length > 0 ? `MATCH: ${entry.matches.join(",")}` : "NO MATCH"}</span>
        </div>`
      ).join("");
      this.renderCandidateCards();
    }
    renderVarControls() {
      const vault = this.engine.currentVault;
      this.varControlsContainer.innerHTML = "";
      for (const v of vault.variables) {
        const currentVal = v.name === "x" ? this.engine.inputX : this.engine.inputY;
        const row = document.createElement("div");
        row.className = "var-row";
        const nameEl = document.createElement("span");
        nameEl.className = "var-name";
        nameEl.textContent = `${v.name} = ${formatNum(currentVal)}`;
        row.appendChild(nameEl);
        const chips = document.createElement("div");
        chips.className = "chip-group";
        for (const qv of v.quickValues) {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "val-chip";
          if (qv === currentVal) chip.classList.add("selected");
          if (qv === 0 || qv === 1) chip.classList.add("trap-hint");
          chip.textContent = String(qv);
          chip.addEventListener("click", () => this.engine.setInputVar(v.name, qv));
          chips.appendChild(chip);
        }
        row.appendChild(chips);
        const stepper = document.createElement("div");
        stepper.className = "stepper-group";
        const minus = document.createElement("button");
        minus.type = "button";
        minus.className = "step-btn";
        minus.textContent = "\u2212";
        minus.addEventListener("click", () => this.engine.setInputVar(v.name, currentVal - 1));
        const plus = document.createElement("button");
        plus.type = "button";
        plus.className = "step-btn";
        plus.textContent = "+";
        plus.addEventListener("click", () => this.engine.setInputVar(v.name, currentVal + 1));
        stepper.append(minus, plus);
        row.appendChild(stepper);
        this.varControlsContainer.appendChild(row);
      }
    }
    renderBacksolveControls() {
      const vault = this.engine.currentVault;
      this.backsolveTestRow.innerHTML = "";
      for (const c of vault.candidates) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-backsolve-test";
        if (c.id === "B" || c.id === "C") btn.classList.add("middle-rec");
        btn.textContent = `TEST ${c.id} (${c.numericValue})`;
        btn.addEventListener("click", () => this.engine.testBacksolveChoice(c.id));
        this.backsolveTestRow.appendChild(btn);
      }
    }
    renderCandidateCards() {
      const vault = this.engine.currentVault;
      const boost = this.engine.state.precisionBoostActive;
      this.candidatesGrid.innerHTML = "";
      this.miniCanvases.clear();
      for (const cand of vault.candidates) {
        const res = this.engine.candidateResults[cand.id];
        const card = document.createElement("div");
        card.className = `cand-card status-${res.status}`;
        const idEl = document.createElement("div");
        idEl.className = "cand-id";
        idEl.textContent = cand.id;
        const body = document.createElement("div");
        body.className = "cand-body";
        const exprEl = document.createElement("div");
        exprEl.className = "cand-expr";
        exprEl.innerHTML = highlightTerm(cand.label, cand.conflictTerm, boost);
        const tele = document.createElement("div");
        tele.className = "cand-telemetry";
        const miniCanvas = document.createElement("canvas");
        miniCanvas.className = "mini-wave";
        miniCanvas.width = 92;
        miniCanvas.height = 24;
        this.miniCanvases.set(cand.id, miniCanvas);
        const readout = document.createElement("span");
        readout.className = "cand-readout";
        if (vault.mode === "plugin") {
          readout.textContent = res.status === "untested" ? "\u2014" : `OUT: ${formatNum(res.value)}`;
        } else {
          readout.textContent = res.value === null ? "\u2014" : `${formatNum(res.value)} vs ${formatNum(res.rhsValue ?? null)}`;
        }
        const pill = document.createElement("span");
        pill.className = `cand-status-pill ${res.status}`;
        const statusLabel = {
          untested: "UNTESTED",
          match: "LOCKED MATCH",
          false_tie: "FALSE TIE!",
          eliminated: res.directionHint === "too_low" ? "LHS < RHS" : res.directionHint === "too_high" ? "LHS > RHS" : "ELIMINATED",
          undefined: "UNDEF (\xF70)"
        };
        pill.textContent = statusLabel[res.status];
        tele.append(miniCanvas, readout, pill);
        body.append(exprEl, tele);
        const unlockBtn = document.createElement("button");
        unlockBtn.type = "button";
        unlockBtn.className = "btn-unlock";
        unlockBtn.textContent = `UNLOCK ${cand.id}`;
        unlockBtn.addEventListener("click", () => this.engine.commitChoice(cand.id));
        card.append(idEl, body, unlockBtn);
        this.candidatesGrid.appendChild(card);
      }
    }
    loop(ts) {
      const dt = this.lastTs ? Math.min(0.1, (ts - this.lastTs) / 1e3) : 0.016;
      this.lastTs = ts;
      this.animPhase += dt;
      this.pollGamepad();
      this.engine.step(dt);
      this.updateDynamicBars();
      this.backdrop.step(dt, this.getTelemetry());
      if (this.engine.state.screen === "playing") {
        const vault = this.engine.currentVault;
        for (const cand of vault.candidates) {
          const mc = this.miniCanvases.get(cand.id);
          if (!mc) continue;
          const res = this.engine.candidateResults[cand.id];
          const targetRef = vault.mode === "plugin" ? this.engine.lastTargetValue : res.rhsValue ?? null;
          drawMiniGauge(mc, targetRef, res.value, res.status, this.animPhase);
        }
      }
      this.rafId = requestAnimationFrame((next) => this.loop(next));
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new BacksolveVaultApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdmF1bHRzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9lbmdpbmUudHMiLCAiLi4vc3JjL3dhdmVmb3JtQ2FudmFzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFZhdWx0U3BlYyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBhcHByb3haZXJvID0gKHY6IG51bWJlcikgPT4gTWF0aC5hYnModikgPCAxZS05O1xuXG5leHBvcnQgY29uc3QgVkFVTFRTOiBWYXVsdFNwZWNbXSA9IFtcbiAgLy8gVkFVTFQgMTogQ2xhc3NpYyBTQVQgUGx1Zy1JbiBcdTIwMTQgUXVhZHJhdGljcyAmIDAvMSB0cmFwXG4gIHtcbiAgICBpZDogJ3YxX3F1YWRfZXhwYW5kJyxcbiAgICBjb2RlOiAnVi0wMScsXG4gICAgdGl0bGU6ICdCaW5vbWlhbCBSZWxheScsXG4gICAgbW9kZTogJ3BsdWdpbicsXG4gICAgZGlmZmljdWx0eTogMSxcbiAgICB0YXJnZXRMYWJlbDogJyh4ICsgMilcdTAwQjIgXHUyMjEyICh4IFx1MjIxMiAyKVx1MDBCMicsXG4gICAgc3RyYXRlZ3lUYWc6ICdQTFVHLUlOIFx1MDBCNyBEb2RnZSB4ID0gMCB0cmFwJyxcbiAgICB2YXJpYWJsZXM6IFtcbiAgICAgIHsgbmFtZTogJ3gnLCBxdWlja1ZhbHVlczogWzAsIDEsIDIsIDMsIDUsIDEwXSwgZGVmYXVsdFZhbHVlOiAzIH0sXG4gICAgXSxcbiAgICBldmFsVGFyZ2V0OiAoeyB4IH0pID0+ICh4ICsgMikgKiogMiAtICh4IC0gMikgKiogMixcbiAgICB0cmFwVmFsdWVzOiBbMCwgMV0sXG4gICAgdGFyZ2V0Q29uZmxpY3RUZXJtOiAnKHggKyAyKVx1MDBCMiBcdTIyMTIgKHggXHUyMjEyIDIpXHUwMEIyJyxcbiAgICBwcmVjaXNpb25IaW50OiAnQXQgeCA9IDAgdGhyZWUgZm9ybXMgdGllIGF0IDAsIGFuZCBhdCB4ID0gMSBhbGwgZm91ciB0aWUgYXQgOCEgQ29tcGFyZSBsaW5lYXIgOHggdnMuIHhcdTAwQjIgdXNpbmcgeCA9IDMgb3IgeCA9IDUuJyxcbiAgICByZWNvbW1lbmRlZFRlc3Q6IHsgeDogMyB9LFxuICAgIGNvcnJlY3RJZDogJ0MnLFxuICAgIHRpbWVCb251czogMTgsXG4gICAgY2FuZGlkYXRlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICBsYWJlbDogJzh4XHUwMEIyJyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAneFx1MDBCMicsXG4gICAgICAgIGV2YWxGbjogKHsgeCB9KSA9PiA4ICogeCAqIHgsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0InLFxuICAgICAgICBsYWJlbDogJzR4ICsgNCcsXG4gICAgICAgIGNvbmZsaWN0VGVybTogJysgNCcsXG4gICAgICAgIGV2YWxGbjogKHsgeCB9KSA9PiA0ICogeCArIDQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0MnLFxuICAgICAgICBsYWJlbDogJzh4JyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAnOHgnLFxuICAgICAgICBldmFsRm46ICh7IHggfSkgPT4gOCAqIHgsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0QnLFxuICAgICAgICBsYWJlbDogJzJ4XHUwMEIyICsgNngnLFxuICAgICAgICBjb25mbGljdFRlcm06ICcyeFx1MDBCMicsXG4gICAgICAgIGV2YWxGbjogKHsgeCB9KSA9PiAyICogeCAqIHggKyA2ICogeCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyBWQVVMVCAyOiBDbGFzc2ljIFNBVCBCYWNrc29sdmUgXHUyMDE0IFRlc3QgbWlkZGxlIGNob2ljZSBCIG9yIEMgZmlyc3QhXG4gIHtcbiAgICBpZDogJ3YyX2JhY2tzb2x2ZV9saW5lYXInLFxuICAgIGNvZGU6ICdWLTAyJyxcbiAgICB0aXRsZTogJ01pZGRsZS1HYXRlIEVxdWF0aW9uJyxcbiAgICBtb2RlOiAnYmFja3NvbHZlJyxcbiAgICBkaWZmaWN1bHR5OiAxLFxuICAgIHRhcmdldExhYmVsOiAnKDN4IFx1MjIxMiAyKSAvIDQgKyA3ID0gMnggXHUyMjEyIDEnLFxuICAgIHN0cmF0ZWd5VGFnOiAnQkFDS1NPTFZFIFx1MDBCNyBUZXN0IG1pZGRsZSBjaG9pY2UgQiBvciBDIGZpcnN0JyxcbiAgICB2YXJpYWJsZXM6IFtdLFxuICAgIGV2YWxMaHM6ICh4KSA9PiAoMyAqIHggLSAyKSAvIDQgKyA3LFxuICAgIGV2YWxSaHM6ICh4KSA9PiAyICogeCAtIDEsXG4gICAgdHJhcFZhbHVlczogW10sXG4gICAgdGFyZ2V0Q29uZmxpY3RUZXJtOiAnKDN4IFx1MjIxMiAyKSAvIDQgKyA3JyxcbiAgICBwcmVjaXNpb25IaW50OiAnVGVzdGluZyBCICg0KSBnaXZlcyBMSFMgOS41IHZzIFJIUyA3IChuZWVkIGxhcmdlciB4KSwgd2hpY2ggaW1tZWRpYXRlbHkgZWxpbWluYXRlcyBBICYgQlx1MjAxNHRoZW4gQyAoNikgaGl0cyAxMSA9IDExIScsXG4gICAgcmVjb21tZW5kZWRUZXN0OiB7IHg6IDYgfSxcbiAgICBjb3JyZWN0SWQ6ICdDJyxcbiAgICB0aW1lQm9udXM6IDIwLFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdBJywgbGFiZWw6ICd4ID0gMicsIGNvbmZsaWN0VGVybTogJzInLCBudW1lcmljVmFsdWU6IDIgfSxcbiAgICAgIHsgaWQ6ICdCJywgbGFiZWw6ICd4ID0gNCcsIGNvbmZsaWN0VGVybTogJzQnLCBudW1lcmljVmFsdWU6IDQgfSxcbiAgICAgIHsgaWQ6ICdDJywgbGFiZWw6ICd4ID0gNicsIGNvbmZsaWN0VGVybTogJzYnLCBudW1lcmljVmFsdWU6IDYgfSxcbiAgICAgIHsgaWQ6ICdEJywgbGFiZWw6ICd4ID0gMTAnLCBjb25mbGljdFRlcm06ICcxMCcsIG51bWVyaWNWYWx1ZTogMTAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFZBVUxUIDM6IFJhdGlvbmFsIGV4cHJlc3Npb24gd2l0aCBkZW5vbWluYXRvciB0cmFwIGF0IHggPSAxIGFuZCBmYWxzZSB0aWUgYXQgeCA9IDAsIDJcbiAge1xuICAgIGlkOiAndjNfcmF0aW9uYWxfc3BsaXQnLFxuICAgIGNvZGU6ICdWLTAzJyxcbiAgICB0aXRsZTogJ1JhdGlvbmFsIEZ1c2UnLFxuICAgIG1vZGU6ICdwbHVnaW4nLFxuICAgIGRpZmZpY3VsdHk6IDEsXG4gICAgdGFyZ2V0TGFiZWw6ICcoeFx1MDBCMiArIDJ4IFx1MjIxMiAzKSAvICh4IFx1MjIxMiAxKScsXG4gICAgc3RyYXRlZ3lUYWc6ICdQTFVHLUlOIFx1MDBCNyBBdm9pZCB4ID0gMSAoXHUwMEY3MCkgJiB4ID0gMCcsXG4gICAgdmFyaWFibGVzOiBbXG4gICAgICB7IG5hbWU6ICd4JywgcXVpY2tWYWx1ZXM6IFswLCAxLCAyLCAzLCA1LCAxMF0sIGRlZmF1bHRWYWx1ZTogNSB9LFxuICAgIF0sXG4gICAgZXZhbFRhcmdldDogKHsgeCB9KSA9PiAoYXBwcm94WmVybyh4IC0gMSkgPyBudWxsIDogKHggKiB4ICsgMiAqIHggLSAzKSAvICh4IC0gMSkpLFxuICAgIHRyYXBWYWx1ZXM6IFswLCAxXSxcbiAgICB0YXJnZXRDb25mbGljdFRlcm06ICcoeCBcdTIyMTIgMSknLFxuICAgIHByZWNpc2lvbkhpbnQ6ICd4ID0gMSB0cmlnZ2VycyBcdTAwRjcwIHVuZGVmaW5lZCwgYW5kIHggPSAwIHRpZXMgeCArIDMgd2l0aCAzIFx1MjIxMiB4XHUwMEIyISBUZXN0IHggPSA1IHRvIHNlcGFyYXRlIGxpbmVhciB2cy4gcXVhZHJhdGljLicsXG4gICAgcmVjb21tZW5kZWRUZXN0OiB7IHg6IDUgfSxcbiAgICBjb3JyZWN0SWQ6ICdCJyxcbiAgICB0aW1lQm9udXM6IDIyLFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdBJyxcbiAgICAgICAgbGFiZWw6ICd4IFx1MjIxMiAzJyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAnXHUyMjEyIDMnLFxuICAgICAgICBldmFsRm46ICh7IHggfSkgPT4geCAtIDMsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0InLFxuICAgICAgICBsYWJlbDogJ3ggKyAzJyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAnKyAzJyxcbiAgICAgICAgZXZhbEZuOiAoeyB4IH0pID0+IHggKyAzLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgbGFiZWw6ICczIFx1MjIxMiB4XHUwMEIyJyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAnXHUyMjEyIHhcdTAwQjInLFxuICAgICAgICBldmFsRm46ICh7IHggfSkgPT4gMyAtIHggKiB4LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdEJyxcbiAgICAgICAgbGFiZWw6ICd4XHUwMEIyICsgMycsXG4gICAgICAgIGNvbmZsaWN0VGVybTogJ3hcdTAwQjInLFxuICAgICAgICBldmFsRm46ICh7IHggfSkgPT4geCAqIHggKyAzLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFZBVUxUIDQ6IE11bHRpLXZhcmlhYmxlIFBsdWctSW4gKHggYW5kIHkhKVxuICB7XG4gICAgaWQ6ICd2NF9tdWx0aXZhcl9mcmFjJyxcbiAgICBjb2RlOiAnVi0wNCcsXG4gICAgdGl0bGU6ICdEdWFsLUF4aXMgQ29uZHVpdCcsXG4gICAgbW9kZTogJ3BsdWdpbicsXG4gICAgZGlmZmljdWx0eTogMixcbiAgICB0YXJnZXRMYWJlbDogJygyeCAvIHkpICsgKHkgLyB4KScsXG4gICAgc3RyYXRlZ3lUYWc6ICdQTFVHLUlOIFx1MDBCNyBVc2UgZGlzdGluY3QgcHJpbWVzICh4ID0gMiwgeSA9IDMpJyxcbiAgICB2YXJpYWJsZXM6IFtcbiAgICAgIHsgbmFtZTogJ3gnLCBxdWlja1ZhbHVlczogWzAsIDEsIDIsIDMsIDVdLCBkZWZhdWx0VmFsdWU6IDIgfSxcbiAgICAgIHsgbmFtZTogJ3knLCBxdWlja1ZhbHVlczogWzAsIDEsIDIsIDMsIDVdLCBkZWZhdWx0VmFsdWU6IDMgfSxcbiAgICBdLFxuICAgIGV2YWxUYXJnZXQ6ICh7IHgsIHkgfSkgPT4gKGFwcHJveFplcm8oeCkgfHwgYXBwcm94WmVybyh5KSA/IG51bGwgOiAoMiAqIHgpIC8geSArIHkgLyB4KSxcbiAgICB0cmFwVmFsdWVzOiBbMCwgMV0sXG4gICAgdGFyZ2V0Q29uZmxpY3RUZXJtOiAnMnhcdTAwQjIgKyB5XHUwMEIyJyxcbiAgICBwcmVjaXNpb25IaW50OiAnU2V0dGluZyB4ID0geSBvciB4ID0gMSBjcmVhdGVzIGZhbHNlIHRpZXMgYmV0d2VlbiAyeFx1MDBCMiArIHlcdTAwQjIgYW5kIHhcdTAwQjIgKyAyeVx1MDBCMiEgVXNlIGRpc3RpbmN0IG51bWJlcnMgbGlrZSB4ID0gMiwgeSA9IDUuJyxcbiAgICByZWNvbW1lbmRlZFRlc3Q6IHsgeDogMiwgeTogNSB9LFxuICAgIGNvcnJlY3RJZDogJ0QnLFxuICAgIHRpbWVCb251czogMjUsXG4gICAgY2FuZGlkYXRlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICBsYWJlbDogJygyeCArIHkpIC8gKHggKyB5KScsXG4gICAgICAgIGNvbmZsaWN0VGVybTogJ3ggKyB5JyxcbiAgICAgICAgZXZhbEZuOiAoeyB4LCB5IH0pID0+IChhcHByb3haZXJvKHggKyB5KSA/IG51bGwgOiAoMiAqIHggKyB5KSAvICh4ICsgeSkpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdCJyxcbiAgICAgICAgbGFiZWw6ICcoeFx1MDBCMiArIDJ5XHUwMEIyKSAvICh4eSknLFxuICAgICAgICBjb25mbGljdFRlcm06ICcyeVx1MDBCMicsXG4gICAgICAgIGV2YWxGbjogKHsgeCwgeSB9KSA9PiAoYXBwcm94WmVybyh4ICogeSkgPyBudWxsIDogKHggKiB4ICsgMiAqIHkgKiB5KSAvICh4ICogeSkpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgbGFiZWw6ICcoMnggKyB5KSAvICh4eSknLFxuICAgICAgICBjb25mbGljdFRlcm06ICcyeCArIHknLFxuICAgICAgICBldmFsRm46ICh7IHgsIHkgfSkgPT4gKGFwcHJveFplcm8oeCAqIHkpID8gbnVsbCA6ICgyICogeCArIHkpIC8gKHggKiB5KSksXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0QnLFxuICAgICAgICBsYWJlbDogJygyeFx1MDBCMiArIHlcdTAwQjIpIC8gKHh5KScsXG4gICAgICAgIGNvbmZsaWN0VGVybTogJzJ4XHUwMEIyICsgeVx1MDBCMicsXG4gICAgICAgIGV2YWxGbjogKHsgeCwgeSB9KSA9PiAoYXBwcm94WmVybyh4ICogeSkgPyBudWxsIDogKDIgKiB4ICogeCArIHkgKiB5KSAvICh4ICogeSkpLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFZBVUxUIDU6IEJhY2tzb2x2ZSBcdTIwMTQgUmFkaWNhbCAvIE5vbmxpbmVhciBlcXVhdGlvblxuICB7XG4gICAgaWQ6ICd2NV9iYWNrc29sdmVfcmFkaWNhbCcsXG4gICAgY29kZTogJ1YtMDUnLFxuICAgIHRpdGxlOiAnUmFkaWNhbCBMb2NrYm94JyxcbiAgICBtb2RlOiAnYmFja3NvbHZlJyxcbiAgICBkaWZmaWN1bHR5OiAyLFxuICAgIHRhcmdldExhYmVsOiAnXHUyMjFBKDJ4ICsgNykgKyA0ID0geCcsXG4gICAgc3RyYXRlZ3lUYWc6ICdCQUNLU09MVkUgXHUwMEI3IFdhdGNoIGZvciBleHRyYW5lb3VzIHJvb3RzIScsXG4gICAgdmFyaWFibGVzOiBbXSxcbiAgICBldmFsTGhzOiAoeCkgPT4gKDIgKiB4ICsgNyA8IDAgPyBudWxsIDogTWF0aC5zcXJ0KDIgKiB4ICsgNykgKyA0KSxcbiAgICBldmFsUmhzOiAoeCkgPT4geCxcbiAgICB0cmFwVmFsdWVzOiBbMV0sXG4gICAgdGFyZ2V0Q29uZmxpY3RUZXJtOiAnXHUyMjFBKDJ4ICsgNykgKyA0JyxcbiAgICBwcmVjaXNpb25IaW50OiAnU3F1YXJpbmcgYWxnZWJyYSB5aWVsZHMgeCA9IDEgYXMgYW4gZXh0cmFuZW91cyByb290IChMSFMgNyBcdTIyNjAgUkhTIDEpLCB3aGlsZSBCYWNrc29sdmUgY2F0Y2hlcyB4ID0gOSAoOSA9IDkpIGluc3RhbnRseSEnLFxuICAgIHJlY29tbWVuZGVkVGVzdDogeyB4OiA5IH0sXG4gICAgY29ycmVjdElkOiAnQycsXG4gICAgdGltZUJvbnVzOiAyNCxcbiAgICBjYW5kaWRhdGVzOiBbXG4gICAgICB7IGlkOiAnQScsIGxhYmVsOiAneCA9IDEnLCBjb25mbGljdFRlcm06ICcxIChleHRyYW5lb3VzKScsIG51bWVyaWNWYWx1ZTogMSB9LFxuICAgICAgeyBpZDogJ0InLCBsYWJlbDogJ3ggPSA1JywgY29uZmxpY3RUZXJtOiAnNScsIG51bWVyaWNWYWx1ZTogNSB9LFxuICAgICAgeyBpZDogJ0MnLCBsYWJlbDogJ3ggPSA5JywgY29uZmxpY3RUZXJtOiAnOScsIG51bWVyaWNWYWx1ZTogOSB9LFxuICAgICAgeyBpZDogJ0QnLCBsYWJlbDogJ3ggPSAxNCcsIGNvbmZsaWN0VGVybTogJzE0JywgbnVtZXJpY1ZhbHVlOiAxNCB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gVkFVTFQgNjogUGx1Zy1JbiBcdTIwMTQgUG9seW5vbWlhbCBEaXZpc2lvbiAoQ2xhc3NpYyBTQVQgRm9ybSlcbiAge1xuICAgIGlkOiAndjZfcG9seV9kaXZpc2lvbicsXG4gICAgY29kZTogJ1YtMDYnLFxuICAgIHRpdGxlOiAnUXVvdGllbnQgQ2lwaGVyJyxcbiAgICBtb2RlOiAncGx1Z2luJyxcbiAgICBkaWZmaWN1bHR5OiAyLFxuICAgIHRhcmdldExhYmVsOiAnKDJ4XHUwMEIyICsgNXggKyAxKSAvICh4ICsgMiknLFxuICAgIHN0cmF0ZWd5VGFnOiAnUExVRy1JTiBcdTAwQjcgRG9kZ2UgeCA9IFx1MjIxMjIgKFx1MDBGNzApICYgeCA9IDAnLFxuICAgIHZhcmlhYmxlczogW1xuICAgICAgeyBuYW1lOiAneCcsIHF1aWNrVmFsdWVzOiBbLTIsIDAsIDEsIDIsIDMsIDEwXSwgZGVmYXVsdFZhbHVlOiAzIH0sXG4gICAgXSxcbiAgICBldmFsVGFyZ2V0OiAoeyB4IH0pID0+IChhcHByb3haZXJvKHggKyAyKSA/IG51bGwgOiAoMiAqIHggKiB4ICsgNSAqIHggKyAxKSAvICh4ICsgMikpLFxuICAgIHRyYXBWYWx1ZXM6IFstMiwgMF0sXG4gICAgdGFyZ2V0Q29uZmxpY3RUZXJtOiAnXHUyMjEyIDEgLyAoeCArIDIpJyxcbiAgICBwcmVjaXNpb25IaW50OiAnQXQgeCA9IDAsIGNob2ljZXMgQSwgQywgYW5kIEQgYWxsIG91dHB1dCAwLjUhIFRlc3QgeCA9IDMgdG8gZXhwb3NlIHRoZSBleGFjdCBcdTIyMTIxLyh4ICsgMikgcmVtYWluZGVyLicsXG4gICAgcmVjb21tZW5kZWRUZXN0OiB7IHg6IDMgfSxcbiAgICBjb3JyZWN0SWQ6ICdBJyxcbiAgICB0aW1lQm9udXM6IDI2LFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdBJyxcbiAgICAgICAgbGFiZWw6ICcyeCArIDEgXHUyMjEyIDEvKHggKyAyKScsXG4gICAgICAgIGNvbmZsaWN0VGVybTogJ1x1MjIxMiAxLyh4ICsgMiknLFxuICAgICAgICBldmFsRm46ICh7IHggfSkgPT4gKGFwcHJveFplcm8oeCArIDIpID8gbnVsbCA6IDIgKiB4ICsgMSAtIDEgLyAoeCArIDIpKSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQicsXG4gICAgICAgIGxhYmVsOiAnMnggKyAxICsgMS8oeCArIDIpJyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAnKyAxLyh4ICsgMiknLFxuICAgICAgICBldmFsRm46ICh7IHggfSkgPT4gKGFwcHJveFplcm8oeCArIDIpID8gbnVsbCA6IDIgKiB4ICsgMSArIDEgLyAoeCArIDIpKSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQycsXG4gICAgICAgIGxhYmVsOiAnMnggKyAzIFx1MjIxMiA1Lyh4ICsgMiknLFxuICAgICAgICBjb25mbGljdFRlcm06ICcyeCArIDMnLFxuICAgICAgICBldmFsRm46ICh7IHggfSkgPT4gKGFwcHJveFplcm8oeCArIDIpID8gbnVsbCA6IDIgKiB4ICsgMyAtIDUgLyAoeCArIDIpKSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRCcsXG4gICAgICAgIGxhYmVsOiAnMnggXHUyMjEyIDEgKyAzLyh4ICsgMiknLFxuICAgICAgICBjb25mbGljdFRlcm06ICcyeCBcdTIyMTIgMScsXG4gICAgICAgIGV2YWxGbjogKHsgeCB9KSA9PiAoYXBwcm94WmVybyh4ICsgMikgPyBudWxsIDogMiAqIHggLSAxICsgMyAvICh4ICsgMikpLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFZBVUxUIDc6IE11bHRpLXZhcmlhYmxlIEV4cG9uZW50IFJ1bGVzICgwICYgMSBhcmUgbWFzc2l2ZSB0cmFwcyEpXG4gIHtcbiAgICBpZDogJ3Y3X2V4cG9uZW50X3RyYXAnLFxuICAgIGNvZGU6ICdWLTA3JyxcbiAgICB0aXRsZTogJ0V4cG9uZW50IENvcmUnLFxuICAgIG1vZGU6ICdwbHVnaW4nLFxuICAgIGRpZmZpY3VsdHk6IDMsXG4gICAgdGFyZ2V0TGFiZWw6ICcoeFx1MDBCMyBcdTAwQjcgeVx1MDBCMilcdTAwQjIgLyAoeFx1MDBCMiBcdTAwQjcgeSknLFxuICAgIHN0cmF0ZWd5VGFnOiAnUExVRy1JTiBcdTAwQjcgeCA9IDEgb3IgeSA9IDEgdGllcyBBTEwgY2hvaWNlcyEnLFxuICAgIHZhcmlhYmxlczogW1xuICAgICAgeyBuYW1lOiAneCcsIHF1aWNrVmFsdWVzOiBbMCwgMSwgMiwgMywgNF0sIGRlZmF1bHRWYWx1ZTogMiB9LFxuICAgICAgeyBuYW1lOiAneScsIHF1aWNrVmFsdWVzOiBbMCwgMSwgMiwgMywgNV0sIGRlZmF1bHRWYWx1ZTogMyB9LFxuICAgIF0sXG4gICAgZXZhbFRhcmdldDogKHsgeCwgeSB9KSA9PiAoYXBwcm94WmVybyh4KSB8fCBhcHByb3haZXJvKHkpID8gbnVsbCA6ICh4ICoqIDMgKiB5ICoqIDIpICoqIDIgLyAoeCAqKiAyICogeSkpLFxuICAgIHRyYXBWYWx1ZXM6IFswLCAxXSxcbiAgICB0YXJnZXRDb25mbGljdFRlcm06ICcoeFx1MDBCMylcdTAwQjIgXHUwMEY3IHhcdTAwQjIgPSB4XHUyMDc0JyxcbiAgICBwcmVjaXNpb25IaW50OiAneCA9IDEgb3IgeSA9IDEgbWFrZXMgZXZlcnkgcG93ZXIgY29sbGFwc2UgdG8gMSEgSW5qZWN0IHggPSAyLCB5ID0gMyBzbyB4XHUyMDc0eVx1MDBCMyBzZXBhcmF0ZXMgY2xlYW5seSBmcm9tIHhcdTAwQjN5XHUwMEIzLicsXG4gICAgcmVjb21tZW5kZWRUZXN0OiB7IHg6IDIsIHk6IDMgfSxcbiAgICBjb3JyZWN0SWQ6ICdCJyxcbiAgICB0aW1lQm9udXM6IDI4LFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdBJyxcbiAgICAgICAgbGFiZWw6ICd4XHUwMEIzIFx1MDBCNyB5XHUwMEIzJyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAneFx1MDBCMycsXG4gICAgICAgIGV2YWxGbjogKHsgeCwgeSB9KSA9PiB4ICoqIDMgKiB5ICoqIDMsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0InLFxuICAgICAgICBsYWJlbDogJ3hcdTIwNzQgXHUwMEI3IHlcdTAwQjMnLFxuICAgICAgICBjb25mbGljdFRlcm06ICd4XHUyMDc0IFx1MDBCNyB5XHUwMEIzJyxcbiAgICAgICAgZXZhbEZuOiAoeyB4LCB5IH0pID0+IHggKiogNCAqIHkgKiogMyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnQycsXG4gICAgICAgIGxhYmVsOiAneFx1MjA3NCBcdTAwQjcgeVx1MjA3NCcsXG4gICAgICAgIGNvbmZsaWN0VGVybTogJ3lcdTIwNzQnLFxuICAgICAgICBldmFsRm46ICh7IHgsIHkgfSkgPT4geCAqKiA0ICogeSAqKiA0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdEJyxcbiAgICAgICAgbGFiZWw6ICd4XHUyMDc2IFx1MDBCNyB5XHUwMEIzJyxcbiAgICAgICAgY29uZmxpY3RUZXJtOiAneFx1MjA3NicsXG4gICAgICAgIGV2YWxGbjogKHsgeCwgeSB9KSA9PiB4ICoqIDYgKiB5ICoqIDMsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gVkFVTFQgODogRmluYWwgTWFzdGVyIEJhY2tzb2x2ZSBcdTIwMTQgUmF0aW9uYWwgRXF1YXRpb25cbiAge1xuICAgIGlkOiAndjhfYmFja3NvbHZlX21hc3RlcicsXG4gICAgY29kZTogJ1YtMDgnLFxuICAgIHRpdGxlOiAnQXBleCBWYXVsdCcsXG4gICAgbW9kZTogJ2JhY2tzb2x2ZScsXG4gICAgZGlmZmljdWx0eTogMyxcbiAgICB0YXJnZXRMYWJlbDogJzE2IC8gKHggXHUyMjEyIDIpICsgMTYgLyAoeCArIDIpID0gNicsXG4gICAgc3RyYXRlZ3lUYWc6ICdCQUNLU09MVkUgXHUwMEI3IFRlc3QgQyAoeCA9IDgpIG9yIEIgKHggPSA2KSBmaXJzdCcsXG4gICAgdmFyaWFibGVzOiBbXSxcbiAgICBldmFsTGhzOiAoeCkgPT4gKGFwcHJveFplcm8oeCAtIDIpIHx8IGFwcHJveFplcm8oeCArIDIpID8gbnVsbCA6IDE2IC8gKHggLSAyKSArIDE2IC8gKHggKyAyKSksXG4gICAgZXZhbFJoczogKCkgPT4gNixcbiAgICB0cmFwVmFsdWVzOiBbMiwgLTJdLFxuICAgIHRhcmdldENvbmZsaWN0VGVybTogJzE2Lyh4IFx1MjIxMiAyKSArIDE2Lyh4ICsgMiknLFxuICAgIHByZWNpc2lvbkhpbnQ6ICdBcyB4IGluY3JlYXNlcywgTEhTIGRlY3JlYXNlcyEgQXQgeCA9IDgsIExIUyA9IDQuMjcgKHRvbyBsb3cgXHUyMTkyIHggbXVzdCBiZSBzbWFsbGVyKS4gVGVzdCBCICg2KTogNCArIDIgPSA2IScsXG4gICAgcmVjb21tZW5kZWRUZXN0OiB7IHg6IDYgfSxcbiAgICBjb3JyZWN0SWQ6ICdCJyxcbiAgICB0aW1lQm9udXM6IDMwLFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdBJywgbGFiZWw6ICd4ID0gNCcsIGNvbmZsaWN0VGVybTogJzQnLCBudW1lcmljVmFsdWU6IDQgfSxcbiAgICAgIHsgaWQ6ICdCJywgbGFiZWw6ICd4ID0gNicsIGNvbmZsaWN0VGVybTogJzYnLCBudW1lcmljVmFsdWU6IDYgfSxcbiAgICAgIHsgaWQ6ICdDJywgbGFiZWw6ICd4ID0gOCcsIGNvbmZsaWN0VGVybTogJzgnLCBudW1lcmljVmFsdWU6IDggfSxcbiAgICAgIHsgaWQ6ICdEJywgbGFiZWw6ICd4ID0gMTAnLCBjb25mbGljdFRlcm06ICcxMCcsIG51bWVyaWNWYWx1ZTogMTAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdpbmplY3QnXG4gIHwgJ21hdGNoJ1xuICB8ICd0cmFwJ1xuICB8ICdtaXNtYXRjaCdcbiAgfCAnYm9vc3QnXG4gIHwgJ3VubG9jaydcbiAgfCAnc3VyZ2UnXG4gIHwgJ3BlcmsnO1xuXG5jbGFzcyBWYXVsdEF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYmFja3NvbHZlX3ZhdWx0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3ZhdWx0Lm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGluamVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfaW5qZWN0LndhdicsXG4gICAgICBtYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfbWF0Y2gud2F2JyxcbiAgICAgIHRyYXA6ICdhc3NldHMvYXVkaW8vc2Z4X3RyYXAud2F2JyxcbiAgICAgIG1pc21hdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9taXNtYXRjaC53YXYnLFxuICAgICAgYm9vc3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2Jvb3N0LndhdicsXG4gICAgICB1bmxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VubG9jay53YXYnLFxuICAgICAgc3VyZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X3N1cmdlLndhdicsXG4gICAgICBwZXJrOiAnYXNzZXRzL2F1ZGlvL3NmeF9wZXJrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmIHRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDI1MCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCB2YXVsdEF1ZGlvID0gbmV3IFZhdWx0QXVkaW8oKTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgVkFVTFRTIH0gZnJvbSAnLi92YXVsdHMnO1xuaW1wb3J0IHsgdmF1bHRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUge1xuICBDYW5kaWRhdGVFdmFsUmVzdWx0LFxuICBDaG9pY2VJZCxcbiAgR2FtZVJ1bnRpbWVTdGF0ZSxcbiAgUGVya0lkLFxuICBTYXZlRGF0YSxcbiAgVGVzdExvZ0VudHJ5LFxuICBWYXVsdFNwZWMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RWYXVsdHM6IDAsXG4gIHRvdGFsVmF1bHRzQ3JhY2tlZDogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgRVBTID0gMWUtNjtcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE51bShuOiBudW1iZXIgfCBudWxsKTogc3RyaW5nIHtcbiAgaWYgKG4gPT09IG51bGwgfHwgIU51bWJlci5pc0Zpbml0ZShuKSkgcmV0dXJuICdVTkRFRic7XG4gIGlmIChNYXRoLmFicyhuIC0gTWF0aC5yb3VuZChuKSkgPCAxZS02KSByZXR1cm4gU3RyaW5nKE1hdGgucm91bmQobikpO1xuICByZXR1cm4gTnVtYmVyKG4udG9GaXhlZCgzKSkudG9TdHJpbmcoKTtcbn1cblxuZXhwb3J0IGNsYXNzIFZhdWx0RW5naW5lIHtcbiAgc3RhdGU6IEdhbWVSdW50aW1lU3RhdGU7XG4gIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbiAgLy8gUGVyLXZhdWx0IHRyYW5zaWVudCBzdGF0ZVxuICBpbnB1dFggPSAzO1xuICBpbnB1dFkgPSAyO1xuICBsYXN0VGFyZ2V0VmFsdWU6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBsYXN0QmFja3NvbHZlUmhzOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgbGFzdElucHV0TGFiZWwgPSAnJztcbiAgY2FuZGlkYXRlUmVzdWx0czogUmVjb3JkPENob2ljZUlkLCBDYW5kaWRhdGVFdmFsUmVzdWx0PjtcbiAgZWxpbWluYXRlZFNldCA9IG5ldyBTZXQ8Q2hvaWNlSWQ+KCk7XG4gIHRlc3RMb2c6IFRlc3RMb2dFbnRyeVtdID0gW107XG4gIGZlZWRiYWNrQmFubmVyOiB7IHRleHQ6IHN0cmluZzsgdG9uZTogJ25ldXRyYWwnIHwgJ3dhcm4nIHwgJ2dvb2QnIHwgJ2Vycm9yJyB9IHwgbnVsbCA9IG51bGw7XG4gIGxhc3RVbmxvY2tTdW1tYXJ5OiB7XG4gICAgdmF1bHRDb2RlOiBzdHJpbmc7XG4gICAgdmF1bHRUaXRsZTogc3RyaW5nO1xuICAgIHBvaW50c0Vhcm5lZDogbnVtYmVyO1xuICAgIHRpbWVCb251czogbnVtYmVyO1xuICAgIHdhc0NsZWFuOiBib29sZWFuO1xuICB9IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQW5pbWF0aW9uIC8gVkZYIHRlbGVtZXRyeVxuICBwdWxzZUZsYXNoID0gMDtcbiAgdW5sb2NrQnVyc3QgPSAwO1xuICBtaXNtYXRjaFNoYWtlID0gMDtcbiAgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBsaXN0ZW5lcnMgPSBuZXcgU2V0PCgpID0+IHZvaWQ+KCk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCk7XG4gICAgdGhpcy5jYW5kaWRhdGVSZXN1bHRzID0gdGhpcy5jcmVhdGVFbXB0eVJlc3VsdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFN0YXRlKCk6IEdhbWVSdW50aW1lU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgdmF1bHRJbmRleDogMCxcbiAgICAgIHRvdGFsVmF1bHRzOiBWQVVMVFMubGVuZ3RoLFxuICAgICAgdGltZVJlbWFpbmluZzogMTY1LFxuICAgICAgbWF4VGltZTogMTY1LFxuICAgICAgY2hhcmdlczogNSxcbiAgICAgIG1heENoYXJnZXM6IDUsXG4gICAgICByZXNlcnZlQ2hhcmdlczogMCxcbiAgICAgIHN1cmdlVm9sdGFnZTogMCxcbiAgICAgIGNhcGFjaXRvckVuZXJneTogMCxcbiAgICAgIHByZWNpc2lvbkJvb3N0QWN0aXZlOiBmYWxzZSxcbiAgICAgIGhhc1RpZTogZmFsc2UsXG4gICAgICB0cmFwc1RyaWdnZXJlZDogMCxcbiAgICAgIHRyYXBzRG9kZ2VkOiAwLFxuICAgICAgc21hcnRUZXN0c0NvdW50OiAwLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgcGVya3M6IHtcbiAgICAgICAgc3RhYmlsaXplcjogMCxcbiAgICAgICAgY2FwYWNpdG9yOiAwLFxuICAgICAgICBiYXR0ZXJ5OiAwLFxuICAgICAgfSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRW1wdHlSZXN1bHRzKCk6IFJlY29yZDxDaG9pY2VJZCwgQ2FuZGlkYXRlRXZhbFJlc3VsdD4ge1xuICAgIHJldHVybiB7XG4gICAgICBBOiB7IGlkOiAnQScsIHZhbHVlOiBudWxsLCBkZWx0YTogbnVsbCwgc3RhdHVzOiAndW50ZXN0ZWQnIH0sXG4gICAgICBCOiB7IGlkOiAnQicsIHZhbHVlOiBudWxsLCBkZWx0YTogbnVsbCwgc3RhdHVzOiAndW50ZXN0ZWQnIH0sXG4gICAgICBDOiB7IGlkOiAnQycsIHZhbHVlOiBudWxsLCBkZWx0YTogbnVsbCwgc3RhdHVzOiAndW50ZXN0ZWQnIH0sXG4gICAgICBEOiB7IGlkOiAnRCcsIHZhbHVlOiBudWxsLCBkZWx0YTogbnVsbCwgc3RhdHVzOiAndW50ZXN0ZWQnIH0sXG4gICAgfTtcbiAgfVxuXG4gIGFzeW5jIGh5ZHJhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PignYmFja3NvbHZlX3ZhdWx0X3JlY29yZHMnLCBERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXc/LmhpZ2hTY29yZSkgPyBOdW1iZXIocmF3LmhpZ2hTY29yZSkgOiAwLFxuICAgICAgYmVzdFZhdWx0czogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdFZhdWx0cykgPyBOdW1iZXIocmF3LmJlc3RWYXVsdHMpIDogMCxcbiAgICAgIHRvdGFsVmF1bHRzQ3JhY2tlZDogTnVtYmVyLmlzRmluaXRlKHJhdz8udG90YWxWYXVsdHNDcmFja2VkKVxuICAgICAgICA/IE51bWJlcihyYXcudG90YWxWYXVsdHNDcmFja2VkKVxuICAgICAgICA6IDAsXG4gICAgICBtdXRlZDogQm9vbGVhbihyYXc/Lm11dGVkKSxcbiAgICB9O1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBiYWNrc29sdmVfdmF1bHRfcmVjb3Jkczoge1xuICAgICAgICAgIC4uLnRoaXMuc2F2ZURhdGEsXG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zdGF0ZS5zY29yZSksXG4gICAgICAgICAgYmVzdFZhdWx0czogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0VmF1bHRzLCB0aGlzLnN0YXRlLnZhdWx0SW5kZXgpLFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH0sXG4gICAgKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICB9XG5cbiAgc3Vic2NyaWJlKGZuOiAoKSA9PiB2b2lkKTogKCkgPT4gdm9pZCB7XG4gICAgdGhpcy5saXN0ZW5lcnMuYWRkKGZuKTtcbiAgICByZXR1cm4gKCkgPT4gdGhpcy5saXN0ZW5lcnMuZGVsZXRlKGZuKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdCgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGZuIG9mIHRoaXMubGlzdGVuZXJzKSBmbigpO1xuICB9XG5cbiAgZ2V0IGN1cnJlbnRWYXVsdCgpOiBWYXVsdFNwZWMge1xuICAgIHJldHVybiBWQVVMVFNbTWF0aC5taW4odGhpcy5zdGF0ZS52YXVsdEluZGV4LCBWQVVMVFMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgc3RhcnRIZWlzdCgpOiB2b2lkIHtcbiAgICB2YXVsdEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdmF1bHRBdWRpby5wbGF5KCd1bmxvY2snLCB7IHZvbHVtZTogMC4zNSwgcmF0ZTogMS4xNSB9KTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5jcmVhdGVJbml0aWFsU3RhdGUoKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNldHVwVmF1bHQoMCk7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwVmF1bHQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUudmF1bHRJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5jdXJyZW50VmF1bHQ7XG4gICAgdGhpcy5lbGltaW5hdGVkU2V0LmNsZWFyKCk7XG4gICAgdGhpcy5jYW5kaWRhdGVSZXN1bHRzID0gdGhpcy5jcmVhdGVFbXB0eVJlc3VsdHMoKTtcbiAgICB0aGlzLnRlc3RMb2cgPSBbXTtcbiAgICB0aGlzLmxhc3RUYXJnZXRWYWx1ZSA9IG51bGw7XG4gICAgdGhpcy5sYXN0QmFja3NvbHZlUmhzID0gbnVsbDtcbiAgICB0aGlzLmxhc3RJbnB1dExhYmVsID0gJyc7XG4gICAgdGhpcy5zdGF0ZS5wcmVjaXNpb25Cb29zdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuaGFzVGllID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS5zdXJnZVZvbHRhZ2UgPSAwO1xuXG4gICAgLy8gUmVmcmVzaCB3b3JraW5nIGNoYXJnZXMgdG8gbWF4Q2hhcmdlcyBlYWNoIHZhdWx0IChyZXNlcnZlIHN0YXlzIGJhbmtlZCEpXG4gICAgdGhpcy5zdGF0ZS5jaGFyZ2VzID0gdGhpcy5zdGF0ZS5tYXhDaGFyZ2VzO1xuXG4gICAgaWYgKHZhdWx0LnZhcmlhYmxlcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmlucHV0WCA9IHZhdWx0LnZhcmlhYmxlc1swXS5kZWZhdWx0VmFsdWU7XG4gICAgICB0aGlzLmlucHV0WSA9IHZhdWx0LnZhcmlhYmxlc1sxXT8uZGVmYXVsdFZhbHVlID8/IDM7XG4gICAgfVxuXG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IHtcbiAgICAgIHRleHQ6XG4gICAgICAgIHZhdWx0Lm1vZGUgPT09ICdwbHVnaW4nXG4gICAgICAgICAgPyAnUGljayBzbWFydCB0ZXN0IHZhbHVlcyAoYXZvaWQgMCwgMSwgb3IgXHUwMEY3MCB0cmFwcykgYW5kIGluamVjdCBzaWduYWwuJ1xuICAgICAgICAgIDogJ0JhY2tzb2x2ZSBzdHJhdGVneTogdGVzdCBtaWRkbGUgY2hvaWNlIEIgb3IgQyBmaXJzdCB0byBzcGxpdCB0aGUgZmllbGQuJyxcbiAgICAgIHRvbmU6ICduZXV0cmFsJyxcbiAgICB9O1xuICB9XG5cbiAgc2V0SW5wdXRWYXIobmFtZTogJ3gnIHwgJ3knLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUodmFsdWUpKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KC01MCwgTWF0aC5taW4oNTAsIE1hdGgucm91bmQodmFsdWUgKiAxMCkgLyAxMCkpO1xuICAgIGlmIChuYW1lID09PSAneCcpIHRoaXMuaW5wdXRYID0gY2xhbXBlZDtcbiAgICBlbHNlIHRoaXMuaW5wdXRZID0gY2xhbXBlZDtcbiAgICB0aGlzLnN0YXRlLnBsYXllciA9IHsgeDogdGhpcy5pbnB1dFgsIHk6IHRoaXMuaW5wdXRZIH07XG4gICAgdmF1bHRBdWRpby5wbGF5KCdjbGljaycsIHsgcmF0ZTogMS4wNSB9KTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIC8qKiBDb25zdW1lIDEgd29ya2luZyBjaGFyZ2UgKG9yIGRyYXcgZnJvbSBCYWNrdXAgQmF0dGVyeSByZXNlcnZlKSAqL1xuICBwcml2YXRlIGNvbnN1bWVDaGFyZ2UoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc3RhdGUuY2hhcmdlcyA+IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuY2hhcmdlcyAtPSAxO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLnJlc2VydmVDaGFyZ2VzID4gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5yZXNlcnZlQ2hhcmdlcyAtPSAxO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB7XG4gICAgICB0ZXh0OiAnTk8gVEVTVCBDSEFSR0VTIExFRlQhIENvbW1pdCB5b3VyIGJlc3QgY2FuZGlkYXRlIHRvIHVubG9jayB0aGUgdmF1bHQuJyxcbiAgICAgIHRvbmU6ICdlcnJvcicsXG4gICAgfTtcbiAgICB2YXVsdEF1ZGlvLnBsYXkoJ21pc21hdGNoJywgeyByYXRlOiAwLjkgfSk7XG4gICAgdGhpcy5lbWl0KCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgLyoqIFBsdWctSW4gTW9kZTogaW5qZWN0ICh4LCB5KSBpbnRvIHRhcmdldCBhbmQgYWxsIDQgY2FuZGlkYXRlIGZvcm1zICovXG4gIGluamVjdFRlc3QoeCA9IHRoaXMuaW5wdXRYLCB5ID0gdGhpcy5pbnB1dFkpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5jdXJyZW50VmF1bHQ7XG4gICAgaWYgKHZhdWx0Lm1vZGUgIT09ICdwbHVnaW4nIHx8ICF2YXVsdC5ldmFsVGFyZ2V0KSByZXR1cm47XG5cbiAgICB0aGlzLmlucHV0WCA9IHg7XG4gICAgdGhpcy5pbnB1dFkgPSB5O1xuICAgIHRoaXMuc3RhdGUucGxheWVyID0geyB4LCB5IH07XG5cbiAgICBpZiAoIXRoaXMuY29uc3VtZUNoYXJnZSgpKSByZXR1cm47XG5cbiAgICBjb25zdCB2YXJzID0geyB4LCB5IH07XG4gICAgY29uc3QgaGFzWSA9IHZhdWx0LnZhcmlhYmxlcy5sZW5ndGggPiAxO1xuICAgIHRoaXMubGFzdElucHV0TGFiZWwgPSBoYXNZID8gYHggPSAke2Zvcm1hdE51bSh4KX0sIHkgPSAke2Zvcm1hdE51bSh5KX1gIDogYHggPSAke2Zvcm1hdE51bSh4KX1gO1xuICAgIGNvbnN0IHRhcmdldFZhbCA9IHZhdWx0LmV2YWxUYXJnZXQodmFycyk7XG4gICAgdGhpcy5sYXN0VGFyZ2V0VmFsdWUgPSB0YXJnZXRWYWw7XG4gICAgdGhpcy5wdWxzZUZsYXNoID0gMS4wO1xuXG4gICAgLy8gQ2hlY2sgaWYgcGxheWVyIGhpdCBhIGtub3duIHRyYXAgb3IgeCA9PT0geSBvbiBtdWx0aS12YXJpYWJsZSB2YXVsdFxuICAgIGNvbnN0IGlzWmVyb09yT25lID0geCA9PT0gMCB8fCB4ID09PSAxIHx8IChoYXNZICYmICh5ID09PSAwIHx8IHkgPT09IDEpKTtcbiAgICBjb25zdCBpc0V4cGxpY2l0VHJhcCA9XG4gICAgICB2YXVsdC50cmFwVmFsdWVzLmluY2x1ZGVzKHgpIHx8IChoYXNZICYmIHZhdWx0LnRyYXBWYWx1ZXMuaW5jbHVkZXMoeSkpO1xuICAgIGNvbnN0IGlzRXF1YWxNdWx0aVZhciA9IGhhc1kgJiYgeCA9PT0geTtcblxuICAgIGlmICh0YXJnZXRWYWwgPT09IG51bGwpIHtcbiAgICAgIC8vIERpdmlzaW9uIGJ5IHplcm8gLyB1bmRlZmluZWQgdHJhcCFcbiAgICAgIHRoaXMuc3RhdGUudHJhcHNUcmlnZ2VyZWQgKz0gMTtcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrID0gMDtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB2YXVsdC5jYW5kaWRhdGVzKSB7XG4gICAgICAgIGNvbnN0IHZhbCA9IGMuZXZhbEZuID8gYy5ldmFsRm4odmFycykgOiBudWxsO1xuICAgICAgICB0aGlzLmNhbmRpZGF0ZVJlc3VsdHNbYy5pZF0gPSB7XG4gICAgICAgICAgaWQ6IGMuaWQsXG4gICAgICAgICAgdmFsdWU6IHZhbCxcbiAgICAgICAgICBkZWx0YTogbnVsbCxcbiAgICAgICAgICBzdGF0dXM6ICd1bmRlZmluZWQnLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgdGhpcy50ZXN0TG9nLnVuc2hpZnQoe1xuICAgICAgICBpbnB1dExhYmVsOiB0aGlzLmxhc3RJbnB1dExhYmVsLFxuICAgICAgICB0YXJnZXRPdXRwdXQ6IG51bGwsXG4gICAgICAgIG1hdGNoZXM6IFtdLFxuICAgICAgICB3YXNUcmFwOiB0cnVlLFxuICAgICAgICB3YXNVbmRlZmluZWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB7XG4gICAgICAgIHRleHQ6IGBUUkFQIFZBTFVFICgke3RoaXMubGFzdElucHV0TGFiZWx9KTogRGVub21pbmF0b3IgaGl0IDAgKFVOREVGSU5FRCkhIFRyeSBhIGNsZWFuIG51bWJlciBsaWtlIHggPSAke3ZhdWx0LnJlY29tbWVuZGVkVGVzdC54fS5gLFxuICAgICAgICB0b25lOiAnZXJyb3InLFxuICAgICAgfTtcbiAgICAgIHZhdWx0QXVkaW8ucGxheSgndHJhcCcpO1xuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbWF0Y2hpbmdJZHM6IENob2ljZUlkW10gPSBbXTtcbiAgICBjb25zdCBldmFsTWFwOiBSZWNvcmQ8Q2hvaWNlSWQsIG51bWJlciB8IG51bGw+ID0geyBBOiBudWxsLCBCOiBudWxsLCBDOiBudWxsLCBEOiBudWxsIH07XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdmF1bHQuY2FuZGlkYXRlcykge1xuICAgICAgY29uc3QgdmFsID0gYy5ldmFsRm4gPyBjLmV2YWxGbih2YXJzKSA6IG51bGw7XG4gICAgICBldmFsTWFwW2MuaWRdID0gdmFsO1xuICAgICAgaWYgKHZhbCAhPT0gbnVsbCAmJiBNYXRoLmFicyh2YWwgLSB0YXJnZXRWYWwpIDw9IEVQUykge1xuICAgICAgICBtYXRjaGluZ0lkcy5wdXNoKGMuaWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbGltaW5hdGVkU2V0LmFkZChjLmlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBhY3RpdmVNYXRjaGVzID0gbWF0Y2hpbmdJZHMuZmlsdGVyKChpZCkgPT4gIXRoaXMuZWxpbWluYXRlZFNldC5oYXMoaWQpKTtcbiAgICBjb25zdCBpc1RpZSA9IGFjdGl2ZU1hdGNoZXMubGVuZ3RoID4gMTtcbiAgICBjb25zdCBpc0ZhbHNlVGllVHJhcCA9IGlzVGllICYmIChpc1plcm9Pck9uZSB8fCBpc0V4cGxpY2l0VHJhcCB8fCBpc0VxdWFsTXVsdGlWYXIpO1xuICAgIHRoaXMuc3RhdGUuaGFzVGllID0gaXNUaWU7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdmF1bHQuY2FuZGlkYXRlcykge1xuICAgICAgY29uc3QgdmFsID0gZXZhbE1hcFtjLmlkXTtcbiAgICAgIGNvbnN0IGRlbHRhID0gdmFsID09PSBudWxsID8gbnVsbCA6IHZhbCAtIHRhcmdldFZhbDtcbiAgICAgIGxldCBzdGF0dXM6IENhbmRpZGF0ZUV2YWxSZXN1bHRbJ3N0YXR1cyddO1xuICAgICAgaWYgKHZhbCA9PT0gbnVsbCkge1xuICAgICAgICBzdGF0dXMgPSAndW5kZWZpbmVkJztcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5lbGltaW5hdGVkU2V0LmhhcyhjLmlkKSkge1xuICAgICAgICBzdGF0dXMgPSAnZWxpbWluYXRlZCc7XG4gICAgICB9IGVsc2UgaWYgKGlzVGllICYmIG1hdGNoaW5nSWRzLmluY2x1ZGVzKGMuaWQpKSB7XG4gICAgICAgIHN0YXR1cyA9ICdmYWxzZV90aWUnO1xuICAgICAgfSBlbHNlIGlmIChtYXRjaGluZ0lkcy5pbmNsdWRlcyhjLmlkKSkge1xuICAgICAgICBzdGF0dXMgPSAnbWF0Y2gnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3RhdHVzID0gJ2VsaW1pbmF0ZWQnO1xuICAgICAgfVxuICAgICAgdGhpcy5jYW5kaWRhdGVSZXN1bHRzW2MuaWRdID0ge1xuICAgICAgICBpZDogYy5pZCxcbiAgICAgICAgdmFsdWU6IHZhbCxcbiAgICAgICAgZGVsdGEsXG4gICAgICAgIHN0YXR1cyxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy50ZXN0TG9nLnVuc2hpZnQoe1xuICAgICAgaW5wdXRMYWJlbDogdGhpcy5sYXN0SW5wdXRMYWJlbCxcbiAgICAgIHRhcmdldE91dHB1dDogdGFyZ2V0VmFsLFxuICAgICAgbWF0Y2hlczogYWN0aXZlTWF0Y2hlcyxcbiAgICAgIHdhc1RyYXA6IGlzRmFsc2VUaWVUcmFwIHx8IGlzVGllLFxuICAgICAgd2FzVW5kZWZpbmVkOiBmYWxzZSxcbiAgICB9KTtcbiAgICBpZiAodGhpcy50ZXN0TG9nLmxlbmd0aCA+IDQpIHRoaXMudGVzdExvZy5wb3AoKTtcblxuICAgIGlmIChpc1RpZSkge1xuICAgICAgdGhpcy5zdGF0ZS50cmFwc1RyaWdnZXJlZCArPSBpc0ZhbHNlVGllVHJhcCA/IDEgOiAwO1xuICAgICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IHtcbiAgICAgICAgdGV4dDogaXNGYWxzZVRpZVRyYXBcbiAgICAgICAgICA/IGBGQUxTRSBUSUUgVFJBUCAoJHt0aGlzLmxhc3RJbnB1dExhYmVsfSkhICR7YWN0aXZlTWF0Y2hlcy5qb2luKCcgJiAnKX0gYm90aCBvdXRwdXQgJHtmb3JtYXROdW0odGFyZ2V0VmFsKX0uIFVzZSBQUkVDSVNJT04gQk9PU1Qgb3IgcGljayBhIGRpc3RpbmN0IHNtYXJ0IG51bWJlciFgXG4gICAgICAgICAgOiBgVElFIERFVEVDVEVEICgke2FjdGl2ZU1hdGNoZXMuam9pbignICYgJyl9ID0gJHtmb3JtYXROdW0odGFyZ2V0VmFsKX0pLiBBY3RpdmF0ZSBQUkVDSVNJT04gQk9PU1QgdG8gc3BvdGxpZ2h0IHRoZSBjb25mbGljdGluZyB0ZXJtIWAsXG4gICAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgIH07XG4gICAgICB2YXVsdEF1ZGlvLnBsYXkoJ3RyYXAnKTtcbiAgICB9IGVsc2UgaWYgKGFjdGl2ZU1hdGNoZXMubGVuZ3RoID09PSAxKSB7XG4gICAgICB0aGlzLnN0YXRlLnNtYXJ0VGVzdHNDb3VudCArPSAxO1xuICAgICAgaWYgKCFpc1plcm9Pck9uZSAmJiAhaXNFeHBsaWNpdFRyYXApIHtcbiAgICAgICAgdGhpcy5zdGF0ZS50cmFwc0RvZGdlZCArPSAxO1xuICAgICAgfVxuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IHtcbiAgICAgICAgdGV4dDogYFVOSVFVRSBTSUdOQUwgTE9DSyEgT25seSAke2FjdGl2ZU1hdGNoZXNbMF19IG1hdGNoZXMgdGFyZ2V0ICgke2Zvcm1hdE51bSh0YXJnZXRWYWwpfSkuIENsaWNrIFVOTE9DSyAke2FjdGl2ZU1hdGNoZXNbMF19IWAsXG4gICAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgIH07XG4gICAgICB2YXVsdEF1ZGlvLnBsYXkoJ21hdGNoJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHZhdWx0QXVkaW8ucGxheSgnaW5qZWN0Jyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICAvKiogQmFja3NvbHZlIE1vZGU6IHRlc3QgYSBzcGVjaWZpYyBhbnN3ZXIgY2hvaWNlIEEvQi9DL0QgaW50byBMSFMgPSBSSFMgKi9cbiAgdGVzdEJhY2tzb2x2ZUNob2ljZShpZDogQ2hvaWNlSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5jdXJyZW50VmF1bHQ7XG4gICAgaWYgKHZhdWx0Lm1vZGUgIT09ICdiYWNrc29sdmUnIHx8ICF2YXVsdC5ldmFsTGhzIHx8ICF2YXVsdC5ldmFsUmhzKSByZXR1cm47XG5cbiAgICBjb25zdCBjYW5kID0gdmF1bHQuY2FuZGlkYXRlcy5maW5kKChjKSA9PiBjLmlkID09PSBpZCk7XG4gICAgaWYgKCFjYW5kIHx8IGNhbmQubnVtZXJpY1ZhbHVlID09PSB1bmRlZmluZWQpIHJldHVybjtcblxuICAgIGlmICghdGhpcy5jb25zdW1lQ2hhcmdlKCkpIHJldHVybjtcblxuICAgIGNvbnN0IHggPSBjYW5kLm51bWVyaWNWYWx1ZTtcbiAgICB0aGlzLmlucHV0WCA9IHg7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIgPSB7IHgsIHk6IDAgfTtcbiAgICB0aGlzLmxhc3RJbnB1dExhYmVsID0gYENob2ljZSAke2lkfSAoeCA9ICR7eH0pYDtcbiAgICB0aGlzLnB1bHNlRmxhc2ggPSAxLjA7XG5cbiAgICBjb25zdCBsaHMgPSB2YXVsdC5ldmFsTGhzKHgpO1xuICAgIGNvbnN0IHJocyA9IHZhdWx0LmV2YWxSaHMoeCk7XG4gICAgdGhpcy5sYXN0VGFyZ2V0VmFsdWUgPSBsaHM7XG4gICAgdGhpcy5sYXN0QmFja3NvbHZlUmhzID0gcmhzO1xuXG4gICAgaWYgKGxocyA9PT0gbnVsbCB8fCByaHMgPT09IG51bGwpIHtcbiAgICAgIHRoaXMuZWxpbWluYXRlZFNldC5hZGQoaWQpO1xuICAgICAgdGhpcy5jYW5kaWRhdGVSZXN1bHRzW2lkXSA9IHtcbiAgICAgICAgaWQsXG4gICAgICAgIHZhbHVlOiBsaHMsXG4gICAgICAgIHJoc1ZhbHVlOiByaHMsXG4gICAgICAgIGRlbHRhOiBudWxsLFxuICAgICAgICBzdGF0dXM6ICd1bmRlZmluZWQnLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB7XG4gICAgICAgIHRleHQ6IGBDaG9pY2UgJHtpZH0gKHggPSAke3h9KSBpcyBVTkRFRklORUQgKFx1MDBGNzAgb3IgbmVnYXRpdmUgcmFkaWNhbCkhIEVsaW1pbmF0ZWQuYCxcbiAgICAgICAgdG9uZTogJ2Vycm9yJyxcbiAgICAgIH07XG4gICAgICB2YXVsdEF1ZGlvLnBsYXkoJ3RyYXAnKTtcbiAgICAgIHRoaXMuZW1pdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGRpZmYgPSBsaHMgLSByaHM7XG4gICAgY29uc3QgaXNFeGFjdCA9IE1hdGguYWJzKGRpZmYpIDw9IEVQUztcbiAgICBjb25zdCBpc01pZGRsZUZpcnN0ID0gdGhpcy50ZXN0TG9nLmxlbmd0aCA9PT0gMCAmJiAoaWQgPT09ICdCJyB8fCBpZCA9PT0gJ0MnKTtcblxuICAgIGlmIChpc0V4YWN0KSB7XG4gICAgICB0aGlzLnN0YXRlLnNtYXJ0VGVzdHNDb3VudCArPSAxO1xuICAgICAgaWYgKGlzTWlkZGxlRmlyc3QpIHRoaXMuc3RhdGUuc2NvcmUgKz0gNzU7XG4gICAgICB0aGlzLmNhbmRpZGF0ZVJlc3VsdHNbaWRdID0ge1xuICAgICAgICBpZCxcbiAgICAgICAgdmFsdWU6IGxocyxcbiAgICAgICAgcmhzVmFsdWU6IHJocyxcbiAgICAgICAgZGVsdGE6IDAsXG4gICAgICAgIHN0YXR1czogJ21hdGNoJyxcbiAgICAgICAgZGlyZWN0aW9uSGludDogJ2V4YWN0JyxcbiAgICAgIH07XG4gICAgICAvLyBFbGltaW5hdGUgb3RoZXJzIHZpc3VhbGx5IHNpbmNlIGV4YWN0IHJvb3QgZm91bmRcbiAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdmF1bHQuY2FuZGlkYXRlcykge1xuICAgICAgICBpZiAob3RoZXIuaWQgIT09IGlkKSB7XG4gICAgICAgICAgdGhpcy5lbGltaW5hdGVkU2V0LmFkZChvdGhlci5pZCk7XG4gICAgICAgICAgaWYgKHRoaXMuY2FuZGlkYXRlUmVzdWx0c1tvdGhlci5pZF0uc3RhdHVzID09PSAndW50ZXN0ZWQnKSB7XG4gICAgICAgICAgICB0aGlzLmNhbmRpZGF0ZVJlc3VsdHNbb3RoZXIuaWRdLnN0YXR1cyA9ICdlbGltaW5hdGVkJztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB7XG4gICAgICAgIHRleHQ6IGBFWEFDVCBCQUxBTkNFISBDaG9pY2UgJHtpZH0gKHggPSAke3h9KSBnaXZlcyAke2Zvcm1hdE51bShsaHMpfSA9ICR7Zm9ybWF0TnVtKHJocyl9LiR7aXNNaWRkbGVGaXJzdCA/ICcgKzc1IE1JRERMRS1DSE9JQ0UgQk9OVVMhJyA6ICcnfSBDbGljayBVTkxPQ0sgJHtpZH0hYCxcbiAgICAgICAgdG9uZTogJ2dvb2QnLFxuICAgICAgfTtcbiAgICAgIHZhdWx0QXVkaW8ucGxheSgnbWF0Y2gnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbGltaW5hdGVkU2V0LmFkZChpZCk7XG4gICAgICBjb25zdCBkaXJlY3Rpb25IaW50ID0gZGlmZiA8IDAgPyAndG9vX2xvdycgOiAndG9vX2hpZ2gnO1xuICAgICAgdGhpcy5jYW5kaWRhdGVSZXN1bHRzW2lkXSA9IHtcbiAgICAgICAgaWQsXG4gICAgICAgIHZhbHVlOiBsaHMsXG4gICAgICAgIHJoc1ZhbHVlOiByaHMsXG4gICAgICAgIGRlbHRhOiBkaWZmLFxuICAgICAgICBzdGF0dXM6ICdlbGltaW5hdGVkJyxcbiAgICAgICAgZGlyZWN0aW9uSGludCxcbiAgICAgIH07XG4gICAgICBjb25zdCBpc0V4dHJhbmVvdXNUcmFwID0gdmF1bHQudHJhcFZhbHVlcy5pbmNsdWRlcyh4KTtcbiAgICAgIGlmIChpc0V4dHJhbmVvdXNUcmFwKSB7XG4gICAgICAgIHRoaXMuc3RhdGUudHJhcHNEb2RnZWQgKz0gMTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB7XG4gICAgICAgIHRleHQ6IGBDaG9pY2UgJHtpZH0gKHggPSAke3h9KTogTEhTICR7Zm9ybWF0TnVtKGxocyl9IFx1MjI2MCBSSFMgJHtmb3JtYXROdW0ocmhzKX0gKCR7ZGlmZiA8IDAgPyAnTEhTIDwgUkhTJyA6ICdMSFMgPiBSSFMnfSkuJHtpc0V4dHJhbmVvdXNUcmFwID8gJyBDYXVnaHQgZXh0cmFuZW91cyBhbGdlYnJhIHRyYXAhJyA6IGlzTWlkZGxlRmlyc3QgPyAnIFNtYXJ0IG1pZGRsZSB0ZXN0XHUyMDE0bmFycm93IGRvd24hJyA6ICcnfWAsXG4gICAgICAgIHRvbmU6IGlzRXh0cmFuZW91c1RyYXAgPyAnd2FybicgOiAnbmV1dHJhbCcsXG4gICAgICB9O1xuICAgICAgdmF1bHRBdWRpby5wbGF5KCdpbmplY3QnKTtcbiAgICB9XG5cbiAgICB0aGlzLnRlc3RMb2cudW5zaGlmdCh7XG4gICAgICBpbnB1dExhYmVsOiBgJHtpZH06IHg9JHt4fWAsXG4gICAgICB0YXJnZXRPdXRwdXQ6IGxocyxcbiAgICAgIG1hdGNoZXM6IGlzRXhhY3QgPyBbaWRdIDogW10sXG4gICAgICB3YXNUcmFwOiBmYWxzZSxcbiAgICAgIHdhc1VuZGVmaW5lZDogZmFsc2UsXG4gICAgfSk7XG4gICAgaWYgKHRoaXMudGVzdExvZy5sZW5ndGggPiA0KSB0aGlzLnRlc3RMb2cucG9wKCk7XG5cbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIC8qKiBQcmVjaXNpb24gQm9vc3Q6IGhpZ2hsaWdodHMgdGhlIGNvbmZsaWN0aW5nIHZhcmlhYmxlIHRlcm0gYW5kIHJlY29tbWVuZHMgYSBzbWFydCBudW1iZXIgKi9cbiAgYWN0aXZhdGVQcmVjaXNpb25Cb29zdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnByZWNpc2lvbkJvb3N0QWN0aXZlKSByZXR1cm47XG5cbiAgICBjb25zdCB2YXVsdCA9IHRoaXMuY3VycmVudFZhdWx0O1xuICAgIHRoaXMuc3RhdGUucHJlY2lzaW9uQm9vc3RBY3RpdmUgPSB0cnVlO1xuICAgIC8vIFByZS1maWxsIHJlY29tbWVuZGVkIHNtYXJ0IG51bWJlciBmb3IgY29udmVuaWVuY2VcbiAgICB0aGlzLmlucHV0WCA9IHZhdWx0LnJlY29tbWVuZGVkVGVzdC54O1xuICAgIGlmICh2YXVsdC5yZWNvbW1lbmRlZFRlc3QueSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLmlucHV0WSA9IHZhdWx0LnJlY29tbWVuZGVkVGVzdC55O1xuICAgIH1cbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyID0ge1xuICAgICAgdGV4dDogYFBSRUNJU0lPTiBCT09TVDogJHt2YXVsdC5wcmVjaXNpb25IaW50fWAsXG4gICAgICB0b25lOiAnd2FybicsXG4gICAgfTtcbiAgICB2YXVsdEF1ZGlvLnBsYXkoJ2Jvb3N0Jyk7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICAvKiogU3VyZ2UgQ2FwYWNpdG9yIFBvd2VyLUNoZWNrOiB1c2VzIGhhcnZlc3RlZCB2b2x0YWdlIGVuZXJneSB0byBlbGltaW5hdGUgMiB3cm9uZyBjYW5kaWRhdGVzIGZvciBmcmVlICovXG4gIGFjdGl2YXRlUG93ZXJDaGVjaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnBlcmtzLmNhcGFjaXRvciA8PSAwIHx8IHRoaXMuc3RhdGUuY2FwYWNpdG9yRW5lcmd5IDwgMTAwKSByZXR1cm47XG5cbiAgICBjb25zdCB2YXVsdCA9IHRoaXMuY3VycmVudFZhdWx0O1xuICAgIGNvbnN0IHdyb25nUmVtYWluaW5nID0gdmF1bHQuY2FuZGlkYXRlc1xuICAgICAgLm1hcCgoYykgPT4gYy5pZClcbiAgICAgIC5maWx0ZXIoKGlkKSA9PiBpZCAhPT0gdmF1bHQuY29ycmVjdElkICYmICF0aGlzLmVsaW1pbmF0ZWRTZXQuaGFzKGlkKSk7XG5cbiAgICBjb25zdCB0b0VsaW1pbmF0ZSA9IHdyb25nUmVtYWluaW5nLnNsaWNlKDAsIDIpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgdG9FbGltaW5hdGUpIHtcbiAgICAgIHRoaXMuZWxpbWluYXRlZFNldC5hZGQoaWQpO1xuICAgICAgdGhpcy5jYW5kaWRhdGVSZXN1bHRzW2lkXSA9IHtcbiAgICAgICAgLi4udGhpcy5jYW5kaWRhdGVSZXN1bHRzW2lkXSxcbiAgICAgICAgc3RhdHVzOiAnZWxpbWluYXRlZCcsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGUuY2FwYWNpdG9yRW5lcmd5ID0gMDtcbiAgICB0aGlzLnB1bHNlRmxhc2ggPSAxLjA7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IHtcbiAgICAgIHRleHQ6IGBTVVJHRSBQT1dFUi1DSEVDSyEgRWxpbWluYXRlZCAke3RvRWxpbWluYXRlLmpvaW4oJyAmICcpfSB1c2luZyBoYXJ2ZXN0ZWQgdm9sdGFnZSFgLFxuICAgICAgdG9uZTogJ2dvb2QnLFxuICAgIH07XG4gICAgdmF1bHRBdWRpby5wbGF5KCdib29zdCcsIHsgcmF0ZTogMS4yNSB9KTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIC8qKiBDb21taXQgYSBjYW5kaWRhdGUgdG8gdW5sb2NrIHRoZSB2YXVsdCAqL1xuICBjb21taXRDaG9pY2UoaWQ6IENob2ljZUlkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCB2YXVsdCA9IHRoaXMuY3VycmVudFZhdWx0O1xuXG4gICAgaWYgKGlkID09PSB2YXVsdC5jb3JyZWN0SWQpIHtcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrICs9IDE7XG4gICAgICBjb25zdCBiYXNlUG9pbnRzID0gMjUwICsgdmF1bHQuZGlmZmljdWx0eSAqIDEwMDtcbiAgICAgIGNvbnN0IHN0cmVha0JvbnVzID0gdGhpcy5zdGF0ZS5zdHJlYWsgKiA1MDtcbiAgICAgIGNvbnN0IGNoYXJnZUJvbnVzID0gdGhpcy5zdGF0ZS5jaGFyZ2VzICogMjU7XG4gICAgICBjb25zdCBlYXJuZWQgPSBiYXNlUG9pbnRzICsgc3RyZWFrQm9udXMgKyBjaGFyZ2VCb251cztcblxuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBlYXJuZWQ7XG4gICAgICB0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1pbihcbiAgICAgICAgdGhpcy5zdGF0ZS5tYXhUaW1lLFxuICAgICAgICB0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgKyB2YXVsdC50aW1lQm9udXMsXG4gICAgICApO1xuICAgICAgdGhpcy51bmxvY2tCdXJzdCA9IDEuMDtcblxuICAgICAgdGhpcy5sYXN0VW5sb2NrU3VtbWFyeSA9IHtcbiAgICAgICAgdmF1bHRDb2RlOiB2YXVsdC5jb2RlLFxuICAgICAgICB2YXVsdFRpdGxlOiB2YXVsdC50aXRsZSxcbiAgICAgICAgcG9pbnRzRWFybmVkOiBlYXJuZWQsXG4gICAgICAgIHRpbWVCb251czogdmF1bHQudGltZUJvbnVzLFxuICAgICAgICB3YXNDbGVhbjogdGhpcy50ZXN0TG9nLmxlbmd0aCA+IDAgJiYgIXRoaXMudGVzdExvZy5zb21lKCh0KSA9PiB0Lndhc1RyYXApLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5zYXZlRGF0YS50b3RhbFZhdWx0c0NyYWNrZWQgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc3RhdGUuc2NvcmUpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0VmF1bHRzID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0VmF1bHRzLCB0aGlzLnN0YXRlLnZhdWx0SW5kZXggKyAxKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdiYWNrc29sdmVfdmF1bHRfcmVjb3JkcycsIHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgICB2YXVsdEF1ZGlvLnBsYXkoJ3VubG9jaycpO1xuXG4gICAgICBpZiAodGhpcy5zdGF0ZS52YXVsdEluZGV4ICsgMSA+PSBWQVVMVFMubGVuZ3RoKSB7XG4gICAgICAgIC8vIEZpbmFsIHZpY3RvcnkhXG4gICAgICAgIHRoaXMuc3RhdGUudmF1bHRJbmRleCA9IFZBVUxUUy5sZW5ndGg7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgKiA1KTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKCdiYWNrc29sdmVfdmF1bHRfcmVjb3JkcycsIHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BlcmsnO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFdyb25nIGNvbW1pdCBwZW5hbHR5OiB2b2x0YWdlIHNwaWtlICsgdGltZSBwZW5hbHR5ICsgbGlmZSBoaXRcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc3RhdGUubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmxpdmVzIC0gMSk7XG4gICAgICB0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgLSAxMik7XG4gICAgICB0aGlzLmVsaW1pbmF0ZWRTZXQuYWRkKGlkKTtcbiAgICAgIHRoaXMuY2FuZGlkYXRlUmVzdWx0c1tpZF0gPSB7XG4gICAgICAgIC4uLnRoaXMuY2FuZGlkYXRlUmVzdWx0c1tpZF0sXG4gICAgICAgIHN0YXR1czogJ2VsaW1pbmF0ZWQnLFxuICAgICAgfTtcbiAgICAgIHRoaXMubWlzbWF0Y2hTaGFrZSA9IDEuMDtcbiAgICAgIHZhdWx0QXVkaW8ucGxheSgnbWlzbWF0Y2gnKTtcblxuICAgICAgaWYgKHRoaXMuc3RhdGUubGl2ZXMgPD0gMCB8fCB0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IHtcbiAgICAgICAgICB0ZXh0OiBgTE9DS09VVCBGQVVMVCEgQ2hvaWNlICR7aWR9IGZhaWxlZCB2ZXJpZmljYXRpb24gKFx1MjIxMjEycywgXHUyMjEyMSBzaGllbGQpLiBWZXJpZnkgd2l0aCBhIHNtYXJ0IHRlc3QgdmFsdWUgZmlyc3QhYCxcbiAgICAgICAgICB0b25lOiAnZXJyb3InLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmVtaXQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvKiogQmV0d2Vlbi1yb3VuZCBwZXJrIHNlbGVjdGlvbiAqL1xuICBzZWxlY3RQZXJrKHBlcms6IFBlcmtJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BlcmsnKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRlLnBlcmtzW3BlcmtdICs9IDE7XG4gICAgaWYgKHBlcmsgPT09ICdiYXR0ZXJ5Jykge1xuICAgICAgdGhpcy5zdGF0ZS5yZXNlcnZlQ2hhcmdlcyArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5tYXhDaGFyZ2VzID0gTWF0aC5taW4oNywgdGhpcy5zdGF0ZS5tYXhDaGFyZ2VzICsgMSk7XG4gICAgfSBlbHNlIGlmIChwZXJrID09PSAnY2FwYWNpdG9yJykge1xuICAgICAgdGhpcy5zdGF0ZS5jYXBhY2l0b3JFbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdGUuY2FwYWNpdG9yRW5lcmd5ICsgNTApO1xuICAgIH1cblxuICAgIHZhdWx0QXVkaW8ucGxheSgncGVyaycpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2V0dXBWYXVsdCh0aGlzLnN0YXRlLnZhdWx0SW5kZXggKyAxKTtcbiAgICB0aGlzLmVtaXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmJlc3RWYXVsdHMgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RWYXVsdHMsIHRoaXMuc3RhdGUudmF1bHRJbmRleCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2JhY2tzb2x2ZV92YXVsdF9yZWNvcmRzJywgdGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5lbWl0KCk7XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHN0ZXAgKGNhbGxlZCBieSByQUYgYW5kIHdpbmRvdy5nYW1lLnNpbSkgKi9cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICAvLyBEZWNheSBWRlggcHVsc2VzIHNtb290aGx5IGV2ZW4gb3V0c2lkZSBwbGF5aW5nXG4gICAgaWYgKHRoaXMucHVsc2VGbGFzaCA+IDApIHRoaXMucHVsc2VGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMucHVsc2VGbGFzaCAtIGR0ICogMi4yKTtcbiAgICBpZiAodGhpcy51bmxvY2tCdXJzdCA+IDApIHRoaXMudW5sb2NrQnVyc3QgPSBNYXRoLm1heCgwLCB0aGlzLnVubG9ja0J1cnN0IC0gZHQgKiAxLjQpO1xuICAgIGlmICh0aGlzLm1pc21hdGNoU2hha2UgPiAwKSB0aGlzLm1pc21hdGNoU2hha2UgPSBNYXRoLm1heCgwLCB0aGlzLm1pc21hdGNoU2hha2UgLSBkdCAqIDMuMik7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gU2VjdGlvbiBwYWNlIHRpbWVyXG4gICAgdGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nIC0gZHQpO1xuICAgIGlmICh0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBMb2NrZG93biBTdXJnZSB2b2x0YWdlIGJ1aWxkdXA6IHNsb3dseSBkcmFpbnMgYSB3b3JraW5nIHRlc3QgY2hhcmdlIHdoZW4gZnVsbFxuICAgIGNvbnN0IHN0YWJpbGl6ZXJNdWx0ID0gTWF0aC5wb3coMC43MiwgdGhpcy5zdGF0ZS5wZXJrcy5zdGFiaWxpemVyKTtcbiAgICBjb25zdCBkaWZmaWN1bHR5UmF0ZSA9IDQuNiArIHRoaXMuY3VycmVudFZhdWx0LmRpZmZpY3VsdHkgKiAxLjQ7IC8vICUgcGVyIHNlY29uZFxuICAgIGNvbnN0IGRlbHRhVm9sdGFnZSA9IGRpZmZpY3VsdHlSYXRlICogc3RhYmlsaXplck11bHQgKiBkdDtcbiAgICB0aGlzLnN0YXRlLnN1cmdlVm9sdGFnZSArPSBkZWx0YVZvbHRhZ2U7XG5cbiAgICAvLyBTdXJnZSBDYXBhY2l0b3IgaGFydmVzdHMgZHJhaW5lZCBlbmVyZ3khXG4gICAgaWYgKHRoaXMuc3RhdGUucGVya3MuY2FwYWNpdG9yID4gMCAmJiB0aGlzLnN0YXRlLmNhcGFjaXRvckVuZXJneSA8IDEwMCkge1xuICAgICAgY29uc3QgaGFydmVzdFJhdGUgPSAoMS4xNSArIHRoaXMuc3RhdGUucGVya3MuY2FwYWNpdG9yICogMC40NSkgKiBkZWx0YVZvbHRhZ2U7XG4gICAgICB0aGlzLnN0YXRlLmNhcGFjaXRvckVuZXJneSA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS5jYXBhY2l0b3JFbmVyZ3kgKyBoYXJ2ZXN0UmF0ZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUuc3VyZ2VWb2x0YWdlID49IDEwMCkge1xuICAgICAgdGhpcy5zdGF0ZS5zdXJnZVZvbHRhZ2UgLT0gMTAwO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuY2hhcmdlcyA+IDEpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5jaGFyZ2VzIC09IDE7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB7XG4gICAgICAgICAgdGV4dDogJ0xPQ0tET1dOIFNVUkdFISBSaXNpbmcgdm9sdGFnZSBkcmFpbmVkIDEgd29ya2luZyB0ZXN0IGNoYXJnZS4nLFxuICAgICAgICAgIHRvbmU6ICd3YXJuJyxcbiAgICAgICAgfTtcbiAgICAgICAgdmF1bHRBdWRpby5wbGF5KCdzdXJnZScpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnJlc2VydmVDaGFyZ2VzID4gMCkge1xuICAgICAgICB0aGlzLnN0YXRlLnJlc2VydmVDaGFyZ2VzIC09IDE7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSB7XG4gICAgICAgICAgdGV4dDogJ0JBQ0tVUCBCQVRURVJZIEFCU09SQkVEIFNVUkdFISBSZXNlcnZlIGNlbGwgcHJvdGVjdGVkIHlvdXIgd29ya2luZyBjaGFyZ2UuJyxcbiAgICAgICAgICB0b25lOiAnbmV1dHJhbCcsXG4gICAgICAgIH07XG4gICAgICAgIHZhdWx0QXVkaW8ucGxheSgnc3VyZ2UnLCB7IHJhdGU6IDEuMjUgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoKTtcbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIExpdmUgNjAgRlBTIER1YWwtV2F2ZWZvcm0gT3NjaWxsb3Njb3BlICYgVmF1bHQgR3JpZCBDYW52YXMgUmVuZGVyZXIuXG4gKiBSZW5kZXJzIHRoZSBkZWVwIHNsYXRlIHRlY2huaWNhbCBncmlkLCBsaXZlIGFtYmVyIHZzLiBjeWFuIGR1YWwgd2F2ZWZvcm1zLFxuICogbG9ja2Rvd24gc3VyZ2Ugdm9sdGFnZSBhcmNzLCBhbmQgY2VsZWJyYXRvcnkgdmF1bHQtdW5sb2NrIHNob2Nrd2F2ZXMuXG4gKi9cblxuZXhwb3J0IGludGVyZmFjZSBXYXZlZm9ybVRlbGVtZXRyeSB7XG4gIHNjcmVlbjogc3RyaW5nO1xuICB0YXJnZXROb3JtYWxpemVkOiBudW1iZXI7ICAgICAgLy8gLTEuLjFcbiAgY2FuZGlkYXRlTm9ybWFsaXplZDogbnVtYmVyOyAgIC8vIC0xLi4xXG4gIG1hdGNoTG9ja2VkOiBib29sZWFuO1xuICB0cmFwQWN0aXZlOiBib29sZWFuO1xuICBzdXJnZVJhdGlvOiBudW1iZXI7ICAgICAgICAgICAgLy8gMC4uMVxuICBwdWxzZUZsYXNoOiBudW1iZXI7ICAgICAgICAgICAgLy8gMC4uMSBkZWNheXMgb3ZlciB0aW1lXG4gIHVubG9ja0J1cnN0OiBudW1iZXI7ICAgICAgICAgICAvLyAwLi4xIGRlY2F5cyBvdmVyIHRpbWVcbiAgbWlzbWF0Y2hTaGFrZTogbnVtYmVyOyAgICAgICAgIC8vIDAuLjEgZGVjYXlzIG92ZXIgdGltZVxufVxuXG5leHBvcnQgY2xhc3MgV2F2ZWZvcm1CYWNrZHJvcCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlciwgdGVsZW1ldHJ5OiBXYXZlZm9ybVRlbGVtZXRyeSk6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gU3VidGxlIHNjcmVlbiBzaGFrZSBvbiB3cm9uZyBjb21taXRcbiAgICBpZiAodGVsZW1ldHJ5Lm1pc21hdGNoU2hha2UgPiAwLjAxKSB7XG4gICAgICBjb25zdCBtYWcgPSB0ZWxlbWV0cnkubWlzbWF0Y2hTaGFrZSAqIDY7XG4gICAgICBjb25zdCBzeCA9IE1hdGguc2luKHRoaXMudGltZSAqIDU1KSAqIG1hZztcbiAgICAgIGNvbnN0IHN5ID0gTWF0aC5jb3ModGhpcy50aW1lICogNDcpICogbWFnICogMC42O1xuICAgICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgIH1cblxuICAgIC8vIERlZXAgc2xhdGUgZ3JhZGllbnQgYmFja2Ryb3BcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzA3MEMxNycpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwQjEyMjInKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDkwRjFEJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgdGVjaG5pY2FsIG9zY2lsbG9zY29wZSBncmlkXG4gICAgY29uc3QgZ3JpZFN0ZXAgPSB3IDwgNjQwID8gMzIgOiA0NDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MSwgNjUsIDg1LCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAodGhpcy50aW1lICogOCkgJSBncmlkU3RlcDsgeCA8IHc7IHggKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGg7IHkgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDZW50ZXIgaG9yaXpvbiBheGlzXG4gICAgY29uc3QgY2VudGVyWSA9IHRlbGVtZXRyeS5zY3JlZW4gPT09ICd0aXRsZScgPyBoICogMC41MiA6IGggKiAwLjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGNlbnRlclkpO1xuICAgIGN0eC5saW5lVG8odywgY2VudGVyWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQW1iaWVudCB2YXVsdCBsb2NrIHJpbmcgYmVoaW5kIHRpdGxlIG9yIHVubG9jayBidXJzdFxuICAgIGNvbnN0IHJpbmdSYWRpdXMgPSBNYXRoLm1pbih3LCBoKSAqICh0ZWxlbWV0cnkuc2NyZWVuID09PSAndGl0bGUnID8gMC4zNCA6IDAuMzgpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh3ICogMC41LCBjZW50ZXJZKTtcbiAgICBjdHgucm90YXRlKHRoaXMudGltZSAqIDAuMTQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRlbGVtZXRyeS5tYXRjaExvY2tlZFxuICAgICAgPyAncmdiYSgxNiwgMTg1LCAxMjksIDAuMjIpJ1xuICAgICAgOiAncmdiYSg2LCAxODIsIDIxMiwgMC4xMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMTQsIDEwXSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgcmluZ1JhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5yb3RhdGUoLXRoaXMudGltZSAqIDAuMjgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCAxNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHJpbmdSYWRpdXMgKiAwLjg0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIER1YWwtV2F2ZWZvcm0gT3NjaWxsb3Njb3BlIEN1cnZlcyAoQW1iZXIgVGFyZ2V0IHZzIEN5YW4gQ2FuZGlkYXRlKVxuICAgIGNvbnN0IGlzVGl0bGUgPSB0ZWxlbWV0cnkuc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGJhc2VBbXAgPSBpc1RpdGxlID8gTWF0aC5taW4oaCAqIDAuMTQsIDc4KSA6IE1hdGgubWluKGggKiAwLjA5LCA1Mik7XG4gICAgY29uc3QgZnJlcUEgPSBpc1RpdGxlID8gMC4wMTEgOiAwLjAxMiArIE1hdGguYWJzKHRlbGVtZXRyeS50YXJnZXROb3JtYWxpemVkKSAqIDAuMDA4O1xuICAgIGNvbnN0IGZyZXFCID0gaXNUaXRsZVxuICAgICAgPyAwLjAxMSArIE1hdGguc2luKHRoaXMudGltZSAqIDAuNCkgKiAwLjAwMlxuICAgICAgOiB0ZWxlbWV0cnkubWF0Y2hMb2NrZWRcbiAgICAgICAgPyBmcmVxQVxuICAgICAgICA6IDAuMDE1ICsgTWF0aC5hYnModGVsZW1ldHJ5LmNhbmRpZGF0ZU5vcm1hbGl6ZWQpICogMC4wMDk7XG4gICAgY29uc3QgcGhhc2VTaGlmdCA9IGlzVGl0bGVcbiAgICAgID8gTWF0aC5zaW4odGhpcy50aW1lICogMC42NSkgKiAxLjFcbiAgICAgIDogdGVsZW1ldHJ5Lm1hdGNoTG9ja2VkXG4gICAgICAgID8gMFxuICAgICAgICA6IDEuMzUgKyAodGVsZW1ldHJ5LmNhbmRpZGF0ZU5vcm1hbGl6ZWQgLSB0ZWxlbWV0cnkudGFyZ2V0Tm9ybWFsaXplZCkgKiAxLjQ7XG5cbiAgICBjb25zdCB3YXZlQWxwaGEgPSBpc1RpdGxlID8gMC42MiA6IDAuMjYgKyB0ZWxlbWV0cnkucHVsc2VGbGFzaCAqIDAuMzg7XG5cbiAgICAvLyBUYXJnZXQgV2F2ZWZvcm0gKEFtYmVyICNGNTlFMEIpXG4gICAgdGhpcy5kcmF3V2F2ZShcbiAgICAgIGN0eCxcbiAgICAgIHcsXG4gICAgICBjZW50ZXJZLFxuICAgICAgYmFzZUFtcCAqICgwLjc1ICsgTWF0aC5hYnModGVsZW1ldHJ5LnRhcmdldE5vcm1hbGl6ZWQpICogMC4zNSksXG4gICAgICBmcmVxQSxcbiAgICAgIHRoaXMudGltZSAqIDIuMSxcbiAgICAgIGByZ2JhKDI0NSwgMTU4LCAxMSwgJHt3YXZlQWxwaGEudG9GaXhlZCgzKX0pYCxcbiAgICAgIGlzVGl0bGUgPyAyLjggOiAyLjEsXG4gICAgKTtcblxuICAgIC8vIENhbmRpZGF0ZSBXYXZlZm9ybSAoQ3lhbiAjMDZCNkQ0IG9yIEVtZXJhbGQgd2hlbiBwaGFzZS1sb2NrZWQpXG4gICAgY29uc3QgY2FuZENvbG9yID0gdGVsZW1ldHJ5LnRyYXBBY3RpdmVcbiAgICAgID8gYHJnYmEoMjQ0LCA2MywgOTQsICR7KHdhdmVBbHBoYSArIDAuMSkudG9GaXhlZCgzKX0pYFxuICAgICAgOiB0ZWxlbWV0cnkubWF0Y2hMb2NrZWRcbiAgICAgICAgPyBgcmdiYSgxNiwgMTg1LCAxMjksICR7KHdhdmVBbHBoYSArIDAuMTUpLnRvRml4ZWQoMyl9KWBcbiAgICAgICAgOiBgcmdiYSg2LCAxODIsIDIxMiwgJHt3YXZlQWxwaGEudG9GaXhlZCgzKX0pYDtcblxuICAgIHRoaXMuZHJhd1dhdmUoXG4gICAgICBjdHgsXG4gICAgICB3LFxuICAgICAgY2VudGVyWSxcbiAgICAgIGJhc2VBbXAgKiAoMC43NSArIE1hdGguYWJzKHRlbGVtZXRyeS5jYW5kaWRhdGVOb3JtYWxpemVkKSAqIDAuMzUpLFxuICAgICAgZnJlcUIsXG4gICAgICB0aGlzLnRpbWUgKiAyLjEgKyBwaGFzZVNoaWZ0LFxuICAgICAgY2FuZENvbG9yLFxuICAgICAgaXNUaXRsZSA/IDIuNiA6IDIuMCxcbiAgICApO1xuXG4gICAgLy8gTG9ja2Rvd24gU3VyZ2UgZWRnZSB2b2x0YWdlIGdsb3cgd2hlbiBzdXJnZVJhdGlvID4gMC42XG4gICAgaWYgKHRlbGVtZXRyeS5zdXJnZVJhdGlvID4gMC41NSAmJiB0ZWxlbWV0cnkuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9ICgodGVsZW1ldHJ5LnN1cmdlUmF0aW8gLSAwLjU1KSAvIDAuNDUpICogKDAuMTIgKyAwLjA4ICogTWF0aC5zaW4odGhpcy50aW1lICogMTIpKTtcbiAgICAgIGNvbnN0IGVkZ2VHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWluKHcsIGgpICogMC4zLCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuNzIpO1xuICAgICAgZWRnZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0NCwgNjMsIDk0LCAwKScpO1xuICAgICAgZWRnZUdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI0NCwgNjMsIDk0LCAke2ludGVuc2l0eS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBlZGdlR3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2sgc2hvY2t3YXZlIGJ1cnN0XG4gICAgaWYgKHRlbGVtZXRyeS51bmxvY2tCdXJzdCA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIHRlbGVtZXRyeS51bmxvY2tCdXJzdDtcbiAgICAgIGNvbnN0IHIgPSBwcm9ncmVzcyAqIE1hdGgubWF4KHcsIGgpICogMC42NTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDE2LCAxODUsIDEyOSwgJHsodGVsZW1ldHJ5LnVubG9ja0J1cnN0ICogMC43KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQgKiB0ZWxlbWV0cnkudW5sb2NrQnVyc3QgKyAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh3ICogMC41LCBjZW50ZXJZLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dhdmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGNlbnRlclk6IG51bWJlcixcbiAgICBhbXA6IG51bWJlcixcbiAgICBmcmVxOiBudW1iZXIsXG4gICAgcGhhc2U6IG51bWJlcixcbiAgICBzdHJva2VTdHlsZTogc3RyaW5nLFxuICAgIGxpbmVXaWR0aDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZVN0eWxlO1xuICAgIGN0eC5saW5lV2lkdGggPSBsaW5lV2lkdGg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHN0ZXAgPSB3ID4gOTAwID8gOCA6IDY7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSBzdGVwKSB7XG4gICAgICBjb25zdCBub3JtID0geCAvIHc7XG4gICAgICBjb25zdCBlbnZlbG9wZSA9IE1hdGguc2luKG5vcm0gKiBNYXRoLlBJKTtcbiAgICAgIGNvbnN0IHkgPVxuICAgICAgICBjZW50ZXJZICtcbiAgICAgICAgKE1hdGguc2luKHggKiBmcmVxICsgcGhhc2UpICogMC42OCArIE1hdGguc2luKHggKiBmcmVxICogMi4xIC0gcGhhc2UgKiAwLjcpICogMC4zMikgKlxuICAgICAgICAgIGFtcCAqXG4gICAgICAgICAgZW52ZWxvcGU7XG4gICAgICBpZiAoeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cblxuLyoqXG4gKiBEcmF3cyBhIGNyaXNwIGlubGluZSBkdWFsLXdhdmVmb3JtIG1pbmktZ2F1Z2UgaW5zaWRlIGEgY2FuZGlkYXRlIGNhcmQgb3IgdGFyZ2V0IHJlYWRvdXQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3TWluaUdhdWdlKFxuICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICB0YXJnZXRWYWw6IG51bWJlciB8IG51bGwsXG4gIGNhbmRWYWw6IG51bWJlciB8IG51bGwsXG4gIHN0YXR1czogc3RyaW5nLFxuICB0aW1lUGhhc2U6IG51bWJlcixcbik6IHZvaWQge1xuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcbiAgY29uc3QgdyA9IGNhbnZhcy53aWR0aDtcbiAgY29uc3QgaCA9IGNhbnZhcy5oZWlnaHQ7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgLy8gTWlkbGluZVxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjE2KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oMCwgaCAvIDIpO1xuICBjdHgubGluZVRvKHcsIGggLyAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGlmICh0YXJnZXRWYWwgPT09IG51bGwgJiYgY2FuZFZhbCA9PT0gbnVsbCkge1xuICAgIC8vIElkbGUgc2Nhbm5pbmcgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEwMCwgMTE2LCAxMzksIDAuNCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDQpIHtcbiAgICAgIGNvbnN0IHkgPSBoIC8gMiArIE1hdGguc2luKHggKiAwLjA4ICsgdGltZVBoYXNlICogMikgKiAzO1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBjb25zdCBtYXhBYnMgPSBNYXRoLm1heCgxLCBNYXRoLmFicyh0YXJnZXRWYWwgPz8gMCksIE1hdGguYWJzKGNhbmRWYWwgPz8gMCkpO1xuICBjb25zdCBtaW5BbXAgPSBoICogMC4xNDtcbiAgY29uc3QgdEFtcCA9IHRhcmdldFZhbCA9PT0gbnVsbCA/IG1pbkFtcCA6IE1hdGgubWF4KG1pbkFtcCwgTWF0aC5taW4oMSwgTWF0aC5hYnModGFyZ2V0VmFsKSAvIG1heEFicykgKiAoaCAqIDAuMzYpKTtcbiAgY29uc3QgY0FtcCA9IGNhbmRWYWwgPT09IG51bGwgPyBtaW5BbXAgOiBNYXRoLm1heChtaW5BbXAsIE1hdGgubWluKDEsIE1hdGguYWJzKGNhbmRWYWwpIC8gbWF4QWJzKSAqIChoICogMC4zNikpO1xuICBjb25zdCB0U2lnbiA9IHRhcmdldFZhbCAhPT0gbnVsbCAmJiB0YXJnZXRWYWwgPCAwID8gLTEgOiAxO1xuICBjb25zdCBjU2lnbiA9IGNhbmRWYWwgIT09IG51bGwgJiYgY2FuZFZhbCA8IDAgPyAtMSA6IDE7XG5cbiAgLy8gVGFyZ2V0IGFtYmVyIHdhdmVcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyNGNTlFMEInO1xuICBjdHgubGluZVdpZHRoID0gMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDMpIHtcbiAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoeCAvIHcpICogTWF0aC5QSSk7XG4gICAgY29uc3QgeSA9IGggLyAyIC0gdFNpZ24gKiBNYXRoLnNpbih4ICogMC4wOSArIHRpbWVQaGFzZSAqIDIuNSkgKiB0QW1wICogZW52O1xuICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gQ2FuZGlkYXRlIGN5YW4vZW1lcmFsZC9yb3NlIHdhdmVcbiAgY29uc3QgY0NvbG9yID1cbiAgICBzdGF0dXMgPT09ICdtYXRjaCdcbiAgICAgID8gJyMxMEI5ODEnXG4gICAgICA6IHN0YXR1cyA9PT0gJ2ZhbHNlX3RpZSdcbiAgICAgICAgPyAnI0Y0M0Y1RSdcbiAgICAgICAgOiBzdGF0dXMgPT09ICdlbGltaW5hdGVkJyB8fCBzdGF0dXMgPT09ICd1bmRlZmluZWQnXG4gICAgICAgICAgPyAncmdiYSgyNDQsIDYzLCA5NCwgMC42NSknXG4gICAgICAgICAgOiAnIzA2QjZENCc7XG5cbiAgY29uc3QgcGhhc2VPZmZzZXQgPSBzdGF0dXMgPT09ICdtYXRjaCcgfHwgc3RhdHVzID09PSAnZmFsc2VfdGllJyA/IDAgOiAxLjU7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGNDb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAzKSB7XG4gICAgY29uc3QgZW52ID0gTWF0aC5zaW4oKHggLyB3KSAqIE1hdGguUEkpO1xuICAgIGNvbnN0IHkgPSBoIC8gMiAtIGNTaWduICogTWF0aC5zaW4oeCAqIDAuMDkgKyB0aW1lUGhhc2UgKiAyLjUgKyBwaGFzZU9mZnNldCkgKiBjQW1wICogZW52O1xuICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBjdHguc3Ryb2tlKCk7XG59XG4iLCAiaW1wb3J0IHsgVmF1bHRFbmdpbmUsIGZvcm1hdE51bSB9IGZyb20gJy4vZW5naW5lJztcbmltcG9ydCB7IFdhdmVmb3JtQmFja2Ryb3AsIGRyYXdNaW5pR2F1Z2UgfSBmcm9tICcuL3dhdmVmb3JtQ2FudmFzJztcbmltcG9ydCB7IHZhdWx0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgQ2hvaWNlSWQsIFBlcmtJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHN0clxuICAgIC5yZXBsYWNlKC8mL2csICcmYW1wOycpXG4gICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7Jyk7XG59XG5cbmZ1bmN0aW9uIGhpZ2hsaWdodFRlcm0oZXhwcjogc3RyaW5nLCB0ZXJtOiBzdHJpbmcsIGFjdGl2ZTogYm9vbGVhbik6IHN0cmluZyB7XG4gIGNvbnN0IHNhZmVFeHByID0gZXNjYXBlSHRtbChleHByKTtcbiAgaWYgKCFhY3RpdmUgfHwgIXRlcm0pIHJldHVybiBzYWZlRXhwcjtcbiAgY29uc3Qgc2FmZVRlcm0gPSBlc2NhcGVIdG1sKHRlcm0pO1xuICBjb25zdCBpZHggPSBzYWZlRXhwci5pbmRleE9mKHNhZmVUZXJtKTtcbiAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBzYWZlRXhwcjtcbiAgcmV0dXJuIChcbiAgICBzYWZlRXhwci5zbGljZSgwLCBpZHgpICtcbiAgICBgPHNwYW4gY2xhc3M9XCJjb25mbGljdC1tYXJrXCI+JHtzYWZlVGVybX08L3NwYW4+YCArXG4gICAgc2FmZUV4cHIuc2xpY2UoaWR4ICsgc2FmZVRlcm0ubGVuZ3RoKVxuICApO1xufVxuXG5mdW5jdGlvbiBmb3JtYXRUaW1lKHNlYzogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGguY2VpbChzZWMpKTtcbiAgY29uc3QgbSA9IE1hdGguZmxvb3IoY2xhbXBlZCAvIDYwKTtcbiAgY29uc3QgcyA9IGNsYW1wZWQgJSA2MDtcbiAgcmV0dXJuIGAke1N0cmluZyhtKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG59XG5cbmNsYXNzIEJhY2tzb2x2ZVZhdWx0QXBwIHtcbiAgcHJpdmF0ZSBlbmdpbmUgPSBuZXcgVmF1bHRFbmdpbmUoKTtcbiAgcHJpdmF0ZSBiYWNrZHJvcDogV2F2ZWZvcm1CYWNrZHJvcDtcbiAgcHJpdmF0ZSBhbmltUGhhc2UgPSAwO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIG1pbmlDYW52YXNlcyA9IG5ldyBNYXA8Q2hvaWNlSWQsIEhUTUxDYW52YXNFbGVtZW50PigpO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGF5RGFzaGJvYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktZGFzaGJvYXJkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwZXJrT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZXJrLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRWYXVsdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC12YXVsdC1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE1vZGVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbW9kZS1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNoaWVsZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaWVsZHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDaGFyZ2VzVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2hhcmdlcy10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3VyZ2VGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdXJnZS1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmF1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YXVsdC10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhdWx0U3RyYXRlZ3lUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmF1bHQtc3RyYXRlZ3ktdGFnJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFyZ2V0RXhwcmVzc2lvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtZXhwcmVzc2lvbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhcmdldE91dHB1dFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtb3V0cHV0LXZhbCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcGx1Z2luQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGx1Z2luLWNvbnRyb2xzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFyQ29udHJvbHNDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFyLWNvbnRyb2xzLWNvbnRhaW5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkluamVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taW5qZWN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBiYWNrc29sdmVDb250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWNrc29sdmUtY29udHJvbHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWNrc29sdmVUZXN0Um93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhY2tzb2x2ZS10ZXN0LXJvdycpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuUHJlY2lzaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wcmVjaXNpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DYXBhY2l0b3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhcGFjaXRvcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNhcFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXAtcGN0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZXN0TG9nRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVzdC1sb2cnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYW5kaWRhdGVzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYW5kaWRhdGVzLWdyaWQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlUmVjb3JkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1yZWNvcmRzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGVya1ZhdWx0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZXJrLXZhdWx0LXN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwZXJrUmFua1N0YWJpbGl6ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGVyay1yYW5rLXN0YWJpbGl6ZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwZXJrUmFua0NhcGFjaXRvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZXJrLXJhbmstY2FwYWNpdG9yJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGVya1JhbmtCYXR0ZXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BlcmstcmFuay1iYXR0ZXJ5JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbmRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3RhdHMnKSBhcyBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2F2ZWZvcm0tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5iYWNrZHJvcCA9IG5ldyBXYXZlZm9ybUJhY2tkcm9wKGNhbnZhcyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5lbmdpbmUuc3Vic2NyaWJlKCgpID0+IHRoaXMucmVuZGVyVUkoKSk7XG5cbiAgICB2b2lkIHZhdWx0QXVkaW8uaW5pdCgpO1xuICAgIHZvaWQgdGhpcy5lbmdpbmUuaHlkcmF0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmJhY2tkcm9wLnJlc2l6ZSgpKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgY29uc3QgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuZW5naW5lLnN0YXJ0SGVpc3QoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGhlIHRpdGxlIG92ZXJsYXkgdG8gc3RhcnQgaW1tZWRpYXRlbHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuZW5naW5lLnN0YXJ0SGVpc3QoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5zdGFydEhlaXN0KCkpO1xuXG4gICAgdGhpcy5idG5JbmplY3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5pbmplY3RUZXN0KCkpO1xuICAgIHRoaXMuYnRuUHJlY2lzaW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbmdpbmUuYWN0aXZhdGVQcmVjaXNpb25Cb29zdCgpKTtcbiAgICB0aGlzLmJ0bkNhcGFjaXRvci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW5naW5lLmFjdGl2YXRlUG93ZXJDaGVjaygpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdmF1bHRBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnBlcmstY2FyZCcpLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHBlcmsgPSBjYXJkLmRhdGFzZXQucGVyayBhcyBQZXJrSWQgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChwZXJrKSB0aGlzLmVuZ2luZS5zZWxlY3RQZXJrKHBlcmspO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgICAgaWYgKHRoaXMuZW5naW5lLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZW5naW5lLnN0YXJ0SGVpc3QoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKFxuICAgICAgICAodGhpcy5lbmdpbmUuc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuZW5naW5lLnN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSAmJlxuICAgICAgICAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKVxuICAgICAgKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5lbmdpbmUuc3RhcnRIZWlzdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbmdpbmUuc3RhdGUuc2NyZWVuID09PSAncGVyaycpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJzEnKSB0aGlzLmVuZ2luZS5zZWxlY3RQZXJrKCdzdGFiaWxpemVyJyk7XG4gICAgICAgIGlmIChrZXkgPT09ICcyJykgdGhpcy5lbmdpbmUuc2VsZWN0UGVyaygnY2FwYWNpdG9yJyk7XG4gICAgICAgIGlmIChrZXkgPT09ICczJykgdGhpcy5lbmdpbmUuc2VsZWN0UGVyaygnYmF0dGVyeScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbmdpbmUuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICBpZiAodGhpcy5lbmdpbmUuY3VycmVudFZhdWx0Lm1vZGUgPT09ICdwbHVnaW4nKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZW5naW5lLmluamVjdFRlc3QoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdwJykge1xuICAgICAgICB0aGlzLmVuZ2luZS5hY3RpdmF0ZVByZWNpc2lvbkJvb3N0KCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2UnKSB7XG4gICAgICAgIHRoaXMuZW5naW5lLmFjdGl2YXRlUG93ZXJDaGVjaygpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHZhdWx0QXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJzEnIHx8IGtleSA9PT0gJzInIHx8IGtleSA9PT0gJzMnIHx8IGtleSA9PT0gJzQnKSB7XG4gICAgICAgIGNvbnN0IGlkczogQ2hvaWNlSWRbXSA9IFsnQScsICdCJywgJ0MnLCAnRCddO1xuICAgICAgICBjb25zdCBjaG9zZW4gPSBpZHNbTnVtYmVyKGtleSkgLSAxXTtcbiAgICAgICAgaWYgKHRoaXMuZW5naW5lLmN1cnJlbnRWYXVsdC5tb2RlID09PSAnYmFja3NvbHZlJykge1xuICAgICAgICAgIHRoaXMuZW5naW5lLnRlc3RCYWNrc29sdmVDaG9pY2UoY2hvc2VuKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5jb21taXRDaG9pY2UoY2hvc2VuKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG4gICAgY29uc3QgcHJlc3NlZCA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiPy5wcmVzc2VkKSk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWRbaWR4XSAmJiAhdGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICh0aGlzLmVuZ2luZS5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSkge1xuICAgICAgdGhpcy5lbmdpbmUuc3RhcnRIZWlzdCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5lbmdpbmUuc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSkge1xuICAgICAgICBpZiAodGhpcy5lbmdpbmUuY3VycmVudFZhdWx0Lm1vZGUgPT09ICdwbHVnaW4nKSB0aGlzLmVuZ2luZS5pbmplY3RUZXN0KCk7XG4gICAgICAgIGVsc2UgdGhpcy5lbmdpbmUudGVzdEJhY2tzb2x2ZUNob2ljZSgnQicpO1xuICAgICAgfVxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEpKSB0aGlzLmVuZ2luZS5hY3RpdmF0ZVByZWNpc2lvbkJvb3N0KCk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMikpIHRoaXMuZW5naW5lLmFjdGl2YXRlUG93ZXJDaGVjaygpO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICAodGhpcy5lbmdpbmUuc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuZW5naW5lLnN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSAmJlxuICAgICAgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKVxuICAgICkge1xuICAgICAgdGhpcy5lbmdpbmUuc3RhcnRIZWlzdCgpO1xuICAgIH1cblxuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gcHJlc3NlZDtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiB0aGlzLmVuZ2luZVJlZi5zdGF0ZTtcbiAgICAgIH0sXG4gICAgICBlbmdpbmVSZWY6IHRoaXMuZW5naW5lLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLmVuZ2luZS5zdGVwKGR0KTtcbiAgICAgICAgICB0aGlzLmFuaW1QaGFzZSArPSBkdDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVwZGF0ZUR5bmFtaWNCYXJzKCk7XG4gICAgICAgIHRoaXMuYmFja2Ryb3Auc3RlcCgwLCB0aGlzLmdldFRlbGVtZXRyeSgpKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmVuZ2luZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmVuZ2luZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEhlaXN0OiAoKSA9PiB0aGlzLmVuZ2luZS5zdGFydEhlaXN0KCksXG4gICAgICBpbmplY3RUZXN0OiAoeDogbnVtYmVyLCB5PzogbnVtYmVyKSA9PiB0aGlzLmVuZ2luZS5pbmplY3RUZXN0KHgsIHkpLFxuICAgICAgdGVzdEJhY2tzb2x2ZUNob2ljZTogKGlkOiBDaG9pY2VJZCkgPT4gdGhpcy5lbmdpbmUudGVzdEJhY2tzb2x2ZUNob2ljZShpZCksXG4gICAgICBjb21taXRDaG9pY2U6IChpZDogQ2hvaWNlSWQpID0+IHRoaXMuZW5naW5lLmNvbW1pdENob2ljZShpZCksXG4gICAgICBhY3RpdmF0ZVByZWNpc2lvbkJvb3N0OiAoKSA9PiB0aGlzLmVuZ2luZS5hY3RpdmF0ZVByZWNpc2lvbkJvb3N0KCksXG4gICAgICBhY3RpdmF0ZVBvd2VyQ2hlY2s6ICgpID0+IHRoaXMuZW5naW5lLmFjdGl2YXRlUG93ZXJDaGVjaygpLFxuICAgICAgc2VsZWN0UGVyazogKHBlcms6IFBlcmtJZCkgPT4gdGhpcy5lbmdpbmUuc2VsZWN0UGVyayhwZXJrKSxcbiAgICB9IGFzIHR5cGVvZiB3aW5kb3cuZ2FtZSAmIHsgZW5naW5lUmVmOiBWYXVsdEVuZ2luZSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUZWxlbWV0cnkoKSB7XG4gICAgY29uc3QgcyA9IHRoaXMuZW5naW5lLnN0YXRlO1xuICAgIGNvbnN0IG1hdGNoTG9ja2VkID0gT2JqZWN0LnZhbHVlcyh0aGlzLmVuZ2luZS5jYW5kaWRhdGVSZXN1bHRzKS5zb21lKFxuICAgICAgKHIpID0+IHIuc3RhdHVzID09PSAnbWF0Y2gnLFxuICAgICk7XG4gICAgY29uc3QgdHJhcEFjdGl2ZSA9IE9iamVjdC52YWx1ZXModGhpcy5lbmdpbmUuY2FuZGlkYXRlUmVzdWx0cykuc29tZShcbiAgICAgIChyKSA9PiByLnN0YXR1cyA9PT0gJ2ZhbHNlX3RpZScgfHwgci5zdGF0dXMgPT09ICd1bmRlZmluZWQnLFxuICAgICk7XG4gICAgY29uc3QgdGFyZ2V0Tm9ybSA9XG4gICAgICB0aGlzLmVuZ2luZS5sYXN0VGFyZ2V0VmFsdWUgPT09IG51bGxcbiAgICAgICAgPyAwLjJcbiAgICAgICAgOiBNYXRoLnRhbmgodGhpcy5lbmdpbmUubGFzdFRhcmdldFZhbHVlIC8gMTgpO1xuICAgIGNvbnN0IGNhbmROb3JtID0gbWF0Y2hMb2NrZWQgPyB0YXJnZXROb3JtIDogLXRhcmdldE5vcm0gKiAwLjc1O1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogcy5zY3JlZW4sXG4gICAgICB0YXJnZXROb3JtYWxpemVkOiB0YXJnZXROb3JtLFxuICAgICAgY2FuZGlkYXRlTm9ybWFsaXplZDogY2FuZE5vcm0sXG4gICAgICBtYXRjaExvY2tlZCxcbiAgICAgIHRyYXBBY3RpdmUsXG4gICAgICBzdXJnZVJhdGlvOiBzLnN1cmdlVm9sdGFnZSAvIDEwMCxcbiAgICAgIHB1bHNlRmxhc2g6IHRoaXMuZW5naW5lLnB1bHNlRmxhc2gsXG4gICAgICB1bmxvY2tCdXJzdDogdGhpcy5lbmdpbmUudW5sb2NrQnVyc3QsXG4gICAgICBtaXNtYXRjaFNoYWtlOiB0aGlzLmVuZ2luZS5taXNtYXRjaFNoYWtlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUR5bmFtaWNCYXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmVuZ2luZS5zdGF0ZTtcbiAgICB0aGlzLmh1ZFRpbWVyLnRleHRDb250ZW50ID0gZm9ybWF0VGltZShzLnRpbWVSZW1haW5pbmcpO1xuICAgIHRoaXMuaHVkVGltZXIuY2xhc3NMaXN0LnRvZ2dsZSgndXJnZW50Jywgcy50aW1lUmVtYWluaW5nIDw9IDI1KTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHMuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3VyZ2VGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHMuc3VyZ2VWb2x0YWdlKSl9JWA7XG4gICAgY29uc3QgcmVzZXJ2ZVN0ciA9IHMucmVzZXJ2ZUNoYXJnZXMgPiAwID8gYCAoKyR7cy5yZXNlcnZlQ2hhcmdlc30pYCA6ICcnO1xuICAgIHRoaXMuaHVkQ2hhcmdlc1RleHQudGV4dENvbnRlbnQgPSBgJHtzLmNoYXJnZXN9LyR7cy5tYXhDaGFyZ2VzfSR7cmVzZXJ2ZVN0cn0gXHUyNkExYDtcblxuICAgIGlmIChzLnBlcmtzLmNhcGFjaXRvciA+IDApIHtcbiAgICAgIHRoaXMuYnRuQ2FwYWNpdG9yLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLmZsb29yKHMuY2FwYWNpdG9yRW5lcmd5KSk7XG4gICAgICB0aGlzLmNhcFBjdC50ZXh0Q29udGVudCA9IGAke3BjdH0lYDtcbiAgICAgIHRoaXMuYnRuQ2FwYWNpdG9yLmRpc2FibGVkID0gcGN0IDwgMTAwO1xuICAgICAgdGhpcy5idG5DYXBhY2l0b3IuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBwY3QgPj0gMTAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5DYXBhY2l0b3IuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5lbmdpbmUuc3RhdGU7XG4gICAgY29uc3QgdmF1bHQgPSB0aGlzLmVuZ2luZS5jdXJyZW50VmF1bHQ7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5wZXJrT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzLnNjcmVlbiAhPT0gJ3BlcmsnKTtcbiAgICB0aGlzLmVuZE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcy5zY3JlZW4gIT09ICdnYW1lb3ZlcicgJiYgcy5zY3JlZW4gIT09ICd2aWN0b3J5Jyk7XG5cbiAgICBjb25zdCBpbkdhbWUgPSBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHMuc2NyZWVuID09PSAncGVyayc7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWluR2FtZSk7XG4gICAgdGhpcy5wbGF5RGFzaGJvYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpbkdhbWUpO1xuXG4gICAgdGhpcy50aXRsZVJlY29yZHMudGV4dENvbnRlbnQgPSBgQkVTVCBTQ09SRTogJHt0aGlzLmVuZ2luZS5zYXZlRGF0YS5oaWdoU2NvcmV9IFx1MDBCNyBCRVNUIFZBVUxUUzogJHt0aGlzLmVuZ2luZS5zYXZlRGF0YS5iZXN0VmF1bHRzfS8ke3MudG90YWxWYXVsdHN9YDtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB2YXVsdEF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG5cbiAgICBpZiAocy5zY3JlZW4gPT09ICdwZXJrJyAmJiB0aGlzLmVuZ2luZS5sYXN0VW5sb2NrU3VtbWFyeSkge1xuICAgICAgY29uc3QgdSA9IHRoaXMuZW5naW5lLmxhc3RVbmxvY2tTdW1tYXJ5O1xuICAgICAgdGhpcy5wZXJrVmF1bHRTdW1tYXJ5LnRleHRDb250ZW50ID0gYCR7dS52YXVsdENvZGV9ICR7dS52YXVsdFRpdGxlfSBcdTAwQjcgKyR7dS5wb2ludHNFYXJuZWR9IHB0cyBcdTAwQjcgKyR7dS50aW1lQm9udXN9c2A7XG4gICAgICB0aGlzLnBlcmtSYW5rU3RhYmlsaXplci50ZXh0Q29udGVudCA9IGBSQU5LICR7cy5wZXJrcy5zdGFiaWxpemVyfSBcdTIxOTIgJHtzLnBlcmtzLnN0YWJpbGl6ZXIgKyAxfWA7XG4gICAgICB0aGlzLnBlcmtSYW5rQ2FwYWNpdG9yLnRleHRDb250ZW50ID0gYFJBTksgJHtzLnBlcmtzLmNhcGFjaXRvcn0gXHUyMTkyICR7cy5wZXJrcy5jYXBhY2l0b3IgKyAxfWA7XG4gICAgICB0aGlzLnBlcmtSYW5rQmF0dGVyeS50ZXh0Q29udGVudCA9IGBSQU5LICR7cy5wZXJrcy5iYXR0ZXJ5fSBcdTIxOTIgJHtzLnBlcmtzLmJhdHRlcnkgKyAxfWA7XG4gICAgfVxuXG4gICAgaWYgKHMuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIGNvbnN0IHdvbiA9IHMuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgICB0aGlzLmVuZEJhZGdlLnRleHRDb250ZW50ID0gd29uID8gJ0hFSVNUIENPTVBMRVRFJyA6ICdMT0NLRE9XTiBUUklHR0VSRUQnO1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9IHdvbiA/ICdBTEwgOCBWQVVMVFMgQ1JBQ0tFRCcgOiAnU0VDVElPTiBUSU1FIC8gU0hJRUxEUyBERVBMRVRFRCc7XG4gICAgICB0aGlzLmVuZFN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWJveFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZW5kLXN0YXQtbGFiZWxcIj5GSU5BTCBTQ09SRTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImVuZC1zdGF0LXZhbFwiPiR7cy5zY29yZX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtYm94XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlbmQtc3RhdC1sYWJlbFwiPkJFU1QgU0NPUkU8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlbmQtc3RhdC12YWxcIj4ke3RoaXMuZW5naW5lLnNhdmVEYXRhLmhpZ2hTY29yZX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtYm94XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlbmQtc3RhdC1sYWJlbFwiPlZBVUxUUyBDUkFDS0VEPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZW5kLXN0YXQtdmFsXCI+JHtzLnZhdWx0SW5kZXh9LyR7cy50b3RhbFZhdWx0c308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtYm94XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlbmQtc3RhdC1sYWJlbFwiPlNNQVJUIFRFU1RTIFx1MDBCNyBUUkFQUyBET0RHRUQ8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlbmQtc3RhdC12YWxcIj4ke3Muc21hcnRUZXN0c0NvdW50fSBcdTAwQjcgJHtzLnRyYXBzRG9kZ2VkfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGlmICghaW5HYW1lKSByZXR1cm47XG5cbiAgICAvLyBIVUQgdG9wIGJhclxuICAgIHRoaXMuaHVkVmF1bHRCYWRnZS50ZXh0Q29udGVudCA9IGAke3ZhdWx0LmNvZGV9IFx1MDBCNyAke3MudmF1bHRJbmRleCArIDF9LyR7cy50b3RhbFZhdWx0c31gO1xuICAgIHRoaXMuaHVkTW9kZUJhZGdlLnRleHRDb250ZW50ID0gdmF1bHQubW9kZSA9PT0gJ3BsdWdpbicgPyAnUExVRy1JTicgOiAnQkFDS1NPTFZFJztcbiAgICB0aGlzLmh1ZE1vZGVCYWRnZS5jbGFzc0xpc3QudG9nZ2xlKCdiYWNrc29sdmUnLCB2YXVsdC5tb2RlID09PSAnYmFja3NvbHZlJyk7XG4gICAgdGhpcy5odWRTaGllbGRzLnRleHRDb250ZW50ID0gJ1x1MjVDNicucmVwZWF0KHMubGl2ZXMpICsgJ1x1MjVDNycucmVwZWF0KE1hdGgubWF4KDAsIDMgLSBzLmxpdmVzKSk7XG4gICAgdGhpcy51cGRhdGVEeW5hbWljQmFycygpO1xuXG4gICAgLy8gVGFyZ2V0IHBhbmVsXG4gICAgdGhpcy52YXVsdFRpdGxlLnRleHRDb250ZW50ID0gdmF1bHQudGl0bGU7XG4gICAgdGhpcy52YXVsdFN0cmF0ZWd5VGFnLnRleHRDb250ZW50ID0gdmF1bHQuc3RyYXRlZ3lUYWc7XG4gICAgdGhpcy50YXJnZXRFeHByZXNzaW9uLmlubmVySFRNTCA9IGhpZ2hsaWdodFRlcm0oXG4gICAgICB2YXVsdC50YXJnZXRMYWJlbCxcbiAgICAgIHZhdWx0LnRhcmdldENvbmZsaWN0VGVybSxcbiAgICAgIHMucHJlY2lzaW9uQm9vc3RBY3RpdmUsXG4gICAgKTtcblxuICAgIGlmICh2YXVsdC5tb2RlID09PSAncGx1Z2luJykge1xuICAgICAgdGhpcy50YXJnZXRPdXRwdXRWYWwudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmVuZ2luZS5sYXN0VGFyZ2V0VmFsdWUgPT09IG51bGwgJiYgIXRoaXMuZW5naW5lLmxhc3RJbnB1dExhYmVsXG4gICAgICAgICAgPyAnXHUyMDE0J1xuICAgICAgICAgIDogYCR7Zm9ybWF0TnVtKHRoaXMuZW5naW5lLmxhc3RUYXJnZXRWYWx1ZSl9ICgke3RoaXMuZW5naW5lLmxhc3RJbnB1dExhYmVsfSlgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhcmdldE91dHB1dFZhbC50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMuZW5naW5lLmxhc3RUYXJnZXRWYWx1ZSA9PT0gbnVsbFxuICAgICAgICAgID8gJ1Rlc3QgQiBvciBDJ1xuICAgICAgICAgIDogYExIUyAke2Zvcm1hdE51bSh0aGlzLmVuZ2luZS5sYXN0VGFyZ2V0VmFsdWUpfSB2cyBSSFMgJHtmb3JtYXROdW0odGhpcy5lbmdpbmUubGFzdEJhY2tzb2x2ZVJocyl9YDtcbiAgICB9XG5cbiAgICAvLyBNb2RlLXNwZWNpZmljIGNvbnRyb2xzXG4gICAgdGhpcy5wbHVnaW5Db250cm9scy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB2YXVsdC5tb2RlICE9PSAncGx1Z2luJyk7XG4gICAgdGhpcy5iYWNrc29sdmVDb250cm9scy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB2YXVsdC5tb2RlICE9PSAnYmFja3NvbHZlJyk7XG5cbiAgICBpZiAodmF1bHQubW9kZSA9PT0gJ3BsdWdpbicpIHtcbiAgICAgIHRoaXMucmVuZGVyVmFyQ29udHJvbHMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJCYWNrc29sdmVDb250cm9scygpO1xuICAgIH1cblxuICAgIC8vIFByZWNpc2lvbiBib29zdCBidXR0b24gc3RhdGVcbiAgICB0aGlzLmJ0blByZWNpc2lvbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWdobGlnaHQnLCBzLmhhc1RpZSAmJiAhcy5wcmVjaXNpb25Cb29zdEFjdGl2ZSk7XG4gICAgdGhpcy5idG5QcmVjaXNpb24uZGlzYWJsZWQgPSBzLnByZWNpc2lvbkJvb3N0QWN0aXZlO1xuICAgIHRoaXMuYnRuUHJlY2lzaW9uLmlubmVySFRNTCA9IHMucHJlY2lzaW9uQm9vc3RBY3RpdmVcbiAgICAgID8gJzxzcGFuIGNsYXNzPVwidG9vbC1pY29uXCI+XHUyNzEzPC9zcGFuPiBCT09TVCBBQ1RJVkUnXG4gICAgICA6ICc8c3BhbiBjbGFzcz1cInRvb2wtaWNvblwiPlx1MjVDRTwvc3Bhbj4gUFJFQ0lTSU9OIEJPT1NUJztcblxuICAgIC8vIEZlZWRiYWNrIGJhbm5lclxuICAgIGlmICh0aGlzLmVuZ2luZS5mZWVkYmFja0Jhbm5lcikge1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci50ZXh0Q29udGVudCA9IHRoaXMuZW5naW5lLmZlZWRiYWNrQmFubmVyLnRleHQ7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTmFtZSA9IGBmZWVkYmFjay1iYW5uZXIgdG9uZS0ke3RoaXMuZW5naW5lLmZlZWRiYWNrQmFubmVyLnRvbmV9YDtcbiAgICB9XG5cbiAgICAvLyBDb21wYWN0IHRlc3QgbG9nXG4gICAgdGhpcy50ZXN0TG9nRWwuaW5uZXJIVE1MID0gdGhpcy5lbmdpbmUudGVzdExvZ1xuICAgICAgLm1hcChcbiAgICAgICAgKGVudHJ5KSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctaXRlbSAke2VudHJ5Lndhc1RyYXAgPyAndHJhcCcgOiAnJ31cIj5cbiAgICAgICAgICA8c3Bhbj4ke2VzY2FwZUh0bWwoZW50cnkuaW5wdXRMYWJlbCl9IFx1MjE5MiAke2Zvcm1hdE51bShlbnRyeS50YXJnZXRPdXRwdXQpfTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke2VudHJ5Lndhc1VuZGVmaW5lZCA/ICdcdTAwRjcwIFRSQVAnIDogZW50cnkubWF0Y2hlcy5sZW5ndGggPiAwID8gYE1BVENIOiAke2VudHJ5Lm1hdGNoZXMuam9pbignLCcpfWAgOiAnTk8gTUFUQ0gnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+YCxcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIC8vIENhbmRpZGF0ZSBjYXJkc1xuICAgIHRoaXMucmVuZGVyQ2FuZGlkYXRlQ2FyZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVmFyQ29udHJvbHMoKTogdm9pZCB7XG4gICAgY29uc3QgdmF1bHQgPSB0aGlzLmVuZ2luZS5jdXJyZW50VmF1bHQ7XG4gICAgdGhpcy52YXJDb250cm9sc0NvbnRhaW5lci5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgdiBvZiB2YXVsdC52YXJpYWJsZXMpIHtcbiAgICAgIGNvbnN0IGN1cnJlbnRWYWwgPSB2Lm5hbWUgPT09ICd4JyA/IHRoaXMuZW5naW5lLmlucHV0WCA6IHRoaXMuZW5naW5lLmlucHV0WTtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICd2YXItcm93JztcblxuICAgICAgY29uc3QgbmFtZUVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbmFtZUVsLmNsYXNzTmFtZSA9ICd2YXItbmFtZSc7XG4gICAgICBuYW1lRWwudGV4dENvbnRlbnQgPSBgJHt2Lm5hbWV9ID0gJHtmb3JtYXROdW0oY3VycmVudFZhbCl9YDtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZChuYW1lRWwpO1xuXG4gICAgICBjb25zdCBjaGlwcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2hpcHMuY2xhc3NOYW1lID0gJ2NoaXAtZ3JvdXAnO1xuICAgICAgZm9yIChjb25zdCBxdiBvZiB2LnF1aWNrVmFsdWVzKSB7XG4gICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgY2hpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ3ZhbC1jaGlwJztcbiAgICAgICAgaWYgKHF2ID09PSBjdXJyZW50VmFsKSBjaGlwLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICAgIGlmIChxdiA9PT0gMCB8fCBxdiA9PT0gMSkgY2hpcC5jbGFzc0xpc3QuYWRkKCd0cmFwLWhpbnQnKTtcbiAgICAgICAgY2hpcC50ZXh0Q29udGVudCA9IFN0cmluZyhxdik7XG4gICAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5zZXRJbnB1dFZhcih2Lm5hbWUsIHF2KSk7XG4gICAgICAgIGNoaXBzLmFwcGVuZENoaWxkKGNoaXApO1xuICAgICAgfVxuICAgICAgcm93LmFwcGVuZENoaWxkKGNoaXBzKTtcblxuICAgICAgY29uc3Qgc3RlcHBlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc3RlcHBlci5jbGFzc05hbWUgPSAnc3RlcHBlci1ncm91cCc7XG4gICAgICBjb25zdCBtaW51cyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgbWludXMudHlwZSA9ICdidXR0b24nO1xuICAgICAgbWludXMuY2xhc3NOYW1lID0gJ3N0ZXAtYnRuJztcbiAgICAgIG1pbnVzLnRleHRDb250ZW50ID0gJ1x1MjIxMic7XG4gICAgICBtaW51cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW5naW5lLnNldElucHV0VmFyKHYubmFtZSwgY3VycmVudFZhbCAtIDEpKTtcbiAgICAgIGNvbnN0IHBsdXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHBsdXMudHlwZSA9ICdidXR0b24nO1xuICAgICAgcGx1cy5jbGFzc05hbWUgPSAnc3RlcC1idG4nO1xuICAgICAgcGx1cy50ZXh0Q29udGVudCA9ICcrJztcbiAgICAgIHBsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5zZXRJbnB1dFZhcih2Lm5hbWUsIGN1cnJlbnRWYWwgKyAxKSk7XG4gICAgICBzdGVwcGVyLmFwcGVuZChtaW51cywgcGx1cyk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoc3RlcHBlcik7XG5cbiAgICAgIHRoaXMudmFyQ29udHJvbHNDb250YWluZXIuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJhY2tzb2x2ZUNvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5lbmdpbmUuY3VycmVudFZhdWx0O1xuICAgIHRoaXMuYmFja3NvbHZlVGVzdFJvdy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGMgb2YgdmF1bHQuY2FuZGlkYXRlcykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4tYmFja3NvbHZlLXRlc3QnO1xuICAgICAgaWYgKGMuaWQgPT09ICdCJyB8fCBjLmlkID09PSAnQycpIGJ0bi5jbGFzc0xpc3QuYWRkKCdtaWRkbGUtcmVjJyk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgVEVTVCAke2MuaWR9ICgke2MubnVtZXJpY1ZhbHVlfSlgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbmdpbmUudGVzdEJhY2tzb2x2ZUNob2ljZShjLmlkKSk7XG4gICAgICB0aGlzLmJhY2tzb2x2ZVRlc3RSb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhbmRpZGF0ZUNhcmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHZhdWx0ID0gdGhpcy5lbmdpbmUuY3VycmVudFZhdWx0O1xuICAgIGNvbnN0IGJvb3N0ID0gdGhpcy5lbmdpbmUuc3RhdGUucHJlY2lzaW9uQm9vc3RBY3RpdmU7XG4gICAgdGhpcy5jYW5kaWRhdGVzR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLm1pbmlDYW52YXNlcy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBjYW5kIG9mIHZhdWx0LmNhbmRpZGF0ZXMpIHtcbiAgICAgIGNvbnN0IHJlcyA9IHRoaXMuZW5naW5lLmNhbmRpZGF0ZVJlc3VsdHNbY2FuZC5pZF07XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBjYW5kLWNhcmQgc3RhdHVzLSR7cmVzLnN0YXR1c31gO1xuXG4gICAgICBjb25zdCBpZEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpZEVsLmNsYXNzTmFtZSA9ICdjYW5kLWlkJztcbiAgICAgIGlkRWwudGV4dENvbnRlbnQgPSBjYW5kLmlkO1xuXG4gICAgICBjb25zdCBib2R5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBib2R5LmNsYXNzTmFtZSA9ICdjYW5kLWJvZHknO1xuXG4gICAgICBjb25zdCBleHByRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGV4cHJFbC5jbGFzc05hbWUgPSAnY2FuZC1leHByJztcbiAgICAgIGV4cHJFbC5pbm5lckhUTUwgPSBoaWdobGlnaHRUZXJtKGNhbmQubGFiZWwsIGNhbmQuY29uZmxpY3RUZXJtLCBib29zdCk7XG5cbiAgICAgIGNvbnN0IHRlbGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRlbGUuY2xhc3NOYW1lID0gJ2NhbmQtdGVsZW1ldHJ5JztcblxuICAgICAgY29uc3QgbWluaUNhbnZhcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgbWluaUNhbnZhcy5jbGFzc05hbWUgPSAnbWluaS13YXZlJztcbiAgICAgIG1pbmlDYW52YXMud2lkdGggPSA5MjtcbiAgICAgIG1pbmlDYW52YXMuaGVpZ2h0ID0gMjQ7XG4gICAgICB0aGlzLm1pbmlDYW52YXNlcy5zZXQoY2FuZC5pZCwgbWluaUNhbnZhcyk7XG5cbiAgICAgIGNvbnN0IHJlYWRvdXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICByZWFkb3V0LmNsYXNzTmFtZSA9ICdjYW5kLXJlYWRvdXQnO1xuICAgICAgaWYgKHZhdWx0Lm1vZGUgPT09ICdwbHVnaW4nKSB7XG4gICAgICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSByZXMuc3RhdHVzID09PSAndW50ZXN0ZWQnID8gJ1x1MjAxNCcgOiBgT1VUOiAke2Zvcm1hdE51bShyZXMudmFsdWUpfWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZWFkb3V0LnRleHRDb250ZW50ID1cbiAgICAgICAgICByZXMudmFsdWUgPT09IG51bGxcbiAgICAgICAgICAgID8gJ1x1MjAxNCdcbiAgICAgICAgICAgIDogYCR7Zm9ybWF0TnVtKHJlcy52YWx1ZSl9IHZzICR7Zm9ybWF0TnVtKHJlcy5yaHNWYWx1ZSA/PyBudWxsKX1gO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBwaWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcGlsbC5jbGFzc05hbWUgPSBgY2FuZC1zdGF0dXMtcGlsbCAke3Jlcy5zdGF0dXN9YDtcbiAgICAgIGNvbnN0IHN0YXR1c0xhYmVsOiBSZWNvcmQ8dHlwZW9mIHJlcy5zdGF0dXMsIHN0cmluZz4gPSB7XG4gICAgICAgIHVudGVzdGVkOiAnVU5URVNURUQnLFxuICAgICAgICBtYXRjaDogJ0xPQ0tFRCBNQVRDSCcsXG4gICAgICAgIGZhbHNlX3RpZTogJ0ZBTFNFIFRJRSEnLFxuICAgICAgICBlbGltaW5hdGVkOlxuICAgICAgICAgIHJlcy5kaXJlY3Rpb25IaW50ID09PSAndG9vX2xvdydcbiAgICAgICAgICAgID8gJ0xIUyA8IFJIUydcbiAgICAgICAgICAgIDogcmVzLmRpcmVjdGlvbkhpbnQgPT09ICd0b29faGlnaCdcbiAgICAgICAgICAgICAgPyAnTEhTID4gUkhTJ1xuICAgICAgICAgICAgICA6ICdFTElNSU5BVEVEJyxcbiAgICAgICAgdW5kZWZpbmVkOiAnVU5ERUYgKFx1MDBGNzApJyxcbiAgICAgIH07XG4gICAgICBwaWxsLnRleHRDb250ZW50ID0gc3RhdHVzTGFiZWxbcmVzLnN0YXR1c107XG5cbiAgICAgIHRlbGUuYXBwZW5kKG1pbmlDYW52YXMsIHJlYWRvdXQsIHBpbGwpO1xuICAgICAgYm9keS5hcHBlbmQoZXhwckVsLCB0ZWxlKTtcblxuICAgICAgY29uc3QgdW5sb2NrQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICB1bmxvY2tCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgdW5sb2NrQnRuLmNsYXNzTmFtZSA9ICdidG4tdW5sb2NrJztcbiAgICAgIHVubG9ja0J0bi50ZXh0Q29udGVudCA9IGBVTkxPQ0sgJHtjYW5kLmlkfWA7XG4gICAgICB1bmxvY2tCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZ2luZS5jb21taXRDaG9pY2UoY2FuZC5pZCkpO1xuXG4gICAgICBjYXJkLmFwcGVuZChpZEVsLCBib2R5LCB1bmxvY2tCdG4pO1xuICAgICAgdGhpcy5jYW5kaWRhdGVzR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gdGhpcy5sYXN0VHMgPyBNYXRoLm1pbigwLjEsICh0cyAtIHRoaXMubGFzdFRzKSAvIDEwMDApIDogMC4wMTY7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICB0aGlzLmFuaW1QaGFzZSArPSBkdDtcblxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICB0aGlzLmVuZ2luZS5zdGVwKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUR5bmFtaWNCYXJzKCk7XG4gICAgdGhpcy5iYWNrZHJvcC5zdGVwKGR0LCB0aGlzLmdldFRlbGVtZXRyeSgpKTtcblxuICAgIC8vIEFuaW1hdGUgaW5saW5lIGNhbmRpZGF0ZSBtaW5pLXdhdmVmb3Jtc1xuICAgIGlmICh0aGlzLmVuZ2luZS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgdmF1bHQgPSB0aGlzLmVuZ2luZS5jdXJyZW50VmF1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGNhbmQgb2YgdmF1bHQuY2FuZGlkYXRlcykge1xuICAgICAgICBjb25zdCBtYyA9IHRoaXMubWluaUNhbnZhc2VzLmdldChjYW5kLmlkKTtcbiAgICAgICAgaWYgKCFtYykgY29udGludWU7XG4gICAgICAgIGNvbnN0IHJlcyA9IHRoaXMuZW5naW5lLmNhbmRpZGF0ZVJlc3VsdHNbY2FuZC5pZF07XG4gICAgICAgIGNvbnN0IHRhcmdldFJlZiA9XG4gICAgICAgICAgdmF1bHQubW9kZSA9PT0gJ3BsdWdpbicgPyB0aGlzLmVuZ2luZS5sYXN0VGFyZ2V0VmFsdWUgOiByZXMucmhzVmFsdWUgPz8gbnVsbDtcbiAgICAgICAgZHJhd01pbmlHYXVnZShtYywgdGFyZ2V0UmVmLCByZXMudmFsdWUsIHJlcy5zdGF0dXMsIHRoaXMuYW5pbVBoYXNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0KSA9PiB0aGlzLmxvb3AobmV4dCkpO1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgQmFja3NvbHZlVmF1bHRBcHAoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUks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
