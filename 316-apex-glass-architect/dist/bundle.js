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
  var TRACKS = {
    bgm: "assets/audio/bgm_architect.mp3",
    tap: "assets/audio/sfx_tap.wav",
    cut: "assets/audio/sfx_cut.wav",
    exact: "assets/audio/sfx_exact.wav",
    drift: "assets/audio/sfx_drift.wav",
    tier: "assets/audio/sfx_tier.wav",
    unlock: "assets/audio/sfx_unlock.wav",
    collapse: "assets/audio/sfx_collapse.wav"
  };
  var AudioController = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "apex_glass_architect_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playTap() {
      this.mgr.playSfx("tap", { volume: 0.45, jitter: 0.04 });
    }
    playCut() {
      this.mgr.playSfx("cut", { volume: 0.65, jitter: 0.03 });
    }
    playExact(streak) {
      const rate = Math.min(1.22, 0.96 + streak * 0.03);
      this.mgr.playSfx("exact", { volume: 0.78, rate });
    }
    playDrift() {
      this.mgr.playSfx("drift", { volume: 0.8 });
    }
    playTier() {
      this.mgr.playSfx("tier", { volume: 0.85 });
    }
    playUnlock() {
      this.mgr.playSfx("unlock", { volume: 0.85 });
    }
    playCollapse() {
      this.mgr.playSfx("collapse", { volume: 0.88 });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/math/triangles.ts
  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }
  function simplifyRadical(expr) {
    const num = Math.max(0, Math.round(expr.num));
    const den = Math.max(1, Math.round(expr.den));
    if (num === 0) {
      return { num: 0, rad: 1, den: 1 };
    }
    const g = gcd(num, den);
    return {
      num: num / g,
      rad: expr.rad,
      den: den / g
    };
  }
  function evalRadical(expr) {
    return expr.num * Math.sqrt(expr.rad) / expr.den;
  }
  function areRadicalsExactEqual(a, b) {
    const sa = simplifyRadical(a);
    const sb = simplifyRadical(b);
    return sa.num === sb.num && sa.rad === sb.rad && sa.den === sb.den;
  }
  function formatRadicalText(expr) {
    const s = simplifyRadical(expr);
    if (s.num === 0) return "0";
    let top = "";
    if (s.rad === 1) {
      top = String(s.num);
    } else {
      top = s.num === 1 ? `\u221A${s.rad}` : `${s.num}\u221A${s.rad}`;
    }
    if (s.den === 1) return top;
    return `${top} / ${s.den}`;
  }
  function formatRawDraftText(numStr, rad, useDen, denStr) {
    const hasNum = numStr.length > 0;
    let top = "";
    if (rad === 1) {
      top = hasNum ? numStr : "";
    } else {
      top = hasNum ? `${numStr}\u221A${rad}` : `\u221A${rad}`;
    }
    if (!top) return "";
    if (!useDen) return top;
    return `${top} / ${denStr || "?"}`;
  }
  function mulSqrt(expr, m) {
    if (expr.rad === m) {
      return simplifyRadical({ num: expr.num * m, rad: 1, den: expr.den });
    }
    if (expr.rad === 1) {
      return simplifyRadical({ num: expr.num, rad: m, den: expr.den });
    }
    return simplifyRadical(expr);
  }
  function divSqrt(expr, m) {
    if (expr.rad === m) {
      return simplifyRadical({ num: expr.num, rad: 1, den: expr.den });
    }
    if (expr.rad === 1) {
      return simplifyRadical({ num: expr.num, rad: m, den: expr.den * m });
    }
    return simplifyRadical(expr);
  }
  function mulInt(expr, k) {
    return simplifyRadical({ num: expr.num * k, rad: expr.rad, den: expr.den });
  }
  function divInt(expr, k) {
    return simplifyRadical({ num: expr.num, rad: expr.rad, den: expr.den * k });
  }
  function solveSpecialRightTriangle(kind, givenSide, targetSide, given) {
    const g = simplifyRadical(given);
    if (givenSide === targetSide) return g;
    if (kind === "45-45-90") {
      if (givenSide !== "hyp" && targetSide !== "hyp") {
        return g;
      }
      if (givenSide !== "hyp" && targetSide === "hyp") {
        return mulSqrt(g, 2);
      }
      return divSqrt(g, 2);
    }
    let shortLeg;
    if (givenSide === "legA") {
      shortLeg = g;
    } else if (givenSide === "hyp") {
      shortLeg = divInt(g, 2);
    } else {
      shortLeg = divSqrt(g, 3);
    }
    if (targetSide === "legA") return shortLeg;
    if (targetSide === "legB") return mulSqrt(shortLeg, 3);
    return mulInt(shortLeg, 2);
  }
  function sideDisplayName(kind, side) {
    if (side === "hyp") return "hypotenuse";
    if (kind === "45-45-90") return "leg";
    return side === "legA" ? "short leg (opp 30\xB0)" : "long leg (opp 60\xB0)";
  }
  var TIER_POOLS = [
    // Tier 0: Base Ring (6 panels) — Integer-to-radical & clean integer ratios
    [
      { kind: "45-45-90", givenSide: "legA", targetSide: "hyp", given: { num: 4, rad: 1, den: 1 } },
      { kind: "30-60-90", givenSide: "legA", targetSide: "hyp", given: { num: 5, rad: 1, den: 1 } },
      { kind: "30-60-90", givenSide: "legA", targetSide: "legB", given: { num: 3, rad: 1, den: 1 } },
      { kind: "45-45-90", givenSide: "legB", targetSide: "hyp", given: { num: 7, rad: 1, den: 1 } },
      { kind: "30-60-90", givenSide: "hyp", targetSide: "legA", given: { num: 12, rad: 1, den: 1 } },
      { kind: "30-60-90", givenSide: "hyp", targetSide: "legB", given: { num: 10, rad: 1, den: 1 } },
      { kind: "45-45-90", givenSide: "legA", targetSide: "hyp", given: { num: 6, rad: 1, den: 1 } },
      { kind: "30-60-90", givenSide: "legA", targetSide: "legB", given: { num: 8, rad: 1, den: 1 } }
    ],
    // Tier 1: Mid Truss (6 panels) — Radical-to-integer & scaled radical legs
    [
      { kind: "45-45-90", givenSide: "hyp", targetSide: "legA", given: { num: 6, rad: 2, den: 1 } },
      { kind: "30-60-90", givenSide: "legB", targetSide: "legA", given: { num: 5, rad: 3, den: 1 } },
      { kind: "30-60-90", givenSide: "legB", targetSide: "hyp", given: { num: 4, rad: 3, den: 1 } },
      { kind: "45-45-90", givenSide: "legA", targetSide: "hyp", given: { num: 3, rad: 2, den: 1 } },
      { kind: "30-60-90", givenSide: "legA", targetSide: "legB", given: { num: 2, rad: 3, den: 1 } },
      { kind: "45-45-90", givenSide: "hyp", targetSide: "legB", given: { num: 9, rad: 2, den: 1 } },
      { kind: "30-60-90", givenSide: "legB", targetSide: "hyp", given: { num: 7, rad: 3, den: 1 } },
      { kind: "45-45-90", givenSide: "legB", targetSide: "hyp", given: { num: 5, rad: 2, den: 1 } }
    ],
    // Tier 2: Upper Crown (5 panels) — Rationalizing denominators (clean integer results with radicals)
    [
      { kind: "45-45-90", givenSide: "hyp", targetSide: "legA", given: { num: 6, rad: 1, den: 1 } },
      // 3√2
      { kind: "30-60-90", givenSide: "legB", targetSide: "legA", given: { num: 6, rad: 1, den: 1 } },
      // 2√3
      { kind: "45-45-90", givenSide: "hyp", targetSide: "legB", given: { num: 10, rad: 1, den: 1 } },
      // 5√2
      { kind: "30-60-90", givenSide: "legB", targetSide: "hyp", given: { num: 9, rad: 1, den: 1 } },
      // 6√3
      { kind: "45-45-90", givenSide: "hyp", targetSide: "legA", given: { num: 8, rad: 1, den: 1 } },
      // 4√2
      { kind: "30-60-90", givenSide: "legB", targetSide: "legA", given: { num: 12, rad: 1, den: 1 } },
      // 4√3
      { kind: "30-60-90", givenSide: "legB", targetSide: "hyp", given: { num: 6, rad: 1, den: 1 } }
      // 4√3
    ],
    // Tier 3: Apex Lantern (3 panels) — Master rationalizing with exact fractions
    [
      { kind: "45-45-90", givenSide: "hyp", targetSide: "legA", given: { num: 5, rad: 1, den: 1 } },
      // 5√2 / 2
      { kind: "30-60-90", givenSide: "legB", targetSide: "legA", given: { num: 4, rad: 1, den: 1 } },
      // 4√3 / 3
      { kind: "30-60-90", givenSide: "hyp", targetSide: "legB", given: { num: 7, rad: 1, den: 1 } },
      // 7√3 / 2
      { kind: "45-45-90", givenSide: "hyp", targetSide: "legB", given: { num: 7, rad: 1, den: 1 } },
      // 7√2 / 2
      { kind: "30-60-90", givenSide: "legB", targetSide: "hyp", given: { num: 5, rad: 1, den: 1 } },
      // 10√3 / 3
      { kind: "30-60-90", givenSide: "legB", targetSide: "legA", given: { num: 8, rad: 1, den: 1 } }
      // 8√3 / 3
    ]
  ];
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
  function generateProblemsForTier(tierIndex, count, seed) {
    const pool = [...TIER_POOLS[Math.min(tierIndex, TIER_POOLS.length - 1)]];
    const rand = mulberry32(seed + tierIndex * 997);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const results = [];
    for (let i = 0; i < count; i++) {
      const tpl = pool[i % pool.length];
      const answerExpr = solveSpecialRightTriangle(
        tpl.kind,
        tpl.givenSide,
        tpl.targetSide,
        tpl.given
      );
      const targetName = sideDisplayName(tpl.kind, tpl.targetSide);
      results.push({
        id: `t${tierIndex}_p${i}_${seed}`,
        tierIndex,
        kind: tpl.kind,
        givenSide: tpl.givenSide,
        targetSide: tpl.targetSide,
        givenExpr: simplifyRadical(tpl.given),
        answerExpr,
        promptText: `Find exact ${targetName} (?)`,
        flipX: i % 2 === 1
      });
    }
    return results;
  }

  // src/config.ts
  var TIERS = [
    {
      index: 0,
      name: "1 \u2022 BASE RING",
      shortName: "Base Ring",
      panelCount: 6,
      subtitle: "Integer-to-Radical Foundations"
    },
    {
      index: 1,
      name: "2 \u2022 MID TRUSS",
      shortName: "Mid Truss",
      panelCount: 6,
      subtitle: "Radical-to-Integer Scaling"
    },
    {
      index: 2,
      name: "3 \u2022 UPPER CROWN",
      shortName: "Upper Crown",
      panelCount: 6,
      subtitle: "Rationalizing Denominators"
    },
    {
      index: 3,
      name: "4 \u2022 APEX LANTERN",
      shortName: "Apex Lantern",
      panelCount: 3,
      subtitle: "Master Exact Fractions"
    }
  ];
  var GLASS_SKINS = {
    cyan: {
      id: "cyan",
      name: "Blueprint Cyan",
      shortName: "Cyan",
      unlockRequirement: "Default Architectural Glass",
      requiredPristineTiers: 0,
      fillTop: "rgba(56, 189, 248, 0.44)",
      fillBottom: "rgba(14, 116, 144, 0.24)",
      stroke: "#7dd3fc",
      glow: "rgba(56, 189, 248, 0.65)",
      accent: "#fbbf24",
      dotColor: "#38bdf8"
    },
    sapphire: {
      id: "sapphire",
      name: "Sapphire Prism",
      shortName: "Sapphire",
      unlockRequirement: "Complete 1 Pristine Tier",
      requiredPristineTiers: 1,
      fillTop: "rgba(99, 102, 241, 0.50)",
      fillBottom: "rgba(30, 64, 175, 0.28)",
      stroke: "#a5b4fc",
      glow: "rgba(129, 140, 248, 0.72)",
      accent: "#38bdf8",
      dotColor: "#818cf8"
    },
    solar: {
      id: "solar",
      name: "Solar Gold",
      shortName: "Solar",
      unlockRequirement: "Complete 2 Pristine Tiers",
      requiredPristineTiers: 2,
      fillTop: "rgba(251, 191, 36, 0.48)",
      fillBottom: "rgba(180, 83, 9, 0.25)",
      stroke: "#fde68a",
      glow: "rgba(251, 191, 36, 0.72)",
      accent: "#fef08a",
      dotColor: "#fbbf24"
    },
    aurora: {
      id: "aurora",
      name: "Aurora Quartz",
      shortName: "Aurora",
      unlockRequirement: "Complete 3 Pristine Tiers",
      requiredPristineTiers: 3,
      fillTop: "rgba(45, 212, 191, 0.48)",
      fillBottom: "rgba(168, 85, 247, 0.28)",
      stroke: "#99f6e4",
      glow: "rgba(45, 212, 191, 0.75)",
      accent: "#e879f9",
      dotColor: "#2dd4bf"
    }
  };
  var GLASS_SKIN_ORDER = ["cyan", "sapphire", "solar", "aurora"];
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    pristineTiersTotal: 0,
    unlockedSkins: ["cyan"],
    selectedSkin: "cyan",
    domesCompleted: 0
  };
  function buildDomeSlots(seed, activeSkin) {
    const rows = [
      // Row 0: Base ring (y = 0)
      [
        { x: -1, y: 0 },
        { x: -0.34, y: 0 },
        { x: 0.34, y: 0 },
        { x: 1, y: 0 }
      ],
      // Row 1: Lower-mid arc
      [
        { x: -0.93, y: 0.31 },
        { x: -0.31, y: 0.34 },
        { x: 0.31, y: 0.34 },
        { x: 0.93, y: 0.31 }
      ],
      // Row 2: Upper-mid arc
      [
        { x: -0.76, y: 0.6 },
        { x: -0.25, y: 0.64 },
        { x: 0.25, y: 0.64 },
        { x: 0.76, y: 0.6 }
      ],
      // Row 3: Crown ring
      [
        { x: -0.47, y: 0.83 },
        { x: -0.15, y: 0.86 },
        { x: 0.15, y: 0.86 },
        { x: 0.47, y: 0.83 }
      ]
    ];
    const apex = { x: 0, y: 1 };
    const tierTriangles = [];
    for (let t = 0; t < 3; t++) {
      const bot = rows[t];
      const top = rows[t + 1];
      tierTriangles.push({ tierIndex: t, v0: bot[0], v1: bot[1], v2: top[1] });
      tierTriangles.push({ tierIndex: t, v0: bot[0], v1: top[1], v2: top[0] });
      if (t % 2 === 0) {
        tierTriangles.push({ tierIndex: t, v0: bot[1], v1: bot[2], v2: top[2] });
        tierTriangles.push({ tierIndex: t, v0: bot[1], v1: top[2], v2: top[1] });
      } else {
        tierTriangles.push({ tierIndex: t, v0: bot[1], v1: bot[2], v2: top[1] });
        tierTriangles.push({ tierIndex: t, v0: bot[2], v1: top[2], v2: top[1] });
      }
      tierTriangles.push({ tierIndex: t, v0: bot[2], v1: bot[3], v2: top[2] });
      tierTriangles.push({ tierIndex: t, v0: bot[3], v1: top[3], v2: top[2] });
    }
    const crown = rows[3];
    tierTriangles.push({ tierIndex: 3, v0: crown[0], v1: crown[1], v2: apex });
    tierTriangles.push({ tierIndex: 3, v0: crown[2], v1: crown[3], v2: apex });
    tierTriangles.push({ tierIndex: 3, v0: crown[1], v1: crown[2], v2: apex });
    const tierProblems = TIERS.map(
      (tier) => generateProblemsForTier(tier.index, tier.panelCount, seed)
    );
    const tierCursor = [0, 0, 0, 0];
    return tierTriangles.map((tri, idx) => {
      const pIdx = tierCursor[tri.tierIndex]++;
      const problem = tierProblems[tri.tierIndex][pIdx];
      return {
        index: idx,
        tierIndex: tri.tierIndex,
        v0: tri.v0,
        v1: tri.v1,
        v2: tri.v2,
        status: idx === 0 ? "active" : "locked",
        problem,
        skinId: activeSkin,
        installAnim: 0,
        shimmerPhase: idx * 0.45,
        driftAmount: 0,
        wobbleAmp: 0,
        wobblePhase: idx * 1.17,
        crackSeed: (idx + 1) * 37,
        submittedLabel: "",
        exactLabel: formatRadicalText(problem.answerExpr)
      };
    });
  }

  // src/render/domeRenderer.ts
  var DomeRenderer = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    particles = [];
    motes = [];
    // Cached dome viewport transform for particle bursts
    domeOriginX = 420;
    domeOriginY = 560;
    domeRadiusX = 280;
    domeRadiusY = 340;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/backgrounds/blueprint_dome_bg.png";
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          speed: 8e-3 + Math.random() * 0.015,
          size: 1.2 + Math.random() * 2.2,
          alpha: 0.12 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    domeToScreen(nx, ny) {
      return {
        x: this.domeOriginX + nx * this.domeRadiusX,
        y: this.domeOriginY - ny * this.domeRadiusY
      };
    }
    getActivePanelScreenPos(slot) {
      if (!slot) return { x: this.domeOriginX, y: this.domeOriginY - this.domeRadiusY * 0.5 };
      const cx = (slot.v0.x + slot.v1.x + slot.v2.x) / 3;
      const cy = (slot.v0.y + slot.v1.y + slot.v2.y) / 3;
      return this.domeToScreen(cx, cy);
    }
    spawnExactBurst(slot) {
      const pos = this.getActivePanelScreenPos(slot);
      const skin = GLASS_SKINS[slot.skinId];
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        size: 16,
        alpha: 0.95,
        life: 0,
        maxLife: 0.58,
        color: skin.accent,
        shape: "ring",
        rot: 0,
        vrot: 0
      });
      for (let i = 0; i < 24; i++) {
        const ang = Math.PI * 2 * i / 24 + (Math.random() - 0.5) * 0.25;
        const spd = 55 + Math.random() * 145;
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          size: 3 + Math.random() * 5,
          alpha: 1,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color: i % 3 === 0 ? skin.accent : skin.stroke,
          shape: "diamond",
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 5
        });
      }
    }
    spawnDriftBurst(slot) {
      const pos = this.getActivePanelScreenPos(slot);
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 120;
        this.particles.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 35,
          size: 4 + Math.random() * 6,
          alpha: 0.95,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.4,
          color: i % 2 === 0 ? "#f87171" : "#fb923c",
          shape: "shard",
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 8
        });
      }
    }
    spawnApexCelebration(skinId) {
      const top = this.domeToScreen(0, 1);
      const skin = GLASS_SKINS[skinId];
      for (let i = 0; i < 55; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 230;
        this.particles.push({
          x: top.x,
          y: top.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          size: 4 + Math.random() * 7,
          alpha: 1,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.9,
          color: i % 2 === 0 ? skin.accent : skin.stroke,
          shape: "diamond",
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 6
        });
      }
    }
    updateEffects(dt) {
      for (const m of this.motes) {
        m.y -= m.speed * dt;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        if (p.shape === "ring") {
          p.size += 180 * dt;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += (p.shape === "shard" ? 240 : 45) * dt;
          p.vx *= 0.985;
          p.rot += p.vrot * dt;
        }
        p.alpha = 1 - p.life / p.maxLife;
      }
    }
    computeLayout(screen) {
      const w = this.width;
      const h = this.height;
      const isPortrait = h > w * 1.05;
      if (screen === "title") {
        const rx2 = Math.min(w * 0.38, h * 0.55, 360);
        this.domeRadiusX = rx2;
        this.domeRadiusY = rx2 * 1.06;
        this.domeOriginX = w * 0.5;
        this.domeOriginY = Math.min(h * 0.88, h * 0.5 + this.domeRadiusY * 0.52);
        return { loupeBox: null };
      }
      if (isPortrait) {
        const topSafe2 = 82;
        const availH = Math.max(200, h * 0.48 - topSafe2);
        const loupeW2 = Math.min(w * 0.42, 185);
        const loupeH2 = Math.min(availH * 0.88, 170);
        const domeW = w - loupeW2 - 32;
        const rx2 = Math.min(domeW * 0.48, availH * 0.72, 165);
        this.domeRadiusX = Math.max(85, rx2);
        this.domeRadiusY = this.domeRadiusX * 1.02;
        this.domeOriginX = 16 + domeW * 0.5;
        this.domeOriginY = topSafe2 + availH * 0.94;
        return {
          loupeBox: {
            x: w - loupeW2 - 14,
            y: topSafe2 + Math.max(6, (availH - loupeH2) * 0.45),
            w: loupeW2,
            h: loupeH2
          }
        };
      }
      const isCompactLandscape = h < 480 || w < 900;
      const dockW = isCompactLandscape ? Math.min(270, w * 0.34) : Math.min(328, w * 0.28);
      const topSafe = isCompactLandscape ? 58 : 74;
      const stageW = Math.max(300, w - dockW - 24);
      const stageH = Math.max(220, h - topSafe - 18);
      const loupeW = isCompactLandscape ? Math.min(stageW * 0.4, 210) : Math.min(stageW * 0.36, 290);
      const loupeH = isCompactLandscape ? Math.min(stageH * 0.82, 220) : Math.min(stageH * 0.66, 320);
      const domeAreaX = loupeW + 28;
      const domeAreaW = Math.max(200, stageW - domeAreaX);
      const rx = Math.min(domeAreaW * 0.46, stageH * 0.62, 310);
      this.domeRadiusX = Math.max(105, rx);
      this.domeRadiusY = Math.min(stageH * 0.84, this.domeRadiusX * 1.08);
      this.domeOriginX = domeAreaX + domeAreaW * 0.5;
      this.domeOriginY = topSafe + stageH * 0.92;
      return {
        loupeBox: {
          x: 18,
          y: topSafe + Math.max(8, (stageH - loupeH) * 0.48),
          w: loupeW,
          h: loupeH
        }
      };
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (state.shakeTime > 0) {
        const sx = (Math.random() - 0.5) * state.shakeMag;
        const sy = (Math.random() - 0.5) * state.shakeMag;
        ctx.translate(sx, sy);
      }
      this.drawBackground(ctx, state.time);
      const { loupeBox } = this.computeLayout(state.screen);
      this.drawDomeBackdropGuides(ctx, state);
      this.drawDomePanels(ctx, state);
      this.drawApexBeacon(ctx, state);
      if (loupeBox && state.screen !== "title") {
        const activeSlot = state.slots[state.activeIndex];
        if (activeSlot) {
          this.drawBlueprintLoupe(ctx, loupeBox, activeSlot.problem, state.time, state.selectedSkin);
        }
      }
      this.drawParticles(ctx);
      ctx.restore();
    }
    drawBackground(ctx, time) {
      const w = this.width;
      const h = this.height;
      if (this.bgReady && this.bgImage.naturalWidth > 0) {
        const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewAspect = w / h;
        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;
        if (viewAspect > imgAspect) {
          dh = w / imgAspect;
          dy = (h - dh) * 0.5;
        } else {
          dw = h * imgAspect;
          dx = (w - dw) * 0.5;
        }
        ctx.drawImage(this.bgImage, dx, dy, dw, dh);
        ctx.fillStyle = "rgba(6, 14, 28, 0.36)";
        ctx.fillRect(0, 0, w, h);
      } else {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.85, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
        grad.addColorStop(0, "#0f294a");
        grad.addColorStop(0.55, "#09172c");
        grad.addColorStop(1, "#040b16");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      for (const m of this.motes) {
        const mx = m.x * w + Math.sin(time * 0.7 + m.phase) * 10;
        const my = m.y * h;
        ctx.fillStyle = `rgba(125, 211, 252, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawDomeBackdropGuides(ctx, state) {
      const ox = this.domeOriginX;
      const oy = this.domeOriginY;
      const rx = this.domeRadiusX;
      const ry = this.domeRadiusY;
      ctx.save();
      const plinthGrad = ctx.createLinearGradient(ox - rx * 1.12, oy, ox + rx * 1.12, oy);
      plinthGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      plinthGrad.addColorStop(0.2, "rgba(56, 189, 248, 0.45)");
      plinthGrad.addColorStop(0.5, "rgba(251, 191, 36, 0.7)");
      plinthGrad.addColorStop(0.8, "rgba(56, 189, 248, 0.45)");
      plinthGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.strokeStyle = plinthGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox - rx * 1.12, oy + 2);
      ctx.lineTo(ox + rx * 1.12, oy + 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(251, 191, 36, 0.16)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.ellipse(ox, oy, rx * 1.07, ry * 1.05, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.14)";
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox, oy - ry * 1.1);
      ctx.stroke();
      if (state.stress > 25) {
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
        const alpha = (state.stress - 25) / 75 * 0.22 * (0.65 + 0.35 * pulse);
        const glow = ctx.createRadialGradient(ox, oy - ry * 0.45, 20, ox, oy - ry * 0.45, rx * 1.1);
        glow.addColorStop(0, `rgba(248, 113, 113, ${alpha})`);
        glow.addColorStop(1, "rgba(248, 113, 113, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(ox, oy - ry * 0.45, rx * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawDomePanels(ctx, state) {
      const stressFactor = state.stress / 100;
      const ordered = [...state.slots].sort((a, b) => {
        const rank = (s) => s.status === "locked" ? 0 : s.status === "active" ? 2 : 1;
        return rank(a) - rank(b);
      });
      for (const slot of ordered) {
        const p0 = this.domeToScreen(slot.v0.x, slot.v0.y);
        const p1 = this.domeToScreen(slot.v1.x, slot.v1.y);
        const p2 = this.domeToScreen(slot.v2.x, slot.v2.y);
        const cx = (p0.x + p1.x + p2.x) / 3;
        const cy = (p0.y + p1.y + p2.y) / 3;
        const totalWobble = slot.status === "drifted" ? slot.wobbleAmp + stressFactor * 4.5 : slot.status === "exact" ? slot.wobbleAmp * 0.5 + stressFactor * 1.3 : 0;
        const wx = totalWobble > 0.05 ? Math.sin(state.time * 6.5 + slot.wobblePhase) * totalWobble : 0;
        const wy = totalWobble > 0.05 ? Math.cos(state.time * 5.2 + slot.wobblePhase) * totalWobble * 0.7 : 0;
        const shrink = slot.status === "drifted" ? Math.max(0.84, 0.94 - slot.driftAmount * 0.14) : slot.status === "exact" ? 0.985 : 0.98;
        const scaleAnim = slot.status === "exact" || slot.status === "drifted" ? 0.85 + 0.15 * Math.min(1, slot.installAnim) : 1;
        const s = shrink * scaleAnim;
        const v0 = { x: cx + (p0.x - cx) * s + wx, y: cy + (p0.y - cy) * s + wy };
        const v1 = { x: cx + (p1.x - cx) * s + wx, y: cy + (p1.y - cy) * s + wy };
        const v2 = { x: cx + (p2.x - cx) * s + wx, y: cy + (p2.y - cy) * s + wy };
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(v0.x, v0.y);
        ctx.lineTo(v1.x, v1.y);
        ctx.lineTo(v2.x, v2.y);
        ctx.closePath();
        if (slot.status === "locked") {
          ctx.fillStyle = "rgba(12, 28, 52, 0.34)";
          ctx.fill();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (slot.status === "active") {
          const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.2);
          ctx.fillStyle = `rgba(251, 191, 36, ${0.12 + pulse * 0.14})`;
          ctx.fill();
          ctx.shadowColor = "rgba(251, 191, 36, 0.75)";
          ctx.shadowBlur = 14 + pulse * 8;
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#fde68a";
          ctx.font = '700 15px "Space Mono", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("?", cx, cy + 1);
        } else if (slot.status === "exact") {
          const skin = GLASS_SKINS[slot.skinId];
          const minY = Math.min(v0.y, v1.y, v2.y);
          const maxY = Math.max(v0.y, v1.y, v2.y);
          const grad = ctx.createLinearGradient(cx, minY, cx, maxY);
          grad.addColorStop(0, skin.fillTop);
          grad.addColorStop(1, skin.fillBottom);
          ctx.fillStyle = grad;
          ctx.fill();
          const sheen = 0.5 + 0.5 * Math.sin(state.time * 1.4 + slot.shimmerPhase);
          ctx.save();
          ctx.clip();
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.12 + sheen * 0.14})`;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(cx - 45 + sheen * 30, minY - 10);
          ctx.lineTo(cx + 15 + sheen * 30, maxY + 10);
          ctx.stroke();
          ctx.restore();
          ctx.beginPath();
          ctx.moveTo(v0.x, v0.y);
          ctx.lineTo(v1.x, v1.y);
          ctx.lineTo(v2.x, v2.y);
          ctx.closePath();
          ctx.shadowColor = skin.glow;
          ctx.shadowBlur = 8;
          ctx.strokeStyle = skin.stroke;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.shadowBlur = 0;
          if (this.domeRadiusX > 140) {
            ctx.fillStyle = "rgba(240, 249, 255, 0.78)";
            ctx.font = '700 11px "Space Mono", monospace';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(slot.exactLabel, cx, cy + 1);
          }
        } else if (slot.status === "drifted") {
          const grad = ctx.createLinearGradient(v0.x, v0.y, v2.x, v2.y);
          grad.addColorStop(0, "rgba(248, 113, 113, 0.34)");
          grad.addColorStop(1, "rgba(180, 83, 9, 0.28)");
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = "#fb923c";
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.save();
          ctx.clip();
          ctx.strokeStyle = "rgba(254, 202, 202, 0.85)";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + (v0.x - cx) * 0.72, cy + (v0.y - cy) * 0.55);
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + (v1.x - cx) * 0.68, cy + (v1.y - cy) * 0.74);
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + (v2.x - cx) * 0.8, cy + (v2.y - cy) * 0.62);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = slot.status === "active" ? "#fbbf24" : slot.status === "exact" ? "#e0f2fe" : "rgba(125, 211, 252, 0.35)";
        for (const pt of [p0, p1, p2]) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, slot.status === "active" ? 3 : 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawApexBeacon(ctx, state) {
      const apex = this.domeToScreen(0, 1);
      const completedRatio = state.slots.filter((s) => s.status === "exact" || s.status === "drifted").length / Math.max(1, state.slots.length);
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 3);
      const skin = GLASS_SKINS[state.selectedSkin];
      ctx.save();
      const r = 14 + completedRatio * 24 + pulse * 6;
      const glow = ctx.createRadialGradient(apex.x, apex.y, 2, apex.x, apex.y, r);
      glow.addColorStop(0, "#ffffff");
      glow.addColorStop(0.35, skin.accent);
      glow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(apex.x, apex.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.moveTo(apex.x, apex.y - 6);
      ctx.lineTo(apex.x + 5, apex.y);
      ctx.lineTo(apex.x, apex.y + 6);
      ctx.lineTo(apex.x - 5, apex.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    /**
     * Draws an ultra-crisp, enlarged architectural schematic of the active right triangle
     * showing its exact angles, right-angle square, given side length, and target "?" side.
     */
    drawBlueprintLoupe(ctx, box, problem, time, skinId) {
      const skin = GLASS_SKINS[skinId];
      ctx.save();
      ctx.fillStyle = "rgba(7, 17, 34, 0.84)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.42)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, box.x, box.y, box.w, box.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      this.roundRect(ctx, box.x, box.y, box.w, box.h, 12);
      ctx.clip();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      const step = 18;
      for (let gx = box.x + step; gx < box.x + box.w; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, box.y);
        ctx.lineTo(gx, box.y + box.h);
        ctx.stroke();
      }
      for (let gy = box.y + step; gy < box.y + box.h; gy += step) {
        ctx.beginPath();
        ctx.moveTo(box.x, gy);
        ctx.lineTo(box.x + box.w, gy);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#fbbf24";
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`SCHEMATIC \u2022 ${problem.kind}`, box.x + 12, box.y + 10);
      const padX = Math.max(36, box.w * 0.19);
      const padTop = 44;
      const padBot = 36;
      const availW = Math.max(60, box.w - padX * 2);
      const availH = Math.max(60, box.h - padTop - padBot);
      let triW;
      let triH;
      if (problem.kind === "45-45-90") {
        const side = Math.min(availW, availH);
        triW = side;
        triH = side;
      } else {
        const scale = Math.min(availW / 1.732, availH / 1);
        triW = scale * 1.732;
        triH = scale * 1;
      }
      const leftX = box.x + (box.w - triW) * 0.5;
      const rightX = leftX + triW;
      const botY = box.y + padTop + (availH + triH) * 0.5;
      const topY = botY - triH;
      const pRight = problem.flipX ? { x: rightX, y: botY } : { x: leftX, y: botY };
      const pTop = problem.flipX ? { x: rightX, y: topY } : { x: leftX, y: topY };
      const pOuter = problem.flipX ? { x: leftX, y: botY } : { x: rightX, y: botY };
      const grad = ctx.createLinearGradient(pTop.x, pTop.y, pOuter.x, pOuter.y);
      grad.addColorStop(0, skin.fillTop);
      grad.addColorStop(1, skin.fillBottom);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(pRight.x, pRight.y);
      ctx.lineTo(pTop.x, pTop.y);
      ctx.lineTo(pOuter.x, pOuter.y);
      ctx.closePath();
      ctx.fill();
      const sq = Math.min(14, triH * 0.2);
      const dirX = problem.flipX ? -1 : 1;
      ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pRight.x + dirX * sq, pRight.y);
      ctx.lineTo(pRight.x + dirX * sq, pRight.y - sq);
      ctx.lineTo(pRight.x, pRight.y - sq);
      ctx.stroke();
      const sides = [
        {
          role: "legA",
          a: pRight,
          b: pTop,
          labelOffset: { x: problem.flipX ? 24 : -24, y: 0 }
        },
        {
          role: "legB",
          a: pRight,
          b: pOuter,
          labelOffset: { x: 0, y: 20 }
        },
        {
          role: "hyp",
          a: pTop,
          b: pOuter,
          labelOffset: { x: problem.flipX ? -22 : 22, y: -16 }
        }
      ];
      const pulse = 0.5 + 0.5 * Math.sin(time * 5);
      for (const side of sides) {
        const isGiven = side.role === problem.givenSide;
        const isTarget = side.role === problem.targetSide;
        ctx.strokeStyle = isTarget ? "#fbbf24" : isGiven ? "#38bdf8" : "rgba(148, 163, 184, 0.55)";
        ctx.lineWidth = isTarget ? 3.2 : isGiven ? 2.6 : 1.5;
        if (isTarget) {
          ctx.shadowColor = "rgba(251, 191, 36, 0.85)";
          ctx.shadowBlur = 8 + pulse * 6;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.moveTo(side.a.x, side.a.y);
        ctx.lineTo(side.b.x, side.b.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
        if (isGiven || isTarget) {
          const mx = (side.a.x + side.b.x) * 0.5 + side.labelOffset.x;
          const my = (side.a.y + side.b.y) * 0.5 + side.labelOffset.y;
          const text = isGiven ? formatRadicalText(problem.givenExpr) : "?";
          this.drawSideBadge(ctx, mx, my, text, isTarget);
        }
      }
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(253, 230, 138, 0.92)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const topAngleText = problem.kind === "45-45-90" ? "45\xB0" : "60\xB0";
      const outerAngleText = problem.kind === "45-45-90" ? "45\xB0" : "30\xB0";
      const topInsetX = problem.kind === "45-45-90" ? 14 : 18;
      const topInsetY = problem.kind === "45-45-90" ? 30 : 26;
      const outerInsetX = problem.kind === "45-45-90" ? 34 : 44;
      ctx.fillText(topAngleText, pTop.x + dirX * topInsetX, pTop.y + topInsetY);
      ctx.fillText(outerAngleText, pOuter.x - dirX * outerInsetX, pOuter.y - 11);
      ctx.restore();
    }
    drawSideBadge(ctx, x, y, text, isTarget) {
      ctx.save();
      ctx.font = isTarget ? '700 15px "Space Mono", monospace' : '700 13px "Space Mono", monospace';
      const metrics = ctx.measureText(text);
      const bw = Math.max(28, metrics.width + 14);
      const bh = 24;
      ctx.fillStyle = isTarget ? "rgba(120, 53, 15, 0.92)" : "rgba(12, 34, 64, 0.92)";
      ctx.strokeStyle = isTarget ? "#fbbf24" : "#38bdf8";
      ctx.lineWidth = 1.6;
      this.roundRect(ctx, x - bw / 2, y - bh / 2, bw, bh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isTarget ? "#fef08a" : "#e0f2fe";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 1);
      ctx.restore();
    }
    drawParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        if (p.shape === "ring") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5 * p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          if (p.shape === "diamond") {
            ctx.moveTo(0, -p.size);
            ctx.lineTo(p.size * 0.65, 0);
            ctx.lineTo(0, p.size);
            ctx.lineTo(-p.size * 0.65, 0);
          } else {
            ctx.moveTo(-p.size, -p.size * 0.4);
            ctx.lineTo(p.size, 0);
            ctx.lineTo(-p.size * 0.3, p.size * 0.7);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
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
  var SAVE_KEY = "apex_glass_architect_save_v1";
  var ApexGlassGame = class {
    renderer;
    audio;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    slots = [];
    activeIndex = 0;
    blueprintSeed = 101;
    score = 0;
    streak = 0;
    stress = 0;
    // 0..100
    exactCuts = 0;
    driftedCuts = 0;
    tierHasDrift = false;
    paused = false;
    // Animation & juice timers
    time = 0;
    shakeTime = 0;
    shakeMag = 0;
    lastCutFlash = 0;
    lastCutExact = true;
    feedbackTimer = 0;
    lastFrameMs = 0;
    rafId = 0;
    // Radical Stamp Builder Input State
    draftNum = "";
    draftRad = 1;
    useDen = false;
    draftDen = "";
    editingDen = false;
    // DOM Elements
    elTitleOverlay = document.getElementById("title-overlay");
    elHudRoot = document.getElementById("hud-root");
    elResultOverlay = document.getElementById("result-overlay");
    elFeedbackBanner = document.getElementById("feedback-banner");
    elGuidePanel = document.getElementById("guide-panel");
    elGlassPopover = document.getElementById("glass-popover");
    elTitleBestRow = document.getElementById("title-best-row");
    elTitleBestScore = document.getElementById("title-best-score");
    elTitlePristineCount = document.getElementById("title-pristine-count");
    elHudTierName = document.getElementById("hud-tier-name");
    elHudPanelCount = document.getElementById("hud-panel-count");
    elHudStressPct = document.getElementById("hud-stress-pct");
    elStressFill = document.getElementById("stress-bar-fill");
    elStressTrack = document.getElementById("stress-bar-track");
    elHudScore = document.getElementById("hud-score-val");
    elHudStreak = document.getElementById("hud-streak-val");
    elGlassDot = document.getElementById("glass-active-dot");
    elGlassName = document.getElementById("glass-active-name");
    elGlassOptions = document.getElementById("glass-options");
    elCutterSlotLabel = document.getElementById("cutter-slot-label");
    elCutterPrompt = document.getElementById("cutter-prompt-text");
    elCutterPristineBadge = document.getElementById("cutter-pristine-badge");
    elStampPreview = document.getElementById("stamp-expr-preview");
    elStampPart = document.getElementById("stamp-part-indicator");
    elBtnFracToggle = document.getElementById("btn-frac-toggle");
    elBtnGuide = document.getElementById("btn-guide");
    elBtnMute = document.getElementById("btn-mute");
    elMuteIcon = document.getElementById("mute-icon");
    elModalEyebrow = document.getElementById("modal-eyebrow");
    elModalHeading = document.getElementById("modal-heading");
    elModalBody = document.getElementById("modal-body");
    elModalUnlock = document.getElementById("modal-unlock");
    elModalScore = document.getElementById("modal-stat-score");
    elModalExact = document.getElementById("modal-stat-exact");
    elModalStress = document.getElementById("modal-stat-stress");
    elBtnModalPrimary = document.getElementById("btn-modal-primary");
    constructor() {
      const canvas = document.getElementById("game-canvas");
      this.renderer = new DomeRenderer(canvas);
      this.audio = new AudioController();
      this.slots = buildDomeSlots(this.blueprintSeed, this.save.selectedSkin);
      this.decorateTitleShowcase();
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateSave();
      this.updateMuteUI();
      this.updateGlassUI();
      this.startLoop();
    }
    decorateTitleShowcase() {
      for (let i = 0; i < this.slots.length; i++) {
        if (i < 9) {
          this.slots[i].status = "exact";
          this.slots[i].installAnim = 1;
        } else if (i === 9) {
          this.slots[i].status = "active";
        } else {
          this.slots[i].status = "locked";
        }
      }
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          const unlocked = Array.isArray(raw.unlockedSkins) ? raw.unlockedSkins.filter((s) => s in GLASS_SKINS) : ["cyan"];
          if (!unlocked.includes("cyan")) unlocked.unshift("cyan");
          const selected = raw.selectedSkin && unlocked.includes(raw.selectedSkin) ? raw.selectedSkin : "cyan";
          this.save = {
            schemaVersion: 1,
            highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
            pristineTiersTotal: Number.isFinite(raw.pristineTiersTotal) ? Number(raw.pristineTiersTotal) : 0,
            unlockedSkins: unlocked,
            selectedSkin: selected,
            domesCompleted: Number.isFinite(raw.domesCompleted) ? Number(raw.domesCompleted) : 0
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      if (this.save.highScore > 0 || this.save.pristineTiersTotal > 0) {
        this.elTitleBestRow.hidden = false;
        this.elTitleBestScore.textContent = String(this.save.highScore);
        this.elTitlePristineCount.textContent = String(this.save.pristineTiersTotal);
      }
      this.updateGlassUI();
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12e3, key: SAVE_KEY });
    }
    persistSave() {
      this.save.highScore = Math.max(this.save.highScore, this.score);
      saveState(SAVE_KEY, this.save).catch(() => {
      });
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      const btnStart = document.getElementById("btn-start");
      btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTap();
        this.startNewBlueprint();
      });
      document.querySelectorAll(".btn-rad").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playTap();
          const rad = Number(btn.dataset.rad);
          this.draftRad = rad;
          this.editingDen = false;
          this.updateStampUI();
        });
      });
      this.elBtnFracToggle.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTap();
        if (!this.useDen) {
          this.useDen = true;
          this.editingDen = true;
        } else if (this.editingDen) {
          if (!this.draftDen) {
            this.useDen = false;
          }
          this.editingDen = false;
        } else {
          this.editingDen = true;
        }
        this.updateStampUI();
      });
      document.querySelectorAll(".btn-digit").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playTap();
          this.appendDigit(btn.dataset.digit || "");
        });
      });
      document.getElementById("btn-clear")?.addEventListener("click", () => {
        this.audio.playTap();
        this.clearDraft();
      });
      document.getElementById("btn-back")?.addEventListener("click", () => {
        this.audio.playTap();
        this.backspaceDraft();
      });
      document.getElementById("btn-cut")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.handleSubmitExact();
      });
      document.getElementById("btn-approx")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.handleSubmitRoundedDemo();
      });
      this.elBtnGuide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTap();
        this.toggleGuide();
      });
      document.getElementById("btn-close-guide")?.addEventListener("click", () => {
        this.audio.playTap();
        this.elGuidePanel.hidden = true;
        this.elBtnGuide.setAttribute("aria-pressed", "false");
      });
      document.getElementById("btn-glass-picker")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTap();
        const willOpen = this.elGlassPopover.hidden;
        this.elGlassPopover.hidden = !willOpen;
        if (willOpen) {
          this.elGuidePanel.hidden = true;
          this.elBtnGuide.setAttribute("aria-pressed", "false");
        }
      });
      document.getElementById("btn-close-glass")?.addEventListener("click", () => {
        this.audio.playTap();
        this.elGlassPopover.hidden = true;
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteUI();
      });
      this.elBtnModalPrimary.addEventListener("click", () => {
        this.audio.playTap();
        this.handleModalPrimaryAction();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.updateMuteUI();
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startNewBlueprint();
          return;
        }
        if ((this.screen === "tier_complete" || this.screen === "victory" || this.screen === "gameover") && e.key === "Enter") {
          e.preventDefault();
          this.handleModalPrimaryAction();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key >= "0" && e.key <= "9") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playTap();
          this.appendDigit(e.key);
        } else if (e.key === "Backspace") {
          e.preventDefault();
          this.audio.playTap();
          this.backspaceDraft();
        } else if (e.key === "Escape") {
          this.clearDraft();
          this.elGuidePanel.hidden = true;
          this.elGlassPopover.hidden = true;
        } else if (e.key === "/") {
          e.preventDefault();
          this.audio.playTap();
          this.useDen = true;
          this.editingDen = true;
          this.updateStampUI();
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          this.audio.playTap();
          this.draftRad = this.draftRad === 1 ? 2 : this.draftRad === 2 ? 3 : 1;
          this.editingDen = false;
          this.updateStampUI();
        } else if (e.key === "g" || e.key === "G") {
          e.preventDefault();
          this.toggleGuide();
        } else if (e.key === "Enter") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.handleSubmitExact();
        }
      });
    }
    startNewBlueprint() {
      this.blueprintSeed += 17;
      this.slots = buildDomeSlots(this.blueprintSeed, this.save.selectedSkin);
      this.activeIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.stress = 0;
      this.exactCuts = 0;
      this.driftedCuts = 0;
      this.tierHasDrift = false;
      this.screen = "playing";
      this.elTitleOverlay.hidden = true;
      this.elResultOverlay.hidden = true;
      this.elHudRoot.hidden = false;
      this.elGuidePanel.hidden = true;
      this.elGlassPopover.hidden = true;
      this.clearDraft();
      this.updateHud();
      this.showFeedback("Exact ratios lock seamlessly. Begin Tier 1: Base Ring!", "info");
    }
    appendDigit(digit) {
      if (this.editingDen && this.useDen) {
        if (this.draftDen.length < 2) {
          if (this.draftDen === "" && digit === "0") return;
          this.draftDen += digit;
        }
      } else {
        if (this.draftNum.length < 3) {
          if (this.draftNum === "" && digit === "0") return;
          this.draftNum += digit;
        }
      }
      this.updateStampUI();
    }
    backspaceDraft() {
      if (this.editingDen && this.useDen) {
        if (this.draftDen.length > 0) {
          this.draftDen = this.draftDen.slice(0, -1);
        } else {
          this.useDen = false;
          this.editingDen = false;
        }
      } else if (this.draftNum.length > 0) {
        this.draftNum = this.draftNum.slice(0, -1);
      } else if (this.draftRad !== 1) {
        this.draftRad = 1;
      }
      this.updateStampUI();
    }
    clearDraft() {
      this.draftNum = "";
      this.draftRad = 1;
      this.useDen = false;
      this.draftDen = "";
      this.editingDen = false;
      this.updateStampUI();
    }
    buildDraftExpr() {
      if (this.draftNum === "" && this.draftRad === 1) return null;
      const num = this.draftNum === "" ? 1 : Number(this.draftNum);
      if (!Number.isFinite(num) || num <= 0) return null;
      let den = 1;
      if (this.useDen) {
        den = Number(this.draftDen);
        if (!Number.isFinite(den) || den <= 0) return null;
      }
      return { num, rad: this.draftRad, den };
    }
    handleSubmitExact() {
      if (this.screen !== "playing") return;
      const slot = this.slots[this.activeIndex];
      if (!slot) return;
      const expr = this.buildDraftExpr();
      if (!expr) {
        this.showFeedback("Enter a coefficient or radical before cutting.", "warn");
        return;
      }
      this.audio.playCut();
      const isExact = areRadicalsExactEqual(expr, slot.problem.answerExpr);
      if (isExact) {
        this.applyExactCut(slot, expr);
      } else {
        const exactVal = evalRadical(slot.problem.answerExpr);
        const subVal = evalRadical(expr);
        const relErr = Math.abs(subVal - exactVal) / Math.max(0.01, exactVal);
        const mmDrift = Math.max(0.4, Math.round(Math.abs(subVal - exactVal) * 14 * 10) / 10);
        this.applyDriftedCut(
          slot,
          formatRadicalText(expr),
          relErr,
          `DRIFT ${mmDrift.toFixed(1)}mm \u2014 Exact was ${slot.exactLabel}`
        );
      }
    }
    handleSubmitRoundedDemo() {
      if (this.screen !== "playing") return;
      const slot = this.slots[this.activeIndex];
      if (!slot) return;
      this.audio.playCut();
      const exactVal = evalRadical(slot.problem.answerExpr);
      const rounded = Math.round(exactVal * 10) / 10;
      const mmDrift = Math.max(0.6, Math.round(Math.abs(rounded - exactVal) * 28 * 10) / 10 + 0.7);
      this.applyDriftedCut(
        slot,
        `\u2248${rounded.toFixed(1)}`,
        0.14,
        `ROUNDING DRIFT +${mmDrift.toFixed(1)}mm! Exact ${slot.exactLabel} prevents cracks.`
      );
    }
    applyExactCut(slot, submitted) {
      slot.status = "exact";
      slot.skinId = this.save.selectedSkin;
      slot.installAnim = 0;
      slot.submittedLabel = formatRadicalText(submitted);
      slot.driftAmount = 0;
      this.exactCuts++;
      this.streak++;
      const tierBonus = (slot.tierIndex + 1) * 50;
      const streakBonus = Math.min(250, (this.streak - 1) * 25);
      const points = 100 + tierBonus + streakBonus;
      this.score += points;
      if (this.streak >= 3 && this.stress > 0) {
        this.stress = Math.max(0, this.stress - 5);
      }
      this.lastCutFlash = 1;
      this.lastCutExact = true;
      this.audio.playExact(this.streak);
      this.renderer.spawnExactBurst(slot);
      this.showFeedback(
        `EXACT LOCK ${slot.exactLabel}  +${points} pts${this.streak >= 3 ? ` \u2022 ${this.streak}x STREAK` : ""}`,
        "exact"
      );
      this.clearDraft();
      this.advanceAfterCut(slot.tierIndex);
    }
    applyDriftedCut(slot, submittedLabel, relErr, message) {
      slot.status = "drifted";
      slot.skinId = this.save.selectedSkin;
      slot.installAnim = 0;
      slot.submittedLabel = submittedLabel;
      slot.driftAmount = Math.min(1, Math.max(0.28, relErr));
      slot.wobbleAmp = 2.6 + slot.driftAmount * 3.2;
      for (let i = Math.max(0, slot.index - 2); i < slot.index; i++) {
        this.slots[i].wobbleAmp = Math.max(this.slots[i].wobbleAmp, 1.4);
      }
      this.driftedCuts++;
      this.streak = 0;
      this.tierHasDrift = true;
      const stressAdded = Math.min(34, Math.max(22, Math.round(22 + relErr * 18)));
      this.stress = Math.min(100, this.stress + stressAdded);
      this.shakeTime = 0.36;
      this.shakeMag = 7;
      this.lastCutFlash = 1;
      this.lastCutExact = false;
      this.audio.playDrift();
      this.renderer.spawnDriftBurst(slot);
      this.showFeedback(`${message} (+${stressAdded}% Stress)`, "drift");
      this.clearDraft();
      if (this.stress >= 100) {
        this.triggerStructuralCollapse();
        return;
      }
      this.advanceAfterCut(slot.tierIndex);
    }
    advanceAfterCut(completedSlotTier) {
      const nextIdx = this.activeIndex + 1;
      if (nextIdx >= this.slots.length) {
        this.handleTierCompleted(completedSlotTier, true);
        return;
      }
      const nextSlot = this.slots[nextIdx];
      this.activeIndex = nextIdx;
      nextSlot.status = "active";
      if (nextSlot.tierIndex > completedSlotTier) {
        this.handleTierCompleted(completedSlotTier, false);
      } else {
        this.updateHud();
      }
    }
    handleTierCompleted(tierIndex, isFinalApex) {
      const tier = TIERS[tierIndex];
      const isPristine = !this.tierHasDrift;
      let newlyUnlockedSkin = null;
      if (isPristine) {
        this.score += 250 * (tierIndex + 1);
        this.save.pristineTiersTotal++;
        for (const skinId of GLASS_SKIN_ORDER) {
          const def = GLASS_SKINS[skinId];
          if (this.save.pristineTiersTotal >= def.requiredPristineTiers && !this.save.unlockedSkins.includes(skinId)) {
            this.save.unlockedSkins.push(skinId);
            this.save.selectedSkin = skinId;
            newlyUnlockedSkin = skinId;
            for (const s of this.slots) {
              if (s.status === "exact") s.skinId = skinId;
            }
            break;
          }
        }
      }
      if (isFinalApex) {
        this.save.domesCompleted++;
        this.screen = "victory";
        this.renderer.spawnApexCelebration(this.save.selectedSkin);
      } else {
        this.screen = "tier_complete";
      }
      this.persistSave();
      this.updateGlassUI();
      this.updateHud();
      if (newlyUnlockedSkin) {
        this.audio.playUnlock();
      } else {
        this.audio.playTier();
      }
      this.elModalEyebrow.textContent = isFinalApex ? "GEODESIC DOME COMPLETE" : `TIER ${tierIndex + 1} SEALED`;
      this.elModalHeading.textContent = isFinalApex ? "APEX KEYSTONE LOCKED" : `${tier.shortName.toUpperCase()} COMPLETE`;
      this.elModalBody.textContent = isFinalApex ? isPristine ? "Flawless geometric precision! All 21 panels converged at the apex with zero rounding error." : "The apex is sealed, though micro-drift left structural stress in the lower trusses. Try again for a 100% Pristine Dome!" : isPristine ? `Pristine ${tier.shortName}! Zero dimensional drift earned a +${250 * (tierIndex + 1)} precision bonus.` : `${tier.shortName} assembled with ${this.stress}% structural stress. Keep exact ratios sharp in the next tier!`;
      if (newlyUnlockedSkin) {
        const def = GLASS_SKINS[newlyUnlockedSkin];
        this.elModalUnlock.hidden = false;
        this.elModalUnlock.textContent = `NEW GLOWING GLASS UNLOCKED: ${def.name.toUpperCase()}`;
      } else {
        this.elModalUnlock.hidden = true;
      }
      this.elModalScore.textContent = String(this.score);
      const doneCount = this.slots.filter((s) => s.status === "exact" || s.status === "drifted").length;
      this.elModalExact.textContent = `${this.exactCuts} / ${doneCount}`;
      this.elModalStress.textContent = `${this.stress}%`;
      this.elBtnModalPrimary.textContent = isFinalApex ? "BUILD NEW DOME" : "NEXT TIER";
      this.elResultOverlay.hidden = false;
    }
    triggerStructuralCollapse() {
      this.screen = "gameover";
      this.audio.playCollapse();
      this.persistSave();
      this.updateHud();
      this.elModalEyebrow.textContent = "STRUCTURAL STRESS 100%";
      this.elModalHeading.textContent = "TRUSS FRACTURE";
      this.elModalBody.textContent = "Cumulative rounding drift warped the geodesic truss beyond tolerance. Use exact \u221A2 and \u221A3 radical ratios so every facet locks flush.";
      this.elModalUnlock.hidden = true;
      this.elModalScore.textContent = String(this.score);
      const doneCount = this.slots.filter((s) => s.status === "exact" || s.status === "drifted").length;
      this.elModalExact.textContent = `${this.exactCuts} / ${doneCount}`;
      this.elModalStress.textContent = "100%";
      this.elBtnModalPrimary.textContent = "REBUILD DOME";
      this.elResultOverlay.hidden = false;
    }
    handleModalPrimaryAction() {
      this.elResultOverlay.hidden = true;
      if (this.screen === "tier_complete") {
        this.tierHasDrift = false;
        this.screen = "playing";
        this.updateHud();
        const nextTier = TIERS[this.slots[this.activeIndex]?.tierIndex ?? 0];
        this.showFeedback(`Advancing to ${nextTier.name}: ${nextTier.subtitle}`, "info");
      } else {
        this.startNewBlueprint();
      }
    }
    toggleGuide() {
      const willOpen = this.elGuidePanel.hidden;
      this.elGuidePanel.hidden = !willOpen;
      this.elBtnGuide.setAttribute("aria-pressed", String(willOpen));
      if (willOpen) {
        this.elGlassPopover.hidden = true;
      }
    }
    showFeedback(msg, tone) {
      this.elFeedbackBanner.textContent = msg;
      this.elFeedbackBanner.className = `feedback-banner feedback-banner--${tone}`;
      this.elFeedbackBanner.hidden = false;
      this.feedbackTimer = 3.2;
    }
    updateHud() {
      const activeSlot = this.slots[this.activeIndex];
      const tierIdx = activeSlot ? activeSlot.tierIndex : TIERS.length - 1;
      const tier = TIERS[tierIdx];
      const completed = this.slots.filter((s) => s.status === "exact" || s.status === "drifted").length;
      this.elHudTierName.textContent = tier.name;
      this.elHudPanelCount.textContent = `${completed} / ${this.slots.length}`;
      this.elHudScore.textContent = String(this.score);
      this.elHudStreak.textContent = `${this.streak}x`;
      this.elHudStressPct.textContent = `${this.stress}%`;
      this.elStressFill.style.width = `${this.stress}%`;
      this.elStressTrack.setAttribute("aria-valuenow", String(this.stress));
      this.elStressFill.dataset.level = this.stress >= 70 ? "critical" : this.stress >= 35 ? "warn" : "safe";
      if (activeSlot) {
        this.elCutterSlotLabel.textContent = `PANEL ${activeSlot.index + 1} \u2022 ${activeSlot.problem.kind}`;
        this.elCutterPrompt.textContent = activeSlot.problem.promptText;
      }
      this.elCutterPristineBadge.textContent = this.tierHasDrift ? "DRIFTED" : "PRISTINE";
      this.elCutterPristineBadge.dataset.state = this.tierHasDrift ? "drifted" : "pristine";
      this.updateStampUI();
    }
    updateStampUI() {
      const text = formatRawDraftText(this.draftNum, this.draftRad, this.useDen, this.draftDen);
      if (!text) {
        this.elStampPreview.innerHTML = '<span class="stamp-placeholder">Tap digits or &radic;</span>';
      } else {
        this.elStampPreview.textContent = text;
      }
      this.elStampPart.textContent = this.useDen && this.editingDen ? "EDITING DENOMINATOR" : "NUMERATOR / RADICAL";
      document.querySelectorAll(".btn-rad").forEach((btn) => {
        const r = Number(btn.dataset.rad);
        btn.classList.toggle("is-active", r === this.draftRad);
      });
      this.elBtnFracToggle.classList.toggle("is-active", this.useDen);
    }
    updateGlassUI() {
      const activeDef = GLASS_SKINS[this.save.selectedSkin];
      this.elGlassDot.style.background = activeDef.dotColor;
      this.elGlassDot.style.boxShadow = `0 0 8px ${activeDef.dotColor}`;
      this.elGlassName.textContent = activeDef.shortName;
      this.elGlassOptions.innerHTML = "";
      for (const skinId of GLASS_SKIN_ORDER) {
        const def = GLASS_SKINS[skinId];
        const unlocked = this.save.unlockedSkins.includes(skinId);
        const selected = this.save.selectedSkin === skinId;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `glass-option${selected ? " is-selected" : ""}${!unlocked ? " is-locked" : ""}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
        <span class="glass-dot" style="background:${def.dotColor};box-shadow:0 0 8px ${def.dotColor}"></span>
        <span class="glass-option__meta">
          <strong>${def.name}</strong>
          <small>${unlocked ? selected ? "Active Glass" : "Tap to Equip" : def.unlockRequirement}</small>
        </span>
      `;
        if (unlocked) {
          btn.addEventListener("click", () => {
            this.audio.playTap();
            this.save.selectedSkin = skinId;
            for (const s of this.slots) {
              if (s.status === "exact") s.skinId = skinId;
            }
            this.persistSave();
            this.updateGlassUI();
            this.elGlassPopover.hidden = true;
          });
        }
        this.elGlassOptions.appendChild(btn);
      }
    }
    updateMuteUI() {
      const muted = this.audio.isMuted();
      this.elBtnMute.setAttribute("aria-pressed", String(muted));
      this.elMuteIcon.textContent = muted ? "\u2715" : "\u266B";
      this.elBtnMute.classList.toggle("is-muted", muted);
    }
    stepSimulation(dt) {
      this.time += dt;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }
      if (this.lastCutFlash > 0) {
        this.lastCutFlash = Math.max(0, this.lastCutFlash - dt * 2.5);
      }
      if (this.feedbackTimer > 0) {
        this.feedbackTimer -= dt;
        if (this.feedbackTimer <= 0) {
          this.elFeedbackBanner.hidden = true;
        }
      }
      for (const slot of this.slots) {
        if ((slot.status === "exact" || slot.status === "drifted") && slot.installAnim < 1) {
          slot.installAnim = Math.min(1, slot.installAnim + dt * 4.5);
        }
      }
      this.renderer.updateEffects(dt);
    }
    renderFrame() {
      this.renderer.render({
        screen: this.screen,
        slots: this.slots,
        activeIndex: this.activeIndex,
        stress: this.stress,
        selectedSkin: this.save.selectedSkin,
        time: this.time,
        shakeTime: this.shakeTime,
        shakeMag: this.shakeMag,
        lastCutFlash: this.lastCutFlash,
        lastCutExact: this.lastCutExact
      });
    }
    startLoop() {
      const tick = (nowMs) => {
        if (this.lastFrameMs === 0) this.lastFrameMs = nowMs;
        const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1e3));
        this.lastFrameMs = nowMs;
        if (!this.paused) {
          this.stepSimulation(dt);
        }
        this.renderFrame();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getSnapshot() {
      const active = this.slots[this.activeIndex];
      const pos = this.renderer.getActivePanelScreenPos(active);
      const completed = this.slots.filter((s) => s.status === "exact" || s.status === "drifted").length;
      const normalizedScreen = this.screen === "title" ? "title" : this.screen === "gameover" ? "gameover" : "playing";
      return {
        screen: normalizedScreen,
        score: this.score,
        lives: Math.max(0, Math.ceil((100 - this.stress) / 25)),
        streak: this.streak,
        stress: this.stress,
        tierIndex: active ? active.tierIndex : TIERS.length - 1,
        activePanelIndex: this.activeIndex,
        panelsCompleted: completed,
        totalPanels: this.slots.length,
        exactCuts: this.exactCuts,
        driftedCuts: this.driftedCuts,
        selectedSkin: this.save.selectedSkin,
        unlockedSkins: [...this.save.unlockedSkins],
        player: {
          x: Math.round(pos.x),
          y: Math.round(pos.y),
          targetAnswer: active ? active.exactLabel : ""
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
          self.renderFrame();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        submitExactForTest() {
          const slot = self.slots[self.activeIndex];
          if (!slot || self.screen !== "playing") return;
          self.applyExactCut(slot, slot.problem.answerExpr);
        },
        submitApproxForTest() {
          self.handleSubmitRoundedDemo();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    new ApexGlassGame();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWF0aC90cmlhbmdsZXMudHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvcmVuZGVyL2RvbWVSZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2FyY2hpdGVjdC5tcDMnLFxuICB0YXA6ICdhc3NldHMvYXVkaW8vc2Z4X3RhcC53YXYnLFxuICBjdXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2N1dC53YXYnLFxuICBleGFjdDogJ2Fzc2V0cy9hdWRpby9zZnhfZXhhY3Qud2F2JyxcbiAgZHJpZnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2RyaWZ0LndhdicsXG4gIHRpZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3RpZXIud2F2JyxcbiAgdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF91bmxvY2sud2F2JyxcbiAgY29sbGFwc2U6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbGxhcHNlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2FwZXhfZ2xhc3NfYXJjaGl0ZWN0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyB1bmxvY2tBbmRTdGFydEJnbSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlUYXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndGFwJywgeyB2b2x1bWU6IDAuNDUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlDdXQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY3V0JywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHBsYXlFeGFjdChzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjIyLCAwLjk2ICsgc3RyZWFrICogMC4wMyk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZXhhY3QnLCB7IHZvbHVtZTogMC43OCwgcmF0ZSB9KTtcbiAgfVxuXG4gIHBsYXlEcmlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdkcmlmdCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwbGF5VGllcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd0aWVyJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwbGF5VW5sb2NrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3VubG9jaycsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheUNvbGxhcHNlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NvbGxhcHNlJywgeyB2b2x1bWU6IDAuODggfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUmFkaWNhbmQsIFJhZGljYWxFeHByLCBTaWRlUm9sZSwgVHJpYW5nbGVLaW5kLCBUcmlhbmdsZVByb2JsZW0gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBnY2QoYTogbnVtYmVyLCBiOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgeCA9IE1hdGguYWJzKE1hdGgucm91bmQoYSkpO1xuICBsZXQgeSA9IE1hdGguYWJzKE1hdGgucm91bmQoYikpO1xuICB3aGlsZSAoeSAhPT0gMCkge1xuICAgIGNvbnN0IHQgPSB4ICUgeTtcbiAgICB4ID0geTtcbiAgICB5ID0gdDtcbiAgfVxuICByZXR1cm4geCB8fCAxO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2ltcGxpZnlSYWRpY2FsKGV4cHI6IFJhZGljYWxFeHByKTogUmFkaWNhbEV4cHIge1xuICBjb25zdCBudW0gPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKGV4cHIubnVtKSk7XG4gIGNvbnN0IGRlbiA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoZXhwci5kZW4pKTtcbiAgaWYgKG51bSA9PT0gMCkge1xuICAgIHJldHVybiB7IG51bTogMCwgcmFkOiAxLCBkZW46IDEgfTtcbiAgfVxuICBjb25zdCBnID0gZ2NkKG51bSwgZGVuKTtcbiAgcmV0dXJuIHtcbiAgICBudW06IG51bSAvIGcsXG4gICAgcmFkOiBleHByLnJhZCxcbiAgICBkZW46IGRlbiAvIGcsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsUmFkaWNhbChleHByOiBSYWRpY2FsRXhwcik6IG51bWJlciB7XG4gIHJldHVybiAoZXhwci5udW0gKiBNYXRoLnNxcnQoZXhwci5yYWQpKSAvIGV4cHIuZGVuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXJlUmFkaWNhbHNFeGFjdEVxdWFsKGE6IFJhZGljYWxFeHByLCBiOiBSYWRpY2FsRXhwcik6IGJvb2xlYW4ge1xuICBjb25zdCBzYSA9IHNpbXBsaWZ5UmFkaWNhbChhKTtcbiAgY29uc3Qgc2IgPSBzaW1wbGlmeVJhZGljYWwoYik7XG4gIHJldHVybiBzYS5udW0gPT09IHNiLm51bSAmJiBzYS5yYWQgPT09IHNiLnJhZCAmJiBzYS5kZW4gPT09IHNiLmRlbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFJhZGljYWxUZXh0KGV4cHI6IFJhZGljYWxFeHByKTogc3RyaW5nIHtcbiAgY29uc3QgcyA9IHNpbXBsaWZ5UmFkaWNhbChleHByKTtcbiAgaWYgKHMubnVtID09PSAwKSByZXR1cm4gJzAnO1xuICBsZXQgdG9wID0gJyc7XG4gIGlmIChzLnJhZCA9PT0gMSkge1xuICAgIHRvcCA9IFN0cmluZyhzLm51bSk7XG4gIH0gZWxzZSB7XG4gICAgdG9wID0gcy5udW0gPT09IDEgPyBgXHUyMjFBJHtzLnJhZH1gIDogYCR7cy5udW19XHUyMjFBJHtzLnJhZH1gO1xuICB9XG4gIGlmIChzLmRlbiA9PT0gMSkgcmV0dXJuIHRvcDtcbiAgcmV0dXJuIGAke3RvcH0gLyAke3MuZGVufWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRSYXdEcmFmdFRleHQoXG4gIG51bVN0cjogc3RyaW5nLFxuICByYWQ6IFJhZGljYW5kLFxuICB1c2VEZW46IGJvb2xlYW4sXG4gIGRlblN0cjogc3RyaW5nXG4pOiBzdHJpbmcge1xuICBjb25zdCBoYXNOdW0gPSBudW1TdHIubGVuZ3RoID4gMDtcbiAgbGV0IHRvcCA9ICcnO1xuICBpZiAocmFkID09PSAxKSB7XG4gICAgdG9wID0gaGFzTnVtID8gbnVtU3RyIDogJyc7XG4gIH0gZWxzZSB7XG4gICAgdG9wID0gaGFzTnVtID8gYCR7bnVtU3RyfVx1MjIxQSR7cmFkfWAgOiBgXHUyMjFBJHtyYWR9YDtcbiAgfVxuICBpZiAoIXRvcCkgcmV0dXJuICcnO1xuICBpZiAoIXVzZURlbikgcmV0dXJuIHRvcDtcbiAgcmV0dXJuIGAke3RvcH0gLyAke2RlblN0ciB8fCAnPyd9YDtcbn1cblxuLyoqIE11bHRpcGx5IGEgUmFkaWNhbEV4cHIgYnkgXHUyMjFBbSAod2hlcmUgbSBpcyAyIG9yIDMpICovXG5mdW5jdGlvbiBtdWxTcXJ0KGV4cHI6IFJhZGljYWxFeHByLCBtOiAyIHwgMyk6IFJhZGljYWxFeHByIHtcbiAgaWYgKGV4cHIucmFkID09PSBtKSB7XG4gICAgcmV0dXJuIHNpbXBsaWZ5UmFkaWNhbCh7IG51bTogZXhwci5udW0gKiBtLCByYWQ6IDEsIGRlbjogZXhwci5kZW4gfSk7XG4gIH1cbiAgaWYgKGV4cHIucmFkID09PSAxKSB7XG4gICAgcmV0dXJuIHNpbXBsaWZ5UmFkaWNhbCh7IG51bTogZXhwci5udW0sIHJhZDogbSwgZGVuOiBleHByLmRlbiB9KTtcbiAgfVxuICAvLyBTaG91bGRuJ3QgaGFwcGVuIGluIDQ1LTQ1LTkwIG9yIDMwLTYwLTkwIHByb2JsZW1zXG4gIHJldHVybiBzaW1wbGlmeVJhZGljYWwoZXhwcik7XG59XG5cbi8qKiBEaXZpZGUgYSBSYWRpY2FsRXhwciBieSBcdTIyMUFtIChyYXRpb25hbGl6aW5nIGRlbm9taW5hdG9yIGF1dG9tYXRpY2FsbHkhKSAqL1xuZnVuY3Rpb24gZGl2U3FydChleHByOiBSYWRpY2FsRXhwciwgbTogMiB8IDMpOiBSYWRpY2FsRXhwciB7XG4gIGlmIChleHByLnJhZCA9PT0gbSkge1xuICAgIHJldHVybiBzaW1wbGlmeVJhZGljYWwoeyBudW06IGV4cHIubnVtLCByYWQ6IDEsIGRlbjogZXhwci5kZW4gfSk7XG4gIH1cbiAgaWYgKGV4cHIucmFkID09PSAxKSB7XG4gICAgLy8gbnVtIC8gKGRlbiAqIFx1MjIxQW0pID0gKG51bSAqIFx1MjIxQW0pIC8gKGRlbiAqIG0pXG4gICAgcmV0dXJuIHNpbXBsaWZ5UmFkaWNhbCh7IG51bTogZXhwci5udW0sIHJhZDogbSwgZGVuOiBleHByLmRlbiAqIG0gfSk7XG4gIH1cbiAgcmV0dXJuIHNpbXBsaWZ5UmFkaWNhbChleHByKTtcbn1cblxuZnVuY3Rpb24gbXVsSW50KGV4cHI6IFJhZGljYWxFeHByLCBrOiBudW1iZXIpOiBSYWRpY2FsRXhwciB7XG4gIHJldHVybiBzaW1wbGlmeVJhZGljYWwoeyBudW06IGV4cHIubnVtICogaywgcmFkOiBleHByLnJhZCwgZGVuOiBleHByLmRlbiB9KTtcbn1cblxuZnVuY3Rpb24gZGl2SW50KGV4cHI6IFJhZGljYWxFeHByLCBrOiBudW1iZXIpOiBSYWRpY2FsRXhwciB7XG4gIHJldHVybiBzaW1wbGlmeVJhZGljYWwoeyBudW06IGV4cHIubnVtLCByYWQ6IGV4cHIucmFkLCBkZW46IGV4cHIuZGVuICogayB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNvbHZlU3BlY2lhbFJpZ2h0VHJpYW5nbGUoXG4gIGtpbmQ6IFRyaWFuZ2xlS2luZCxcbiAgZ2l2ZW5TaWRlOiBTaWRlUm9sZSxcbiAgdGFyZ2V0U2lkZTogU2lkZVJvbGUsXG4gIGdpdmVuOiBSYWRpY2FsRXhwclxuKTogUmFkaWNhbEV4cHIge1xuICBjb25zdCBnID0gc2ltcGxpZnlSYWRpY2FsKGdpdmVuKTtcbiAgaWYgKGdpdmVuU2lkZSA9PT0gdGFyZ2V0U2lkZSkgcmV0dXJuIGc7XG5cbiAgaWYgKGtpbmQgPT09ICc0NS00NS05MCcpIHtcbiAgICBpZiAoZ2l2ZW5TaWRlICE9PSAnaHlwJyAmJiB0YXJnZXRTaWRlICE9PSAnaHlwJykge1xuICAgICAgcmV0dXJuIGc7IC8vIGxlZyB0byBvdGhlciBsZWcgaXMgMToxXG4gICAgfVxuICAgIGlmIChnaXZlblNpZGUgIT09ICdoeXAnICYmIHRhcmdldFNpZGUgPT09ICdoeXAnKSB7XG4gICAgICByZXR1cm4gbXVsU3FydChnLCAyKTsgLy8gbGVnIC0+IGh5cCA9IGxlZyAqIFx1MjIxQTJcbiAgICB9XG4gICAgLy8gaHlwIC0+IGxlZyA9IGh5cCAvIFx1MjIxQTJcbiAgICByZXR1cm4gZGl2U3FydChnLCAyKTtcbiAgfVxuXG4gIC8vIDMwLTYwLTkwOiBsZWdBID0gc2hvcnQgKDEpLCBsZWdCID0gbG9uZyAoXHUyMjFBMyksIGh5cCA9IDJcbiAgLy8gRmlyc3QgY29tcHV0ZSBzaG9ydCBsZWcgKGxlZ0EpXG4gIGxldCBzaG9ydExlZzogUmFkaWNhbEV4cHI7XG4gIGlmIChnaXZlblNpZGUgPT09ICdsZWdBJykge1xuICAgIHNob3J0TGVnID0gZztcbiAgfSBlbHNlIGlmIChnaXZlblNpZGUgPT09ICdoeXAnKSB7XG4gICAgc2hvcnRMZWcgPSBkaXZJbnQoZywgMik7XG4gIH0gZWxzZSB7XG4gICAgLy8gZ2l2ZW5TaWRlID09PSAnbGVnQicgLT4gc2hvcnQgPSBsb25nIC8gXHUyMjFBM1xuICAgIHNob3J0TGVnID0gZGl2U3FydChnLCAzKTtcbiAgfVxuXG4gIGlmICh0YXJnZXRTaWRlID09PSAnbGVnQScpIHJldHVybiBzaG9ydExlZztcbiAgaWYgKHRhcmdldFNpZGUgPT09ICdsZWdCJykgcmV0dXJuIG11bFNxcnQoc2hvcnRMZWcsIDMpO1xuICByZXR1cm4gbXVsSW50KHNob3J0TGVnLCAyKTtcbn1cblxuZnVuY3Rpb24gc2lkZURpc3BsYXlOYW1lKGtpbmQ6IFRyaWFuZ2xlS2luZCwgc2lkZTogU2lkZVJvbGUpOiBzdHJpbmcge1xuICBpZiAoc2lkZSA9PT0gJ2h5cCcpIHJldHVybiAnaHlwb3RlbnVzZSc7XG4gIGlmIChraW5kID09PSAnNDUtNDUtOTAnKSByZXR1cm4gJ2xlZyc7XG4gIHJldHVybiBzaWRlID09PSAnbGVnQScgPyAnc2hvcnQgbGVnIChvcHAgMzBcdTAwQjApJyA6ICdsb25nIGxlZyAob3BwIDYwXHUwMEIwKSc7XG59XG5cbmludGVyZmFjZSBQcm9ibGVtVGVtcGxhdGUge1xuICBraW5kOiBUcmlhbmdsZUtpbmQ7XG4gIGdpdmVuU2lkZTogU2lkZVJvbGU7XG4gIHRhcmdldFNpZGU6IFNpZGVSb2xlO1xuICBnaXZlbjogUmFkaWNhbEV4cHI7XG59XG5cbi8qKiBDdXJhdGVkLCBwZWRhZ29naWNhbGx5IHNjYWZmb2xkZWQgcHJvYmxlbSBwb29scyBmb3IgZWFjaCBvZiB0aGUgNCBkb21lIHRpZXJzICovXG5jb25zdCBUSUVSX1BPT0xTOiBQcm9ibGVtVGVtcGxhdGVbXVtdID0gW1xuICAvLyBUaWVyIDA6IEJhc2UgUmluZyAoNiBwYW5lbHMpIFx1MjAxNCBJbnRlZ2VyLXRvLXJhZGljYWwgJiBjbGVhbiBpbnRlZ2VyIHJhdGlvc1xuICBbXG4gICAgeyBraW5kOiAnNDUtNDUtOTAnLCBnaXZlblNpZGU6ICdsZWdBJywgdGFyZ2V0U2lkZTogJ2h5cCcsIGdpdmVuOiB7IG51bTogNCwgcmFkOiAxLCBkZW46IDEgfSB9LFxuICAgIHsga2luZDogJzMwLTYwLTkwJywgZ2l2ZW5TaWRlOiAnbGVnQScsIHRhcmdldFNpZGU6ICdoeXAnLCBnaXZlbjogeyBudW06IDUsIHJhZDogMSwgZGVuOiAxIH0gfSxcbiAgICB7IGtpbmQ6ICczMC02MC05MCcsIGdpdmVuU2lkZTogJ2xlZ0EnLCB0YXJnZXRTaWRlOiAnbGVnQicsIGdpdmVuOiB7IG51bTogMywgcmFkOiAxLCBkZW46IDEgfSB9LFxuICAgIHsga2luZDogJzQ1LTQ1LTkwJywgZ2l2ZW5TaWRlOiAnbGVnQicsIHRhcmdldFNpZGU6ICdoeXAnLCBnaXZlbjogeyBudW06IDcsIHJhZDogMSwgZGVuOiAxIH0gfSxcbiAgICB7IGtpbmQ6ICczMC02MC05MCcsIGdpdmVuU2lkZTogJ2h5cCcsIHRhcmdldFNpZGU6ICdsZWdBJywgZ2l2ZW46IHsgbnVtOiAxMiwgcmFkOiAxLCBkZW46IDEgfSB9LFxuICAgIHsga2luZDogJzMwLTYwLTkwJywgZ2l2ZW5TaWRlOiAnaHlwJywgdGFyZ2V0U2lkZTogJ2xlZ0InLCBnaXZlbjogeyBudW06IDEwLCByYWQ6IDEsIGRlbjogMSB9IH0sXG4gICAgeyBraW5kOiAnNDUtNDUtOTAnLCBnaXZlblNpZGU6ICdsZWdBJywgdGFyZ2V0U2lkZTogJ2h5cCcsIGdpdmVuOiB7IG51bTogNiwgcmFkOiAxLCBkZW46IDEgfSB9LFxuICAgIHsga2luZDogJzMwLTYwLTkwJywgZ2l2ZW5TaWRlOiAnbGVnQScsIHRhcmdldFNpZGU6ICdsZWdCJywgZ2l2ZW46IHsgbnVtOiA4LCByYWQ6IDEsIGRlbjogMSB9IH0sXG4gIF0sXG4gIC8vIFRpZXIgMTogTWlkIFRydXNzICg2IHBhbmVscykgXHUyMDE0IFJhZGljYWwtdG8taW50ZWdlciAmIHNjYWxlZCByYWRpY2FsIGxlZ3NcbiAgW1xuICAgIHsga2luZDogJzQ1LTQ1LTkwJywgZ2l2ZW5TaWRlOiAnaHlwJywgdGFyZ2V0U2lkZTogJ2xlZ0EnLCBnaXZlbjogeyBudW06IDYsIHJhZDogMiwgZGVuOiAxIH0gfSxcbiAgICB7IGtpbmQ6ICczMC02MC05MCcsIGdpdmVuU2lkZTogJ2xlZ0InLCB0YXJnZXRTaWRlOiAnbGVnQScsIGdpdmVuOiB7IG51bTogNSwgcmFkOiAzLCBkZW46IDEgfSB9LFxuICAgIHsga2luZDogJzMwLTYwLTkwJywgZ2l2ZW5TaWRlOiAnbGVnQicsIHRhcmdldFNpZGU6ICdoeXAnLCBnaXZlbjogeyBudW06IDQsIHJhZDogMywgZGVuOiAxIH0gfSxcbiAgICB7IGtpbmQ6ICc0NS00NS05MCcsIGdpdmVuU2lkZTogJ2xlZ0EnLCB0YXJnZXRTaWRlOiAnaHlwJywgZ2l2ZW46IHsgbnVtOiAzLCByYWQ6IDIsIGRlbjogMSB9IH0sXG4gICAgeyBraW5kOiAnMzAtNjAtOTAnLCBnaXZlblNpZGU6ICdsZWdBJywgdGFyZ2V0U2lkZTogJ2xlZ0InLCBnaXZlbjogeyBudW06IDIsIHJhZDogMywgZGVuOiAxIH0gfSxcbiAgICB7IGtpbmQ6ICc0NS00NS05MCcsIGdpdmVuU2lkZTogJ2h5cCcsIHRhcmdldFNpZGU6ICdsZWdCJywgZ2l2ZW46IHsgbnVtOiA5LCByYWQ6IDIsIGRlbjogMSB9IH0sXG4gICAgeyBraW5kOiAnMzAtNjAtOTAnLCBnaXZlblNpZGU6ICdsZWdCJywgdGFyZ2V0U2lkZTogJ2h5cCcsIGdpdmVuOiB7IG51bTogNywgcmFkOiAzLCBkZW46IDEgfSB9LFxuICAgIHsga2luZDogJzQ1LTQ1LTkwJywgZ2l2ZW5TaWRlOiAnbGVnQicsIHRhcmdldFNpZGU6ICdoeXAnLCBnaXZlbjogeyBudW06IDUsIHJhZDogMiwgZGVuOiAxIH0gfSxcbiAgXSxcbiAgLy8gVGllciAyOiBVcHBlciBDcm93biAoNSBwYW5lbHMpIFx1MjAxNCBSYXRpb25hbGl6aW5nIGRlbm9taW5hdG9ycyAoY2xlYW4gaW50ZWdlciByZXN1bHRzIHdpdGggcmFkaWNhbHMpXG4gIFtcbiAgICB7IGtpbmQ6ICc0NS00NS05MCcsIGdpdmVuU2lkZTogJ2h5cCcsIHRhcmdldFNpZGU6ICdsZWdBJywgZ2l2ZW46IHsgbnVtOiA2LCByYWQ6IDEsIGRlbjogMSB9IH0sIC8vIDNcdTIyMUEyXG4gICAgeyBraW5kOiAnMzAtNjAtOTAnLCBnaXZlblNpZGU6ICdsZWdCJywgdGFyZ2V0U2lkZTogJ2xlZ0EnLCBnaXZlbjogeyBudW06IDYsIHJhZDogMSwgZGVuOiAxIH0gfSwgLy8gMlx1MjIxQTNcbiAgICB7IGtpbmQ6ICc0NS00NS05MCcsIGdpdmVuU2lkZTogJ2h5cCcsIHRhcmdldFNpZGU6ICdsZWdCJywgZ2l2ZW46IHsgbnVtOiAxMCwgcmFkOiAxLCBkZW46IDEgfSB9LCAvLyA1XHUyMjFBMlxuICAgIHsga2luZDogJzMwLTYwLTkwJywgZ2l2ZW5TaWRlOiAnbGVnQicsIHRhcmdldFNpZGU6ICdoeXAnLCBnaXZlbjogeyBudW06IDksIHJhZDogMSwgZGVuOiAxIH0gfSwgLy8gNlx1MjIxQTNcbiAgICB7IGtpbmQ6ICc0NS00NS05MCcsIGdpdmVuU2lkZTogJ2h5cCcsIHRhcmdldFNpZGU6ICdsZWdBJywgZ2l2ZW46IHsgbnVtOiA4LCByYWQ6IDEsIGRlbjogMSB9IH0sIC8vIDRcdTIyMUEyXG4gICAgeyBraW5kOiAnMzAtNjAtOTAnLCBnaXZlblNpZGU6ICdsZWdCJywgdGFyZ2V0U2lkZTogJ2xlZ0EnLCBnaXZlbjogeyBudW06IDEyLCByYWQ6IDEsIGRlbjogMSB9IH0sIC8vIDRcdTIyMUEzXG4gICAgeyBraW5kOiAnMzAtNjAtOTAnLCBnaXZlblNpZGU6ICdsZWdCJywgdGFyZ2V0U2lkZTogJ2h5cCcsIGdpdmVuOiB7IG51bTogNiwgcmFkOiAxLCBkZW46IDEgfSB9LCAvLyA0XHUyMjFBM1xuICBdLFxuICAvLyBUaWVyIDM6IEFwZXggTGFudGVybiAoMyBwYW5lbHMpIFx1MjAxNCBNYXN0ZXIgcmF0aW9uYWxpemluZyB3aXRoIGV4YWN0IGZyYWN0aW9uc1xuICBbXG4gICAgeyBraW5kOiAnNDUtNDUtOTAnLCBnaXZlblNpZGU6ICdoeXAnLCB0YXJnZXRTaWRlOiAnbGVnQScsIGdpdmVuOiB7IG51bTogNSwgcmFkOiAxLCBkZW46IDEgfSB9LCAvLyA1XHUyMjFBMiAvIDJcbiAgICB7IGtpbmQ6ICczMC02MC05MCcsIGdpdmVuU2lkZTogJ2xlZ0InLCB0YXJnZXRTaWRlOiAnbGVnQScsIGdpdmVuOiB7IG51bTogNCwgcmFkOiAxLCBkZW46IDEgfSB9LCAvLyA0XHUyMjFBMyAvIDNcbiAgICB7IGtpbmQ6ICczMC02MC05MCcsIGdpdmVuU2lkZTogJ2h5cCcsIHRhcmdldFNpZGU6ICdsZWdCJywgZ2l2ZW46IHsgbnVtOiA3LCByYWQ6IDEsIGRlbjogMSB9IH0sIC8vIDdcdTIyMUEzIC8gMlxuICAgIHsga2luZDogJzQ1LTQ1LTkwJywgZ2l2ZW5TaWRlOiAnaHlwJywgdGFyZ2V0U2lkZTogJ2xlZ0InLCBnaXZlbjogeyBudW06IDcsIHJhZDogMSwgZGVuOiAxIH0gfSwgLy8gN1x1MjIxQTIgLyAyXG4gICAgeyBraW5kOiAnMzAtNjAtOTAnLCBnaXZlblNpZGU6ICdsZWdCJywgdGFyZ2V0U2lkZTogJ2h5cCcsIGdpdmVuOiB7IG51bTogNSwgcmFkOiAxLCBkZW46IDEgfSB9LCAvLyAxMFx1MjIxQTMgLyAzXG4gICAgeyBraW5kOiAnMzAtNjAtOTAnLCBnaXZlblNpZGU6ICdsZWdCJywgdGFyZ2V0U2lkZTogJ2xlZ0EnLCBnaXZlbjogeyBudW06IDgsIHJhZDogMSwgZGVuOiAxIH0gfSwgLy8gOFx1MjIxQTMgLyAzXG4gIF0sXG5dO1xuXG5mdW5jdGlvbiBtdWxiZXJyeTMyKHNlZWQ6IG51bWJlcik6ICgpID0+IG51bWJlciB7XG4gIGxldCBhID0gc2VlZCA+Pj4gMDtcbiAgcmV0dXJuICgpID0+IHtcbiAgICBhIHw9IDA7XG4gICAgYSA9IChhICsgMHg2ZDJiNzlmNSkgfCAwO1xuICAgIGxldCB0ID0gTWF0aC5pbXVsKGEgXiAoYSA+Pj4gMTUpLCAxIHwgYSk7XG4gICAgdCA9ICh0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIDYxIHwgdCkpIF4gdDtcbiAgICByZXR1cm4gKCh0IF4gKHQgPj4+IDE0KSkgPj4+IDApIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlUHJvYmxlbXNGb3JUaWVyKFxuICB0aWVySW5kZXg6IG51bWJlcixcbiAgY291bnQ6IG51bWJlcixcbiAgc2VlZDogbnVtYmVyXG4pOiBUcmlhbmdsZVByb2JsZW1bXSB7XG4gIGNvbnN0IHBvb2wgPSBbLi4uVElFUl9QT09MU1tNYXRoLm1pbih0aWVySW5kZXgsIFRJRVJfUE9PTFMubGVuZ3RoIC0gMSldXTtcbiAgY29uc3QgcmFuZCA9IG11bGJlcnJ5MzIoc2VlZCArIHRpZXJJbmRleCAqIDk5Nyk7XG5cbiAgLy8gRmlzaGVyLVlhdGVzIHNodWZmbGVcbiAgZm9yIChsZXQgaSA9IHBvb2wubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKHJhbmQoKSAqIChpICsgMSkpO1xuICAgIFtwb29sW2ldLCBwb29sW2pdXSA9IFtwb29sW2pdLCBwb29sW2ldXTtcbiAgfVxuXG4gIGNvbnN0IHJlc3VsdHM6IFRyaWFuZ2xlUHJvYmxlbVtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgIGNvbnN0IHRwbCA9IHBvb2xbaSAlIHBvb2wubGVuZ3RoXTtcbiAgICBjb25zdCBhbnN3ZXJFeHByID0gc29sdmVTcGVjaWFsUmlnaHRUcmlhbmdsZShcbiAgICAgIHRwbC5raW5kLFxuICAgICAgdHBsLmdpdmVuU2lkZSxcbiAgICAgIHRwbC50YXJnZXRTaWRlLFxuICAgICAgdHBsLmdpdmVuXG4gICAgKTtcbiAgICBjb25zdCB0YXJnZXROYW1lID0gc2lkZURpc3BsYXlOYW1lKHRwbC5raW5kLCB0cGwudGFyZ2V0U2lkZSk7XG4gICAgcmVzdWx0cy5wdXNoKHtcbiAgICAgIGlkOiBgdCR7dGllckluZGV4fV9wJHtpfV8ke3NlZWR9YCxcbiAgICAgIHRpZXJJbmRleCxcbiAgICAgIGtpbmQ6IHRwbC5raW5kLFxuICAgICAgZ2l2ZW5TaWRlOiB0cGwuZ2l2ZW5TaWRlLFxuICAgICAgdGFyZ2V0U2lkZTogdHBsLnRhcmdldFNpZGUsXG4gICAgICBnaXZlbkV4cHI6IHNpbXBsaWZ5UmFkaWNhbCh0cGwuZ2l2ZW4pLFxuICAgICAgYW5zd2VyRXhwcixcbiAgICAgIHByb21wdFRleHQ6IGBGaW5kIGV4YWN0ICR7dGFyZ2V0TmFtZX0gKD8pYCxcbiAgICAgIGZsaXBYOiBpICUgMiA9PT0gMSxcbiAgICB9KTtcbiAgfVxuICByZXR1cm4gcmVzdWx0cztcbn1cbiIsICJpbXBvcnQgeyBEb21lUGFuZWxTbG90LCBHbGFzc1NraW5EZWYsIEdsYXNzU2tpbklkLCBTYXZlRGF0YSwgVGllckRlZiB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZm9ybWF0UmFkaWNhbFRleHQsIGdlbmVyYXRlUHJvYmxlbXNGb3JUaWVyIH0gZnJvbSAnLi9tYXRoL3RyaWFuZ2xlcyc7XG5cbmV4cG9ydCBjb25zdCBUSUVSUzogVGllckRlZltdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJzEgXHUyMDIyIEJBU0UgUklORycsXG4gICAgc2hvcnROYW1lOiAnQmFzZSBSaW5nJyxcbiAgICBwYW5lbENvdW50OiA2LFxuICAgIHN1YnRpdGxlOiAnSW50ZWdlci10by1SYWRpY2FsIEZvdW5kYXRpb25zJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICcyIFx1MjAyMiBNSUQgVFJVU1MnLFxuICAgIHNob3J0TmFtZTogJ01pZCBUcnVzcycsXG4gICAgcGFuZWxDb3VudDogNixcbiAgICBzdWJ0aXRsZTogJ1JhZGljYWwtdG8tSW50ZWdlciBTY2FsaW5nJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICczIFx1MjAyMiBVUFBFUiBDUk9XTicsXG4gICAgc2hvcnROYW1lOiAnVXBwZXIgQ3Jvd24nLFxuICAgIHBhbmVsQ291bnQ6IDYsXG4gICAgc3VidGl0bGU6ICdSYXRpb25hbGl6aW5nIERlbm9taW5hdG9ycycsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBuYW1lOiAnNCBcdTIwMjIgQVBFWCBMQU5URVJOJyxcbiAgICBzaG9ydE5hbWU6ICdBcGV4IExhbnRlcm4nLFxuICAgIHBhbmVsQ291bnQ6IDMsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXIgRXhhY3QgRnJhY3Rpb25zJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTEFTU19TS0lOUzogUmVjb3JkPEdsYXNzU2tpbklkLCBHbGFzc1NraW5EZWY+ID0ge1xuICBjeWFuOiB7XG4gICAgaWQ6ICdjeWFuJyxcbiAgICBuYW1lOiAnQmx1ZXByaW50IEN5YW4nLFxuICAgIHNob3J0TmFtZTogJ0N5YW4nLFxuICAgIHVubG9ja1JlcXVpcmVtZW50OiAnRGVmYXVsdCBBcmNoaXRlY3R1cmFsIEdsYXNzJyxcbiAgICByZXF1aXJlZFByaXN0aW5lVGllcnM6IDAsXG4gICAgZmlsbFRvcDogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ0KScsXG4gICAgZmlsbEJvdHRvbTogJ3JnYmEoMTQsIDExNiwgMTQ0LCAwLjI0KScsXG4gICAgc3Ryb2tlOiAnIzdkZDNmYycsXG4gICAgZ2xvdzogJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjY1KScsXG4gICAgYWNjZW50OiAnI2ZiYmYyNCcsXG4gICAgZG90Q29sb3I6ICcjMzhiZGY4JyxcbiAgfSxcbiAgc2FwcGhpcmU6IHtcbiAgICBpZDogJ3NhcHBoaXJlJyxcbiAgICBuYW1lOiAnU2FwcGhpcmUgUHJpc20nLFxuICAgIHNob3J0TmFtZTogJ1NhcHBoaXJlJyxcbiAgICB1bmxvY2tSZXF1aXJlbWVudDogJ0NvbXBsZXRlIDEgUHJpc3RpbmUgVGllcicsXG4gICAgcmVxdWlyZWRQcmlzdGluZVRpZXJzOiAxLFxuICAgIGZpbGxUb3A6ICdyZ2JhKDk5LCAxMDIsIDI0MSwgMC41MCknLFxuICAgIGZpbGxCb3R0b206ICdyZ2JhKDMwLCA2NCwgMTc1LCAwLjI4KScsXG4gICAgc3Ryb2tlOiAnI2E1YjRmYycsXG4gICAgZ2xvdzogJ3JnYmEoMTI5LCAxNDAsIDI0OCwgMC43MiknLFxuICAgIGFjY2VudDogJyMzOGJkZjgnLFxuICAgIGRvdENvbG9yOiAnIzgxOGNmOCcsXG4gIH0sXG4gIHNvbGFyOiB7XG4gICAgaWQ6ICdzb2xhcicsXG4gICAgbmFtZTogJ1NvbGFyIEdvbGQnLFxuICAgIHNob3J0TmFtZTogJ1NvbGFyJyxcbiAgICB1bmxvY2tSZXF1aXJlbWVudDogJ0NvbXBsZXRlIDIgUHJpc3RpbmUgVGllcnMnLFxuICAgIHJlcXVpcmVkUHJpc3RpbmVUaWVyczogMixcbiAgICBmaWxsVG9wOiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNDgpJyxcbiAgICBmaWxsQm90dG9tOiAncmdiYSgxODAsIDgzLCA5LCAwLjI1KScsXG4gICAgc3Ryb2tlOiAnI2ZkZTY4YScsXG4gICAgZ2xvdzogJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjcyKScsXG4gICAgYWNjZW50OiAnI2ZlZjA4YScsXG4gICAgZG90Q29sb3I6ICcjZmJiZjI0JyxcbiAgfSxcbiAgYXVyb3JhOiB7XG4gICAgaWQ6ICdhdXJvcmEnLFxuICAgIG5hbWU6ICdBdXJvcmEgUXVhcnR6JyxcbiAgICBzaG9ydE5hbWU6ICdBdXJvcmEnLFxuICAgIHVubG9ja1JlcXVpcmVtZW50OiAnQ29tcGxldGUgMyBQcmlzdGluZSBUaWVycycsXG4gICAgcmVxdWlyZWRQcmlzdGluZVRpZXJzOiAzLFxuICAgIGZpbGxUb3A6ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC40OCknLFxuICAgIGZpbGxCb3R0b206ICdyZ2JhKDE2OCwgODUsIDI0NywgMC4yOCknLFxuICAgIHN0cm9rZTogJyM5OWY2ZTQnLFxuICAgIGdsb3c6ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC43NSknLFxuICAgIGFjY2VudDogJyNlODc5ZjknLFxuICAgIGRvdENvbG9yOiAnIzJkZDRiZicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xBU1NfU0tJTl9PUkRFUjogR2xhc3NTa2luSWRbXSA9IFsnY3lhbicsICdzYXBwaGlyZScsICdzb2xhcicsICdhdXJvcmEnXTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgcHJpc3RpbmVUaWVyc1RvdGFsOiAwLFxuICB1bmxvY2tlZFNraW5zOiBbJ2N5YW4nXSxcbiAgc2VsZWN0ZWRTa2luOiAnY3lhbicsXG4gIGRvbWVzQ29tcGxldGVkOiAwLFxufTtcblxuaW50ZXJmYWNlIFZlYzIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBCdWlsZHMgMjEgaW50ZXJsb2NraW5nIHRyaWFuZ3VsYXIgcGFuZWxzIGFjcm9zcyA0IGFzY2VuZGluZyBnZW9kZXNpYyBkb21lIHRpZXJzOlxuICogUm93IDAgKGJhc2UpIC0+IFJvdyAxOiA2IHBhbmVscyAoVGllciAwKVxuICogUm93IDEgLT4gUm93IDI6IDYgcGFuZWxzIChUaWVyIDEpXG4gKiBSb3cgMiAtPiBSb3cgMzogNiBwYW5lbHMgKFRpZXIgMilcbiAqIFJvdyAzIC0+IEFwZXggKDAsIDEpOiAzIHBhbmVscyAoVGllciAzKVxuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGREb21lU2xvdHMoc2VlZDogbnVtYmVyLCBhY3RpdmVTa2luOiBHbGFzc1NraW5JZCk6IERvbWVQYW5lbFNsb3RbXSB7XG4gIGNvbnN0IHJvd3M6IFZlYzJbXVtdID0gW1xuICAgIC8vIFJvdyAwOiBCYXNlIHJpbmcgKHkgPSAwKVxuICAgIFtcbiAgICAgIHsgeDogLTEuMCwgeTogMC4wIH0sXG4gICAgICB7IHg6IC0wLjM0LCB5OiAwLjAgfSxcbiAgICAgIHsgeDogMC4zNCwgeTogMC4wIH0sXG4gICAgICB7IHg6IDEuMCwgeTogMC4wIH0sXG4gICAgXSxcbiAgICAvLyBSb3cgMTogTG93ZXItbWlkIGFyY1xuICAgIFtcbiAgICAgIHsgeDogLTAuOTMsIHk6IDAuMzEgfSxcbiAgICAgIHsgeDogLTAuMzEsIHk6IDAuMzQgfSxcbiAgICAgIHsgeDogMC4zMSwgeTogMC4zNCB9LFxuICAgICAgeyB4OiAwLjkzLCB5OiAwLjMxIH0sXG4gICAgXSxcbiAgICAvLyBSb3cgMjogVXBwZXItbWlkIGFyY1xuICAgIFtcbiAgICAgIHsgeDogLTAuNzYsIHk6IDAuNjAgfSxcbiAgICAgIHsgeDogLTAuMjUsIHk6IDAuNjQgfSxcbiAgICAgIHsgeDogMC4yNSwgeTogMC42NCB9LFxuICAgICAgeyB4OiAwLjc2LCB5OiAwLjYwIH0sXG4gICAgXSxcbiAgICAvLyBSb3cgMzogQ3Jvd24gcmluZ1xuICAgIFtcbiAgICAgIHsgeDogLTAuNDcsIHk6IDAuODMgfSxcbiAgICAgIHsgeDogLTAuMTUsIHk6IDAuODYgfSxcbiAgICAgIHsgeDogMC4xNSwgeTogMC44NiB9LFxuICAgICAgeyB4OiAwLjQ3LCB5OiAwLjgzIH0sXG4gICAgXSxcbiAgXTtcblxuICBjb25zdCBhcGV4OiBWZWMyID0geyB4OiAwLjAsIHk6IDEuMCB9O1xuXG4gIGNvbnN0IHRpZXJUcmlhbmdsZXM6IEFycmF5PHsgdGllckluZGV4OiBudW1iZXI7IHYwOiBWZWMyOyB2MTogVmVjMjsgdjI6IFZlYzIgfT4gPSBbXTtcblxuICAvLyBUaWVycyAwLCAxLCAyOiBlYWNoIGNvbm5lY3RzIHJvd3NbdF0gdG8gcm93c1t0ICsgMV0gd2l0aCAzIHF1YWRzIC0+IDYgc3ltbWV0cmljIHRyaWFuZ2xlc1xuICBmb3IgKGxldCB0ID0gMDsgdCA8IDM7IHQrKykge1xuICAgIGNvbnN0IGJvdCA9IHJvd3NbdF07XG4gICAgY29uc3QgdG9wID0gcm93c1t0ICsgMV07XG4gICAgLy8gTGVmdCBxdWFkIChjb2wgMCk6IGRpYWdvbmFsIGJvdHRvbS1sZWZ0IHRvIHRvcC1yaWdodFxuICAgIHRpZXJUcmlhbmdsZXMucHVzaCh7IHRpZXJJbmRleDogdCwgdjA6IGJvdFswXSwgdjE6IGJvdFsxXSwgdjI6IHRvcFsxXSB9KTtcbiAgICB0aWVyVHJpYW5nbGVzLnB1c2goeyB0aWVySW5kZXg6IHQsIHYwOiBib3RbMF0sIHYxOiB0b3BbMV0sIHYyOiB0b3BbMF0gfSk7XG4gICAgLy8gQ2VudGVyIHF1YWQgKGNvbCAxKTogYWx0ZXJuYXRpbmcgZGlhZ29uYWwgcGVyIHRpZXIgZm9yIGdlb2Rlc2ljIHRydXNzIGZlZWxcbiAgICBpZiAodCAlIDIgPT09IDApIHtcbiAgICAgIHRpZXJUcmlhbmdsZXMucHVzaCh7IHRpZXJJbmRleDogdCwgdjA6IGJvdFsxXSwgdjE6IGJvdFsyXSwgdjI6IHRvcFsyXSB9KTtcbiAgICAgIHRpZXJUcmlhbmdsZXMucHVzaCh7IHRpZXJJbmRleDogdCwgdjA6IGJvdFsxXSwgdjE6IHRvcFsyXSwgdjI6IHRvcFsxXSB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGllclRyaWFuZ2xlcy5wdXNoKHsgdGllckluZGV4OiB0LCB2MDogYm90WzFdLCB2MTogYm90WzJdLCB2MjogdG9wWzFdIH0pO1xuICAgICAgdGllclRyaWFuZ2xlcy5wdXNoKHsgdGllckluZGV4OiB0LCB2MDogYm90WzJdLCB2MTogdG9wWzJdLCB2MjogdG9wWzFdIH0pO1xuICAgIH1cbiAgICAvLyBSaWdodCBxdWFkIChjb2wgMik6IGRpYWdvbmFsIGJvdHRvbS1yaWdodCB0byB0b3AtbGVmdCAobWlycm9ycyBsZWZ0IHF1YWQpXG4gICAgdGllclRyaWFuZ2xlcy5wdXNoKHsgdGllckluZGV4OiB0LCB2MDogYm90WzJdLCB2MTogYm90WzNdLCB2MjogdG9wWzJdIH0pO1xuICAgIHRpZXJUcmlhbmdsZXMucHVzaCh7IHRpZXJJbmRleDogdCwgdjA6IGJvdFszXSwgdjE6IHRvcFszXSwgdjI6IHRvcFsyXSB9KTtcbiAgfVxuXG4gIC8vIFRpZXIgMzogQXBleCBMYW50ZXJuICgzIHRyaWFuZ2xlcyBtZWV0aW5nIGF0IHRoZSBzaW5nbGUgbHVtaW5vdXMgYXBleCEpXG4gIGNvbnN0IGNyb3duID0gcm93c1szXTtcbiAgdGllclRyaWFuZ2xlcy5wdXNoKHsgdGllckluZGV4OiAzLCB2MDogY3Jvd25bMF0sIHYxOiBjcm93blsxXSwgdjI6IGFwZXggfSk7XG4gIHRpZXJUcmlhbmdsZXMucHVzaCh7IHRpZXJJbmRleDogMywgdjA6IGNyb3duWzJdLCB2MTogY3Jvd25bM10sIHYyOiBhcGV4IH0pO1xuICAvLyBGaW5hbCBwYW5lbCBpcyB0aGUgY2VudGVyIEFwZXggS2V5c3RvbmUhXG4gIHRpZXJUcmlhbmdsZXMucHVzaCh7IHRpZXJJbmRleDogMywgdjA6IGNyb3duWzFdLCB2MTogY3Jvd25bMl0sIHYyOiBhcGV4IH0pO1xuXG4gIGNvbnN0IHRpZXJQcm9ibGVtcyA9IFRJRVJTLm1hcCgodGllcikgPT5cbiAgICBnZW5lcmF0ZVByb2JsZW1zRm9yVGllcih0aWVyLmluZGV4LCB0aWVyLnBhbmVsQ291bnQsIHNlZWQpXG4gICk7XG4gIGNvbnN0IHRpZXJDdXJzb3IgPSBbMCwgMCwgMCwgMF07XG5cbiAgcmV0dXJuIHRpZXJUcmlhbmdsZXMubWFwKCh0cmksIGlkeCkgPT4ge1xuICAgIGNvbnN0IHBJZHggPSB0aWVyQ3Vyc29yW3RyaS50aWVySW5kZXhdKys7XG4gICAgY29uc3QgcHJvYmxlbSA9IHRpZXJQcm9ibGVtc1t0cmkudGllckluZGV4XVtwSWR4XTtcbiAgICByZXR1cm4ge1xuICAgICAgaW5kZXg6IGlkeCxcbiAgICAgIHRpZXJJbmRleDogdHJpLnRpZXJJbmRleCxcbiAgICAgIHYwOiB0cmkudjAsXG4gICAgICB2MTogdHJpLnYxLFxuICAgICAgdjI6IHRyaS52MixcbiAgICAgIHN0YXR1czogaWR4ID09PSAwID8gJ2FjdGl2ZScgOiAnbG9ja2VkJyxcbiAgICAgIHByb2JsZW0sXG4gICAgICBza2luSWQ6IGFjdGl2ZVNraW4sXG4gICAgICBpbnN0YWxsQW5pbTogMCxcbiAgICAgIHNoaW1tZXJQaGFzZTogaWR4ICogMC40NSxcbiAgICAgIGRyaWZ0QW1vdW50OiAwLFxuICAgICAgd29iYmxlQW1wOiAwLFxuICAgICAgd29iYmxlUGhhc2U6IGlkeCAqIDEuMTcsXG4gICAgICBjcmFja1NlZWQ6IChpZHggKyAxKSAqIDM3LFxuICAgICAgc3VibWl0dGVkTGFiZWw6ICcnLFxuICAgICAgZXhhY3RMYWJlbDogZm9ybWF0UmFkaWNhbFRleHQocHJvYmxlbS5hbnN3ZXJFeHByKSxcbiAgICB9O1xuICB9KTtcbn1cbiIsICJpbXBvcnQgeyBHTEFTU19TS0lOUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBmb3JtYXRSYWRpY2FsVGV4dCB9IGZyb20gJy4uL21hdGgvdHJpYW5nbGVzJztcbmltcG9ydCB7IERvbWVQYW5lbFNsb3QsIEdsYXNzU2tpbklkLCBTY3JlZW5TdGF0ZSwgVHJpYW5nbGVQcm9ibGVtIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2hhcGU6ICdkaWFtb25kJyB8ICdzaGFyZCcgfCAncmluZyc7XG4gIHJvdDogbnVtYmVyO1xuICB2cm90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50TW90ZSB7XG4gIHg6IG51bWJlcjsgLy8gMC4uMVxuICB5OiBudW1iZXI7IC8vIDAuLjFcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlckNvbnRleHRTdGF0ZSB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gIHNsb3RzOiBEb21lUGFuZWxTbG90W107XG4gIGFjdGl2ZUluZGV4OiBudW1iZXI7XG4gIHN0cmVzczogbnVtYmVyOyAvLyAwLi4xMDBcbiAgc2VsZWN0ZWRTa2luOiBHbGFzc1NraW5JZDtcbiAgdGltZTogbnVtYmVyO1xuICBzaGFrZVRpbWU6IG51bWJlcjtcbiAgc2hha2VNYWc6IG51bWJlcjtcbiAgbGFzdEN1dEZsYXNoOiBudW1iZXI7IC8vIDAuLjFcbiAgbGFzdEN1dEV4YWN0OiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgRG9tZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBtb3RlczogQW1iaWVudE1vdGVbXSA9IFtdO1xuXG4gIC8vIENhY2hlZCBkb21lIHZpZXdwb3J0IHRyYW5zZm9ybSBmb3IgcGFydGljbGUgYnVyc3RzXG4gIHByaXZhdGUgZG9tZU9yaWdpblggPSA0MjA7XG4gIHByaXZhdGUgZG9tZU9yaWdpblkgPSA1NjA7XG4gIHByaXZhdGUgZG9tZVJhZGl1c1ggPSAyODA7XG4gIHByaXZhdGUgZG9tZVJhZGl1c1kgPSAzNDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltYWdlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ibHVlcHJpbnRfZG9tZV9iZy5wbmcnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICBzcGVlZDogMC4wMDggKyBNYXRoLnJhbmRvbSgpICogMC4wMTUsXG4gICAgICAgIHNpemU6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjEyICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gIH1cblxuICBwcml2YXRlIGRvbWVUb1NjcmVlbihueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5kb21lT3JpZ2luWCArIG54ICogdGhpcy5kb21lUmFkaXVzWCxcbiAgICAgIHk6IHRoaXMuZG9tZU9yaWdpblkgLSBueSAqIHRoaXMuZG9tZVJhZGl1c1ksXG4gICAgfTtcbiAgfVxuXG4gIGdldEFjdGl2ZVBhbmVsU2NyZWVuUG9zKHNsb3Q6IERvbWVQYW5lbFNsb3QgfCB1bmRlZmluZWQpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGlmICghc2xvdCkgcmV0dXJuIHsgeDogdGhpcy5kb21lT3JpZ2luWCwgeTogdGhpcy5kb21lT3JpZ2luWSAtIHRoaXMuZG9tZVJhZGl1c1kgKiAwLjUgfTtcbiAgICBjb25zdCBjeCA9IChzbG90LnYwLnggKyBzbG90LnYxLnggKyBzbG90LnYyLngpIC8gMztcbiAgICBjb25zdCBjeSA9IChzbG90LnYwLnkgKyBzbG90LnYxLnkgKyBzbG90LnYyLnkpIC8gMztcbiAgICByZXR1cm4gdGhpcy5kb21lVG9TY3JlZW4oY3gsIGN5KTtcbiAgfVxuXG4gIHNwYXduRXhhY3RCdXJzdChzbG90OiBEb21lUGFuZWxTbG90KTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRBY3RpdmVQYW5lbFNjcmVlblBvcyhzbG90KTtcbiAgICBjb25zdCBza2luID0gR0xBU1NfU0tJTlNbc2xvdC5za2luSWRdO1xuXG4gICAgLy8gRXhwYW5kaW5nIGNyeXN0YWxsaW5lIHJlZnJhY3Rpb24gcmluZ1xuICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgeDogcG9zLngsXG4gICAgICB5OiBwb3MueSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICBzaXplOiAxNixcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuNTgsXG4gICAgICBjb2xvcjogc2tpbi5hY2NlbnQsXG4gICAgICBzaGFwZTogJ3JpbmcnLFxuICAgICAgcm90OiAwLFxuICAgICAgdnJvdDogMCxcbiAgICB9KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAyNCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGQgPSA1NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogcG9zLngsXG4gICAgICAgIHk6IHBvcy55LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAyMCxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyBza2luLmFjY2VudCA6IHNraW4uc3Ryb2tlLFxuICAgICAgICBzaGFwZTogJ2RpYW1vbmQnLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgc3Bhd25EcmlmdEJ1cnN0KHNsb3Q6IERvbWVQYW5lbFNsb3QpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldEFjdGl2ZVBhbmVsU2NyZWVuUG9zKHNsb3QpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogMTIwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHBvcy54LFxuICAgICAgICB5OiBwb3MueSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkICsgMzUsXG4gICAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/ICcjZjg3MTcxJyA6ICcjZmI5MjNjJyxcbiAgICAgICAgc2hhcGU6ICdzaGFyZCcsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgIHZyb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzcGF3bkFwZXhDZWxlYnJhdGlvbihza2luSWQ6IEdsYXNzU2tpbklkKTogdm9pZCB7XG4gICAgY29uc3QgdG9wID0gdGhpcy5kb21lVG9TY3JlZW4oMCwgMS4wKTtcbiAgICBjb25zdCBza2luID0gR0xBU1NfU0tJTlNbc2tpbklkXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU1OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDIzMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB0b3AueCxcbiAgICAgICAgeTogdG9wLnksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDQ1LFxuICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDcsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyBza2luLmFjY2VudCA6IHNraW4uc3Ryb2tlLFxuICAgICAgICBzaGFwZTogJ2RpYW1vbmQnLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueSAtPSBtLnNwZWVkICogZHQ7XG4gICAgICBpZiAobS55IDwgLTAuMDIpIHtcbiAgICAgICAgbS55ID0gMS4wMjtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAocC5zaGFwZSA9PT0gJ3JpbmcnKSB7XG4gICAgICAgIHAuc2l6ZSArPSAxODAgKiBkdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHAudnkgKz0gKHAuc2hhcGUgPT09ICdzaGFyZCcgPyAyNDAgOiA0NSkgKiBkdDtcbiAgICAgICAgcC52eCAqPSAwLjk4NTtcbiAgICAgICAgcC5yb3QgKz0gcC52cm90ICogZHQ7XG4gICAgICB9XG4gICAgICBwLmFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQoc2NyZWVuOiBTY3JlZW5TdGF0ZSk6IHtcbiAgICBsb3VwZUJveDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB8IG51bGw7XG4gIH0ge1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuXG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gQ2VudGVyIHRoZSBkb21lIG1hamVzdGljYWxseSBiZWhpbmQgdGhlIHRpdGxlIG92ZXJsYXlcbiAgICAgIGNvbnN0IHJ4ID0gTWF0aC5taW4odyAqIDAuMzgsIGggKiAwLjU1LCAzNjApO1xuICAgICAgdGhpcy5kb21lUmFkaXVzWCA9IHJ4O1xuICAgICAgdGhpcy5kb21lUmFkaXVzWSA9IHJ4ICogMS4wNjtcbiAgICAgIHRoaXMuZG9tZU9yaWdpblggPSB3ICogMC41O1xuICAgICAgdGhpcy5kb21lT3JpZ2luWSA9IE1hdGgubWluKGggKiAwLjg4LCBoICogMC41ICsgdGhpcy5kb21lUmFkaXVzWSAqIDAuNTIpO1xuICAgICAgcmV0dXJuIHsgbG91cGVCb3g6IG51bGwgfTtcbiAgICB9XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgLy8gUG9ydHJhaXQgcGhvbmU6IHRvcCBIVUQgKH43NHB4KSwgZG9tZSArIGxvdXBlIGluIHVwcGVyIGhhbGYsIGN1dHRlciBkb2NrIGluIGJvdHRvbSB+NDQlXG4gICAgICBjb25zdCB0b3BTYWZlID0gODI7XG4gICAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMDAsIGggKiAwLjQ4IC0gdG9wU2FmZSk7XG4gICAgICBjb25zdCBsb3VwZVcgPSBNYXRoLm1pbih3ICogMC40MiwgMTg1KTtcbiAgICAgIGNvbnN0IGxvdXBlSCA9IE1hdGgubWluKGF2YWlsSCAqIDAuODgsIDE3MCk7XG4gICAgICBjb25zdCBkb21lVyA9IHcgLSBsb3VwZVcgLSAzMjtcbiAgICAgIGNvbnN0IHJ4ID0gTWF0aC5taW4oZG9tZVcgKiAwLjQ4LCBhdmFpbEggKiAwLjcyLCAxNjUpO1xuICAgICAgdGhpcy5kb21lUmFkaXVzWCA9IE1hdGgubWF4KDg1LCByeCk7XG4gICAgICB0aGlzLmRvbWVSYWRpdXNZID0gdGhpcy5kb21lUmFkaXVzWCAqIDEuMDI7XG4gICAgICB0aGlzLmRvbWVPcmlnaW5YID0gMTYgKyBkb21lVyAqIDAuNTtcbiAgICAgIHRoaXMuZG9tZU9yaWdpblkgPSB0b3BTYWZlICsgYXZhaWxIICogMC45NDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGxvdXBlQm94OiB7XG4gICAgICAgICAgeDogdyAtIGxvdXBlVyAtIDE0LFxuICAgICAgICAgIHk6IHRvcFNhZmUgKyBNYXRoLm1heCg2LCAoYXZhaWxIIC0gbG91cGVIKSAqIDAuNDUpLFxuICAgICAgICAgIHc6IGxvdXBlVyxcbiAgICAgICAgICBoOiBsb3VwZUgsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIERlc2t0b3AgJiBsYW5kc2NhcGUgcGhvbmU6IHRvcCBIVUQgKH42OHB4KSwgY3V0dGVyIGRvY2sgb24gcmlnaHQgKH4zMDBweCBvbiBkZXNrdG9wLCB+MjU1cHggb24gbmFycm93L3Bob25lKVxuICAgIGNvbnN0IGlzQ29tcGFjdExhbmRzY2FwZSA9IGggPCA0ODAgfHwgdyA8IDkwMDtcbiAgICBjb25zdCBkb2NrVyA9IGlzQ29tcGFjdExhbmRzY2FwZSA/IE1hdGgubWluKDI3MCwgdyAqIDAuMzQpIDogTWF0aC5taW4oMzI4LCB3ICogMC4yOCk7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzQ29tcGFjdExhbmRzY2FwZSA/IDU4IDogNzQ7XG4gICAgY29uc3Qgc3RhZ2VXID0gTWF0aC5tYXgoMzAwLCB3IC0gZG9ja1cgLSAyNCk7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMjIwLCBoIC0gdG9wU2FmZSAtIDE4KTtcblxuICAgIC8vIFNwbGl0IHN0YWdlIGNsZWFubHk6IEJsdWVwcmludCBMb3VwZSBvbiBsZWZ0LCBHZW9kZXNpYyBEb21lIGluIGNlbnRlci1yaWdodCBvZiBzdGFnZVxuICAgIGNvbnN0IGxvdXBlVyA9IGlzQ29tcGFjdExhbmRzY2FwZVxuICAgICAgPyBNYXRoLm1pbihzdGFnZVcgKiAwLjQsIDIxMClcbiAgICAgIDogTWF0aC5taW4oc3RhZ2VXICogMC4zNiwgMjkwKTtcbiAgICBjb25zdCBsb3VwZUggPSBpc0NvbXBhY3RMYW5kc2NhcGVcbiAgICAgID8gTWF0aC5taW4oc3RhZ2VIICogMC44MiwgMjIwKVxuICAgICAgOiBNYXRoLm1pbihzdGFnZUggKiAwLjY2LCAzMjApO1xuXG4gICAgY29uc3QgZG9tZUFyZWFYID0gbG91cGVXICsgMjg7XG4gICAgY29uc3QgZG9tZUFyZWFXID0gTWF0aC5tYXgoMjAwLCBzdGFnZVcgLSBkb21lQXJlYVgpO1xuXG4gICAgY29uc3QgcnggPSBNYXRoLm1pbihkb21lQXJlYVcgKiAwLjQ2LCBzdGFnZUggKiAwLjYyLCAzMTApO1xuICAgIHRoaXMuZG9tZVJhZGl1c1ggPSBNYXRoLm1heCgxMDUsIHJ4KTtcbiAgICB0aGlzLmRvbWVSYWRpdXNZID0gTWF0aC5taW4oc3RhZ2VIICogMC44NCwgdGhpcy5kb21lUmFkaXVzWCAqIDEuMDgpO1xuICAgIHRoaXMuZG9tZU9yaWdpblggPSBkb21lQXJlYVggKyBkb21lQXJlYVcgKiAwLjU7XG4gICAgdGhpcy5kb21lT3JpZ2luWSA9IHRvcFNhZmUgKyBzdGFnZUggKiAwLjkyO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGxvdXBlQm94OiB7XG4gICAgICAgIHg6IDE4LFxuICAgICAgICB5OiB0b3BTYWZlICsgTWF0aC5tYXgoOCwgKHN0YWdlSCAtIGxvdXBlSCkgKiAwLjQ4KSxcbiAgICAgICAgdzogbG91cGVXLFxuICAgICAgICBoOiBsb3VwZUgsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyBTY3JlZW4gbWljcm8tc2hha2Ugb24gc3RydWN0dXJhbCBkcmlmdFxuICAgIGlmIChzdGF0ZS5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICBjb25zdCBzeCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHN0YXRlLnNoYWtlTWFnO1xuICAgICAgY29uc3Qgc3kgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBzdGF0ZS5zaGFrZU1hZztcbiAgICAgIGN0eC50cmFuc2xhdGUoc3gsIHN5KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdCYWNrZ3JvdW5kKGN0eCwgc3RhdGUudGltZSk7XG4gICAgY29uc3QgeyBsb3VwZUJveCB9ID0gdGhpcy5jb21wdXRlTGF5b3V0KHN0YXRlLnNjcmVlbik7XG5cbiAgICB0aGlzLmRyYXdEb21lQmFja2Ryb3BHdWlkZXMoY3R4LCBzdGF0ZSk7XG4gICAgdGhpcy5kcmF3RG9tZVBhbmVscyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdBcGV4QmVhY29uKGN0eCwgc3RhdGUpO1xuXG4gICAgaWYgKGxvdXBlQm94ICYmIHN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgY29uc3QgYWN0aXZlU2xvdCA9IHN0YXRlLnNsb3RzW3N0YXRlLmFjdGl2ZUluZGV4XTtcbiAgICAgIGlmIChhY3RpdmVTbG90KSB7XG4gICAgICAgIHRoaXMuZHJhd0JsdWVwcmludExvdXBlKGN0eCwgbG91cGVCb3gsIGFjdGl2ZVNsb3QucHJvYmxlbSwgc3RhdGUudGltZSwgc3RhdGUuc2VsZWN0ZWRTa2luKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoY3R4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZ3JvdW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBpZiAodGhpcy5iZ1JlYWR5ICYmIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltYWdlLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdyAvIGg7XG4gICAgICBsZXQgZHcgPSB3O1xuICAgICAgbGV0IGRoID0gaDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZGggPSB3IC8gaW1nQXNwZWN0O1xuICAgICAgICBkeSA9IChoIC0gZGgpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHcgPSBoICogaW1nQXNwZWN0O1xuICAgICAgICBkeCA9ICh3IC0gZHcpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICAgIC8vIFN1YnRsZSBhcmNoaXRlY3R1cmFsIG5hdnkgdmVpbCBzbyBnbG93aW5nIGxpbmVzIGFsd2F5cyBwb3BcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2LCAxNCwgMjgsIDAuMzYpJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC44NSwgNDAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC44KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMGYyOTRhJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzA5MTcyYycpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNDBiMTYnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBmbG9hdGluZyBhcmNoaXRlY3R1cmFsIGJsdWVwcmludCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCBteCA9IG0ueCAqIHcgKyBNYXRoLnNpbih0aW1lICogMC43ICsgbS5waGFzZSkgKiAxMDtcbiAgICAgIGNvbnN0IG15ID0gbS55ICogaDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxMjUsIDIxMSwgMjUyLCAke20uYWxwaGF9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG14LCBteSwgbS5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RvbWVCYWNrZHJvcEd1aWRlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IG94ID0gdGhpcy5kb21lT3JpZ2luWDtcbiAgICBjb25zdCBveSA9IHRoaXMuZG9tZU9yaWdpblk7XG4gICAgY29uc3QgcnggPSB0aGlzLmRvbWVSYWRpdXNYO1xuICAgIGNvbnN0IHJ5ID0gdGhpcy5kb21lUmFkaXVzWTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBTdWJ0bGUgbHVtaW5vdXMgZmxvb3IgLyBmb3VuZGF0aW9uIHBsaW50aCB1bmRlciB0aGUgZ2VvZGVzaWMgZG9tZVxuICAgIGNvbnN0IHBsaW50aEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQob3ggLSByeCAqIDEuMTIsIG95LCBveCArIHJ4ICogMS4xMiwgb3kpO1xuICAgIHBsaW50aEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMCknKTtcbiAgICBwbGludGhHcmFkLmFkZENvbG9yU3RvcCgwLjIsICdyZ2JhKDU2LCAxODksIDI0OCwgMC40NSknKTtcbiAgICBwbGludGhHcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC43KScpO1xuICAgIHBsaW50aEdyYWQuYWRkQ29sb3JTdG9wKDAuOCwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KScpO1xuICAgIHBsaW50aEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDU2LCAxODksIDI0OCwgMCknKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBwbGludGhHcmFkO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG94IC0gcnggKiAxLjEyLCBveSArIDIpO1xuICAgIGN0eC5saW5lVG8ob3ggKyByeCAqIDEuMTIsIG95ICsgMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gT3V0ZXIgZmFpbnQgYXJjaGl0ZWN0dXJhbCBkcmFmdGluZyBhcmMgYXJvdW5kIGRvbWVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDddKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2Uob3gsIG95LCByeCAqIDEuMDcsIHJ5ICogMS4wNSwgMCwgTWF0aC5QSSwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gVmVydGljYWwgemVuaXRoIGF4aXMgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuMTQpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhveCwgb3kpO1xuICAgIGN0eC5saW5lVG8ob3gsIG95IC0gcnkgKiAxLjEpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBzdHJlc3MgcHVsc2UgaGFsbyBiZWhpbmQgZG9tZSBpZiBzdHJlc3MgPiAzMFxuICAgIGlmIChzdGF0ZS5zdHJlc3MgPiAyNSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS50aW1lICogNC41KTtcbiAgICAgIGNvbnN0IGFscGhhID0gKChzdGF0ZS5zdHJlc3MgLSAyNSkgLyA3NSkgKiAwLjIyICogKDAuNjUgKyAwLjM1ICogcHVsc2UpO1xuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChveCwgb3kgLSByeSAqIDAuNDUsIDIwLCBveCwgb3kgLSByeSAqIDAuNDUsIHJ4ICogMS4xKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI0OCwgMTEzLCAxMTMsICR7YWxwaGF9KWApO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ4LCAxMTMsIDExMywgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnbG93O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhveCwgb3kgLSByeSAqIDAuNDUsIHJ4ICogMS4xLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEb21lUGFuZWxzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3Qgc3RyZXNzRmFjdG9yID0gc3RhdGUuc3RyZXNzIC8gMTAwO1xuXG4gICAgLy8gRmlyc3QgZHJhdyBsb2NrZWQgc2xvdHMsIHRoZW4gaW5zdGFsbGVkLCB0aGVuIGFjdGl2ZSBvbiB0b3Agc28gaGlnaGxpZ2h0IGlzIG5ldmVyIG9jY2x1ZGVkXG4gICAgY29uc3Qgb3JkZXJlZCA9IFsuLi5zdGF0ZS5zbG90c10uc29ydCgoYSwgYikgPT4ge1xuICAgICAgY29uc3QgcmFuayA9IChzOiBEb21lUGFuZWxTbG90KSA9PlxuICAgICAgICBzLnN0YXR1cyA9PT0gJ2xvY2tlZCcgPyAwIDogcy5zdGF0dXMgPT09ICdhY3RpdmUnID8gMiA6IDE7XG4gICAgICByZXR1cm4gcmFuayhhKSAtIHJhbmsoYik7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2Ygb3JkZXJlZCkge1xuICAgICAgY29uc3QgcDAgPSB0aGlzLmRvbWVUb1NjcmVlbihzbG90LnYwLngsIHNsb3QudjAueSk7XG4gICAgICBjb25zdCBwMSA9IHRoaXMuZG9tZVRvU2NyZWVuKHNsb3QudjEueCwgc2xvdC52MS55KTtcbiAgICAgIGNvbnN0IHAyID0gdGhpcy5kb21lVG9TY3JlZW4oc2xvdC52Mi54LCBzbG90LnYyLnkpO1xuXG4gICAgICBjb25zdCBjeCA9IChwMC54ICsgcDEueCArIHAyLngpIC8gMztcbiAgICAgIGNvbnN0IGN5ID0gKHAwLnkgKyBwMS55ICsgcDIueSkgLyAzO1xuXG4gICAgICAvLyBBcHBseSBzdHJ1Y3R1cmFsIHdvYmJsZSBpZiBwYW5lbCBpcyBkcmlmdGVkIG9yIGV4cGVyaWVuY2luZyBzeW1wYXRoZXRpYyBzdHJlc3NcbiAgICAgIGNvbnN0IHRvdGFsV29iYmxlID1cbiAgICAgICAgc2xvdC5zdGF0dXMgPT09ICdkcmlmdGVkJ1xuICAgICAgICAgID8gc2xvdC53b2JibGVBbXAgKyBzdHJlc3NGYWN0b3IgKiA0LjVcbiAgICAgICAgICA6IHNsb3Quc3RhdHVzID09PSAnZXhhY3QnXG4gICAgICAgICAgPyBzbG90LndvYmJsZUFtcCAqIDAuNSArIHN0cmVzc0ZhY3RvciAqIDEuM1xuICAgICAgICAgIDogMDtcblxuICAgICAgY29uc3Qgd3ggPSB0b3RhbFdvYmJsZSA+IDAuMDUgPyBNYXRoLnNpbihzdGF0ZS50aW1lICogNi41ICsgc2xvdC53b2JibGVQaGFzZSkgKiB0b3RhbFdvYmJsZSA6IDA7XG4gICAgICBjb25zdCB3eSA9IHRvdGFsV29iYmxlID4gMC4wNSA/IE1hdGguY29zKHN0YXRlLnRpbWUgKiA1LjIgKyBzbG90LndvYmJsZVBoYXNlKSAqIHRvdGFsV29iYmxlICogMC43IDogMDtcblxuICAgICAgLy8gU2hyaW5rIHNsaWdodGx5IGZvciBkcmlmdGVkIHBhbmVsIHRvIHNob3cgdmlzaWJsZSBhcmNoaXRlY3R1cmFsIGdhcCFcbiAgICAgIGNvbnN0IHNocmluayA9XG4gICAgICAgIHNsb3Quc3RhdHVzID09PSAnZHJpZnRlZCdcbiAgICAgICAgICA/IE1hdGgubWF4KDAuODQsIDAuOTQgLSBzbG90LmRyaWZ0QW1vdW50ICogMC4xNClcbiAgICAgICAgICA6IHNsb3Quc3RhdHVzID09PSAnZXhhY3QnXG4gICAgICAgICAgPyAwLjk4NVxuICAgICAgICAgIDogMC45ODtcblxuICAgICAgY29uc3Qgc2NhbGVBbmltID1cbiAgICAgICAgc2xvdC5zdGF0dXMgPT09ICdleGFjdCcgfHwgc2xvdC5zdGF0dXMgPT09ICdkcmlmdGVkJ1xuICAgICAgICAgID8gMC44NSArIDAuMTUgKiBNYXRoLm1pbigxLCBzbG90Lmluc3RhbGxBbmltKVxuICAgICAgICAgIDogMTtcbiAgICAgIGNvbnN0IHMgPSBzaHJpbmsgKiBzY2FsZUFuaW07XG5cbiAgICAgIGNvbnN0IHYwID0geyB4OiBjeCArIChwMC54IC0gY3gpICogcyArIHd4LCB5OiBjeSArIChwMC55IC0gY3kpICogcyArIHd5IH07XG4gICAgICBjb25zdCB2MSA9IHsgeDogY3ggKyAocDEueCAtIGN4KSAqIHMgKyB3eCwgeTogY3kgKyAocDEueSAtIGN5KSAqIHMgKyB3eSB9O1xuICAgICAgY29uc3QgdjIgPSB7IHg6IGN4ICsgKHAyLnggLSBjeCkgKiBzICsgd3gsIHk6IGN5ICsgKHAyLnkgLSBjeSkgKiBzICsgd3kgfTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odjAueCwgdjAueSk7XG4gICAgICBjdHgubGluZVRvKHYxLngsIHYxLnkpO1xuICAgICAgY3R4LmxpbmVUbyh2Mi54LCB2Mi55KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgICAgaWYgKHNsb3Quc3RhdHVzID09PSAnbG9ja2VkJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTIsIDI4LCA1MiwgMC4zNCknO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICB9IGVsc2UgaWYgKHNsb3Quc3RhdHVzID09PSAnYWN0aXZlJykge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHN0YXRlLnRpbWUgKiA0LjIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjUxLCAxOTEsIDM2LCAkezAuMTIgKyBwdWxzZSAqIDAuMTR9KWA7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC43NSknO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDE0ICsgcHVsc2UgKiA4O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgICAgIC8vIFB1bHNpbmcgXCI/XCIgdGFyZ2V0IHN0YW1wIGluc2lkZSBhY3RpdmUgZG9tZSBzbG90XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTY4YSc7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxNXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCc/JywgY3gsIGN5ICsgMSk7XG4gICAgICB9IGVsc2UgaWYgKHNsb3Quc3RhdHVzID09PSAnZXhhY3QnKSB7XG4gICAgICAgIGNvbnN0IHNraW4gPSBHTEFTU19TS0lOU1tzbG90LnNraW5JZF07XG4gICAgICAgIGNvbnN0IG1pblkgPSBNYXRoLm1pbih2MC55LCB2MS55LCB2Mi55KTtcbiAgICAgICAgY29uc3QgbWF4WSA9IE1hdGgubWF4KHYwLnksIHYxLnksIHYyLnkpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGN4LCBtaW5ZLCBjeCwgbWF4WSk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHNraW4uZmlsbFRvcCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIHNraW4uZmlsbEJvdHRvbSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIC8vIFNwZWN1bGFyIGNyeXN0YWxsaW5lIHNoZWVuIHN3ZWVwXG4gICAgICAgIGNvbnN0IHNoZWVuID0gMC41ICsgMC41ICogTWF0aC5zaW4oc3RhdGUudGltZSAqIDEuNCArIHNsb3Quc2hpbW1lclBoYXNlKTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmNsaXAoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyNTUsIDI1NSwgJHswLjEyICsgc2hlZW4gKiAwLjE0fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhjeCAtIDQ1ICsgc2hlZW4gKiAzMCwgbWluWSAtIDEwKTtcbiAgICAgICAgY3R4LmxpbmVUbyhjeCArIDE1ICsgc2hlZW4gKiAzMCwgbWF4WSArIDEwKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAgIC8vIENyaXNwIGdsb3dpbmcgZ2xhc3MgdHJ1c3MgYm9yZGVyIChyZS10cmFjZSB0cmlhbmdsZSBwYXRoIGFmdGVyIHNoZWVuKVxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8odjAueCwgdjAueSk7XG4gICAgICAgIGN0eC5saW5lVG8odjEueCwgdjEueSk7XG4gICAgICAgIGN0eC5saW5lVG8odjIueCwgdjIueSk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gc2tpbi5nbG93O1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNraW4uc3Ryb2tlO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgICAgICAvLyBTdWJ0bGUgZXRjaGVkIGV4YWN0IHJhZGljYWwgc3RhbXBcbiAgICAgICAgaWYgKHRoaXMuZG9tZVJhZGl1c1ggPiAxNDApIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQwLCAyNDksIDI1NSwgMC43OCknO1xuICAgICAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgICAgY3R4LmZpbGxUZXh0KHNsb3QuZXhhY3RMYWJlbCwgY3gsIGN5ICsgMSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2xvdC5zdGF0dXMgPT09ICdkcmlmdGVkJykge1xuICAgICAgICAvLyBXYXJwZWQgLyBjcmFja2VkIHBhbmVsIHdpdGggdmlzaWJsZSBzdHJlc3MgZ2xvd1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHYwLngsIHYwLnksIHYyLngsIHYyLnkpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNDgsIDExMywgMTEzLCAwLjM0KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxODAsIDgzLCA5LCAwLjI4KScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiOTIzYyc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBIYWlybGluZSBmcmFjdHVyZSBjcmFja3MgaW5zaWRlIHRoZSBnbGFzcyBwYW5lbFxuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguY2xpcCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTQsIDIwMiwgMjAyLCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhjeCArICh2MC54IC0gY3gpICogMC43MiwgY3kgKyAodjAueSAtIGN5KSAqIDAuNTUpO1xuICAgICAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgICAgIGN0eC5saW5lVG8oY3ggKyAodjEueCAtIGN4KSAqIDAuNjgsIGN5ICsgKHYxLnkgLSBjeSkgKiAwLjc0KTtcbiAgICAgICAgY3R4Lm1vdmVUbyhjeCwgY3kpO1xuICAgICAgICBjdHgubGluZVRvKGN4ICsgKHYyLnggLSBjeCkgKiAwLjgsIGN5ICsgKHYyLnkgLSBjeSkgKiAwLjYyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IHRydXNzIGpvaW50IHJpdmV0cyBhdCB2ZXJ0aWNlc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICAgIHNsb3Quc3RhdHVzID09PSAnYWN0aXZlJ1xuICAgICAgICAgID8gJyNmYmJmMjQnXG4gICAgICAgICAgOiBzbG90LnN0YXR1cyA9PT0gJ2V4YWN0J1xuICAgICAgICAgID8gJyNlMGYyZmUnXG4gICAgICAgICAgOiAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjM1KSc7XG4gICAgICBmb3IgKGNvbnN0IHB0IG9mIFtwMCwgcDEsIHAyXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHQueCwgcHQueSwgc2xvdC5zdGF0dXMgPT09ICdhY3RpdmUnID8gMyA6IDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcGV4QmVhY29uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgYXBleCA9IHRoaXMuZG9tZVRvU2NyZWVuKDAsIDEuMCk7XG4gICAgY29uc3QgY29tcGxldGVkUmF0aW8gPVxuICAgICAgc3RhdGUuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnN0YXR1cyA9PT0gJ2V4YWN0JyB8fCBzLnN0YXR1cyA9PT0gJ2RyaWZ0ZWQnKS5sZW5ndGggL1xuICAgICAgTWF0aC5tYXgoMSwgc3RhdGUuc2xvdHMubGVuZ3RoKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHN0YXRlLnRpbWUgKiAzLjApO1xuICAgIGNvbnN0IHNraW4gPSBHTEFTU19TS0lOU1tzdGF0ZS5zZWxlY3RlZFNraW5dO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCByID0gMTQgKyBjb21wbGV0ZWRSYXRpbyAqIDI0ICsgcHVsc2UgKiA2O1xuICAgIGNvbnN0IGdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoYXBleC54LCBhcGV4LnksIDIsIGFwZXgueCwgYXBleC55LCByKTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgwLCAnI2ZmZmZmZicpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAuMzUsIHNraW4uYWNjZW50KTtcbiAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoYXBleC54LCBhcGV4LnksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gRGlhbW9uZCBhcGV4IGtleXN0b25lIG1hcmtlclxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZjNjNyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oYXBleC54LCBhcGV4LnkgLSA2KTtcbiAgICBjdHgubGluZVRvKGFwZXgueCArIDUsIGFwZXgueSk7XG4gICAgY3R4LmxpbmVUbyhhcGV4LngsIGFwZXgueSArIDYpO1xuICAgIGN0eC5saW5lVG8oYXBleC54IC0gNSwgYXBleC55KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLyoqXG4gICAqIERyYXdzIGFuIHVsdHJhLWNyaXNwLCBlbmxhcmdlZCBhcmNoaXRlY3R1cmFsIHNjaGVtYXRpYyBvZiB0aGUgYWN0aXZlIHJpZ2h0IHRyaWFuZ2xlXG4gICAqIHNob3dpbmcgaXRzIGV4YWN0IGFuZ2xlcywgcmlnaHQtYW5nbGUgc3F1YXJlLCBnaXZlbiBzaWRlIGxlbmd0aCwgYW5kIHRhcmdldCBcIj9cIiBzaWRlLlxuICAgKi9cbiAgcHJpdmF0ZSBkcmF3Qmx1ZXByaW50TG91cGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYm94OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9LFxuICAgIHByb2JsZW06IFRyaWFuZ2xlUHJvYmxlbSxcbiAgICB0aW1lOiBudW1iZXIsXG4gICAgc2tpbklkOiBHbGFzc1NraW5JZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBza2luID0gR0xBU1NfU0tJTlNbc2tpbklkXTtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gVHJhbnNsdWNlbnQgZGFyayBhcmNoaXRlY3R1cmFsIGRyYWZ0aW5nIHBsYXRlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDE3LCAzNCwgMC44NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNDIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYm94LngsIGJveC55LCBib3gudywgYm94LmgsIDEyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBpbnRlcm5hbCBkcmFmdGluZyBncmlkXG4gICAgY3R4LnNhdmUoKTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJveC54LCBib3gueSwgYm94LncsIGJveC5oLCAxMik7XG4gICAgY3R4LmNsaXAoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBzdGVwID0gMTg7XG4gICAgZm9yIChsZXQgZ3ggPSBib3gueCArIHN0ZXA7IGd4IDwgYm94LnggKyBib3gudzsgZ3ggKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgYm94LnkpO1xuICAgICAgY3R4LmxpbmVUbyhneCwgYm94LnkgKyBib3guaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IGd5ID0gYm94LnkgKyBzdGVwOyBneSA8IGJveC55ICsgYm94Lmg7IGd5ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYm94LngsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8oYm94LnggKyBib3gudywgZ3kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gSGVhZGVyIGxhYmVsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmJiZjI0JztcbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoYFNDSEVNQVRJQyBcdTIwMjIgJHtwcm9ibGVtLmtpbmR9YCwgYm94LnggKyAxMiwgYm94LnkgKyAxMCk7XG5cbiAgICAvLyBUcmlhbmdsZSBnZW9tZXRyeSBpbnNpZGUgbG91cGUgKHdpdGggZ2VuZXJvdXMgcGFkZGluZyBmb3Igc2lkZSBjYWxsb3V0cylcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMzYsIGJveC53ICogMC4xOSk7XG4gICAgY29uc3QgcGFkVG9wID0gNDQ7XG4gICAgY29uc3QgcGFkQm90ID0gMzY7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoNjAsIGJveC53IC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDYwLCBib3guaCAtIHBhZFRvcCAtIHBhZEJvdCk7XG5cbiAgICAvLyBQcm9wb3J0aW9uczogNDUtNDUtOTAgaXMgMToxOyAzMC02MC05MCBoYXMgc2hvcnQgbGVnIChsZWdBKSB2ZXJ0aWNhbCAmIGxvbmcgbGVnIChsZWdCKSBob3Jpem9udGFsICgxIDogXHUyMjFBMylcbiAgICBsZXQgdHJpVzogbnVtYmVyO1xuICAgIGxldCB0cmlIOiBudW1iZXI7XG4gICAgaWYgKHByb2JsZW0ua2luZCA9PT0gJzQ1LTQ1LTkwJykge1xuICAgICAgY29uc3Qgc2lkZSA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKTtcbiAgICAgIHRyaVcgPSBzaWRlO1xuICAgICAgdHJpSCA9IHNpZGU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEhvcml6b250YWwgPSBsb25nIGxlZyAoXHUyMjFBMyksIFZlcnRpY2FsID0gc2hvcnQgbGVnICgxKVxuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbihhdmFpbFcgLyAxLjczMiwgYXZhaWxIIC8gMS4wKTtcbiAgICAgIHRyaVcgPSBzY2FsZSAqIDEuNzMyO1xuICAgICAgdHJpSCA9IHNjYWxlICogMS4wO1xuICAgIH1cblxuICAgIGNvbnN0IGxlZnRYID0gYm94LnggKyAoYm94LncgLSB0cmlXKSAqIDAuNTtcbiAgICBjb25zdCByaWdodFggPSBsZWZ0WCArIHRyaVc7XG4gICAgY29uc3QgYm90WSA9IGJveC55ICsgcGFkVG9wICsgKGF2YWlsSCArIHRyaUgpICogMC41O1xuICAgIGNvbnN0IHRvcFkgPSBib3RZIC0gdHJpSDtcblxuICAgIC8vIFJpZ2h0IGFuZ2xlIGF0IGJvdHRvbS1sZWZ0IChvciBib3R0b20tcmlnaHQgaWYgZmxpcFgpXG4gICAgY29uc3QgcFJpZ2h0ID0gcHJvYmxlbS5mbGlwWCA/IHsgeDogcmlnaHRYLCB5OiBib3RZIH0gOiB7IHg6IGxlZnRYLCB5OiBib3RZIH07XG4gICAgY29uc3QgcFRvcCA9IHByb2JsZW0uZmxpcFggPyB7IHg6IHJpZ2h0WCwgeTogdG9wWSB9IDogeyB4OiBsZWZ0WCwgeTogdG9wWSB9O1xuICAgIGNvbnN0IHBPdXRlciA9IHByb2JsZW0uZmxpcFggPyB7IHg6IGxlZnRYLCB5OiBib3RZIH0gOiB7IHg6IHJpZ2h0WCwgeTogYm90WSB9O1xuXG4gICAgLy8gR2xhc3MgdHJpYW5nbGUgZmlsbFxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQocFRvcC54LCBwVG9wLnksIHBPdXRlci54LCBwT3V0ZXIueSk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgc2tpbi5maWxsVG9wKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBza2luLmZpbGxCb3R0b20pO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBSaWdodC54LCBwUmlnaHQueSk7XG4gICAgY3R4LmxpbmVUbyhwVG9wLngsIHBUb3AueSk7XG4gICAgY3R4LmxpbmVUbyhwT3V0ZXIueCwgcE91dGVyLnkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUmlnaHQtYW5nbGUgc3F1YXJlIG1hcmtlclxuICAgIGNvbnN0IHNxID0gTWF0aC5taW4oMTQsIHRyaUggKiAwLjIpO1xuICAgIGNvbnN0IGRpclggPSBwcm9ibGVtLmZsaXBYID8gLTEgOiAxO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC44NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocFJpZ2h0LnggKyBkaXJYICogc3EsIHBSaWdodC55KTtcbiAgICBjdHgubGluZVRvKHBSaWdodC54ICsgZGlyWCAqIHNxLCBwUmlnaHQueSAtIHNxKTtcbiAgICBjdHgubGluZVRvKHBSaWdodC54LCBwUmlnaHQueSAtIHNxKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBEcmF3IGVhY2ggb2YgdGhlIDMgc2lkZXMsIGhpZ2hsaWdodGluZyBnaXZlbiAoY3lhbikgYW5kIHRhcmdldCAocHVsc2luZyBnb2xkKVxuICAgIC8vIE1hcHBpbmc6XG4gICAgLy8gbGVnQSA9IHZlcnRpY2FsIHNpZGUgKHBSaWdodCAtPiBwVG9wKSAgW29wcCAzMFx1MDBCMCBhdCBwT3V0ZXIhXVxuICAgIC8vIGxlZ0IgPSBob3Jpem9udGFsIHNpZGUgKHBSaWdodCAtPiBwT3V0ZXIpIFtvcHAgNjBcdTAwQjAgYXQgcFRvcCFdXG4gICAgLy8gaHlwICA9IGRpYWdvbmFsIChwVG9wIC0+IHBPdXRlcilcbiAgICBjb25zdCBzaWRlczogQXJyYXk8e1xuICAgICAgcm9sZTogJ2xlZ0EnIHwgJ2xlZ0InIHwgJ2h5cCc7XG4gICAgICBhOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gICAgICBiOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gICAgICBsYWJlbE9mZnNldDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICAgIH0+ID0gW1xuICAgICAge1xuICAgICAgICByb2xlOiAnbGVnQScsXG4gICAgICAgIGE6IHBSaWdodCxcbiAgICAgICAgYjogcFRvcCxcbiAgICAgICAgbGFiZWxPZmZzZXQ6IHsgeDogcHJvYmxlbS5mbGlwWCA/IDI0IDogLTI0LCB5OiAwIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByb2xlOiAnbGVnQicsXG4gICAgICAgIGE6IHBSaWdodCxcbiAgICAgICAgYjogcE91dGVyLFxuICAgICAgICBsYWJlbE9mZnNldDogeyB4OiAwLCB5OiAyMCB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcm9sZTogJ2h5cCcsXG4gICAgICAgIGE6IHBUb3AsXG4gICAgICAgIGI6IHBPdXRlcixcbiAgICAgICAgbGFiZWxPZmZzZXQ6IHsgeDogcHJvYmxlbS5mbGlwWCA/IC0yMiA6IDIyLCB5OiAtMTYgfSxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDUpO1xuXG4gICAgZm9yIChjb25zdCBzaWRlIG9mIHNpZGVzKSB7XG4gICAgICBjb25zdCBpc0dpdmVuID0gc2lkZS5yb2xlID09PSBwcm9ibGVtLmdpdmVuU2lkZTtcbiAgICAgIGNvbnN0IGlzVGFyZ2V0ID0gc2lkZS5yb2xlID09PSBwcm9ibGVtLnRhcmdldFNpZGU7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzVGFyZ2V0XG4gICAgICAgID8gJyNmYmJmMjQnXG4gICAgICAgIDogaXNHaXZlblxuICAgICAgICA/ICcjMzhiZGY4J1xuICAgICAgICA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1RhcmdldCA/IDMuMiA6IGlzR2l2ZW4gPyAyLjYgOiAxLjU7XG4gICAgICBpZiAoaXNUYXJnZXQpIHtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjg1KSc7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gOCArIHB1bHNlICogNjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIH1cblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzaWRlLmEueCwgc2lkZS5hLnkpO1xuICAgICAgY3R4LmxpbmVUbyhzaWRlLmIueCwgc2lkZS5iLnkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgICBpZiAoaXNHaXZlbiB8fCBpc1RhcmdldCkge1xuICAgICAgICBjb25zdCBteCA9IChzaWRlLmEueCArIHNpZGUuYi54KSAqIDAuNSArIHNpZGUubGFiZWxPZmZzZXQueDtcbiAgICAgICAgY29uc3QgbXkgPSAoc2lkZS5hLnkgKyBzaWRlLmIueSkgKiAwLjUgKyBzaWRlLmxhYmVsT2Zmc2V0Lnk7XG4gICAgICAgIGNvbnN0IHRleHQgPSBpc0dpdmVuID8gZm9ybWF0UmFkaWNhbFRleHQocHJvYmxlbS5naXZlbkV4cHIpIDogJz8nO1xuICAgICAgICB0aGlzLmRyYXdTaWRlQmFkZ2UoY3R4LCBteCwgbXksIHRleHQsIGlzVGFyZ2V0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbmdsZSBsYWJlbHMgaW5zaWRlIHRoZSB0cmlhbmdsZSB2ZXJ0aWNlc1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTMsIDIzMCwgMTM4LCAwLjkyKSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcblxuICAgIGNvbnN0IHRvcEFuZ2xlVGV4dCA9IHByb2JsZW0ua2luZCA9PT0gJzQ1LTQ1LTkwJyA/ICc0NVx1MDBCMCcgOiAnNjBcdTAwQjAnO1xuICAgIGNvbnN0IG91dGVyQW5nbGVUZXh0ID0gcHJvYmxlbS5raW5kID09PSAnNDUtNDUtOTAnID8gJzQ1XHUwMEIwJyA6ICczMFx1MDBCMCc7XG5cbiAgICAvLyBOdWRnZSBhbmdsZSB0ZXh0IGNsZWFubHkgaW5zaWRlIHRoZSB0cmlhbmdsZSBhd2F5IGZyb20gdGhlIGh5cG90ZW51c2VcbiAgICBjb25zdCB0b3BJbnNldFggPSBwcm9ibGVtLmtpbmQgPT09ICc0NS00NS05MCcgPyAxNCA6IDE4O1xuICAgIGNvbnN0IHRvcEluc2V0WSA9IHByb2JsZW0ua2luZCA9PT0gJzQ1LTQ1LTkwJyA/IDMwIDogMjY7XG4gICAgY29uc3Qgb3V0ZXJJbnNldFggPSBwcm9ibGVtLmtpbmQgPT09ICc0NS00NS05MCcgPyAzNCA6IDQ0O1xuICAgIGN0eC5maWxsVGV4dCh0b3BBbmdsZVRleHQsIHBUb3AueCArIGRpclggKiB0b3BJbnNldFgsIHBUb3AueSArIHRvcEluc2V0WSk7XG4gICAgY3R4LmZpbGxUZXh0KG91dGVyQW5nbGVUZXh0LCBwT3V0ZXIueCAtIGRpclggKiBvdXRlckluc2V0WCwgcE91dGVyLnkgLSAxMSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2lkZUJhZGdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGlzVGFyZ2V0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSBpc1RhcmdldCA/ICc3MDAgMTVweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyA6ICc3MDAgMTNweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjb25zdCBtZXRyaWNzID0gY3R4Lm1lYXN1cmVUZXh0KHRleHQpO1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoMjgsIG1ldHJpY3Mud2lkdGggKyAxNCk7XG4gICAgY29uc3QgYmggPSAyNDtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc1RhcmdldCA/ICdyZ2JhKDEyMCwgNTMsIDE1LCAwLjkyKScgOiAncmdiYSgxMiwgMzQsIDY0LCAwLjkyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNUYXJnZXQgPyAnI2ZiYmYyNCcgOiAnIzM4YmRmOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggLSBidyAvIDIsIHkgLSBiaCAvIDIsIGJ3LCBiaCwgNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gaXNUYXJnZXQgPyAnI2ZlZjA4YScgOiAnI2UwZjJmZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgeCwgeSArIDEpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBwLmFscGhhKTtcbiAgICAgIGlmIChwLnNoYXBlID09PSAncmluZycpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcC5jb2xvcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNSAqIHAuYWxwaGE7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC50cmFuc2xhdGUocC54LCBwLnkpO1xuICAgICAgICBjdHgucm90YXRlKHAucm90KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgaWYgKHAuc2hhcGUgPT09ICdkaWFtb25kJykge1xuICAgICAgICAgIGN0eC5tb3ZlVG8oMCwgLXAuc2l6ZSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyhwLnNpemUgKiAwLjY1LCAwKTtcbiAgICAgICAgICBjdHgubGluZVRvKDAsIHAuc2l6ZSk7XG4gICAgICAgICAgY3R4LmxpbmVUbygtcC5zaXplICogMC42NSwgMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4Lm1vdmVUbygtcC5zaXplLCAtcC5zaXplICogMC40KTtcbiAgICAgICAgICBjdHgubGluZVRvKHAuc2l6ZSwgMCk7XG4gICAgICAgICAgY3R4LmxpbmVUbygtcC5zaXplICogMC4zLCBwLnNpemUgKiAwLjcpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7XG4gIGJ1aWxkRG9tZVNsb3RzLFxuICBERUZBVUxUX1NBVkUsXG4gIEdMQVNTX1NLSU5fT1JERVIsXG4gIEdMQVNTX1NLSU5TLFxuICBUSUVSUyxcbn0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHtcbiAgYXJlUmFkaWNhbHNFeGFjdEVxdWFsLFxuICBldmFsUmFkaWNhbCxcbiAgZm9ybWF0UmFkaWNhbFRleHQsXG4gIGZvcm1hdFJhd0RyYWZ0VGV4dCxcbn0gZnJvbSAnLi9tYXRoL3RyaWFuZ2xlcyc7XG5pbXBvcnQgeyBEb21lUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlci9kb21lUmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgRG9tZVBhbmVsU2xvdCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEdsYXNzU2tpbklkLFxuICBSYWRpY2FuZCxcbiAgUmFkaWNhbEV4cHIsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2FwZXhfZ2xhc3NfYXJjaGl0ZWN0X3NhdmVfdjEnO1xuXG5jbGFzcyBBcGV4R2xhc3NHYW1lIHtcbiAgcHJpdmF0ZSByZW5kZXJlcjogRG9tZVJlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNsb3RzOiBEb21lUGFuZWxTbG90W10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVJbmRleCA9IDA7XG4gIHByaXZhdGUgYmx1ZXByaW50U2VlZCA9IDEwMTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBzdHJlc3MgPSAwOyAvLyAwLi4xMDBcbiAgcHJpdmF0ZSBleGFjdEN1dHMgPSAwO1xuICBwcml2YXRlIGRyaWZ0ZWRDdXRzID0gMDtcbiAgcHJpdmF0ZSB0aWVySGFzRHJpZnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBBbmltYXRpb24gJiBqdWljZSB0aW1lcnNcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBzaGFrZVRpbWUgPSAwO1xuICBwcml2YXRlIHNoYWtlTWFnID0gMDtcbiAgcHJpdmF0ZSBsYXN0Q3V0Rmxhc2ggPSAwO1xuICBwcml2YXRlIGxhc3RDdXRFeGFjdCA9IHRydWU7XG4gIHByaXZhdGUgZmVlZGJhY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lTXMgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcblxuICAvLyBSYWRpY2FsIFN0YW1wIEJ1aWxkZXIgSW5wdXQgU3RhdGVcbiAgcHJpdmF0ZSBkcmFmdE51bSA9ICcnO1xuICBwcml2YXRlIGRyYWZ0UmFkOiBSYWRpY2FuZCA9IDE7XG4gIHByaXZhdGUgdXNlRGVuID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZnREZW4gPSAnJztcbiAgcHJpdmF0ZSBlZGl0aW5nRGVuID0gZmFsc2U7XG5cbiAgLy8gRE9NIEVsZW1lbnRzXG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsUmVzdWx0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsRmVlZGJhY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFubmVyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHdWlkZVBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLXBhbmVsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHbGFzc1BvcG92ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xhc3MtcG9wb3ZlcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxUaXRsZUJlc3RSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1yb3cnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpdGxlQmVzdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpdGxlUHJpc3RpbmVDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1wcmlzdGluZS1jb3VudCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxIdWRUaWVyTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGllci1uYW1lJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRQYW5lbENvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wYW5lbC1jb3VudCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkU3RyZXNzUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlc3MtcGN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdHJlc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0cmVzcy1iYXItZmlsbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsU3RyZXNzVHJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RyZXNzLWJhci10cmFjaycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlLXZhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWstdmFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHbGFzc0RvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbGFzcy1hY3RpdmUtZG90JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHbGFzc05hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xhc3MtYWN0aXZlLW5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdsYXNzT3B0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbGFzcy1vcHRpb25zJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEN1dHRlclNsb3RMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdXR0ZXItc2xvdC1sYWJlbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ3V0dGVyUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1dHRlci1wcm9tcHQtdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ3V0dGVyUHJpc3RpbmVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdXR0ZXItcHJpc3RpbmUtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YW1wUHJldmlldyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFtcC1leHByLXByZXZpZXcnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YW1wUGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFtcC1wYXJ0LWluZGljYXRvcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuRnJhY1RvZ2dsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZnJhYy10b2dnbGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsTXV0ZUljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbE1vZGFsRXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1leWVicm93JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb2RhbEhlYWRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtaGVhZGluZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTW9kYWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJvZHknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsVW5sb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXVubG9jaycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGVsTW9kYWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1zdGF0LXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb2RhbEV4YWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YXQtZXhhY3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1vZGFsU3RyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YXQtc3RyZXNzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5Nb2RhbFByaW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGFsLXByaW1hcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IERvbWVSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKCk7XG5cbiAgICB0aGlzLnNsb3RzID0gYnVpbGREb21lU2xvdHModGhpcy5ibHVlcHJpbnRTZWVkLCB0aGlzLnNhdmUuc2VsZWN0ZWRTa2luKTtcbiAgICAvLyBMaWdodCB1cCBhIGZldyBzaG93Y2FzZSBwYW5lbHMgb24gdGhlIGxpdmUgdGl0bGUgYmFja2Ryb3BcbiAgICB0aGlzLmRlY29yYXRlVGl0bGVTaG93Y2FzZSgpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIHRoaXMudXBkYXRlTXV0ZVVJKCk7XG4gICAgdGhpcy51cGRhdGVHbGFzc1VJKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgZGVjb3JhdGVUaXRsZVNob3djYXNlKCk6IHZvaWQge1xuICAgIC8vIFNob3djYXNlIGEgcGFydGlhbGx5IGx1bWlub3VzIGRvbWUgb24gdGhlIHRpdGxlIHNjcmVlblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGkgPCA5KSB7XG4gICAgICAgIHRoaXMuc2xvdHNbaV0uc3RhdHVzID0gJ2V4YWN0JztcbiAgICAgICAgdGhpcy5zbG90c1tpXS5pbnN0YWxsQW5pbSA9IDE7XG4gICAgICB9IGVsc2UgaWYgKGkgPT09IDkpIHtcbiAgICAgICAgdGhpcy5zbG90c1tpXS5zdGF0dXMgPSAnYWN0aXZlJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2xvdHNbaV0uc3RhdHVzID0gJ2xvY2tlZCc7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgY29uc3QgdW5sb2NrZWQ6IEdsYXNzU2tpbklkW10gPSBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZFNraW5zKVxuICAgICAgICAgID8gcmF3LnVubG9ja2VkU2tpbnMuZmlsdGVyKChzKTogcyBpcyBHbGFzc1NraW5JZCA9PiBzIGluIEdMQVNTX1NLSU5TKVxuICAgICAgICAgIDogWydjeWFuJ107XG4gICAgICAgIGlmICghdW5sb2NrZWQuaW5jbHVkZXMoJ2N5YW4nKSkgdW5sb2NrZWQudW5zaGlmdCgnY3lhbicpO1xuICAgICAgICBjb25zdCBzZWxlY3RlZDogR2xhc3NTa2luSWQgPVxuICAgICAgICAgIHJhdy5zZWxlY3RlZFNraW4gJiYgdW5sb2NrZWQuaW5jbHVkZXMocmF3LnNlbGVjdGVkU2tpbikgPyByYXcuc2VsZWN0ZWRTa2luIDogJ2N5YW4nO1xuXG4gICAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTnVtYmVyKHJhdy5oaWdoU2NvcmUpIDogMCxcbiAgICAgICAgICBwcmlzdGluZVRpZXJzVG90YWw6IE51bWJlci5pc0Zpbml0ZShyYXcucHJpc3RpbmVUaWVyc1RvdGFsKVxuICAgICAgICAgICAgPyBOdW1iZXIocmF3LnByaXN0aW5lVGllcnNUb3RhbClcbiAgICAgICAgICAgIDogMCxcbiAgICAgICAgICB1bmxvY2tlZFNraW5zOiB1bmxvY2tlZCxcbiAgICAgICAgICBzZWxlY3RlZFNraW46IHNlbGVjdGVkLFxuICAgICAgICAgIGRvbWVzQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUocmF3LmRvbWVzQ29tcGxldGVkKSA/IE51bWJlcihyYXcuZG9tZXNDb21wbGV0ZWQpIDogMCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNhdmUuaGlnaFNjb3JlID4gMCB8fCB0aGlzLnNhdmUucHJpc3RpbmVUaWVyc1RvdGFsID4gMCkge1xuICAgICAgdGhpcy5lbFRpdGxlQmVzdFJvdy5oaWRkZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuZWxUaXRsZUJlc3RTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMuZWxUaXRsZVByaXN0aW5lQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLnByaXN0aW5lVGllcnNUb3RhbCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVHbGFzc1VJKCk7XG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLnNhdmUgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAsIGtleTogU0FWRV9LRVkgfSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcblxuICAgIGNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGFwKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3Qmx1ZXByaW50KCk7XG4gICAgfSk7XG5cbiAgICAvLyBSYWRpY2FsIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmJ0bi1yYWQnKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgICAgY29uc3QgcmFkID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnJhZCkgYXMgUmFkaWNhbmQ7XG4gICAgICAgIHRoaXMuZHJhZnRSYWQgPSByYWQ7XG4gICAgICAgIHRoaXMuZWRpdGluZ0RlbiA9IGZhbHNlO1xuICAgICAgICB0aGlzLnVwZGF0ZVN0YW1wVUkoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gRnJhY3Rpb24gdG9nZ2xlXG4gICAgdGhpcy5lbEJ0bkZyYWNUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgIGlmICghdGhpcy51c2VEZW4pIHtcbiAgICAgICAgdGhpcy51c2VEZW4gPSB0cnVlO1xuICAgICAgICB0aGlzLmVkaXRpbmdEZW4gPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmVkaXRpbmdEZW4pIHtcbiAgICAgICAgaWYgKCF0aGlzLmRyYWZ0RGVuKSB7XG4gICAgICAgICAgdGhpcy51c2VEZW4gPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVkaXRpbmdEZW4gPSBmYWxzZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWRpdGluZ0RlbiA9IHRydWU7XG4gICAgICB9XG4gICAgICB0aGlzLnVwZGF0ZVN0YW1wVUkoKTtcbiAgICB9KTtcblxuICAgIC8vIERpZ2l0IGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmJ0bi1kaWdpdCcpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVRhcCgpO1xuICAgICAgICB0aGlzLmFwcGVuZERpZ2l0KGJ0bi5kYXRhc2V0LmRpZ2l0IHx8ICcnKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRhcCgpO1xuICAgICAgdGhpcy5jbGVhckRyYWZ0KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhY2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgIHRoaXMuYmFja3NwYWNlRHJhZnQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY3V0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5oYW5kbGVTdWJtaXRFeGFjdCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hcHByb3gnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmhhbmRsZVN1Ym1pdFJvdW5kZWREZW1vKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgIHRoaXMudG9nZ2xlR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgIHRoaXMuZWxHdWlkZVBhbmVsLmhpZGRlbiA9IHRydWU7XG4gICAgICB0aGlzLmVsQnRuR3VpZGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCAnZmFsc2UnKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xhc3MtcGlja2VyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGFwKCk7XG4gICAgICBjb25zdCB3aWxsT3BlbiA9IHRoaXMuZWxHbGFzc1BvcG92ZXIuaGlkZGVuO1xuICAgICAgdGhpcy5lbEdsYXNzUG9wb3Zlci5oaWRkZW4gPSAhd2lsbE9wZW47XG4gICAgICBpZiAod2lsbE9wZW4pIHtcbiAgICAgICAgdGhpcy5lbEd1aWRlUGFuZWwuaGlkZGVuID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5lbEJ0bkd1aWRlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgJ2ZhbHNlJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWdsYXNzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGFwKCk7XG4gICAgICB0aGlzLmVsR2xhc3NQb3BvdmVyLmhpZGRlbiA9IHRydWU7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5Nb2RhbFByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgIHRoaXMuaGFuZGxlTW9kYWxQcmltYXJ5QWN0aW9uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9scyBmb3IgY3Jpc3AgZGVza3RvcCBwbGF5XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVVSSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdCbHVlcHJpbnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoXG4gICAgICAgICh0aGlzLnNjcmVlbiA9PT0gJ3RpZXJfY29tcGxldGUnIHx8XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fFxuICAgICAgICAgIHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSAmJlxuICAgICAgICBlLmtleSA9PT0gJ0VudGVyJ1xuICAgICAgKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVNb2RhbFByaW1hcnlBY3Rpb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPj0gJzAnICYmIGUua2V5IDw9ICc5Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VGFwKCk7XG4gICAgICAgIHRoaXMuYXBwZW5kRGlnaXQoZS5rZXkpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0JhY2tzcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgICAgdGhpcy5iYWNrc3BhY2VEcmFmdCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy5jbGVhckRyYWZ0KCk7XG4gICAgICAgIHRoaXMuZWxHdWlkZVBhbmVsLmhpZGRlbiA9IHRydWU7XG4gICAgICAgIHRoaXMuZWxHbGFzc1BvcG92ZXIuaGlkZGVuID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcvJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVRhcCgpO1xuICAgICAgICB0aGlzLnVzZURlbiA9IHRydWU7XG4gICAgICAgIHRoaXMuZWRpdGluZ0RlbiA9IHRydWU7XG4gICAgICAgIHRoaXMudXBkYXRlU3RhbXBVSSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUYXAoKTtcbiAgICAgICAgdGhpcy5kcmFmdFJhZCA9IHRoaXMuZHJhZnRSYWQgPT09IDEgPyAyIDogdGhpcy5kcmFmdFJhZCA9PT0gMiA/IDMgOiAxO1xuICAgICAgICB0aGlzLmVkaXRpbmdEZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy51cGRhdGVTdGFtcFVJKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZycgfHwgZS5rZXkgPT09ICdHJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudG9nZ2xlR3VpZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlU3VibWl0RXhhY3QoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdCbHVlcHJpbnQoKTogdm9pZCB7XG4gICAgdGhpcy5ibHVlcHJpbnRTZWVkICs9IDE3O1xuICAgIHRoaXMuc2xvdHMgPSBidWlsZERvbWVTbG90cyh0aGlzLmJsdWVwcmludFNlZWQsIHRoaXMuc2F2ZS5zZWxlY3RlZFNraW4pO1xuICAgIHRoaXMuYWN0aXZlSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnN0cmVzcyA9IDA7XG4gICAgdGhpcy5leGFjdEN1dHMgPSAwO1xuICAgIHRoaXMuZHJpZnRlZEN1dHMgPSAwO1xuICAgIHRoaXMudGllckhhc0RyaWZ0ID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG5cbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5LmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5lbFJlc3VsdE92ZXJsYXkuaGlkZGVuID0gdHJ1ZTtcbiAgICB0aGlzLmVsSHVkUm9vdC5oaWRkZW4gPSBmYWxzZTtcbiAgICB0aGlzLmVsR3VpZGVQYW5lbC5oaWRkZW4gPSB0cnVlO1xuICAgIHRoaXMuZWxHbGFzc1BvcG92ZXIuaGlkZGVuID0gdHJ1ZTtcblxuICAgIHRoaXMuY2xlYXJEcmFmdCgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5zaG93RmVlZGJhY2soJ0V4YWN0IHJhdGlvcyBsb2NrIHNlYW1sZXNzbHkuIEJlZ2luIFRpZXIgMTogQmFzZSBSaW5nIScsICdpbmZvJyk7XG4gIH1cblxuICBwcml2YXRlIGFwcGVuZERpZ2l0KGRpZ2l0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lZGl0aW5nRGVuICYmIHRoaXMudXNlRGVuKSB7XG4gICAgICBpZiAodGhpcy5kcmFmdERlbi5sZW5ndGggPCAyKSB7XG4gICAgICAgIGlmICh0aGlzLmRyYWZ0RGVuID09PSAnJyAmJiBkaWdpdCA9PT0gJzAnKSByZXR1cm47XG4gICAgICAgIHRoaXMuZHJhZnREZW4gKz0gZGlnaXQ7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmRyYWZ0TnVtLmxlbmd0aCA8IDMpIHtcbiAgICAgICAgaWYgKHRoaXMuZHJhZnROdW0gPT09ICcnICYmIGRpZ2l0ID09PSAnMCcpIHJldHVybjtcbiAgICAgICAgdGhpcy5kcmFmdE51bSArPSBkaWdpdDtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy51cGRhdGVTdGFtcFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGJhY2tzcGFjZURyYWZ0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmVkaXRpbmdEZW4gJiYgdGhpcy51c2VEZW4pIHtcbiAgICAgIGlmICh0aGlzLmRyYWZ0RGVuLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5kcmFmdERlbiA9IHRoaXMuZHJhZnREZW4uc2xpY2UoMCwgLTEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy51c2VEZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy5lZGl0aW5nRGVuID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmRyYWZ0TnVtLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZHJhZnROdW0gPSB0aGlzLmRyYWZ0TnVtLnNsaWNlKDAsIC0xKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZHJhZnRSYWQgIT09IDEpIHtcbiAgICAgIHRoaXMuZHJhZnRSYWQgPSAxO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVN0YW1wVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEcmFmdCgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWZ0TnVtID0gJyc7XG4gICAgdGhpcy5kcmFmdFJhZCA9IDE7XG4gICAgdGhpcy51c2VEZW4gPSBmYWxzZTtcbiAgICB0aGlzLmRyYWZ0RGVuID0gJyc7XG4gICAgdGhpcy5lZGl0aW5nRGVuID0gZmFsc2U7XG4gICAgdGhpcy51cGRhdGVTdGFtcFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRHJhZnRFeHByKCk6IFJhZGljYWxFeHByIHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuZHJhZnROdW0gPT09ICcnICYmIHRoaXMuZHJhZnRSYWQgPT09IDEpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IG51bSA9IHRoaXMuZHJhZnROdW0gPT09ICcnID8gMSA6IE51bWJlcih0aGlzLmRyYWZ0TnVtKTtcbiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZShudW0pIHx8IG51bSA8PSAwKSByZXR1cm4gbnVsbDtcbiAgICBsZXQgZGVuID0gMTtcbiAgICBpZiAodGhpcy51c2VEZW4pIHtcbiAgICAgIGRlbiA9IE51bWJlcih0aGlzLmRyYWZ0RGVuKTtcbiAgICAgIGlmICghTnVtYmVyLmlzRmluaXRlKGRlbikgfHwgZGVuIDw9IDApIHJldHVybiBudWxsO1xuICAgIH1cbiAgICByZXR1cm4geyBudW0sIHJhZDogdGhpcy5kcmFmdFJhZCwgZGVuIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN1Ym1pdEV4YWN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbdGhpcy5hY3RpdmVJbmRleF07XG4gICAgaWYgKCFzbG90KSByZXR1cm47XG5cbiAgICBjb25zdCBleHByID0gdGhpcy5idWlsZERyYWZ0RXhwcigpO1xuICAgIGlmICghZXhwcikge1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ0VudGVyIGEgY29lZmZpY2llbnQgb3IgcmFkaWNhbCBiZWZvcmUgY3V0dGluZy4nLCAnd2FybicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheUN1dCgpO1xuICAgIGNvbnN0IGlzRXhhY3QgPSBhcmVSYWRpY2Fsc0V4YWN0RXF1YWwoZXhwciwgc2xvdC5wcm9ibGVtLmFuc3dlckV4cHIpO1xuXG4gICAgaWYgKGlzRXhhY3QpIHtcbiAgICAgIHRoaXMuYXBwbHlFeGFjdEN1dChzbG90LCBleHByKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZXhhY3RWYWwgPSBldmFsUmFkaWNhbChzbG90LnByb2JsZW0uYW5zd2VyRXhwcik7XG4gICAgICBjb25zdCBzdWJWYWwgPSBldmFsUmFkaWNhbChleHByKTtcbiAgICAgIGNvbnN0IHJlbEVyciA9IE1hdGguYWJzKHN1YlZhbCAtIGV4YWN0VmFsKSAvIE1hdGgubWF4KDAuMDEsIGV4YWN0VmFsKTtcbiAgICAgIGNvbnN0IG1tRHJpZnQgPSBNYXRoLm1heCgwLjQsIE1hdGgucm91bmQoTWF0aC5hYnMoc3ViVmFsIC0gZXhhY3RWYWwpICogMTQgKiAxMCkgLyAxMCk7XG4gICAgICB0aGlzLmFwcGx5RHJpZnRlZEN1dChcbiAgICAgICAgc2xvdCxcbiAgICAgICAgZm9ybWF0UmFkaWNhbFRleHQoZXhwciksXG4gICAgICAgIHJlbEVycixcbiAgICAgICAgYERSSUZUICR7bW1EcmlmdC50b0ZpeGVkKDEpfW1tIFx1MjAxNCBFeGFjdCB3YXMgJHtzbG90LmV4YWN0TGFiZWx9YFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN1Ym1pdFJvdW5kZWREZW1vKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbdGhpcy5hY3RpdmVJbmRleF07XG4gICAgaWYgKCFzbG90KSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlDdXQoKTtcbiAgICBjb25zdCBleGFjdFZhbCA9IGV2YWxSYWRpY2FsKHNsb3QucHJvYmxlbS5hbnN3ZXJFeHByKTtcbiAgICBjb25zdCByb3VuZGVkID0gTWF0aC5yb3VuZChleGFjdFZhbCAqIDEwKSAvIDEwO1xuICAgIGNvbnN0IG1tRHJpZnQgPSBNYXRoLm1heCgwLjYsIE1hdGgucm91bmQoTWF0aC5hYnMocm91bmRlZCAtIGV4YWN0VmFsKSAqIDI4ICogMTApIC8gMTAgKyAwLjcpO1xuICAgIHRoaXMuYXBwbHlEcmlmdGVkQ3V0KFxuICAgICAgc2xvdCxcbiAgICAgIGBcdTIyNDgke3JvdW5kZWQudG9GaXhlZCgxKX1gLFxuICAgICAgMC4xNCxcbiAgICAgIGBST1VORElORyBEUklGVCArJHttbURyaWZ0LnRvRml4ZWQoMSl9bW0hIEV4YWN0ICR7c2xvdC5leGFjdExhYmVsfSBwcmV2ZW50cyBjcmFja3MuYFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RXhhY3RDdXQoc2xvdDogRG9tZVBhbmVsU2xvdCwgc3VibWl0dGVkOiBSYWRpY2FsRXhwcik6IHZvaWQge1xuICAgIHNsb3Quc3RhdHVzID0gJ2V4YWN0JztcbiAgICBzbG90LnNraW5JZCA9IHRoaXMuc2F2ZS5zZWxlY3RlZFNraW47XG4gICAgc2xvdC5pbnN0YWxsQW5pbSA9IDA7XG4gICAgc2xvdC5zdWJtaXR0ZWRMYWJlbCA9IGZvcm1hdFJhZGljYWxUZXh0KHN1Ym1pdHRlZCk7XG4gICAgc2xvdC5kcmlmdEFtb3VudCA9IDA7XG5cbiAgICB0aGlzLmV4YWN0Q3V0cysrO1xuICAgIHRoaXMuc3RyZWFrKys7XG4gICAgY29uc3QgdGllckJvbnVzID0gKHNsb3QudGllckluZGV4ICsgMSkgKiA1MDtcbiAgICBjb25zdCBzdHJlYWtCb251cyA9IE1hdGgubWluKDI1MCwgKHRoaXMuc3RyZWFrIC0gMSkgKiAyNSk7XG4gICAgY29uc3QgcG9pbnRzID0gMTAwICsgdGllckJvbnVzICsgc3RyZWFrQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBwb2ludHM7XG5cbiAgICAvLyAzKyBzdHJlYWsgc3RhYmlsaXplcyBzdHJ1Y3R1cmFsIHN0cmVzcyBzbGlnaHRseVxuICAgIGlmICh0aGlzLnN0cmVhayA+PSAzICYmIHRoaXMuc3RyZXNzID4gMCkge1xuICAgICAgdGhpcy5zdHJlc3MgPSBNYXRoLm1heCgwLCB0aGlzLnN0cmVzcyAtIDUpO1xuICAgIH1cblxuICAgIHRoaXMubGFzdEN1dEZsYXNoID0gMTtcbiAgICB0aGlzLmxhc3RDdXRFeGFjdCA9IHRydWU7XG4gICAgdGhpcy5hdWRpby5wbGF5RXhhY3QodGhpcy5zdHJlYWspO1xuICAgIHRoaXMucmVuZGVyZXIuc3Bhd25FeGFjdEJ1cnN0KHNsb3QpO1xuXG4gICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICBgRVhBQ1QgTE9DSyAke3Nsb3QuZXhhY3RMYWJlbH0gICske3BvaW50c30gcHRzJHt0aGlzLnN0cmVhayA+PSAzID8gYCBcdTIwMjIgJHt0aGlzLnN0cmVha314IFNUUkVBS2AgOiAnJ31gLFxuICAgICAgJ2V4YWN0J1xuICAgICk7XG5cbiAgICB0aGlzLmNsZWFyRHJhZnQoKTtcbiAgICB0aGlzLmFkdmFuY2VBZnRlckN1dChzbG90LnRpZXJJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RHJpZnRlZEN1dChcbiAgICBzbG90OiBEb21lUGFuZWxTbG90LFxuICAgIHN1Ym1pdHRlZExhYmVsOiBzdHJpbmcsXG4gICAgcmVsRXJyOiBudW1iZXIsXG4gICAgbWVzc2FnZTogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIHNsb3Quc3RhdHVzID0gJ2RyaWZ0ZWQnO1xuICAgIHNsb3Quc2tpbklkID0gdGhpcy5zYXZlLnNlbGVjdGVkU2tpbjtcbiAgICBzbG90Lmluc3RhbGxBbmltID0gMDtcbiAgICBzbG90LnN1Ym1pdHRlZExhYmVsID0gc3VibWl0dGVkTGFiZWw7XG4gICAgc2xvdC5kcmlmdEFtb3VudCA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAuMjgsIHJlbEVycikpO1xuICAgIHNsb3Qud29iYmxlQW1wID0gMi42ICsgc2xvdC5kcmlmdEFtb3VudCAqIDMuMjtcblxuICAgIC8vIFByb3BhZ2F0ZSBzeW1wYXRoZXRpYyBzdHJ1Y3R1cmFsIHdvYmJsZSB0byBhZGphY2VudCBpbnN0YWxsZWQgcGFuZWxzXG4gICAgZm9yIChsZXQgaSA9IE1hdGgubWF4KDAsIHNsb3QuaW5kZXggLSAyKTsgaSA8IHNsb3QuaW5kZXg7IGkrKykge1xuICAgICAgdGhpcy5zbG90c1tpXS53b2JibGVBbXAgPSBNYXRoLm1heCh0aGlzLnNsb3RzW2ldLndvYmJsZUFtcCwgMS40KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyaWZ0ZWRDdXRzKys7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudGllckhhc0RyaWZ0ID0gdHJ1ZTtcblxuICAgIGNvbnN0IHN0cmVzc0FkZGVkID0gTWF0aC5taW4oMzQsIE1hdGgubWF4KDIyLCBNYXRoLnJvdW5kKDIyICsgcmVsRXJyICogMTgpKSk7XG4gICAgdGhpcy5zdHJlc3MgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RyZXNzICsgc3RyZXNzQWRkZWQpO1xuXG4gICAgdGhpcy5zaGFrZVRpbWUgPSAwLjM2O1xuICAgIHRoaXMuc2hha2VNYWcgPSA3O1xuICAgIHRoaXMubGFzdEN1dEZsYXNoID0gMTtcbiAgICB0aGlzLmxhc3RDdXRFeGFjdCA9IGZhbHNlO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5RHJpZnQoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNwYXduRHJpZnRCdXJzdChzbG90KTtcbiAgICB0aGlzLnNob3dGZWVkYmFjayhgJHttZXNzYWdlfSAoKyR7c3RyZXNzQWRkZWR9JSBTdHJlc3MpYCwgJ2RyaWZ0Jyk7XG5cbiAgICB0aGlzLmNsZWFyRHJhZnQoKTtcblxuICAgIGlmICh0aGlzLnN0cmVzcyA+PSAxMDApIHtcbiAgICAgIHRoaXMudHJpZ2dlclN0cnVjdHVyYWxDb2xsYXBzZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYWR2YW5jZUFmdGVyQ3V0KHNsb3QudGllckluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUFmdGVyQ3V0KGNvbXBsZXRlZFNsb3RUaWVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0SWR4ID0gdGhpcy5hY3RpdmVJbmRleCArIDE7XG5cbiAgICBpZiAobmV4dElkeCA+PSB0aGlzLnNsb3RzLmxlbmd0aCkge1xuICAgICAgLy8gRW50aXJlIERvbWUgQXBleCBDb21wbGV0ZWQhXG4gICAgICB0aGlzLmhhbmRsZVRpZXJDb21wbGV0ZWQoY29tcGxldGVkU2xvdFRpZXIsIHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG5leHRTbG90ID0gdGhpcy5zbG90c1tuZXh0SWR4XTtcbiAgICB0aGlzLmFjdGl2ZUluZGV4ID0gbmV4dElkeDtcbiAgICBuZXh0U2xvdC5zdGF0dXMgPSAnYWN0aXZlJztcblxuICAgIGlmIChuZXh0U2xvdC50aWVySW5kZXggPiBjb21wbGV0ZWRTbG90VGllcikge1xuICAgICAgdGhpcy5oYW5kbGVUaWVyQ29tcGxldGVkKGNvbXBsZXRlZFNsb3RUaWVyLCBmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUaWVyQ29tcGxldGVkKHRpZXJJbmRleDogbnVtYmVyLCBpc0ZpbmFsQXBleDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHRpZXIgPSBUSUVSU1t0aWVySW5kZXhdO1xuICAgIGNvbnN0IGlzUHJpc3RpbmUgPSAhdGhpcy50aWVySGFzRHJpZnQ7XG4gICAgbGV0IG5ld2x5VW5sb2NrZWRTa2luOiBHbGFzc1NraW5JZCB8IG51bGwgPSBudWxsO1xuXG4gICAgaWYgKGlzUHJpc3RpbmUpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwICogKHRpZXJJbmRleCArIDEpO1xuICAgICAgdGhpcy5zYXZlLnByaXN0aW5lVGllcnNUb3RhbCsrO1xuICAgICAgLy8gQ2hlY2sgZm9yIG5ld2x5IHVubG9ja2VkIGdsb3dpbmcgZ2xhc3Mgc2tpblxuICAgICAgZm9yIChjb25zdCBza2luSWQgb2YgR0xBU1NfU0tJTl9PUkRFUikge1xuICAgICAgICBjb25zdCBkZWYgPSBHTEFTU19TS0lOU1tza2luSWRdO1xuICAgICAgICBpZiAoXG4gICAgICAgICAgdGhpcy5zYXZlLnByaXN0aW5lVGllcnNUb3RhbCA+PSBkZWYucmVxdWlyZWRQcmlzdGluZVRpZXJzICYmXG4gICAgICAgICAgIXRoaXMuc2F2ZS51bmxvY2tlZFNraW5zLmluY2x1ZGVzKHNraW5JZClcbiAgICAgICAgKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkU2tpbnMucHVzaChza2luSWQpO1xuICAgICAgICAgIHRoaXMuc2F2ZS5zZWxlY3RlZFNraW4gPSBza2luSWQ7XG4gICAgICAgICAgbmV3bHlVbmxvY2tlZFNraW4gPSBza2luSWQ7XG4gICAgICAgICAgLy8gVXBncmFkZSBleGlzdGluZyBleGFjdCBwYW5lbHMgdG8gY2VsZWJyYXRlIHRoZSBuZXdseSB1bmxvY2tlZCBnbGFzcyFcbiAgICAgICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgICAgICAgaWYgKHMuc3RhdHVzID09PSAnZXhhY3QnKSBzLnNraW5JZCA9IHNraW5JZDtcbiAgICAgICAgICB9XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoaXNGaW5hbEFwZXgpIHtcbiAgICAgIHRoaXMuc2F2ZS5kb21lc0NvbXBsZXRlZCsrO1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduQXBleENlbGVicmF0aW9uKHRoaXMuc2F2ZS5zZWxlY3RlZFNraW4pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd0aWVyX2NvbXBsZXRlJztcbiAgICB9XG5cbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy51cGRhdGVHbGFzc1VJKCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIGlmIChuZXdseVVubG9ja2VkU2tpbikge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VW5sb2NrKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRpZXIoKTtcbiAgICB9XG5cbiAgICAvLyBDb25maWd1cmUgbW9kYWxcbiAgICB0aGlzLmVsTW9kYWxFeWVicm93LnRleHRDb250ZW50ID0gaXNGaW5hbEFwZXhcbiAgICAgID8gJ0dFT0RFU0lDIERPTUUgQ09NUExFVEUnXG4gICAgICA6IGBUSUVSICR7dGllckluZGV4ICsgMX0gU0VBTEVEYDtcbiAgICB0aGlzLmVsTW9kYWxIZWFkaW5nLnRleHRDb250ZW50ID0gaXNGaW5hbEFwZXhcbiAgICAgID8gJ0FQRVggS0VZU1RPTkUgTE9DS0VEJ1xuICAgICAgOiBgJHt0aWVyLnNob3J0TmFtZS50b1VwcGVyQ2FzZSgpfSBDT01QTEVURWA7XG5cbiAgICB0aGlzLmVsTW9kYWxCb2R5LnRleHRDb250ZW50ID0gaXNGaW5hbEFwZXhcbiAgICAgID8gaXNQcmlzdGluZVxuICAgICAgICA/ICdGbGF3bGVzcyBnZW9tZXRyaWMgcHJlY2lzaW9uISBBbGwgMjEgcGFuZWxzIGNvbnZlcmdlZCBhdCB0aGUgYXBleCB3aXRoIHplcm8gcm91bmRpbmcgZXJyb3IuJ1xuICAgICAgICA6ICdUaGUgYXBleCBpcyBzZWFsZWQsIHRob3VnaCBtaWNyby1kcmlmdCBsZWZ0IHN0cnVjdHVyYWwgc3RyZXNzIGluIHRoZSBsb3dlciB0cnVzc2VzLiBUcnkgYWdhaW4gZm9yIGEgMTAwJSBQcmlzdGluZSBEb21lISdcbiAgICAgIDogaXNQcmlzdGluZVxuICAgICAgPyBgUHJpc3RpbmUgJHt0aWVyLnNob3J0TmFtZX0hIFplcm8gZGltZW5zaW9uYWwgZHJpZnQgZWFybmVkIGEgKyR7MjUwICogKHRpZXJJbmRleCArIDEpfSBwcmVjaXNpb24gYm9udXMuYFxuICAgICAgOiBgJHt0aWVyLnNob3J0TmFtZX0gYXNzZW1ibGVkIHdpdGggJHt0aGlzLnN0cmVzc30lIHN0cnVjdHVyYWwgc3RyZXNzLiBLZWVwIGV4YWN0IHJhdGlvcyBzaGFycCBpbiB0aGUgbmV4dCB0aWVyIWA7XG5cbiAgICBpZiAobmV3bHlVbmxvY2tlZFNraW4pIHtcbiAgICAgIGNvbnN0IGRlZiA9IEdMQVNTX1NLSU5TW25ld2x5VW5sb2NrZWRTa2luXTtcbiAgICAgIHRoaXMuZWxNb2RhbFVubG9jay5oaWRkZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuZWxNb2RhbFVubG9jay50ZXh0Q29udGVudCA9IGBORVcgR0xPV0lORyBHTEFTUyBVTkxPQ0tFRDogJHtkZWYubmFtZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxNb2RhbFVubG9jay5oaWRkZW4gPSB0cnVlO1xuICAgIH1cblxuICAgIHRoaXMuZWxNb2RhbFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIGNvbnN0IGRvbmVDb3VudCA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnN0YXR1cyA9PT0gJ2V4YWN0JyB8fCBzLnN0YXR1cyA9PT0gJ2RyaWZ0ZWQnKS5sZW5ndGg7XG4gICAgdGhpcy5lbE1vZGFsRXhhY3QudGV4dENvbnRlbnQgPSBgJHt0aGlzLmV4YWN0Q3V0c30gLyAke2RvbmVDb3VudH1gO1xuICAgIHRoaXMuZWxNb2RhbFN0cmVzcy50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RyZXNzfSVgO1xuICAgIHRoaXMuZWxCdG5Nb2RhbFByaW1hcnkudGV4dENvbnRlbnQgPSBpc0ZpbmFsQXBleCA/ICdCVUlMRCBORVcgRE9NRScgOiAnTkVYVCBUSUVSJztcbiAgICB0aGlzLmVsUmVzdWx0T3ZlcmxheS5oaWRkZW4gPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclN0cnVjdHVyYWxDb2xsYXBzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5hdWRpby5wbGF5Q29sbGFwc2UoKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIHRoaXMuZWxNb2RhbEV5ZWJyb3cudGV4dENvbnRlbnQgPSAnU1RSVUNUVVJBTCBTVFJFU1MgMTAwJSc7XG4gICAgdGhpcy5lbE1vZGFsSGVhZGluZy50ZXh0Q29udGVudCA9ICdUUlVTUyBGUkFDVFVSRSc7XG4gICAgdGhpcy5lbE1vZGFsQm9keS50ZXh0Q29udGVudCA9XG4gICAgICAnQ3VtdWxhdGl2ZSByb3VuZGluZyBkcmlmdCB3YXJwZWQgdGhlIGdlb2Rlc2ljIHRydXNzIGJleW9uZCB0b2xlcmFuY2UuIFVzZSBleGFjdCBcdTIyMUEyIGFuZCBcdTIyMUEzIHJhZGljYWwgcmF0aW9zIHNvIGV2ZXJ5IGZhY2V0IGxvY2tzIGZsdXNoLic7XG4gICAgdGhpcy5lbE1vZGFsVW5sb2NrLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5lbE1vZGFsU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgY29uc3QgZG9uZUNvdW50ID0gdGhpcy5zbG90cy5maWx0ZXIoKHMpID0+IHMuc3RhdHVzID09PSAnZXhhY3QnIHx8IHMuc3RhdHVzID09PSAnZHJpZnRlZCcpLmxlbmd0aDtcbiAgICB0aGlzLmVsTW9kYWxFeGFjdC50ZXh0Q29udGVudCA9IGAke3RoaXMuZXhhY3RDdXRzfSAvICR7ZG9uZUNvdW50fWA7XG4gICAgdGhpcy5lbE1vZGFsU3RyZXNzLnRleHRDb250ZW50ID0gJzEwMCUnO1xuICAgIHRoaXMuZWxCdG5Nb2RhbFByaW1hcnkudGV4dENvbnRlbnQgPSAnUkVCVUlMRCBET01FJztcbiAgICB0aGlzLmVsUmVzdWx0T3ZlcmxheS5oaWRkZW4gPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTW9kYWxQcmltYXJ5QWN0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuZWxSZXN1bHRPdmVybGF5LmhpZGRlbiA9IHRydWU7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGllcl9jb21wbGV0ZScpIHtcbiAgICAgIHRoaXMudGllckhhc0RyaWZ0ID0gZmFsc2U7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICBjb25zdCBuZXh0VGllciA9IFRJRVJTW3RoaXMuc2xvdHNbdGhpcy5hY3RpdmVJbmRleF0/LnRpZXJJbmRleCA/PyAwXTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGBBZHZhbmNpbmcgdG8gJHtuZXh0VGllci5uYW1lfTogJHtuZXh0VGllci5zdWJ0aXRsZX1gLCAnaW5mbycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3Qmx1ZXByaW50KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVHdWlkZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3aWxsT3BlbiA9IHRoaXMuZWxHdWlkZVBhbmVsLmhpZGRlbjtcbiAgICB0aGlzLmVsR3VpZGVQYW5lbC5oaWRkZW4gPSAhd2lsbE9wZW47XG4gICAgdGhpcy5lbEJ0bkd1aWRlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKHdpbGxPcGVuKSk7XG4gICAgaWYgKHdpbGxPcGVuKSB7XG4gICAgICB0aGlzLmVsR2xhc3NQb3BvdmVyLmhpZGRlbiA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobXNnOiBzdHJpbmcsIHRvbmU6ICdleGFjdCcgfCAnZHJpZnQnIHwgJ3dhcm4nIHwgJ2luZm8nKTogdm9pZCB7XG4gICAgdGhpcy5lbEZlZWRiYWNrQmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZWxGZWVkYmFja0Jhbm5lci5jbGFzc05hbWUgPSBgZmVlZGJhY2stYmFubmVyIGZlZWRiYWNrLWJhbm5lci0tJHt0b25lfWA7XG4gICAgdGhpcy5lbEZlZWRiYWNrQmFubmVyLmhpZGRlbiA9IGZhbHNlO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IDMuMjtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZVNsb3QgPSB0aGlzLnNsb3RzW3RoaXMuYWN0aXZlSW5kZXhdO1xuICAgIGNvbnN0IHRpZXJJZHggPSBhY3RpdmVTbG90ID8gYWN0aXZlU2xvdC50aWVySW5kZXggOiBUSUVSUy5sZW5ndGggLSAxO1xuICAgIGNvbnN0IHRpZXIgPSBUSUVSU1t0aWVySWR4XTtcblxuICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnN0YXR1cyA9PT0gJ2V4YWN0JyB8fCBzLnN0YXR1cyA9PT0gJ2RyaWZ0ZWQnKS5sZW5ndGg7XG4gICAgdGhpcy5lbEh1ZFRpZXJOYW1lLnRleHRDb250ZW50ID0gdGllci5uYW1lO1xuICAgIHRoaXMuZWxIdWRQYW5lbENvdW50LnRleHRDb250ZW50ID0gYCR7Y29tcGxldGVkfSAvICR7dGhpcy5zbG90cy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsSHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5lbEh1ZFN0cmVhay50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RyZWFrfXhgO1xuXG4gICAgdGhpcy5lbEh1ZFN0cmVzc1BjdC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RyZXNzfSVgO1xuICAgIHRoaXMuZWxTdHJlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7dGhpcy5zdHJlc3N9JWA7XG4gICAgdGhpcy5lbFN0cmVzc1RyYWNrLnNldEF0dHJpYnV0ZSgnYXJpYS12YWx1ZW5vdycsIFN0cmluZyh0aGlzLnN0cmVzcykpO1xuICAgIHRoaXMuZWxTdHJlc3NGaWxsLmRhdGFzZXQubGV2ZWwgPVxuICAgICAgdGhpcy5zdHJlc3MgPj0gNzAgPyAnY3JpdGljYWwnIDogdGhpcy5zdHJlc3MgPj0gMzUgPyAnd2FybicgOiAnc2FmZSc7XG5cbiAgICBpZiAoYWN0aXZlU2xvdCkge1xuICAgICAgdGhpcy5lbEN1dHRlclNsb3RMYWJlbC50ZXh0Q29udGVudCA9IGBQQU5FTCAke2FjdGl2ZVNsb3QuaW5kZXggKyAxfSBcdTIwMjIgJHthY3RpdmVTbG90LnByb2JsZW0ua2luZH1gO1xuICAgICAgdGhpcy5lbEN1dHRlclByb21wdC50ZXh0Q29udGVudCA9IGFjdGl2ZVNsb3QucHJvYmxlbS5wcm9tcHRUZXh0O1xuICAgIH1cblxuICAgIHRoaXMuZWxDdXR0ZXJQcmlzdGluZUJhZGdlLnRleHRDb250ZW50ID0gdGhpcy50aWVySGFzRHJpZnQgPyAnRFJJRlRFRCcgOiAnUFJJU1RJTkUnO1xuICAgIHRoaXMuZWxDdXR0ZXJQcmlzdGluZUJhZGdlLmRhdGFzZXQuc3RhdGUgPSB0aGlzLnRpZXJIYXNEcmlmdCA/ICdkcmlmdGVkJyA6ICdwcmlzdGluZSc7XG5cbiAgICB0aGlzLnVwZGF0ZVN0YW1wVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RhbXBVSSgpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXh0ID0gZm9ybWF0UmF3RHJhZnRUZXh0KHRoaXMuZHJhZnROdW0sIHRoaXMuZHJhZnRSYWQsIHRoaXMudXNlRGVuLCB0aGlzLmRyYWZ0RGVuKTtcbiAgICBpZiAoIXRleHQpIHtcbiAgICAgIHRoaXMuZWxTdGFtcFByZXZpZXcuaW5uZXJIVE1MID0gJzxzcGFuIGNsYXNzPVwic3RhbXAtcGxhY2Vob2xkZXJcIj5UYXAgZGlnaXRzIG9yICZyYWRpYzs8L3NwYW4+JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbFN0YW1wUHJldmlldy50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgfVxuXG4gICAgdGhpcy5lbFN0YW1wUGFydC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnVzZURlbiAmJiB0aGlzLmVkaXRpbmdEZW4gPyAnRURJVElORyBERU5PTUlOQVRPUicgOiAnTlVNRVJBVE9SIC8gUkFESUNBTCc7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmJ0bi1yYWQnKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHIgPSBOdW1iZXIoYnRuLmRhdGFzZXQucmFkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1hY3RpdmUnLCByID09PSB0aGlzLmRyYWZ0UmFkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5GcmFjVG9nZ2xlLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWFjdGl2ZScsIHRoaXMudXNlRGVuKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2xhc3NVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVEZWYgPSBHTEFTU19TS0lOU1t0aGlzLnNhdmUuc2VsZWN0ZWRTa2luXTtcbiAgICB0aGlzLmVsR2xhc3NEb3Quc3R5bGUuYmFja2dyb3VuZCA9IGFjdGl2ZURlZi5kb3RDb2xvcjtcbiAgICB0aGlzLmVsR2xhc3NEb3Quc3R5bGUuYm94U2hhZG93ID0gYDAgMCA4cHggJHthY3RpdmVEZWYuZG90Q29sb3J9YDtcbiAgICB0aGlzLmVsR2xhc3NOYW1lLnRleHRDb250ZW50ID0gYWN0aXZlRGVmLnNob3J0TmFtZTtcblxuICAgIHRoaXMuZWxHbGFzc09wdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBza2luSWQgb2YgR0xBU1NfU0tJTl9PUkRFUikge1xuICAgICAgY29uc3QgZGVmID0gR0xBU1NfU0tJTlNbc2tpbklkXTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlLnVubG9ja2VkU2tpbnMuaW5jbHVkZXMoc2tpbklkKTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5zYXZlLnNlbGVjdGVkU2tpbiA9PT0gc2tpbklkO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGdsYXNzLW9wdGlvbiR7c2VsZWN0ZWQgPyAnIGlzLXNlbGVjdGVkJyA6ICcnfSR7IXVubG9ja2VkID8gJyBpcy1sb2NrZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICF1bmxvY2tlZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xhc3MtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7ZGVmLmRvdENvbG9yfTtib3gtc2hhZG93OjAgMCA4cHggJHtkZWYuZG90Q29sb3J9XCI+PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImdsYXNzLW9wdGlvbl9fbWV0YVwiPlxuICAgICAgICAgIDxzdHJvbmc+JHtkZWYubmFtZX08L3N0cm9uZz5cbiAgICAgICAgICA8c21hbGw+JHt1bmxvY2tlZCA/IChzZWxlY3RlZCA/ICdBY3RpdmUgR2xhc3MnIDogJ1RhcCB0byBFcXVpcCcpIDogZGVmLnVubG9ja1JlcXVpcmVtZW50fTwvc21hbGw+XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVRhcCgpO1xuICAgICAgICAgIHRoaXMuc2F2ZS5zZWxlY3RlZFNraW4gPSBza2luSWQ7XG4gICAgICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgICAgICAgIGlmIChzLnN0YXR1cyA9PT0gJ2V4YWN0Jykgcy5za2luSWQgPSBza2luSWQ7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgICAgICB0aGlzLnVwZGF0ZUdsYXNzVUkoKTtcbiAgICAgICAgICB0aGlzLmVsR2xhc3NQb3BvdmVyLmhpZGRlbiA9IHRydWU7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5lbEdsYXNzT3B0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZVVJKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5lbEJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgICB0aGlzLmVsTXV0ZUljb24udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdTI3MTUnIDogJ1x1MjY2Qic7XG4gICAgdGhpcy5lbEJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtbXV0ZWQnLCBtdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lIC0gZHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5sYXN0Q3V0Rmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLmxhc3RDdXRGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMubGFzdEN1dEZsYXNoIC0gZHQgKiAyLjUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZWxGZWVkYmFja0Jhbm5lci5oaWRkZW4gPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBpZiAoKHNsb3Quc3RhdHVzID09PSAnZXhhY3QnIHx8IHNsb3Quc3RhdHVzID09PSAnZHJpZnRlZCcpICYmIHNsb3QuaW5zdGFsbEFuaW0gPCAxKSB7XG4gICAgICAgIHNsb3QuaW5zdGFsbEFuaW0gPSBNYXRoLm1pbigxLCBzbG90Lmluc3RhbGxBbmltICsgZHQgKiA0LjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlRWZmZWN0cyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzbG90czogdGhpcy5zbG90cyxcbiAgICAgIGFjdGl2ZUluZGV4OiB0aGlzLmFjdGl2ZUluZGV4LFxuICAgICAgc3RyZXNzOiB0aGlzLnN0cmVzcyxcbiAgICAgIHNlbGVjdGVkU2tpbjogdGhpcy5zYXZlLnNlbGVjdGVkU2tpbixcbiAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgIHNoYWtlVGltZTogdGhpcy5zaGFrZVRpbWUsXG4gICAgICBzaGFrZU1hZzogdGhpcy5zaGFrZU1hZyxcbiAgICAgIGxhc3RDdXRGbGFzaDogdGhpcy5sYXN0Q3V0Rmxhc2gsXG4gICAgICBsYXN0Q3V0RXhhY3Q6IHRoaXMubGFzdEN1dEV4YWN0LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgdGljayA9IChub3dNczogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5sYXN0RnJhbWVNcyA9PT0gMCkgdGhpcy5sYXN0RnJhbWVNcyA9IG5vd01zO1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93TXMgLSB0aGlzLmxhc3RGcmFtZU1zKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdEZyYW1lTXMgPSBub3dNcztcblxuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5zbG90c1t0aGlzLmFjdGl2ZUluZGV4XTtcbiAgICBjb25zdCBwb3MgPSB0aGlzLnJlbmRlcmVyLmdldEFjdGl2ZVBhbmVsU2NyZWVuUG9zKGFjdGl2ZSk7XG4gICAgY29uc3QgY29tcGxldGVkID0gdGhpcy5zbG90cy5maWx0ZXIoKHMpID0+IHMuc3RhdHVzID09PSAnZXhhY3QnIHx8IHMuc3RhdHVzID09PSAnZHJpZnRlZCcpLmxlbmd0aDtcbiAgICBjb25zdCBub3JtYWxpemVkU2NyZWVuID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgID8gJ3RpdGxlJ1xuICAgICAgICA6IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInXG4gICAgICAgID8gJ2dhbWVvdmVyJ1xuICAgICAgICA6ICdwbGF5aW5nJztcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IG5vcm1hbGl6ZWRTY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwoKDEwMCAtIHRoaXMuc3RyZXNzKSAvIDI1KSksXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgc3RyZXNzOiB0aGlzLnN0cmVzcyxcbiAgICAgIHRpZXJJbmRleDogYWN0aXZlID8gYWN0aXZlLnRpZXJJbmRleCA6IFRJRVJTLmxlbmd0aCAtIDEsXG4gICAgICBhY3RpdmVQYW5lbEluZGV4OiB0aGlzLmFjdGl2ZUluZGV4LFxuICAgICAgcGFuZWxzQ29tcGxldGVkOiBjb21wbGV0ZWQsXG4gICAgICB0b3RhbFBhbmVsczogdGhpcy5zbG90cy5sZW5ndGgsXG4gICAgICBleGFjdEN1dHM6IHRoaXMuZXhhY3RDdXRzLFxuICAgICAgZHJpZnRlZEN1dHM6IHRoaXMuZHJpZnRlZEN1dHMsXG4gICAgICBzZWxlY3RlZFNraW46IHRoaXMuc2F2ZS5zZWxlY3RlZFNraW4sXG4gICAgICB1bmxvY2tlZFNraW5zOiBbLi4udGhpcy5zYXZlLnVubG9ja2VkU2tpbnNdLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQocG9zLngpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHBvcy55KSxcbiAgICAgICAgdGFyZ2V0QW5zd2VyOiBhY3RpdmUgPyBhY3RpdmUuZXhhY3RMYWJlbCA6ICcnLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYucmVuZGVyRnJhbWUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRFeGFjdEZvclRlc3QoKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBzZWxmLnNsb3RzW3NlbGYuYWN0aXZlSW5kZXhdO1xuICAgICAgICBpZiAoIXNsb3QgfHwgc2VsZi5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBzZWxmLmFwcGx5RXhhY3RDdXQoc2xvdCwgc2xvdC5wcm9ibGVtLmFuc3dlckV4cHIpO1xuICAgICAgfSxcbiAgICAgIHN1Ym1pdEFwcHJveEZvclRlc3QoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuaGFuZGxlU3VibWl0Um91bmRlZERlbW8oKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG4gIG5ldyBBcGV4R2xhc3NHYW1lKCk7XG59XG5cbmJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixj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RixFQUFFLE1BQU0sWUFBWSxXQUFXLE9BQU8sWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLElBQUksS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUEsTUFDN0YsRUFBRSxNQUFNLFlBQVksV0FBVyxPQUFPLFlBQVksUUFBUSxPQUFPLEVBQUUsS0FBSyxJQUFJLEtBQUssR0FBRyxLQUFLLEVBQUUsRUFBRTtBQUFBLE1BQzdGLEVBQUUsTUFBTSxZQUFZLFdBQVcsUUFBUSxZQUFZLE9BQU8sT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUEsSUFDL0Y7QUFBQTtBQUFBLElBRUE7QUFBQSxNQUNFLEVBQUUsTUFBTSxZQUFZLFdBQVcsT0FBTyxZQUFZLFFBQVEsT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUEsTUFDN0YsRUFBRSxNQUFNLFlBQVksV0FBVyxRQUFRLFlBQVksT0FBTyxPQUFPLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEVBQUUsRUFBRTtBQUFBLE1BQzVGLEVBQUUsTUFBTSxZQUFZLFdBQVcsUUFBUSxZQUFZLE9BQU8sT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUEsTUFDN0YsRUFBRSxNQUFNLFlBQVksV0FBVyxPQUFPLFlBQVksUUFBUSxPQUFPLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEVBQUUsRUFBRTtBQUFBLE1BQzVGLEVBQUUsTUFBTSxZQUFZLFdBQVcsUUFBUSxZQUFZLE9BQU8sT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxPQUFPLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUEsSUFDOUY7QUFBQTtBQUFBLElBRUE7QUFBQSxNQUNFLEVBQUUsTUFBTSxZQUFZLFdBQVcsT0FBTyxZQUFZLFFBQVEsT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQTtBQUFBLE1BQzVGLEVBQUUsTUFBTSxZQUFZLFdBQVcsUUFBUSxZQUFZLFFBQVEsT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQTtBQUFBLE1BQzdGLEVBQUUsTUFBTSxZQUFZLFdBQVcsT0FBTyxZQUFZLFFBQVEsT0FBTyxFQUFFLEtBQUssSUFBSSxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQTtBQUFBLE1BQzdGLEVBQUUsTUFBTSxZQUFZLFdBQVcsUUFBUSxZQUFZLE9BQU8sT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQTtBQUFBLE1BQzVGLEVBQUUsTUFBTSxZQUFZLFdBQVcsT0FBTyxZQUFZLFFBQVEsT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQTtBQUFBLE1BQzVGLEVBQUUsTUFBTSxZQUFZLFdBQVcsUUFBUSxZQUFZLFFBQVEsT0FBTyxFQUFFLEtBQUssSUFBSSxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQTtBQUFBLE1BQzlGLEVBQUUsTUFBTSxZQUFZLFdBQVcsUUFBUSxZQUFZLE9BQU8sT0FBTyxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxFQUFFLEVBQUU7QUFBQTtBQUFBLElBQzlGO0FBQUE7QUFBQSxJQUVBO0FBQUEsTUFDRSxFQUFFLE1BQU0sWUFBWSxXQUFXLE9BQU8sWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUE7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUE7QUFBQSxNQUM3RixFQUFFLE1BQU0sWUFBWSxXQUFXLE9BQU8sWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUE7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLE9BQU8sWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUE7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxPQUFPLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUE7QUFBQSxNQUM1RixFQUFFLE1BQU0sWUFBWSxXQUFXLFFBQVEsWUFBWSxRQUFRLE9BQU8sRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssRUFBRSxFQUFFO0FBQUE7QUFBQSxJQUMvRjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLFdBQVcsTUFBNEI7QUFDOUMsUUFBSSxJQUFJLFNBQVM7QUFDakIsV0FBTyxNQUFNO0FBQ1gsV0FBSztBQUNMLFVBQUssSUFBSSxhQUFjO0FBQ3ZCLFVBQUksSUFBSSxLQUFLLEtBQUssSUFBSyxNQUFNLElBQUssSUFBSSxDQUFDO0FBQ3ZDLFVBQUssSUFBSSxLQUFLLEtBQUssSUFBSyxNQUFNLEdBQUksS0FBSyxDQUFDLElBQUs7QUFDN0MsZUFBUyxJQUFLLE1BQU0sUUFBUyxLQUFLO0FBQUEsSUFDcEM7QUFBQSxFQUNGO0FBRU8sV0FBUyx3QkFDZCxXQUNBLE9BQ0EsTUFDbUI7QUFDbkIsVUFBTSxPQUFPLENBQUMsR0FBRyxXQUFXLEtBQUssSUFBSSxXQUFXLFdBQVcsU0FBUyxDQUFDLENBQUMsQ0FBQztBQUN2RSxVQUFNLE9BQU8sV0FBVyxPQUFPLFlBQVksR0FBRztBQUc5QyxhQUFTLElBQUksS0FBSyxTQUFTLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDeEMsWUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxFQUFFO0FBQ3JDLE9BQUMsS0FBSyxDQUFDLEdBQUcsS0FBSyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLEtBQUssQ0FBQyxDQUFDO0FBQUEsSUFDeEM7QUFFQSxVQUFNLFVBQTZCLENBQUM7QUFDcEMsYUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsWUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLE1BQU07QUFDaEMsWUFBTSxhQUFhO0FBQUEsUUFDakIsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLE1BQ047QUFDQSxZQUFNLGFBQWEsZ0JBQWdCLElBQUksTUFBTSxJQUFJLFVBQVU7QUFDM0QsY0FBUSxLQUFLO0FBQUEsUUFDWCxJQUFJLElBQUksU0FBUyxLQUFLLENBQUMsSUFBSSxJQUFJO0FBQUEsUUFDL0I7QUFBQSxRQUNBLE1BQU0sSUFBSTtBQUFBLFFBQ1YsV0FBVyxJQUFJO0FBQUEsUUFDZixZQUFZLElBQUk7QUFBQSxRQUNoQixXQUFXLGdCQUFnQixJQUFJLEtBQUs7QUFBQSxRQUNwQztBQUFBLFFBQ0EsWUFBWSxjQUFjLFVBQVU7QUFBQSxRQUNwQyxPQUFPLElBQUksTUFBTTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7OztBQ2hQTyxNQUFNLFFBQW1CO0FBQUEsSUFDOUI7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxJQUNaO0FBQUEsRUFDRjtBQUVPLE1BQU0sY0FBaUQ7QUFBQSxJQUM1RCxNQUFNO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxtQkFBbUI7QUFBQSxNQUNuQix1QkFBdUI7QUFBQSxNQUN2QixTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsVUFBVTtBQUFBLE1BQ1IsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsbUJBQW1CO0FBQUEsTUFDbkIsdUJBQXVCO0FBQUEsTUFDdkIsU0FBUztBQUFBLE1BQ1QsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLG1CQUFtQjtBQUFBLE1BQ25CLHVCQUF1QjtBQUFBLE1BQ3ZCLFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxtQkFBbUI7QUFBQSxNQUNuQix1QkFBdUI7QUFBQSxNQUN2QixTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsSUFDWjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLG1CQUFrQyxDQUFDLFFBQVEsWUFBWSxTQUFTLFFBQVE7QUFFOUUsTUFBTSxlQUF5QjtBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLG9CQUFvQjtBQUFBLElBQ3BCLGVBQWUsQ0FBQyxNQUFNO0FBQUEsSUFDdEIsY0FBYztBQUFBLElBQ2QsZ0JBQWdCO0FBQUEsRUFDbEI7QUFjTyxXQUFTLGVBQWUsTUFBYyxZQUEwQztBQUNyRixVQUFNLE9BQWlCO0FBQUE7QUFBQSxNQUVyQjtBQUFBLFFBQ0UsRUFBRSxHQUFHLElBQU0sR0FBRyxFQUFJO0FBQUEsUUFDbEIsRUFBRSxHQUFHLE9BQU8sR0FBRyxFQUFJO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxFQUFJO0FBQUEsUUFDbEIsRUFBRSxHQUFHLEdBQUssR0FBRyxFQUFJO0FBQUEsTUFDbkI7QUFBQTtBQUFBLE1BRUE7QUFBQSxRQUNFLEVBQUUsR0FBRyxPQUFPLEdBQUcsS0FBSztBQUFBLFFBQ3BCLEVBQUUsR0FBRyxPQUFPLEdBQUcsS0FBSztBQUFBLFFBQ3BCLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLFFBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLE1BQ3JCO0FBQUE7QUFBQSxNQUVBO0FBQUEsUUFDRSxFQUFFLEdBQUcsT0FBTyxHQUFHLElBQUs7QUFBQSxRQUNwQixFQUFFLEdBQUcsT0FBTyxHQUFHLEtBQUs7QUFBQSxRQUNwQixFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUNuQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUs7QUFBQSxNQUNyQjtBQUFBO0FBQUEsTUFFQTtBQUFBLFFBQ0UsRUFBRSxHQUFHLE9BQU8sR0FBRyxLQUFLO0FBQUEsUUFDcEIsRUFBRSxHQUFHLE9BQU8sR0FBRyxLQUFLO0FBQUEsUUFDcEIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsUUFDbkIsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBRUEsVUFBTSxPQUFhLEVBQUUsR0FBRyxHQUFLLEdBQUcsRUFBSTtBQUVwQyxVQUFNLGdCQUE0RSxDQUFDO0FBR25GLGFBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLFlBQU0sTUFBTSxLQUFLLENBQUM7QUFDbEIsWUFBTSxNQUFNLEtBQUssSUFBSSxDQUFDO0FBRXRCLG9CQUFjLEtBQUssRUFBRSxXQUFXLEdBQUcsSUFBSSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSSxDQUFDLEVBQUUsQ0FBQztBQUN2RSxvQkFBYyxLQUFLLEVBQUUsV0FBVyxHQUFHLElBQUksSUFBSSxDQUFDLEdBQUcsSUFBSSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksQ0FBQyxFQUFFLENBQUM7QUFFdkUsVUFBSSxJQUFJLE1BQU0sR0FBRztBQUNmLHNCQUFjLEtBQUssRUFBRSxXQUFXLEdBQUcsSUFBSSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSSxDQUFDLEVBQUUsQ0FBQztBQUN2RSxzQkFBYyxLQUFLLEVBQUUsV0FBVyxHQUFHLElBQUksSUFBSSxDQUFDLEdBQUcsSUFBSSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksQ0FBQyxFQUFFLENBQUM7QUFBQSxNQUN6RSxPQUFPO0FBQ0wsc0JBQWMsS0FBSyxFQUFFLFdBQVcsR0FBRyxJQUFJLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSSxDQUFDLEdBQUcsSUFBSSxJQUFJLENBQUMsRUFBRSxDQUFDO0FBQ3ZFLHNCQUFjLEtBQUssRUFBRSxXQUFXLEdBQUcsSUFBSSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSSxDQUFDLEVBQUUsQ0FBQztBQUFBLE1BQ3pFO0FBRUEsb0JBQWMsS0FBSyxFQUFFLFdBQVcsR0FBRyxJQUFJLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSSxDQUFDLEdBQUcsSUFBSSxJQUFJLENBQUMsRUFBRSxDQUFDO0FBQ3ZFLG9CQUFjLEtBQUssRUFBRSxXQUFXLEdBQUcsSUFBSSxJQUFJLENBQUMsR0FBRyxJQUFJLElBQUksQ0FBQyxHQUFHLElBQUksSUFBSSxDQUFDLEVBQUUsQ0FBQztBQUFBLElBQ3pFO0FBR0EsVUFBTSxRQUFRLEtBQUssQ0FBQztBQUNwQixrQkFBYyxLQUFLLEVBQUUsV0FBVyxHQUFHLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLEtBQUssQ0FBQztBQUN6RSxrQkFBYyxLQUFLLEVBQUUsV0FBVyxHQUFHLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLEtBQUssQ0FBQztBQUV6RSxrQkFBYyxLQUFLLEVBQUUsV0FBVyxHQUFHLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLEtBQUssQ0FBQztBQUV6RSxVQUFNLGVBQWUsTUFBTTtBQUFBLE1BQUksQ0FBQyxTQUM5Qix3QkFBd0IsS0FBSyxPQUFPLEtBQUssWUFBWSxJQUFJO0FBQUEsSUFDM0Q7QUFDQSxVQUFNLGFBQWEsQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRTlCLFdBQU8sY0FBYyxJQUFJLENBQUMsS0FBSyxRQUFRO0FBQ3JDLFlBQU0sT0FBTyxXQUFXLElBQUksU0FBUztBQUNyQyxZQUFNLFVBQVUsYUFBYSxJQUFJLFNBQVMsRUFBRSxJQUFJO0FBQ2hELGFBQU87QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLFdBQVcsSUFBSTtBQUFBLFFBQ2YsSUFBSSxJQUFJO0FBQUEsUUFDUixJQUFJLElBQUk7QUFBQSxRQUNSLElBQUksSUFBSTtBQUFBLFFBQ1IsUUFBUSxRQUFRLElBQUksV0FBVztBQUFBLFFBQy9CO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixhQUFhO0FBQUEsUUFDYixjQUFjLE1BQU07QUFBQSxRQUNwQixhQUFhO0FBQUEsUUFDYixXQUFXO0FBQUEsUUFDWCxhQUFhLE1BQU07QUFBQSxRQUNuQixZQUFZLE1BQU0sS0FBSztBQUFBLFFBQ3ZCLGdCQUFnQjtBQUFBLFFBQ2hCLFlBQVksa0JBQWtCLFFBQVEsVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixDQUFDO0FBQUEsRUFDSDs7O0FDaktPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFVBQVU7QUFBQSxJQUNWLFFBQVE7QUFBQSxJQUNSLFNBQVM7QUFBQSxJQUNULE1BQU07QUFBQSxJQUNOLFlBQXdCLENBQUM7QUFBQSxJQUN6QixRQUF1QixDQUFDO0FBQUE7QUFBQSxJQUd4QixjQUFjO0FBQUEsSUFDZCxjQUFjO0FBQUEsSUFDZCxjQUFjO0FBQUEsSUFDZCxjQUFjO0FBQUEsSUFFdEIsWUFBWSxRQUEyQjtBQUNyQyxXQUFLLFNBQVM7QUFDZCxZQUFNLE1BQU0sT0FBTyxXQUFXLElBQUk7QUFDbEMsVUFBSSxDQUFDLEtBQUs7QUFDUixjQUFNLElBQUksTUFBTSxxQ0FBcUM7QUFBQSxNQUN2RDtBQUNBLFdBQUssTUFBTTtBQUVYLFdBQUssVUFBVSxJQUFJLE1BQU07QUFDekIsV0FBSyxRQUFRLFNBQVMsTUFBTTtBQUMxQixhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUNBLFdBQUssUUFBUSxNQUFNO0FBRW5CLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssTUFBTSxLQUFLO0FBQUEsVUFDZCxHQUFHLEtBQUssT0FBTztBQUFBLFVBQ2YsR0FBRyxLQUFLLE9BQU87QUFBQSxVQUNmLE9BQU8sT0FBUSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQy9CLE1BQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzVCLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzlCLE9BQU8sS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsUUFDbkMsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLE9BQU87QUFBQSxJQUNkO0FBQUEsSUFFQSxTQUFlO0FBQ2IsV0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDbkQsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLE9BQU8sVUFBVTtBQUM1QyxXQUFLLFNBQVMsS0FBSyxJQUFJLEtBQUssT0FBTyxXQUFXO0FBQzlDLFdBQUssT0FBTyxRQUFRLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQ3BELFdBQUssT0FBTyxTQUFTLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQ3RELFdBQUssT0FBTyxNQUFNLFFBQVEsR0FBRyxLQUFLLEtBQUs7QUFDdkMsV0FBSyxPQUFPLE1BQU0sU0FBUyxHQUFHLEtBQUssTUFBTTtBQUFBLElBQzNDO0FBQUEsSUFFUSxhQUFhLElBQVksSUFBc0M7QUFDckUsYUFBTztBQUFBLFFBQ0wsR0FBRyxLQUFLLGNBQWMsS0FBSyxLQUFLO0FBQUEsUUFDaEMsR0FBRyxLQUFLLGNBQWMsS0FBSyxLQUFLO0FBQUEsTUFDbEM7QUFBQSxJQUNGO0FBQUEsSUFFQSx3QkFBd0IsTUFBMkQ7QUFDakYsVUFBSSxDQUFDLEtBQU0sUUFBTyxFQUFFLEdBQUcsS0FBSyxhQUFhLEdBQUcsS0FBSyxjQUFjLEtBQUssY0FBYyxJQUFJO0FBQ3RGLFlBQU0sTUFBTSxLQUFLLEdBQUcsSUFBSSxLQUFLLEdBQUcsSUFBSSxLQUFLLEdBQUcsS0FBSztBQUNqRCxZQUFNLE1BQU0sS0FBSyxHQUFHLElBQUksS0FBSyxHQUFHLElBQUksS0FBSyxHQUFHLEtBQUs7QUFDakQsYUFBTyxLQUFLLGFBQWEsSUFBSSxFQUFFO0FBQUEsSUFDakM7QUFBQSxJQUVBLGdCQUFnQixNQUEyQjtBQUN6QyxZQUFNLE1BQU0sS0FBSyx3QkFBd0IsSUFBSTtBQUM3QyxZQUFNLE9BQU8sWUFBWSxLQUFLLE1BQU07QUFHcEMsV0FBSyxVQUFVLEtBQUs7QUFBQSxRQUNsQixHQUFHLElBQUk7QUFBQSxRQUNQLEdBQUcsSUFBSTtBQUFBLFFBQ1AsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLFFBQ04sU0FBUztBQUFBLFFBQ1QsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPO0FBQUEsUUFDUCxLQUFLO0FBQUEsUUFDTCxNQUFNO0FBQUEsTUFDUixDQUFDO0FBRUQsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxNQUFPLEtBQUssS0FBSyxJQUFJLElBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQzdELGNBQU0sTUFBTSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ2pDLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRyxJQUFJO0FBQUEsVUFDUCxHQUFHLElBQUk7QUFBQSxVQUNQLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3BCLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSSxNQUFNO0FBQUEsVUFDMUIsTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEMsT0FBTyxJQUFJLE1BQU0sSUFBSSxLQUFLLFNBQVMsS0FBSztBQUFBLFVBQ3hDLE9BQU87QUFBQSxVQUNQLEtBQUssS0FBSyxPQUFPLElBQUksS0FBSztBQUFBLFVBQzFCLE9BQU8sS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFFBQ2hDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRUEsZ0JBQWdCLE1BQTJCO0FBQ3pDLFlBQU0sTUFBTSxLQUFLLHdCQUF3QixJQUFJO0FBQzdDLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFDdEMsY0FBTSxNQUFNLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDakMsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQixHQUFHLElBQUk7QUFBQSxVQUNQLEdBQUcsSUFBSTtBQUFBLFVBQ1AsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJLE1BQU07QUFBQSxVQUMxQixNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMvQixPQUFPLElBQUksTUFBTSxJQUFJLFlBQVk7QUFBQSxVQUNqQyxPQUFPO0FBQUEsVUFDUCxLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUs7QUFBQSxVQUMxQixPQUFPLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxRQUNoQyxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVBLHFCQUFxQixRQUEyQjtBQUM5QyxZQUFNLE1BQU0sS0FBSyxhQUFhLEdBQUcsQ0FBRztBQUNwQyxZQUFNLE9BQU8sWUFBWSxNQUFNO0FBQy9CLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFDdEMsY0FBTSxNQUFNLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDakMsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQixHQUFHLElBQUk7QUFBQSxVQUNQLEdBQUcsSUFBSTtBQUFBLFVBQ1AsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJLE1BQU07QUFBQSxVQUMxQixNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMvQixPQUFPLElBQUksTUFBTSxJQUFJLEtBQUssU0FBUyxLQUFLO0FBQUEsVUFDeEMsT0FBTztBQUFBLFVBQ1AsS0FBSyxLQUFLLE9BQU8sSUFBSSxLQUFLO0FBQUEsVUFDMUIsT0FBTyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsUUFDaEMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFQSxjQUFjLElBQWtCO0FBQzlCLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLFVBQUUsS0FBSyxFQUFFLFFBQVE7QUFDakIsWUFBSSxFQUFFLElBQUksT0FBTztBQUNmLFlBQUUsSUFBSTtBQUNOLFlBQUUsSUFBSSxLQUFLLE9BQU87QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFFQSxlQUFTLElBQUksS0FBSyxVQUFVLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNuRCxjQUFNLElBQUksS0FBSyxVQUFVLENBQUM7QUFDMUIsVUFBRSxRQUFRO0FBQ1YsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGVBQUssVUFBVSxPQUFPLEdBQUcsQ0FBQztBQUMxQjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEVBQUUsVUFBVSxRQUFRO0FBQ3RCLFlBQUUsUUFBUSxNQUFNO0FBQUEsUUFDbEIsT0FBTztBQUNMLFlBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxZQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsWUFBRSxPQUFPLEVBQUUsVUFBVSxVQUFVLE1BQU0sTUFBTTtBQUMzQyxZQUFFLE1BQU07QUFDUixZQUFFLE9BQU8sRUFBRSxPQUFPO0FBQUEsUUFDcEI7QUFDQSxVQUFFLFFBQVEsSUFBSSxFQUFFLE9BQU8sRUFBRTtBQUFBLE1BQzNCO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBYyxRQUVwQjtBQUNBLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLGFBQWEsSUFBSSxJQUFJO0FBRTNCLFVBQUksV0FBVyxTQUFTO0FBRXRCLGNBQU1BLE1BQUssS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLE1BQU0sR0FBRztBQUMzQyxhQUFLLGNBQWNBO0FBQ25CLGFBQUssY0FBY0EsTUFBSztBQUN4QixhQUFLLGNBQWMsSUFBSTtBQUN2QixhQUFLLGNBQWMsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxjQUFjLElBQUk7QUFDdkUsZUFBTyxFQUFFLFVBQVUsS0FBSztBQUFBLE1BQzFCO0FBRUEsVUFBSSxZQUFZO0FBRWQsY0FBTUMsV0FBVTtBQUNoQixjQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxPQUFPQSxRQUFPO0FBQy9DLGNBQU1DLFVBQVMsS0FBSyxJQUFJLElBQUksTUFBTSxHQUFHO0FBQ3JDLGNBQU1DLFVBQVMsS0FBSyxJQUFJLFNBQVMsTUFBTSxHQUFHO0FBQzFDLGNBQU0sUUFBUSxJQUFJRCxVQUFTO0FBQzNCLGNBQU1GLE1BQUssS0FBSyxJQUFJLFFBQVEsTUFBTSxTQUFTLE1BQU0sR0FBRztBQUNwRCxhQUFLLGNBQWMsS0FBSyxJQUFJLElBQUlBLEdBQUU7QUFDbEMsYUFBSyxjQUFjLEtBQUssY0FBYztBQUN0QyxhQUFLLGNBQWMsS0FBSyxRQUFRO0FBQ2hDLGFBQUssY0FBY0MsV0FBVSxTQUFTO0FBQ3RDLGVBQU87QUFBQSxVQUNMLFVBQVU7QUFBQSxZQUNSLEdBQUcsSUFBSUMsVUFBUztBQUFBLFlBQ2hCLEdBQUdELFdBQVUsS0FBSyxJQUFJLElBQUksU0FBU0UsV0FBVSxJQUFJO0FBQUEsWUFDakQsR0FBR0Q7QUFBQSxZQUNILEdBQUdDO0FBQUEsVUFDTDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsWUFBTSxxQkFBcUIsSUFBSSxPQUFPLElBQUk7QUFDMUMsWUFBTSxRQUFRLHFCQUFxQixLQUFLLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUk7QUFDbkYsWUFBTSxVQUFVLHFCQUFxQixLQUFLO0FBQzFDLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLFFBQVEsRUFBRTtBQUMzQyxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxVQUFVLEVBQUU7QUFHN0MsWUFBTSxTQUFTLHFCQUNYLEtBQUssSUFBSSxTQUFTLEtBQUssR0FBRyxJQUMxQixLQUFLLElBQUksU0FBUyxNQUFNLEdBQUc7QUFDL0IsWUFBTSxTQUFTLHFCQUNYLEtBQUssSUFBSSxTQUFTLE1BQU0sR0FBRyxJQUMzQixLQUFLLElBQUksU0FBUyxNQUFNLEdBQUc7QUFFL0IsWUFBTSxZQUFZLFNBQVM7QUFDM0IsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFLLFNBQVMsU0FBUztBQUVsRCxZQUFNLEtBQUssS0FBSyxJQUFJLFlBQVksTUFBTSxTQUFTLE1BQU0sR0FBRztBQUN4RCxXQUFLLGNBQWMsS0FBSyxJQUFJLEtBQUssRUFBRTtBQUNuQyxXQUFLLGNBQWMsS0FBSyxJQUFJLFNBQVMsTUFBTSxLQUFLLGNBQWMsSUFBSTtBQUNsRSxXQUFLLGNBQWMsWUFBWSxZQUFZO0FBQzNDLFdBQUssY0FBYyxVQUFVLFNBQVM7QUFFdEMsYUFBTztBQUFBLFFBQ0wsVUFBVTtBQUFBLFVBQ1IsR0FBRztBQUFBLFVBQ0gsR0FBRyxVQUFVLEtBQUssSUFBSSxJQUFJLFNBQVMsVUFBVSxJQUFJO0FBQUEsVUFDakQsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFFBQ0w7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUEsT0FBTyxPQUFpQztBQUN0QyxZQUFNLE1BQU0sS0FBSztBQUNqQixVQUFJLEtBQUs7QUFDVCxVQUFJLE1BQU0sS0FBSyxLQUFLLEtBQUssR0FBRztBQUc1QixVQUFJLE1BQU0sWUFBWSxHQUFHO0FBQ3ZCLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPLE1BQU07QUFDekMsY0FBTSxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sTUFBTTtBQUN6QyxZQUFJLFVBQVUsSUFBSSxFQUFFO0FBQUEsTUFDdEI7QUFFQSxXQUFLLGVBQWUsS0FBSyxNQUFNLElBQUk7QUFDbkMsWUFBTSxFQUFFLFNBQVMsSUFBSSxLQUFLLGNBQWMsTUFBTSxNQUFNO0FBRXBELFdBQUssdUJBQXVCLEtBQUssS0FBSztBQUN0QyxXQUFLLGVBQWUsS0FBSyxLQUFLO0FBQzlCLFdBQUssZUFBZSxLQUFLLEtBQUs7QUFFOUIsVUFBSSxZQUFZLE1BQU0sV0FBVyxTQUFTO0FBQ3hDLGNBQU0sYUFBYSxNQUFNLE1BQU0sTUFBTSxXQUFXO0FBQ2hELFlBQUksWUFBWTtBQUNkLGVBQUssbUJBQW1CLEtBQUssVUFBVSxXQUFXLFNBQVMsTUFBTSxNQUFNLE1BQU0sWUFBWTtBQUFBLFFBQzNGO0FBQUEsTUFDRjtBQUVBLFdBQUssY0FBYyxHQUFHO0FBRXRCLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGVBQWUsS0FBK0IsTUFBb0I7QUFDeEUsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLElBQUksS0FBSztBQUVmLFVBQUksS0FBSyxXQUFXLEtBQUssUUFBUSxlQUFlLEdBQUc7QUFDakQsY0FBTSxZQUFZLEtBQUssUUFBUSxlQUFlLEtBQUssUUFBUTtBQUMzRCxjQUFNLGFBQWEsSUFBSTtBQUN2QixZQUFJLEtBQUs7QUFDVCxZQUFJLEtBQUs7QUFDVCxZQUFJLEtBQUs7QUFDVCxZQUFJLEtBQUs7QUFDVCxZQUFJLGFBQWEsV0FBVztBQUMxQixlQUFLLElBQUk7QUFDVCxnQkFBTSxJQUFJLE1BQU07QUFBQSxRQUNsQixPQUFPO0FBQ0wsZUFBSyxJQUFJO0FBQ1QsZ0JBQU0sSUFBSSxNQUFNO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFVBQVUsS0FBSyxTQUFTLElBQUksSUFBSSxJQUFJLEVBQUU7QUFFMUMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDekIsT0FBTztBQUNMLGNBQU0sT0FBTyxJQUFJLHFCQUFxQixJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxDQUFDLElBQUksR0FBRztBQUNuRyxhQUFLLGFBQWEsR0FBRyxTQUFTO0FBQzlCLGFBQUssYUFBYSxNQUFNLFNBQVM7QUFDakMsYUFBSyxhQUFhLEdBQUcsU0FBUztBQUM5QixZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUN6QjtBQUdBLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGNBQU0sS0FBSyxFQUFFLElBQUksSUFBSSxLQUFLLElBQUksT0FBTyxNQUFNLEVBQUUsS0FBSyxJQUFJO0FBQ3RELGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsWUFBSSxZQUFZLHVCQUF1QixFQUFFLEtBQUs7QUFDOUMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxFQUFFLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN0QyxZQUFJLEtBQUs7QUFBQSxNQUNYO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQXVCLEtBQStCLE9BQWlDO0FBQzdGLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFlBQU0sS0FBSyxLQUFLO0FBRWhCLFVBQUksS0FBSztBQUdULFlBQU0sYUFBYSxJQUFJLHFCQUFxQixLQUFLLEtBQUssTUFBTSxJQUFJLEtBQUssS0FBSyxNQUFNLEVBQUU7QUFDbEYsaUJBQVcsYUFBYSxHQUFHLHVCQUF1QjtBQUNsRCxpQkFBVyxhQUFhLEtBQUssMEJBQTBCO0FBQ3ZELGlCQUFXLGFBQWEsS0FBSyx5QkFBeUI7QUFDdEQsaUJBQVcsYUFBYSxLQUFLLDBCQUEwQjtBQUN2RCxpQkFBVyxhQUFhLEdBQUcsdUJBQXVCO0FBQ2xELFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUssQ0FBQztBQUNqQyxVQUFJLE9BQU8sS0FBSyxLQUFLLE1BQU0sS0FBSyxDQUFDO0FBQ2pDLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxRQUFRLElBQUksSUFBSSxLQUFLLE1BQU0sS0FBSyxNQUFNLEdBQUcsS0FBSyxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQ2pFLFVBQUksT0FBTztBQUNYLFVBQUksWUFBWSxDQUFDLENBQUM7QUFHbEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsVUFBSSxPQUFPLElBQUksS0FBSyxLQUFLLEdBQUc7QUFDNUIsVUFBSSxPQUFPO0FBR1gsVUFBSSxNQUFNLFNBQVMsSUFBSTtBQUNyQixjQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxNQUFNLE9BQU8sR0FBRztBQUNuRCxjQUFNLFNBQVUsTUFBTSxTQUFTLE1BQU0sS0FBTSxRQUFRLE9BQU8sT0FBTztBQUNqRSxjQUFNLE9BQU8sSUFBSSxxQkFBcUIsSUFBSSxLQUFLLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBSyxHQUFHO0FBQzFGLGFBQUssYUFBYSxHQUFHLHVCQUF1QixLQUFLLEdBQUc7QUFDcEQsYUFBSyxhQUFhLEdBQUcsd0JBQXdCO0FBQzdDLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwRCxZQUFJLEtBQUs7QUFBQSxNQUNYO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsZUFBZSxLQUErQixPQUFpQztBQUNyRixZQUFNLGVBQWUsTUFBTSxTQUFTO0FBR3BDLFlBQU0sVUFBVSxDQUFDLEdBQUcsTUFBTSxLQUFLLEVBQUUsS0FBSyxDQUFDLEdBQUcsTUFBTTtBQUM5QyxjQUFNLE9BQU8sQ0FBQyxNQUNaLEVBQUUsV0FBVyxXQUFXLElBQUksRUFBRSxXQUFXLFdBQVcsSUFBSTtBQUMxRCxlQUFPLEtBQUssQ0FBQyxJQUFJLEtBQUssQ0FBQztBQUFBLE1BQ3pCLENBQUM7QUFFRCxpQkFBVyxRQUFRLFNBQVM7QUFDMUIsY0FBTSxLQUFLLEtBQUssYUFBYSxLQUFLLEdBQUcsR0FBRyxLQUFLLEdBQUcsQ0FBQztBQUNqRCxjQUFNLEtBQUssS0FBSyxhQUFhLEtBQUssR0FBRyxHQUFHLEtBQUssR0FBRyxDQUFDO0FBQ2pELGNBQU0sS0FBSyxLQUFLLGFBQWEsS0FBSyxHQUFHLEdBQUcsS0FBSyxHQUFHLENBQUM7QUFFakQsY0FBTSxNQUFNLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQ2xDLGNBQU0sTUFBTSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUdsQyxjQUFNLGNBQ0osS0FBSyxXQUFXLFlBQ1osS0FBSyxZQUFZLGVBQWUsTUFDaEMsS0FBSyxXQUFXLFVBQ2hCLEtBQUssWUFBWSxNQUFNLGVBQWUsTUFDdEM7QUFFTixjQUFNLEtBQUssY0FBYyxPQUFPLEtBQUssSUFBSSxNQUFNLE9BQU8sTUFBTSxLQUFLLFdBQVcsSUFBSSxjQUFjO0FBQzlGLGNBQU0sS0FBSyxjQUFjLE9BQU8sS0FBSyxJQUFJLE1BQU0sT0FBTyxNQUFNLEtBQUssV0FBVyxJQUFJLGNBQWMsTUFBTTtBQUdwRyxjQUFNLFNBQ0osS0FBSyxXQUFXLFlBQ1osS0FBSyxJQUFJLE1BQU0sT0FBTyxLQUFLLGNBQWMsSUFBSSxJQUM3QyxLQUFLLFdBQVcsVUFDaEIsUUFDQTtBQUVOLGNBQU0sWUFDSixLQUFLLFdBQVcsV0FBVyxLQUFLLFdBQVcsWUFDdkMsT0FBTyxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssV0FBVyxJQUMxQztBQUNOLGNBQU0sSUFBSSxTQUFTO0FBRW5CLGNBQU0sS0FBSyxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUksTUFBTSxJQUFJLElBQUksR0FBRyxNQUFNLEdBQUcsSUFBSSxNQUFNLElBQUksR0FBRztBQUN4RSxjQUFNLEtBQUssRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJLE1BQU0sSUFBSSxJQUFJLEdBQUcsTUFBTSxHQUFHLElBQUksTUFBTSxJQUFJLEdBQUc7QUFDeEUsY0FBTSxLQUFLLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSSxNQUFNLElBQUksSUFBSSxHQUFHLE1BQU0sR0FBRyxJQUFJLE1BQU0sSUFBSSxHQUFHO0FBRXhFLFlBQUksS0FBSztBQUNULFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ3JCLFlBQUksT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ3JCLFlBQUksT0FBTyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ3JCLFlBQUksVUFBVTtBQUVkLFlBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsY0FBSSxZQUFZO0FBQ2hCLGNBQUksS0FBSztBQUNULGNBQUksY0FBYztBQUNsQixjQUFJLFlBQVk7QUFDaEIsY0FBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsY0FBSSxPQUFPO0FBQ1gsY0FBSSxZQUFZLENBQUMsQ0FBQztBQUFBLFFBQ3BCLFdBQVcsS0FBSyxXQUFXLFVBQVU7QUFDbkMsZ0JBQU0sUUFBUSxNQUFNLE1BQU0sS0FBSyxJQUFJLE1BQU0sT0FBTyxHQUFHO0FBQ25ELGNBQUksWUFBWSxzQkFBc0IsT0FBTyxRQUFRLElBQUk7QUFDekQsY0FBSSxLQUFLO0FBQ1QsY0FBSSxjQUFjO0FBQ2xCLGNBQUksYUFBYSxLQUFLLFFBQVE7QUFDOUIsY0FBSSxjQUFjO0FBQ2xCLGNBQUksWUFBWTtBQUNoQixjQUFJLE9BQU87QUFDWCxjQUFJLGFBQWE7QUFHakIsY0FBSSxZQUFZO0FBQ2hCLGNBQUksT0FBTztBQUNYLGNBQUksWUFBWTtBQUNoQixjQUFJLGVBQWU7QUFDbkIsY0FBSSxTQUFTLEtBQUssSUFBSSxLQUFLLENBQUM7QUFBQSxRQUM5QixXQUFXLEtBQUssV0FBVyxTQUFTO0FBQ2xDLGdCQUFNLE9BQU8sWUFBWSxLQUFLLE1BQU07QUFDcEMsZ0JBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDdEMsZ0JBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLHFCQUFxQixJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQ3hELGVBQUssYUFBYSxHQUFHLEtBQUssT0FBTztBQUNqQyxlQUFLLGFBQWEsR0FBRyxLQUFLLFVBQVU7QUFDcEMsY0FBSSxZQUFZO0FBQ2hCLGNBQUksS0FBSztBQUdULGdCQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxNQUFNLE9BQU8sTUFBTSxLQUFLLFlBQVk7QUFDdkUsY0FBSSxLQUFLO0FBQ1QsY0FBSSxLQUFLO0FBQ1QsY0FBSSxjQUFjLHVCQUF1QixPQUFPLFFBQVEsSUFBSTtBQUM1RCxjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLEtBQUssS0FBSyxRQUFRLElBQUksT0FBTyxFQUFFO0FBQzFDLGNBQUksT0FBTyxLQUFLLEtBQUssUUFBUSxJQUFJLE9BQU8sRUFBRTtBQUMxQyxjQUFJLE9BQU87QUFDWCxjQUFJLFFBQVE7QUFHWixjQUFJLFVBQVU7QUFDZCxjQUFJLE9BQU8sR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUNyQixjQUFJLE9BQU8sR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUNyQixjQUFJLE9BQU8sR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUNyQixjQUFJLFVBQVU7QUFDZCxjQUFJLGNBQWMsS0FBSztBQUN2QixjQUFJLGFBQWE7QUFDakIsY0FBSSxjQUFjLEtBQUs7QUFDdkIsY0FBSSxZQUFZO0FBQ2hCLGNBQUksT0FBTztBQUNYLGNBQUksYUFBYTtBQUdqQixjQUFJLEtBQUssY0FBYyxLQUFLO0FBQzFCLGdCQUFJLFlBQVk7QUFDaEIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFlBQVk7QUFDaEIsZ0JBQUksZUFBZTtBQUNuQixnQkFBSSxTQUFTLEtBQUssWUFBWSxJQUFJLEtBQUssQ0FBQztBQUFBLFVBQzFDO0FBQUEsUUFDRixXQUFXLEtBQUssV0FBVyxXQUFXO0FBRXBDLGdCQUFNLE9BQU8sSUFBSSxxQkFBcUIsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQzVELGVBQUssYUFBYSxHQUFHLDJCQUEyQjtBQUNoRCxlQUFLLGFBQWEsR0FBRyx3QkFBd0I7QUFDN0MsY0FBSSxZQUFZO0FBQ2hCLGNBQUksS0FBSztBQUVULGNBQUksY0FBYztBQUNsQixjQUFJLFlBQVk7QUFDaEIsY0FBSSxPQUFPO0FBR1gsY0FBSSxLQUFLO0FBQ1QsY0FBSSxLQUFLO0FBQ1QsY0FBSSxjQUFjO0FBQ2xCLGNBQUksWUFBWTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLE9BQU8sSUFBSSxFQUFFO0FBQ2pCLGNBQUksT0FBTyxNQUFNLEdBQUcsSUFBSSxNQUFNLE1BQU0sTUFBTSxHQUFHLElBQUksTUFBTSxJQUFJO0FBQzNELGNBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsY0FBSSxPQUFPLE1BQU0sR0FBRyxJQUFJLE1BQU0sTUFBTSxNQUFNLEdBQUcsSUFBSSxNQUFNLElBQUk7QUFDM0QsY0FBSSxPQUFPLElBQUksRUFBRTtBQUNqQixjQUFJLE9BQU8sTUFBTSxHQUFHLElBQUksTUFBTSxLQUFLLE1BQU0sR0FBRyxJQUFJLE1BQU0sSUFBSTtBQUMxRCxjQUFJLE9BQU87QUFDWCxjQUFJLFFBQVE7QUFBQSxRQUNkO0FBR0EsWUFBSSxZQUNGLEtBQUssV0FBVyxXQUNaLFlBQ0EsS0FBSyxXQUFXLFVBQ2hCLFlBQ0E7QUFDTixtQkFBVyxNQUFNLENBQUMsSUFBSSxJQUFJLEVBQUUsR0FBRztBQUM3QixjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksR0FBRyxHQUFHLEdBQUcsR0FBRyxLQUFLLFdBQVcsV0FBVyxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwRSxjQUFJLEtBQUs7QUFBQSxRQUNYO0FBRUEsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQWUsS0FBK0IsT0FBaUM7QUFDckYsWUFBTSxPQUFPLEtBQUssYUFBYSxHQUFHLENBQUc7QUFDckMsWUFBTSxpQkFDSixNQUFNLE1BQU0sT0FBTyxDQUFDLE1BQU0sRUFBRSxXQUFXLFdBQVcsRUFBRSxXQUFXLFNBQVMsRUFBRSxTQUMxRSxLQUFLLElBQUksR0FBRyxNQUFNLE1BQU0sTUFBTTtBQUNoQyxZQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxNQUFNLE9BQU8sQ0FBRztBQUNuRCxZQUFNLE9BQU8sWUFBWSxNQUFNLFlBQVk7QUFFM0MsVUFBSSxLQUFLO0FBQ1QsWUFBTSxJQUFJLEtBQUssaUJBQWlCLEtBQUssUUFBUTtBQUM3QyxZQUFNLE9BQU8sSUFBSSxxQkFBcUIsS0FBSyxHQUFHLEtBQUssR0FBRyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsQ0FBQztBQUMxRSxXQUFLLGFBQWEsR0FBRyxTQUFTO0FBQzlCLFdBQUssYUFBYSxNQUFNLEtBQUssTUFBTTtBQUNuQyxXQUFLLGFBQWEsR0FBRyx1QkFBdUI7QUFDNUMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6QyxVQUFJLEtBQUs7QUFHVCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLLElBQUksQ0FBQztBQUM3QixVQUFJLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxDQUFDO0FBQzdCLFVBQUksT0FBTyxLQUFLLEdBQUcsS0FBSyxJQUFJLENBQUM7QUFDN0IsVUFBSSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssQ0FBQztBQUM3QixVQUFJLFVBQVU7QUFDZCxVQUFJLEtBQUs7QUFDVCxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1RLG1CQUNOLEtBQ0EsS0FDQSxTQUNBLE1BQ0EsUUFDTTtBQUNOLFlBQU0sT0FBTyxZQUFZLE1BQU07QUFDL0IsVUFBSSxLQUFLO0FBR1QsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsV0FBSyxVQUFVLEtBQUssSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFDbEQsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBR1gsVUFBSSxLQUFLO0FBQ1QsV0FBSyxVQUFVLEtBQUssSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFDbEQsVUFBSSxLQUFLO0FBQ1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixZQUFNLE9BQU87QUFDYixlQUFTLEtBQUssSUFBSSxJQUFJLE1BQU0sS0FBSyxJQUFJLElBQUksSUFBSSxHQUFHLE1BQU0sTUFBTTtBQUMxRCxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxJQUFJLENBQUM7QUFDcEIsWUFBSSxPQUFPLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQztBQUM1QixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQ0EsZUFBUyxLQUFLLElBQUksSUFBSSxNQUFNLEtBQUssSUFBSSxJQUFJLElBQUksR0FBRyxNQUFNLE1BQU07QUFDMUQsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksR0FBRyxFQUFFO0FBQ3BCLFlBQUksT0FBTyxJQUFJLElBQUksSUFBSSxHQUFHLEVBQUU7QUFDNUIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUNBLFVBQUksUUFBUTtBQUdaLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLFVBQUksU0FBUyxvQkFBZSxRQUFRLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUdsRSxZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUk7QUFDdEMsWUFBTSxTQUFTO0FBQ2YsWUFBTSxTQUFTO0FBQ2YsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxPQUFPLENBQUM7QUFDNUMsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxTQUFTLE1BQU07QUFHbkQsVUFBSTtBQUNKLFVBQUk7QUFDSixVQUFJLFFBQVEsU0FBUyxZQUFZO0FBQy9CLGNBQU0sT0FBTyxLQUFLLElBQUksUUFBUSxNQUFNO0FBQ3BDLGVBQU87QUFDUCxlQUFPO0FBQUEsTUFDVCxPQUFPO0FBRUwsY0FBTSxRQUFRLEtBQUssSUFBSSxTQUFTLE9BQU8sU0FBUyxDQUFHO0FBQ25ELGVBQU8sUUFBUTtBQUNmLGVBQU8sUUFBUTtBQUFBLE1BQ2pCO0FBRUEsWUFBTSxRQUFRLElBQUksS0FBSyxJQUFJLElBQUksUUFBUTtBQUN2QyxZQUFNLFNBQVMsUUFBUTtBQUN2QixZQUFNLE9BQU8sSUFBSSxJQUFJLFVBQVUsU0FBUyxRQUFRO0FBQ2hELFlBQU0sT0FBTyxPQUFPO0FBR3BCLFlBQU0sU0FBUyxRQUFRLFFBQVEsRUFBRSxHQUFHLFFBQVEsR0FBRyxLQUFLLElBQUksRUFBRSxHQUFHLE9BQU8sR0FBRyxLQUFLO0FBQzVFLFlBQU0sT0FBTyxRQUFRLFFBQVEsRUFBRSxHQUFHLFFBQVEsR0FBRyxLQUFLLElBQUksRUFBRSxHQUFHLE9BQU8sR0FBRyxLQUFLO0FBQzFFLFlBQU0sU0FBUyxRQUFRLFFBQVEsRUFBRSxHQUFHLE9BQU8sR0FBRyxLQUFLLElBQUksRUFBRSxHQUFHLFFBQVEsR0FBRyxLQUFLO0FBRzVFLFlBQU0sT0FBTyxJQUFJLHFCQUFxQixLQUFLLEdBQUcsS0FBSyxHQUFHLE9BQU8sR0FBRyxPQUFPLENBQUM7QUFDeEUsV0FBSyxhQUFhLEdBQUcsS0FBSyxPQUFPO0FBQ2pDLFdBQUssYUFBYSxHQUFHLEtBQUssVUFBVTtBQUNwQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLE9BQU8sR0FBRyxPQUFPLENBQUM7QUFDN0IsVUFBSSxPQUFPLEtBQUssR0FBRyxLQUFLLENBQUM7QUFDekIsVUFBSSxPQUFPLE9BQU8sR0FBRyxPQUFPLENBQUM7QUFDN0IsVUFBSSxVQUFVO0FBQ2QsVUFBSSxLQUFLO0FBR1QsWUFBTSxLQUFLLEtBQUssSUFBSSxJQUFJLE9BQU8sR0FBRztBQUNsQyxZQUFNLE9BQU8sUUFBUSxRQUFRLEtBQUs7QUFDbEMsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sT0FBTyxJQUFJLE9BQU8sSUFBSSxPQUFPLENBQUM7QUFDekMsVUFBSSxPQUFPLE9BQU8sSUFBSSxPQUFPLElBQUksT0FBTyxJQUFJLEVBQUU7QUFDOUMsVUFBSSxPQUFPLE9BQU8sR0FBRyxPQUFPLElBQUksRUFBRTtBQUNsQyxVQUFJLE9BQU87QUFPWCxZQUFNLFFBS0Q7QUFBQSxRQUNIO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxhQUFhLEVBQUUsR0FBRyxRQUFRLFFBQVEsS0FBSyxLQUFLLEdBQUcsRUFBRTtBQUFBLFFBQ25EO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsYUFBYSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUc7QUFBQSxRQUM3QjtBQUFBLFFBQ0E7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILGFBQWEsRUFBRSxHQUFHLFFBQVEsUUFBUSxNQUFNLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDckQ7QUFBQSxNQUNGO0FBRUEsWUFBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksT0FBTyxDQUFDO0FBRTNDLGlCQUFXLFFBQVEsT0FBTztBQUN4QixjQUFNLFVBQVUsS0FBSyxTQUFTLFFBQVE7QUFDdEMsY0FBTSxXQUFXLEtBQUssU0FBUyxRQUFRO0FBRXZDLFlBQUksY0FBYyxXQUNkLFlBQ0EsVUFDQSxZQUNBO0FBQ0osWUFBSSxZQUFZLFdBQVcsTUFBTSxVQUFVLE1BQU07QUFDakQsWUFBSSxVQUFVO0FBQ1osY0FBSSxjQUFjO0FBQ2xCLGNBQUksYUFBYSxJQUFJLFFBQVE7QUFBQSxRQUMvQixPQUFPO0FBQ0wsY0FBSSxhQUFhO0FBQUEsUUFDbkI7QUFFQSxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sS0FBSyxFQUFFLEdBQUcsS0FBSyxFQUFFLENBQUM7QUFDN0IsWUFBSSxPQUFPLEtBQUssRUFBRSxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQzdCLFlBQUksT0FBTztBQUNYLFlBQUksYUFBYTtBQUVqQixZQUFJLFdBQVcsVUFBVTtBQUN2QixnQkFBTSxNQUFNLEtBQUssRUFBRSxJQUFJLEtBQUssRUFBRSxLQUFLLE1BQU0sS0FBSyxZQUFZO0FBQzFELGdCQUFNLE1BQU0sS0FBSyxFQUFFLElBQUksS0FBSyxFQUFFLEtBQUssTUFBTSxLQUFLLFlBQVk7QUFDMUQsZ0JBQU0sT0FBTyxVQUFVLGtCQUFrQixRQUFRLFNBQVMsSUFBSTtBQUM5RCxlQUFLLGNBQWMsS0FBSyxJQUFJLElBQUksTUFBTSxRQUFRO0FBQUEsUUFDaEQ7QUFBQSxNQUNGO0FBR0EsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFFbkIsWUFBTSxlQUFlLFFBQVEsU0FBUyxhQUFhLFdBQVE7QUFDM0QsWUFBTSxpQkFBaUIsUUFBUSxTQUFTLGFBQWEsV0FBUTtBQUc3RCxZQUFNLFlBQVksUUFBUSxTQUFTLGFBQWEsS0FBSztBQUNyRCxZQUFNLFlBQVksUUFBUSxTQUFTLGFBQWEsS0FBSztBQUNyRCxZQUFNLGNBQWMsUUFBUSxTQUFTLGFBQWEsS0FBSztBQUN2RCxVQUFJLFNBQVMsY0FBYyxLQUFLLElBQUksT0FBTyxXQUFXLEtBQUssSUFBSSxTQUFTO0FBQ3hFLFVBQUksU0FBUyxnQkFBZ0IsT0FBTyxJQUFJLE9BQU8sYUFBYSxPQUFPLElBQUksRUFBRTtBQUV6RSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxjQUNOLEtBQ0EsR0FDQSxHQUNBLE1BQ0EsVUFDTTtBQUNOLFVBQUksS0FBSztBQUNULFVBQUksT0FBTyxXQUFXLHFDQUFxQztBQUMzRCxZQUFNLFVBQVUsSUFBSSxZQUFZLElBQUk7QUFDcEMsWUFBTSxLQUFLLEtBQUssSUFBSSxJQUFJLFFBQVEsUUFBUSxFQUFFO0FBQzFDLFlBQU0sS0FBSztBQUVYLFVBQUksWUFBWSxXQUFXLDRCQUE0QjtBQUN2RCxVQUFJLGNBQWMsV0FBVyxZQUFZO0FBQ3pDLFVBQUksWUFBWTtBQUNoQixXQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssR0FBRyxJQUFJLEtBQUssR0FBRyxJQUFJLElBQUksQ0FBQztBQUNyRCxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFFWCxVQUFJLFlBQVksV0FBVyxZQUFZO0FBQ3ZDLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxTQUFTLE1BQU0sR0FBRyxJQUFJLENBQUM7QUFDM0IsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsY0FBYyxLQUFxQztBQUN6RCxpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWMsS0FBSyxJQUFJLEdBQUcsRUFBRSxLQUFLO0FBQ3JDLFlBQUksRUFBRSxVQUFVLFFBQVE7QUFDdEIsY0FBSSxjQUFjLEVBQUU7QUFDcEIsY0FBSSxZQUFZLE1BQU0sRUFBRTtBQUN4QixjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN4QyxjQUFJLE9BQU87QUFBQSxRQUNiLE9BQU87QUFDTCxjQUFJLFVBQVUsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUN0QixjQUFJLE9BQU8sRUFBRSxHQUFHO0FBQ2hCLGNBQUksWUFBWSxFQUFFO0FBQ2xCLGNBQUksVUFBVTtBQUNkLGNBQUksRUFBRSxVQUFVLFdBQVc7QUFDekIsZ0JBQUksT0FBTyxHQUFHLENBQUMsRUFBRSxJQUFJO0FBQ3JCLGdCQUFJLE9BQU8sRUFBRSxPQUFPLE1BQU0sQ0FBQztBQUMzQixnQkFBSSxPQUFPLEdBQUcsRUFBRSxJQUFJO0FBQ3BCLGdCQUFJLE9BQU8sQ0FBQyxFQUFFLE9BQU8sTUFBTSxDQUFDO0FBQUEsVUFDOUIsT0FBTztBQUNMLGdCQUFJLE9BQU8sQ0FBQyxFQUFFLE1BQU0sQ0FBQyxFQUFFLE9BQU8sR0FBRztBQUNqQyxnQkFBSSxPQUFPLEVBQUUsTUFBTSxDQUFDO0FBQ3BCLGdCQUFJLE9BQU8sQ0FBQyxFQUFFLE9BQU8sS0FBSyxFQUFFLE9BQU8sR0FBRztBQUFBLFVBQ3hDO0FBQ0EsY0FBSSxVQUFVO0FBQ2QsY0FBSSxLQUFLO0FBQUEsUUFDWDtBQUNBLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUNOLEtBQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDQSxHQUNNO0FBQ04sVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksR0FBRyxDQUFDO0FBQ25CLFVBQUksT0FBTyxJQUFJLElBQUksR0FBRyxDQUFDO0FBQ3ZCLFVBQUksaUJBQWlCLElBQUksR0FBRyxHQUFHLElBQUksR0FBRyxJQUFJLENBQUM7QUFDM0MsVUFBSSxPQUFPLElBQUksR0FBRyxJQUFJLElBQUksQ0FBQztBQUMzQixVQUFJLGlCQUFpQixJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksSUFBSSxHQUFHLElBQUksQ0FBQztBQUNuRCxVQUFJLE9BQU8sSUFBSSxHQUFHLElBQUksQ0FBQztBQUN2QixVQUFJLGlCQUFpQixHQUFHLElBQUksR0FBRyxHQUFHLElBQUksSUFBSSxDQUFDO0FBQzNDLFVBQUksT0FBTyxHQUFHLElBQUksQ0FBQztBQUNuQixVQUFJLGlCQUFpQixHQUFHLEdBQUcsSUFBSSxHQUFHLENBQUM7QUFDbkMsVUFBSSxVQUFVO0FBQUEsSUFDaEI7QUFBQSxFQUNGOzs7QUM5MUJBLE1BQU0sV0FBVztBQUVqQixNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDVjtBQUFBLElBQ0E7QUFBQSxJQUNBLE9BQWlCLGdCQUFnQixZQUFZO0FBQUEsSUFFN0MsU0FBc0I7QUFBQSxJQUN0QixRQUF5QixDQUFDO0FBQUEsSUFDMUIsY0FBYztBQUFBLElBQ2QsZ0JBQWdCO0FBQUEsSUFDaEIsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsU0FBUztBQUFBO0FBQUEsSUFDVCxZQUFZO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZCxlQUFlO0FBQUEsSUFDZixTQUFTO0FBQUE7QUFBQSxJQUdULE9BQU87QUFBQSxJQUNQLFlBQVk7QUFBQSxJQUNaLFdBQVc7QUFBQSxJQUNYLGVBQWU7QUFBQSxJQUNmLGVBQWU7QUFBQSxJQUNmLGdCQUFnQjtBQUFBLElBQ2hCLGNBQWM7QUFBQSxJQUNkLFFBQVE7QUFBQTtBQUFBLElBR1IsV0FBVztBQUFBLElBQ1gsV0FBcUI7QUFBQSxJQUNyQixTQUFTO0FBQUEsSUFDVCxXQUFXO0FBQUEsSUFDWCxhQUFhO0FBQUE7QUFBQSxJQUdiLGlCQUFpQixTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3hELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxrQkFBa0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQzFELG1CQUFtQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDNUQsZUFBZSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ3BELGlCQUFpQixTQUFTLGVBQWUsZUFBZTtBQUFBLElBRXhELGlCQUFpQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDekQsbUJBQW1CLFNBQVMsZUFBZSxrQkFBa0I7QUFBQSxJQUM3RCx1QkFBdUIsU0FBUyxlQUFlLHNCQUFzQjtBQUFBLElBRXJFLGdCQUFnQixTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3ZELGtCQUFrQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDM0QsaUJBQWlCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN6RCxlQUFlLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUN4RCxnQkFBZ0IsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzFELGFBQWEsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUNwRCxjQUFjLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN0RCxhQUFhLFNBQVMsZUFBZSxrQkFBa0I7QUFBQSxJQUN2RCxjQUFjLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUN6RCxpQkFBaUIsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUV4RCxvQkFBb0IsU0FBUyxlQUFlLG1CQUFtQjtBQUFBLElBQy9ELGlCQUFpQixTQUFTLGVBQWUsb0JBQW9CO0FBQUEsSUFDN0Qsd0JBQXdCLFNBQVMsZUFBZSx1QkFBdUI7QUFBQSxJQUN2RSxpQkFBaUIsU0FBUyxlQUFlLG9CQUFvQjtBQUFBLElBQzdELGNBQWMsU0FBUyxlQUFlLHNCQUFzQjtBQUFBLElBQzVELGtCQUFrQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDM0QsYUFBYSxTQUFTLGVBQWUsV0FBVztBQUFBLElBQ2hELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFFaEQsaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDeEQsaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDeEQsY0FBYyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2xELGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3RELGVBQWUsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQ3pELGVBQWUsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQ3pELGdCQUFnQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFDM0Qsb0JBQW9CLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUV2RSxjQUFjO0FBQ1osWUFBTSxTQUFTLFNBQVMsZUFBZSxhQUFhO0FBQ3BELFdBQUssV0FBVyxJQUFJLGFBQWEsTUFBTTtBQUN2QyxXQUFLLFFBQVEsSUFBSSxnQkFBZ0I7QUFFakMsV0FBSyxRQUFRLGVBQWUsS0FBSyxlQUFlLEtBQUssS0FBSyxZQUFZO0FBRXRFLFdBQUssc0JBQXNCO0FBRTNCLFdBQUssV0FBVztBQUNoQixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLFlBQVk7QUFFakIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssY0FBYztBQUNuQixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsd0JBQThCO0FBRXBDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLFFBQVEsS0FBSztBQUMxQyxZQUFJLElBQUksR0FBRztBQUNULGVBQUssTUFBTSxDQUFDLEVBQUUsU0FBUztBQUN2QixlQUFLLE1BQU0sQ0FBQyxFQUFFLGNBQWM7QUFBQSxRQUM5QixXQUFXLE1BQU0sR0FBRztBQUNsQixlQUFLLE1BQU0sQ0FBQyxFQUFFLFNBQVM7QUFBQSxRQUN6QixPQUFPO0FBQ0wsZUFBSyxNQUFNLENBQUMsRUFBRSxTQUFTO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUEsTUFBYyxjQUE2QjtBQUN6QyxVQUFJO0FBQ0YsY0FBTSxNQUFNLE1BQU0sVUFBNkIsVUFBVSxZQUFZO0FBQ3JFLFlBQUksT0FBTyxPQUFPLFFBQVEsVUFBVTtBQUNsQyxnQkFBTSxXQUEwQixNQUFNLFFBQVEsSUFBSSxhQUFhLElBQzNELElBQUksY0FBYyxPQUFPLENBQUMsTUFBd0IsS0FBSyxXQUFXLElBQ2xFLENBQUMsTUFBTTtBQUNYLGNBQUksQ0FBQyxTQUFTLFNBQVMsTUFBTSxFQUFHLFVBQVMsUUFBUSxNQUFNO0FBQ3ZELGdCQUFNLFdBQ0osSUFBSSxnQkFBZ0IsU0FBUyxTQUFTLElBQUksWUFBWSxJQUFJLElBQUksZUFBZTtBQUUvRSxlQUFLLE9BQU87QUFBQSxZQUNWLGVBQWU7QUFBQSxZQUNmLFdBQVcsT0FBTyxTQUFTLElBQUksU0FBUyxJQUFJLE9BQU8sSUFBSSxTQUFTLElBQUk7QUFBQSxZQUNwRSxvQkFBb0IsT0FBTyxTQUFTLElBQUksa0JBQWtCLElBQ3RELE9BQU8sSUFBSSxrQkFBa0IsSUFDN0I7QUFBQSxZQUNKLGVBQWU7QUFBQSxZQUNmLGNBQWM7QUFBQSxZQUNkLGdCQUFnQixPQUFPLFNBQVMsSUFBSSxjQUFjLElBQUksT0FBTyxJQUFJLGNBQWMsSUFBSTtBQUFBLFVBQ3JGO0FBQUEsUUFDRjtBQUFBLE1BQ0YsUUFBUTtBQUNOLGFBQUssT0FBTyxnQkFBZ0IsWUFBWTtBQUFBLE1BQzFDO0FBRUEsVUFBSSxLQUFLLEtBQUssWUFBWSxLQUFLLEtBQUssS0FBSyxxQkFBcUIsR0FBRztBQUMvRCxhQUFLLGVBQWUsU0FBUztBQUM3QixhQUFLLGlCQUFpQixjQUFjLE9BQU8sS0FBSyxLQUFLLFNBQVM7QUFDOUQsYUFBSyxxQkFBcUIsY0FBYyxPQUFPLEtBQUssS0FBSyxrQkFBa0I7QUFBQSxNQUM3RTtBQUVBLFdBQUssY0FBYztBQUNuQix1QkFBaUIsT0FBTyxFQUFFLENBQUMsUUFBUSxHQUFHLEtBQUssS0FBSyxJQUFJLEVBQUUsWUFBWSxNQUFPLEtBQUssU0FBUyxDQUFDO0FBQUEsSUFDMUY7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFdBQUssS0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssV0FBVyxLQUFLLEtBQUs7QUFDOUQsZ0JBQVUsVUFBVSxLQUFLLElBQUksRUFBRSxNQUFNLE1BQU07QUFBQSxNQUFDLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRVEsYUFBbUI7QUFDekIsYUFBTyxpQkFBaUIsVUFBVSxNQUFNLEtBQUssU0FBUyxPQUFPLENBQUM7QUFFOUQsWUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ3BELGVBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUN2QyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxRQUFRO0FBQ25CLGFBQUssa0JBQWtCO0FBQUEsTUFDekIsQ0FBQztBQUdELGVBQVMsaUJBQW9DLFVBQVUsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUN4RSxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZUFBSyxNQUFNLGtCQUFrQjtBQUM3QixlQUFLLE1BQU0sUUFBUTtBQUNuQixnQkFBTSxNQUFNLE9BQU8sSUFBSSxRQUFRLEdBQUc7QUFDbEMsZUFBSyxXQUFXO0FBQ2hCLGVBQUssYUFBYTtBQUNsQixlQUFLLGNBQWM7QUFBQSxRQUNyQixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBR0QsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxRQUFRO0FBQ25CLFlBQUksQ0FBQyxLQUFLLFFBQVE7QUFDaEIsZUFBSyxTQUFTO0FBQ2QsZUFBSyxhQUFhO0FBQUEsUUFDcEIsV0FBVyxLQUFLLFlBQVk7QUFDMUIsY0FBSSxDQUFDLEtBQUssVUFBVTtBQUNsQixpQkFBSyxTQUFTO0FBQUEsVUFDaEI7QUFDQSxlQUFLLGFBQWE7QUFBQSxRQUNwQixPQUFPO0FBQ0wsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFDQSxhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBR0QsZUFBUyxpQkFBb0MsWUFBWSxFQUFFLFFBQVEsQ0FBQyxRQUFRO0FBQzFFLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGVBQUssTUFBTSxRQUFRO0FBQ25CLGVBQUssWUFBWSxJQUFJLFFBQVEsU0FBUyxFQUFFO0FBQUEsUUFDMUMsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUVELGVBQVMsZUFBZSxXQUFXLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRSxhQUFLLE1BQU0sUUFBUTtBQUNuQixhQUFLLFdBQVc7QUFBQSxNQUNsQixDQUFDO0FBRUQsZUFBUyxlQUFlLFVBQVUsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ25FLGFBQUssTUFBTSxRQUFRO0FBQ25CLGFBQUssZUFBZTtBQUFBLE1BQ3RCLENBQUM7QUFFRCxlQUFTLGVBQWUsU0FBUyxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbEUsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCLENBQUM7QUFFRCxlQUFTLGVBQWUsWUFBWSxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDckUsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLHdCQUF3QjtBQUFBLE1BQy9CLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxRQUFRO0FBQ25CLGFBQUssWUFBWTtBQUFBLE1BQ25CLENBQUM7QUFFRCxlQUFTLGVBQWUsaUJBQWlCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMxRSxhQUFLLE1BQU0sUUFBUTtBQUNuQixhQUFLLGFBQWEsU0FBUztBQUMzQixhQUFLLFdBQVcsYUFBYSxnQkFBZ0IsT0FBTztBQUFBLE1BQ3RELENBQUM7QUFFRCxlQUFTLGVBQWUsa0JBQWtCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMzRSxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGFBQUssTUFBTSxRQUFRO0FBQ25CLGNBQU0sV0FBVyxLQUFLLGVBQWU7QUFDckMsYUFBSyxlQUFlLFNBQVMsQ0FBQztBQUM5QixZQUFJLFVBQVU7QUFDWixlQUFLLGFBQWEsU0FBUztBQUMzQixlQUFLLFdBQVcsYUFBYSxnQkFBZ0IsT0FBTztBQUFBLFFBQ3REO0FBQUEsTUFDRixDQUFDO0FBRUQsZUFBUyxlQUFlLGlCQUFpQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDMUUsYUFBSyxNQUFNLFFBQVE7QUFDbkIsYUFBSyxlQUFlLFNBQVM7QUFBQSxNQUMvQixDQUFDO0FBRUQsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLGFBQWE7QUFBQSxNQUNwQixDQUFDO0FBRUQsV0FBSyxrQkFBa0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNyRCxhQUFLLE1BQU0sUUFBUTtBQUNuQixhQUFLLHlCQUF5QjtBQUFBLE1BQ2hDLENBQUM7QUFHRCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFJLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ2xDLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxNQUFNLFdBQVc7QUFDdEIsZUFBSyxhQUFhO0FBQ2xCO0FBQUEsUUFDRjtBQUVBLFlBQUksS0FBSyxXQUFXLFlBQVksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLE1BQU07QUFDbkUsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxrQkFBa0I7QUFDdkI7QUFBQSxRQUNGO0FBRUEsYUFDRyxLQUFLLFdBQVcsbUJBQ2YsS0FBSyxXQUFXLGFBQ2hCLEtBQUssV0FBVyxlQUNsQixFQUFFLFFBQVEsU0FDVjtBQUNBLFlBQUUsZUFBZTtBQUNqQixlQUFLLHlCQUF5QjtBQUM5QjtBQUFBLFFBQ0Y7QUFFQSxZQUFJLEtBQUssV0FBVyxVQUFXO0FBRS9CLFlBQUksRUFBRSxPQUFPLE9BQU8sRUFBRSxPQUFPLEtBQUs7QUFDaEMsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxNQUFNLFFBQVE7QUFDbkIsZUFBSyxZQUFZLEVBQUUsR0FBRztBQUFBLFFBQ3hCLFdBQVcsRUFBRSxRQUFRLGFBQWE7QUFDaEMsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxRQUFRO0FBQ25CLGVBQUssZUFBZTtBQUFBLFFBQ3RCLFdBQVcsRUFBRSxRQUFRLFVBQVU7QUFDN0IsZUFBSyxXQUFXO0FBQ2hCLGVBQUssYUFBYSxTQUFTO0FBQzNCLGVBQUssZUFBZSxTQUFTO0FBQUEsUUFDL0IsV0FBVyxFQUFFLFFBQVEsS0FBSztBQUN4QixZQUFFLGVBQWU7QUFDakIsZUFBSyxNQUFNLFFBQVE7QUFDbkIsZUFBSyxTQUFTO0FBQ2QsZUFBSyxhQUFhO0FBQ2xCLGVBQUssY0FBYztBQUFBLFFBQ3JCLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDekMsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxRQUFRO0FBQ25CLGVBQUssV0FBVyxLQUFLLGFBQWEsSUFBSSxJQUFJLEtBQUssYUFBYSxJQUFJLElBQUk7QUFDcEUsZUFBSyxhQUFhO0FBQ2xCLGVBQUssY0FBYztBQUFBLFFBQ3JCLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDekMsWUFBRSxlQUFlO0FBQ2pCLGVBQUssWUFBWTtBQUFBLFFBQ25CLFdBQVcsRUFBRSxRQUFRLFNBQVM7QUFDNUIsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxrQkFBa0I7QUFBQSxRQUN6QjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFFBQVEsZUFBZSxLQUFLLGVBQWUsS0FBSyxLQUFLLFlBQVk7QUFDdEUsV0FBSyxjQUFjO0FBQ25CLFdBQUssUUFBUTtBQUNiLFdBQUssU0FBUztBQUNkLFdBQUssU0FBUztBQUNkLFdBQUssWUFBWTtBQUNqQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssU0FBUztBQUVkLFdBQUssZUFBZSxTQUFTO0FBQzdCLFdBQUssZ0JBQWdCLFNBQVM7QUFDOUIsV0FBSyxVQUFVLFNBQVM7QUFDeEIsV0FBSyxhQUFhLFNBQVM7QUFDM0IsV0FBSyxlQUFlLFNBQVM7QUFFN0IsV0FBSyxXQUFXO0FBQ2hCLFdBQUssVUFBVTtBQUNmLFdBQUssYUFBYSwwREFBMEQsTUFBTTtBQUFBLElBQ3BGO0FBQUEsSUFFUSxZQUFZLE9BQXFCO0FBQ3ZDLFVBQUksS0FBSyxjQUFjLEtBQUssUUFBUTtBQUNsQyxZQUFJLEtBQUssU0FBUyxTQUFTLEdBQUc7QUFDNUIsY0FBSSxLQUFLLGFBQWEsTUFBTSxVQUFVLElBQUs7QUFDM0MsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGLE9BQU87QUFDTCxZQUFJLEtBQUssU0FBUyxTQUFTLEdBQUc7QUFDNUIsY0FBSSxLQUFLLGFBQWEsTUFBTSxVQUFVLElBQUs7QUFDM0MsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQ0EsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixVQUFJLEtBQUssY0FBYyxLQUFLLFFBQVE7QUFDbEMsWUFBSSxLQUFLLFNBQVMsU0FBUyxHQUFHO0FBQzVCLGVBQUssV0FBVyxLQUFLLFNBQVMsTUFBTSxHQUFHLEVBQUU7QUFBQSxRQUMzQyxPQUFPO0FBQ0wsZUFBSyxTQUFTO0FBQ2QsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFBQSxNQUNGLFdBQVcsS0FBSyxTQUFTLFNBQVMsR0FBRztBQUNuQyxhQUFLLFdBQVcsS0FBSyxTQUFTLE1BQU0sR0FBRyxFQUFFO0FBQUEsTUFDM0MsV0FBVyxLQUFLLGFBQWEsR0FBRztBQUM5QixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFdBQUssY0FBYztBQUFBLElBQ3JCO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLFdBQVc7QUFDaEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssU0FBUztBQUNkLFdBQUssV0FBVztBQUNoQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVRLGlCQUFxQztBQUMzQyxVQUFJLEtBQUssYUFBYSxNQUFNLEtBQUssYUFBYSxFQUFHLFFBQU87QUFDeEQsWUFBTSxNQUFNLEtBQUssYUFBYSxLQUFLLElBQUksT0FBTyxLQUFLLFFBQVE7QUFDM0QsVUFBSSxDQUFDLE9BQU8sU0FBUyxHQUFHLEtBQUssT0FBTyxFQUFHLFFBQU87QUFDOUMsVUFBSSxNQUFNO0FBQ1YsVUFBSSxLQUFLLFFBQVE7QUFDZixjQUFNLE9BQU8sS0FBSyxRQUFRO0FBQzFCLFlBQUksQ0FBQyxPQUFPLFNBQVMsR0FBRyxLQUFLLE9BQU8sRUFBRyxRQUFPO0FBQUEsTUFDaEQ7QUFDQSxhQUFPLEVBQUUsS0FBSyxLQUFLLEtBQUssVUFBVSxJQUFJO0FBQUEsSUFDeEM7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFlBQU0sT0FBTyxLQUFLLE1BQU0sS0FBSyxXQUFXO0FBQ3hDLFVBQUksQ0FBQyxLQUFNO0FBRVgsWUFBTSxPQUFPLEtBQUssZUFBZTtBQUNqQyxVQUFJLENBQUMsTUFBTTtBQUNULGFBQUssYUFBYSxrREFBa0QsTUFBTTtBQUMxRTtBQUFBLE1BQ0Y7QUFFQSxXQUFLLE1BQU0sUUFBUTtBQUNuQixZQUFNLFVBQVUsc0JBQXNCLE1BQU0sS0FBSyxRQUFRLFVBQVU7QUFFbkUsVUFBSSxTQUFTO0FBQ1gsYUFBSyxjQUFjLE1BQU0sSUFBSTtBQUFBLE1BQy9CLE9BQU87QUFDTCxjQUFNLFdBQVcsWUFBWSxLQUFLLFFBQVEsVUFBVTtBQUNwRCxjQUFNLFNBQVMsWUFBWSxJQUFJO0FBQy9CLGNBQU0sU0FBUyxLQUFLLElBQUksU0FBUyxRQUFRLElBQUksS0FBSyxJQUFJLE1BQU0sUUFBUTtBQUNwRSxjQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxTQUFTLFFBQVEsSUFBSSxLQUFLLEVBQUUsSUFBSSxFQUFFO0FBQ3BGLGFBQUs7QUFBQSxVQUNIO0FBQUEsVUFDQSxrQkFBa0IsSUFBSTtBQUFBLFVBQ3RCO0FBQUEsVUFDQSxTQUFTLFFBQVEsUUFBUSxDQUFDLENBQUMsdUJBQWtCLEtBQUssVUFBVTtBQUFBLFFBQzlEO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFlBQU0sT0FBTyxLQUFLLE1BQU0sS0FBSyxXQUFXO0FBQ3hDLFVBQUksQ0FBQyxLQUFNO0FBRVgsV0FBSyxNQUFNLFFBQVE7QUFDbkIsWUFBTSxXQUFXLFlBQVksS0FBSyxRQUFRLFVBQVU7QUFDcEQsWUFBTSxVQUFVLEtBQUssTUFBTSxXQUFXLEVBQUUsSUFBSTtBQUM1QyxZQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxVQUFVLFFBQVEsSUFBSSxLQUFLLEVBQUUsSUFBSSxLQUFLLEdBQUc7QUFDM0YsV0FBSztBQUFBLFFBQ0g7QUFBQSxRQUNBLFNBQUksUUFBUSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ3RCO0FBQUEsUUFDQSxtQkFBbUIsUUFBUSxRQUFRLENBQUMsQ0FBQyxhQUFhLEtBQUssVUFBVTtBQUFBLE1BQ25FO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBYyxNQUFxQixXQUE4QjtBQUN2RSxXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVMsS0FBSyxLQUFLO0FBQ3hCLFdBQUssY0FBYztBQUNuQixXQUFLLGlCQUFpQixrQkFBa0IsU0FBUztBQUNqRCxXQUFLLGNBQWM7QUFFbkIsV0FBSztBQUNMLFdBQUs7QUFDTCxZQUFNLGFBQWEsS0FBSyxZQUFZLEtBQUs7QUFDekMsWUFBTSxjQUFjLEtBQUssSUFBSSxNQUFNLEtBQUssU0FBUyxLQUFLLEVBQUU7QUFDeEQsWUFBTSxTQUFTLE1BQU0sWUFBWTtBQUNqQyxXQUFLLFNBQVM7QUFHZCxVQUFJLEtBQUssVUFBVSxLQUFLLEtBQUssU0FBUyxHQUFHO0FBQ3ZDLGFBQUssU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFNBQVMsQ0FBQztBQUFBLE1BQzNDO0FBRUEsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZTtBQUNwQixXQUFLLE1BQU0sVUFBVSxLQUFLLE1BQU07QUFDaEMsV0FBSyxTQUFTLGdCQUFnQixJQUFJO0FBRWxDLFdBQUs7QUFBQSxRQUNILGNBQWMsS0FBSyxVQUFVLE1BQU0sTUFBTSxPQUFPLEtBQUssVUFBVSxJQUFJLFdBQU0sS0FBSyxNQUFNLGFBQWEsRUFBRTtBQUFBLFFBQ25HO0FBQUEsTUFDRjtBQUVBLFdBQUssV0FBVztBQUNoQixXQUFLLGdCQUFnQixLQUFLLFNBQVM7QUFBQSxJQUNyQztBQUFBLElBRVEsZ0JBQ04sTUFDQSxnQkFDQSxRQUNBLFNBQ007QUFDTixXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVMsS0FBSyxLQUFLO0FBQ3hCLFdBQUssY0FBYztBQUNuQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE1BQU0sTUFBTSxDQUFDO0FBQ3JELFdBQUssWUFBWSxNQUFNLEtBQUssY0FBYztBQUcxQyxlQUFTLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLENBQUMsR0FBRyxJQUFJLEtBQUssT0FBTyxLQUFLO0FBQzdELGFBQUssTUFBTSxDQUFDLEVBQUUsWUFBWSxLQUFLLElBQUksS0FBSyxNQUFNLENBQUMsRUFBRSxXQUFXLEdBQUc7QUFBQSxNQUNqRTtBQUVBLFdBQUs7QUFDTCxXQUFLLFNBQVM7QUFDZCxXQUFLLGVBQWU7QUFFcEIsWUFBTSxjQUFjLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxLQUFLLFNBQVMsRUFBRSxDQUFDLENBQUM7QUFDM0UsV0FBSyxTQUFTLEtBQUssSUFBSSxLQUFLLEtBQUssU0FBUyxXQUFXO0FBRXJELFdBQUssWUFBWTtBQUNqQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZTtBQUVwQixXQUFLLE1BQU0sVUFBVTtBQUNyQixXQUFLLFNBQVMsZ0JBQWdCLElBQUk7QUFDbEMsV0FBSyxhQUFhLEdBQUcsT0FBTyxNQUFNLFdBQVcsYUFBYSxPQUFPO0FBRWpFLFdBQUssV0FBVztBQUVoQixVQUFJLEtBQUssVUFBVSxLQUFLO0FBQ3RCLGFBQUssMEJBQTBCO0FBQy9CO0FBQUEsTUFDRjtBQUVBLFdBQUssZ0JBQWdCLEtBQUssU0FBUztBQUFBLElBQ3JDO0FBQUEsSUFFUSxnQkFBZ0IsbUJBQWlDO0FBQ3ZELFlBQU0sVUFBVSxLQUFLLGNBQWM7QUFFbkMsVUFBSSxXQUFXLEtBQUssTUFBTSxRQUFRO0FBRWhDLGFBQUssb0JBQW9CLG1CQUFtQixJQUFJO0FBQ2hEO0FBQUEsTUFDRjtBQUVBLFlBQU0sV0FBVyxLQUFLLE1BQU0sT0FBTztBQUNuQyxXQUFLLGNBQWM7QUFDbkIsZUFBUyxTQUFTO0FBRWxCLFVBQUksU0FBUyxZQUFZLG1CQUFtQjtBQUMxQyxhQUFLLG9CQUFvQixtQkFBbUIsS0FBSztBQUFBLE1BQ25ELE9BQU87QUFDTCxhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUFvQixXQUFtQixhQUE0QjtBQUN6RSxZQUFNLE9BQU8sTUFBTSxTQUFTO0FBQzVCLFlBQU0sYUFBYSxDQUFDLEtBQUs7QUFDekIsVUFBSSxvQkFBd0M7QUFFNUMsVUFBSSxZQUFZO0FBQ2QsYUFBSyxTQUFTLE9BQU8sWUFBWTtBQUNqQyxhQUFLLEtBQUs7QUFFVixtQkFBVyxVQUFVLGtCQUFrQjtBQUNyQyxnQkFBTSxNQUFNLFlBQVksTUFBTTtBQUM5QixjQUNFLEtBQUssS0FBSyxzQkFBc0IsSUFBSSx5QkFDcEMsQ0FBQyxLQUFLLEtBQUssY0FBYyxTQUFTLE1BQU0sR0FDeEM7QUFDQSxpQkFBSyxLQUFLLGNBQWMsS0FBSyxNQUFNO0FBQ25DLGlCQUFLLEtBQUssZUFBZTtBQUN6QixnQ0FBb0I7QUFFcEIsdUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsa0JBQUksRUFBRSxXQUFXLFFBQVMsR0FBRSxTQUFTO0FBQUEsWUFDdkM7QUFDQTtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFVBQUksYUFBYTtBQUNmLGFBQUssS0FBSztBQUNWLGFBQUssU0FBUztBQUNkLGFBQUssU0FBUyxxQkFBcUIsS0FBSyxLQUFLLFlBQVk7QUFBQSxNQUMzRCxPQUFPO0FBQ0wsYUFBSyxTQUFTO0FBQUEsTUFDaEI7QUFFQSxXQUFLLFlBQVk7QUFDakIsV0FBSyxjQUFjO0FBQ25CLFdBQUssVUFBVTtBQUVmLFVBQUksbUJBQW1CO0FBQ3JCLGFBQUssTUFBTSxXQUFXO0FBQUEsTUFDeEIsT0FBTztBQUNMLGFBQUssTUFBTSxTQUFTO0FBQUEsTUFDdEI7QUFHQSxXQUFLLGVBQWUsY0FBYyxjQUM5QiwyQkFDQSxRQUFRLFlBQVksQ0FBQztBQUN6QixXQUFLLGVBQWUsY0FBYyxjQUM5Qix5QkFDQSxHQUFHLEtBQUssVUFBVSxZQUFZLENBQUM7QUFFbkMsV0FBSyxZQUFZLGNBQWMsY0FDM0IsYUFDRSxnR0FDQSw0SEFDRixhQUNBLFlBQVksS0FBSyxTQUFTLHNDQUFzQyxPQUFPLFlBQVksRUFBRSxzQkFDckYsR0FBRyxLQUFLLFNBQVMsbUJBQW1CLEtBQUssTUFBTTtBQUVuRCxVQUFJLG1CQUFtQjtBQUNyQixjQUFNLE1BQU0sWUFBWSxpQkFBaUI7QUFDekMsYUFBSyxjQUFjLFNBQVM7QUFDNUIsYUFBSyxjQUFjLGNBQWMsK0JBQStCLElBQUksS0FBSyxZQUFZLENBQUM7QUFBQSxNQUN4RixPQUFPO0FBQ0wsYUFBSyxjQUFjLFNBQVM7QUFBQSxNQUM5QjtBQUVBLFdBQUssYUFBYSxjQUFjLE9BQU8sS0FBSyxLQUFLO0FBQ2pELFlBQU0sWUFBWSxLQUFLLE1BQU0sT0FBTyxDQUFDLE1BQU0sRUFBRSxXQUFXLFdBQVcsRUFBRSxXQUFXLFNBQVMsRUFBRTtBQUMzRixXQUFLLGFBQWEsY0FBYyxHQUFHLEtBQUssU0FBUyxNQUFNLFNBQVM7QUFDaEUsV0FBSyxjQUFjLGNBQWMsR0FBRyxLQUFLLE1BQU07QUFDL0MsV0FBSyxrQkFBa0IsY0FBYyxjQUFjLG1CQUFtQjtBQUN0RSxXQUFLLGdCQUFnQixTQUFTO0FBQUEsSUFDaEM7QUFBQSxJQUVRLDRCQUFrQztBQUN4QyxXQUFLLFNBQVM7QUFDZCxXQUFLLE1BQU0sYUFBYTtBQUN4QixXQUFLLFlBQVk7QUFDakIsV0FBSyxVQUFVO0FBRWYsV0FBSyxlQUFlLGNBQWM7QUFDbEMsV0FBSyxlQUFlLGNBQWM7QUFDbEMsV0FBSyxZQUFZLGNBQ2Y7QUFDRixXQUFLLGNBQWMsU0FBUztBQUM1QixXQUFLLGFBQWEsY0FBYyxPQUFPLEtBQUssS0FBSztBQUNqRCxZQUFNLFlBQVksS0FBSyxNQUFNLE9BQU8sQ0FBQyxNQUFNLEVBQUUsV0FBVyxXQUFXLEVBQUUsV0FBVyxTQUFTLEVBQUU7QUFDM0YsV0FBSyxhQUFhLGNBQWMsR0FBRyxLQUFLLFNBQVMsTUFBTSxTQUFTO0FBQ2hFLFdBQUssY0FBYyxjQUFjO0FBQ2pDLFdBQUssa0JBQWtCLGNBQWM7QUFDckMsV0FBSyxnQkFBZ0IsU0FBUztBQUFBLElBQ2hDO0FBQUEsSUFFUSwyQkFBaUM7QUFDdkMsV0FBSyxnQkFBZ0IsU0FBUztBQUM5QixVQUFJLEtBQUssV0FBVyxpQkFBaUI7QUFDbkMsYUFBSyxlQUFlO0FBQ3BCLGFBQUssU0FBUztBQUNkLGFBQUssVUFBVTtBQUNmLGNBQU0sV0FBVyxNQUFNLEtBQUssTUFBTSxLQUFLLFdBQVcsR0FBRyxhQUFhLENBQUM7QUFDbkUsYUFBSyxhQUFhLGdCQUFnQixTQUFTLElBQUksS0FBSyxTQUFTLFFBQVEsSUFBSSxNQUFNO0FBQUEsTUFDakYsT0FBTztBQUNMLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLFdBQVcsS0FBSyxhQUFhO0FBQ25DLFdBQUssYUFBYSxTQUFTLENBQUM7QUFDNUIsV0FBSyxXQUFXLGFBQWEsZ0JBQWdCLE9BQU8sUUFBUSxDQUFDO0FBQzdELFVBQUksVUFBVTtBQUNaLGFBQUssZUFBZSxTQUFTO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFhLEtBQWEsTUFBaUQ7QUFDakYsV0FBSyxpQkFBaUIsY0FBYztBQUNwQyxXQUFLLGlCQUFpQixZQUFZLG9DQUFvQyxJQUFJO0FBQzFFLFdBQUssaUJBQWlCLFNBQVM7QUFDL0IsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRVEsWUFBa0I7QUFDeEIsWUFBTSxhQUFhLEtBQUssTUFBTSxLQUFLLFdBQVc7QUFDOUMsWUFBTSxVQUFVLGFBQWEsV0FBVyxZQUFZLE1BQU0sU0FBUztBQUNuRSxZQUFNLE9BQU8sTUFBTSxPQUFPO0FBRTFCLFlBQU0sWUFBWSxLQUFLLE1BQU0sT0FBTyxDQUFDLE1BQU0sRUFBRSxXQUFXLFdBQVcsRUFBRSxXQUFXLFNBQVMsRUFBRTtBQUMzRixXQUFLLGNBQWMsY0FBYyxLQUFLO0FBQ3RDLFdBQUssZ0JBQWdCLGNBQWMsR0FBRyxTQUFTLE1BQU0sS0FBSyxNQUFNLE1BQU07QUFDdEUsV0FBSyxXQUFXLGNBQWMsT0FBTyxLQUFLLEtBQUs7QUFDL0MsV0FBSyxZQUFZLGNBQWMsR0FBRyxLQUFLLE1BQU07QUFFN0MsV0FBSyxlQUFlLGNBQWMsR0FBRyxLQUFLLE1BQU07QUFDaEQsV0FBSyxhQUFhLE1BQU0sUUFBUSxHQUFHLEtBQUssTUFBTTtBQUM5QyxXQUFLLGNBQWMsYUFBYSxpQkFBaUIsT0FBTyxLQUFLLE1BQU0sQ0FBQztBQUNwRSxXQUFLLGFBQWEsUUFBUSxRQUN4QixLQUFLLFVBQVUsS0FBSyxhQUFhLEtBQUssVUFBVSxLQUFLLFNBQVM7QUFFaEUsVUFBSSxZQUFZO0FBQ2QsYUFBSyxrQkFBa0IsY0FBYyxTQUFTLFdBQVcsUUFBUSxDQUFDLFdBQU0sV0FBVyxRQUFRLElBQUk7QUFDL0YsYUFBSyxlQUFlLGNBQWMsV0FBVyxRQUFRO0FBQUEsTUFDdkQ7QUFFQSxXQUFLLHNCQUFzQixjQUFjLEtBQUssZUFBZSxZQUFZO0FBQ3pFLFdBQUssc0JBQXNCLFFBQVEsUUFBUSxLQUFLLGVBQWUsWUFBWTtBQUUzRSxXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFlBQU0sT0FBTyxtQkFBbUIsS0FBSyxVQUFVLEtBQUssVUFBVSxLQUFLLFFBQVEsS0FBSyxRQUFRO0FBQ3hGLFVBQUksQ0FBQyxNQUFNO0FBQ1QsYUFBSyxlQUFlLFlBQVk7QUFBQSxNQUNsQyxPQUFPO0FBQ0wsYUFBSyxlQUFlLGNBQWM7QUFBQSxNQUNwQztBQUVBLFdBQUssWUFBWSxjQUNmLEtBQUssVUFBVSxLQUFLLGFBQWEsd0JBQXdCO0FBRTNELGVBQVMsaUJBQW9DLFVBQVUsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUN4RSxjQUFNLElBQUksT0FBTyxJQUFJLFFBQVEsR0FBRztBQUNoQyxZQUFJLFVBQVUsT0FBTyxhQUFhLE1BQU0sS0FBSyxRQUFRO0FBQUEsTUFDdkQsQ0FBQztBQUVELFdBQUssZ0JBQWdCLFVBQVUsT0FBTyxhQUFhLEtBQUssTUFBTTtBQUFBLElBQ2hFO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxZQUFZLFlBQVksS0FBSyxLQUFLLFlBQVk7QUFDcEQsV0FBSyxXQUFXLE1BQU0sYUFBYSxVQUFVO0FBQzdDLFdBQUssV0FBVyxNQUFNLFlBQVksV0FBVyxVQUFVLFFBQVE7QUFDL0QsV0FBSyxZQUFZLGNBQWMsVUFBVTtBQUV6QyxXQUFLLGVBQWUsWUFBWTtBQUNoQyxpQkFBVyxVQUFVLGtCQUFrQjtBQUNyQyxjQUFNLE1BQU0sWUFBWSxNQUFNO0FBQzlCLGNBQU0sV0FBVyxLQUFLLEtBQUssY0FBYyxTQUFTLE1BQU07QUFDeEQsY0FBTSxXQUFXLEtBQUssS0FBSyxpQkFBaUI7QUFFNUMsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWSxlQUFlLFdBQVcsaUJBQWlCLEVBQUUsR0FBRyxDQUFDLFdBQVcsZUFBZSxFQUFFO0FBQzdGLFlBQUksV0FBVyxDQUFDO0FBQ2hCLFlBQUksWUFBWTtBQUFBLG9EQUM4QixJQUFJLFFBQVEsdUJBQXVCLElBQUksUUFBUTtBQUFBO0FBQUEsb0JBRS9FLElBQUksSUFBSTtBQUFBLG1CQUNULFdBQVksV0FBVyxpQkFBaUIsaUJBQWtCLElBQUksaUJBQWlCO0FBQUE7QUFBQTtBQUc1RixZQUFJLFVBQVU7QUFDWixjQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsaUJBQUssTUFBTSxRQUFRO0FBQ25CLGlCQUFLLEtBQUssZUFBZTtBQUN6Qix1QkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixrQkFBSSxFQUFFLFdBQVcsUUFBUyxHQUFFLFNBQVM7QUFBQSxZQUN2QztBQUNBLGlCQUFLLFlBQVk7QUFDakIsaUJBQUssY0FBYztBQUNuQixpQkFBSyxlQUFlLFNBQVM7QUFBQSxVQUMvQixDQUFDO0FBQUEsUUFDSDtBQUNBLGFBQUssZUFBZSxZQUFZLEdBQUc7QUFBQSxNQUNyQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFlBQU0sUUFBUSxLQUFLLE1BQU0sUUFBUTtBQUNqQyxXQUFLLFVBQVUsYUFBYSxnQkFBZ0IsT0FBTyxLQUFLLENBQUM7QUFDekQsV0FBSyxXQUFXLGNBQWMsUUFBUSxXQUFNO0FBQzVDLFdBQUssVUFBVSxVQUFVLE9BQU8sWUFBWSxLQUFLO0FBQUEsSUFDbkQ7QUFBQSxJQUVRLGVBQWUsSUFBa0I7QUFDdkMsV0FBSyxRQUFRO0FBRWIsVUFBSSxLQUFLLFlBQVksR0FBRztBQUN0QixhQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxZQUFZLEVBQUU7QUFBQSxNQUNsRDtBQUNBLFVBQUksS0FBSyxlQUFlLEdBQUc7QUFDekIsYUFBSyxlQUFlLEtBQUssSUFBSSxHQUFHLEtBQUssZUFBZSxLQUFLLEdBQUc7QUFBQSxNQUM5RDtBQUNBLFVBQUksS0FBSyxnQkFBZ0IsR0FBRztBQUMxQixhQUFLLGlCQUFpQjtBQUN0QixZQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsZUFBSyxpQkFBaUIsU0FBUztBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUVBLGlCQUFXLFFBQVEsS0FBSyxPQUFPO0FBQzdCLGFBQUssS0FBSyxXQUFXLFdBQVcsS0FBSyxXQUFXLGNBQWMsS0FBSyxjQUFjLEdBQUc7QUFDbEYsZUFBSyxjQUFjLEtBQUssSUFBSSxHQUFHLEtBQUssY0FBYyxLQUFLLEdBQUc7QUFBQSxRQUM1RDtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFNBQVMsY0FBYyxFQUFFO0FBQUEsSUFDaEM7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFdBQUssU0FBUyxPQUFPO0FBQUEsUUFDbkIsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLGFBQWEsS0FBSztBQUFBLFFBQ2xCLFFBQVEsS0FBSztBQUFBLFFBQ2IsY0FBYyxLQUFLLEtBQUs7QUFBQSxRQUN4QixNQUFNLEtBQUs7QUFBQSxRQUNYLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFVBQVUsS0FBSztBQUFBLFFBQ2YsY0FBYyxLQUFLO0FBQUEsUUFDbkIsY0FBYyxLQUFLO0FBQUEsTUFDckIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFlBQU0sT0FBTyxDQUFDLFVBQWtCO0FBQzlCLFlBQUksS0FBSyxnQkFBZ0IsRUFBRyxNQUFLLGNBQWM7QUFDL0MsY0FBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxlQUFlLEdBQUksQ0FBQztBQUN4RSxhQUFLLGNBQWM7QUFFbkIsWUFBSSxDQUFDLEtBQUssUUFBUTtBQUNoQixlQUFLLGVBQWUsRUFBRTtBQUFBLFFBQ3hCO0FBQ0EsYUFBSyxZQUFZO0FBQ2pCLGFBQUssUUFBUSxzQkFBc0IsSUFBSTtBQUFBLE1BQ3pDO0FBQ0EsV0FBSyxRQUFRLHNCQUFzQixJQUFJO0FBQUEsSUFDekM7QUFBQSxJQUVRLGNBQWlDO0FBQ3ZDLFlBQU0sU0FBUyxLQUFLLE1BQU0sS0FBSyxXQUFXO0FBQzFDLFlBQU0sTUFBTSxLQUFLLFNBQVMsd0JBQXdCLE1BQU07QUFDeEQsWUFBTSxZQUFZLEtBQUssTUFBTSxPQUFPLENBQUMsTUFBTSxFQUFFLFdBQVcsV0FBVyxFQUFFLFdBQVcsU0FBUyxFQUFFO0FBQzNGLFlBQU0sbUJBQ0osS0FBSyxXQUFXLFVBQ1osVUFDQSxLQUFLLFdBQVcsYUFDaEIsYUFDQTtBQUVOLGFBQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sTUFBTSxLQUFLLFVBQVUsRUFBRSxDQUFDO0FBQUEsUUFDdEQsUUFBUSxLQUFLO0FBQUEsUUFDYixRQUFRLEtBQUs7QUFBQSxRQUNiLFdBQVcsU0FBUyxPQUFPLFlBQVksTUFBTSxTQUFTO0FBQUEsUUFDdEQsa0JBQWtCLEtBQUs7QUFBQSxRQUN2QixpQkFBaUI7QUFBQSxRQUNqQixhQUFhLEtBQUssTUFBTTtBQUFBLFFBQ3hCLFdBQVcsS0FBSztBQUFBLFFBQ2hCLGFBQWEsS0FBSztBQUFBLFFBQ2xCLGNBQWMsS0FBSyxLQUFLO0FBQUEsUUFDeEIsZUFBZSxDQUFDLEdBQUcsS0FBSyxLQUFLLGFBQWE7QUFBQSxRQUMxQyxRQUFRO0FBQUEsVUFDTixHQUFHLEtBQUssTUFBTSxJQUFJLENBQUM7QUFBQSxVQUNuQixHQUFHLEtBQUssTUFBTSxJQUFJLENBQUM7QUFBQSxVQUNuQixjQUFjLFNBQVMsT0FBTyxhQUFhO0FBQUEsUUFDN0M7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sT0FBTztBQUNiLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUEyQjtBQUM3QixpQkFBTyxLQUFLLFlBQVk7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsSUFBSSxTQUF1QjtBQUN6QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxTQUFTLFVBQVU7QUFDekIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLGVBQWUsTUFBTTtBQUFBLFVBQzVCO0FBQ0EsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxRQUNBLFFBQWM7QUFDWixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsU0FBZTtBQUNiLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxxQkFBMkI7QUFDekIsZ0JBQU0sT0FBTyxLQUFLLE1BQU0sS0FBSyxXQUFXO0FBQ3hDLGNBQUksQ0FBQyxRQUFRLEtBQUssV0FBVyxVQUFXO0FBQ3hDLGVBQUssY0FBYyxNQUFNLEtBQUssUUFBUSxVQUFVO0FBQUEsUUFDbEQ7QUFBQSxRQUNBLHNCQUE0QjtBQUMxQixlQUFLLHdCQUF3QjtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVBLFVBQWdCO0FBQ2QsMkJBQXFCLEtBQUssS0FBSztBQUFBLElBQ2pDO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsWUFBTSxTQUFTLE1BQU07QUFBQSxJQUN2QjtBQUNBLFFBQUksY0FBYztBQUFBLEVBQ3BCO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsicngiLCAidG9wU2FmZSIsICJsb3VwZVciLCAibG91cGVIIl0KfQo=
