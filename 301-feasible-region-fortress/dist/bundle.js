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

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      code: "SEC-01",
      name: "Harbor Depot",
      briefing: "Allocate Water (x) & Solar (y) under warehouse and budget caps.",
      gridMax: 10,
      objX: 5,
      objY: 4,
      objLabel: "I = 5x + 4y",
      surplusBonus: 150,
      constraints: [
        {
          id: "l1_c1",
          label: "Warehouse Space",
          formula: "x + y \u2264 8",
          a: 1,
          b: 1,
          c: 8,
          op: "<=",
          strict: false,
          color: "cyan",
          hint: "Solid line through (0, 8) and (8, 0)"
        },
        {
          id: "l1_c2",
          label: "Emergency Budget",
          formula: "2x + y \u2264 12",
          a: 2,
          b: 1,
          c: 12,
          op: "<=",
          strict: false,
          color: "amber",
          hint: "Solid line through (6, 0) and (2, 8)"
        }
      ]
    },
    {
      id: 2,
      code: "SEC-02",
      name: "Midtown Grid",
      briefing: "Balance cargo weight & transport limits. Watch for thermal surges!",
      gridMax: 10,
      objX: 4,
      objY: 6,
      objLabel: "I = 4x + 6y",
      surplusBonus: 200,
      constraints: [
        {
          id: "l2_c1",
          label: "Transport Limit",
          formula: "x + y \u2264 10",
          a: 1,
          b: 1,
          c: 10,
          op: "<=",
          strict: false,
          color: "cyan",
          hint: "Solid line through (0, 10) and (10, 0)"
        },
        {
          id: "l2_c2",
          label: "Cargo Weight",
          formula: "x + 2y \u2264 14",
          a: 1,
          b: 2,
          c: 14,
          op: "<=",
          strict: false,
          color: "amber",
          hint: "Solid line through (0, 7) and (10, 2)"
        }
      ],
      heatwaveMessage: "HEATWAVE SURGE! Water demand spiked \u2014 plot x \u2265 8 immediately!",
      heatwaveConstraint: {
        id: "l2_hw",
        label: "Heatwave Water Quota",
        formula: "x \u2265 8",
        a: 1,
        b: 0,
        c: 8,
        op: ">=",
        strict: false,
        color: "orange",
        hint: "Solid vertical line at x = 8, e.g. (8, 0) to (8, 10)",
        isHeatwave: true
      }
    },
    {
      id: 3,
      code: "SEC-03",
      name: "Riverfront Relay",
      briefing: "Strict safety clearance (<) requires a DASHED boundary line.",
      gridMax: 10,
      objX: 6,
      objY: 5,
      objLabel: "I = 6x + 5y",
      surplusBonus: 220,
      constraints: [
        {
          id: "l3_c1",
          label: "Bridge Load",
          formula: "x + y \u2264 9",
          a: 1,
          b: 1,
          c: 9,
          op: "<=",
          strict: false,
          color: "cyan",
          hint: "Solid line through (0, 9) and (9, 0)"
        },
        {
          id: "l3_c2",
          label: "Thermal Clearance",
          formula: "y < 6",
          a: 0,
          b: 1,
          c: 6,
          op: "<",
          strict: true,
          color: "amber",
          hint: "DASHED horizontal line at y = 6"
        },
        {
          id: "l3_c3",
          label: "Water Depot Cap",
          formula: "x \u2264 6",
          a: 1,
          b: 0,
          c: 6,
          op: "<=",
          strict: false,
          color: "teal",
          hint: "Solid vertical line at x = 6"
        }
      ]
    },
    {
      id: 4,
      code: "SEC-04",
      name: "Highland Microgrid",
      briefing: "Maintain strict solar baseline (>) and adapt to incoming heatwave.",
      gridMax: 10,
      objX: 5,
      objY: 6,
      objLabel: "I = 5x + 6y",
      surplusBonus: 260,
      constraints: [
        {
          id: "l4_c1",
          label: "Power Budget",
          formula: "x + y \u2264 10",
          a: 1,
          b: 1,
          c: 10,
          op: "<=",
          strict: false,
          color: "cyan",
          hint: "Solid line through (0, 10) and (10, 0)"
        },
        {
          id: "l4_c2",
          label: "Substation Cap",
          formula: "2x + y \u2264 14",
          a: 2,
          b: 1,
          c: 14,
          op: "<=",
          strict: false,
          color: "amber",
          hint: "Solid line through (7, 0) and (2, 10)"
        },
        {
          id: "l4_c3",
          label: "Min Solar Baseline",
          formula: "y > 2",
          a: 0,
          b: 1,
          c: 2,
          op: ">",
          strict: true,
          color: "teal",
          hint: "DASHED horizontal line at y = 2"
        }
      ],
      heatwaveMessage: "HEATWAVE ALERT! Emergency pipeline requires x \u2265 5!",
      heatwaveConstraint: {
        id: "l4_hw",
        label: "Heatwave Pipeline",
        formula: "x \u2265 5",
        a: 1,
        b: 0,
        c: 5,
        op: ">=",
        strict: false,
        color: "orange",
        hint: "Solid vertical line at x = 5",
        isHeatwave: true
      }
    },
    {
      id: 5,
      code: "SEC-05",
      name: "Fortress Command",
      briefing: "Full 4-constraint tactical lockdown with mid-operation heatwave.",
      gridMax: 10,
      objX: 7,
      objY: 4,
      objLabel: "I = 7x + 4y",
      surplusBonus: 320,
      constraints: [
        {
          id: "l5_c1",
          label: "Main Vault",
          formula: "x + y \u2264 10",
          a: 1,
          b: 1,
          c: 10,
          op: "<=",
          strict: false,
          color: "cyan",
          hint: "Solid line through (0, 10) and (10, 0)"
        },
        {
          id: "l5_c2",
          label: "Fleet Capacity",
          formula: "2x + y \u2264 16",
          a: 2,
          b: 1,
          c: 16,
          op: "<=",
          strict: false,
          color: "amber",
          hint: "Solid line through (8, 0) and (3, 10)"
        },
        {
          id: "l5_c3",
          label: "Solar Reserve Floor",
          formula: "y \u2265 2",
          a: 0,
          b: 1,
          c: 2,
          op: ">=",
          strict: false,
          color: "teal",
          hint: "Solid horizontal line at y = 2"
        },
        {
          id: "l5_c4",
          label: "Thermal Ceiling",
          formula: "y < 8",
          a: 0,
          b: 1,
          c: 8,
          op: "<",
          strict: true,
          color: "orange",
          hint: "DASHED horizontal line at y = 8"
        }
      ],
      heatwaveMessage: "EXTREME HEATWAVE! Lock emergency water floor x \u2265 4!",
      heatwaveConstraint: {
        id: "l5_hw",
        label: "Heatwave Water Floor",
        formula: "x \u2265 4",
        a: 1,
        b: 0,
        c: 4,
        op: ">=",
        strict: false,
        color: "orange",
        hint: "Solid vertical line at x = 4",
        isHeatwave: true
      }
    }
  ];

  // src/math.ts
  var EPS = 1e-6;
  function satisfiesConstraint(c, x, y, allowBoundary = false) {
    const val = c.a * x + c.b * y;
    switch (c.op) {
      case "<=":
        return val <= c.c + EPS;
      case "<":
        return allowBoundary ? val <= c.c + EPS : val < c.c - EPS;
      case ">=":
        return val >= c.c - EPS;
      case ">":
        return allowBoundary ? val >= c.c - EPS : val > c.c + EPS;
    }
  }
  function isOnBoundary(c, x, y) {
    return Math.abs(c.a * x + c.b * y - c.c) < 1e-4;
  }
  function verifyPlottedLine(c, p1, p2, style) {
    if (p1.x === p2.x && p1.y === p2.y) {
      return { ok: false, reason: "same_point" };
    }
    const on1 = Math.abs(c.a * p1.x + c.b * p1.y - c.c) < 1e-5;
    const on2 = Math.abs(c.a * p2.x + c.b * p2.y - c.c) < 1e-5;
    if (!on1 || !on2) {
      return { ok: false, reason: "wrong_line" };
    }
    const expectedStyle = c.strict ? "dashed" : "solid";
    if (style !== expectedStyle) {
      return { ok: false, reason: "wrong_style" };
    }
    return { ok: true };
  }
  function halfPlaneSigned(c, p) {
    const diff = c.a * p.x + c.b * p.y - c.c;
    if (c.op === "<=" || c.op === "<") {
      return -diff;
    }
    return diff;
  }
  function clipPolygonByConstraint(poly, c) {
    if (poly.length === 0) return [];
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const curr = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const dCurr = halfPlaneSigned(c, curr);
      const dPrev = halfPlaneSigned(c, prev);
      const currIn = dCurr >= -EPS;
      const prevIn = dPrev >= -EPS;
      if (currIn !== prevIn) {
        const denom = dPrev - dCurr;
        const t = Math.abs(denom) > 1e-12 ? dPrev / denom : 0;
        out.push({
          x: prev.x + t * (curr.x - prev.x),
          y: prev.y + t * (curr.y - prev.y)
        });
      }
      if (currIn) {
        out.push(curr);
      }
    }
    return deduplicatePolygon(out);
  }
  function deduplicatePolygon(poly) {
    const res = [];
    for (const p of poly) {
      const last = res[res.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 1e-4) {
        res.push({
          x: Math.abs(p.x - Math.round(p.x)) < 1e-4 ? Math.round(p.x) : Number(p.x.toFixed(3)),
          y: Math.abs(p.y - Math.round(p.y)) < 1e-4 ? Math.round(p.y) : Number(p.y.toFixed(3))
        });
      }
    }
    if (res.length > 1) {
      const first = res[0];
      const last = res[res.length - 1];
      if (Math.hypot(first.x - last.x, first.y - last.y) <= 1e-4) {
        res.pop();
      }
    }
    return res;
  }
  function computeHalfPlanePolygon(c, gridMax) {
    const box = [
      { x: 0, y: 0 },
      { x: gridMax, y: 0 },
      { x: gridMax, y: gridMax },
      { x: 0, y: gridMax }
    ];
    return clipPolygonByConstraint(box, c);
  }
  function computeFeasiblePolygon(constraints, gridMax) {
    let poly = [
      { x: 0, y: 0 },
      { x: gridMax, y: 0 },
      { x: gridMax, y: gridMax },
      { x: 0, y: gridMax }
    ];
    for (const c of constraints) {
      poly = clipPolygonByConstraint(poly, c);
      if (poly.length === 0) break;
    }
    return poly;
  }
  function getLineEndpointsInBox(c, gridMax) {
    const pts = [];
    const add = (x, y) => {
      if (x >= -1e-4 && x <= gridMax + 1e-4 && y >= -1e-4 && y <= gridMax + 1e-4) {
        const clamped = {
          x: Math.max(0, Math.min(gridMax, x)),
          y: Math.max(0, Math.min(gridMax, y))
        };
        if (!pts.some((p) => Math.hypot(p.x - clamped.x, p.y - clamped.y) < 1e-3)) {
          pts.push(clamped);
        }
      }
    };
    if (Math.abs(c.b) > EPS) {
      add(0, c.c / c.b);
      add(gridMax, (c.c - c.a * gridMax) / c.b);
    }
    if (Math.abs(c.a) > EPS) {
      add(c.c / c.a, 0);
      add((c.c - c.b * gridMax) / c.a, gridMax);
    }
    if (pts.length < 2) return null;
    return [pts[0], pts[1]];
  }
  function buildFeasibleVertices(poly, constraints, objX, objY) {
    const list = poly.map((p) => {
      const isOpen = constraints.some((c) => c.strict && isOnBoundary(c, p.x, p.y));
      const impact = Number((objX * p.x + objY * p.y).toFixed(2));
      return {
        x: p.x,
        y: p.y,
        impact,
        isOpen,
        tested: false,
        isOptimal: false
      };
    });
    let bestImpact = -Infinity;
    for (const v of list) {
      if (!v.isOpen && v.impact > bestImpact) {
        bestImpact = v.impact;
      }
    }
    for (const v of list) {
      if (!v.isOpen && Math.abs(v.impact - bestImpact) < 1e-4) {
        v.isOptimal = true;
      }
    }
    return list;
  }
  function findViolatedConstraint(constraints, x, y) {
    for (const c of constraints) {
      if (!satisfiesConstraint(c, x, y, false)) {
        return c;
      }
    }
    return null;
  }
  function perpendicularSlack(c, x, y) {
    const norm = Math.hypot(c.a, c.b);
    if (norm < EPS) return 0;
    return halfPlaneSigned(c, { x, y }) / norm;
  }
  function formatSlope(dx, dy) {
    if (Math.abs(dx) < EPS) return "undef (vertical)";
    if (Math.abs(dy) < EPS) return "0 (horizontal)";
    const m = dy / dx;
    if (Math.abs(m - Math.round(m)) < 1e-4) return String(Math.round(m));
    const g = gcd(Math.abs(Math.round(dy)), Math.abs(Math.round(dx)));
    if (g > 0 && Math.abs(dy - Math.round(dy)) < 1e-4 && Math.abs(dx - Math.round(dx)) < 1e-4) {
      const num = Math.round(dy) / g;
      const den = Math.round(dx) / g;
      if (den < 0) return `${-num}/${-den}`;
      return `${num}/${den}`;
    }
    return m.toFixed(2);
  }
  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }
  function formatTestPointCheck(c, tx, ty) {
    const lhs = Number((c.a * tx + c.b * ty).toFixed(2));
    const valid = satisfiesConstraint(c, tx, ty, false);
    const sym = c.op === "<=" ? "\u2264" : c.op === ">=" ? "\u2265" : c.op;
    return {
      text: `(${tx},${ty}): ${lhs} ${sym} ${c.c} ${valid ? "\u2713 TRUE" : "\u2717 FALSE"}`,
      valid
    };
  }
  function findIntegerPointsOnConstraint(c, gridMax) {
    const pts = [];
    for (let x = 0; x <= gridMax; x++) {
      for (let y = 0; y <= gridMax; y++) {
        if (Math.abs(c.a * x + c.b * y - c.c) < 1e-5) {
          pts.push({ x, y });
        }
      }
    }
    if (pts.length >= 2) {
      return [pts[0], pts[pts.length - 1]];
    }
    const ep = getLineEndpointsInBox(c, gridMax);
    return ep ?? [{ x: 0, y: 0 }, { x: 1, y: 1 }];
  }

  // src/renderer.ts
  var COLOR_MAP = {
    cyan: {
      stroke: "#22d3ee",
      fill: "rgba(34, 211, 238, 0.14)",
      glow: "rgba(34, 211, 238, 0.55)",
      hatch: "rgba(34, 211, 238, 0.16)"
    },
    amber: {
      stroke: "#f59e0b",
      fill: "rgba(245, 158, 11, 0.14)",
      glow: "rgba(245, 158, 11, 0.55)",
      hatch: "rgba(245, 158, 11, 0.16)"
    },
    teal: {
      stroke: "#2dd4bf",
      fill: "rgba(45, 212, 191, 0.13)",
      glow: "rgba(45, 212, 191, 0.5)",
      hatch: "rgba(45, 212, 191, 0.15)"
    },
    orange: {
      stroke: "#fb923c",
      fill: "rgba(251, 146, 60, 0.15)",
      glow: "rgba(251, 146, 60, 0.6)",
      hatch: "rgba(251, 146, 60, 0.18)"
    }
  };
  var BlueprintRenderer = class {
    canvas;
    ctx;
    width = 800;
    height = 600;
    dpr = 1;
    bgImg = null;
    waterIcon = null;
    solarIcon = null;
    viewport = {
      originX: 80,
      originY: 520,
      size: 440,
      cellPx: 44,
      gridMax: 10
    };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable");
      this.ctx = ctx;
      this.loadImages();
    }
    loadImages() {
      const load = (src, assign) => {
        const img = new Image();
        img.onload = () => assign(img);
        img.src = src;
      };
      load("assets/bg_blueprint.png", (img) => this.bgImg = img);
      load("assets/icon_water.png", (img) => this.waterIcon = img);
      load("assets/icon_solar.png", (img) => this.solarIcon = img);
    }
    resize(cssW, cssH, gridMax) {
      this.width = Math.max(240, cssW);
      this.height = Math.max(240, cssH);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.computeViewport(gridMax);
    }
    computeViewport(gridMax) {
      const compact = this.height < 460 || this.width < 460;
      const padLeft = compact ? 52 : 76;
      const padRight = compact ? 24 : 38;
      const padTop = compact ? 50 : 66;
      const padBottom = compact ? 46 : 64;
      const availW = Math.max(120, this.width - padLeft - padRight);
      const availH = Math.max(120, this.height - padTop - padBottom);
      const size = Math.floor(Math.min(availW, availH));
      const cellPx = size / gridMax;
      const originX = Math.floor(padLeft + (availW - size) / 2);
      const originY = Math.floor(padTop + (availH - size) / 2 + size);
      this.viewport = { originX, originY, size, cellPx, gridMax };
    }
    gridToScreen(gx, gy) {
      const { originX, originY, cellPx } = this.viewport;
      return {
        sx: originX + gx * cellPx,
        sy: originY - gy * cellPx
      };
    }
    screenToGridExact(sx, sy) {
      const { originX, originY, cellPx } = this.viewport;
      return {
        x: (sx - originX) / cellPx,
        y: (originY - sy) / cellPx
      };
    }
    screenToGridSnapped(sx, sy) {
      const exact = this.screenToGridExact(sx, sy);
      const { gridMax } = this.viewport;
      if (exact.x < -0.55 || exact.x > gridMax + 0.55 || exact.y < -0.55 || exact.y > gridMax + 0.55) {
        return null;
      }
      return {
        x: Math.max(0, Math.min(gridMax, Math.round(exact.x))),
        y: Math.max(0, Math.min(gridMax, Math.round(exact.y)))
      };
    }
    render(state) {
      if (this.viewport.gridMax !== state.gridMax) {
        this.computeViewport(state.gridMax);
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (state.shakeTimer > 0) {
        const mag = Math.min(6, state.shakeTimer * 18);
        ctx.translate(
          Math.sin(state.time * 55) * mag,
          Math.cos(state.time * 47) * mag * 0.7
        );
      }
      this.drawBackdrop(ctx, state);
      this.drawGrid(ctx, state);
      if (state.isTitle) {
        this.drawTitleDemo(ctx, state.time);
        ctx.restore();
        return;
      }
      for (const item of state.constraints) {
        if (item.shaded) {
          this.drawHalfPlane(ctx, item.constraint, state.gridMax);
        }
      }
      const shadedCount = state.constraints.filter((c) => c.shaded).length;
      if (shadedCount >= 2 && state.feasiblePoly.length >= 3) {
        this.drawFeasibleRegion(ctx, state.feasiblePoly, state.time, state.prismScanned);
      }
      for (const item of state.constraints) {
        if (item.linePlotted) {
          this.drawConstraintLine(ctx, item.constraint, state.gridMax, item.pulseTimer);
        }
      }
      if (state.phase === "plot_line") {
        this.drawStraightedgePreview(ctx, state);
      }
      if (state.phase === "shade_halfplane" && state.hoverGrid) {
        this.drawShadeHoverReticle(ctx, state.hoverGrid, state.time);
      }
      for (const wave of state.prismWaves) {
        this.drawPrismWave(ctx, wave);
      }
      if (state.prismScanned && state.vertices.length > 0) {
        this.drawVertices(ctx, state);
      }
      if (state.tool === "caliper" && state.hoverExact) {
        this.drawThermalCaliper(ctx, state);
      }
      this.drawShatterShards(ctx, state.shards);
      this.drawTestPointFx(ctx, state.testPointFx);
      this.drawBreachFx(ctx, state.breachFx);
      if (state.heatwaveActive || state.heatwaveFlash > 0) {
        this.drawHeatwaveOverlay(ctx, state.time, state.heatwaveFlash);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, state) {
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.45,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      grad.addColorStop(0, "#0c2038");
      grad.addColorStop(1, "#050e1a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgImg) {
        ctx.save();
        ctx.globalAlpha = 0.26;
        const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
        const dw = this.bgImg.width * scale;
        const dh = this.bgImg.height * scale;
        ctx.drawImage(this.bgImg, (this.width - dw) / 2, (this.height - dh) / 2, dw, dh);
        ctx.restore();
      }
      const scanY = state.time * 32 % (this.height + 120) - 60;
      const scanGrad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
      scanGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
      scanGrad.addColorStop(0.5, "rgba(34, 211, 238, 0.045)");
      scanGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 30, this.width, 60);
    }
    drawGrid(ctx, state) {
      const { originX, originY, size, cellPx, gridMax } = this.viewport;
      ctx.save();
      ctx.fillStyle = "rgba(7, 19, 34, 0.72)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(originX, originY - size, size, size);
      ctx.strokeRect(originX, originY - size, size, size);
      for (let i = 0; i <= gridMax; i++) {
        const x = originX + i * cellPx;
        const y = originY - i * cellPx;
        const isMajor = i % 2 === 0;
        ctx.beginPath();
        ctx.strokeStyle = isMajor ? "rgba(56, 189, 248, 0.20)" : "rgba(56, 189, 248, 0.09)";
        ctx.lineWidth = isMajor ? 1 : 0.75;
        ctx.moveTo(x, originY);
        ctx.lineTo(x, originY - size);
        ctx.moveTo(originX, y);
        ctx.lineTo(originX + size, y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(125, 211, 252, 0.28)";
      for (let gx = 1; gx < gridMax; gx++) {
        for (let gy = 1; gy < gridMax; gy++) {
          const { sx, sy } = this.gridToScreen(gx, gy);
          ctx.fillRect(sx - 1, sy - 1, 2, 2);
        }
      }
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(originX, originY - size - 8);
      ctx.lineTo(originX, originY);
      ctx.lineTo(originX + size + 8, originY);
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(originX + size + 12, originY);
      ctx.lineTo(originX + size + 4, originY - 4.5);
      ctx.lineTo(originX + size + 4, originY + 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(originX, originY - size - 12);
      ctx.lineTo(originX - 4.5, originY - size - 4);
      ctx.lineTo(originX + 4.5, originY - size - 4);
      ctx.closePath();
      ctx.fill();
      const compact = size < 320;
      ctx.font = `${compact ? 10 : 12}px "Space Mono", monospace`;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i <= gridMax; i++) {
        if (compact && i % 2 !== 0) continue;
        const x = originX + i * cellPx;
        ctx.fillText(String(i), x, originY + 6);
      }
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let i = 1; i <= gridMax; i++) {
        if (compact && i % 2 !== 0) continue;
        const y = originY - i * cellPx;
        ctx.fillText(String(i), originX - 8, y);
      }
      const xLabelY = originY + (compact ? 22 : 28);
      ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#22d3ee";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const xLabelText = "X: EMERGENCY WATER (x \u2265 0)";
      ctx.fillText(xLabelText, originX + size * 0.5 + 10, xLabelY);
      if (this.waterIcon && !compact) {
        const tw = ctx.measureText(xLabelText).width;
        ctx.drawImage(this.waterIcon, originX + size * 0.5 - tw / 2 - 14, xLabelY - 11, 22, 22);
      }
      ctx.save();
      ctx.translate(originX - (compact ? 32 : 48), originY - size * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.font = `700 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = "#fbbf24";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const yLabelText = "Y: SOLAR GENERATORS (y \u2265 0)";
      ctx.fillText(yLabelText, 8, 0);
      if (this.solarIcon && !compact) {
        const tw = ctx.measureText(yLabelText).width;
        ctx.drawImage(this.solarIcon, -tw / 2 - 16, -11, 22, 22);
      }
      ctx.restore();
      if (!state.isTitle && state.hoverGrid) {
        const { sx, sy } = this.gridToScreen(state.hoverGrid.x, state.hoverGrid.y);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(sx, originY);
        ctx.lineTo(sx, sy);
        ctx.lineTo(originX, sy);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    drawTitleDemo(ctx, time) {
      const demoConstraints = [
        { id: "d1", label: "", formula: "x + y \u2264 8", a: 1, b: 1, c: 8, op: "<=", strict: false, color: "cyan", hint: "" },
        { id: "d2", label: "", formula: "2x + y \u2264 12", a: 2, b: 1, c: 12, op: "<=", strict: false, color: "amber", hint: "" },
        { id: "d3", label: "", formula: "y \u2265 1", a: 0, b: 1, c: 1, op: ">=", strict: false, color: "teal", hint: "" }
      ];
      for (const c of demoConstraints) {
        this.drawHalfPlane(ctx, c, 10);
      }
      const poly = computeFeasiblePolygon(demoConstraints, 10);
      this.drawFeasibleRegion(ctx, poly, time, true);
      for (const c of demoConstraints) {
        this.drawConstraintLine(ctx, c, 10, 0);
      }
      for (const p of poly) {
        const { sx, sy } = this.gridToScreen(p.x, p.y);
        const pulse = 5 + Math.sin(time * 3 + p.x) * 2;
        ctx.save();
        ctx.fillStyle = "#38bdf8";
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawHalfPlane(ctx, c, gridMax) {
      const poly = computeHalfPlanePolygon(c, gridMax);
      if (poly.length < 3) return;
      const palette = COLOR_MAP[c.color];
      ctx.save();
      ctx.beginPath();
      poly.forEach((p, idx) => {
        const { sx, sy } = this.gridToScreen(p.x, p.y);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = palette.fill;
      ctx.fill();
      ctx.clip();
      const { originX, originY, size } = this.viewport;
      ctx.strokeStyle = palette.hatch;
      ctx.lineWidth = 1;
      const step = 18;
      const dir = c.color === "amber" || c.color === "orange" ? -1 : 1;
      ctx.beginPath();
      for (let offset = -size; offset <= size * 2; offset += step) {
        if (dir === 1) {
          ctx.moveTo(originX + offset, originY);
          ctx.lineTo(originX + offset + size, originY - size);
        } else {
          ctx.moveTo(originX + offset, originY - size);
          ctx.lineTo(originX + offset + size, originY);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
    drawFeasibleRegion(ctx, poly, time, prismScanned) {
      if (poly.length < 3) return;
      ctx.save();
      ctx.beginPath();
      poly.forEach((p, i) => {
        const { sx, sy } = this.gridToScreen(p.x, p.y);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      const pulseAlpha = 0.22 + 0.06 * Math.sin(time * 2.8);
      ctx.fillStyle = prismScanned ? `rgba(16, 185, 129, ${pulseAlpha + 0.06})` : `rgba(56, 189, 248, ${pulseAlpha})`;
      ctx.fill();
      ctx.lineWidth = prismScanned ? 3 : 2.2;
      ctx.strokeStyle = prismScanned ? "#34d399" : "#7dd3fc";
      ctx.shadowColor = prismScanned ? "#10b981" : "#38bdf8";
      ctx.shadowBlur = prismScanned ? 16 : 10;
      ctx.stroke();
      let cx = 0;
      let cy = 0;
      for (const p of poly) {
        cx += p.x;
        cy += p.y;
      }
      cx /= poly.length;
      cy /= poly.length;
      const center = this.gridToScreen(cx, cy);
      ctx.shadowBlur = 0;
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = prismScanned ? "rgba(167, 243, 208, 0.92)" : "rgba(186, 230, 253, 0.85)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("FEASIBLE ZONE", center.sx, center.sy);
      ctx.restore();
    }
    drawConstraintLine(ctx, c, gridMax, pulseTimer) {
      const ep = getLineEndpointsInBox(c, gridMax);
      if (!ep) return;
      const p1 = this.gridToScreen(ep[0].x, ep[0].y);
      const p2 = this.gridToScreen(ep[1].x, ep[1].y);
      const palette = COLOR_MAP[c.color];
      ctx.save();
      if (pulseTimer > 0) {
        const t = Math.min(1, pulseTimer / 0.85);
        ctx.strokeStyle = `rgba(103, 232, 249, ${t * 0.85})`;
        ctx.lineWidth = 4 + (1 - t) * 18;
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 2.8;
      ctx.shadowColor = palette.glow;
      ctx.shadowBlur = 10;
      if (c.strict) {
        ctx.setLineDash([10, 7]);
      }
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
      ctx.setLineDash([]);
      const tPos = c.color === "amber" || c.color === "orange" ? 0.24 : 0.74;
      const mx = p1.sx + (p2.sx - p1.sx) * tPos;
      const my = p1.sy + (p2.sy - p1.sy) * tPos;
      ctx.shadowBlur = 0;
      ctx.font = '700 11px "Space Mono", monospace';
      const text = c.formula;
      const tw = ctx.measureText(text).width + 12;
      ctx.fillStyle = "rgba(5, 14, 26, 0.88)";
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, mx - tw / 2, my - 10, tw, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, mx, my);
      ctx.restore();
    }
    drawStraightedgePreview(ctx, state) {
      const p1 = state.firstPoint;
      const hover = state.hoverGrid;
      if (p1) {
        const s1 = this.gridToScreen(p1.x, p1.y);
        ctx.save();
        ctx.fillStyle = "#22d3ee";
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(s1.sx, s1.sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (hover && (hover.x !== p1.x || hover.y !== p1.y)) {
          const s2 = this.gridToScreen(hover.x, hover.y);
          const dx = hover.x - p1.x;
          const dy = hover.y - p1.y;
          const ext = this.extendLineToBox(p1, hover, state.gridMax);
          if (ext) {
            const e1 = this.gridToScreen(ext[0].x, ext[0].y);
            const e2 = this.gridToScreen(ext[1].x, ext[1].y);
            ctx.strokeStyle = state.lineStyle === "dashed" ? "#fbbf24" : "#38bdf8";
            ctx.lineWidth = 2.6;
            if (state.lineStyle === "dashed") ctx.setLineDash([10, 7]);
            ctx.beginPath();
            ctx.moveTo(e1.sx, e1.sy);
            ctx.lineTo(e2.sx, e2.sy);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.fillStyle = state.lineStyle === "dashed" ? "#fbbf24" : "#38bdf8";
          ctx.beginPath();
          ctx.arc(s2.sx, s2.sy, 5.5, 0, Math.PI * 2);
          ctx.fill();
          const slopeTxt = `m = ${formatSlope(dx, dy)}  (${hover.x},${hover.y})`;
          ctx.shadowBlur = 0;
          ctx.font = '700 11px "Space Mono", monospace';
          const tw = ctx.measureText(slopeTxt).width + 12;
          const bx = Math.min(this.width - tw - 8, Math.max(8, s2.sx + 12));
          const by = Math.max(8, s2.sy - 28);
          ctx.fillStyle = "rgba(7, 19, 34, 0.92)";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1;
          this.roundRect(ctx, bx, by, tw, 20, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#e0f2fe";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(slopeTxt, bx + 6, by + 10);
        }
        ctx.restore();
      } else if (hover) {
        const s = this.gridToScreen(hover.x, hover.y);
        ctx.save();
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(s.sx, s.sy, 8 + Math.sin(state.time * 6) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#22d3ee";
        ctx.beginPath();
        ctx.arc(s.sx, s.sy, 3, 0, Math.PI * 2);
        ctx.fill();
        const coord = `(${hover.x}, ${hover.y})`;
        ctx.font = '700 11px "Space Mono", monospace';
        const tw = ctx.measureText(coord).width + 10;
        const bx = Math.min(this.width - tw - 8, Math.max(8, s.sx + 12));
        const by = Math.max(8, s.sy - 24);
        ctx.fillStyle = "rgba(7, 19, 34, 0.9)";
        ctx.fillRect(bx, by, tw, 18);
        ctx.fillStyle = "#7dd3fc";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(coord, bx + 5, by + 9);
        ctx.restore();
      }
    }
    drawShadeHoverReticle(ctx, hover, time) {
      const s = this.gridToScreen(hover.x, hover.y);
      ctx.save();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.sx, s.sy, 10 + Math.sin(time * 7) * 2, 0, Math.PI * 2);
      ctx.stroke();
      const lbl = `Test (${hover.x},${hover.y})`;
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(lbl).width + 12;
      const bx = Math.min(this.width - tw - 8, Math.max(8, s.sx + 14));
      const by = Math.max(8, s.sy - 24);
      ctx.fillStyle = "rgba(7, 19, 34, 0.92)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1;
      this.roundRect(ctx, bx, by, tw, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, bx + 6, by + 10);
      ctx.restore();
    }
    drawPrismWave(ctx, wave) {
      const t = 1 - wave.timer / wave.maxTimer;
      const radius = t * this.viewport.size * 1.15;
      const alpha = Math.max(0, 1 - t);
      const c = this.gridToScreen(wave.cx, wave.cy);
      ctx.save();
      ctx.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.9})`;
      ctx.lineWidth = 3.5 * (1 - t * 0.6);
      ctx.shadowColor = "#10b981";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(c.sx, c.sy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawVertices(ctx, state) {
      for (const v of state.vertices) {
        const { sx, sy } = this.gridToScreen(v.x, v.y);
        const isSelected = state.selectedVertex !== null && Math.hypot(state.selectedVertex.x - v.x, state.selectedVertex.y - v.y) < 0.05;
        ctx.save();
        const pulse = isSelected ? 10 + Math.sin(state.time * 8) * 2 : 7.5 + Math.sin(state.time * 4 + v.x) * 1.2;
        if (v.isOpen) {
          ctx.strokeStyle = "#fbbf24";
          ctx.fillStyle = "#071321";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.translate(sx, sy);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = isSelected ? "#fde047" : v.tested ? "#34d399" : "#38bdf8";
          ctx.shadowColor = isSelected ? "#facc15" : "#22d3ee";
          ctx.shadowBlur = isSelected ? 20 : 12;
          const r = pulse * 0.85;
          ctx.fillRect(-r, -r, r * 2, r * 2);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.6;
          ctx.strokeRect(-r, -r, r * 2, r * 2);
          ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        }
        ctx.shadowBlur = 0;
        ctx.font = '700 11px "Space Mono", monospace';
        const label = v.isOpen ? `(${v.x},${v.y}) OPEN` : v.tested ? `(${v.x},${v.y}) I=${v.impact}` : `(${v.x},${v.y})`;
        const tw = ctx.measureText(label).width + 10;
        const offsetY = sy < this.viewport.originY - this.viewport.size + 28 ? 16 : -26;
        const bx = Math.min(this.width - tw - 6, Math.max(6, sx - tw / 2));
        const by = sy + offsetY;
        ctx.fillStyle = isSelected ? "rgba(250, 204, 21, 0.22)" : "rgba(5, 14, 26, 0.9)";
        ctx.strokeStyle = v.isOpen ? "#fbbf24" : isSelected ? "#fde047" : v.tested ? "#34d399" : "#38bdf8";
        ctx.lineWidth = isSelected ? 1.8 : 1.1;
        this.roundRect(ctx, bx, by, tw, 19, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isSelected ? "#fef08a" : v.isOpen ? "#fde68a" : "#f8fafc";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, bx + tw / 2, by + 9.5);
        ctx.restore();
      }
    }
    drawThermalCaliper(ctx, state) {
      const pt = state.hoverExact;
      if (!pt) return;
      if (pt.x < 0 || pt.x > state.gridMax || pt.y < 0 || pt.y > state.gridMax) return;
      const s = this.gridToScreen(pt.x, pt.y);
      ctx.save();
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(s.sx, s.sy, 14, 0, Math.PI * 2);
      ctx.moveTo(s.sx - 20, s.sy);
      ctx.lineTo(s.sx + 20, s.sy);
      ctx.moveTo(s.sx, s.sy - 20);
      ctx.lineTo(s.sx, s.sy + 20);
      ctx.stroke();
      const target = state.constraints[state.activeConstraintIndex]?.constraint ?? state.constraints[0]?.constraint;
      if (target) {
        const slack = perpendicularSlack(target, pt.x, pt.y);
        const slope = Math.abs(target.b) < 1e-5 ? "\u221E (vertical)" : formatSlope(-target.b, target.a);
        const realSlope = Math.abs(target.b) < 1e-5 ? "undef" : formatSlope(target.b, -target.a);
        const lines = [
          `CALIPER (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
          `Slope m = ${realSlope}`,
          `Slack: ${slack >= 0 ? "+" : ""}${slack.toFixed(2)} u`
        ];
        ctx.font = '700 11px "Space Mono", monospace';
        const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 14;
        const bx = Math.min(this.width - maxW - 10, Math.max(10, s.sx + 18));
        const by = Math.max(10, Math.min(this.height - 68, s.sy - 32));
        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.strokeStyle = "#fb923c";
        ctx.lineWidth = 1.4;
        this.roundRect(ctx, bx, by, maxW, 56, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fed7aa";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        lines.forEach((l, i) => ctx.fillText(l, bx + 7, by + 6 + i * 16));
        void slope;
      }
      ctx.restore();
    }
    drawShatterShards(ctx, shards) {
      for (const sh of shards) {
        const alpha = Math.max(0, sh.life / sh.maxLife);
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.angle);
        ctx.strokeStyle = sh.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(-sh.len / 2, 0);
        ctx.lineTo(sh.len / 2, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawTestPointFx(ctx, list) {
      for (const fx of list) {
        const alpha = Math.min(1, fx.timer / fx.maxTimer * 1.6);
        const { sx, sy } = this.gridToScreen(fx.x, fx.y);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fx.valid ? "#34d399" : "#fb7185";
        ctx.beginPath();
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 12px "Space Mono", monospace';
        const tw = ctx.measureText(fx.text).width + 14;
        const bx = Math.min(this.width - tw - 8, Math.max(8, sx - tw / 2));
        const by = Math.max(12, sy - 34 - (1 - fx.timer / fx.maxTimer) * 14);
        ctx.fillStyle = "rgba(5, 14, 26, 0.94)";
        ctx.strokeStyle = fx.valid ? "#34d399" : "#fb7185";
        ctx.lineWidth = 1.4;
        this.roundRect(ctx, bx, by, tw, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = fx.valid ? "#a7f3d0" : "#fecdd3";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(fx.text, bx + tw / 2, by + 12);
        ctx.restore();
      }
    }
    drawBreachFx(ctx, list) {
      for (const fx of list) {
        const t = 1 - fx.timer / fx.maxTimer;
        const { sx, sy } = this.gridToScreen(fx.x, fx.y);
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${1 - t})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx, sy, 8 + t * 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(sx - 7, sy - 7);
        ctx.lineTo(sx + 7, sy + 7);
        ctx.moveTo(sx + 7, sy - 7);
        ctx.lineTo(sx - 7, sy + 7);
        ctx.stroke();
        ctx.font = '700 11px "Chakra Petch", sans-serif';
        const txt = `BREACH: ${fx.label}`;
        const tw = ctx.measureText(txt).width + 14;
        const bx = Math.min(this.width - tw - 8, Math.max(8, sx - tw / 2));
        const by = Math.max(12, sy - 32);
        ctx.fillStyle = "rgba(69, 10, 10, 0.92)";
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 1.4;
        this.roundRect(ctx, bx, by, tw, 22, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fecdd3";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(txt, bx + tw / 2, by + 11);
        ctx.restore();
      }
    }
    drawHeatwaveOverlay(ctx, time, flash) {
      const pulse = 0.12 + 0.06 * Math.sin(time * 5) + flash * 0.25;
      ctx.save();
      ctx.strokeStyle = `rgba(251, 146, 60, ${Math.min(0.85, pulse * 2.4)})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, this.width - 8, this.height - 8);
      ctx.restore();
    }
    extendLineToBox(p1, p2, gridMax) {
      const a = p1.y - p2.y;
      const b = p2.x - p1.x;
      const c = a * p1.x + b * p1.y;
      return getLineEndpointsInBox(
        { id: "", label: "", formula: "", a, b, c, op: "<=", strict: false, color: "cyan", hint: "" },
        gridMax
      );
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
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedLevel: 1,
    totalCrates: 0
  };
  var SFX_TRACKS = {
    bgm: "assets/audio/bgm_tactical.mp3",
    snap: "assets/audio/sfx_snap.wav",
    valid: "assets/audio/sfx_valid_line.wav",
    shatter: "assets/audio/sfx_shatter.wav",
    shade: "assets/audio/sfx_shade.wav",
    prism: "assets/audio/sfx_prism.wav",
    vertex: "assets/audio/sfx_vertex_test.wav",
    breach: "assets/audio/sfx_breach.wav",
    heatwave: "assets/audio/sfx_heatwave.wav",
    crate: "assets/audio/sfx_crate.wav",
    victory: "assets/audio/sfx_victory.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var FeasibleRegionFortress = class {
    renderer;
    canvas;
    audio = createAudio({ bgmVolume: 0.34, sfxVolume: 0.72, muteStorageKey: "frf_muted" });
    audioLoaded = false;
    bgmStarted = false;
    saveData = { ...DEFAULT_SAVE };
    screen = "title";
    phase = "plot_line";
    levelIndex = 0;
    score = 0;
    lives = 3;
    crates = 0;
    redrawsThisLevel = 0;
    breachesThisLevel = 0;
    constraints = [];
    activeConstraintIndex = 0;
    lineStyle = "solid";
    tool = "straightedge";
    firstPoint = null;
    hoverGrid = null;
    hoverExact = null;
    feasiblePoly = [];
    vertices = [];
    selectedVertex = null;
    prismScanned = false;
    heatwaveTriggered = false;
    heatwaveFlash = 0;
    shards = [];
    testPointFx = [];
    breachFx = [];
    prismWaves = [];
    shakeTimer = 0;
    toastText = "";
    toastKind = "info";
    toastTimer = 0;
    time = 0;
    paused = false;
    rafId = 0;
    lastTs = 0;
    gamepadCooldown = 0;
    cursorGrid = { x: 4, y: 4 };
    // Cached DOM references
    elTitleOverlay;
    elModalOverlay;
    elModalTitle;
    elModalBody;
    elModalStats;
    elModalCrate;
    elModalPrimaryBtn;
    elModalSecondaryBtn;
    elHeatwaveBanner;
    elHeatwaveText;
    elPhaseBanner;
    elToast;
    elHudSector;
    elHudScore;
    elHudLives;
    elHudCrates;
    elObjFormula;
    elConstraintList;
    elVertexLog;
    elBtnSolid;
    elBtnDashed;
    elBtnStraightedge;
    elBtnPrism;
    elBtnCaliper;
    elBtnDeploy;
    elBtnMute;
    elBtnHint;
    elHintBox;
    elControlTip;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new BlueprintRenderer(this.canvas);
      this.bindDom();
      this.bindEvents();
      this.registerWindowHandle();
      this.initAsync();
    }
    async initAsync() {
      try {
        await document.fonts.ready;
      } catch {
      }
      const loaded = await loadState("frf_save_v1", DEFAULT_SAVE);
      this.saveData = {
        ...DEFAULT_SAVE,
        ...loaded,
        highScore: Number.isFinite(loaded?.highScore) ? Number(loaded.highScore) : 0,
        unlockedLevel: Number.isFinite(loaded?.unlockedLevel) ? Math.max(1, Math.min(LEVELS.length, Number(loaded.unlockedLevel))) : 1,
        totalCrates: Number.isFinite(loaded?.totalCrates) ? Number(loaded.totalCrates) : 0
      };
      registerAutoSave(
        () => ({
          frf_save_v1: {
            ...this.saveData,
            highScore: Math.max(this.saveData.highScore, this.score)
          }
        }),
        { intervalMs: 1e4 }
      );
      const bestEl = document.getElementById("title-best-score");
      if (bestEl && this.saveData.highScore > 0) {
        bestEl.textContent = `BEST SCORE: ${this.saveData.highScore}  \u2022  CRATES: ${this.saveData.totalCrates}`;
      }
      this.handleResize();
      this.updateMuteLabel();
      this.syncHud();
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    bindDom() {
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elModalOverlay = document.getElementById("modal-overlay");
      this.elModalTitle = document.getElementById("modal-title");
      this.elModalBody = document.getElementById("modal-body");
      this.elModalStats = document.getElementById("modal-stats");
      this.elModalCrate = document.getElementById("modal-crate");
      this.elModalPrimaryBtn = document.getElementById("modal-primary-btn");
      this.elModalSecondaryBtn = document.getElementById("modal-secondary-btn");
      this.elHeatwaveBanner = document.getElementById("heatwave-banner");
      this.elHeatwaveText = document.getElementById("heatwave-text");
      this.elPhaseBanner = document.getElementById("phase-banner");
      this.elToast = document.getElementById("toast-banner");
      this.elHudSector = document.getElementById("hud-sector");
      this.elHudScore = document.getElementById("hud-score");
      this.elHudLives = document.getElementById("hud-lives");
      this.elHudCrates = document.getElementById("hud-crates");
      this.elObjFormula = document.getElementById("obj-formula");
      this.elConstraintList = document.getElementById("constraint-list");
      this.elVertexLog = document.getElementById("vertex-log");
      this.elBtnSolid = document.getElementById("btn-solid");
      this.elBtnDashed = document.getElementById("btn-dashed");
      this.elBtnStraightedge = document.getElementById("btn-tool-straightedge");
      this.elBtnPrism = document.getElementById("btn-tool-prism");
      this.elBtnCaliper = document.getElementById("btn-tool-caliper");
      this.elBtnDeploy = document.getElementById("btn-deploy");
      this.elBtnMute = document.getElementById("btn-mute");
      this.elBtnHint = document.getElementById("btn-hint");
      this.elHintBox = document.getElementById("hint-box");
      this.elControlTip = document.getElementById("control-tip");
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      this.elControlTip.textContent = isTouch ? "Tap grid points to snap laser lines & test vertices." : "Click grid points to plot \u2022 [S/D] Solid/Dashed \u2022 [P] Prism \u2022 [C] Caliper";
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => {
        this.unlockAudio();
        this.playSfx("click");
        this.startNewCampaign();
      });
      this.elTitleOverlay.addEventListener("click", (ev) => {
        if (ev.target === this.elTitleOverlay) {
          this.unlockAudio();
          this.playSfx("click");
          this.startNewCampaign();
        }
      });
      this.elBtnSolid.addEventListener("click", () => {
        this.unlockAudio();
        this.setLineStyle("solid");
      });
      this.elBtnDashed.addEventListener("click", () => {
        this.unlockAudio();
        this.setLineStyle("dashed");
      });
      this.elBtnStraightedge.addEventListener("click", () => {
        this.unlockAudio();
        this.setTool("straightedge");
      });
      this.elBtnPrism.addEventListener("click", () => {
        this.unlockAudio();
        this.activatePrismLens();
      });
      this.elBtnCaliper.addEventListener("click", () => {
        this.unlockAudio();
        this.setTool(this.tool === "caliper" ? "straightedge" : "caliper");
      });
      this.elBtnDeploy.addEventListener("click", () => {
        this.unlockAudio();
        this.deploySelectedVertex();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.unlockAudio();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.elBtnHint.addEventListener("click", () => {
        this.unlockAudio();
        this.playSfx("click");
        this.elHintBox.classList.toggle("visible");
      });
      this.elModalPrimaryBtn.addEventListener("click", () => {
        this.unlockAudio();
        this.playSfx("click");
        if (this.screen === "level_clear") {
          if (this.levelIndex + 1 < LEVELS.length) {
            this.loadLevel(this.levelIndex + 1);
          } else {
            this.showCampaignVictory();
          }
        } else if (this.screen === "gameover") {
          this.loadLevel(this.levelIndex);
        } else if (this.screen === "victory") {
          this.startNewCampaign();
        }
      });
      this.elModalSecondaryBtn.addEventListener("click", () => {
        this.unlockAudio();
        this.playSfx("click");
        this.screen = "title";
        this.elModalOverlay.classList.add("hidden");
        this.elTitleOverlay.classList.remove("hidden");
        document.getElementById("hud-panel")?.classList.add("hidden");
        this.elPhaseBanner.classList.add("hidden");
        this.handleResize();
        this.syncHud();
      });
      this.canvas.addEventListener("pointermove", (ev) => {
        const rect = this.canvas.getBoundingClientRect();
        const sx = ev.clientX - rect.left;
        const sy = ev.clientY - rect.top;
        this.hoverExact = this.renderer.screenToGridExact(sx, sy);
        this.hoverGrid = this.renderer.screenToGridSnapped(sx, sy);
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoverGrid = null;
        this.hoverExact = null;
      });
      this.canvas.addEventListener("pointerdown", (ev) => {
        this.unlockAudio();
        const rect = this.canvas.getBoundingClientRect();
        const sx = ev.clientX - rect.left;
        const sy = ev.clientY - rect.top;
        this.hoverExact = this.renderer.screenToGridExact(sx, sy);
        const snapped = this.renderer.screenToGridSnapped(sx, sy);
        this.hoverGrid = snapped;
        if (this.screen === "playing" && snapped) {
          this.handleGridTap(snapped, this.hoverExact);
        }
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          if (this.screen === "title") {
            ev.preventDefault();
            this.unlockAudio();
            this.startNewCampaign();
            return;
          }
          if (this.screen === "playing" && this.phase === "optimize_vertex" && this.selectedVertex) {
            ev.preventDefault();
            this.deploySelectedVertex();
            return;
          }
        }
        if (this.screen !== "playing") return;
        const k = ev.key.toLowerCase();
        if (k === "s") this.setLineStyle("solid");
        else if (k === "d") this.setLineStyle("dashed");
        else if (k === "p") this.activatePrismLens();
        else if (k === "c") this.setTool(this.tool === "caliper" ? "straightedge" : "caliper");
        else if (k === "escape") {
          this.firstPoint = null;
          this.syncHud();
        }
      });
      window.addEventListener("resize", () => this.handleResize());
    }
    unlockAudio() {
      this.audio.unlock();
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        this.audio.load(SFX_TRACKS).then(() => {
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
          }
        });
      } else if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    playSfx(key) {
      if (!this.audioLoaded) return;
      this.audio.playSfx(key);
    }
    updateMuteLabel() {
      this.elBtnMute.textContent = this.audio.isMuted() ? "AUDIO: OFF" : "AUDIO: ON";
    }
    handleResize() {
      const wrap = document.getElementById("map-wrap");
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const lvl = this.currentLevel();
      this.renderer.resize(rect.width, rect.height, lvl.gridMax);
    }
    currentLevel() {
      return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, this.levelIndex))];
    }
    startNewCampaign() {
      this.score = 0;
      this.crates = 0;
      this.elTitleOverlay.classList.add("hidden");
      this.elModalOverlay.classList.add("hidden");
      this.loadLevel(0);
    }
    loadLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.currentLevel();
      this.screen = "playing";
      this.phase = "plot_line";
      this.lives = 3;
      this.redrawsThisLevel = 0;
      this.breachesThisLevel = 0;
      this.activeConstraintIndex = 0;
      this.lineStyle = "solid";
      this.tool = "straightedge";
      this.firstPoint = null;
      this.feasiblePoly = [];
      this.vertices = [];
      this.selectedVertex = null;
      this.prismScanned = false;
      this.heatwaveTriggered = false;
      this.heatwaveFlash = 0;
      this.shards = [];
      this.testPointFx = [];
      this.breachFx = [];
      this.prismWaves = [];
      this.constraints = lvl.constraints.map((c) => ({
        constraint: c,
        linePlotted: false,
        shaded: false,
        pulseTimer: 0
      }));
      this.elTitleOverlay.classList.add("hidden");
      this.elModalOverlay.classList.add("hidden");
      this.elHeatwaveBanner.classList.add("hidden");
      this.elHintBox.classList.remove("visible");
      document.getElementById("hud-panel")?.classList.remove("hidden");
      this.elPhaseBanner.classList.remove("hidden");
      this.handleResize();
      this.showToast(`Sector ${lvl.id}: Plot ${lvl.constraints[0].formula}`, "info", 3);
      this.syncHud();
    }
    setLineStyle(style) {
      this.lineStyle = style;
      this.playSfx("click");
      this.syncHud();
    }
    setTool(mode) {
      this.tool = mode;
      this.playSfx("click");
      this.syncHud();
    }
    activatePrismLens() {
      if (this.screen !== "playing") return;
      if (this.phase !== "prism_scan" && this.phase !== "optimize_vertex") {
        this.showToast("Finish plotting & shading all constraints first!", "warn", 2.4);
        this.playSfx("click");
        return;
      }
      this.tool = "prism";
      this.prismScanned = true;
      this.phase = "optimize_vertex";
      this.testPointFx = [];
      this.playSfx("prism");
      let cx = 4;
      let cy = 4;
      if (this.feasiblePoly.length > 0) {
        cx = this.feasiblePoly.reduce((s, p) => s + p.x, 0) / this.feasiblePoly.length;
        cy = this.feasiblePoly.reduce((s, p) => s + p.y, 0) / this.feasiblePoly.length;
      }
      this.prismWaves.push({ cx, cy, timer: 0.9, maxTimer: 0.9 });
      this.showToast("Prism Scan complete! Tap corner vertices to test Relief Impact.", "ok", 3.2);
      this.syncHud();
    }
    handleGridTap(gridPt, exactPt) {
      const lvl = this.currentLevel();
      if (this.phase === "plot_line") {
        const active = this.constraints[this.activeConstraintIndex];
        if (!active) return;
        if (!this.firstPoint) {
          this.firstPoint = { ...gridPt };
          this.playSfx("snap");
          navigator.vibrate?.(10);
          this.syncHud();
          return;
        }
        if (this.firstPoint.x === gridPt.x && this.firstPoint.y === gridPt.y) {
          this.firstPoint = null;
          this.playSfx("click");
          this.syncHud();
          return;
        }
        const check = verifyPlottedLine(active.constraint, this.firstPoint, gridPt, this.lineStyle);
        if (check.ok) {
          active.linePlotted = true;
          active.p1 = { ...this.firstPoint };
          active.p2 = { ...gridPt };
          active.pulseTimer = 0.85;
          this.firstPoint = null;
          this.phase = "shade_halfplane";
          this.score += 50;
          this.playSfx("valid");
          navigator.vibrate?.(18);
          this.showToast(
            `Boundary locked! Now tap a TEST POINT on the valid side of ${active.constraint.formula}.`,
            "ok",
            3.4
          );
        } else {
          this.spawnLineShatter(this.firstPoint, gridPt);
          this.firstPoint = null;
          this.redrawsThisLevel++;
          this.shakeTimer = 0.28;
          this.playSfx("shatter");
          navigator.vibrate?.(25);
          if (check.reason === "wrong_style") {
            const needed = active.constraint.strict ? "DASHED (< or >)" : "SOLID (\u2264 or \u2265)";
            this.showToast(`Line shattered! ${active.constraint.formula} needs a ${needed} line.`, "err", 3.6);
          } else {
            this.showToast(
              `Line shattered! Recheck points on ${active.constraint.formula}.`,
              "err",
              3.4
            );
          }
        }
        this.syncHud();
        return;
      }
      if (this.phase === "shade_halfplane") {
        const active = this.constraints[this.activeConstraintIndex];
        if (!active) return;
        if (isOnBoundary(active.constraint, gridPt.x, gridPt.y)) {
          this.showToast("Pick a test point OFF the boundary line!", "warn", 2.4);
          this.playSfx("click");
          return;
        }
        const res = formatTestPointCheck(active.constraint, gridPt.x, gridPt.y);
        this.testPointFx.push({
          x: gridPt.x,
          y: gridPt.y,
          text: res.text,
          valid: res.valid,
          timer: 2.2,
          maxTimer: 2.2
        });
        if (res.valid) {
          active.shaded = true;
          this.score += 50;
          this.playSfx("shade");
          navigator.vibrate?.(15);
          this.advanceAfterShade();
        } else {
          this.playSfx("breach");
          this.showToast(`${res.text} \u2014 Tap the OTHER side to shade valid half-plane!`, "warn", 3);
        }
        this.syncHud();
        return;
      }
      if (this.phase === "prism_scan") {
        this.activatePrismLens();
        return;
      }
      if (this.phase === "optimize_vertex") {
        const activeConstraints = this.constraints.filter((c) => c.shaded).map((c) => c.constraint);
        let nearest = null;
        let bestDist = 0.65;
        for (const v of this.vertices) {
          const d = Math.hypot(v.x - exactPt.x, v.y - exactPt.y);
          if (d < bestDist) {
            bestDist = d;
            nearest = v;
          }
        }
        if (nearest) {
          if (nearest.isOpen) {
            this.triggerBreach(nearest.x, nearest.y, "Open Dashed Boundary");
            return;
          }
          const alreadySelected = this.selectedVertex && Math.hypot(this.selectedVertex.x - nearest.x, this.selectedVertex.y - nearest.y) < 0.05;
          nearest.tested = true;
          this.selectedVertex = { x: nearest.x, y: nearest.y };
          this.playSfx("vertex");
          navigator.vibrate?.(12);
          this.showToast(
            `Vertex (${nearest.x}, ${nearest.y}) \u2192 Impact = ${lvl.objX}(${nearest.x}) + ${lvl.objY}(${nearest.y}) = ${nearest.impact}`,
            "info",
            3
          );
          if (alreadySelected) {
            this.deploySelectedVertex();
            return;
          }
          this.syncHud();
          return;
        }
        const violated = findViolatedConstraint(activeConstraints, exactPt.x, exactPt.y);
        if (violated) {
          this.triggerBreach(gridPt.x, gridPt.y, violated.label);
          return;
        }
        const interiorImpact = Math.round(lvl.objX * gridPt.x + lvl.objY * gridPt.y);
        this.showToast(
          `Interior point (${gridPt.x},${gridPt.y}) = ${interiorImpact}. Maximum always lies at a CORNER vertex!`,
          "info",
          3
        );
        this.playSfx("click");
      }
    }
    advanceAfterShade() {
      const lvl = this.currentLevel();
      const shadedConstraints = this.constraints.filter((c) => c.shaded).map((c) => c.constraint);
      this.feasiblePoly = computeFeasiblePolygon(shadedConstraints, lvl.gridMax);
      const nextIdx = this.constraints.findIndex((c) => !c.shaded);
      if (nextIdx !== -1) {
        this.activeConstraintIndex = nextIdx;
        this.phase = "plot_line";
        this.elHintBox.classList.remove("visible");
        this.showToast(
          `Half-plane shaded! Next: plot ${this.constraints[nextIdx].constraint.formula}`,
          "ok",
          2.8
        );
        return;
      }
      if (lvl.heatwaveConstraint && !this.heatwaveTriggered) {
        this.heatwaveTriggered = true;
        this.heatwaveFlash = 1;
        this.playSfx("heatwave");
        navigator.vibrate?.([30, 40, 30]);
        this.constraints.push({
          constraint: lvl.heatwaveConstraint,
          linePlotted: false,
          shaded: false,
          pulseTimer: 0
        });
        this.activeConstraintIndex = this.constraints.length - 1;
        this.phase = "plot_line";
        this.elHeatwaveText.textContent = lvl.heatwaveMessage ?? "HEATWAVE! New constraint added.";
        this.elHeatwaveBanner.classList.remove("hidden");
        this.showToast(`HEATWAVE! Plot ${lvl.heatwaveConstraint.formula}`, "err", 4);
        return;
      }
      this.vertices = buildFeasibleVertices(
        this.feasiblePoly,
        shadedConstraints,
        lvl.objX,
        lvl.objY
      );
      this.phase = "prism_scan";
      this.showToast("Feasible Region formed! Activate PRISM LENS to highlight corner vertices.", "ok", 3.6);
    }
    triggerBreach(gx, gy, label) {
      this.lives = Math.max(0, this.lives - 1);
      this.breachesThisLevel++;
      this.shakeTimer = 0.35;
      this.playSfx("breach");
      navigator.vibrate?.(35);
      this.breachFx.push({ x: gx, y: gy, label, timer: 1.6, maxTimer: 1.6 });
      this.showToast(`CONSTRAINT BREACH! Violates ${label}. Integrity -1`, "err", 3.2);
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.showModal(
          "FORTRESS BREACHED",
          "Too many constraint wall breaches compromised the relief plan. Re-evaluate the feasible region and try again!",
          `Score: ${this.score}  \u2022  Sector: ${this.currentLevel().code}`,
          false,
          "RETRY SECTOR",
          "MAIN MENU"
        );
      }
      this.syncHud();
    }
    deploySelectedVertex() {
      if (this.screen !== "playing" || this.phase !== "optimize_vertex" || !this.selectedVertex) return;
      const lvl = this.currentLevel();
      const chosen = this.vertices.find(
        (v) => Math.hypot(v.x - this.selectedVertex.x, v.y - this.selectedVertex.y) < 0.05
      );
      if (!chosen) return;
      if (chosen.isOptimal) {
        const basePts = 200 + chosen.impact * 4;
        const surplus = this.breachesThisLevel === 0 && this.redrawsThisLevel <= 1;
        const bonus = surplus ? lvl.surplusBonus : 0;
        this.score += basePts + bonus;
        if (surplus) {
          this.crates += 1;
          this.saveData.totalCrates += 1;
          this.playSfx("crate");
        } else {
          this.playSfx("victory");
        }
        this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
        this.saveData.unlockedLevel = Math.max(
          this.saveData.unlockedLevel,
          Math.min(LEVELS.length, this.levelIndex + 2)
        );
        void saveState("frf_save_v1", this.saveData);
        this.screen = "level_clear";
        const isLast = this.levelIndex + 1 >= LEVELS.length;
        this.showModal(
          `${lvl.code} OPTIMIZED`,
          `Optimal allocation locked at (${chosen.x} Water, ${chosen.y} Solar) with maximum Relief Impact = ${chosen.impact}!`,
          `Sector Bonus: +${basePts}${surplus ? `  \u2022  Surplus Crate: +${bonus}` : ""}  \u2022  Total: ${this.score}`,
          surplus,
          isLast ? "COMPLETE CAMPAIGN" : "NEXT SECTOR",
          "MAIN MENU"
        );
        this.syncHud();
      } else {
        const best = this.vertices.find((v) => v.isOptimal);
        this.playSfx("breach");
        this.showToast(
          `Not optimal! (${chosen.x},${chosen.y}) gives I = ${chosen.impact}. Test other corner vertices for higher impact!`,
          "warn",
          3.6
        );
        void best;
      }
    }
    showCampaignVictory() {
      this.screen = "victory";
      this.playSfx("victory");
      this.showModal(
        "CITY RELIEF SECURED",
        "All 5 tactical sectors optimized! Your feasible region logistics saved the city across every constraint and heatwave.",
        `Final Score: ${this.score}  \u2022  Surplus Crates Unlocked: ${this.crates}`,
        this.crates > 0,
        "PLAY AGAIN",
        "MAIN MENU"
      );
      this.syncHud();
    }
    showModal(title, body, stats, showCrate, primaryLabel, secondaryLabel) {
      this.elModalTitle.textContent = title;
      this.elModalBody.textContent = body;
      this.elModalStats.textContent = stats;
      this.elModalCrate.classList.toggle("hidden", !showCrate);
      this.elModalPrimaryBtn.textContent = primaryLabel;
      this.elModalSecondaryBtn.textContent = secondaryLabel;
      this.elModalOverlay.classList.remove("hidden");
    }
    spawnLineShatter(p1, p2) {
      const s1 = this.renderer.gridToScreen(p1.x, p1.y);
      const s2 = this.renderer.gridToScreen(p2.x, p2.y);
      const baseAngle = Math.atan2(s2.sy - s1.sy, s2.sx - s1.sx);
      const count = 16;
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = s1.sx + (s2.sx - s1.sx) * t;
        const y = s1.sy + (s2.sy - s1.sy) * t;
        const spread = (Math.random() - 0.5) * 2.4;
        const speed = 70 + Math.random() * 140;
        this.shards.push({
          x,
          y,
          vx: Math.cos(baseAngle + Math.PI / 2 + spread) * speed,
          vy: Math.sin(baseAngle + Math.PI / 2 + spread) * speed,
          len: 10 + Math.random() * 14,
          angle: baseAngle + (Math.random() - 0.5) * 0.6,
          vAngle: (Math.random() - 0.5) * 9,
          life: 0.75,
          maxLife: 0.75,
          color: i % 2 === 0 ? "#fb7185" : "#38bdf8"
        });
      }
    }
    showToast(text, kind, duration = 2.8) {
      this.toastText = text;
      this.toastKind = kind;
      this.toastTimer = duration;
      this.elToast.textContent = text;
      this.elToast.className = `toast-banner visible toast-${kind}`;
    }
    syncHud() {
      const lvl = this.currentLevel();
      this.elHudSector.textContent = `${lvl.code}: ${lvl.name}`;
      this.elHudScore.textContent = String(this.score);
      this.elHudLives.textContent = "\u25C6".repeat(this.lives) + "\u25C7".repeat(Math.max(0, 3 - this.lives));
      this.elHudCrates.textContent = String(this.crates);
      this.elObjFormula.textContent = `MAXIMIZE ${lvl.objLabel}`;
      const active = this.constraints[this.activeConstraintIndex];
      if (this.screen !== "playing") {
        this.elPhaseBanner.textContent = "TACTICAL BLUEPRINT STANDBY";
      } else if (this.phase === "plot_line" && active) {
        const styleWord = active.constraint.strict ? "DASHED" : "SOLID";
        this.elPhaseBanner.textContent = this.firstPoint ? `STEP 1: Snap 2nd point for ${active.constraint.formula} (${styleWord})` : `STEP 1: Plot ${active.constraint.formula} \u2014 Select ${styleWord} & snap 2 points`;
      } else if (this.phase === "shade_halfplane" && active) {
        this.elPhaseBanner.textContent = `STEP 2: Tap a TEST POINT on the valid side of ${active.constraint.formula}`;
      } else if (this.phase === "prism_scan") {
        this.elPhaseBanner.textContent = "STEP 3: Activate PRISM LENS to scan feasible corner vertices";
      } else if (this.phase === "optimize_vertex") {
        this.elPhaseBanner.textContent = `STEP 4: Test corner vertices in ${lvl.objLabel}, then DEPLOY optimal corner`;
      }
      if (active && (this.phase === "plot_line" || this.phase === "shade_halfplane")) {
        this.elHintBox.textContent = this.phase === "plot_line" ? `Hint: ${active.constraint.hint}` : `Hint: Test (0,0) or another point \u2014 if true, shade that side!`;
      } else {
        this.elHintBox.textContent = `Hint: Evaluate ${lvl.objLabel} at each glowing solid diamond vertex.`;
      }
      this.elConstraintList.innerHTML = "";
      this.constraints.forEach((item, idx) => {
        const div = document.createElement("div");
        const isCurrent = this.screen === "playing" && (this.phase === "plot_line" || this.phase === "shade_halfplane") && idx === this.activeConstraintIndex;
        div.className = `constraint-row ${item.shaded ? "done" : isCurrent ? "active" : "pending"}${item.constraint.isHeatwave ? " heatwave" : ""}`;
        const status = item.shaded ? "SHADED \u2713" : item.linePlotted ? "SHADE NOW" : isCurrent ? "PLOT LINE" : "QUEUED";
        div.innerHTML = `
        <div class="c-left">
          <span class="c-dot dot-${item.constraint.color}"></span>
          <span class="c-formula">${item.constraint.formula}</span>
          <span class="c-label">${item.constraint.label}</span>
        </div>
        <span class="c-status">${status}</span>
      `;
        this.elConstraintList.appendChild(div);
      });
      this.elVertexLog.innerHTML = "";
      if (!this.prismScanned) {
        this.elVertexLog.innerHTML = '<div class="v-empty">Scan feasible region with Prism Lens to reveal vertices.</div>';
      } else {
        for (const v of this.vertices) {
          const btn = document.createElement("button");
          btn.type = "button";
          const isSel = this.selectedVertex !== null && Math.hypot(this.selectedVertex.x - v.x, this.selectedVertex.y - v.y) < 0.05;
          btn.className = `v-chip ${v.isOpen ? "open" : isSel ? "selected" : v.tested ? "tested" : ""}`;
          btn.textContent = v.isOpen ? `(${v.x},${v.y}) OPEN` : v.tested ? `(${v.x},${v.y}) \u2192 ${v.impact}` : `(${v.x},${v.y}) ?`;
          btn.addEventListener("click", () => {
            this.unlockAudio();
            if (v.isOpen) {
              this.triggerBreach(v.x, v.y, "Open Dashed Boundary");
            } else {
              v.tested = true;
              this.selectedVertex = { x: v.x, y: v.y };
              this.playSfx("vertex");
              this.syncHud();
            }
          });
          this.elVertexLog.appendChild(btn);
        }
      }
      this.elBtnSolid.classList.toggle("active", this.lineStyle === "solid");
      this.elBtnDashed.classList.toggle("active", this.lineStyle === "dashed");
      this.elBtnStraightedge.classList.toggle("active", this.tool === "straightedge");
      this.elBtnPrism.classList.toggle("active", this.tool === "prism" || this.phase === "prism_scan");
      this.elBtnPrism.classList.toggle("pulse-cta", this.phase === "prism_scan");
      this.elBtnCaliper.classList.toggle("active", this.tool === "caliper");
      const canDeploy = this.screen === "playing" && this.phase === "optimize_vertex" && this.selectedVertex !== null;
      this.elBtnDeploy.disabled = !canDeploy;
      this.elBtnDeploy.textContent = this.selectedVertex ? `DEPLOY AT (${this.selectedVertex.x}, ${this.selectedVertex.y})` : "SELECT A VERTEX";
    }
    pollGamepad(dt) {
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
      const gridMax = this.currentLevel().gridMax;
      if (Math.abs(ax) > 0.45 || Math.abs(ay) > 0.45) {
        this.cursorGrid.x = Math.max(0, Math.min(gridMax, this.cursorGrid.x + Math.sign(ax)));
        this.cursorGrid.y = Math.max(0, Math.min(gridMax, this.cursorGrid.y - Math.sign(ay)));
        this.hoverGrid = { ...this.cursorGrid };
        this.hoverExact = { ...this.cursorGrid };
        this.gamepadCooldown = 0.16;
      }
      if (pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.28;
        if (this.screen === "title") this.startNewCampaign();
        else if (this.screen === "playing") this.handleGridTap(this.cursorGrid, this.cursorGrid);
      } else if (pad.buttons[1]?.pressed) {
        this.gamepadCooldown = 0.28;
        this.setLineStyle(this.lineStyle === "solid" ? "dashed" : "solid");
      } else if (pad.buttons[2]?.pressed) {
        this.gamepadCooldown = 0.28;
        this.activatePrismLens();
      }
    }
    step(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.time += clampedDt;
      this.pollGamepad(clampedDt);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - clampedDt);
      if (this.heatwaveFlash > 0) this.heatwaveFlash = Math.max(0, this.heatwaveFlash - clampedDt * 0.9);
      for (const c of this.constraints) {
        if (c.pulseTimer > 0) c.pulseTimer = Math.max(0, c.pulseTimer - clampedDt);
      }
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const s = this.shards[i];
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vy += 190 * clampedDt;
        s.angle += s.vAngle * clampedDt;
        s.life -= clampedDt;
        if (s.life <= 0) this.shards.splice(i, 1);
      }
      for (let i = this.testPointFx.length - 1; i >= 0; i--) {
        this.testPointFx[i].timer -= clampedDt;
        if (this.testPointFx[i].timer <= 0) this.testPointFx.splice(i, 1);
      }
      for (let i = this.breachFx.length - 1; i >= 0; i--) {
        this.breachFx[i].timer -= clampedDt;
        if (this.breachFx[i].timer <= 0) this.breachFx.splice(i, 1);
      }
      for (let i = this.prismWaves.length - 1; i >= 0; i--) {
        this.prismWaves[i].timer -= clampedDt;
        if (this.prismWaves[i].timer <= 0) this.prismWaves.splice(i, 1);
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= clampedDt;
        if (this.toastTimer <= 0) {
          this.elToast.classList.remove("visible");
        }
      }
      this.renderFrame();
    }
    renderFrame() {
      const lvl = this.currentLevel();
      this.renderer.render({
        isTitle: this.screen === "title",
        time: this.time,
        gridMax: lvl.gridMax,
        phase: this.phase,
        tool: this.tool,
        lineStyle: this.lineStyle,
        constraints: this.constraints,
        activeConstraintIndex: this.activeConstraintIndex,
        firstPoint: this.firstPoint,
        hoverGrid: this.hoverGrid,
        hoverExact: this.hoverExact,
        feasiblePoly: this.feasiblePoly,
        vertices: this.vertices,
        selectedVertex: this.selectedVertex,
        prismScanned: this.prismScanned,
        heatwaveActive: this.heatwaveTriggered,
        heatwaveFlash: this.heatwaveFlash,
        shards: this.shards,
        testPointFx: this.testPointFx,
        breachFx: this.breachFx,
        prismWaves: this.prismWaves,
        objX: lvl.objX,
        objY: lvl.objY,
        shakeTimer: this.shakeTimer
      });
    }
    loop(ts) {
      const dt = (ts - this.lastTs) / 1e3;
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
      }
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    /** Helper for deterministic automated verification & playtests. */
    autoSolveStep() {
      if (this.screen === "title") {
        this.startNewCampaign();
        return;
      }
      if (this.screen !== "playing") return;
      const lvl = this.currentLevel();
      if (this.phase === "plot_line") {
        const active = this.constraints[this.activeConstraintIndex];
        if (!active) return;
        this.lineStyle = active.constraint.strict ? "dashed" : "solid";
        const [p1, p2] = findIntegerPointsOnConstraint(active.constraint, lvl.gridMax);
        this.firstPoint = null;
        this.handleGridTap(p1, p1);
        this.handleGridTap(p2, p2);
      } else if (this.phase === "shade_halfplane") {
        const active = this.constraints[this.activeConstraintIndex];
        if (!active) return;
        for (let x = 0; x <= lvl.gridMax; x++) {
          for (let y = 0; y <= lvl.gridMax; y++) {
            if (!isOnBoundary(active.constraint, x, y) && satisfiesConstraint(active.constraint, x, y, false)) {
              this.handleGridTap({ x, y }, { x, y });
              return;
            }
          }
        }
      } else if (this.phase === "prism_scan") {
        this.activatePrismLens();
      } else if (this.phase === "optimize_vertex") {
        const best = this.vertices.find((v) => v.isOptimal);
        if (best) {
          best.tested = true;
          this.selectedVertex = { x: best.x, y: best.y };
          this.deploySelectedVertex();
        }
      }
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const mappedScreen = self.screen === "title" ? "title" : self.screen === "gameover" ? "gameover" : "playing";
          return {
            screen: mappedScreen,
            subscreen: self.screen,
            phase: self.phase,
            level: self.levelIndex + 1,
            score: self.score,
            lives: self.lives,
            crates: self.crates,
            activeConstraintIndex: self.activeConstraintIndex,
            lineStyle: self.lineStyle,
            tool: self.tool,
            prismScanned: self.prismScanned,
            heatwaveActive: self.heatwaveTriggered,
            selectedVertex: self.selectedVertex,
            player: self.hoverGrid ?? self.cursorGrid
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startLevel(index) {
          self.loadLevel(index);
        },
        autoSolveStep() {
          self.autoSolveStep();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new FeasibleRegionFortress();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL21hdGgudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNvZGU6ICdTRUMtMDEnLFxuICAgIG5hbWU6ICdIYXJib3IgRGVwb3QnLFxuICAgIGJyaWVmaW5nOiAnQWxsb2NhdGUgV2F0ZXIgKHgpICYgU29sYXIgKHkpIHVuZGVyIHdhcmVob3VzZSBhbmQgYnVkZ2V0IGNhcHMuJyxcbiAgICBncmlkTWF4OiAxMCxcbiAgICBvYmpYOiA1LFxuICAgIG9ialk6IDQsXG4gICAgb2JqTGFiZWw6ICdJID0gNXggKyA0eScsXG4gICAgc3VycGx1c0JvbnVzOiAxNTAsXG4gICAgY29uc3RyYWludHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMV9jMScsXG4gICAgICAgIGxhYmVsOiAnV2FyZWhvdXNlIFNwYWNlJyxcbiAgICAgICAgZm9ybXVsYTogJ3ggKyB5IFx1MjI2NCA4JyxcbiAgICAgICAgYTogMSxcbiAgICAgICAgYjogMSxcbiAgICAgICAgYzogOCxcbiAgICAgICAgb3A6ICc8PScsXG4gICAgICAgIHN0cmljdDogZmFsc2UsXG4gICAgICAgIGNvbG9yOiAnY3lhbicsXG4gICAgICAgIGhpbnQ6ICdTb2xpZCBsaW5lIHRocm91Z2ggKDAsIDgpIGFuZCAoOCwgMCknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMV9jMicsXG4gICAgICAgIGxhYmVsOiAnRW1lcmdlbmN5IEJ1ZGdldCcsXG4gICAgICAgIGZvcm11bGE6ICcyeCArIHkgXHUyMjY0IDEyJyxcbiAgICAgICAgYTogMixcbiAgICAgICAgYjogMSxcbiAgICAgICAgYzogMTIsXG4gICAgICAgIG9wOiAnPD0nLFxuICAgICAgICBzdHJpY3Q6IGZhbHNlLFxuICAgICAgICBjb2xvcjogJ2FtYmVyJyxcbiAgICAgICAgaGludDogJ1NvbGlkIGxpbmUgdGhyb3VnaCAoNiwgMCkgYW5kICgyLCA4KScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnU0VDLTAyJyxcbiAgICBuYW1lOiAnTWlkdG93biBHcmlkJyxcbiAgICBicmllZmluZzogJ0JhbGFuY2UgY2FyZ28gd2VpZ2h0ICYgdHJhbnNwb3J0IGxpbWl0cy4gV2F0Y2ggZm9yIHRoZXJtYWwgc3VyZ2VzIScsXG4gICAgZ3JpZE1heDogMTAsXG4gICAgb2JqWDogNCxcbiAgICBvYmpZOiA2LFxuICAgIG9iakxhYmVsOiAnSSA9IDR4ICsgNnknLFxuICAgIHN1cnBsdXNCb251czogMjAwLFxuICAgIGNvbnN0cmFpbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDJfYzEnLFxuICAgICAgICBsYWJlbDogJ1RyYW5zcG9ydCBMaW1pdCcsXG4gICAgICAgIGZvcm11bGE6ICd4ICsgeSBcdTIyNjQgMTAnLFxuICAgICAgICBhOiAxLFxuICAgICAgICBiOiAxLFxuICAgICAgICBjOiAxMCxcbiAgICAgICAgb3A6ICc8PScsXG4gICAgICAgIHN0cmljdDogZmFsc2UsXG4gICAgICAgIGNvbG9yOiAnY3lhbicsXG4gICAgICAgIGhpbnQ6ICdTb2xpZCBsaW5lIHRocm91Z2ggKDAsIDEwKSBhbmQgKDEwLCAwKScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wyX2MyJyxcbiAgICAgICAgbGFiZWw6ICdDYXJnbyBXZWlnaHQnLFxuICAgICAgICBmb3JtdWxhOiAneCArIDJ5IFx1MjI2NCAxNCcsXG4gICAgICAgIGE6IDEsXG4gICAgICAgIGI6IDIsXG4gICAgICAgIGM6IDE0LFxuICAgICAgICBvcDogJzw9JyxcbiAgICAgICAgc3RyaWN0OiBmYWxzZSxcbiAgICAgICAgY29sb3I6ICdhbWJlcicsXG4gICAgICAgIGhpbnQ6ICdTb2xpZCBsaW5lIHRocm91Z2ggKDAsIDcpIGFuZCAoMTAsIDIpJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoZWF0d2F2ZU1lc3NhZ2U6ICdIRUFUV0FWRSBTVVJHRSEgV2F0ZXIgZGVtYW5kIHNwaWtlZCBcdTIwMTQgcGxvdCB4IFx1MjI2NSA4IGltbWVkaWF0ZWx5IScsXG4gICAgaGVhdHdhdmVDb25zdHJhaW50OiB7XG4gICAgICBpZDogJ2wyX2h3JyxcbiAgICAgIGxhYmVsOiAnSGVhdHdhdmUgV2F0ZXIgUXVvdGEnLFxuICAgICAgZm9ybXVsYTogJ3ggXHUyMjY1IDgnLFxuICAgICAgYTogMSxcbiAgICAgIGI6IDAsXG4gICAgICBjOiA4LFxuICAgICAgb3A6ICc+PScsXG4gICAgICBzdHJpY3Q6IGZhbHNlLFxuICAgICAgY29sb3I6ICdvcmFuZ2UnLFxuICAgICAgaGludDogJ1NvbGlkIHZlcnRpY2FsIGxpbmUgYXQgeCA9IDgsIGUuZy4gKDgsIDApIHRvICg4LCAxMCknLFxuICAgICAgaXNIZWF0d2F2ZTogdHJ1ZSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ1NFQy0wMycsXG4gICAgbmFtZTogJ1JpdmVyZnJvbnQgUmVsYXknLFxuICAgIGJyaWVmaW5nOiAnU3RyaWN0IHNhZmV0eSBjbGVhcmFuY2UgKDwpIHJlcXVpcmVzIGEgREFTSEVEIGJvdW5kYXJ5IGxpbmUuJyxcbiAgICBncmlkTWF4OiAxMCxcbiAgICBvYmpYOiA2LFxuICAgIG9ialk6IDUsXG4gICAgb2JqTGFiZWw6ICdJID0gNnggKyA1eScsXG4gICAgc3VycGx1c0JvbnVzOiAyMjAsXG4gICAgY29uc3RyYWludHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsM19jMScsXG4gICAgICAgIGxhYmVsOiAnQnJpZGdlIExvYWQnLFxuICAgICAgICBmb3JtdWxhOiAneCArIHkgXHUyMjY0IDknLFxuICAgICAgICBhOiAxLFxuICAgICAgICBiOiAxLFxuICAgICAgICBjOiA5LFxuICAgICAgICBvcDogJzw9JyxcbiAgICAgICAgc3RyaWN0OiBmYWxzZSxcbiAgICAgICAgY29sb3I6ICdjeWFuJyxcbiAgICAgICAgaGludDogJ1NvbGlkIGxpbmUgdGhyb3VnaCAoMCwgOSkgYW5kICg5LCAwKScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wzX2MyJyxcbiAgICAgICAgbGFiZWw6ICdUaGVybWFsIENsZWFyYW5jZScsXG4gICAgICAgIGZvcm11bGE6ICd5IDwgNicsXG4gICAgICAgIGE6IDAsXG4gICAgICAgIGI6IDEsXG4gICAgICAgIGM6IDYsXG4gICAgICAgIG9wOiAnPCcsXG4gICAgICAgIHN0cmljdDogdHJ1ZSxcbiAgICAgICAgY29sb3I6ICdhbWJlcicsXG4gICAgICAgIGhpbnQ6ICdEQVNIRUQgaG9yaXpvbnRhbCBsaW5lIGF0IHkgPSA2JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDNfYzMnLFxuICAgICAgICBsYWJlbDogJ1dhdGVyIERlcG90IENhcCcsXG4gICAgICAgIGZvcm11bGE6ICd4IFx1MjI2NCA2JyxcbiAgICAgICAgYTogMSxcbiAgICAgICAgYjogMCxcbiAgICAgICAgYzogNixcbiAgICAgICAgb3A6ICc8PScsXG4gICAgICAgIHN0cmljdDogZmFsc2UsXG4gICAgICAgIGNvbG9yOiAndGVhbCcsXG4gICAgICAgIGhpbnQ6ICdTb2xpZCB2ZXJ0aWNhbCBsaW5lIGF0IHggPSA2JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIGNvZGU6ICdTRUMtMDQnLFxuICAgIG5hbWU6ICdIaWdobGFuZCBNaWNyb2dyaWQnLFxuICAgIGJyaWVmaW5nOiAnTWFpbnRhaW4gc3RyaWN0IHNvbGFyIGJhc2VsaW5lICg+KSBhbmQgYWRhcHQgdG8gaW5jb21pbmcgaGVhdHdhdmUuJyxcbiAgICBncmlkTWF4OiAxMCxcbiAgICBvYmpYOiA1LFxuICAgIG9ialk6IDYsXG4gICAgb2JqTGFiZWw6ICdJID0gNXggKyA2eScsXG4gICAgc3VycGx1c0JvbnVzOiAyNjAsXG4gICAgY29uc3RyYWludHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNF9jMScsXG4gICAgICAgIGxhYmVsOiAnUG93ZXIgQnVkZ2V0JyxcbiAgICAgICAgZm9ybXVsYTogJ3ggKyB5IFx1MjI2NCAxMCcsXG4gICAgICAgIGE6IDEsXG4gICAgICAgIGI6IDEsXG4gICAgICAgIGM6IDEwLFxuICAgICAgICBvcDogJzw9JyxcbiAgICAgICAgc3RyaWN0OiBmYWxzZSxcbiAgICAgICAgY29sb3I6ICdjeWFuJyxcbiAgICAgICAgaGludDogJ1NvbGlkIGxpbmUgdGhyb3VnaCAoMCwgMTApIGFuZCAoMTAsIDApJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDRfYzInLFxuICAgICAgICBsYWJlbDogJ1N1YnN0YXRpb24gQ2FwJyxcbiAgICAgICAgZm9ybXVsYTogJzJ4ICsgeSBcdTIyNjQgMTQnLFxuICAgICAgICBhOiAyLFxuICAgICAgICBiOiAxLFxuICAgICAgICBjOiAxNCxcbiAgICAgICAgb3A6ICc8PScsXG4gICAgICAgIHN0cmljdDogZmFsc2UsXG4gICAgICAgIGNvbG9yOiAnYW1iZXInLFxuICAgICAgICBoaW50OiAnU29saWQgbGluZSB0aHJvdWdoICg3LCAwKSBhbmQgKDIsIDEwKScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w0X2MzJyxcbiAgICAgICAgbGFiZWw6ICdNaW4gU29sYXIgQmFzZWxpbmUnLFxuICAgICAgICBmb3JtdWxhOiAneSA+IDInLFxuICAgICAgICBhOiAwLFxuICAgICAgICBiOiAxLFxuICAgICAgICBjOiAyLFxuICAgICAgICBvcDogJz4nLFxuICAgICAgICBzdHJpY3Q6IHRydWUsXG4gICAgICAgIGNvbG9yOiAndGVhbCcsXG4gICAgICAgIGhpbnQ6ICdEQVNIRUQgaG9yaXpvbnRhbCBsaW5lIGF0IHkgPSAyJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoZWF0d2F2ZU1lc3NhZ2U6ICdIRUFUV0FWRSBBTEVSVCEgRW1lcmdlbmN5IHBpcGVsaW5lIHJlcXVpcmVzIHggXHUyMjY1IDUhJyxcbiAgICBoZWF0d2F2ZUNvbnN0cmFpbnQ6IHtcbiAgICAgIGlkOiAnbDRfaHcnLFxuICAgICAgbGFiZWw6ICdIZWF0d2F2ZSBQaXBlbGluZScsXG4gICAgICBmb3JtdWxhOiAneCBcdTIyNjUgNScsXG4gICAgICBhOiAxLFxuICAgICAgYjogMCxcbiAgICAgIGM6IDUsXG4gICAgICBvcDogJz49JyxcbiAgICAgIHN0cmljdDogZmFsc2UsXG4gICAgICBjb2xvcjogJ29yYW5nZScsXG4gICAgICBoaW50OiAnU29saWQgdmVydGljYWwgbGluZSBhdCB4ID0gNScsXG4gICAgICBpc0hlYXR3YXZlOiB0cnVlLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBjb2RlOiAnU0VDLTA1JyxcbiAgICBuYW1lOiAnRm9ydHJlc3MgQ29tbWFuZCcsXG4gICAgYnJpZWZpbmc6ICdGdWxsIDQtY29uc3RyYWludCB0YWN0aWNhbCBsb2NrZG93biB3aXRoIG1pZC1vcGVyYXRpb24gaGVhdHdhdmUuJyxcbiAgICBncmlkTWF4OiAxMCxcbiAgICBvYmpYOiA3LFxuICAgIG9ialk6IDQsXG4gICAgb2JqTGFiZWw6ICdJID0gN3ggKyA0eScsXG4gICAgc3VycGx1c0JvbnVzOiAzMjAsXG4gICAgY29uc3RyYWludHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNV9jMScsXG4gICAgICAgIGxhYmVsOiAnTWFpbiBWYXVsdCcsXG4gICAgICAgIGZvcm11bGE6ICd4ICsgeSBcdTIyNjQgMTAnLFxuICAgICAgICBhOiAxLFxuICAgICAgICBiOiAxLFxuICAgICAgICBjOiAxMCxcbiAgICAgICAgb3A6ICc8PScsXG4gICAgICAgIHN0cmljdDogZmFsc2UsXG4gICAgICAgIGNvbG9yOiAnY3lhbicsXG4gICAgICAgIGhpbnQ6ICdTb2xpZCBsaW5lIHRocm91Z2ggKDAsIDEwKSBhbmQgKDEwLCAwKScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w1X2MyJyxcbiAgICAgICAgbGFiZWw6ICdGbGVldCBDYXBhY2l0eScsXG4gICAgICAgIGZvcm11bGE6ICcyeCArIHkgXHUyMjY0IDE2JyxcbiAgICAgICAgYTogMixcbiAgICAgICAgYjogMSxcbiAgICAgICAgYzogMTYsXG4gICAgICAgIG9wOiAnPD0nLFxuICAgICAgICBzdHJpY3Q6IGZhbHNlLFxuICAgICAgICBjb2xvcjogJ2FtYmVyJyxcbiAgICAgICAgaGludDogJ1NvbGlkIGxpbmUgdGhyb3VnaCAoOCwgMCkgYW5kICgzLCAxMCknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNV9jMycsXG4gICAgICAgIGxhYmVsOiAnU29sYXIgUmVzZXJ2ZSBGbG9vcicsXG4gICAgICAgIGZvcm11bGE6ICd5IFx1MjI2NSAyJyxcbiAgICAgICAgYTogMCxcbiAgICAgICAgYjogMSxcbiAgICAgICAgYzogMixcbiAgICAgICAgb3A6ICc+PScsXG4gICAgICAgIHN0cmljdDogZmFsc2UsXG4gICAgICAgIGNvbG9yOiAndGVhbCcsXG4gICAgICAgIGhpbnQ6ICdTb2xpZCBob3Jpem9udGFsIGxpbmUgYXQgeSA9IDInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNV9jNCcsXG4gICAgICAgIGxhYmVsOiAnVGhlcm1hbCBDZWlsaW5nJyxcbiAgICAgICAgZm9ybXVsYTogJ3kgPCA4JyxcbiAgICAgICAgYTogMCxcbiAgICAgICAgYjogMSxcbiAgICAgICAgYzogOCxcbiAgICAgICAgb3A6ICc8JyxcbiAgICAgICAgc3RyaWN0OiB0cnVlLFxuICAgICAgICBjb2xvcjogJ29yYW5nZScsXG4gICAgICAgIGhpbnQ6ICdEQVNIRUQgaG9yaXpvbnRhbCBsaW5lIGF0IHkgPSA4JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoZWF0d2F2ZU1lc3NhZ2U6ICdFWFRSRU1FIEhFQVRXQVZFISBMb2NrIGVtZXJnZW5jeSB3YXRlciBmbG9vciB4IFx1MjI2NSA0IScsXG4gICAgaGVhdHdhdmVDb25zdHJhaW50OiB7XG4gICAgICBpZDogJ2w1X2h3JyxcbiAgICAgIGxhYmVsOiAnSGVhdHdhdmUgV2F0ZXIgRmxvb3InLFxuICAgICAgZm9ybXVsYTogJ3ggXHUyMjY1IDQnLFxuICAgICAgYTogMSxcbiAgICAgIGI6IDAsXG4gICAgICBjOiA0LFxuICAgICAgb3A6ICc+PScsXG4gICAgICBzdHJpY3Q6IGZhbHNlLFxuICAgICAgY29sb3I6ICdvcmFuZ2UnLFxuICAgICAgaGludDogJ1NvbGlkIHZlcnRpY2FsIGxpbmUgYXQgeCA9IDQnLFxuICAgICAgaXNIZWF0d2F2ZTogdHJ1ZSxcbiAgICB9LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBDb25zdHJhaW50LCBMaW5lU3R5bGUsIFBvaW50LCBWZXJ0ZXhJbmZvIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IEVQUyA9IDFlLTY7XG5cbi8qKiBDaGVjayB3aGV0aGVyIGEgcG9pbnQgc2F0aXNmaWVzIGEgc2luZ2xlIGNvbnN0cmFpbnQuICovXG5leHBvcnQgZnVuY3Rpb24gc2F0aXNmaWVzQ29uc3RyYWludChjOiBDb25zdHJhaW50LCB4OiBudW1iZXIsIHk6IG51bWJlciwgYWxsb3dCb3VuZGFyeSA9IGZhbHNlKTogYm9vbGVhbiB7XG4gIGNvbnN0IHZhbCA9IGMuYSAqIHggKyBjLmIgKiB5O1xuICBzd2l0Y2ggKGMub3ApIHtcbiAgICBjYXNlICc8PSc6XG4gICAgICByZXR1cm4gdmFsIDw9IGMuYyArIEVQUztcbiAgICBjYXNlICc8JzpcbiAgICAgIHJldHVybiBhbGxvd0JvdW5kYXJ5ID8gdmFsIDw9IGMuYyArIEVQUyA6IHZhbCA8IGMuYyAtIEVQUztcbiAgICBjYXNlICc+PSc6XG4gICAgICByZXR1cm4gdmFsID49IGMuYyAtIEVQUztcbiAgICBjYXNlICc+JzpcbiAgICAgIHJldHVybiBhbGxvd0JvdW5kYXJ5ID8gdmFsID49IGMuYyAtIEVQUyA6IHZhbCA+IGMuYyArIEVQUztcbiAgfVxufVxuXG4vKiogQ2hlY2sgd2hldGhlciBhIHBvaW50IGxpZXMgb24gdGhlIGJvdW5kYXJ5IGxpbmUgYSp4ICsgYip5ID0gYy4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc09uQm91bmRhcnkoYzogQ29uc3RyYWludCwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIE1hdGguYWJzKGMuYSAqIHggKyBjLmIgKiB5IC0gYy5jKSA8IDFlLTQ7XG59XG5cbi8qKiBWZXJpZnkgd2hldGhlciB0d28gcGxvdHRlZCBpbnRlZ2VyIHBvaW50cyArIGxpbmUgc3R5bGUgbWF0Y2ggdGhlIHRhcmdldCBjb25zdHJhaW50IGJvdW5kYXJ5LiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHZlcmlmeVBsb3R0ZWRMaW5lKFxuICBjOiBDb25zdHJhaW50LFxuICBwMTogUG9pbnQsXG4gIHAyOiBQb2ludCxcbiAgc3R5bGU6IExpbmVTdHlsZSxcbik6IHsgb2s6IGJvb2xlYW47IHJlYXNvbj86ICdzYW1lX3BvaW50JyB8ICd3cm9uZ19saW5lJyB8ICd3cm9uZ19zdHlsZScgfSB7XG4gIGlmIChwMS54ID09PSBwMi54ICYmIHAxLnkgPT09IHAyLnkpIHtcbiAgICByZXR1cm4geyBvazogZmFsc2UsIHJlYXNvbjogJ3NhbWVfcG9pbnQnIH07XG4gIH1cbiAgY29uc3Qgb24xID0gTWF0aC5hYnMoYy5hICogcDEueCArIGMuYiAqIHAxLnkgLSBjLmMpIDwgMWUtNTtcbiAgY29uc3Qgb24yID0gTWF0aC5hYnMoYy5hICogcDIueCArIGMuYiAqIHAyLnkgLSBjLmMpIDwgMWUtNTtcbiAgaWYgKCFvbjEgfHwgIW9uMikge1xuICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiAnd3JvbmdfbGluZScgfTtcbiAgfVxuICBjb25zdCBleHBlY3RlZFN0eWxlOiBMaW5lU3R5bGUgPSBjLnN0cmljdCA/ICdkYXNoZWQnIDogJ3NvbGlkJztcbiAgaWYgKHN0eWxlICE9PSBleHBlY3RlZFN0eWxlKSB7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICd3cm9uZ19zdHlsZScgfTtcbiAgfVxuICByZXR1cm4geyBvazogdHJ1ZSB9O1xufVxuXG4vKiogU2lnbmVkIGhhbGYtcGxhbmUgdmFsdWU6ID49IDAgbWVhbnMgaW5zaWRlIHRoZSB2YWxpZCBoYWxmLXBsYW5lLiAqL1xuZnVuY3Rpb24gaGFsZlBsYW5lU2lnbmVkKGM6IENvbnN0cmFpbnQsIHA6IFBvaW50KTogbnVtYmVyIHtcbiAgY29uc3QgZGlmZiA9IGMuYSAqIHAueCArIGMuYiAqIHAueSAtIGMuYztcbiAgaWYgKGMub3AgPT09ICc8PScgfHwgYy5vcCA9PT0gJzwnKSB7XG4gICAgcmV0dXJuIC1kaWZmOyAvLyBhKnggKyBiKnkgPD0gYyAgPT4gIGMgLSAoYSp4ICsgYip5KSA+PSAwXG4gIH1cbiAgcmV0dXJuIGRpZmY7IC8vIGEqeCArIGIqeSA+PSBjICA9PiAgKGEqeCArIGIqeSkgLSBjID49IDBcbn1cblxuLyoqIENsaXAgYSBjb252ZXggcG9seWdvbiBhZ2FpbnN0IGEgc2luZ2xlIGxpbmVhciBjb25zdHJhaW50IHVzaW5nIFN1dGhlcmxhbmQtSG9kZ21hbi4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjbGlwUG9seWdvbkJ5Q29uc3RyYWludChwb2x5OiBQb2ludFtdLCBjOiBDb25zdHJhaW50KTogUG9pbnRbXSB7XG4gIGlmIChwb2x5Lmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuICBjb25zdCBvdXQ6IFBvaW50W10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb2x5Lmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgY3VyciA9IHBvbHlbaV07XG4gICAgY29uc3QgcHJldiA9IHBvbHlbKGkgKyBwb2x5Lmxlbmd0aCAtIDEpICUgcG9seS5sZW5ndGhdO1xuICAgIGNvbnN0IGRDdXJyID0gaGFsZlBsYW5lU2lnbmVkKGMsIGN1cnIpO1xuICAgIGNvbnN0IGRQcmV2ID0gaGFsZlBsYW5lU2lnbmVkKGMsIHByZXYpO1xuICAgIGNvbnN0IGN1cnJJbiA9IGRDdXJyID49IC1FUFM7XG4gICAgY29uc3QgcHJldkluID0gZFByZXYgPj0gLUVQUztcblxuICAgIGlmIChjdXJySW4gIT09IHByZXZJbikge1xuICAgICAgY29uc3QgZGVub20gPSBkUHJldiAtIGRDdXJyO1xuICAgICAgY29uc3QgdCA9IE1hdGguYWJzKGRlbm9tKSA+IDFlLTEyID8gZFByZXYgLyBkZW5vbSA6IDA7XG4gICAgICBvdXQucHVzaCh7XG4gICAgICAgIHg6IHByZXYueCArIHQgKiAoY3Vyci54IC0gcHJldi54KSxcbiAgICAgICAgeTogcHJldi55ICsgdCAqIChjdXJyLnkgLSBwcmV2LnkpLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmIChjdXJySW4pIHtcbiAgICAgIG91dC5wdXNoKGN1cnIpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gZGVkdXBsaWNhdGVQb2x5Z29uKG91dCk7XG59XG5cbmZ1bmN0aW9uIGRlZHVwbGljYXRlUG9seWdvbihwb2x5OiBQb2ludFtdKTogUG9pbnRbXSB7XG4gIGNvbnN0IHJlczogUG9pbnRbXSA9IFtdO1xuICBmb3IgKGNvbnN0IHAgb2YgcG9seSkge1xuICAgIGNvbnN0IGxhc3QgPSByZXNbcmVzLmxlbmd0aCAtIDFdO1xuICAgIGlmICghbGFzdCB8fCBNYXRoLmh5cG90KHAueCAtIGxhc3QueCwgcC55IC0gbGFzdC55KSA+IDFlLTQpIHtcbiAgICAgIHJlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5hYnMocC54IC0gTWF0aC5yb3VuZChwLngpKSA8IDFlLTQgPyBNYXRoLnJvdW5kKHAueCkgOiBOdW1iZXIocC54LnRvRml4ZWQoMykpLFxuICAgICAgICB5OiBNYXRoLmFicyhwLnkgLSBNYXRoLnJvdW5kKHAueSkpIDwgMWUtNCA/IE1hdGgucm91bmQocC55KSA6IE51bWJlcihwLnkudG9GaXhlZCgzKSksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgaWYgKHJlcy5sZW5ndGggPiAxKSB7XG4gICAgY29uc3QgZmlyc3QgPSByZXNbMF07XG4gICAgY29uc3QgbGFzdCA9IHJlc1tyZXMubGVuZ3RoIC0gMV07XG4gICAgaWYgKE1hdGguaHlwb3QoZmlyc3QueCAtIGxhc3QueCwgZmlyc3QueSAtIGxhc3QueSkgPD0gMWUtNCkge1xuICAgICAgcmVzLnBvcCgpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcmVzO1xufVxuXG4vKiogQ29tcHV0ZSB0aGUgdmFsaWQgaGFsZi1wbGFuZSBwb2x5Z29uIGZvciBPTkUgY29uc3RyYWludCBpbnNpZGUgWzAsIGdyaWRNYXhdXjIuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUhhbGZQbGFuZVBvbHlnb24oYzogQ29uc3RyYWludCwgZ3JpZE1heDogbnVtYmVyKTogUG9pbnRbXSB7XG4gIGNvbnN0IGJveDogUG9pbnRbXSA9IFtcbiAgICB7IHg6IDAsIHk6IDAgfSxcbiAgICB7IHg6IGdyaWRNYXgsIHk6IDAgfSxcbiAgICB7IHg6IGdyaWRNYXgsIHk6IGdyaWRNYXggfSxcbiAgICB7IHg6IDAsIHk6IGdyaWRNYXggfSxcbiAgXTtcbiAgcmV0dXJuIGNsaXBQb2x5Z29uQnlDb25zdHJhaW50KGJveCwgYyk7XG59XG5cbi8qKiBDb21wdXRlIHRoZSBvdmVybGFwcGluZyBmZWFzaWJsZSByZWdpb24gcG9seWdvbiBmb3IgYWxsIGFjdGl2ZSBzaGFkZWQgY29uc3RyYWludHMgaW5zaWRlIFswLCBncmlkTWF4XV4yLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVGZWFzaWJsZVBvbHlnb24oY29uc3RyYWludHM6IENvbnN0cmFpbnRbXSwgZ3JpZE1heDogbnVtYmVyKTogUG9pbnRbXSB7XG4gIGxldCBwb2x5OiBQb2ludFtdID0gW1xuICAgIHsgeDogMCwgeTogMCB9LFxuICAgIHsgeDogZ3JpZE1heCwgeTogMCB9LFxuICAgIHsgeDogZ3JpZE1heCwgeTogZ3JpZE1heCB9LFxuICAgIHsgeDogMCwgeTogZ3JpZE1heCB9LFxuICBdO1xuICBmb3IgKGNvbnN0IGMgb2YgY29uc3RyYWludHMpIHtcbiAgICBwb2x5ID0gY2xpcFBvbHlnb25CeUNvbnN0cmFpbnQocG9seSwgYyk7XG4gICAgaWYgKHBvbHkubGVuZ3RoID09PSAwKSBicmVhaztcbiAgfVxuICByZXR1cm4gcG9seTtcbn1cblxuLyoqIENvbXB1dGUgdHdvIGVuZHBvaW50cyB3aGVyZSB0aGUgYm91bmRhcnkgbGluZSBhKnggKyBiKnkgPSBjIGludGVyc2VjdHMgdGhlIFswLCBncmlkTWF4XV4yIGJveC4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRMaW5lRW5kcG9pbnRzSW5Cb3goYzogQ29uc3RyYWludCwgZ3JpZE1heDogbnVtYmVyKTogW1BvaW50LCBQb2ludF0gfCBudWxsIHtcbiAgY29uc3QgcHRzOiBQb2ludFtdID0gW107XG4gIGNvbnN0IGFkZCA9ICh4OiBudW1iZXIsIHk6IG51bWJlcikgPT4ge1xuICAgIGlmICh4ID49IC0xZS00ICYmIHggPD0gZ3JpZE1heCArIDFlLTQgJiYgeSA+PSAtMWUtNCAmJiB5IDw9IGdyaWRNYXggKyAxZS00KSB7XG4gICAgICBjb25zdCBjbGFtcGVkID0ge1xuICAgICAgICB4OiBNYXRoLm1heCgwLCBNYXRoLm1pbihncmlkTWF4LCB4KSksXG4gICAgICAgIHk6IE1hdGgubWF4KDAsIE1hdGgubWluKGdyaWRNYXgsIHkpKSxcbiAgICAgIH07XG4gICAgICBpZiAoIXB0cy5zb21lKChwKSA9PiBNYXRoLmh5cG90KHAueCAtIGNsYW1wZWQueCwgcC55IC0gY2xhbXBlZC55KSA8IDFlLTMpKSB7XG4gICAgICAgIHB0cy5wdXNoKGNsYW1wZWQpO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBpZiAoTWF0aC5hYnMoYy5iKSA+IEVQUykge1xuICAgIGFkZCgwLCBjLmMgLyBjLmIpO1xuICAgIGFkZChncmlkTWF4LCAoYy5jIC0gYy5hICogZ3JpZE1heCkgLyBjLmIpO1xuICB9XG4gIGlmIChNYXRoLmFicyhjLmEpID4gRVBTKSB7XG4gICAgYWRkKGMuYyAvIGMuYSwgMCk7XG4gICAgYWRkKChjLmMgLSBjLmIgKiBncmlkTWF4KSAvIGMuYSwgZ3JpZE1heCk7XG4gIH1cbiAgaWYgKHB0cy5sZW5ndGggPCAyKSByZXR1cm4gbnVsbDtcbiAgcmV0dXJuIFtwdHNbMF0sIHB0c1sxXV07XG59XG5cbi8qKiBCdWlsZCBWZXJ0ZXhJbmZvIGxpc3QgZm9yIHRoZSBmZWFzaWJsZSBwb2x5Z29uLCBtYXJraW5nIG9wZW4gKHN0cmljdC1ib3VuZGFyeSkgYW5kIG9wdGltYWwgdmVydGljZXMuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRGZWFzaWJsZVZlcnRpY2VzKFxuICBwb2x5OiBQb2ludFtdLFxuICBjb25zdHJhaW50czogQ29uc3RyYWludFtdLFxuICBvYmpYOiBudW1iZXIsXG4gIG9ialk6IG51bWJlcixcbik6IFZlcnRleEluZm9bXSB7XG4gIGNvbnN0IGxpc3Q6IFZlcnRleEluZm9bXSA9IHBvbHkubWFwKChwKSA9PiB7XG4gICAgY29uc3QgaXNPcGVuID0gY29uc3RyYWludHMuc29tZSgoYykgPT4gYy5zdHJpY3QgJiYgaXNPbkJvdW5kYXJ5KGMsIHAueCwgcC55KSk7XG4gICAgY29uc3QgaW1wYWN0ID0gTnVtYmVyKChvYmpYICogcC54ICsgb2JqWSAqIHAueSkudG9GaXhlZCgyKSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHAueCxcbiAgICAgIHk6IHAueSxcbiAgICAgIGltcGFjdCxcbiAgICAgIGlzT3BlbixcbiAgICAgIHRlc3RlZDogZmFsc2UsXG4gICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgIH07XG4gIH0pO1xuXG4gIGxldCBiZXN0SW1wYWN0ID0gLUluZmluaXR5O1xuICBmb3IgKGNvbnN0IHYgb2YgbGlzdCkge1xuICAgIGlmICghdi5pc09wZW4gJiYgdi5pbXBhY3QgPiBiZXN0SW1wYWN0KSB7XG4gICAgICBiZXN0SW1wYWN0ID0gdi5pbXBhY3Q7XG4gICAgfVxuICB9XG4gIGZvciAoY29uc3QgdiBvZiBsaXN0KSB7XG4gICAgaWYgKCF2LmlzT3BlbiAmJiBNYXRoLmFicyh2LmltcGFjdCAtIGJlc3RJbXBhY3QpIDwgMWUtNCkge1xuICAgICAgdi5pc09wdGltYWwgPSB0cnVlO1xuICAgIH1cbiAgfVxuICByZXR1cm4gbGlzdDtcbn1cblxuLyoqIENoZWNrIHdoaWNoIGNvbnN0cmFpbnQgKGlmIGFueSkgYSBwb2ludCB2aW9sYXRlcy4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmaW5kVmlvbGF0ZWRDb25zdHJhaW50KGNvbnN0cmFpbnRzOiBDb25zdHJhaW50W10sIHg6IG51bWJlciwgeTogbnVtYmVyKTogQ29uc3RyYWludCB8IG51bGwge1xuICBmb3IgKGNvbnN0IGMgb2YgY29uc3RyYWludHMpIHtcbiAgICBpZiAoIXNhdGlzZmllc0NvbnN0cmFpbnQoYywgeCwgeSwgZmFsc2UpKSB7XG4gICAgICByZXR1cm4gYztcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG51bGw7XG59XG5cbi8qKiBDb21wdXRlIHBlcnBlbmRpY3VsYXIgZGlzdGFuY2UgKHNsYWNrIHRvbGVyYW5jZSkgZnJvbSBwb2ludCAoeCwgeSkgdG8gY29uc3RyYWludCBib3VuZGFyeS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwZXJwZW5kaWN1bGFyU2xhY2soYzogQ29uc3RyYWludCwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBub3JtID0gTWF0aC5oeXBvdChjLmEsIGMuYik7XG4gIGlmIChub3JtIDwgRVBTKSByZXR1cm4gMDtcbiAgcmV0dXJuIGhhbGZQbGFuZVNpZ25lZChjLCB7IHgsIHkgfSkgLyBub3JtO1xufVxuXG4vKiogRm9ybWF0IHNsb3BlIG0gPSAtYS9iIGNsZWFubHkgZm9yIHRoZSBUaGVybWFsIENhbGlwZXIgJiBTdHJhaWdodGVkZ2UgcmVhZG91dC4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRTbG9wZShkeDogbnVtYmVyLCBkeTogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKE1hdGguYWJzKGR4KSA8IEVQUykgcmV0dXJuICd1bmRlZiAodmVydGljYWwpJztcbiAgaWYgKE1hdGguYWJzKGR5KSA8IEVQUykgcmV0dXJuICcwIChob3Jpem9udGFsKSc7XG4gIGNvbnN0IG0gPSBkeSAvIGR4O1xuICBpZiAoTWF0aC5hYnMobSAtIE1hdGgucm91bmQobSkpIDwgMWUtNCkgcmV0dXJuIFN0cmluZyhNYXRoLnJvdW5kKG0pKTtcbiAgLy8gVHJ5IGNsZWFuIGZyYWN0aW9uXG4gIGNvbnN0IGcgPSBnY2QoTWF0aC5hYnMoTWF0aC5yb3VuZChkeSkpLCBNYXRoLmFicyhNYXRoLnJvdW5kKGR4KSkpO1xuICBpZiAoZyA+IDAgJiYgTWF0aC5hYnMoZHkgLSBNYXRoLnJvdW5kKGR5KSkgPCAxZS00ICYmIE1hdGguYWJzKGR4IC0gTWF0aC5yb3VuZChkeCkpIDwgMWUtNCkge1xuICAgIGNvbnN0IG51bSA9IE1hdGgucm91bmQoZHkpIC8gZztcbiAgICBjb25zdCBkZW4gPSBNYXRoLnJvdW5kKGR4KSAvIGc7XG4gICAgaWYgKGRlbiA8IDApIHJldHVybiBgJHstbnVtfS8key1kZW59YDtcbiAgICByZXR1cm4gYCR7bnVtfS8ke2Rlbn1gO1xuICB9XG4gIHJldHVybiBtLnRvRml4ZWQoMik7XG59XG5cbmZ1bmN0aW9uIGdjZChhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBiID09PSAwID8gYSA6IGdjZChiLCBhICUgYik7XG59XG5cbi8qKiBGb3JtYXQgYSBodW1hbi1yZWFkYWJsZSB0ZXN0IHBvaW50IGV2YWx1YXRpb24gc3RyaW5nLCBlLmcuIFwiVGVzdCAoMCwwKTogMCArIDAgXHUyMjY0IDggXHUyNzEzXCIgKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRUZXN0UG9pbnRDaGVjayhjOiBDb25zdHJhaW50LCB0eDogbnVtYmVyLCB0eTogbnVtYmVyKTogeyB0ZXh0OiBzdHJpbmc7IHZhbGlkOiBib29sZWFuIH0ge1xuICBjb25zdCBsaHMgPSBOdW1iZXIoKGMuYSAqIHR4ICsgYy5iICogdHkpLnRvRml4ZWQoMikpO1xuICBjb25zdCB2YWxpZCA9IHNhdGlzZmllc0NvbnN0cmFpbnQoYywgdHgsIHR5LCBmYWxzZSk7XG4gIGNvbnN0IHN5bSA9IGMub3AgPT09ICc8PScgPyAnXHUyMjY0JyA6IGMub3AgPT09ICc+PScgPyAnXHUyMjY1JyA6IGMub3A7XG4gIHJldHVybiB7XG4gICAgdGV4dDogYCgke3R4fSwke3R5fSk6ICR7bGhzfSAke3N5bX0gJHtjLmN9ICR7dmFsaWQgPyAnXHUyNzEzIFRSVUUnIDogJ1x1MjcxNyBGQUxTRSd9YCxcbiAgICB2YWxpZCxcbiAgfTtcbn1cblxuLyoqIEZpbmQgdHdvIGNsZWFuIGludGVnZXIgcG9pbnRzIG9uIHRoZSBib3VuZGFyeSBsaW5lIGluc2lkZSBbMCwgZ3JpZE1heF1eMiAodXNlZCBmb3IgaGludHMvYXV0by1zb2x2ZSkuICovXG5leHBvcnQgZnVuY3Rpb24gZmluZEludGVnZXJQb2ludHNPbkNvbnN0cmFpbnQoYzogQ29uc3RyYWludCwgZ3JpZE1heDogbnVtYmVyKTogW1BvaW50LCBQb2ludF0ge1xuICBjb25zdCBwdHM6IFBvaW50W10gPSBbXTtcbiAgZm9yIChsZXQgeCA9IDA7IHggPD0gZ3JpZE1heDsgeCsrKSB7XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gZ3JpZE1heDsgeSsrKSB7XG4gICAgICBpZiAoTWF0aC5hYnMoYy5hICogeCArIGMuYiAqIHkgLSBjLmMpIDwgMWUtNSkge1xuICAgICAgICBwdHMucHVzaCh7IHgsIHkgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGlmIChwdHMubGVuZ3RoID49IDIpIHtcbiAgICByZXR1cm4gW3B0c1swXSwgcHRzW3B0cy5sZW5ndGggLSAxXV07XG4gIH1cbiAgY29uc3QgZXAgPSBnZXRMaW5lRW5kcG9pbnRzSW5Cb3goYywgZ3JpZE1heCk7XG4gIHJldHVybiBlcCA/PyBbeyB4OiAwLCB5OiAwIH0sIHsgeDogMSwgeTogMSB9XTtcbn1cbiIsICJpbXBvcnQge1xuICBCcmVhY2hGeCxcbiAgQ29uc3RyYWludCxcbiAgQ29uc3RyYWludENvbG9yLFxuICBMaW5lU3R5bGUsXG4gIFBsYXlQaGFzZSxcbiAgUGxvdHRlZENvbnN0cmFpbnRTdGF0ZSxcbiAgUG9pbnQsXG4gIFByaXNtV2F2ZUZ4LFxuICBTaGF0dGVyU2hhcmQsXG4gIFRlc3RQb2ludEZ4LFxuICBUb29sTW9kZSxcbiAgVmVydGV4SW5mbyxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBjb21wdXRlRmVhc2libGVQb2x5Z29uLFxuICBjb21wdXRlSGFsZlBsYW5lUG9seWdvbixcbiAgZm9ybWF0U2xvcGUsXG4gIGdldExpbmVFbmRwb2ludHNJbkJveCxcbiAgcGVycGVuZGljdWxhclNsYWNrLFxufSBmcm9tICcuL21hdGgnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdyaWRWaWV3cG9ydCB7XG4gIG9yaWdpblg6IG51bWJlcjtcbiAgb3JpZ2luWTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNlbGxQeDogbnVtYmVyO1xuICBncmlkTWF4OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyU3RhdGUge1xuICBpc1RpdGxlOiBib29sZWFuO1xuICB0aW1lOiBudW1iZXI7XG4gIGdyaWRNYXg6IG51bWJlcjtcbiAgcGhhc2U6IFBsYXlQaGFzZTtcbiAgdG9vbDogVG9vbE1vZGU7XG4gIGxpbmVTdHlsZTogTGluZVN0eWxlO1xuICBjb25zdHJhaW50czogUGxvdHRlZENvbnN0cmFpbnRTdGF0ZVtdO1xuICBhY3RpdmVDb25zdHJhaW50SW5kZXg6IG51bWJlcjtcbiAgZmlyc3RQb2ludDogUG9pbnQgfCBudWxsO1xuICBob3ZlckdyaWQ6IFBvaW50IHwgbnVsbDtcbiAgaG92ZXJFeGFjdDogUG9pbnQgfCBudWxsO1xuICBmZWFzaWJsZVBvbHk6IFBvaW50W107XG4gIHZlcnRpY2VzOiBWZXJ0ZXhJbmZvW107XG4gIHNlbGVjdGVkVmVydGV4OiBQb2ludCB8IG51bGw7XG4gIHByaXNtU2Nhbm5lZDogYm9vbGVhbjtcbiAgaGVhdHdhdmVBY3RpdmU6IGJvb2xlYW47XG4gIGhlYXR3YXZlRmxhc2g6IG51bWJlcjtcbiAgc2hhcmRzOiBTaGF0dGVyU2hhcmRbXTtcbiAgdGVzdFBvaW50Rng6IFRlc3RQb2ludEZ4W107XG4gIGJyZWFjaEZ4OiBCcmVhY2hGeFtdO1xuICBwcmlzbVdhdmVzOiBQcmlzbVdhdmVGeFtdO1xuICBvYmpYOiBudW1iZXI7XG4gIG9ialk6IG51bWJlcjtcbiAgc2hha2VUaW1lcjogbnVtYmVyO1xufVxuXG5jb25zdCBDT0xPUl9NQVA6IFJlY29yZDxcbiAgQ29uc3RyYWludENvbG9yLFxuICB7IHN0cm9rZTogc3RyaW5nOyBmaWxsOiBzdHJpbmc7IGdsb3c6IHN0cmluZzsgaGF0Y2g6IHN0cmluZyB9XG4+ID0ge1xuICBjeWFuOiB7XG4gICAgc3Ryb2tlOiAnIzIyZDNlZScsXG4gICAgZmlsbDogJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjE0KScsXG4gICAgZ2xvdzogJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjU1KScsXG4gICAgaGF0Y2g6ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC4xNiknLFxuICB9LFxuICBhbWJlcjoge1xuICAgIHN0cm9rZTogJyNmNTllMGInLFxuICAgIGZpbGw6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4xNCknLFxuICAgIGdsb3c6ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC41NSknLFxuICAgIGhhdGNoOiAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMTYpJyxcbiAgfSxcbiAgdGVhbDoge1xuICAgIHN0cm9rZTogJyMyZGQ0YmYnLFxuICAgIGZpbGw6ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC4xMyknLFxuICAgIGdsb3c6ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC41KScsXG4gICAgaGF0Y2g6ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC4xNSknLFxuICB9LFxuICBvcmFuZ2U6IHtcbiAgICBzdHJva2U6ICcjZmI5MjNjJyxcbiAgICBmaWxsOiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMTUpJyxcbiAgICBnbG93OiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuNiknLFxuICAgIGhhdGNoOiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMTgpJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjbGFzcyBCbHVlcHJpbnRSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDgwMDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA2MDA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdhdGVySWNvbjogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNvbGFySWNvbjogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgdmlld3BvcnQ6IEdyaWRWaWV3cG9ydCA9IHtcbiAgICBvcmlnaW5YOiA4MCxcbiAgICBvcmlnaW5ZOiA1MjAsXG4gICAgc2l6ZTogNDQwLFxuICAgIGNlbGxQeDogNDQsXG4gICAgZ3JpZE1heDogMTAsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NhbnZhcyAyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5sb2FkSW1hZ2VzKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRJbWFnZXMoKTogdm9pZCB7XG4gICAgY29uc3QgbG9hZCA9IChzcmM6IHN0cmluZywgYXNzaWduOiAoaW1nOiBIVE1MSW1hZ2VFbGVtZW50KSA9PiB2b2lkKSA9PiB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiBhc3NpZ24oaW1nKTtcbiAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgfTtcbiAgICBsb2FkKCdhc3NldHMvYmdfYmx1ZXByaW50LnBuZycsIChpbWcpID0+ICh0aGlzLmJnSW1nID0gaW1nKSk7XG4gICAgbG9hZCgnYXNzZXRzL2ljb25fd2F0ZXIucG5nJywgKGltZykgPT4gKHRoaXMud2F0ZXJJY29uID0gaW1nKSk7XG4gICAgbG9hZCgnYXNzZXRzL2ljb25fc29sYXIucG5nJywgKGltZykgPT4gKHRoaXMuc29sYXJJY29uID0gaW1nKSk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKGNzc1c6IG51bWJlciwgY3NzSDogbnVtYmVyLCBncmlkTWF4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMjQwLCBjc3NXKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgY3NzSCk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY29tcHV0ZVZpZXdwb3J0KGdyaWRNYXgpO1xuICB9XG5cbiAgcHVibGljIGNvbXB1dGVWaWV3cG9ydChncmlkTWF4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5oZWlnaHQgPCA0NjAgfHwgdGhpcy53aWR0aCA8IDQ2MDtcbiAgICBjb25zdCBwYWRMZWZ0ID0gY29tcGFjdCA/IDUyIDogNzY7XG4gICAgY29uc3QgcGFkUmlnaHQgPSBjb21wYWN0ID8gMjQgOiAzODtcbiAgICBjb25zdCBwYWRUb3AgPSBjb21wYWN0ID8gNTAgOiA2NjtcbiAgICBjb25zdCBwYWRCb3R0b20gPSBjb21wYWN0ID8gNDYgOiA2NDtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgxMjAsIHRoaXMud2lkdGggLSBwYWRMZWZ0IC0gcGFkUmlnaHQpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDEyMCwgdGhpcy5oZWlnaHQgLSBwYWRUb3AgLSBwYWRCb3R0b20pO1xuICAgIGNvbnN0IHNpemUgPSBNYXRoLmZsb29yKE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSk7XG4gICAgY29uc3QgY2VsbFB4ID0gc2l6ZSAvIGdyaWRNYXg7XG4gICAgY29uc3Qgb3JpZ2luWCA9IE1hdGguZmxvb3IocGFkTGVmdCArIChhdmFpbFcgLSBzaXplKSAvIDIpO1xuICAgIGNvbnN0IG9yaWdpblkgPSBNYXRoLmZsb29yKHBhZFRvcCArIChhdmFpbEggLSBzaXplKSAvIDIgKyBzaXplKTtcbiAgICB0aGlzLnZpZXdwb3J0ID0geyBvcmlnaW5YLCBvcmlnaW5ZLCBzaXplLCBjZWxsUHgsIGdyaWRNYXggfTtcbiAgfVxuXG4gIHB1YmxpYyBncmlkVG9TY3JlZW4oZ3g6IG51bWJlciwgZ3k6IG51bWJlcik6IHsgc3g6IG51bWJlcjsgc3k6IG51bWJlciB9IHtcbiAgICBjb25zdCB7IG9yaWdpblgsIG9yaWdpblksIGNlbGxQeCB9ID0gdGhpcy52aWV3cG9ydDtcbiAgICByZXR1cm4ge1xuICAgICAgc3g6IG9yaWdpblggKyBneCAqIGNlbGxQeCxcbiAgICAgIHN5OiBvcmlnaW5ZIC0gZ3kgKiBjZWxsUHgsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzY3JlZW5Ub0dyaWRFeGFjdChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogUG9pbnQge1xuICAgIGNvbnN0IHsgb3JpZ2luWCwgb3JpZ2luWSwgY2VsbFB4IH0gPSB0aGlzLnZpZXdwb3J0O1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSBvcmlnaW5YKSAvIGNlbGxQeCxcbiAgICAgIHk6IChvcmlnaW5ZIC0gc3kpIC8gY2VsbFB4LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2NyZWVuVG9HcmlkU25hcHBlZChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogUG9pbnQgfCBudWxsIHtcbiAgICBjb25zdCBleGFjdCA9IHRoaXMuc2NyZWVuVG9HcmlkRXhhY3Qoc3gsIHN5KTtcbiAgICBjb25zdCB7IGdyaWRNYXggfSA9IHRoaXMudmlld3BvcnQ7XG4gICAgaWYgKGV4YWN0LnggPCAtMC41NSB8fCBleGFjdC54ID4gZ3JpZE1heCArIDAuNTUgfHwgZXhhY3QueSA8IC0wLjU1IHx8IGV4YWN0LnkgPiBncmlkTWF4ICsgMC41NSkge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICB4OiBNYXRoLm1heCgwLCBNYXRoLm1pbihncmlkTWF4LCBNYXRoLnJvdW5kKGV4YWN0LngpKSksXG4gICAgICB5OiBNYXRoLm1heCgwLCBNYXRoLm1pbihncmlkTWF4LCBNYXRoLnJvdW5kKGV4YWN0LnkpKSksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmlld3BvcnQuZ3JpZE1heCAhPT0gc3RhdGUuZ3JpZE1heCkge1xuICAgICAgdGhpcy5jb21wdXRlVmlld3BvcnQoc3RhdGUuZ3JpZE1heCk7XG4gICAgfVxuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIFN1YnRsZSBzY3JlZW4gc2hha2Ugb24gYnJlYWNoL3NoYXR0ZXJcbiAgICBpZiAoc3RhdGUuc2hha2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IG1hZyA9IE1hdGgubWluKDYsIHN0YXRlLnNoYWtlVGltZXIgKiAxOCk7XG4gICAgICBjdHgudHJhbnNsYXRlKFxuICAgICAgICBNYXRoLnNpbihzdGF0ZS50aW1lICogNTUpICogbWFnLFxuICAgICAgICBNYXRoLmNvcyhzdGF0ZS50aW1lICogNDcpICogbWFnICogMC43LFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyAxLiBEZWVwIG5hdnkgYmx1ZXByaW50IGJhY2tncm91bmRcbiAgICB0aGlzLmRyYXdCYWNrZHJvcChjdHgsIHN0YXRlKTtcblxuICAgIC8vIDIuIENvb3JkaW5hdGUgZ3JpZCAmIGF4ZXNcbiAgICB0aGlzLmRyYXdHcmlkKGN0eCwgc3RhdGUpO1xuXG4gICAgaWYgKHN0YXRlLmlzVGl0bGUpIHtcbiAgICAgIHRoaXMuZHJhd1RpdGxlRGVtbyhjdHgsIHN0YXRlLnRpbWUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBJbmRpdmlkdWFsIHNoYWRlZCBoYWxmLXBsYW5lcyAodHJhbnNsdWNlbnQgYW1iZXIgJiBjeWFuKVxuICAgIGZvciAoY29uc3QgaXRlbSBvZiBzdGF0ZS5jb25zdHJhaW50cykge1xuICAgICAgaWYgKGl0ZW0uc2hhZGVkKSB7XG4gICAgICAgIHRoaXMuZHJhd0hhbGZQbGFuZShjdHgsIGl0ZW0uY29uc3RyYWludCwgc3RhdGUuZ3JpZE1heCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gT3ZlcmxhcHBpbmcgRmVhc2libGUgUmVnaW9uIEZvcnRyZXNzIHBvbHlnb25cbiAgICBjb25zdCBzaGFkZWRDb3VudCA9IHN0YXRlLmNvbnN0cmFpbnRzLmZpbHRlcigoYykgPT4gYy5zaGFkZWQpLmxlbmd0aDtcbiAgICBpZiAoc2hhZGVkQ291bnQgPj0gMiAmJiBzdGF0ZS5mZWFzaWJsZVBvbHkubGVuZ3RoID49IDMpIHtcbiAgICAgIHRoaXMuZHJhd0ZlYXNpYmxlUmVnaW9uKGN0eCwgc3RhdGUuZmVhc2libGVQb2x5LCBzdGF0ZS50aW1lLCBzdGF0ZS5wcmlzbVNjYW5uZWQpO1xuICAgIH1cblxuICAgIC8vIDUuIExvY2tlZCBib3VuZGFyeSBsaW5lcyArIGN5YW4gcHVsc2Ugd2F2ZXNcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2Ygc3RhdGUuY29uc3RyYWludHMpIHtcbiAgICAgIGlmIChpdGVtLmxpbmVQbG90dGVkKSB7XG4gICAgICAgIHRoaXMuZHJhd0NvbnN0cmFpbnRMaW5lKGN0eCwgaXRlbS5jb25zdHJhaW50LCBzdGF0ZS5ncmlkTWF4LCBpdGVtLnB1bHNlVGltZXIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIEFjdGl2ZSBMYXNlciBTdHJhaWdodGVkZ2UgcHJldmlld1xuICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3Bsb3RfbGluZScpIHtcbiAgICAgIHRoaXMuZHJhd1N0cmFpZ2h0ZWRnZVByZXZpZXcoY3R4LCBzdGF0ZSk7XG4gICAgfVxuXG4gICAgLy8gNy4gVGVzdCBwb2ludCBob3ZlciBpbmRpY2F0b3IgZHVyaW5nIHNoYWRpbmdcbiAgICBpZiAoc3RhdGUucGhhc2UgPT09ICdzaGFkZV9oYWxmcGxhbmUnICYmIHN0YXRlLmhvdmVyR3JpZCkge1xuICAgICAgdGhpcy5kcmF3U2hhZGVIb3ZlclJldGljbGUoY3R4LCBzdGF0ZS5ob3ZlckdyaWQsIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIC8vIDguIFByaXNtIExlbnMgd2F2ZXMgJiBsdW1pbm91cyBjb3JuZXIgdmVydGljZXNcbiAgICBmb3IgKGNvbnN0IHdhdmUgb2Ygc3RhdGUucHJpc21XYXZlcykge1xuICAgICAgdGhpcy5kcmF3UHJpc21XYXZlKGN0eCwgd2F2ZSk7XG4gICAgfVxuICAgIGlmIChzdGF0ZS5wcmlzbVNjYW5uZWQgJiYgc3RhdGUudmVydGljZXMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5kcmF3VmVydGljZXMoY3R4LCBzdGF0ZSk7XG4gICAgfVxuXG4gICAgLy8gOS4gVGhlcm1hbCBDYWxpcGVyIG92ZXJsYXlcbiAgICBpZiAoc3RhdGUudG9vbCA9PT0gJ2NhbGlwZXInICYmIHN0YXRlLmhvdmVyRXhhY3QpIHtcbiAgICAgIHRoaXMuZHJhd1RoZXJtYWxDYWxpcGVyKGN0eCwgc3RhdGUpO1xuICAgIH1cblxuICAgIC8vIDEwLiBTaGF0dGVyIHNoYXJkcywgdGVzdCBwb2ludCBiYWRnZXMsIGJyZWFjaCBzaG9ja3dhdmVzXG4gICAgdGhpcy5kcmF3U2hhdHRlclNoYXJkcyhjdHgsIHN0YXRlLnNoYXJkcyk7XG4gICAgdGhpcy5kcmF3VGVzdFBvaW50RngoY3R4LCBzdGF0ZS50ZXN0UG9pbnRGeCk7XG4gICAgdGhpcy5kcmF3QnJlYWNoRngoY3R4LCBzdGF0ZS5icmVhY2hGeCk7XG5cbiAgICAvLyAxMS4gSGVhdHdhdmUgdGhlcm1hbCByaW0gZ2xvd1xuICAgIGlmIChzdGF0ZS5oZWF0d2F2ZUFjdGl2ZSB8fCBzdGF0ZS5oZWF0d2F2ZUZsYXNoID4gMCkge1xuICAgICAgdGhpcy5kcmF3SGVhdHdhdmVPdmVybGF5KGN0eCwgc3RhdGUudGltZSwgc3RhdGUuaGVhdHdhdmVGbGFzaCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC40NSxcbiAgICAgIDQwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43OCxcbiAgICApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMGMyMDM4Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTBlMWEnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuYmdJbWcpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjI2O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0aGlzLndpZHRoIC8gdGhpcy5iZ0ltZy53aWR0aCwgdGhpcy5oZWlnaHQgLyB0aGlzLmJnSW1nLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IHRoaXMuYmdJbWcud2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gdGhpcy5iZ0ltZy5oZWlnaHQgKiBzY2FsZTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgKHRoaXMud2lkdGggLSBkdykgLyAyLCAodGhpcy5oZWlnaHQgLSBkaCkgLyAyLCBkdywgZGgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgbW92aW5nIGhvcml6b250YWwgYmx1ZXByaW50IHNjYW5saW5lXG4gICAgY29uc3Qgc2NhblkgPSAoKHN0YXRlLnRpbWUgKiAzMikgJSAodGhpcy5oZWlnaHQgKyAxMjApKSAtIDYwO1xuICAgIGNvbnN0IHNjYW5HcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHNjYW5ZIC0gMzAsIDAsIHNjYW5ZICsgMzApO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgzNCwgMjExLCAyMzgsIDApJyk7XG4gICAgc2NhbkdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjA0NSknKTtcbiAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMzQsIDIxMSwgMjM4LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzY2FuR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgc2NhblkgLSAzMCwgdGhpcy53aWR0aCwgNjApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyBvcmlnaW5YLCBvcmlnaW5ZLCBzaXplLCBjZWxsUHgsIGdyaWRNYXggfSA9IHRoaXMudmlld3BvcnQ7XG5cbiAgICAvLyBCbHVlcHJpbnQgYm9hcmQgcGxhdGVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxOSwgMzQsIDAuNzIpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5maWxsUmVjdChvcmlnaW5YLCBvcmlnaW5ZIC0gc2l6ZSwgc2l6ZSwgc2l6ZSk7XG4gICAgY3R4LnN0cm9rZVJlY3Qob3JpZ2luWCwgb3JpZ2luWSAtIHNpemUsIHNpemUsIHNpemUpO1xuXG4gICAgLy8gTWlub3IgJiBtYWpvciBncmlkIGxpbmVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gZ3JpZE1heDsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gb3JpZ2luWCArIGkgKiBjZWxsUHg7XG4gICAgICBjb25zdCB5ID0gb3JpZ2luWSAtIGkgKiBjZWxsUHg7XG4gICAgICBjb25zdCBpc01ham9yID0gaSAlIDIgPT09IDA7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzTWFqb3IgPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjApJyA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wOSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzTWFqb3IgPyAxIDogMC43NTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgb3JpZ2luWSk7XG4gICAgICBjdHgubGluZVRvKHgsIG9yaWdpblkgLSBzaXplKTtcbiAgICAgIGN0eC5tb3ZlVG8ob3JpZ2luWCwgeSk7XG4gICAgICBjdHgubGluZVRvKG9yaWdpblggKyBzaXplLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBJbnRlZ2VyIGludGVyc2VjdGlvbiBtaWNyby1jcm9zc2hhaXJzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuMjgpJztcbiAgICBmb3IgKGxldCBneCA9IDE7IGd4IDwgZ3JpZE1heDsgZ3grKykge1xuICAgICAgZm9yIChsZXQgZ3kgPSAxOyBneSA8IGdyaWRNYXg7IGd5KyspIHtcbiAgICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKGd4LCBneSk7XG4gICAgICAgIGN0eC5maWxsUmVjdChzeCAtIDEsIHN5IC0gMSwgMiwgMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgQ29vcmRpbmF0ZSBBeGVzICh4ID49IDAsIHkgPj0gMClcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhvcmlnaW5YLCBvcmlnaW5ZIC0gc2l6ZSAtIDgpO1xuICAgIGN0eC5saW5lVG8ob3JpZ2luWCwgb3JpZ2luWSk7XG4gICAgY3R4LmxpbmVUbyhvcmlnaW5YICsgc2l6ZSArIDgsIG9yaWdpblkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEF4aXMgYXJyb3dzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhvcmlnaW5YICsgc2l6ZSArIDEyLCBvcmlnaW5ZKTtcbiAgICBjdHgubGluZVRvKG9yaWdpblggKyBzaXplICsgNCwgb3JpZ2luWSAtIDQuNSk7XG4gICAgY3R4LmxpbmVUbyhvcmlnaW5YICsgc2l6ZSArIDQsIG9yaWdpblkgKyA0LjUpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ob3JpZ2luWCwgb3JpZ2luWSAtIHNpemUgLSAxMik7XG4gICAgY3R4LmxpbmVUbyhvcmlnaW5YIC0gNC41LCBvcmlnaW5ZIC0gc2l6ZSAtIDQpO1xuICAgIGN0eC5saW5lVG8ob3JpZ2luWCArIDQuNSwgb3JpZ2luWSAtIHNpemUgLSA0KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIE51bWVyaWMgYXhpcyB0aWNrc1xuICAgIGNvbnN0IGNvbXBhY3QgPSBzaXplIDwgMzIwO1xuICAgIGN0eC5mb250ID0gYCR7Y29tcGFjdCA/IDEwIDogMTJ9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IGdyaWRNYXg7IGkrKykge1xuICAgICAgaWYgKGNvbXBhY3QgJiYgaSAlIDIgIT09IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgeCA9IG9yaWdpblggKyBpICogY2VsbFB4O1xuICAgICAgY3R4LmZpbGxUZXh0KFN0cmluZyhpKSwgeCwgb3JpZ2luWSArIDYpO1xuICAgIH1cblxuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBncmlkTWF4OyBpKyspIHtcbiAgICAgIGlmIChjb21wYWN0ICYmIGkgJSAyICE9PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHkgPSBvcmlnaW5ZIC0gaSAqIGNlbGxQeDtcbiAgICAgIGN0eC5maWxsVGV4dChTdHJpbmcoaSksIG9yaWdpblggLSA4LCB5KTtcbiAgICB9XG5cbiAgICAvLyBYLUF4aXMgTGFiZWwgKEVtZXJnZW5jeSBXYXRlcikgd2l0aCBpY29uXG4gICAgY29uc3QgeExhYmVsWSA9IG9yaWdpblkgKyAoY29tcGFjdCA/IDIyIDogMjgpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzIyZDNlZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjb25zdCB4TGFiZWxUZXh0ID0gJ1g6IEVNRVJHRU5DWSBXQVRFUiAoeCBcdTIyNjUgMCknO1xuICAgIGN0eC5maWxsVGV4dCh4TGFiZWxUZXh0LCBvcmlnaW5YICsgc2l6ZSAqIDAuNSArIDEwLCB4TGFiZWxZKTtcbiAgICBpZiAodGhpcy53YXRlckljb24gJiYgIWNvbXBhY3QpIHtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHhMYWJlbFRleHQpLndpZHRoO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLndhdGVySWNvbiwgb3JpZ2luWCArIHNpemUgKiAwLjUgLSB0dyAvIDIgLSAxNCwgeExhYmVsWSAtIDExLCAyMiwgMjIpO1xuICAgIH1cblxuICAgIC8vIFktQXhpcyBMYWJlbCAoU29sYXIgR2VuZXJhdG9ycykgcm90YXRlZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShvcmlnaW5YIC0gKGNvbXBhY3QgPyAzMiA6IDQ4KSwgb3JpZ2luWSAtIHNpemUgKiAwLjUpO1xuICAgIGN0eC5yb3RhdGUoLU1hdGguUEkgLyAyKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTEgOiAxM31weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY29uc3QgeUxhYmVsVGV4dCA9ICdZOiBTT0xBUiBHRU5FUkFUT1JTICh5IFx1MjI2NSAwKSc7XG4gICAgY3R4LmZpbGxUZXh0KHlMYWJlbFRleHQsIDgsIDApO1xuICAgIGlmICh0aGlzLnNvbGFySWNvbiAmJiAhY29tcGFjdCkge1xuICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQoeUxhYmVsVGV4dCkud2lkdGg7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuc29sYXJJY29uLCAtdHcgLyAyIC0gMTYsIC0xMSwgMjIsIDIyKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEhvdmVyIGNvb3JkaW5hdGUgcGlsbCBvbiBncmlkIHdoZW4gcGxheWluZ1xuICAgIGlmICghc3RhdGUuaXNUaXRsZSAmJiBzdGF0ZS5ob3ZlckdyaWQpIHtcbiAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSB0aGlzLmdyaWRUb1NjcmVlbihzdGF0ZS5ob3ZlckdyaWQueCwgc3RhdGUuaG92ZXJHcmlkLnkpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjI1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzeCwgb3JpZ2luWSk7XG4gICAgICBjdHgubGluZVRvKHN4LCBzeSk7XG4gICAgICBjdHgubGluZVRvKG9yaWdpblgsIHN5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlRGVtbyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gTGl2ZSBhbmltYXRlZCBmZWFzaWJsZSByZWdpb24gcHJldmlldyBvbiB0aGUgdGl0bGUgYmx1ZXByaW50XG4gICAgY29uc3QgZGVtb0NvbnN0cmFpbnRzOiBDb25zdHJhaW50W10gPSBbXG4gICAgICB7IGlkOiAnZDEnLCBsYWJlbDogJycsIGZvcm11bGE6ICd4ICsgeSBcdTIyNjQgOCcsIGE6IDEsIGI6IDEsIGM6IDgsIG9wOiAnPD0nLCBzdHJpY3Q6IGZhbHNlLCBjb2xvcjogJ2N5YW4nLCBoaW50OiAnJyB9LFxuICAgICAgeyBpZDogJ2QyJywgbGFiZWw6ICcnLCBmb3JtdWxhOiAnMnggKyB5IFx1MjI2NCAxMicsIGE6IDIsIGI6IDEsIGM6IDEyLCBvcDogJzw9Jywgc3RyaWN0OiBmYWxzZSwgY29sb3I6ICdhbWJlcicsIGhpbnQ6ICcnIH0sXG4gICAgICB7IGlkOiAnZDMnLCBsYWJlbDogJycsIGZvcm11bGE6ICd5IFx1MjI2NSAxJywgYTogMCwgYjogMSwgYzogMSwgb3A6ICc+PScsIHN0cmljdDogZmFsc2UsIGNvbG9yOiAndGVhbCcsIGhpbnQ6ICcnIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgZGVtb0NvbnN0cmFpbnRzKSB7XG4gICAgICB0aGlzLmRyYXdIYWxmUGxhbmUoY3R4LCBjLCAxMCk7XG4gICAgfVxuICAgIGNvbnN0IHBvbHkgPSBjb21wdXRlRmVhc2libGVQb2x5Z29uKGRlbW9Db25zdHJhaW50cywgMTApO1xuICAgIHRoaXMuZHJhd0ZlYXNpYmxlUmVnaW9uKGN0eCwgcG9seSwgdGltZSwgdHJ1ZSk7XG4gICAgZm9yIChjb25zdCBjIG9mIGRlbW9Db25zdHJhaW50cykge1xuICAgICAgdGhpcy5kcmF3Q29uc3RyYWludExpbmUoY3R4LCBjLCAxMCwgMCk7XG4gICAgfVxuXG4gICAgLy8gTHVtaW5vdXMgcHVsc2luZyBjb3JuZXIgdmVydGljZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgcG9seSkge1xuICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHAueCwgcC55KTtcbiAgICAgIGNvbnN0IHB1bHNlID0gNSArIE1hdGguc2luKHRpbWUgKiAzICsgcC54KSAqIDI7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjMjJkM2VlJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hhbGZQbGFuZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgYzogQ29uc3RyYWludCwgZ3JpZE1heDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcG9seSA9IGNvbXB1dGVIYWxmUGxhbmVQb2x5Z29uKGMsIGdyaWRNYXgpO1xuICAgIGlmIChwb2x5Lmxlbmd0aCA8IDMpIHJldHVybjtcbiAgICBjb25zdCBwYWxldHRlID0gQ09MT1JfTUFQW2MuY29sb3JdO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgcG9seS5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHsgc3gsIHN5IH0gPSB0aGlzLmdyaWRUb1NjcmVlbihwLngsIHAueSk7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oc3gsIHN5KTtcbiAgICB9KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHBhbGV0dGUuZmlsbDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3VidGxlIGRpYWdvbmFsIGJsdWVwcmludCBoYXRjaGluZyBjbGlwcGVkIHRvIHRoZSBoYWxmLXBsYW5lXG4gICAgY3R4LmNsaXAoKTtcbiAgICBjb25zdCB7IG9yaWdpblgsIG9yaWdpblksIHNpemUgfSA9IHRoaXMudmlld3BvcnQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsZXR0ZS5oYXRjaDtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBzdGVwID0gMTg7XG4gICAgY29uc3QgZGlyID0gYy5jb2xvciA9PT0gJ2FtYmVyJyB8fCBjLmNvbG9yID09PSAnb3JhbmdlJyA/IC0xIDogMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgb2Zmc2V0ID0gLXNpemU7IG9mZnNldCA8PSBzaXplICogMjsgb2Zmc2V0ICs9IHN0ZXApIHtcbiAgICAgIGlmIChkaXIgPT09IDEpIHtcbiAgICAgICAgY3R4Lm1vdmVUbyhvcmlnaW5YICsgb2Zmc2V0LCBvcmlnaW5ZKTtcbiAgICAgICAgY3R4LmxpbmVUbyhvcmlnaW5YICsgb2Zmc2V0ICsgc2l6ZSwgb3JpZ2luWSAtIHNpemUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4Lm1vdmVUbyhvcmlnaW5YICsgb2Zmc2V0LCBvcmlnaW5ZIC0gc2l6ZSk7XG4gICAgICAgIGN0eC5saW5lVG8ob3JpZ2luWCArIG9mZnNldCArIHNpemUsIG9yaWdpblkpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZlYXNpYmxlUmVnaW9uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHBvbHk6IFBvaW50W10sXG4gICAgdGltZTogbnVtYmVyLFxuICAgIHByaXNtU2Nhbm5lZDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgaWYgKHBvbHkubGVuZ3RoIDwgMykgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHBvbHkuZm9yRWFjaCgocCwgaSkgPT4ge1xuICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHAueCwgcC55KTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oc3gsIHN5KTtcbiAgICB9KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBjb25zdCBwdWxzZUFscGhhID0gMC4yMiArIDAuMDYgKiBNYXRoLnNpbih0aW1lICogMi44KTtcbiAgICBjdHguZmlsbFN0eWxlID0gcHJpc21TY2FubmVkXG4gICAgICA/IGByZ2JhKDE2LCAxODUsIDEyOSwgJHtwdWxzZUFscGhhICsgMC4wNn0pYFxuICAgICAgOiBgcmdiYSg1NiwgMTg5LCAyNDgsICR7cHVsc2VBbHBoYX0pYDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmxpbmVXaWR0aCA9IHByaXNtU2Nhbm5lZCA/IDMgOiAyLjI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcHJpc21TY2FubmVkID8gJyMzNGQzOTknIDogJyM3ZGQzZmMnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IHByaXNtU2Nhbm5lZCA/ICcjMTBiOTgxJyA6ICcjMzhiZGY4JztcbiAgICBjdHguc2hhZG93Qmx1ciA9IHByaXNtU2Nhbm5lZCA/IDE2IDogMTA7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2VudHJvaWQgbGFiZWwgXCJGRUFTSUJMRSBGT1JUUkVTU1wiXG4gICAgbGV0IGN4ID0gMDtcbiAgICBsZXQgY3kgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiBwb2x5KSB7XG4gICAgICBjeCArPSBwLng7XG4gICAgICBjeSArPSBwLnk7XG4gICAgfVxuICAgIGN4IC89IHBvbHkubGVuZ3RoO1xuICAgIGN5IC89IHBvbHkubGVuZ3RoO1xuICAgIGNvbnN0IGNlbnRlciA9IHRoaXMuZ3JpZFRvU2NyZWVuKGN4LCBjeSk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBwcmlzbVNjYW5uZWQgPyAncmdiYSgxNjcsIDI0MywgMjA4LCAwLjkyKScgOiAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjg1KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoJ0ZFQVNJQkxFIFpPTkUnLCBjZW50ZXIuc3gsIGNlbnRlci5zeSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbnN0cmFpbnRMaW5lKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGM6IENvbnN0cmFpbnQsXG4gICAgZ3JpZE1heDogbnVtYmVyLFxuICAgIHB1bHNlVGltZXI6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZXAgPSBnZXRMaW5lRW5kcG9pbnRzSW5Cb3goYywgZ3JpZE1heCk7XG4gICAgaWYgKCFlcCkgcmV0dXJuO1xuICAgIGNvbnN0IHAxID0gdGhpcy5ncmlkVG9TY3JlZW4oZXBbMF0ueCwgZXBbMF0ueSk7XG4gICAgY29uc3QgcDIgPSB0aGlzLmdyaWRUb1NjcmVlbihlcFsxXS54LCBlcFsxXS55KTtcbiAgICBjb25zdCBwYWxldHRlID0gQ09MT1JfTUFQW2MuY29sb3JdO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBCcmlnaHQgY3lhbiBwdWxzZSB3YXZlIHdoZW4gbmV3bHkgdmFsaWRhdGVkXG4gICAgaWYgKHB1bHNlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgcHVsc2VUaW1lciAvIDAuODUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMTAzLCAyMzIsIDI0OSwgJHt0ICogMC44NX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0ICsgKDEgLSB0KSAqIDE4O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyMyMmQzZWUnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAyNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDEuc3gsIHAxLnN5KTtcbiAgICAgIGN0eC5saW5lVG8ocDIuc3gsIHAyLnN5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDb3JlIGJvdW5kYXJ5IGxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwYWxldHRlLnN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gMi44O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IHBhbGV0dGUuZ2xvdztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGlmIChjLnN0cmljdCkge1xuICAgICAgY3R4LnNldExpbmVEYXNoKFsxMCwgN10pO1xuICAgIH1cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwMS5zeCwgcDEuc3kpO1xuICAgIGN0eC5saW5lVG8ocDIuc3gsIHAyLnN5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIEZvcm11bGEgdGFnIHBvc2l0aW9uZWQgYXdheSBmcm9tIHR5cGljYWwgbWlkLWxpbmUgaW50ZXJzZWN0aW9uc1xuICAgIGNvbnN0IHRQb3MgPSBjLmNvbG9yID09PSAnYW1iZXInIHx8IGMuY29sb3IgPT09ICdvcmFuZ2UnID8gMC4yNCA6IDAuNzQ7XG4gICAgY29uc3QgbXggPSBwMS5zeCArIChwMi5zeCAtIHAxLnN4KSAqIHRQb3M7XG4gICAgY29uc3QgbXkgPSBwMS5zeSArIChwMi5zeSAtIHAxLnN5KSAqIHRQb3M7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHRleHQgPSBjLmZvcm11bGE7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQodGV4dCkud2lkdGggKyAxMjtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTQsIDI2LCAwLjg4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsZXR0ZS5zdHJva2U7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIG14IC0gdHcgLyAyLCBteSAtIDEwLCB0dywgMjAsIDQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgbXgsIG15KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RyYWlnaHRlZGdlUHJldmlldyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcDEgPSBzdGF0ZS5maXJzdFBvaW50O1xuICAgIGNvbnN0IGhvdmVyID0gc3RhdGUuaG92ZXJHcmlkO1xuXG4gICAgLy8gRHJhdyBhbmNob3IgcG9pbnQgMVxuICAgIGlmIChwMSkge1xuICAgICAgY29uc3QgczEgPSB0aGlzLmdyaWRUb1NjcmVlbihwMS54LCBwMS55KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyMmQzZWUnO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyMyMmQzZWUnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoczEuc3gsIHMxLnN5LCA2LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBEcmF3IGxhc2VyIGxpbmUgcHJldmlldyB0byBob3ZlciBwb2ludFxuICAgICAgaWYgKGhvdmVyICYmIChob3Zlci54ICE9PSBwMS54IHx8IGhvdmVyLnkgIT09IHAxLnkpKSB7XG4gICAgICAgIGNvbnN0IHMyID0gdGhpcy5ncmlkVG9TY3JlZW4oaG92ZXIueCwgaG92ZXIueSk7XG4gICAgICAgIC8vIEV4dGVuZCBsaW5lIGFjcm9zcyB0aGUgYm9hcmQgZm9yIHRydWUgc3RyYWlnaHRlZGdlIGZlZWxcbiAgICAgICAgY29uc3QgZHggPSBob3Zlci54IC0gcDEueDtcbiAgICAgICAgY29uc3QgZHkgPSBob3Zlci55IC0gcDEueTtcbiAgICAgICAgY29uc3QgZXh0ID0gdGhpcy5leHRlbmRMaW5lVG9Cb3gocDEsIGhvdmVyLCBzdGF0ZS5ncmlkTWF4KTtcbiAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgIGNvbnN0IGUxID0gdGhpcy5ncmlkVG9TY3JlZW4oZXh0WzBdLngsIGV4dFswXS55KTtcbiAgICAgICAgICBjb25zdCBlMiA9IHRoaXMuZ3JpZFRvU2NyZWVuKGV4dFsxXS54LCBleHRbMV0ueSk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUubGluZVN0eWxlID09PSAnZGFzaGVkJyA/ICcjZmJiZjI0JyA6ICcjMzhiZGY4JztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgICAgIGlmIChzdGF0ZS5saW5lU3R5bGUgPT09ICdkYXNoZWQnKSBjdHguc2V0TGluZURhc2goWzEwLCA3XSk7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8oZTEuc3gsIGUxLnN5KTtcbiAgICAgICAgICBjdHgubGluZVRvKGUyLnN4LCBlMi5zeSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZWNvbmQgc25hcCByaW5nXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzdGF0ZS5saW5lU3R5bGUgPT09ICdkYXNoZWQnID8gJyNmYmJmMjQnIDogJyMzOGJkZjgnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoczIuc3gsIHMyLnN5LCA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAvLyBMaXZlIHNsb3BlIHBpbGxcbiAgICAgICAgY29uc3Qgc2xvcGVUeHQgPSBgbSA9ICR7Zm9ybWF0U2xvcGUoZHgsIGR5KX0gICgke2hvdmVyLnh9LCR7aG92ZXIueX0pYDtcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQoc2xvcGVUeHQpLndpZHRoICsgMTI7XG4gICAgICAgIGNvbnN0IGJ4ID0gTWF0aC5taW4odGhpcy53aWR0aCAtIHR3IC0gOCwgTWF0aC5tYXgoOCwgczIuc3ggKyAxMikpO1xuICAgICAgICBjb25zdCBieSA9IE1hdGgubWF4KDgsIHMyLnN5IC0gMjgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTksIDM0LCAwLjkyKSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYngsIGJ5LCB0dywgMjAsIDQpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UwZjJmZSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHNsb3BlVHh0LCBieCArIDYsIGJ5ICsgMTApO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9IGVsc2UgaWYgKGhvdmVyKSB7XG4gICAgICAvLyBTbmFwIHJldGljbGUgZm9yIFBvaW50IDFcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmdyaWRUb1NjcmVlbihob3Zlci54LCBob3Zlci55KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzIyZDNlZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnN4LCBzLnN5LCA4ICsgTWF0aC5zaW4oc3RhdGUudGltZSAqIDYpICogMS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyMmQzZWUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnN4LCBzLnN5LCAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjb25zdCBjb29yZCA9IGAoJHtob3Zlci54fSwgJHtob3Zlci55fSlgO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChjb29yZCkud2lkdGggKyAxMDtcbiAgICAgIGNvbnN0IGJ4ID0gTWF0aC5taW4odGhpcy53aWR0aCAtIHR3IC0gOCwgTWF0aC5tYXgoOCwgcy5zeCArIDEyKSk7XG4gICAgICBjb25zdCBieSA9IE1hdGgubWF4KDgsIHMuc3kgLSAyNCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTksIDM0LCAwLjkpJztcbiAgICAgIGN0eC5maWxsUmVjdChieCwgYnksIHR3LCAxOCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3ZGQzZmMnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChjb29yZCwgYnggKyA1LCBieSArIDkpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaGFkZUhvdmVyUmV0aWNsZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgaG92ZXI6IFBvaW50LCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5ncmlkVG9TY3JlZW4oaG92ZXIueCwgaG92ZXIueSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocy5zeCwgcy5zeSwgMTAgKyBNYXRoLnNpbih0aW1lICogNykgKiAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3QgbGJsID0gYFRlc3QgKCR7aG92ZXIueH0sJHtob3Zlci55fSlgO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxibCkud2lkdGggKyAxMjtcbiAgICBjb25zdCBieCA9IE1hdGgubWluKHRoaXMud2lkdGggLSB0dyAtIDgsIE1hdGgubWF4KDgsIHMuc3ggKyAxNCkpO1xuICAgIGNvbnN0IGJ5ID0gTWF0aC5tYXgoOCwgcy5zeSAtIDI0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTksIDM0LCAwLjkyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmYmJmMjQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYngsIGJ5LCB0dywgMjAsIDQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTY4YSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxibCwgYnggKyA2LCBieSArIDEwKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJpc21XYXZlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3YXZlOiBQcmlzbVdhdmVGeCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSAxIC0gd2F2ZS50aW1lciAvIHdhdmUubWF4VGltZXI7XG4gICAgY29uc3QgcmFkaXVzID0gdCAqIHRoaXMudmlld3BvcnQuc2l6ZSAqIDEuMTU7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdCk7XG4gICAgY29uc3QgYyA9IHRoaXMuZ3JpZFRvU2NyZWVuKHdhdmUuY3gsIHdhdmUuY3kpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNTIsIDIxMSwgMTUzLCAke2FscGhhICogMC45fSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjUgKiAoMSAtIHQgKiAwLjYpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjMTBiOTgxJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE4O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGMuc3gsIGMuc3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmVydGljZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdiBvZiBzdGF0ZS52ZXJ0aWNlcykge1xuICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHYueCwgdi55KTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPVxuICAgICAgICBzdGF0ZS5zZWxlY3RlZFZlcnRleCAhPT0gbnVsbCAmJlxuICAgICAgICBNYXRoLmh5cG90KHN0YXRlLnNlbGVjdGVkVmVydGV4LnggLSB2LngsIHN0YXRlLnNlbGVjdGVkVmVydGV4LnkgLSB2LnkpIDwgMC4wNTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gaXNTZWxlY3RlZCA/IDEwICsgTWF0aC5zaW4oc3RhdGUudGltZSAqIDgpICogMiA6IDcuNSArIE1hdGguc2luKHN0YXRlLnRpbWUgKiA0ICsgdi54KSAqIDEuMjtcblxuICAgICAgaWYgKHYuaXNPcGVuKSB7XG4gICAgICAgIC8vIEhvbGxvdyByaW5nIGZvciB2ZXJ0ZXggb24gYSBzdHJpY3QvZGFzaGVkIGJvdW5kYXJ5IChub3QgaW5jbHVkZWQhKVxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MTMyMSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzeCwgc3ksIDYuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBMdW1pbm91cyBkaWFtb25kIHZlcnRleFxuICAgICAgICBjdHgudHJhbnNsYXRlKHN4LCBzeSk7XG4gICAgICAgIGN0eC5yb3RhdGUoTWF0aC5QSSAvIDQpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNTZWxlY3RlZCA/ICcjZmRlMDQ3JyA6IHYudGVzdGVkID8gJyMzNGQzOTknIDogJyMzOGJkZjgnO1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSBpc1NlbGVjdGVkID8gJyNmYWNjMTUnIDogJyMyMmQzZWUnO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IGlzU2VsZWN0ZWQgPyAyMCA6IDEyO1xuICAgICAgICBjb25zdCByID0gcHVsc2UgKiAwLjg1O1xuICAgICAgICBjdHguZmlsbFJlY3QoLXIsIC1yLCByICogMiwgciAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KC1yLCAtciwgciAqIDIsIHIgKiAyKTtcbiAgICAgICAgY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICAgICAgfVxuXG4gICAgICAvLyBWZXJ0ZXggY29vcmRpbmF0ZSAmIGltcGFjdCB0YWdcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY29uc3QgbGFiZWwgPSB2LmlzT3BlblxuICAgICAgICA/IGAoJHt2Lnh9LCR7di55fSkgT1BFTmBcbiAgICAgICAgOiB2LnRlc3RlZFxuICAgICAgICAgID8gYCgke3YueH0sJHt2Lnl9KSBJPSR7di5pbXBhY3R9YFxuICAgICAgICAgIDogYCgke3YueH0sJHt2Lnl9KWA7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGggKyAxMDtcbiAgICAgIGNvbnN0IG9mZnNldFkgPSBzeSA8IHRoaXMudmlld3BvcnQub3JpZ2luWSAtIHRoaXMudmlld3BvcnQuc2l6ZSArIDI4ID8gMTYgOiAtMjY7XG4gICAgICBjb25zdCBieCA9IE1hdGgubWluKHRoaXMud2lkdGggLSB0dyAtIDYsIE1hdGgubWF4KDYsIHN4IC0gdHcgLyAyKSk7XG4gICAgICBjb25zdCBieSA9IHN5ICsgb2Zmc2V0WTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzU2VsZWN0ZWQgPyAncmdiYSgyNTAsIDIwNCwgMjEsIDAuMjIpJyA6ICdyZ2JhKDUsIDE0LCAyNiwgMC45KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB2LmlzT3BlbiA/ICcjZmJiZjI0JyA6IGlzU2VsZWN0ZWQgPyAnI2ZkZTA0NycgOiB2LnRlc3RlZCA/ICcjMzRkMzk5JyA6ICcjMzhiZGY4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMS44IDogMS4xO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBieCwgYnksIHR3LCAxOSwgNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNTZWxlY3RlZCA/ICcjZmVmMDhhJyA6IHYuaXNPcGVuID8gJyNmZGU2OGEnIDogJyNmOGZhZmMnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBieCArIHR3IC8gMiwgYnkgKyA5LjUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaGVybWFsQ2FsaXBlcihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcHQgPSBzdGF0ZS5ob3ZlckV4YWN0O1xuICAgIGlmICghcHQpIHJldHVybjtcbiAgICBpZiAocHQueCA8IDAgfHwgcHQueCA+IHN0YXRlLmdyaWRNYXggfHwgcHQueSA8IDAgfHwgcHQueSA+IHN0YXRlLmdyaWRNYXgpIHJldHVybjtcbiAgICBjb25zdCBzID0gdGhpcy5ncmlkVG9TY3JlZW4ocHQueCwgcHQueSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIENhbGlwZXIgY3Jvc3NoYWlyc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmI5MjNjJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHMuc3gsIHMuc3ksIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4Lm1vdmVUbyhzLnN4IC0gMjAsIHMuc3kpO1xuICAgIGN0eC5saW5lVG8ocy5zeCArIDIwLCBzLnN5KTtcbiAgICBjdHgubW92ZVRvKHMuc3gsIHMuc3kgLSAyMCk7XG4gICAgY3R4LmxpbmVUbyhzLnN4LCBzLnN5ICsgMjApO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEZpbmQgY2xvc2VzdCBwbG90dGVkIGNvbnN0cmFpbnQgb3IgYWN0aXZlIGNvbnN0cmFpbnRcbiAgICBjb25zdCB0YXJnZXQgPVxuICAgICAgc3RhdGUuY29uc3RyYWludHNbc3RhdGUuYWN0aXZlQ29uc3RyYWludEluZGV4XT8uY29uc3RyYWludCA/P1xuICAgICAgc3RhdGUuY29uc3RyYWludHNbMF0/LmNvbnN0cmFpbnQ7XG4gICAgaWYgKHRhcmdldCkge1xuICAgICAgY29uc3Qgc2xhY2sgPSBwZXJwZW5kaWN1bGFyU2xhY2sodGFyZ2V0LCBwdC54LCBwdC55KTtcbiAgICAgIGNvbnN0IHNsb3BlID1cbiAgICAgICAgTWF0aC5hYnModGFyZ2V0LmIpIDwgMWUtNVxuICAgICAgICAgID8gJ1x1MjIxRSAodmVydGljYWwpJ1xuICAgICAgICAgIDogZm9ybWF0U2xvcGUoLXRhcmdldC5iLCB0YXJnZXQuYSk7IC8vIHdhaXQ6IGEqeCArIGIqeSA9IGMgLT4gZHkvZHggPSAtYS9iXG4gICAgICBjb25zdCByZWFsU2xvcGUgPVxuICAgICAgICBNYXRoLmFicyh0YXJnZXQuYikgPCAxZS01ID8gJ3VuZGVmJyA6IGZvcm1hdFNsb3BlKHRhcmdldC5iLCAtdGFyZ2V0LmEpO1xuICAgICAgY29uc3QgbGluZXMgPSBbXG4gICAgICAgIGBDQUxJUEVSICgke3B0LngudG9GaXhlZCgxKX0sICR7cHQueS50b0ZpeGVkKDEpfSlgLFxuICAgICAgICBgU2xvcGUgbSA9ICR7cmVhbFNsb3BlfWAsXG4gICAgICAgIGBTbGFjazogJHtzbGFjayA+PSAwID8gJysnIDogJyd9JHtzbGFjay50b0ZpeGVkKDIpfSB1YCxcbiAgICAgIF07XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGNvbnN0IG1heFcgPSBNYXRoLm1heCguLi5saW5lcy5tYXAoKGwpID0+IGN0eC5tZWFzdXJlVGV4dChsKS53aWR0aCkpICsgMTQ7XG4gICAgICBjb25zdCBieCA9IE1hdGgubWluKHRoaXMud2lkdGggLSBtYXhXIC0gMTAsIE1hdGgubWF4KDEwLCBzLnN4ICsgMTgpKTtcbiAgICAgIGNvbnN0IGJ5ID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKHRoaXMuaGVpZ2h0IC0gNjgsIHMuc3kgLSAzMikpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuOTQpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmI5MjNjJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJ4LCBieSwgbWF4VywgNTYsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZDdhYSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgICAgbGluZXMuZm9yRWFjaCgobCwgaSkgPT4gY3R4LmZpbGxUZXh0KGwsIGJ4ICsgNywgYnkgKyA2ICsgaSAqIDE2KSk7XG4gICAgICB2b2lkIHNsb3BlO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hhdHRlclNoYXJkcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2hhcmRzOiBTaGF0dGVyU2hhcmRbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc2ggb2Ygc2hhcmRzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHNoLmxpZmUgLyBzaC5tYXhMaWZlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHNoLngsIHNoLnkpO1xuICAgICAgY3R4LnJvdGF0ZShzaC5hbmdsZSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaC5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZjQzZjVlJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1zaC5sZW4gLyAyLCAwKTtcbiAgICAgIGN0eC5saW5lVG8oc2gubGVuIC8gMiwgMCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Rlc3RQb2ludEZ4KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBsaXN0OiBUZXN0UG9pbnRGeFtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBmeCBvZiBsaXN0KSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIChmeC50aW1lciAvIGZ4Lm1heFRpbWVyKSAqIDEuNik7XG4gICAgICBjb25zdCB7IHN4LCBzeSB9ID0gdGhpcy5ncmlkVG9TY3JlZW4oZngueCwgZngueSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZngudmFsaWQgPyAnIzM0ZDM5OScgOiAnI2ZiNzE4NSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChmeC50ZXh0KS53aWR0aCArIDE0O1xuICAgICAgY29uc3QgYnggPSBNYXRoLm1pbih0aGlzLndpZHRoIC0gdHcgLSA4LCBNYXRoLm1heCg4LCBzeCAtIHR3IC8gMikpO1xuICAgICAgY29uc3QgYnkgPSBNYXRoLm1heCgxMiwgc3kgLSAzNCAtICgxIC0gZngudGltZXIgLyBmeC5tYXhUaW1lcikgKiAxNCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTQsIDI2LCAwLjk0KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBmeC52YWxpZCA/ICcjMzRkMzk5JyA6ICcjZmI3MTg1JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJ4LCBieSwgdHcsIDI0LCA1KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZngudmFsaWQgPyAnI2E3ZjNkMCcgOiAnI2ZlY2RkMyc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoZngudGV4dCwgYnggKyB0dyAvIDIsIGJ5ICsgMTIpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCcmVhY2hGeChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgbGlzdDogQnJlYWNoRnhbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZnggb2YgbGlzdCkge1xuICAgICAgY29uc3QgdCA9IDEgLSBmeC50aW1lciAvIGZ4Lm1heFRpbWVyO1xuICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMuZ3JpZFRvU2NyZWVuKGZ4LngsIGZ4LnkpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0NCwgNjMsIDk0LCAkezEgLSB0fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgOCArIHQgKiA0NCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBYIG1hcmtlclxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmYjcxODUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3ggLSA3LCBzeSAtIDcpO1xuICAgICAgY3R4LmxpbmVUbyhzeCArIDcsIHN5ICsgNyk7XG4gICAgICBjdHgubW92ZVRvKHN4ICsgNywgc3kgLSA3KTtcbiAgICAgIGN0eC5saW5lVG8oc3ggLSA3LCBzeSArIDcpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHR4dCA9IGBCUkVBQ0g6ICR7ZngubGFiZWx9YDtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHR4dCkud2lkdGggKyAxNDtcbiAgICAgIGNvbnN0IGJ4ID0gTWF0aC5taW4odGhpcy53aWR0aCAtIHR3IC0gOCwgTWF0aC5tYXgoOCwgc3ggLSB0dyAvIDIpKTtcbiAgICAgIGNvbnN0IGJ5ID0gTWF0aC5tYXgoMTIsIHN5IC0gMzIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDY5LCAxMCwgMTAsIDAuOTIpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjQzZjVlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJ4LCBieSwgdHcsIDIyLCA0KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZWNkZDMnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHR4dCwgYnggKyB0dyAvIDIsIGJ5ICsgMTEpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIZWF0d2F2ZU92ZXJsYXkoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHRpbWU6IG51bWJlciwgZmxhc2g6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHB1bHNlID0gMC4xMiArIDAuMDYgKiBNYXRoLnNpbih0aW1lICogNSkgKyBmbGFzaCAqIDAuMjU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTEsIDE0NiwgNjAsICR7TWF0aC5taW4oMC44NSwgcHVsc2UgKiAyLjQpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSA4O1xuICAgIGN0eC5zdHJva2VSZWN0KDQsIDQsIHRoaXMud2lkdGggLSA4LCB0aGlzLmhlaWdodCAtIDgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGV4dGVuZExpbmVUb0JveChwMTogUG9pbnQsIHAyOiBQb2ludCwgZ3JpZE1heDogbnVtYmVyKTogW1BvaW50LCBQb2ludF0gfCBudWxsIHtcbiAgICBjb25zdCBhID0gcDEueSAtIHAyLnk7XG4gICAgY29uc3QgYiA9IHAyLnggLSBwMS54O1xuICAgIGNvbnN0IGMgPSBhICogcDEueCArIGIgKiBwMS55O1xuICAgIHJldHVybiBnZXRMaW5lRW5kcG9pbnRzSW5Cb3goXG4gICAgICB7IGlkOiAnJywgbGFiZWw6ICcnLCBmb3JtdWxhOiAnJywgYSwgYiwgYywgb3A6ICc8PScsIHN0cmljdDogZmFsc2UsIGNvbG9yOiAnY3lhbicsIGhpbnQ6ICcnIH0sXG4gICAgICBncmlkTWF4LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgYnVpbGRGZWFzaWJsZVZlcnRpY2VzLFxuICBjb21wdXRlRmVhc2libGVQb2x5Z29uLFxuICBmaW5kSW50ZWdlclBvaW50c09uQ29uc3RyYWludCxcbiAgZmluZFZpb2xhdGVkQ29uc3RyYWludCxcbiAgZm9ybWF0VGVzdFBvaW50Q2hlY2ssXG4gIGlzT25Cb3VuZGFyeSxcbiAgc2F0aXNmaWVzQ29uc3RyYWludCxcbiAgdmVyaWZ5UGxvdHRlZExpbmUsXG59IGZyb20gJy4vbWF0aCc7XG5pbXBvcnQgeyBCbHVlcHJpbnRSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgQnJlYWNoRngsXG4gIEdhbWVTY3JlZW4sXG4gIExldmVsQ29uZmlnLFxuICBMaW5lU3R5bGUsXG4gIFBsYXlQaGFzZSxcbiAgUGxvdHRlZENvbnN0cmFpbnRTdGF0ZSxcbiAgUG9pbnQsXG4gIFByaXNtV2F2ZUZ4LFxuICBTYXZlRGF0YSxcbiAgU2hhdHRlclNoYXJkLFxuICBUZXN0UG9pbnRGeCxcbiAgVG9vbE1vZGUsXG4gIFZlcnRleEluZm8sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIHVubG9ja2VkTGV2ZWw6IDEsXG4gIHRvdGFsQ3JhdGVzOiAwLFxufTtcblxuY29uc3QgU0ZYX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV90YWN0aWNhbC5tcDMnLFxuICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbmFwLndhdicsXG4gIHZhbGlkOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWxpZF9saW5lLndhdicsXG4gIHNoYXR0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NoYXR0ZXIud2F2JyxcbiAgc2hhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NoYWRlLndhdicsXG4gIHByaXNtOiAnYXNzZXRzL2F1ZGlvL3NmeF9wcmlzbS53YXYnLFxuICB2ZXJ0ZXg6ICdhc3NldHMvYXVkaW8vc2Z4X3ZlcnRleF90ZXN0LndhdicsXG4gIGJyZWFjaDogJ2Fzc2V0cy9hdWRpby9zZnhfYnJlYWNoLndhdicsXG4gIGhlYXR3YXZlOiAnYXNzZXRzL2F1ZGlvL3NmeF9oZWF0d2F2ZS53YXYnLFxuICBjcmF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY3JhdGUud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyxcbn07XG5cbmNsYXNzIEZlYXNpYmxlUmVnaW9uRm9ydHJlc3Mge1xuICBwcml2YXRlIHJlbmRlcmVyOiBCbHVlcHJpbnRSZW5kZXJlcjtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oeyBiZ21Wb2x1bWU6IDAuMzQsIHNmeFZvbHVtZTogMC43MiwgbXV0ZVN0b3JhZ2VLZXk6ICdmcmZfbXV0ZWQnIH0pO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBQbGF5UGhhc2UgPSAncGxvdF9saW5lJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIGNyYXRlcyA9IDA7XG4gIHByaXZhdGUgcmVkcmF3c1RoaXNMZXZlbCA9IDA7XG4gIHByaXZhdGUgYnJlYWNoZXNUaGlzTGV2ZWwgPSAwO1xuXG4gIHByaXZhdGUgY29uc3RyYWludHM6IFBsb3R0ZWRDb25zdHJhaW50U3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUNvbnN0cmFpbnRJbmRleCA9IDA7XG4gIHByaXZhdGUgbGluZVN0eWxlOiBMaW5lU3R5bGUgPSAnc29saWQnO1xuICBwcml2YXRlIHRvb2w6IFRvb2xNb2RlID0gJ3N0cmFpZ2h0ZWRnZSc7XG4gIHByaXZhdGUgZmlyc3RQb2ludDogUG9pbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlckdyaWQ6IFBvaW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJFeGFjdDogUG9pbnQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGZlYXNpYmxlUG9seTogUG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIHZlcnRpY2VzOiBWZXJ0ZXhJbmZvW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFZlcnRleDogUG9pbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwcmlzbVNjYW5uZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoZWF0d2F2ZVRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhlYXR3YXZlRmxhc2ggPSAwO1xuXG4gIHByaXZhdGUgc2hhcmRzOiBTaGF0dGVyU2hhcmRbXSA9IFtdO1xuICBwcml2YXRlIHRlc3RQb2ludEZ4OiBUZXN0UG9pbnRGeFtdID0gW107XG4gIHByaXZhdGUgYnJlYWNoRng6IEJyZWFjaEZ4W10gPSBbXTtcbiAgcHJpdmF0ZSBwcmlzbVdhdmVzOiBQcmlzbVdhdmVGeFtdID0gW107XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgdG9hc3RUZXh0ID0gJyc7XG4gIHByaXZhdGUgdG9hc3RLaW5kOiAnaW5mbycgfCAnb2snIHwgJ3dhcm4nIHwgJ2VycicgPSAnaW5mbyc7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGN1cnNvckdyaWQ6IFBvaW50ID0geyB4OiA0LCB5OiA0IH07XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTW9kYWxUaXRsZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTW9kYWxCb2R5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb2RhbFN0YXRzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb2RhbENyYXRlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb2RhbFByaW1hcnlCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsU2Vjb25kYXJ5QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIZWF0d2F2ZUJhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSGVhdHdhdmVUZXh0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQaGFzZUJhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVG9hc3QhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsSHVkU2VjdG9yITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRTY29yZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkTGl2ZXMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZENyYXRlcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsT2JqRm9ybXVsYSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29uc3RyYWludExpc3QhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFZlcnRleExvZyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuU29saWQhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkRhc2hlZCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuU3RyYWlnaHRlZGdlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5QcmlzbSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuQ2FsaXBlciE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuRGVwbG95ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5NdXRlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5IaW50ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIaW50Qm94ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb250cm9sVGlwITogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IEJsdWVwcmludFJlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5pbml0QXN5bmMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaW5pdEFzeW5jKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBmb250IHJlYWRpbmVzcyBlcnJvcnNcbiAgICB9XG5cbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCdmcmZfc2F2ZV92MScsIERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgIC4uLmxvYWRlZCxcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8uaGlnaFNjb3JlKSA/IE51bWJlcihsb2FkZWQuaGlnaFNjb3JlKSA6IDAsXG4gICAgICB1bmxvY2tlZExldmVsOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy51bmxvY2tlZExldmVsKSA/IE1hdGgubWF4KDEsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIE51bWJlcihsb2FkZWQudW5sb2NrZWRMZXZlbCkpKSA6IDEsXG4gICAgICB0b3RhbENyYXRlczogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8udG90YWxDcmF0ZXMpID8gTnVtYmVyKGxvYWRlZC50b3RhbENyYXRlcykgOiAwLFxuICAgIH07XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgZnJmX3NhdmVfdjE6IHtcbiAgICAgICAgICAuLi50aGlzLnNhdmVEYXRhLFxuICAgICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEwMDAwIH0sXG4gICAgKTtcblxuICAgIGNvbnN0IGJlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJyk7XG4gICAgaWYgKGJlc3RFbCAmJiB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA+IDApIHtcbiAgICAgIGJlc3RFbC50ZXh0Q29udGVudCA9IGBCRVNUIFNDT1JFOiAke3RoaXMuc2F2ZURhdGEuaGlnaFNjb3JlfSAgXHUyMDIyICBDUkFURVM6ICR7dGhpcy5zYXZlRGF0YS50b3RhbENyYXRlc31gO1xuICAgIH1cblxuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHRzKSA9PiB0aGlzLmxvb3AodHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5lbE1vZGFsT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1vdmVybGF5JykhO1xuICAgIHRoaXMuZWxNb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICAgIHRoaXMuZWxNb2RhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpITtcbiAgICB0aGlzLmVsTW9kYWxTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1zdGF0cycpITtcbiAgICB0aGlzLmVsTW9kYWxDcmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jcmF0ZScpITtcbiAgICB0aGlzLmVsTW9kYWxQcmltYXJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXByaW1hcnktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbE1vZGFsU2Vjb25kYXJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXNlY29uZGFyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsSGVhdHdhdmVCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVhdHdhdmUtYmFubmVyJykhO1xuICAgIHRoaXMuZWxIZWF0d2F2ZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVhdHdhdmUtdGV4dCcpITtcbiAgICB0aGlzLmVsUGhhc2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UtYmFubmVyJykhO1xuICAgIHRoaXMuZWxUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG5cbiAgICB0aGlzLmVsSHVkU2VjdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWN0b3InKSE7XG4gICAgdGhpcy5lbEh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmVsSHVkTGl2ZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpdmVzJykhO1xuICAgIHRoaXMuZWxIdWRDcmF0ZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNyYXRlcycpITtcbiAgICB0aGlzLmVsT2JqRm9ybXVsYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYmotZm9ybXVsYScpITtcbiAgICB0aGlzLmVsQ29uc3RyYWludExpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uc3RyYWludC1saXN0JykhO1xuICAgIHRoaXMuZWxWZXJ0ZXhMb2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVydGV4LWxvZycpITtcblxuICAgIHRoaXMuZWxCdG5Tb2xpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc29saWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuRGFzaGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kYXNoZWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuU3RyYWlnaHRlZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLXN0cmFpZ2h0ZWRnZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5QcmlzbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9vbC1wcmlzbScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5DYWxpcGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLWNhbGlwZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuRGVwbG95ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZXBsb3knKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEhpbnRCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1ib3gnKSE7XG4gICAgdGhpcy5lbENvbnRyb2xUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC10aXAnKSE7XG5cbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuZWxDb250cm9sVGlwLnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgPyAnVGFwIGdyaWQgcG9pbnRzIHRvIHNuYXAgbGFzZXIgbGluZXMgJiB0ZXN0IHZlcnRpY2VzLidcbiAgICAgIDogJ0NsaWNrIGdyaWQgcG9pbnRzIHRvIHBsb3QgXHUyMDIyIFtTL0RdIFNvbGlkL0Rhc2hlZCBcdTIwMjIgW1BdIFByaXNtIFx1MjAyMiBbQ10gQ2FsaXBlcic7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXJ0TmV3Q2FtcGFpZ24oKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyB0aXRsZSBiYWNrZHJvcCBvdXRzaWRlIGJ1dHRvbiB0byBzdGFydCBjbGVhbmx5XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgaWYgKGV2LnRhcmdldCA9PT0gdGhpcy5lbFRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld0NhbXBhaWduKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuU29saWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLnNldExpbmVTdHlsZSgnc29saWQnKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsQnRuRGFzaGVkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5zZXRMaW5lU3R5bGUoJ2Rhc2hlZCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blN0cmFpZ2h0ZWRnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuc2V0VG9vbCgnc3RyYWlnaHRlZGdlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5lbEJ0blByaXNtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hY3RpdmF0ZVByaXNtTGVucygpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5DYWxpcGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5zZXRUb29sKHRoaXMudG9vbCA9PT0gJ2NhbGlwZXInID8gJ3N0cmFpZ2h0ZWRnZScgOiAnY2FsaXBlcicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkRlcGxveS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgIHRoaXMuZGVwbG95U2VsZWN0ZWRWZXJ0ZXgoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVsSGludEJveC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTW9kYWxQcmltYXJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnbGV2ZWxfY2xlYXInKSB7XG4gICAgICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2hvd0NhbXBhaWduVmljdG9yeSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld0NhbXBhaWduKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTW9kYWxTZWNvbmRhcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICB0aGlzLmVsTW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGFuZWwnKT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsUGhhc2VCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDYW52YXMgcG9pbnRlciBldmVudHMgKHVuaWZpZWQgbW91c2UgJiB0b3VjaClcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChldikgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3Qgc3ggPSBldi5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgY29uc3Qgc3kgPSBldi5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICB0aGlzLmhvdmVyRXhhY3QgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvR3JpZEV4YWN0KHN4LCBzeSk7XG4gICAgICB0aGlzLmhvdmVyR3JpZCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9HcmlkU25hcHBlZChzeCwgc3kpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlckdyaWQgPSBudWxsO1xuICAgICAgdGhpcy5ob3ZlckV4YWN0ID0gbnVsbDtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBzeCA9IGV2LmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgICBjb25zdCBzeSA9IGV2LmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICAgIHRoaXMuaG92ZXJFeGFjdCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9HcmlkRXhhY3Qoc3gsIHN5KTtcbiAgICAgIGNvbnN0IHNuYXBwZWQgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvR3JpZFNuYXBwZWQoc3gsIHN5KTtcbiAgICAgIHRoaXMuaG92ZXJHcmlkID0gc25hcHBlZDtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHNuYXBwZWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVHcmlkVGFwKHNuYXBwZWQsIHRoaXMuaG92ZXJFeGFjdCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3Q2FtcGFpZ24oKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ29wdGltaXplX3ZlcnRleCcgJiYgdGhpcy5zZWxlY3RlZFZlcnRleCkge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5kZXBsb3lTZWxlY3RlZFZlcnRleCgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGsgPSBldi5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrID09PSAncycpIHRoaXMuc2V0TGluZVN0eWxlKCdzb2xpZCcpO1xuICAgICAgZWxzZSBpZiAoayA9PT0gJ2QnKSB0aGlzLnNldExpbmVTdHlsZSgnZGFzaGVkJyk7XG4gICAgICBlbHNlIGlmIChrID09PSAncCcpIHRoaXMuYWN0aXZhdGVQcmlzbUxlbnMoKTtcbiAgICAgIGVsc2UgaWYgKGsgPT09ICdjJykgdGhpcy5zZXRUb29sKHRoaXMudG9vbCA9PT0gJ2NhbGlwZXInID8gJ3N0cmFpZ2h0ZWRnZScgOiAnY2FsaXBlcicpO1xuICAgICAgZWxzZSBpZiAoayA9PT0gJ2VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5maXJzdFBvaW50ID0gbnVsbDtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKSk7XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0F1ZGlvKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmF1ZGlvTG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ubG9hZChTRlhfVFJBQ0tTKS50aGVuKCgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hdWRpb0xvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5lbEJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdBVURJTzogT0ZGJyA6ICdBVURJTzogT04nO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3Qgd3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtd3JhcCcpO1xuICAgIGlmICghd3JhcCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlY3QgPSB3cmFwLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUocmVjdC53aWR0aCwgcmVjdC5oZWlnaHQsIGx2bC5ncmlkTWF4KTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudExldmVsKCk6IExldmVsQ29uZmlnIHtcbiAgICByZXR1cm4gTEVWRUxTW01hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLmxldmVsSW5kZXgpKV07XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdDYW1wYWlnbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNyYXRlcyA9IDA7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsTW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubG9hZExldmVsKDApO1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBoYXNlID0gJ3Bsb3RfbGluZSc7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5yZWRyYXdzVGhpc0xldmVsID0gMDtcbiAgICB0aGlzLmJyZWFjaGVzVGhpc0xldmVsID0gMDtcbiAgICB0aGlzLmFjdGl2ZUNvbnN0cmFpbnRJbmRleCA9IDA7XG4gICAgdGhpcy5saW5lU3R5bGUgPSAnc29saWQnO1xuICAgIHRoaXMudG9vbCA9ICdzdHJhaWdodGVkZ2UnO1xuICAgIHRoaXMuZmlyc3RQb2ludCA9IG51bGw7XG4gICAgdGhpcy5mZWFzaWJsZVBvbHkgPSBbXTtcbiAgICB0aGlzLnZlcnRpY2VzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFZlcnRleCA9IG51bGw7XG4gICAgdGhpcy5wcmlzbVNjYW5uZWQgPSBmYWxzZTtcbiAgICB0aGlzLmhlYXR3YXZlVHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5oZWF0d2F2ZUZsYXNoID0gMDtcbiAgICB0aGlzLnNoYXJkcyA9IFtdO1xuICAgIHRoaXMudGVzdFBvaW50RnggPSBbXTtcbiAgICB0aGlzLmJyZWFjaEZ4ID0gW107XG4gICAgdGhpcy5wcmlzbVdhdmVzID0gW107XG5cbiAgICB0aGlzLmNvbnN0cmFpbnRzID0gbHZsLmNvbnN0cmFpbnRzLm1hcCgoYykgPT4gKHtcbiAgICAgIGNvbnN0cmFpbnQ6IGMsXG4gICAgICBsaW5lUGxvdHRlZDogZmFsc2UsXG4gICAgICBzaGFkZWQ6IGZhbHNlLFxuICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxNb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbEhlYXR3YXZlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxIaW50Qm94LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBhbmVsJyk/LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxQaGFzZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBTZWN0b3IgJHtsdmwuaWR9OiBQbG90ICR7bHZsLmNvbnN0cmFpbnRzWzBdLmZvcm11bGF9YCwgJ2luZm8nLCAzLjApO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRMaW5lU3R5bGUoc3R5bGU6IExpbmVTdHlsZSk6IHZvaWQge1xuICAgIHRoaXMubGluZVN0eWxlID0gc3R5bGU7XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRUb29sKG1vZGU6IFRvb2xNb2RlKTogdm9pZCB7XG4gICAgdGhpcy50b29sID0gbW9kZTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlUHJpc21MZW5zKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdwcmlzbV9zY2FuJyAmJiB0aGlzLnBoYXNlICE9PSAnb3B0aW1pemVfdmVydGV4Jykge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ0ZpbmlzaCBwbG90dGluZyAmIHNoYWRpbmcgYWxsIGNvbnN0cmFpbnRzIGZpcnN0IScsICd3YXJuJywgMi40KTtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy50b29sID0gJ3ByaXNtJztcbiAgICB0aGlzLnByaXNtU2Nhbm5lZCA9IHRydWU7XG4gICAgdGhpcy5waGFzZSA9ICdvcHRpbWl6ZV92ZXJ0ZXgnO1xuICAgIHRoaXMudGVzdFBvaW50RnggPSBbXTtcbiAgICB0aGlzLnBsYXlTZngoJ3ByaXNtJyk7XG5cbiAgICAvLyBDb21wdXRlIGNlbnRyb2lkIGZvciByYWRpYWwgUHJpc20gTGVucyB3YXZlXG4gICAgbGV0IGN4ID0gNDtcbiAgICBsZXQgY3kgPSA0O1xuICAgIGlmICh0aGlzLmZlYXNpYmxlUG9seS5sZW5ndGggPiAwKSB7XG4gICAgICBjeCA9IHRoaXMuZmVhc2libGVQb2x5LnJlZHVjZSgocywgcCkgPT4gcyArIHAueCwgMCkgLyB0aGlzLmZlYXNpYmxlUG9seS5sZW5ndGg7XG4gICAgICBjeSA9IHRoaXMuZmVhc2libGVQb2x5LnJlZHVjZSgocywgcCkgPT4gcyArIHAueSwgMCkgLyB0aGlzLmZlYXNpYmxlUG9seS5sZW5ndGg7XG4gICAgfVxuICAgIHRoaXMucHJpc21XYXZlcy5wdXNoKHsgY3gsIGN5LCB0aW1lcjogMC45LCBtYXhUaW1lcjogMC45IH0pO1xuICAgIHRoaXMuc2hvd1RvYXN0KCdQcmlzbSBTY2FuIGNvbXBsZXRlISBUYXAgY29ybmVyIHZlcnRpY2VzIHRvIHRlc3QgUmVsaWVmIEltcGFjdC4nLCAnb2snLCAzLjIpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVHcmlkVGFwKGdyaWRQdDogUG9pbnQsIGV4YWN0UHQ6IFBvaW50KTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcblxuICAgIC8vIElmIFRoZXJtYWwgQ2FsaXBlciBpcyBhY3RpdmUgZHVyaW5nIHBsb3R0aW5nLCBsZXQgY2xpY2tzIHN0aWxsIHdvcmsgY2xlYW5seSBvciBzd2l0Y2ggYmFja1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncGxvdF9saW5lJykge1xuICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy5jb25zdHJhaW50c1t0aGlzLmFjdGl2ZUNvbnN0cmFpbnRJbmRleF07XG4gICAgICBpZiAoIWFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgICBpZiAoIXRoaXMuZmlyc3RQb2ludCkge1xuICAgICAgICB0aGlzLmZpcnN0UG9pbnQgPSB7IC4uLmdyaWRQdCB9O1xuICAgICAgICB0aGlzLnBsYXlTZngoJ3NuYXAnKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMCk7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmZpcnN0UG9pbnQueCA9PT0gZ3JpZFB0LnggJiYgdGhpcy5maXJzdFBvaW50LnkgPT09IGdyaWRQdC55KSB7XG4gICAgICAgIHRoaXMuZmlyc3RQb2ludCA9IG51bGw7XG4gICAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgY2hlY2sgPSB2ZXJpZnlQbG90dGVkTGluZShhY3RpdmUuY29uc3RyYWludCwgdGhpcy5maXJzdFBvaW50LCBncmlkUHQsIHRoaXMubGluZVN0eWxlKTtcbiAgICAgIGlmIChjaGVjay5vaykge1xuICAgICAgICBhY3RpdmUubGluZVBsb3R0ZWQgPSB0cnVlO1xuICAgICAgICBhY3RpdmUucDEgPSB7IC4uLnRoaXMuZmlyc3RQb2ludCB9O1xuICAgICAgICBhY3RpdmUucDIgPSB7IC4uLmdyaWRQdCB9O1xuICAgICAgICBhY3RpdmUucHVsc2VUaW1lciA9IDAuODU7XG4gICAgICAgIHRoaXMuZmlyc3RQb2ludCA9IG51bGw7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnc2hhZGVfaGFsZnBsYW5lJztcbiAgICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCd2YWxpZCcpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgICAgYEJvdW5kYXJ5IGxvY2tlZCEgTm93IHRhcCBhIFRFU1QgUE9JTlQgb24gdGhlIHZhbGlkIHNpZGUgb2YgJHthY3RpdmUuY29uc3RyYWludC5mb3JtdWxhfS5gLFxuICAgICAgICAgICdvaycsXG4gICAgICAgICAgMy40LFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU2hhdHRlciB0aGUgYmx1ZXByaW50IGxpbmUhXG4gICAgICAgIHRoaXMuc3Bhd25MaW5lU2hhdHRlcih0aGlzLmZpcnN0UG9pbnQsIGdyaWRQdCk7XG4gICAgICAgIHRoaXMuZmlyc3RQb2ludCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVkcmF3c1RoaXNMZXZlbCsrO1xuICAgICAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjI4O1xuICAgICAgICB0aGlzLnBsYXlTZngoJ3NoYXR0ZXInKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG4gICAgICAgIGlmIChjaGVjay5yZWFzb24gPT09ICd3cm9uZ19zdHlsZScpIHtcbiAgICAgICAgICBjb25zdCBuZWVkZWQgPSBhY3RpdmUuY29uc3RyYWludC5zdHJpY3QgPyAnREFTSEVEICg8IG9yID4pJyA6ICdTT0xJRCAoXHUyMjY0IG9yIFx1MjI2NSknO1xuICAgICAgICAgIHRoaXMuc2hvd1RvYXN0KGBMaW5lIHNoYXR0ZXJlZCEgJHthY3RpdmUuY29uc3RyYWludC5mb3JtdWxhfSBuZWVkcyBhICR7bmVlZGVkfSBsaW5lLmAsICdlcnInLCAzLjYpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICAgICAgYExpbmUgc2hhdHRlcmVkISBSZWNoZWNrIHBvaW50cyBvbiAke2FjdGl2ZS5jb25zdHJhaW50LmZvcm11bGF9LmAsXG4gICAgICAgICAgICAnZXJyJyxcbiAgICAgICAgICAgIDMuNCxcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NoYWRlX2hhbGZwbGFuZScpIHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuY29uc3RyYWludHNbdGhpcy5hY3RpdmVDb25zdHJhaW50SW5kZXhdO1xuICAgICAgaWYgKCFhY3RpdmUpIHJldHVybjtcbiAgICAgIGlmIChpc09uQm91bmRhcnkoYWN0aXZlLmNvbnN0cmFpbnQsIGdyaWRQdC54LCBncmlkUHQueSkpIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1BpY2sgYSB0ZXN0IHBvaW50IE9GRiB0aGUgYm91bmRhcnkgbGluZSEnLCAnd2FybicsIDIuNCk7XG4gICAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByZXMgPSBmb3JtYXRUZXN0UG9pbnRDaGVjayhhY3RpdmUuY29uc3RyYWludCwgZ3JpZFB0LngsIGdyaWRQdC55KTtcbiAgICAgIHRoaXMudGVzdFBvaW50RngucHVzaCh7XG4gICAgICAgIHg6IGdyaWRQdC54LFxuICAgICAgICB5OiBncmlkUHQueSxcbiAgICAgICAgdGV4dDogcmVzLnRleHQsXG4gICAgICAgIHZhbGlkOiByZXMudmFsaWQsXG4gICAgICAgIHRpbWVyOiAyLjIsXG4gICAgICAgIG1heFRpbWVyOiAyLjIsXG4gICAgICB9KTtcblxuICAgICAgaWYgKHJlcy52YWxpZCkge1xuICAgICAgICBhY3RpdmUuc2hhZGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdzaGFkZScpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgICAgICAgdGhpcy5hZHZhbmNlQWZ0ZXJTaGFkZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdicmVhY2gnKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYCR7cmVzLnRleHR9IFx1MjAxNCBUYXAgdGhlIE9USEVSIHNpZGUgdG8gc2hhZGUgdmFsaWQgaGFsZi1wbGFuZSFgLCAnd2FybicsIDMuMCk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3ByaXNtX3NjYW4nKSB7XG4gICAgICB0aGlzLmFjdGl2YXRlUHJpc21MZW5zKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdvcHRpbWl6ZV92ZXJ0ZXgnKSB7XG4gICAgICBjb25zdCBhY3RpdmVDb25zdHJhaW50cyA9IHRoaXMuY29uc3RyYWludHMuZmlsdGVyKChjKSA9PiBjLnNoYWRlZCkubWFwKChjKSA9PiBjLmNvbnN0cmFpbnQpO1xuXG4gICAgICAvLyBDaGVjayBpZiB0YXAgaXMgbmVhciBvbmUgb2YgdGhlIGZlYXNpYmxlIHBvbHlnb24gY29ybmVyIHZlcnRpY2VzXG4gICAgICBsZXQgbmVhcmVzdDogVmVydGV4SW5mbyB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGJlc3REaXN0ID0gMC42NTtcbiAgICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZlcnRpY2VzKSB7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHYueCAtIGV4YWN0UHQueCwgdi55IC0gZXhhY3RQdC55KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBuZWFyZXN0ID0gdjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAobmVhcmVzdCkge1xuICAgICAgICBpZiAobmVhcmVzdC5pc09wZW4pIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJCcmVhY2gobmVhcmVzdC54LCBuZWFyZXN0LnksICdPcGVuIERhc2hlZCBCb3VuZGFyeScpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhbHJlYWR5U2VsZWN0ZWQgPVxuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRWZXJ0ZXggJiZcbiAgICAgICAgICBNYXRoLmh5cG90KHRoaXMuc2VsZWN0ZWRWZXJ0ZXgueCAtIG5lYXJlc3QueCwgdGhpcy5zZWxlY3RlZFZlcnRleC55IC0gbmVhcmVzdC55KSA8IDAuMDU7XG4gICAgICAgIG5lYXJlc3QudGVzdGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFZlcnRleCA9IHsgeDogbmVhcmVzdC54LCB5OiBuZWFyZXN0LnkgfTtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCd2ZXJ0ZXgnKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICAgIGBWZXJ0ZXggKCR7bmVhcmVzdC54fSwgJHtuZWFyZXN0Lnl9KSBcdTIxOTIgSW1wYWN0ID0gJHtsdmwub2JqWH0oJHtuZWFyZXN0Lnh9KSArICR7bHZsLm9iall9KCR7bmVhcmVzdC55fSkgPSAke25lYXJlc3QuaW1wYWN0fWAsXG4gICAgICAgICAgJ2luZm8nLFxuICAgICAgICAgIDMuMCxcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKGFscmVhZHlTZWxlY3RlZCkge1xuICAgICAgICAgIC8vIFNlY29uZCBjbGljayBvbiBzYW1lIHZlcnRleCBkZXBsb3lzIGRpcmVjdGx5IVxuICAgICAgICAgIHRoaXMuZGVwbG95U2VsZWN0ZWRWZXJ0ZXgoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgdGFwcGVkIHBvaW50IGlzIE9VVFNJREUgdGhlIGZlYXNpYmxlIHJlZ2lvbiAtPiBDb25zdHJhaW50IFdhbGwgQnJlYWNoIVxuICAgICAgY29uc3QgdmlvbGF0ZWQgPSBmaW5kVmlvbGF0ZWRDb25zdHJhaW50KGFjdGl2ZUNvbnN0cmFpbnRzLCBleGFjdFB0LngsIGV4YWN0UHQueSk7XG4gICAgICBpZiAodmlvbGF0ZWQpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQnJlYWNoKGdyaWRQdC54LCBncmlkUHQueSwgdmlvbGF0ZWQubGFiZWwpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEluc2lkZSBmZWFzaWJsZSByZWdpb24sIGJ1dCBub3Qgb24gYSBjb3JuZXIgdmVydGV4XG4gICAgICBjb25zdCBpbnRlcmlvckltcGFjdCA9IE1hdGgucm91bmQobHZsLm9ialggKiBncmlkUHQueCArIGx2bC5vYmpZICogZ3JpZFB0LnkpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIGBJbnRlcmlvciBwb2ludCAoJHtncmlkUHQueH0sJHtncmlkUHQueX0pID0gJHtpbnRlcmlvckltcGFjdH0uIE1heGltdW0gYWx3YXlzIGxpZXMgYXQgYSBDT1JORVIgdmVydGV4IWAsXG4gICAgICAgICdpbmZvJyxcbiAgICAgICAgMy4wLFxuICAgICAgKTtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VBZnRlclNoYWRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgY29uc3Qgc2hhZGVkQ29uc3RyYWludHMgPSB0aGlzLmNvbnN0cmFpbnRzLmZpbHRlcigoYykgPT4gYy5zaGFkZWQpLm1hcCgoYykgPT4gYy5jb25zdHJhaW50KTtcbiAgICB0aGlzLmZlYXNpYmxlUG9seSA9IGNvbXB1dGVGZWFzaWJsZVBvbHlnb24oc2hhZGVkQ29uc3RyYWludHMsIGx2bC5ncmlkTWF4KTtcblxuICAgIC8vIE5leHQgdW5wbG90dGVkIGNvbnN0cmFpbnQ/XG4gICAgY29uc3QgbmV4dElkeCA9IHRoaXMuY29uc3RyYWludHMuZmluZEluZGV4KChjKSA9PiAhYy5zaGFkZWQpO1xuICAgIGlmIChuZXh0SWR4ICE9PSAtMSkge1xuICAgICAgdGhpcy5hY3RpdmVDb25zdHJhaW50SW5kZXggPSBuZXh0SWR4O1xuICAgICAgdGhpcy5waGFzZSA9ICdwbG90X2xpbmUnO1xuICAgICAgdGhpcy5lbEhpbnRCb3guY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIGBIYWxmLXBsYW5lIHNoYWRlZCEgTmV4dDogcGxvdCAke3RoaXMuY29uc3RyYWludHNbbmV4dElkeF0uY29uc3RyYWludC5mb3JtdWxhfWAsXG4gICAgICAgICdvaycsXG4gICAgICAgIDIuOCxcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWxsIGN1cnJlbnQgY29uc3RyYWludHMgc2hhZGVkIFx1MjAxNCBjaGVjayBpZiBhIG1pZC1nYW1lIEhlYXR3YXZlIHRyaWdnZXJzIVxuICAgIGlmIChsdmwuaGVhdHdhdmVDb25zdHJhaW50ICYmICF0aGlzLmhlYXR3YXZlVHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLmhlYXR3YXZlVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuaGVhdHdhdmVGbGFzaCA9IDEuMDtcbiAgICAgIHRoaXMucGxheVNmeCgnaGVhdHdhdmUnKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzMwLCA0MCwgMzBdKTtcbiAgICAgIHRoaXMuY29uc3RyYWludHMucHVzaCh7XG4gICAgICAgIGNvbnN0cmFpbnQ6IGx2bC5oZWF0d2F2ZUNvbnN0cmFpbnQsXG4gICAgICAgIGxpbmVQbG90dGVkOiBmYWxzZSxcbiAgICAgICAgc2hhZGVkOiBmYWxzZSxcbiAgICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5hY3RpdmVDb25zdHJhaW50SW5kZXggPSB0aGlzLmNvbnN0cmFpbnRzLmxlbmd0aCAtIDE7XG4gICAgICB0aGlzLnBoYXNlID0gJ3Bsb3RfbGluZSc7XG4gICAgICB0aGlzLmVsSGVhdHdhdmVUZXh0LnRleHRDb250ZW50ID0gbHZsLmhlYXR3YXZlTWVzc2FnZSA/PyAnSEVBVFdBVkUhIE5ldyBjb25zdHJhaW50IGFkZGVkLic7XG4gICAgICB0aGlzLmVsSGVhdHdhdmVCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgSEVBVFdBVkUhIFBsb3QgJHtsdmwuaGVhdHdhdmVDb25zdHJhaW50LmZvcm11bGF9YCwgJ2VycicsIDQuMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVhZHkgZm9yIFByaXNtIExlbnMgc2NhbiAmIHZlcnRleCBvcHRpbWl6YXRpb24hXG4gICAgdGhpcy52ZXJ0aWNlcyA9IGJ1aWxkRmVhc2libGVWZXJ0aWNlcyhcbiAgICAgIHRoaXMuZmVhc2libGVQb2x5LFxuICAgICAgc2hhZGVkQ29uc3RyYWludHMsXG4gICAgICBsdmwub2JqWCxcbiAgICAgIGx2bC5vYmpZLFxuICAgICk7XG4gICAgdGhpcy5waGFzZSA9ICdwcmlzbV9zY2FuJztcbiAgICB0aGlzLnNob3dUb2FzdCgnRmVhc2libGUgUmVnaW9uIGZvcm1lZCEgQWN0aXZhdGUgUFJJU00gTEVOUyB0byBoaWdobGlnaHQgY29ybmVyIHZlcnRpY2VzLicsICdvaycsIDMuNik7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJCcmVhY2goZ3g6IG51bWJlciwgZ3k6IG51bWJlciwgbGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5icmVhY2hlc1RoaXNMZXZlbCsrO1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDAuMzU7XG4gICAgdGhpcy5wbGF5U2Z4KCdicmVhY2gnKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDM1KTtcbiAgICB0aGlzLmJyZWFjaEZ4LnB1c2goeyB4OiBneCwgeTogZ3ksIGxhYmVsLCB0aW1lcjogMS42LCBtYXhUaW1lcjogMS42IH0pO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBDT05TVFJBSU5UIEJSRUFDSCEgVmlvbGF0ZXMgJHtsYWJlbH0uIEludGVncml0eSAtMWAsICdlcnInLCAzLjIpO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zaG93TW9kYWwoXG4gICAgICAgICdGT1JUUkVTUyBCUkVBQ0hFRCcsXG4gICAgICAgICdUb28gbWFueSBjb25zdHJhaW50IHdhbGwgYnJlYWNoZXMgY29tcHJvbWlzZWQgdGhlIHJlbGllZiBwbGFuLiBSZS1ldmFsdWF0ZSB0aGUgZmVhc2libGUgcmVnaW9uIGFuZCB0cnkgYWdhaW4hJyxcbiAgICAgICAgYFNjb3JlOiAke3RoaXMuc2NvcmV9ICBcdTIwMjIgIFNlY3RvcjogJHt0aGlzLmN1cnJlbnRMZXZlbCgpLmNvZGV9YCxcbiAgICAgICAgZmFsc2UsXG4gICAgICAgICdSRVRSWSBTRUNUT1InLFxuICAgICAgICAnTUFJTiBNRU5VJyxcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXBsb3lTZWxlY3RlZFZlcnRleCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnb3B0aW1pemVfdmVydGV4JyB8fCAhdGhpcy5zZWxlY3RlZFZlcnRleCkgcmV0dXJuO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgY29uc3QgY2hvc2VuID0gdGhpcy52ZXJ0aWNlcy5maW5kKFxuICAgICAgKHYpID0+XG4gICAgICAgIE1hdGguaHlwb3Qodi54IC0gdGhpcy5zZWxlY3RlZFZlcnRleCEueCwgdi55IC0gdGhpcy5zZWxlY3RlZFZlcnRleCEueSkgPCAwLjA1LFxuICAgICk7XG4gICAgaWYgKCFjaG9zZW4pIHJldHVybjtcblxuICAgIGlmIChjaG9zZW4uaXNPcHRpbWFsKSB7XG4gICAgICBjb25zdCBiYXNlUHRzID0gMjAwICsgY2hvc2VuLmltcGFjdCAqIDQ7XG4gICAgICBjb25zdCBzdXJwbHVzID0gdGhpcy5icmVhY2hlc1RoaXNMZXZlbCA9PT0gMCAmJiB0aGlzLnJlZHJhd3NUaGlzTGV2ZWwgPD0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gc3VycGx1cyA/IGx2bC5zdXJwbHVzQm9udXMgOiAwO1xuICAgICAgdGhpcy5zY29yZSArPSBiYXNlUHRzICsgYm9udXM7XG4gICAgICBpZiAoc3VycGx1cykge1xuICAgICAgICB0aGlzLmNyYXRlcyArPSAxO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnRvdGFsQ3JhdGVzICs9IDE7XG4gICAgICAgIHRoaXMucGxheVNmeCgnY3JhdGUnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGxheVNmeCgndmljdG9yeScpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KFxuICAgICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwsXG4gICAgICAgIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHRoaXMubGV2ZWxJbmRleCArIDIpLFxuICAgICAgKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdmcmZfc2F2ZV92MScsIHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgICB0aGlzLnNjcmVlbiA9ICdsZXZlbF9jbGVhcic7XG4gICAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmxldmVsSW5kZXggKyAxID49IExFVkVMUy5sZW5ndGg7XG4gICAgICB0aGlzLnNob3dNb2RhbChcbiAgICAgICAgYCR7bHZsLmNvZGV9IE9QVElNSVpFRGAsXG4gICAgICAgIGBPcHRpbWFsIGFsbG9jYXRpb24gbG9ja2VkIGF0ICgke2Nob3Nlbi54fSBXYXRlciwgJHtjaG9zZW4ueX0gU29sYXIpIHdpdGggbWF4aW11bSBSZWxpZWYgSW1wYWN0ID0gJHtjaG9zZW4uaW1wYWN0fSFgLFxuICAgICAgICBgU2VjdG9yIEJvbnVzOiArJHtiYXNlUHRzfSR7c3VycGx1cyA/IGAgIFx1MjAyMiAgU3VycGx1cyBDcmF0ZTogKyR7Ym9udXN9YCA6ICcnfSAgXHUyMDIyICBUb3RhbDogJHt0aGlzLnNjb3JlfWAsXG4gICAgICAgIHN1cnBsdXMsXG4gICAgICAgIGlzTGFzdCA/ICdDT01QTEVURSBDQU1QQUlHTicgOiAnTkVYVCBTRUNUT1InLFxuICAgICAgICAnTUFJTiBNRU5VJyxcbiAgICAgICk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYmVzdCA9IHRoaXMudmVydGljZXMuZmluZCgodikgPT4gdi5pc09wdGltYWwpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdicmVhY2gnKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgTm90IG9wdGltYWwhICgke2Nob3Nlbi54fSwke2Nob3Nlbi55fSkgZ2l2ZXMgSSA9ICR7Y2hvc2VuLmltcGFjdH0uIFRlc3Qgb3RoZXIgY29ybmVyIHZlcnRpY2VzIGZvciBoaWdoZXIgaW1wYWN0IWAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgMy42LFxuICAgICAgKTtcbiAgICAgIHZvaWQgYmVzdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dDYW1wYWlnblZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgdGhpcy5wbGF5U2Z4KCd2aWN0b3J5Jyk7XG4gICAgdGhpcy5zaG93TW9kYWwoXG4gICAgICAnQ0lUWSBSRUxJRUYgU0VDVVJFRCcsXG4gICAgICAnQWxsIDUgdGFjdGljYWwgc2VjdG9ycyBvcHRpbWl6ZWQhIFlvdXIgZmVhc2libGUgcmVnaW9uIGxvZ2lzdGljcyBzYXZlZCB0aGUgY2l0eSBhY3Jvc3MgZXZlcnkgY29uc3RyYWludCBhbmQgaGVhdHdhdmUuJyxcbiAgICAgIGBGaW5hbCBTY29yZTogJHt0aGlzLnNjb3JlfSAgXHUyMDIyICBTdXJwbHVzIENyYXRlcyBVbmxvY2tlZDogJHt0aGlzLmNyYXRlc31gLFxuICAgICAgdGhpcy5jcmF0ZXMgPiAwLFxuICAgICAgJ1BMQVkgQUdBSU4nLFxuICAgICAgJ01BSU4gTUVOVScsXG4gICAgKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd01vZGFsKFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgYm9keTogc3RyaW5nLFxuICAgIHN0YXRzOiBzdHJpbmcsXG4gICAgc2hvd0NyYXRlOiBib29sZWFuLFxuICAgIHByaW1hcnlMYWJlbDogc3RyaW5nLFxuICAgIHNlY29uZGFyeUxhYmVsOiBzdHJpbmcsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuZWxNb2RhbFRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgdGhpcy5lbE1vZGFsQm9keS50ZXh0Q29udGVudCA9IGJvZHk7XG4gICAgdGhpcy5lbE1vZGFsU3RhdHMudGV4dENvbnRlbnQgPSBzdGF0cztcbiAgICB0aGlzLmVsTW9kYWxDcmF0ZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0NyYXRlKTtcbiAgICB0aGlzLmVsTW9kYWxQcmltYXJ5QnRuLnRleHRDb250ZW50ID0gcHJpbWFyeUxhYmVsO1xuICAgIHRoaXMuZWxNb2RhbFNlY29uZGFyeUJ0bi50ZXh0Q29udGVudCA9IHNlY29uZGFyeUxhYmVsO1xuICAgIHRoaXMuZWxNb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTGluZVNoYXR0ZXIocDE6IFBvaW50LCBwMjogUG9pbnQpOiB2b2lkIHtcbiAgICBjb25zdCBzMSA9IHRoaXMucmVuZGVyZXIuZ3JpZFRvU2NyZWVuKHAxLngsIHAxLnkpO1xuICAgIGNvbnN0IHMyID0gdGhpcy5yZW5kZXJlci5ncmlkVG9TY3JlZW4ocDIueCwgcDIueSk7XG4gICAgY29uc3QgYmFzZUFuZ2xlID0gTWF0aC5hdGFuMihzMi5zeSAtIHMxLnN5LCBzMi5zeCAtIHMxLnN4KTtcbiAgICBjb25zdCBjb3VudCA9IDE2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IChpICsgMC41KSAvIGNvdW50O1xuICAgICAgY29uc3QgeCA9IHMxLnN4ICsgKHMyLnN4IC0gczEuc3gpICogdDtcbiAgICAgIGNvbnN0IHkgPSBzMS5zeSArIChzMi5zeSAtIHMxLnN5KSAqIHQ7XG4gICAgICBjb25zdCBzcHJlYWQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMuc2hhcmRzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYmFzZUFuZ2xlICsgTWF0aC5QSSAvIDIgKyBzcHJlYWQpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihiYXNlQW5nbGUgKyBNYXRoLlBJIC8gMiArIHNwcmVhZCkgKiBzcGVlZCxcbiAgICAgICAgbGVuOiAxMCArIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgYW5nbGU6IGJhc2VBbmdsZSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNixcbiAgICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5LFxuICAgICAgICBsaWZlOiAwLjc1LFxuICAgICAgICBtYXhMaWZlOiAwLjc1LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAnI2ZiNzE4NScgOiAnIzM4YmRmOCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdCh0ZXh0OiBzdHJpbmcsIGtpbmQ6ICdpbmZvJyB8ICdvaycgfCAnd2FybicgfCAnZXJyJywgZHVyYXRpb24gPSAyLjgpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0VGV4dCA9IHRleHQ7XG4gICAgdGhpcy50b2FzdEtpbmQgPSBraW5kO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IGR1cmF0aW9uO1xuICAgIHRoaXMuZWxUb2FzdC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5lbFRvYXN0LmNsYXNzTmFtZSA9IGB0b2FzdC1iYW5uZXIgdmlzaWJsZSB0b2FzdC0ke2tpbmR9YDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuZWxIdWRTZWN0b3IudGV4dENvbnRlbnQgPSBgJHtsdmwuY29kZX06ICR7bHZsLm5hbWV9YDtcbiAgICB0aGlzLmVsSHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5lbEh1ZExpdmVzLnRleHRDb250ZW50ID0gJ1x1MjVDNicucmVwZWF0KHRoaXMubGl2ZXMpICsgJ1x1MjVDNycucmVwZWF0KE1hdGgubWF4KDAsIDMgLSB0aGlzLmxpdmVzKSk7XG4gICAgdGhpcy5lbEh1ZENyYXRlcy50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmNyYXRlcyk7XG4gICAgdGhpcy5lbE9iakZvcm11bGEudGV4dENvbnRlbnQgPSBgTUFYSU1JWkUgJHtsdmwub2JqTGFiZWx9YDtcblxuICAgIC8vIFBoYXNlIGJhbm5lclxuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuY29uc3RyYWludHNbdGhpcy5hY3RpdmVDb25zdHJhaW50SW5kZXhdO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmVsUGhhc2VCYW5uZXIudGV4dENvbnRlbnQgPSAnVEFDVElDQUwgQkxVRVBSSU5UIFNUQU5EQlknO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3Bsb3RfbGluZScgJiYgYWN0aXZlKSB7XG4gICAgICBjb25zdCBzdHlsZVdvcmQgPSBhY3RpdmUuY29uc3RyYWludC5zdHJpY3QgPyAnREFTSEVEJyA6ICdTT0xJRCc7XG4gICAgICB0aGlzLmVsUGhhc2VCYW5uZXIudGV4dENvbnRlbnQgPSB0aGlzLmZpcnN0UG9pbnRcbiAgICAgICAgPyBgU1RFUCAxOiBTbmFwIDJuZCBwb2ludCBmb3IgJHthY3RpdmUuY29uc3RyYWludC5mb3JtdWxhfSAoJHtzdHlsZVdvcmR9KWBcbiAgICAgICAgOiBgU1RFUCAxOiBQbG90ICR7YWN0aXZlLmNvbnN0cmFpbnQuZm9ybXVsYX0gXHUyMDE0IFNlbGVjdCAke3N0eWxlV29yZH0gJiBzbmFwIDIgcG9pbnRzYDtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzaGFkZV9oYWxmcGxhbmUnICYmIGFjdGl2ZSkge1xuICAgICAgdGhpcy5lbFBoYXNlQmFubmVyLnRleHRDb250ZW50ID0gYFNURVAgMjogVGFwIGEgVEVTVCBQT0lOVCBvbiB0aGUgdmFsaWQgc2lkZSBvZiAke2FjdGl2ZS5jb25zdHJhaW50LmZvcm11bGF9YDtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwcmlzbV9zY2FuJykge1xuICAgICAgdGhpcy5lbFBoYXNlQmFubmVyLnRleHRDb250ZW50ID0gJ1NURVAgMzogQWN0aXZhdGUgUFJJU00gTEVOUyB0byBzY2FuIGZlYXNpYmxlIGNvcm5lciB2ZXJ0aWNlcyc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnb3B0aW1pemVfdmVydGV4Jykge1xuICAgICAgdGhpcy5lbFBoYXNlQmFubmVyLnRleHRDb250ZW50ID0gYFNURVAgNDogVGVzdCBjb3JuZXIgdmVydGljZXMgaW4gJHtsdmwub2JqTGFiZWx9LCB0aGVuIERFUExPWSBvcHRpbWFsIGNvcm5lcmA7XG4gICAgfVxuXG4gICAgLy8gSGludCBib3ggdGV4dFxuICAgIGlmIChhY3RpdmUgJiYgKHRoaXMucGhhc2UgPT09ICdwbG90X2xpbmUnIHx8IHRoaXMucGhhc2UgPT09ICdzaGFkZV9oYWxmcGxhbmUnKSkge1xuICAgICAgdGhpcy5lbEhpbnRCb3gudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnBoYXNlID09PSAncGxvdF9saW5lJ1xuICAgICAgICAgID8gYEhpbnQ6ICR7YWN0aXZlLmNvbnN0cmFpbnQuaGludH1gXG4gICAgICAgICAgOiBgSGludDogVGVzdCAoMCwwKSBvciBhbm90aGVyIHBvaW50IFx1MjAxNCBpZiB0cnVlLCBzaGFkZSB0aGF0IHNpZGUhYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEhpbnRCb3gudGV4dENvbnRlbnQgPSBgSGludDogRXZhbHVhdGUgJHtsdmwub2JqTGFiZWx9IGF0IGVhY2ggZ2xvd2luZyBzb2xpZCBkaWFtb25kIHZlcnRleC5gO1xuICAgIH1cblxuICAgIC8vIENvbnN0cmFpbnQgbGlzdFxuICAgIHRoaXMuZWxDb25zdHJhaW50TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLmNvbnN0cmFpbnRzLmZvckVhY2goKGl0ZW0sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPVxuICAgICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAgICh0aGlzLnBoYXNlID09PSAncGxvdF9saW5lJyB8fCB0aGlzLnBoYXNlID09PSAnc2hhZGVfaGFsZnBsYW5lJykgJiZcbiAgICAgICAgaWR4ID09PSB0aGlzLmFjdGl2ZUNvbnN0cmFpbnRJbmRleDtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSBgY29uc3RyYWludC1yb3cgJHtpdGVtLnNoYWRlZCA/ICdkb25lJyA6IGlzQ3VycmVudCA/ICdhY3RpdmUnIDogJ3BlbmRpbmcnfSR7aXRlbS5jb25zdHJhaW50LmlzSGVhdHdhdmUgPyAnIGhlYXR3YXZlJyA6ICcnfWA7XG4gICAgICBjb25zdCBzdGF0dXMgPSBpdGVtLnNoYWRlZCA/ICdTSEFERUQgXHUyNzEzJyA6IGl0ZW0ubGluZVBsb3R0ZWQgPyAnU0hBREUgTk9XJyA6IGlzQ3VycmVudCA/ICdQTE9UIExJTkUnIDogJ1FVRVVFRCc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYy1sZWZ0XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjLWRvdCBkb3QtJHtpdGVtLmNvbnN0cmFpbnQuY29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYy1mb3JtdWxhXCI+JHtpdGVtLmNvbnN0cmFpbnQuZm9ybXVsYX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjLWxhYmVsXCI+JHtpdGVtLmNvbnN0cmFpbnQubGFiZWx9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjLXN0YXR1c1wiPiR7c3RhdHVzfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmVsQ29uc3RyYWludExpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9KTtcblxuICAgIC8vIFZlcnRleCBldmFsdWF0aW9uIGxvZ1xuICAgIHRoaXMuZWxWZXJ0ZXhMb2cuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKCF0aGlzLnByaXNtU2Nhbm5lZCkge1xuICAgICAgdGhpcy5lbFZlcnRleExvZy5pbm5lckhUTUwgPSAnPGRpdiBjbGFzcz1cInYtZW1wdHlcIj5TY2FuIGZlYXNpYmxlIHJlZ2lvbiB3aXRoIFByaXNtIExlbnMgdG8gcmV2ZWFsIHZlcnRpY2VzLjwvZGl2Pic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZlcnRpY2VzKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBjb25zdCBpc1NlbCA9XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFZlcnRleCAhPT0gbnVsbCAmJlxuICAgICAgICAgIE1hdGguaHlwb3QodGhpcy5zZWxlY3RlZFZlcnRleC54IC0gdi54LCB0aGlzLnNlbGVjdGVkVmVydGV4LnkgLSB2LnkpIDwgMC4wNTtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGB2LWNoaXAgJHt2LmlzT3BlbiA/ICdvcGVuJyA6IGlzU2VsID8gJ3NlbGVjdGVkJyA6IHYudGVzdGVkID8gJ3Rlc3RlZCcgOiAnJ31gO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSB2LmlzT3BlblxuICAgICAgICAgID8gYCgke3YueH0sJHt2Lnl9KSBPUEVOYFxuICAgICAgICAgIDogdi50ZXN0ZWRcbiAgICAgICAgICAgID8gYCgke3YueH0sJHt2Lnl9KSBcdTIxOTIgJHt2LmltcGFjdH1gXG4gICAgICAgICAgICA6IGAoJHt2Lnh9LCR7di55fSkgP2A7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICAgICAgaWYgKHYuaXNPcGVuKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJCcmVhY2godi54LCB2LnksICdPcGVuIERhc2hlZCBCb3VuZGFyeScpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB2LnRlc3RlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkVmVydGV4ID0geyB4OiB2LngsIHk6IHYueSB9O1xuICAgICAgICAgICAgdGhpcy5wbGF5U2Z4KCd2ZXJ0ZXgnKTtcbiAgICAgICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuZWxWZXJ0ZXhMb2cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUb29sICYgbGluZSBzdHlsZSBhY3RpdmUgc3RhdGVzXG4gICAgdGhpcy5lbEJ0blNvbGlkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMubGluZVN0eWxlID09PSAnc29saWQnKTtcbiAgICB0aGlzLmVsQnRuRGFzaGVkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMubGluZVN0eWxlID09PSAnZGFzaGVkJyk7XG4gICAgdGhpcy5lbEJ0blN0cmFpZ2h0ZWRnZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnRvb2wgPT09ICdzdHJhaWdodGVkZ2UnKTtcbiAgICB0aGlzLmVsQnRuUHJpc20uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy50b29sID09PSAncHJpc20nIHx8IHRoaXMucGhhc2UgPT09ICdwcmlzbV9zY2FuJyk7XG4gICAgdGhpcy5lbEJ0blByaXNtLmNsYXNzTGlzdC50b2dnbGUoJ3B1bHNlLWN0YScsIHRoaXMucGhhc2UgPT09ICdwcmlzbV9zY2FuJyk7XG4gICAgdGhpcy5lbEJ0bkNhbGlwZXIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy50b29sID09PSAnY2FsaXBlcicpO1xuXG4gICAgY29uc3QgY2FuRGVwbG95ID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnb3B0aW1pemVfdmVydGV4JyAmJiB0aGlzLnNlbGVjdGVkVmVydGV4ICE9PSBudWxsO1xuICAgIHRoaXMuZWxCdG5EZXBsb3kuZGlzYWJsZWQgPSAhY2FuRGVwbG95O1xuICAgIHRoaXMuZWxCdG5EZXBsb3kudGV4dENvbnRlbnQgPSB0aGlzLnNlbGVjdGVkVmVydGV4XG4gICAgICA/IGBERVBMT1kgQVQgKCR7dGhpcy5zZWxlY3RlZFZlcnRleC54fSwgJHt0aGlzLnNlbGVjdGVkVmVydGV4Lnl9KWBcbiAgICAgIDogJ1NFTEVDVCBBIFZFUlRFWCc7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biAtPSBkdDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICBjb25zdCBncmlkTWF4ID0gdGhpcy5jdXJyZW50TGV2ZWwoKS5ncmlkTWF4O1xuICAgIGlmIChNYXRoLmFicyhheCkgPiAwLjQ1IHx8IE1hdGguYWJzKGF5KSA+IDAuNDUpIHtcbiAgICAgIHRoaXMuY3Vyc29yR3JpZC54ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oZ3JpZE1heCwgdGhpcy5jdXJzb3JHcmlkLnggKyBNYXRoLnNpZ24oYXgpKSk7XG4gICAgICB0aGlzLmN1cnNvckdyaWQueSA9IE1hdGgubWF4KDAsIE1hdGgubWluKGdyaWRNYXgsIHRoaXMuY3Vyc29yR3JpZC55IC0gTWF0aC5zaWduKGF5KSkpO1xuICAgICAgdGhpcy5ob3ZlckdyaWQgPSB7IC4uLnRoaXMuY3Vyc29yR3JpZCB9O1xuICAgICAgdGhpcy5ob3ZlckV4YWN0ID0geyAuLi50aGlzLmN1cnNvckdyaWQgfTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xNjtcbiAgICB9XG4gICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjg7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnROZXdDYW1wYWlnbigpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5oYW5kbGVHcmlkVGFwKHRoaXMuY3Vyc29yR3JpZCwgdGhpcy5jdXJzb3JHcmlkKTtcbiAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjg7XG4gICAgICB0aGlzLnNldExpbmVTdHlsZSh0aGlzLmxpbmVTdHlsZSA9PT0gJ3NvbGlkJyA/ICdkYXNoZWQnIDogJ3NvbGlkJyk7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI4O1xuICAgICAgdGhpcy5hY3RpdmF0ZVByaXNtTGVucygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKGNsYW1wZWREdCk7XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICBpZiAodGhpcy5oZWF0d2F2ZUZsYXNoID4gMCkgdGhpcy5oZWF0d2F2ZUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5oZWF0d2F2ZUZsYXNoIC0gY2xhbXBlZER0ICogMC45KTtcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbnN0cmFpbnRzKSB7XG4gICAgICBpZiAoYy5wdWxzZVRpbWVyID4gMCkgYy5wdWxzZVRpbWVyID0gTWF0aC5tYXgoMCwgYy5wdWxzZVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zaGFyZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNoYXJkc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogY2xhbXBlZER0O1xuICAgICAgcy55ICs9IHMudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBzLnZ5ICs9IDE5MCAqIGNsYW1wZWREdDtcbiAgICAgIHMuYW5nbGUgKz0gcy52QW5nbGUgKiBjbGFtcGVkRHQ7XG4gICAgICBzLmxpZmUgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB0aGlzLnNoYXJkcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMudGVzdFBvaW50RngubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMudGVzdFBvaW50RnhbaV0udGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMudGVzdFBvaW50RnhbaV0udGltZXIgPD0gMCkgdGhpcy50ZXN0UG9pbnRGeC5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnJlYWNoRngubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYnJlYWNoRnhbaV0udGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMuYnJlYWNoRnhbaV0udGltZXIgPD0gMCkgdGhpcy5icmVhY2hGeC5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHJpc21XYXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5wcmlzbVdhdmVzW2ldLnRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLnByaXNtV2F2ZXNbaV0udGltZXIgPD0gMCkgdGhpcy5wcmlzbVdhdmVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih7XG4gICAgICBpc1RpdGxlOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyxcbiAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgIGdyaWRNYXg6IGx2bC5ncmlkTWF4LFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICB0b29sOiB0aGlzLnRvb2wsXG4gICAgICBsaW5lU3R5bGU6IHRoaXMubGluZVN0eWxlLFxuICAgICAgY29uc3RyYWludHM6IHRoaXMuY29uc3RyYWludHMsXG4gICAgICBhY3RpdmVDb25zdHJhaW50SW5kZXg6IHRoaXMuYWN0aXZlQ29uc3RyYWludEluZGV4LFxuICAgICAgZmlyc3RQb2ludDogdGhpcy5maXJzdFBvaW50LFxuICAgICAgaG92ZXJHcmlkOiB0aGlzLmhvdmVyR3JpZCxcbiAgICAgIGhvdmVyRXhhY3Q6IHRoaXMuaG92ZXJFeGFjdCxcbiAgICAgIGZlYXNpYmxlUG9seTogdGhpcy5mZWFzaWJsZVBvbHksXG4gICAgICB2ZXJ0aWNlczogdGhpcy52ZXJ0aWNlcyxcbiAgICAgIHNlbGVjdGVkVmVydGV4OiB0aGlzLnNlbGVjdGVkVmVydGV4LFxuICAgICAgcHJpc21TY2FubmVkOiB0aGlzLnByaXNtU2Nhbm5lZCxcbiAgICAgIGhlYXR3YXZlQWN0aXZlOiB0aGlzLmhlYXR3YXZlVHJpZ2dlcmVkLFxuICAgICAgaGVhdHdhdmVGbGFzaDogdGhpcy5oZWF0d2F2ZUZsYXNoLFxuICAgICAgc2hhcmRzOiB0aGlzLnNoYXJkcyxcbiAgICAgIHRlc3RQb2ludEZ4OiB0aGlzLnRlc3RQb2ludEZ4LFxuICAgICAgYnJlYWNoRng6IHRoaXMuYnJlYWNoRngsXG4gICAgICBwcmlzbVdhdmVzOiB0aGlzLnByaXNtV2F2ZXMsXG4gICAgICBvYmpYOiBsdmwub2JqWCxcbiAgICAgIG9ialk6IGx2bC5vYmpZLFxuICAgICAgc2hha2VUaW1lcjogdGhpcy5zaGFrZVRpbWVyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9ICh0cyAtIHRoaXMubGFzdFRzKSAvIDEwMDA7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIH1cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0VHMpID0+IHRoaXMubG9vcChuZXh0VHMpKTtcbiAgfVxuXG4gIC8qKiBIZWxwZXIgZm9yIGRldGVybWluaXN0aWMgYXV0b21hdGVkIHZlcmlmaWNhdGlvbiAmIHBsYXl0ZXN0cy4gKi9cbiAgcHVibGljIGF1dG9Tb2x2ZVN0ZXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3Q2FtcGFpZ24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbG90X2xpbmUnKSB7XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmNvbnN0cmFpbnRzW3RoaXMuYWN0aXZlQ29uc3RyYWludEluZGV4XTtcbiAgICAgIGlmICghYWN0aXZlKSByZXR1cm47XG4gICAgICB0aGlzLmxpbmVTdHlsZSA9IGFjdGl2ZS5jb25zdHJhaW50LnN0cmljdCA/ICdkYXNoZWQnIDogJ3NvbGlkJztcbiAgICAgIGNvbnN0IFtwMSwgcDJdID0gZmluZEludGVnZXJQb2ludHNPbkNvbnN0cmFpbnQoYWN0aXZlLmNvbnN0cmFpbnQsIGx2bC5ncmlkTWF4KTtcbiAgICAgIHRoaXMuZmlyc3RQb2ludCA9IG51bGw7XG4gICAgICB0aGlzLmhhbmRsZUdyaWRUYXAocDEsIHAxKTtcbiAgICAgIHRoaXMuaGFuZGxlR3JpZFRhcChwMiwgcDIpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3NoYWRlX2hhbGZwbGFuZScpIHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuY29uc3RyYWludHNbdGhpcy5hY3RpdmVDb25zdHJhaW50SW5kZXhdO1xuICAgICAgaWYgKCFhY3RpdmUpIHJldHVybjtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDw9IGx2bC5ncmlkTWF4OyB4KyspIHtcbiAgICAgICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gbHZsLmdyaWRNYXg7IHkrKykge1xuICAgICAgICAgIGlmICghaXNPbkJvdW5kYXJ5KGFjdGl2ZS5jb25zdHJhaW50LCB4LCB5KSAmJiBzYXRpc2ZpZXNDb25zdHJhaW50KGFjdGl2ZS5jb25zdHJhaW50LCB4LCB5LCBmYWxzZSkpIHtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlR3JpZFRhcCh7IHgsIHkgfSwgeyB4LCB5IH0pO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3ByaXNtX3NjYW4nKSB7XG4gICAgICB0aGlzLmFjdGl2YXRlUHJpc21MZW5zKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnb3B0aW1pemVfdmVydGV4Jykge1xuICAgICAgY29uc3QgYmVzdCA9IHRoaXMudmVydGljZXMuZmluZCgodikgPT4gdi5pc09wdGltYWwpO1xuICAgICAgaWYgKGJlc3QpIHtcbiAgICAgICAgYmVzdC50ZXN0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVmVydGV4ID0geyB4OiBiZXN0LngsIHk6IGJlc3QueSB9O1xuICAgICAgICB0aGlzLmRlcGxveVNlbGVjdGVkVmVydGV4KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgY29uc3QgbWFwcGVkU2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9XG4gICAgICAgICAgc2VsZi5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgICAgID8gJ3RpdGxlJ1xuICAgICAgICAgICAgOiBzZWxmLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJ1xuICAgICAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICAgICAgOiAncGxheWluZyc7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBtYXBwZWRTY3JlZW4sXG4gICAgICAgICAgc3Vic2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBwaGFzZTogc2VsZi5waGFzZSxcbiAgICAgICAgICBsZXZlbDogc2VsZi5sZXZlbEluZGV4ICsgMSxcbiAgICAgICAgICBzY29yZTogc2VsZi5zY29yZSxcbiAgICAgICAgICBsaXZlczogc2VsZi5saXZlcyxcbiAgICAgICAgICBjcmF0ZXM6IHNlbGYuY3JhdGVzLFxuICAgICAgICAgIGFjdGl2ZUNvbnN0cmFpbnRJbmRleDogc2VsZi5hY3RpdmVDb25zdHJhaW50SW5kZXgsXG4gICAgICAgICAgbGluZVN0eWxlOiBzZWxmLmxpbmVTdHlsZSxcbiAgICAgICAgICB0b29sOiBzZWxmLnRvb2wsXG4gICAgICAgICAgcHJpc21TY2FubmVkOiBzZWxmLnByaXNtU2Nhbm5lZCxcbiAgICAgICAgICBoZWF0d2F2ZUFjdGl2ZTogc2VsZi5oZWF0d2F2ZVRyaWdnZXJlZCxcbiAgICAgICAgICBzZWxlY3RlZFZlcnRleDogc2VsZi5zZWxlY3RlZFZlcnRleCxcbiAgICAgICAgICBwbGF5ZXI6IHNlbGYuaG92ZXJHcmlkID8/IHNlbGYuY3Vyc29yR3JpZCxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydExldmVsKGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5sb2FkTGV2ZWwoaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIGF1dG9Tb2x2ZVN0ZXAoKSB7XG4gICAgICAgIHNlbGYuYXV0b1NvbHZlU3RlcCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgRmVhc2libGVSZWdpb25Gb3J0cmVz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
