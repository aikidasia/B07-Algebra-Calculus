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
  var audioManager = createAudio({
    bgmVolume: 0.28,
    sfxVolume: 0.65,
    muteStorageKey: "inverse_optics_lab_muted"
  });
  var bgmTimer = null;
  var bgmStep = 0;
  var PAD_CHORDS = [
    [261.63, 329.63, 392, 493.88],
    // Cmaj7
    [220, 261.63, 329.63, 392],
    // Am7
    [293.66, 369.99, 440, 523.25],
    // D7sus/9 feel
    [246.94, 293.66, 392, 493.88]
    // G/B
  ];
  var ARP_NOTES = [
    523.25,
    659.25,
    783.99,
    987.77,
    783.99,
    659.25,
    587.33,
    493.88
  ];
  var LabAudio = class {
    unlocked = false;
    unlock() {
      if (this.unlocked) return;
      audioManager.unlock();
      this.unlocked = true;
      this.startBgm();
    }
    isMuted() {
      return audioManager.isMuted();
    }
    toggleMute() {
      this.unlock();
      audioManager.toggleMute();
      return audioManager.isMuted();
    }
    startBgm() {
      if (bgmTimer !== null) return;
      const tick = () => {
        const ctx = audioManager.context;
        const dest = audioManager.bgmGain;
        if (!ctx || !dest || ctx.state !== "running") return;
        const now = ctx.currentTime;
        if (bgmStep % 4 === 0) {
          const chord = PAD_CHORDS[bgmStep / 4 % PAD_CHORDS.length];
          for (const freq of chord) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(1e-4, now);
            gain.gain.linearRampToValueAtTime(0.055, now + 0.9);
            gain.gain.exponentialRampToValueAtTime(8e-4, now + 3.4);
            osc.connect(gain);
            gain.connect(dest);
            osc.start(now);
            osc.stop(now + 3.5);
          }
        }
        const arpFreq = ARP_NOTES[bgmStep % ARP_NOTES.length];
        const arpOsc = ctx.createOscillator();
        const arpGain = ctx.createGain();
        arpOsc.type = "triangle";
        arpOsc.frequency.setValueAtTime(arpFreq, now);
        arpGain.gain.setValueAtTime(1e-4, now);
        arpGain.gain.linearRampToValueAtTime(0.028, now + 0.03);
        arpGain.gain.exponentialRampToValueAtTime(5e-4, now + 0.75);
        arpOsc.connect(arpGain);
        arpGain.connect(dest);
        arpOsc.start(now);
        arpOsc.stop(now + 0.8);
        bgmStep++;
      };
      tick();
      bgmTimer = window.setInterval(tick, 850);
    }
    stopBgm() {
      if (bgmTimer !== null) {
        window.clearInterval(bgmTimer);
        bgmTimer = null;
      }
    }
    /** Subtle crisp glass UI click */
    playClick(pitch = 1) {
      this.unlock();
      const ctx = audioManager.context;
      const dest = audioManager.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(1320 * pitch, now + 0.045);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    /** Sleek optical laser scan hum */
    playLaser() {
      this.unlock();
      const ctx = audioManager.context;
      const dest = audioManager.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.35);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.4);
    }
    /** Crisp glass chime on successful f(f^-1(x)) = x lock-in */
    playChime() {
      this.unlock();
      const ctx = audioManager.context;
      const dest = audioManager.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      const notes = [587.33, 880, 1174.66, 1760];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16 / (1 + idx * 0.2), start + 0.015);
        gain.gain.exponentialRampToValueAtTime(8e-4, start + 1.15);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 1.2);
      });
    }
    /** Glass splinter / fracture crack on HLT or composition failure */
    playShatter() {
      this.unlock();
      const ctx = audioManager.context;
      const dest = audioManager.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.22);
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.pow(1 - i / bufferSize, 2.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1900, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.26, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      noise.start(now);
      const shards = [2450, 3120, 1890, 3780];
      shards.forEach((freq, idx) => {
        const t = now + idx * 0.028;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.14);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.15);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    }
    /** Victory prismatic fanfare */
    playVictory() {
      this.unlock();
      const ctx = audioManager.context;
      const dest = audioManager.sfxGain;
      if (!ctx || !dest) return;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      chord.forEach((freq, idx) => {
        const t = now + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + 1.6);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 1.65);
      });
    }
  };
  var labAudio = new LabAudio();

  // src/levels.ts
  var TIERS = [
    {
      id: 1,
      name: "LINEAR CALIBRATION",
      subtitle: "Swap x and y, then isolate y to align the optical return beam.",
      category: "linear",
      displayFx: "2x + 4",
      evalFx: (x) => 2 * x + 4,
      requiresDomainRestriction: false,
      swapHint: "x = 2y + 4  \u2192  x - 4 = 2y  \u2192  y = (x - 4) / 2",
      exampleAnswer: "(x - 4) / 2",
      exampleDomain: { mode: "all", bound: 0 },
      stormIntensity: 0,
      timeLimit: 90,
      graphRange: 8
    },
    {
      id: 2,
      name: "FRACTIONAL OFFSET",
      subtitle: "Invert a scaled linear prism transmission across y = x.",
      category: "linear",
      displayFx: "(x - 3) / 2",
      evalFx: (x) => (x - 3) / 2,
      requiresDomainRestriction: false,
      swapHint: "x = (y - 3) / 2  \u2192  2x = y - 3  \u2192  y = 2x + 3",
      exampleAnswer: "2x + 3",
      exampleDomain: { mode: "all", bound: 0 },
      stormIntensity: 0,
      timeLimit: 90,
      graphRange: 8
    },
    {
      id: 3,
      name: "CUBIC REFRACTION",
      subtitle: "Invert a one-to-one cubic wave using a cube root prism.",
      category: "cubic",
      displayFx: "x\xB3 - 1",
      evalFx: (x) => x * x * x - 1,
      requiresDomainRestriction: false,
      swapHint: "x = y\xB3 - 1  \u2192  x + 1 = y\xB3  \u2192  y = cbrt(x + 1)",
      exampleAnswer: "cbrt(x + 1)",
      exampleDomain: { mode: "all", bound: 0 },
      stormIntensity: 0.2,
      timeLimit: 100,
      graphRange: 7
    },
    {
      id: 4,
      name: "RADICAL BEAM",
      subtitle: "Reflect a half-parabola radical signal (natural domain x \u2265 -2).",
      category: "radical",
      displayFx: "\u221A(x + 2)",
      naturalDomainMin: -2,
      evalFx: (x) => x >= -2 - 1e-9 ? Math.sqrt(Math.max(0, x + 2)) : NaN,
      requiresDomainRestriction: false,
      swapHint: "x = \u221A(y + 2)  \u2192  x\xB2 = y + 2  \u2192  y = x\xB2 - 2  (for x \u2265 0)",
      exampleAnswer: "x^2 - 2",
      exampleDomain: { mode: "all", bound: 0 },
      stormIntensity: 0.35,
      timeLimit: 105,
      graphRange: 7
    },
    {
      id: 5,
      name: "PARABOLIC MIRROR",
      subtitle: "Restrict the domain at the vertex so f(x) passes the Horizontal Line Test.",
      category: "quadratic",
      displayFx: "x\xB2 - 4",
      evalFx: (x) => x * x - 4,
      requiresDomainRestriction: true,
      vertexX: 0,
      swapHint: "Restrict f(x) to x \u2265 0 (or x \u2264 0), then solve x = y\xB2 - 4  \u2192  y = \u221A(x + 4)",
      exampleAnswer: "sqrt(x + 4)",
      exampleDomain: { mode: "gte", bound: 0 },
      stormIntensity: 0.5,
      timeLimit: 120,
      graphRange: 8
    },
    {
      id: 6,
      name: "SHIFTED PARABOLA",
      subtitle: "Signal storm active. Restrict domain at x = 2 and reflect the branch.",
      category: "quadratic",
      displayFx: "(x - 2)\xB2 + 1",
      evalFx: (x) => (x - 2) * (x - 2) + 1,
      requiresDomainRestriction: true,
      vertexX: 2,
      swapHint: "Restrict to x \u2265 2 (or x \u2264 2). x = (y - 2)\xB2 + 1  \u2192  y = \u221A(x - 1) + 2",
      exampleAnswer: "sqrt(x - 1) + 2",
      exampleDomain: { mode: "gte", bound: 2 },
      stormIntensity: 0.65,
      timeLimit: 125,
      graphRange: 8
    },
    {
      id: 7,
      name: "AMPLIFIED FOCUS",
      subtitle: "Heavy interference. Restrict domain at x = 0 and invert the scaled parabola.",
      category: "quadratic",
      displayFx: "2x\xB2 - 2",
      evalFx: (x) => 2 * x * x - 2,
      requiresDomainRestriction: true,
      vertexX: 0,
      swapHint: "Restrict to x \u2265 0. x = 2y\xB2 - 2  \u2192  (x + 2)/2 = y\xB2  \u2192  y = \u221A((x + 2) / 2)",
      exampleAnswer: "sqrt((x + 2) / 2)",
      exampleDomain: { mode: "gte", bound: 0 },
      stormIntensity: 0.82,
      timeLimit: 130,
      graphRange: 8
    },
    {
      id: 8,
      name: "INVERTED CORE",
      subtitle: "Final encryption tier. Restrict the downward parabola at x = 1.",
      category: "quadratic",
      displayFx: "-(x - 1)\xB2 + 4",
      evalFx: (x) => -(x - 1) * (x - 1) + 4,
      requiresDomainRestriction: true,
      vertexX: 1,
      swapHint: "Restrict to x \u2265 1. x = -(y - 1)\xB2 + 4  \u2192  4 - x = (y - 1)\xB2  \u2192  y = \u221A(4 - x) + 1",
      exampleAnswer: "sqrt(4 - x) + 1",
      exampleDomain: { mode: "gte", bound: 1 },
      stormIntensity: 1,
      timeLimit: 140,
      graphRange: 8
    }
  ];

  // src/mathEngine.ts
  function normalizeExpression(raw) {
    return raw.replace(/\s+/g, "").replace(/−|–|—/g, "-").replace(/×|·/g, "*").replace(/÷/g, "/").replace(/√/g, "sqrt").replace(/∛/g, "cbrt").replace(/²/g, "^2").replace(/³/g, "^3").replace(/\[/g, "(").replace(/\]/g, ")").toLowerCase();
  }
  function tokenize(input) {
    const s = normalizeExpression(input);
    if (!s) return { error: "Enter an expression for f\u207B\xB9(x)" };
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch >= "0" && ch <= "9" || ch === ".") {
        let numStr = "";
        let dotCount = 0;
        while (i < s.length && (s[i] >= "0" && s[i] <= "9" || s[i] === ".")) {
          if (s[i] === ".") dotCount++;
          if (dotCount > 1) return { error: "Invalid decimal number" };
          numStr += s[i++];
        }
        if (numStr === ".") return { error: "Invalid decimal point" };
        tokens.push({ type: "num", value: numStr });
        continue;
      }
      if (ch >= "a" && ch <= "z") {
        let id = "";
        while (i < s.length && s[i] >= "a" && s[i] <= "z") {
          id += s[i++];
        }
        if (id === "x") {
          tokens.push({ type: "var", value: "x" });
        } else if (id === "sqrt" || id === "cbrt" || id === "abs") {
          tokens.push({ type: "func", value: id });
        } else {
          return { error: `Unknown symbol "${id}"` };
        }
        continue;
      }
      if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
        tokens.push({ type: "op", value: ch });
        i++;
        continue;
      }
      if (ch === "(") {
        tokens.push({ type: "lparen", value: "(" });
        i++;
        continue;
      }
      if (ch === ")") {
        tokens.push({ type: "rparen", value: ")" });
        i++;
        continue;
      }
      return { error: `Unexpected character "${ch}"` };
    }
    const expanded = [];
    for (let k = 0; k < tokens.length; k++) {
      const cur = tokens[k];
      if (k > 0) {
        const prev = tokens[k - 1];
        const prevEndsValue = prev.type === "num" || prev.type === "var" || prev.type === "rparen";
        const curStartsValue = cur.type === "var" || cur.type === "func" || cur.type === "lparen" || cur.type === "num";
        if (prevEndsValue && curStartsValue) {
          expanded.push({ type: "op", value: "*" });
        }
      }
      expanded.push(cur);
    }
    return expanded;
  }
  function parseExpression(raw) {
    const tokRes = tokenize(raw);
    if (!Array.isArray(tokRes)) {
      return { fn: null, error: tokRes.error };
    }
    const tokens = tokRes;
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];
    function parseExpr() {
      let left = parseTerm();
      while (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseTerm();
        const l = left;
        const r = right;
        left = op === "+" ? (x) => l(x) + r(x) : (x) => l(x) - r(x);
      }
      return left;
    }
    function parseTerm() {
      let left = parseUnary();
      while (peek()?.type === "op" && (peek().value === "*" || peek().value === "/")) {
        const op = consume().value;
        const right = parseUnary();
        const l = left;
        const r = right;
        left = op === "*" ? (x) => l(x) * r(x) : (x) => {
          const denom = r(x);
          return Math.abs(denom) < 1e-12 ? NaN : l(x) / denom;
        };
      }
      return left;
    }
    function parseUnary() {
      if (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const inner = parseUnary();
        return op === "-" ? (x) => -inner(x) : inner;
      }
      return parsePower();
    }
    function parsePower() {
      const base = parsePrimary();
      if (peek()?.type === "op" && peek().value === "^") {
        consume();
        const exp = parseUnary();
        return (x) => {
          const b = base(x);
          const e = exp(x);
          if (!Number.isFinite(b) || !Number.isFinite(e)) return NaN;
          if (b < 0 && Math.abs(e - 1 / 3) < 1e-6) {
            return Math.cbrt(b);
          }
          return Math.pow(b, e);
        };
      }
      return base;
    }
    function parsePrimary() {
      const tok = peek();
      if (!tok) {
        throw new Error("Unexpected end of expression");
      }
      if (tok.type === "num") {
        consume();
        const val = Number(tok.value);
        if (!Number.isFinite(val)) throw new Error("Invalid number");
        return () => val;
      }
      if (tok.type === "var") {
        consume();
        return (x) => x;
      }
      if (tok.type === "func") {
        const fnName = consume().value;
        if (peek()?.type !== "lparen") {
          throw new Error(`Expected "(" after ${fnName}`);
        }
        consume();
        const arg = parseExpr();
        if (peek()?.type !== "rparen") {
          throw new Error(`Missing closing ")" for ${fnName}`);
        }
        consume();
        if (fnName === "sqrt") {
          return (x) => {
            const v = arg(x);
            return v < -1e-9 ? NaN : Math.sqrt(Math.max(0, v));
          };
        }
        if (fnName === "cbrt") {
          return (x) => Math.cbrt(arg(x));
        }
        if (fnName === "abs") {
          return (x) => Math.abs(arg(x));
        }
        throw new Error(`Unsupported function ${fnName}`);
      }
      if (tok.type === "lparen") {
        consume();
        const inner = parseExpr();
        if (peek()?.type !== "rparen") {
          throw new Error('Missing closing ")"');
        }
        consume();
        return inner;
      }
      throw new Error(`Unexpected token "${tok.value}"`);
    }
    try {
      const compiled = parseExpr();
      if (pos < tokens.length) {
        return { fn: null, error: `Unexpected "${tokens[pos].value}"` };
      }
      return { fn: compiled, error: null };
    } catch (err) {
      return {
        fn: null,
        error: err instanceof Error ? err.message : "Syntax error"
      };
    }
  }
  function isInDomain(x, domain, tier) {
    if (tier.naturalDomainMin !== void 0 && x < tier.naturalDomainMin - 1e-9) {
      return false;
    }
    if (domain.mode === "gte") {
      return x >= domain.bound - 1e-9;
    }
    if (domain.mode === "lte") {
      return x <= domain.bound + 1e-9;
    }
    return true;
  }
  function runHorizontalLineTest(tier, domain) {
    const range = tier.graphRange;
    const minX = domain.mode === "gte" ? Math.max(-range, domain.bound) : tier.naturalDomainMin !== void 0 ? Math.max(-range, tier.naturalDomainMin) : -range;
    const maxX = domain.mode === "lte" ? Math.min(range, domain.bound) : range;
    if (maxX - minX < 0.25) {
      return { passed: true };
    }
    if (tier.requiresDomainRestriction && tier.vertexX !== void 0) {
      const vx = tier.vertexX;
      const strictlyContainsVertex = minX < vx - 0.05 && maxX > vx + 0.05;
      if (strictlyContainsVertex) {
        const delta = Math.min(1.5, vx - minX, maxX - vx);
        const hitX1 = vx - delta;
        const hitX2 = vx + delta;
        const failY = tier.evalFx(hitX1);
        return {
          passed: false,
          failY,
          hitX1,
          hitX2
        };
      }
    }
    const steps = 300;
    let lastDir = 0;
    let prevX = minX;
    let prevY = tier.evalFx(minX);
    for (let i = 1; i <= steps; i++) {
      const x = minX + (maxX - minX) * i / steps;
      const y = tier.evalFx(x);
      if (!Number.isFinite(y) || !Number.isFinite(prevY)) {
        prevX = x;
        prevY = y;
        continue;
      }
      const dy = y - prevY;
      if (Math.abs(dy) > 1e-5) {
        const dir = dy > 0 ? 1 : -1;
        if (lastDir !== 0 && dir !== lastDir) {
          return {
            passed: false,
            failY: prevY,
            hitX1: Math.max(minX, prevX - 1),
            hitX2: Math.min(maxX, x + 1)
          };
        }
        lastDir = dir;
      }
      prevX = x;
      prevY = y;
    }
    return { passed: true };
  }
  function verifyInverseCandidate(tier, expression, domain) {
    const parsed = parseExpression(expression);
    if (!parsed.fn || parsed.error) {
      return {
        ok: false,
        stage: "parse",
        message: parsed.error || "Invalid expression",
        hlt: { passed: true }
      };
    }
    const hlt = runHorizontalLineTest(tier, domain);
    if (!hlt.passed) {
      const vx = tier.vertexX ?? 0;
      return {
        ok: false,
        stage: "hlt",
        message: `HORIZONTAL LINE TEST FAILED \u2014 Restrict domain at vertex x = ${vx}`,
        hlt
      };
    }
    const g = parsed.fn;
    const range = tier.graphRange;
    const minT = domain.mode === "gte" ? Math.max(-range + 0.5, domain.bound + 0.05) : tier.naturalDomainMin !== void 0 ? Math.max(-range + 0.5, tier.naturalDomainMin + 0.05) : -range + 0.5;
    const maxT = domain.mode === "lte" ? Math.min(range - 0.5, domain.bound - 0.05) : range - 0.5;
    if (maxT <= minT + 0.2) {
      return {
        ok: false,
        stage: "composition",
        message: "Active domain is too narrow to verify signal.",
        hlt
      };
    }
    const sampleCount = 12;
    let validTests = 0;
    let representativeSample;
    for (let i = 0; i < sampleCount; i++) {
      const t = minT + (maxT - minT) * (i + 0.5) / sampleCount;
      const xVal = tier.evalFx(t);
      if (!Number.isFinite(xVal)) continue;
      const uVal = g(xVal);
      if (!Number.isFinite(uVal)) {
        return {
          ok: false,
          stage: "composition",
          message: `f\u207B\xB9(${formatNum(xVal)}) is undefined \u2014 check your expression or sign.`,
          hlt,
          sample: {
            inputX: xVal,
            midU: NaN,
            outputY: NaN,
            passed: false
          }
        };
      }
      const outY = tier.evalFx(uVal);
      const inRestrictedDomain = isInDomain(uVal, domain, tier);
      const matchesIdentity = Number.isFinite(outY) && Math.abs(outY - xVal) < 0.01 && Math.abs(uVal - t) < 0.01;
      if (!matchesIdentity || !inRestrictedDomain) {
        const hintBranch = Number.isFinite(outY) && Math.abs(outY - xVal) < 0.01 && !inRestrictedDomain ? "Sign mismatch! Match \xB1\u221A to your chosen domain branch." : `f(f\u207B\xB9(${formatNum(xVal)})) = ${formatNum(outY)} \u2260 ${formatNum(xVal)}`;
        return {
          ok: false,
          stage: "composition",
          message: hintBranch,
          hlt,
          sample: {
            inputX: xVal,
            midU: uVal,
            outputY: outY,
            passed: false
          }
        };
      }
      validTests++;
      if (i === Math.floor(sampleCount / 2)) {
        representativeSample = {
          inputX: xVal,
          midU: uVal,
          outputY: outY,
          passed: true
        };
      }
    }
    if (validTests < 4) {
      return {
        ok: false,
        stage: "composition",
        message: "Insufficient valid signal points across domain.",
        hlt
      };
    }
    return {
      ok: true,
      stage: "pass",
      message: "SIGNAL LOCKED \u2014 f(f\u207B\xB9(x)) = x VERIFIED",
      hlt,
      sample: representativeSample
    };
  }
  function formatNum(n) {
    if (!Number.isFinite(n)) return "ERR";
    const rounded = Math.round(n * 100) / 100;
    return Object.is(rounded, -0) ? "0" : String(rounded);
  }

  // src/renderer.ts
  var STORM_GLYPHS = ["0x", "\u0394", "\u03BB", "\u2211", "f\u207B\xB9", "\u22A5", "10", "01", "\u25C8", "\u2261"];
  var DraftingRenderer = class {
    canvas;
    ctx;
    width = 1;
    height = 1;
    dpr = 1;
    particles = [];
    // Graph transform cache (updated on render)
    originX = 0;
    originY = 0;
    scale = 40;
    range = 8;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      this.initStormParticles();
    }
    initStormParticles() {
      this.particles = [];
      for (let i = 0; i < 42; i++) {
        this.particles.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() * 0.04 + 0.015) * (Math.random() < 0.5 ? 1 : -1),
          vy: (Math.random() - 0.5) * 0.02,
          size: 10 + Math.random() * 14,
          alpha: 0.25 + Math.random() * 0.45,
          glyph: STORM_GLYPHS[i % STORM_GLYPHS.length],
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize(cssWidth, cssHeight) {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, Math.floor(cssWidth));
      this.height = Math.max(1, Math.floor(cssHeight));
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    updateParticles(dt, intensity) {
      const speedMult = 0.6 + intensity * 1.4;
      for (const p of this.particles) {
        p.x += p.vx * dt * speedMult;
        p.y += p.vy * dt * speedMult;
        p.phase += dt * 2.2;
        if (p.x > 1.08) p.x = -0.08;
        if (p.x < -0.08) p.x = 1.08;
        if (p.y > 1.08) p.y = -0.08;
        if (p.y < -0.08) p.y = 1.08;
      }
    }
    worldToScreen(wx, wy) {
      return {
        x: this.originX + wx * this.scale,
        y: this.originY - wy * this.scale
      };
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.originX) / this.scale,
        y: (this.originY - sy) / this.scale
      };
    }
    /**
     * Snaps a canvas pointer position to the closest point on the active f(x) curve.
     */
    pickPointOnFx(sx, sy, tier, domain) {
      const world = this.screenToWorld(sx, sy);
      if (Math.abs(world.x) > this.range || Math.abs(world.y) > this.range) {
        return null;
      }
      let bestDistSq = Infinity;
      let bestPt = null;
      const minSearch = Math.max(-this.range, world.x - 2);
      const maxSearch = Math.min(this.range, world.x + 2);
      const samples = 80;
      for (let i = 0; i <= samples; i++) {
        const tx = minSearch + (maxSearch - minSearch) * i / samples;
        if (!isInDomain(tx, domain, tier)) continue;
        const ty = tier.evalFx(tx);
        if (!Number.isFinite(ty) || Math.abs(ty) > this.range) continue;
        const pt = this.worldToScreen(tx, ty);
        const dx = pt.x - sx;
        const dy = pt.y - sy;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestPt = { x: Math.round(tx * 4) / 4, y: tier.evalFx(Math.round(tx * 4) / 4) };
        }
      }
      if (bestPt && bestDistSq < 64 * 64 && Number.isFinite(bestPt.y) && isInDomain(bestPt.x, domain, tier)) {
        return bestPt;
      }
      return null;
    }
    spawnFracture(originNormX = 0.5, originNormY = 0.5) {
      const branches = [];
      const count = 6 + Math.floor(Math.random() * 4);
      for (let i = 0; i < count; i++) {
        const baseAngle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const segs = 4 + Math.floor(Math.random() * 4);
        const pts = [{ x: originNormX, y: originNormY }];
        let cx = originNormX;
        let cy = originNormY;
        let angle = baseAngle;
        for (let s = 0; s < segs; s++) {
          const len = 0.045 + Math.random() * 0.085;
          angle += (Math.random() - 0.5) * 0.55;
          cx += Math.cos(angle) * len;
          cy += Math.sin(angle) * len;
          pts.push({ x: cx, y: cy });
        }
        branches.push({
          points: pts,
          alpha: 0.95,
          width: 1.2 + Math.random() * 1.4
        });
      }
      return branches;
    }
    render(data) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (data.shakeAmount > 0.01) {
        const sx = (Math.random() - 0.5) * 14 * data.shakeAmount;
        const sy = (Math.random() - 0.5) * 14 * data.shakeAmount;
        ctx.translate(sx, sy);
      }
      const bgGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.08,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.78
      );
      bgGrad.addColorStop(0, "#0f1d33");
      bgGrad.addColorStop(0.65, "#091322");
      bgGrad.addColorStop(1, "#050a14");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      this.range = data.screen === "title" ? 7 : data.tier.graphRange;
      const pad = Math.min(w, h) < 420 ? 22 : 36;
      const usable = Math.max(120, Math.min(w - pad * 2, h - pad * 2));
      this.scale = usable / (this.range * 2);
      this.originX = w * 0.5;
      this.originY = h * 0.5;
      this.drawGrid(ctx, w, h, data.time);
      if (data.screen !== "title" && data.domain.mode !== "all") {
        this.drawDomainZone(ctx, data.domain, h);
      }
      this.drawMirrorAxis(ctx, data.time, data.lockGlow, data.integrity);
      if (data.screen === "title") {
        this.drawTitleShowcase(ctx, data.time);
      } else {
        this.drawFxCurve(ctx, data.tier, data.domain, data.lockGlow);
        if (data.candidateFn) {
          this.drawInverseCurve(ctx, data.candidateFn, data.lockGlow);
        }
        if (data.inspection && !data.testAnim.active) {
          this.drawInspection(ctx, data.inspection, data.time);
        }
        if (data.testAnim.active) {
          this.drawTestAnimation(ctx, data.testAnim, data.time);
        }
      }
      if (data.fractures.length > 0 && data.screen !== "title") {
        this.drawFractures(ctx, data.fractures, w, h);
      }
      const stormLevel = data.screen === "title" ? 0.25 : data.tier.stormIntensity;
      if (stormLevel > 0.01) {
        this.drawStormParticles(ctx, w, h, stormLevel, data.time);
      }
      this.drawDraftingCorners(ctx, w, h, data.lockGlow);
      ctx.restore();
    }
    drawGrid(ctx, w, h, time) {
      const r = this.range;
      ctx.strokeStyle = "rgba(100, 160, 220, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let u = -r; u <= r; u += 0.5) {
        const p = this.worldToScreen(u, u);
        ctx.moveTo(p.x, 0);
        ctx.lineTo(p.x, h);
        ctx.moveTo(0, p.y);
        ctx.lineTo(w, p.y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(110, 175, 240, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = -r; i <= r; i++) {
        if (i === 0) continue;
        const p = this.worldToScreen(i, i);
        ctx.moveTo(p.x, 0);
        ctx.lineTo(p.x, h);
        ctx.moveTo(0, p.y);
        ctx.lineTo(w, p.y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(186, 220, 255, 0.34)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, this.originY);
      ctx.lineTo(w, this.originY);
      ctx.moveTo(this.originX, 0);
      ctx.lineTo(this.originX, h);
      ctx.stroke();
      const step = this.scale < 28 ? 2 : 1;
      ctx.fillStyle = "rgba(170, 206, 242, 0.65)";
      ctx.font = '11px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = -r; i <= r; i += step) {
        if (i === 0) continue;
        const px = this.worldToScreen(i, 0).x;
        if (px > 16 && px < w - 16) {
          ctx.fillText(String(i), px, this.originY + 6);
        }
      }
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let i = -r; i <= r; i += step) {
        if (i === 0) continue;
        const py = this.worldToScreen(0, i).y;
        if (py > 16 && py < h - 16) {
          ctx.fillText(String(i), this.originX - 7, py);
        }
      }
      ctx.fillStyle = "rgba(210, 232, 255, 0.78)";
      ctx.font = 'bold 12px "SpaceMono", monospace';
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("x", w - 12, this.originY - 6);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("y", this.originX + 8, 10);
      const pulse = 3.5 + Math.sin(time * 2.4) * 0.8;
      ctx.strokeStyle = "rgba(246, 201, 106, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(this.originX, this.originY, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawDomainZone(ctx, domain, h) {
      const boundScreenX = this.worldToScreen(domain.bound, 0).x;
      ctx.save();
      ctx.fillStyle = "rgba(4, 9, 18, 0.42)";
      if (domain.mode === "gte") {
        ctx.fillRect(0, 0, Math.max(0, boundScreenX), h);
      } else if (domain.mode === "lte") {
        ctx.fillRect(boundScreenX, 0, Math.max(0, this.width - boundScreenX), h);
      }
      ctx.strokeStyle = "rgba(245, 166, 35, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(boundScreenX, 0);
      ctx.lineTo(boundScreenX, h);
      ctx.stroke();
      ctx.setLineDash([]);
      const label = domain.mode === "gte" ? `x \u2265 ${domain.bound}` : `x \u2264 ${domain.bound}`;
      ctx.font = 'bold 11px "SpaceMono", monospace';
      const tw = ctx.measureText(label).width + 14;
      const tx = Math.min(Math.max(boundScreenX - tw / 2, 10), this.width - tw - 10);
      ctx.fillStyle = "rgba(245, 166, 35, 0.2)";
      ctx.strokeStyle = "rgba(245, 166, 35, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tx, 12, tw, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd080";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, tx + tw / 2, 23);
      ctx.restore();
    }
    drawMirrorAxis(ctx, time, lockGlow, integrity) {
      const p1 = this.worldToScreen(-this.range * 1.4, -this.range * 1.4);
      const p2 = this.worldToScreen(this.range * 1.4, this.range * 1.4);
      ctx.save();
      ctx.strokeStyle = lockGlow > 0.05 ? `rgba(120, 255, 220, ${0.28 + lockGlow * 0.45})` : `rgba(245, 200, 90, ${0.14 + integrity / 100 * 0.12})`;
      ctx.lineWidth = 8 + lockGlow * 6;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.strokeStyle = lockGlow > 0.2 ? "#fff4c2" : "#f4c553";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([12, 6]);
      ctx.lineDashOffset = -time * 18;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.setLineDash([]);
      const pulseT = time * 0.22 % 1 * 2 - 1;
      const pulsePt = this.worldToScreen(pulseT * this.range * 0.85, pulseT * this.range * 0.85);
      const grad = ctx.createRadialGradient(pulsePt.x, pulsePt.y, 1, pulsePt.x, pulsePt.y, 22);
      grad.addColorStop(0, "rgba(255, 240, 175, 0.85)");
      grad.addColorStop(1, "rgba(244, 197, 83, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pulsePt.x, pulsePt.y, 22, 0, Math.PI * 2);
      ctx.fill();
      const labelPt = this.worldToScreen(this.range * 0.72, this.range * 0.72);
      ctx.save();
      ctx.translate(labelPt.x, labelPt.y);
      ctx.rotate(-Math.PI / 4);
      ctx.font = 'bold 12px "SpaceMono", monospace';
      ctx.fillStyle = "rgba(248, 211, 114, 0.92)";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("MIRROR  y = x", 0, -7);
      ctx.restore();
      ctx.restore();
    }
    drawFxCurve(ctx, tier, domain, lockGlow) {
      const r = this.range;
      const steps = 360;
      if (domain.mode !== "all") {
        ctx.save();
        ctx.strokeStyle = "rgba(245, 158, 45, 0.24)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 6]);
        this.strokeFunctionPath(ctx, tier.evalFx, -r, r, steps, (x) => !isInDomain(x, domain, tier));
        ctx.restore();
      }
      ctx.save();
      ctx.shadowColor = lockGlow > 0.1 ? "#ffe08a" : "#ff9f2e";
      ctx.shadowBlur = 14 + lockGlow * 12;
      ctx.strokeStyle = "#ffaa33";
      ctx.lineWidth = 3.2;
      this.strokeFunctionPath(ctx, tier.evalFx, -r, r, steps, (x) => isInDomain(x, domain, tier));
      ctx.restore();
      const endpointX = domain.mode !== "all" ? domain.bound : tier.naturalDomainMin !== void 0 ? tier.naturalDomainMin : null;
      if (endpointX !== null && Math.abs(endpointX) <= r) {
        const ey = tier.evalFx(endpointX);
        if (Number.isFinite(ey) && Math.abs(ey) <= r) {
          const pt = this.worldToScreen(endpointX, ey);
          ctx.save();
          ctx.fillStyle = "#ffbe55";
          ctx.strokeStyle = "#091322";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    drawInverseCurve(ctx, fn, lockGlow) {
      const r = this.range;
      ctx.save();
      ctx.shadowColor = lockGlow > 0.1 ? "#80ffe8" : "#22d3ee";
      ctx.shadowBlur = 15 + lockGlow * 14;
      ctx.strokeStyle = lockGlow > 0.15 ? "#7df9ff" : "#26e0f5";
      ctx.lineWidth = 3.2;
      this.strokeFunctionPath(ctx, fn, -r, r, 400, () => true);
      ctx.restore();
    }
    strokeFunctionPath(ctx, fn, minX, maxX, steps, predicate) {
      const clampY = this.range * 1.35;
      let drawing = false;
      let prevY = 0;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = minX + (maxX - minX) * i / steps;
        if (!predicate(x)) {
          drawing = false;
          continue;
        }
        const y = fn(x);
        if (!Number.isFinite(y) || Math.abs(y) > clampY) {
          drawing = false;
          continue;
        }
        const pt = this.worldToScreen(x, y);
        if (!drawing || Math.abs(y - prevY) > this.range * 0.85) {
          ctx.moveTo(pt.x, pt.y);
          drawing = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
        prevY = y;
      }
      ctx.stroke();
    }
    drawInspection(ctx, pt, time) {
      const pA = this.worldToScreen(pt.x, pt.y);
      const pB = this.worldToScreen(pt.y, pt.x);
      const mid = this.worldToScreen((pt.x + pt.y) / 2, (pt.x + pt.y) / 2);
      ctx.save();
      ctx.strokeStyle = "rgba(248, 211, 114, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#f8d372";
      ctx.beginPath();
      ctx.arc(mid.x, mid.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      const ring = 7 + Math.sin(time * 6) * 1.4;
      ctx.strokeStyle = "rgba(255, 176, 59, 0.75)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(pA.x, pA.y, ring, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ffbe55";
      ctx.beginPath();
      ctx.arc(pA.x, pA.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(38, 224, 245, 0.75)";
      ctx.beginPath();
      ctx.arc(pB.x, pB.y, ring, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#5eeeff";
      ctx.beginPath();
      ctx.arc(pB.x, pB.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      this.drawCoordTag(ctx, pA.x, pA.y - 16, `(${formatNum(pt.x)}, ${formatNum(pt.y)})`, "#ffbe55", "rgba(40, 24, 6, 0.88)");
      this.drawCoordTag(ctx, pB.x, pB.y + 18, `(${formatNum(pt.y)}, ${formatNum(pt.x)})`, "#5eeeff", "rgba(6, 30, 42, 0.88)");
      ctx.restore();
    }
    drawCoordTag(ctx, cx, cy, text, color, bg) {
      ctx.font = 'bold 11px "SpaceMono", monospace';
      const tw = ctx.measureText(text).width + 12;
      const th = 20;
      const x = Math.min(Math.max(cx - tw / 2, 8), this.width - tw - 8);
      const y = Math.min(Math.max(cy - th / 2, 8), this.height - th - 8);
      ctx.fillStyle = bg;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, tw, th, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + tw / 2, y + th / 2);
    }
    drawTestAnimation(ctx, anim, time) {
      ctx.save();
      if (anim.phase === "hlt" || anim.phase === "shatter" && anim.result?.stage === "hlt") {
        const isFail = anim.phase === "shatter" && anim.result?.stage === "hlt";
        const scanY = isFail && anim.result?.hlt.failY !== void 0 ? anim.result.hlt.failY : anim.hltY;
        const sy = this.worldToScreen(0, scanY).y;
        ctx.strokeStyle = isFail ? "#ff4d6d" : "#5eeeff";
        ctx.shadowColor = isFail ? "#ff3355" : "#22d3ee";
        ctx.shadowBlur = 16;
        ctx.lineWidth = isFail ? 2.8 : 2.2;
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(this.width, sy);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.font = 'bold 11px "SpaceMono", monospace';
        ctx.fillStyle = isFail ? "#ff8fa3" : "#9cf6ff";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText(
          isFail ? "HLT COLLISION \u2014 2 INTERSECTIONS" : "HORIZONTAL LINE TEST SCAN",
          14,
          sy - 6
        );
        if (isFail && anim.result?.hlt.hitX1 !== void 0 && anim.result?.hlt.hitX2 !== void 0) {
          const p1 = this.worldToScreen(anim.result.hlt.hitX1, scanY);
          const p2 = this.worldToScreen(anim.result.hlt.hitX2, scanY);
          const r = 10 + Math.sin(time * 18) * 3;
          for (const p of [p1, p2]) {
            ctx.strokeStyle = "#ff4d6d";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#ff4d6d";
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (anim.result?.sample) {
        const { inputX, midU, passed } = anim.result.sample;
        if (Number.isFinite(inputX) && Number.isFinite(midU)) {
          const pInv = this.worldToScreen(inputX, midU);
          const pFx = this.worldToScreen(midU, inputX);
          ctx.strokeStyle = passed ? "#4ade80" : "#ff4d6d";
          ctx.shadowColor = passed ? "#4ade80" : "#ff4d6d";
          ctx.shadowBlur = 14;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(pInv.x, pInv.y);
          ctx.lineTo(pFx.x, pFx.y);
          ctx.stroke();
          const t = Math.min(1, anim.progress * 1.4);
          const px = pInv.x + (pFx.x - pInv.x) * t;
          const py = pInv.y + (pFx.y - pInv.y) * t;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(px, py, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawFractures(ctx, fractures, w, h) {
      ctx.save();
      for (const branch of fractures) {
        if (branch.points.length < 2) continue;
        ctx.strokeStyle = `rgba(255, 110, 130, ${branch.alpha * 0.45})`;
        ctx.lineWidth = branch.width + 2.2;
        ctx.beginPath();
        ctx.moveTo(branch.points[0].x * w, branch.points[0].y * h);
        for (let i = 1; i < branch.points.length; i++) {
          ctx.lineTo(branch.points[i].x * w, branch.points[i].y * h);
        }
        ctx.stroke();
        ctx.strokeStyle = `rgba(235, 246, 255, ${branch.alpha * 0.88})`;
        ctx.lineWidth = branch.width;
        ctx.beginPath();
        ctx.moveTo(branch.points[0].x * w, branch.points[0].y * h);
        for (let i = 1; i < branch.points.length; i++) {
          ctx.lineTo(branch.points[i].x * w, branch.points[i].y * h);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    drawStormParticles(ctx, w, h, intensity, time) {
      ctx.save();
      const activeCount = Math.floor(this.particles.length * Math.min(1, intensity));
      const bandY = (time * 0.08 * (0.5 + intensity) % 1.2 - 0.1) * h;
      const bandGrad = ctx.createLinearGradient(0, bandY - 28, 0, bandY + 28);
      bandGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
      bandGrad.addColorStop(0.5, `rgba(34, 211, 238, ${0.06 * intensity})`);
      bandGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, bandY - 28, w, 56);
      ctx.font = '11px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < activeCount; i++) {
        const p = this.particles[i];
        const px = p.x * w;
        const py = p.y * h;
        const flicker = 0.55 + 0.45 * Math.sin(p.phase);
        const a = p.alpha * intensity * flicker;
        ctx.fillStyle = `rgba(125, 211, 252, ${a * 0.24})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(186, 230, 253, ${a * 0.8})`;
        ctx.fillText(p.glyph, px, py);
      }
      ctx.restore();
    }
    drawTitleShowcase(ctx, time) {
      const f = (x2) => 0.35 * x2 * x2 - 2.5;
      const g = (x2) => x2 >= -2.5 ? Math.sqrt((x2 + 2.5) / 0.35) : NaN;
      ctx.save();
      ctx.strokeStyle = "rgba(245, 158, 45, 0.2)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      this.strokeFunctionPath(ctx, f, -this.range, 0, 120, () => true);
      ctx.restore();
      ctx.save();
      ctx.shadowColor = "#ff9f2e";
      ctx.shadowBlur = 16;
      ctx.strokeStyle = "#ffaa33";
      ctx.lineWidth = 3.2;
      this.strokeFunctionPath(ctx, f, 0, this.range, 160, () => true);
      ctx.restore();
      ctx.save();
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 16;
      ctx.strokeStyle = "#26e0f5";
      ctx.lineWidth = 3.2;
      this.strokeFunctionPath(ctx, g, -2.5, this.range, 200, () => true);
      ctx.restore();
      const x = 0.6 + (Math.sin(time * 0.9) + 1) * 0.5 * 3.8;
      const y = f(x);
      this.drawInspection(ctx, { x, y }, time);
    }
    drawDraftingCorners(ctx, w, h, lockGlow) {
      const len = 16;
      const pad = 10;
      ctx.save();
      ctx.strokeStyle = lockGlow > 0.1 ? `rgba(120, 255, 220, ${0.5 + lockGlow * 0.5})` : "rgba(244, 197, 83, 0.32)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pad, pad + len);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + len, pad);
      ctx.moveTo(w - pad - len, pad);
      ctx.lineTo(w - pad, pad);
      ctx.lineTo(w - pad, pad + len);
      ctx.moveTo(pad, h - pad - len);
      ctx.lineTo(pad, h - pad);
      ctx.lineTo(pad + len, h - pad);
      ctx.moveTo(w - pad - len, h - pad);
      ctx.lineTo(w - pad, h - pad);
      ctx.lineTo(w - pad, h - pad - len);
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/main.ts
  var InverseOpticsGame = class {
    canvas;
    renderer;
    screen = "title";
    paused = false;
    tierIndex = 0;
    score = 0;
    bestScore = 0;
    integrity = 100;
    // 0..100 (4 hits of 25%)
    timeRemaining = TIERS[0].timeLimit;
    streak = 0;
    hintUsedThisTier = false;
    expression = "";
    candidateFn = null;
    parseError = null;
    domain = { mode: "all", bound: 0 };
    inspection = null;
    fractures = [];
    shakeAmount = 0;
    lockGlow = 0;
    elapsedTime = 0;
    lastRafTime = 0;
    testAnim = {
      active: false,
      phase: "hlt",
      progress: 0,
      hltY: 0,
      result: null
    };
    // DOM elements
    elTitleOverlay;
    elEndOverlay;
    elEndBadge;
    elEndTitle;
    elEndDesc;
    elEndScore;
    elEndBest;
    elEndActionBtn;
    elHudTier;
    elHudScore;
    elHudTimer;
    elHudIntegrityFill;
    elHudIntegrityPct;
    elMuteBtn;
    elTierName;
    elTierSubtitle;
    elFxDisplay;
    elStormBadge;
    elHintBtn;
    elHintBox;
    elDomainCard;
    elDomainReqBadge;
    elDomainAllBtn;
    elDomainGteBtn;
    elDomainLteBtn;
    elDomainBoundWrap;
    elDomainBoundVal;
    elExprInput;
    elSyntaxStatus;
    elTestBtn;
    elSignalBox;
    elSigIn;
    elSigMid;
    elSigOut;
    elFeedbackBanner;
    elInspectHint;
    constructor() {
      this.canvas = document.getElementById("drafting-canvas");
      this.renderer = new DraftingRenderer(this.canvas);
      this.bindDomElements();
      this.bindEvents();
      this.handleResize();
      this.loadSaved();
      this.updateUiForTier();
      this.syncOverlayVisibility();
      this.exposeWindowHandle();
      document.fonts?.ready.finally(() => {
        this.handleResize();
      });
      this.lastRafTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }
    get currentTier() {
      return TIERS[this.tierIndex] ?? TIERS[0];
    }
    bindDomElements() {
      const q = (id) => document.getElementById(id);
      this.elTitleOverlay = q("title-overlay");
      this.elEndOverlay = q("end-overlay");
      this.elEndBadge = q("end-badge");
      this.elEndTitle = q("end-title");
      this.elEndDesc = q("end-desc");
      this.elEndScore = q("end-score");
      this.elEndBest = q("end-best");
      this.elEndActionBtn = q("end-action-btn");
      this.elHudTier = q("hud-tier");
      this.elHudScore = q("hud-score");
      this.elHudTimer = q("hud-timer");
      this.elHudIntegrityFill = q("hud-integrity-fill");
      this.elHudIntegrityPct = q("hud-integrity-pct");
      this.elMuteBtn = q("mute-btn");
      this.elTierName = q("tier-name");
      this.elTierSubtitle = q("tier-subtitle");
      this.elFxDisplay = q("fx-display");
      this.elStormBadge = q("storm-badge");
      this.elHintBtn = q("hint-btn");
      this.elHintBox = q("hint-box");
      this.elDomainCard = q("domain-card");
      this.elDomainReqBadge = q("domain-req-badge");
      this.elDomainAllBtn = q("dom-all");
      this.elDomainGteBtn = q("dom-gte");
      this.elDomainLteBtn = q("dom-lte");
      this.elDomainBoundWrap = q("dom-bound-wrap");
      this.elDomainBoundVal = q("dom-bound-val");
      this.elExprInput = q("expr-input");
      this.elSyntaxStatus = q("syntax-status");
      this.elTestBtn = q("test-btn");
      this.elSignalBox = q("signal-box");
      this.elSigIn = q("sig-in");
      this.elSigMid = q("sig-mid");
      this.elSigOut = q("sig-out");
      this.elFeedbackBanner = q("feedback-banner");
      this.elInspectHint = q("inspect-hint");
    }
    bindEvents() {
      const startBtn = document.getElementById("start-btn");
      startBtn?.addEventListener("click", () => this.startGame());
      this.elEndActionBtn.addEventListener("click", () => this.startGame());
      this.elMuteBtn.addEventListener("click", () => {
        const muted = labAudio.toggleMute();
        this.elMuteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
        this.elMuteBtn.classList.toggle("muted", muted);
      });
      this.elHintBtn.addEventListener("click", () => {
        labAudio.playClick(1.1);
        const isHidden = this.elHintBox.classList.contains("hidden");
        this.elHintBox.classList.toggle("hidden", !isHidden);
        if (isHidden) {
          this.hintUsedThisTier = true;
        }
      });
      this.elDomainAllBtn.addEventListener("click", () => {
        labAudio.playClick(0.95);
        this.setDomain("all");
      });
      this.elDomainGteBtn.addEventListener("click", () => {
        labAudio.playClick(1.05);
        this.setDomain("gte", this.domain.mode === "all" ? this.currentTier.vertexX ?? 0 : this.domain.bound);
      });
      this.elDomainLteBtn.addEventListener("click", () => {
        labAudio.playClick(1.05);
        this.setDomain("lte", this.domain.mode === "all" ? this.currentTier.vertexX ?? 0 : this.domain.bound);
      });
      document.getElementById("dom-dec")?.addEventListener("click", () => {
        labAudio.playClick(0.9);
        this.setDomain(this.domain.mode === "all" ? "gte" : this.domain.mode, Math.max(-6, this.domain.bound - 1));
      });
      document.getElementById("dom-inc")?.addEventListener("click", () => {
        labAudio.playClick(1.1);
        this.setDomain(this.domain.mode === "all" ? "gte" : this.domain.mode, Math.min(6, this.domain.bound + 1));
      });
      this.elExprInput.addEventListener("input", () => {
        this.setExpression(this.elExprInput.value);
      });
      this.elExprInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && this.screen === "playing") {
          e.preventDefault();
          this.triggerTest();
        }
      });
      document.querySelectorAll("[data-token]").forEach((btn) => {
        btn.addEventListener("click", () => {
          labAudio.playClick(1);
          const tok = btn.dataset.token ?? "";
          if (tok === "BACK") {
            this.setExpression(this.expression.slice(0, -1));
          } else if (tok === "CLR") {
            this.setExpression("");
          } else {
            this.setExpression(this.expression + tok);
          }
          this.elExprInput.focus();
        });
      });
      this.elTestBtn.addEventListener("click", () => {
        this.triggerTest();
      });
      const handlePointerInspect = (clientX, clientY) => {
        if (this.screen !== "playing" || this.testAnim.active) return;
        const rect = this.canvas.getBoundingClientRect();
        const sx = clientX - rect.left;
        const sy = clientY - rect.top;
        this.inspection = this.renderer.pickPointOnFx(sx, sy, this.currentTier, this.domain);
      };
      this.canvas.addEventListener("pointermove", (e) => {
        handlePointerInspect(e.clientX, e.clientY);
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        labAudio.unlock();
        handlePointerInspect(e.clientX, e.clientY);
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.inspection = null;
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (this.screen === "title" || this.screen === "gameover" || this.screen === "victory")) {
          this.startGame();
        }
      });
      window.addEventListener("resize", () => this.handleResize());
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.elInspectHint.textContent = isCoarse ? "TAP CURVE TO INSPECT (x, y) \u2194 (y, x)" : "HOVER CURVE TO INSPECT (x, y) \u2194 (y, x)";
    }
    async loadSaved() {
      const saved = await loadState("inverse_optics_lab_v1", {
        bestScore: 0,
        highestTier: 1
      });
      this.bestScore = saved.bestScore ?? 0;
    }
    persistBest() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState("inverse_optics_lab_v1", {
          bestScore: this.bestScore,
          highestTier: this.tierIndex + 1
        });
      }
    }
    handleResize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      this.renderer.resize(rect.width, rect.height);
    }
    startGame() {
      labAudio.unlock();
      labAudio.playClick(1.2);
      this.screen = "playing";
      this.paused = false;
      this.tierIndex = 0;
      this.score = 0;
      this.integrity = 100;
      this.streak = 0;
      this.fractures = [];
      this.shakeAmount = 0;
      this.lockGlow = 0;
      this.testAnim.active = false;
      this.loadTier(0);
      this.syncOverlayVisibility();
      this.handleResize();
    }
    loadTier(idx) {
      this.tierIndex = idx;
      const tier = this.currentTier;
      this.timeRemaining = tier.timeLimit;
      this.hintUsedThisTier = false;
      this.expression = "";
      this.candidateFn = null;
      this.parseError = null;
      this.domain = { mode: "all", bound: tier.vertexX ?? 0 };
      this.inspection = null;
      this.testAnim.active = false;
      this.lockGlow = 0;
      this.elHintBox.classList.add("hidden");
      this.resetSignalBox();
      this.setFeedback("Construct f\u207B\xB9(x) and press TEST SIGNAL.", "neutral");
      this.updateUiForTier();
    }
    updateUiForTier() {
      const tier = this.currentTier;
      this.elHudTier.textContent = `${tier.id} / ${TIERS.length}`;
      this.elTierName.textContent = `TIER ${tier.id} \xB7 ${tier.name}`;
      this.elTierSubtitle.textContent = tier.subtitle;
      this.elFxDisplay.textContent = `f(x) = ${tier.displayFx}`;
      this.elHintBox.textContent = tier.swapHint;
      this.elExprInput.value = this.expression;
      if (tier.stormIntensity >= 0.45) {
        this.elStormBadge.classList.remove("hidden");
        this.elStormBadge.textContent = tier.stormIntensity >= 0.8 ? "SEVERE STORM" : "SIGNAL STORM";
      } else {
        this.elStormBadge.classList.add("hidden");
      }
      this.elDomainCard.classList.toggle("attention", tier.requiresDomainRestriction);
      this.elDomainReqBadge.classList.toggle("hidden", !tier.requiresDomainRestriction);
      this.syncDomainButtons();
      this.syncSyntaxStatus();
      this.syncHudNumbers();
    }
    syncDomainButtons() {
      this.elDomainAllBtn.classList.toggle("active", this.domain.mode === "all");
      this.elDomainGteBtn.classList.toggle("active", this.domain.mode === "gte");
      this.elDomainLteBtn.classList.toggle("active", this.domain.mode === "lte");
      this.elDomainBoundWrap.classList.toggle("disabled", this.domain.mode === "all");
      this.elDomainBoundVal.textContent = String(this.domain.bound);
    }
    syncSyntaxStatus() {
      if (!this.expression.trim()) {
        this.elSyntaxStatus.textContent = "AWAITING EXPRESSION";
        this.elSyntaxStatus.className = "syntax-status neutral";
      } else if (this.parseError) {
        this.elSyntaxStatus.textContent = this.parseError;
        this.elSyntaxStatus.className = "syntax-status error";
      } else {
        this.elSyntaxStatus.textContent = "CURVE PLOTTED LIVE";
        this.elSyntaxStatus.className = "syntax-status ok";
      }
    }
    syncHudNumbers() {
      this.elHudScore.textContent = String(this.score);
      const secs = Math.max(0, Math.ceil(this.timeRemaining));
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      this.elHudTimer.textContent = `${m}:${s < 10 ? "0" : ""}${s}`;
      this.elHudTimer.classList.toggle("low", secs <= 15 && this.screen === "playing");
      this.elHudIntegrityFill.style.width = `${Math.max(0, this.integrity)}%`;
      this.elHudIntegrityPct.textContent = `${Math.max(0, Math.round(this.integrity))}%`;
      this.elHudIntegrityFill.classList.toggle("danger", this.integrity <= 25);
      this.elHudIntegrityFill.classList.toggle("warn", this.integrity === 50);
    }
    syncOverlayVisibility() {
      const appShell = document.querySelector(".app-shell");
      appShell?.classList.toggle("on-title", this.screen === "title");
      this.elTitleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.elEndOverlay.classList.toggle(
        "hidden",
        this.screen !== "victory" && this.screen !== "gameover"
      );
      this.handleResize();
      if (this.screen === "victory") {
        this.elEndBadge.textContent = "ALL 8 SIGNALS DECRYPTED";
        this.elEndBadge.className = "overlay-badge success";
        this.elEndTitle.textContent = "OPTICAL ARRAY ALIGNED";
        this.elEndDesc.textContent = "Every scrambled curve has been reflected cleanly across y = x with full one-to-one mirror integrity.";
        this.elEndScore.textContent = String(this.score);
        this.elEndBest.textContent = String(this.bestScore);
        this.elEndActionBtn.textContent = "PLAY AGAIN";
      } else if (this.screen === "gameover") {
        this.elEndBadge.textContent = this.integrity <= 0 ? "CRYSTAL MIRROR SHATTERED" : "SIGNAL WINDOW EXPIRED";
        this.elEndBadge.className = "overlay-badge danger";
        this.elEndTitle.textContent = "CALIBRATION LOST";
        this.elEndDesc.textContent = this.integrity <= 0 ? "Too many Horizontal Line Test or composition failures fractured the 45\xB0 prism mirror." : "The optical transmission window closed before the inverse signal locked in.";
        this.elEndScore.textContent = String(this.score);
        this.elEndBest.textContent = String(this.bestScore);
        this.elEndActionBtn.textContent = "RETRY LAB";
      }
    }
    resetSignalBox() {
      this.elSigIn.textContent = "x";
      this.elSigMid.textContent = "f\u207B\xB9(x)";
      this.elSigOut.textContent = "f(f\u207B\xB9(x))";
      this.elSignalBox.classList.remove("pass", "fail", "scanning");
    }
    setFeedback(msg, tone) {
      this.elFeedbackBanner.textContent = msg;
      this.elFeedbackBanner.className = `feedback-banner ${tone}`;
    }
    setExpression(expr) {
      this.expression = expr;
      if (this.elExprInput.value !== expr) {
        this.elExprInput.value = expr;
      }
      if (!expr.trim()) {
        this.candidateFn = null;
        this.parseError = null;
      } else {
        const res = parseExpression(expr);
        this.candidateFn = res.fn;
        this.parseError = res.error;
      }
      this.syncSyntaxStatus();
    }
    setDomain(mode, bound) {
      this.domain = {
        mode,
        bound: bound !== void 0 ? bound : this.domain.bound
      };
      this.syncDomainButtons();
    }
    triggerTest() {
      if (this.screen !== "playing" || this.testAnim.active) return null;
      labAudio.unlock();
      const result = verifyInverseCandidate(
        this.currentTier,
        this.expression,
        this.domain
      );
      if (result.stage === "parse") {
        labAudio.playClick(0.7);
        this.setFeedback(result.message, "error");
        this.syncSyntaxStatus();
        return result;
      }
      labAudio.playLaser();
      this.elSignalBox.classList.remove("pass", "fail");
      this.elSignalBox.classList.add("scanning");
      this.setFeedback("Running Horizontal Line Test & f(f\u207B\xB9(x)) signal pulse...", "neutral");
      this.testAnim = {
        active: true,
        phase: "hlt",
        progress: 0,
        hltY: -this.currentTier.graphRange,
        result
      };
      return result;
    }
    completeTestPhase(result) {
      if (result.ok) {
        labAudio.playChime();
        this.lockGlow = 1;
        this.streak++;
        const timeBonus = Math.round(this.timeRemaining * 4);
        const integrityBonus = Math.round(this.integrity * 2);
        const hintPenalty = this.hintUsedThisTier ? 80 : 0;
        const tierPoints = Math.max(150, 300 + timeBonus + integrityBonus + this.streak * 50 - hintPenalty);
        this.score += tierPoints;
        this.persistBest();
        if (result.sample) {
          this.elSigIn.textContent = formatNum(result.sample.inputX);
          this.elSigMid.textContent = formatNum(result.sample.midU);
          this.elSigOut.textContent = `${formatNum(result.sample.outputY)} = x`;
        }
        this.elSignalBox.classList.remove("scanning", "fail");
        this.elSignalBox.classList.add("pass");
        this.setFeedback(`${result.message} (+${tierPoints} PTS)`, "ok");
        this.testAnim.phase = "success";
        this.testAnim.progress = 0;
      } else {
        labAudio.playShatter();
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(40);
        }
        this.streak = 0;
        this.integrity = Math.max(0, this.integrity - 25);
        this.timeRemaining = Math.max(0, this.timeRemaining - 8);
        this.shakeAmount = 1;
        const origin = 0.25 + Math.random() * 0.5;
        const newCracks = this.renderer.spawnFracture(origin, 1 - origin);
        this.fractures.push(...newCracks);
        if (result.sample) {
          this.elSigIn.textContent = formatNum(result.sample.inputX);
          this.elSigMid.textContent = formatNum(result.sample.midU);
          this.elSigOut.textContent = `${formatNum(result.sample.outputY)} \u2260 x`;
        } else {
          this.elSigIn.textContent = "HLT";
          this.elSigMid.textContent = "2 HITS";
          this.elSigOut.textContent = "SHATTER";
        }
        this.elSignalBox.classList.remove("scanning", "pass");
        this.elSignalBox.classList.add("fail");
        this.setFeedback(result.message, "error");
        this.testAnim.phase = "shatter";
        this.testAnim.progress = 0;
      }
      this.syncHudNumbers();
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      this.elapsedTime += clampedDt;
      if (this.shakeAmount > 0) {
        this.shakeAmount = Math.max(0, this.shakeAmount - clampedDt * 2.8);
      }
      if (this.lockGlow > 0 && !this.testAnim.active) {
        this.lockGlow = Math.max(0, this.lockGlow - clampedDt * 1.4);
      }
      const stormIntensity = this.screen === "title" ? 0.25 : this.currentTier.stormIntensity;
      this.renderer.updateParticles(clampedDt, stormIntensity);
      if (this.screen === "playing" && !this.paused) {
        if (!this.testAnim.active || this.testAnim.phase !== "success") {
          this.timeRemaining -= clampedDt;
          if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.triggerGameOver();
          }
        }
        if (this.testAnim.active && this.testAnim.result) {
          const res = this.testAnim.result;
          if (this.testAnim.phase === "hlt") {
            this.testAnim.progress += clampedDt * 2.2;
            const r = this.currentTier.graphRange;
            this.testAnim.hltY = -r + Math.min(1, this.testAnim.progress) * (r * 2);
            if (this.testAnim.progress >= 1) {
              if (res.stage === "hlt") {
                this.completeTestPhase(res);
              } else {
                this.testAnim.phase = "signal";
                this.testAnim.progress = 0;
              }
            }
          } else if (this.testAnim.phase === "signal") {
            this.testAnim.progress += clampedDt * 2.1;
            if (this.testAnim.progress >= 1) {
              this.completeTestPhase(res);
            }
          } else if (this.testAnim.phase === "success") {
            this.testAnim.progress += clampedDt * 0.72;
            if (this.testAnim.progress >= 1) {
              this.testAnim.active = false;
              if (this.tierIndex + 1 >= TIERS.length) {
                this.triggerVictory();
              } else {
                this.integrity = Math.min(100, this.integrity + 25);
                if (this.integrity === 100) {
                  this.fractures = [];
                }
                this.loadTier(this.tierIndex + 1);
              }
            }
          } else if (this.testAnim.phase === "shatter") {
            this.testAnim.progress += clampedDt * 1.15;
            if (this.testAnim.progress >= 1) {
              this.testAnim.active = false;
              if (this.integrity <= 0) {
                this.triggerGameOver();
              }
            }
          }
        }
        this.syncHudNumbers();
      }
      this.renderer.render({
        screen: this.screen,
        tier: this.currentTier,
        domain: this.domain,
        candidateFn: this.candidateFn,
        inspection: this.inspection,
        testAnim: this.testAnim,
        fractures: this.fractures,
        shakeAmount: this.shakeAmount,
        lockGlow: this.lockGlow,
        time: this.elapsedTime,
        integrity: this.integrity
      });
    }
    triggerVictory() {
      this.screen = "victory";
      this.persistBest();
      labAudio.playVictory();
      this.syncOverlayVisibility();
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.persistBest();
      labAudio.playShatter();
      this.syncOverlayVisibility();
    }
    loop(now) {
      const dt = (now - this.lastRafTime) / 1e3;
      this.lastRafTime = now;
      this.step(dt);
      requestAnimationFrame((t) => this.loop(t));
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.ceil(this.integrity / 25),
        integrity: this.integrity,
        tierIndex: this.tierIndex,
        tierId: this.currentTier.id,
        tierName: this.currentTier.name,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        streak: this.streak,
        expression: this.expression,
        domain: { ...this.domain },
        muted: labAudio.isMuted(),
        player: {
          x: this.inspection?.x ?? 0,
          y: this.inspection?.y ?? 0,
          tier: this.currentTier.id,
          integrity: this.integrity
        }
      };
    }
    exposeWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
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
        startGame() {
          self.startGame();
        },
        setExpression(expr) {
          self.setExpression(expr);
        },
        setDomain(mode, bound) {
          self.setDomain(mode, bound);
        },
        triggerTest() {
          return self.triggerTest();
        },
        solveCurrentTier() {
          const t = self.currentTier;
          self.setDomain(t.exampleDomain.mode, t.exampleDomain.bound);
          self.setExpression(t.exampleAnswer);
          self.triggerTest();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new InverseOpticsGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9tYXRoRW5naW5lLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvTWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgYmdtVm9sdW1lOiAwLjI4LFxuICBzZnhWb2x1bWU6IDAuNjUsXG4gIG11dGVTdG9yYWdlS2V5OiAnaW52ZXJzZV9vcHRpY3NfbGFiX211dGVkJyxcbn0pO1xuXG5sZXQgYmdtVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xubGV0IGJnbVN0ZXAgPSAwO1xuXG4vLyBDYWxtIGdsYXNzLXByaXNtIGFtYmllbnQgbGFiIHByb2dyZXNzaW9uIChDIEx5ZGlhbiAvIEEgbWlub3IgOXRoIGdsYXNzeSBjaG9yZHMpXG5jb25zdCBQQURfQ0hPUkRTOiBudW1iZXJbXVtdID0gW1xuICBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA0OTMuODhdLCAvLyBDbWFqN1xuICBbMjIwLjAsIDI2MS42MywgMzI5LjYzLCAzOTIuMF0sICAvLyBBbTdcbiAgWzI5My42NiwgMzY5Ljk5LCA0NDAuMCwgNTIzLjI1XSwgLy8gRDdzdXMvOSBmZWVsXG4gIFsyNDYuOTQsIDI5My42NiwgMzkyLjAsIDQ5My44OF0sIC8vIEcvQlxuXTtcblxuY29uc3QgQVJQX05PVEVTOiBudW1iZXJbXSA9IFtcbiAgNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgOTg3Ljc3LCA3ODMuOTksIDY1OS4yNSwgNTg3LjMzLCA0OTMuODgsXG5dO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gYXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgYXVkaW9NYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gYXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoYmdtVGltZXIgIT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCB0aWNrID0gKCkgPT4ge1xuICAgICAgY29uc3QgY3R4ID0gYXVkaW9NYW5hZ2VyLmNvbnRleHQ7XG4gICAgICBjb25zdCBkZXN0ID0gYXVkaW9NYW5hZ2VyLmJnbUdhaW47XG4gICAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuXG4gICAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAgIC8vIEV2ZXJ5IDR0aCBiZWF0LCBzd2VsbCBhIHdhcm0gZ2xhc3Mgc3ludGggcGFkIGNob3JkXG4gICAgICBpZiAoYmdtU3RlcCAlIDQgPT09IDApIHtcbiAgICAgICAgY29uc3QgY2hvcmQgPSBQQURfQ0hPUkRTWyhiZ21TdGVwIC8gNCkgJSBQQURfQ0hPUkRTLmxlbmd0aF07XG4gICAgICAgIGZvciAoY29uc3QgZnJlcSBvZiBjaG9yZCkge1xuICAgICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuXG4gICAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNTUsIG5vdyArIDAuOSk7XG4gICAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBub3cgKyAzLjQpO1xuXG4gICAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgICAgIG9zYy5zdG9wKG5vdyArIDMuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGNyeXN0YWxsaW5lIGFycGVnZ2lvIHBpbmdcbiAgICAgIGNvbnN0IGFycEZyZXEgPSBBUlBfTk9URVNbYmdtU3RlcCAlIEFSUF9OT1RFUy5sZW5ndGhdO1xuICAgICAgY29uc3QgYXJwT3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGFycEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYXJwT3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgYXJwT3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShhcnBGcmVxLCBub3cpO1xuXG4gICAgICBhcnBHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgICAgYXJwR2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDI4LCBub3cgKyAwLjAzKTtcbiAgICAgIGFycEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwNSwgbm93ICsgMC43NSk7XG5cbiAgICAgIGFycE9zYy5jb25uZWN0KGFycEdhaW4pO1xuICAgICAgYXJwR2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgYXJwT3NjLnN0YXJ0KG5vdyk7XG4gICAgICBhcnBPc2Muc3RvcChub3cgKyAwLjgpO1xuXG4gICAgICBiZ21TdGVwKys7XG4gICAgfTtcblxuICAgIHRpY2soKTtcbiAgICBiZ21UaW1lciA9IHdpbmRvdy5zZXRJbnRlcnZhbCh0aWNrLCA4NTApO1xuICB9XG5cbiAgcHVibGljIHN0b3BCZ20oKTogdm9pZCB7XG4gICAgaWYgKGJnbVRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJJbnRlcnZhbChiZ21UaW1lcik7XG4gICAgICBiZ21UaW1lciA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgLyoqIFN1YnRsZSBjcmlzcCBnbGFzcyBVSSBjbGljayAqL1xuICBwdWJsaWMgcGxheUNsaWNrKHBpdGNoID0gMSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gYXVkaW9NYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IGF1ZGlvTWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDg4MCAqIHBpdGNoLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMzIwICogcGl0Y2gsIG5vdyArIDAuMDQ1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjExLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA2KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA2NSk7XG4gIH1cblxuICAvKiogU2xlZWsgb3B0aWNhbCBsYXNlciBzY2FuIGh1bSAqL1xuICBwdWJsaWMgcGxheUxhc2VyKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gYXVkaW9NYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IGF1ZGlvTWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc2MCwgbm93ICsgMC4zNSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIDAuMDYpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjQpO1xuICB9XG5cbiAgLyoqIENyaXNwIGdsYXNzIGNoaW1lIG9uIHN1Y2Nlc3NmdWwgZihmXi0xKHgpKSA9IHggbG9jay1pbiAqL1xuICBwdWJsaWMgcGxheUNoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gYXVkaW9NYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IGF1ZGlvTWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0KSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTg3LjMzLCA4ODAuMCwgMTE3NC42NiwgMTc2MC4wXTsgLy8gRDUsIEE1LCBENiwgQTYgY3J5c3RhbCBjaG9yZFxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpZHggKiAwLjA1NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYgLyAoMSArIGlkeCAqIDAuMiksIHN0YXJ0ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBzdGFydCArIDEuMTUpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDEuMik7XG4gICAgfSk7XG4gIH1cblxuICAvKiogR2xhc3Mgc3BsaW50ZXIgLyBmcmFjdHVyZSBjcmFjayBvbiBITFQgb3IgY29tcG9zaXRpb24gZmFpbHVyZSAqL1xuICBwdWJsaWMgcGxheVNoYXR0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSBhdWRpb01hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gYXVkaW9NYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIDEuIFNob3J0IGhpZ2gtcGFzc2VkIG5vaXNlIGNyYWNrXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjIyKTtcbiAgICBjb25zdCBub2lzZUJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBub2lzZUJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgY29uc3QgZW52ID0gTWF0aC5wb3coMSAtIGkgLyBidWZmZXJTaXplLCAyLjIpO1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogZW52O1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IG5vaXNlQnVmO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdoaWdocGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTAwLCBub3cpO1xuXG4gICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNiwgbm93KTtcbiAgICBuR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjIpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICBuR2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyAyLiBEaXNzb25hbnQgaGlnaCBnbGFzcyBzaGFyZCB0aW5rbGVzXG4gICAgY29uc3Qgc2hhcmRzID0gWzI0NTAsIDMxMjAsIDE4OTAsIDM3ODBdO1xuICAgIHNoYXJkcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjAyODtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSAqIDAuNzIsIHQgKyAwLjE0KTtcblxuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIHQpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE1KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xNik7XG4gICAgfSk7XG4gIH1cblxuICAvKiogVmljdG9yeSBwcmlzbWF0aWMgZmFuZmFyZSAqL1xuICBwdWJsaWMgcGxheVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSBhdWRpb01hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gYXVkaW9NYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNSwgMTU2Ny45OF07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wODtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHQgKyAxLjYpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAxLjY1KTtcbiAgICB9KTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgbGFiQXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiIsICJpbXBvcnQgdHlwZSB7IFRpZXJDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRJRVJTOiBUaWVyQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnTElORUFSIENBTElCUkFUSU9OJyxcbiAgICBzdWJ0aXRsZTogJ1N3YXAgeCBhbmQgeSwgdGhlbiBpc29sYXRlIHkgdG8gYWxpZ24gdGhlIG9wdGljYWwgcmV0dXJuIGJlYW0uJyxcbiAgICBjYXRlZ29yeTogJ2xpbmVhcicsXG4gICAgZGlzcGxheUZ4OiAnMnggKyA0JyxcbiAgICBldmFsRng6ICh4KSA9PiAyICogeCArIDQsXG4gICAgcmVxdWlyZXNEb21haW5SZXN0cmljdGlvbjogZmFsc2UsXG4gICAgc3dhcEhpbnQ6ICd4ID0gMnkgKyA0ICBcdTIxOTIgIHggLSA0ID0gMnkgIFx1MjE5MiAgeSA9ICh4IC0gNCkgLyAyJyxcbiAgICBleGFtcGxlQW5zd2VyOiAnKHggLSA0KSAvIDInLFxuICAgIGV4YW1wbGVEb21haW46IHsgbW9kZTogJ2FsbCcsIGJvdW5kOiAwIH0sXG4gICAgc3Rvcm1JbnRlbnNpdHk6IDAsXG4gICAgdGltZUxpbWl0OiA5MCxcbiAgICBncmFwaFJhbmdlOiA4LFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ0ZSQUNUSU9OQUwgT0ZGU0VUJyxcbiAgICBzdWJ0aXRsZTogJ0ludmVydCBhIHNjYWxlZCBsaW5lYXIgcHJpc20gdHJhbnNtaXNzaW9uIGFjcm9zcyB5ID0geC4nLFxuICAgIGNhdGVnb3J5OiAnbGluZWFyJyxcbiAgICBkaXNwbGF5Rng6ICcoeCAtIDMpIC8gMicsXG4gICAgZXZhbEZ4OiAoeCkgPT4gKHggLSAzKSAvIDIsXG4gICAgcmVxdWlyZXNEb21haW5SZXN0cmljdGlvbjogZmFsc2UsXG4gICAgc3dhcEhpbnQ6ICd4ID0gKHkgLSAzKSAvIDIgIFx1MjE5MiAgMnggPSB5IC0gMyAgXHUyMTkyICB5ID0gMnggKyAzJyxcbiAgICBleGFtcGxlQW5zd2VyOiAnMnggKyAzJyxcbiAgICBleGFtcGxlRG9tYWluOiB7IG1vZGU6ICdhbGwnLCBib3VuZDogMCB9LFxuICAgIHN0b3JtSW50ZW5zaXR5OiAwLFxuICAgIHRpbWVMaW1pdDogOTAsXG4gICAgZ3JhcGhSYW5nZTogOCxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdDVUJJQyBSRUZSQUNUSU9OJyxcbiAgICBzdWJ0aXRsZTogJ0ludmVydCBhIG9uZS10by1vbmUgY3ViaWMgd2F2ZSB1c2luZyBhIGN1YmUgcm9vdCBwcmlzbS4nLFxuICAgIGNhdGVnb3J5OiAnY3ViaWMnLFxuICAgIGRpc3BsYXlGeDogJ3hcdTAwQjMgLSAxJyxcbiAgICBldmFsRng6ICh4KSA9PiB4ICogeCAqIHggLSAxLFxuICAgIHJlcXVpcmVzRG9tYWluUmVzdHJpY3Rpb246IGZhbHNlLFxuICAgIHN3YXBIaW50OiAneCA9IHlcdTAwQjMgLSAxICBcdTIxOTIgIHggKyAxID0geVx1MDBCMyAgXHUyMTkyICB5ID0gY2JydCh4ICsgMSknLFxuICAgIGV4YW1wbGVBbnN3ZXI6ICdjYnJ0KHggKyAxKScsXG4gICAgZXhhbXBsZURvbWFpbjogeyBtb2RlOiAnYWxsJywgYm91bmQ6IDAgfSxcbiAgICBzdG9ybUludGVuc2l0eTogMC4yLFxuICAgIHRpbWVMaW1pdDogMTAwLFxuICAgIGdyYXBoUmFuZ2U6IDcsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnUkFESUNBTCBCRUFNJyxcbiAgICBzdWJ0aXRsZTogJ1JlZmxlY3QgYSBoYWxmLXBhcmFib2xhIHJhZGljYWwgc2lnbmFsIChuYXR1cmFsIGRvbWFpbiB4IFx1MjI2NSAtMikuJyxcbiAgICBjYXRlZ29yeTogJ3JhZGljYWwnLFxuICAgIGRpc3BsYXlGeDogJ1x1MjIxQSh4ICsgMiknLFxuICAgIG5hdHVyYWxEb21haW5NaW46IC0yLFxuICAgIGV2YWxGeDogKHgpID0+ICh4ID49IC0yIC0gMWUtOSA/IE1hdGguc3FydChNYXRoLm1heCgwLCB4ICsgMikpIDogTmFOKSxcbiAgICByZXF1aXJlc0RvbWFpblJlc3RyaWN0aW9uOiBmYWxzZSxcbiAgICBzd2FwSGludDogJ3ggPSBcdTIyMUEoeSArIDIpICBcdTIxOTIgIHhcdTAwQjIgPSB5ICsgMiAgXHUyMTkyICB5ID0geFx1MDBCMiAtIDIgIChmb3IgeCBcdTIyNjUgMCknLFxuICAgIGV4YW1wbGVBbnN3ZXI6ICd4XjIgLSAyJyxcbiAgICBleGFtcGxlRG9tYWluOiB7IG1vZGU6ICdhbGwnLCBib3VuZDogMCB9LFxuICAgIHN0b3JtSW50ZW5zaXR5OiAwLjM1LFxuICAgIHRpbWVMaW1pdDogMTA1LFxuICAgIGdyYXBoUmFuZ2U6IDcsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnUEFSQUJPTElDIE1JUlJPUicsXG4gICAgc3VidGl0bGU6ICdSZXN0cmljdCB0aGUgZG9tYWluIGF0IHRoZSB2ZXJ0ZXggc28gZih4KSBwYXNzZXMgdGhlIEhvcml6b250YWwgTGluZSBUZXN0LicsXG4gICAgY2F0ZWdvcnk6ICdxdWFkcmF0aWMnLFxuICAgIGRpc3BsYXlGeDogJ3hcdTAwQjIgLSA0JyxcbiAgICBldmFsRng6ICh4KSA9PiB4ICogeCAtIDQsXG4gICAgcmVxdWlyZXNEb21haW5SZXN0cmljdGlvbjogdHJ1ZSxcbiAgICB2ZXJ0ZXhYOiAwLFxuICAgIHN3YXBIaW50OiAnUmVzdHJpY3QgZih4KSB0byB4IFx1MjI2NSAwIChvciB4IFx1MjI2NCAwKSwgdGhlbiBzb2x2ZSB4ID0geVx1MDBCMiAtIDQgIFx1MjE5MiAgeSA9IFx1MjIxQSh4ICsgNCknLFxuICAgIGV4YW1wbGVBbnN3ZXI6ICdzcXJ0KHggKyA0KScsXG4gICAgZXhhbXBsZURvbWFpbjogeyBtb2RlOiAnZ3RlJywgYm91bmQ6IDAgfSxcbiAgICBzdG9ybUludGVuc2l0eTogMC41LFxuICAgIHRpbWVMaW1pdDogMTIwLFxuICAgIGdyYXBoUmFuZ2U6IDgsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnU0hJRlRFRCBQQVJBQk9MQScsXG4gICAgc3VidGl0bGU6ICdTaWduYWwgc3Rvcm0gYWN0aXZlLiBSZXN0cmljdCBkb21haW4gYXQgeCA9IDIgYW5kIHJlZmxlY3QgdGhlIGJyYW5jaC4nLFxuICAgIGNhdGVnb3J5OiAncXVhZHJhdGljJyxcbiAgICBkaXNwbGF5Rng6ICcoeCAtIDIpXHUwMEIyICsgMScsXG4gICAgZXZhbEZ4OiAoeCkgPT4gKHggLSAyKSAqICh4IC0gMikgKyAxLFxuICAgIHJlcXVpcmVzRG9tYWluUmVzdHJpY3Rpb246IHRydWUsXG4gICAgdmVydGV4WDogMixcbiAgICBzd2FwSGludDogJ1Jlc3RyaWN0IHRvIHggXHUyMjY1IDIgKG9yIHggXHUyMjY0IDIpLiB4ID0gKHkgLSAyKVx1MDBCMiArIDEgIFx1MjE5MiAgeSA9IFx1MjIxQSh4IC0gMSkgKyAyJyxcbiAgICBleGFtcGxlQW5zd2VyOiAnc3FydCh4IC0gMSkgKyAyJyxcbiAgICBleGFtcGxlRG9tYWluOiB7IG1vZGU6ICdndGUnLCBib3VuZDogMiB9LFxuICAgIHN0b3JtSW50ZW5zaXR5OiAwLjY1LFxuICAgIHRpbWVMaW1pdDogMTI1LFxuICAgIGdyYXBoUmFuZ2U6IDgsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBuYW1lOiAnQU1QTElGSUVEIEZPQ1VTJyxcbiAgICBzdWJ0aXRsZTogJ0hlYXZ5IGludGVyZmVyZW5jZS4gUmVzdHJpY3QgZG9tYWluIGF0IHggPSAwIGFuZCBpbnZlcnQgdGhlIHNjYWxlZCBwYXJhYm9sYS4nLFxuICAgIGNhdGVnb3J5OiAncXVhZHJhdGljJyxcbiAgICBkaXNwbGF5Rng6ICcyeFx1MDBCMiAtIDInLFxuICAgIGV2YWxGeDogKHgpID0+IDIgKiB4ICogeCAtIDIsXG4gICAgcmVxdWlyZXNEb21haW5SZXN0cmljdGlvbjogdHJ1ZSxcbiAgICB2ZXJ0ZXhYOiAwLFxuICAgIHN3YXBIaW50OiAnUmVzdHJpY3QgdG8geCBcdTIyNjUgMC4geCA9IDJ5XHUwMEIyIC0gMiAgXHUyMTkyICAoeCArIDIpLzIgPSB5XHUwMEIyICBcdTIxOTIgIHkgPSBcdTIyMUEoKHggKyAyKSAvIDIpJyxcbiAgICBleGFtcGxlQW5zd2VyOiAnc3FydCgoeCArIDIpIC8gMiknLFxuICAgIGV4YW1wbGVEb21haW46IHsgbW9kZTogJ2d0ZScsIGJvdW5kOiAwIH0sXG4gICAgc3Rvcm1JbnRlbnNpdHk6IDAuODIsXG4gICAgdGltZUxpbWl0OiAxMzAsXG4gICAgZ3JhcGhSYW5nZTogOCxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIG5hbWU6ICdJTlZFUlRFRCBDT1JFJyxcbiAgICBzdWJ0aXRsZTogJ0ZpbmFsIGVuY3J5cHRpb24gdGllci4gUmVzdHJpY3QgdGhlIGRvd253YXJkIHBhcmFib2xhIGF0IHggPSAxLicsXG4gICAgY2F0ZWdvcnk6ICdxdWFkcmF0aWMnLFxuICAgIGRpc3BsYXlGeDogJy0oeCAtIDEpXHUwMEIyICsgNCcsXG4gICAgZXZhbEZ4OiAoeCkgPT4gLSh4IC0gMSkgKiAoeCAtIDEpICsgNCxcbiAgICByZXF1aXJlc0RvbWFpblJlc3RyaWN0aW9uOiB0cnVlLFxuICAgIHZlcnRleFg6IDEsXG4gICAgc3dhcEhpbnQ6ICdSZXN0cmljdCB0byB4IFx1MjI2NSAxLiB4ID0gLSh5IC0gMSlcdTAwQjIgKyA0ICBcdTIxOTIgIDQgLSB4ID0gKHkgLSAxKVx1MDBCMiAgXHUyMTkyICB5ID0gXHUyMjFBKDQgLSB4KSArIDEnLFxuICAgIGV4YW1wbGVBbnN3ZXI6ICdzcXJ0KDQgLSB4KSArIDEnLFxuICAgIGV4YW1wbGVEb21haW46IHsgbW9kZTogJ2d0ZScsIGJvdW5kOiAxIH0sXG4gICAgc3Rvcm1JbnRlbnNpdHk6IDEuMCxcbiAgICB0aW1lTGltaXQ6IDE0MCxcbiAgICBncmFwaFJhbmdlOiA4LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIERvbWFpblJlc3RyaWN0aW9uLFxuICBITFRSZXN1bHQsXG4gIFRpZXJDb25maWcsXG4gIFZlcmlmaWNhdGlvblJlc3VsdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbnR5cGUgVG9rZW5UeXBlID0gJ251bScgfCAndmFyJyB8ICdmdW5jJyB8ICdvcCcgfCAnbHBhcmVuJyB8ICdycGFyZW4nO1xuXG5pbnRlcmZhY2UgVG9rZW4ge1xuICB0eXBlOiBUb2tlblR5cGU7XG4gIHZhbHVlOiBzdHJpbmc7XG59XG5cbmV4cG9ydCB0eXBlIENvbXBpbGVkRXhwciA9ICh4OiBudW1iZXIpID0+IG51bWJlcjtcblxuZXhwb3J0IGludGVyZmFjZSBQYXJzZVJlc3VsdCB7XG4gIGZuOiBDb21waWxlZEV4cHIgfCBudWxsO1xuICBlcnJvcjogc3RyaW5nIHwgbnVsbDtcbn1cblxuLyoqXG4gKiBOb3JtYWxpemVzIHVzZXItZW50ZXJlZCBVbmljb2RlIG1hdGggc3ltYm9scyBpbnRvIEFTQ0lJIHRva2Vucy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG5vcm1hbGl6ZUV4cHJlc3Npb24ocmF3OiBzdHJpbmcpOiBzdHJpbmcge1xuICByZXR1cm4gcmF3XG4gICAgLnJlcGxhY2UoL1xccysvZywgJycpXG4gICAgLnJlcGxhY2UoL1x1MjIxMnxcdTIwMTN8XHUyMDE0L2csICctJylcbiAgICAucmVwbGFjZSgvXHUwMEQ3fFx1MDBCNy9nLCAnKicpXG4gICAgLnJlcGxhY2UoL1x1MDBGNy9nLCAnLycpXG4gICAgLnJlcGxhY2UoL1x1MjIxQS9nLCAnc3FydCcpXG4gICAgLnJlcGxhY2UoL1x1MjIxQi9nLCAnY2JydCcpXG4gICAgLnJlcGxhY2UoL1x1MDBCMi9nLCAnXjInKVxuICAgIC5yZXBsYWNlKC9cdTAwQjMvZywgJ14zJylcbiAgICAucmVwbGFjZSgvXFxbL2csICcoJylcbiAgICAucmVwbGFjZSgvXFxdL2csICcpJylcbiAgICAudG9Mb3dlckNhc2UoKTtcbn1cblxuZnVuY3Rpb24gdG9rZW5pemUoaW5wdXQ6IHN0cmluZyk6IFRva2VuW10gfCB7IGVycm9yOiBzdHJpbmcgfSB7XG4gIGNvbnN0IHMgPSBub3JtYWxpemVFeHByZXNzaW9uKGlucHV0KTtcbiAgaWYgKCFzKSByZXR1cm4geyBlcnJvcjogJ0VudGVyIGFuIGV4cHJlc3Npb24gZm9yIGZcdTIwN0JcdTAwQjkoeCknIH07XG5cbiAgY29uc3QgdG9rZW5zOiBUb2tlbltdID0gW107XG4gIGxldCBpID0gMDtcblxuICB3aGlsZSAoaSA8IHMubGVuZ3RoKSB7XG4gICAgY29uc3QgY2ggPSBzW2ldO1xuXG4gICAgLy8gTnVtYmVyIGxpdGVyYWxcbiAgICBpZiAoKGNoID49ICcwJyAmJiBjaCA8PSAnOScpIHx8IGNoID09PSAnLicpIHtcbiAgICAgIGxldCBudW1TdHIgPSAnJztcbiAgICAgIGxldCBkb3RDb3VudCA9IDA7XG4gICAgICB3aGlsZSAoaSA8IHMubGVuZ3RoICYmICgoc1tpXSA+PSAnMCcgJiYgc1tpXSA8PSAnOScpIHx8IHNbaV0gPT09ICcuJykpIHtcbiAgICAgICAgaWYgKHNbaV0gPT09ICcuJykgZG90Q291bnQrKztcbiAgICAgICAgaWYgKGRvdENvdW50ID4gMSkgcmV0dXJuIHsgZXJyb3I6ICdJbnZhbGlkIGRlY2ltYWwgbnVtYmVyJyB9O1xuICAgICAgICBudW1TdHIgKz0gc1tpKytdO1xuICAgICAgfVxuICAgICAgaWYgKG51bVN0ciA9PT0gJy4nKSByZXR1cm4geyBlcnJvcjogJ0ludmFsaWQgZGVjaW1hbCBwb2ludCcgfTtcbiAgICAgIHRva2Vucy5wdXNoKHsgdHlwZTogJ251bScsIHZhbHVlOiBudW1TdHIgfSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICAvLyBJZGVudGlmaWVycyAoeCwgc3FydCwgY2JydCwgYWJzKVxuICAgIGlmIChjaCA+PSAnYScgJiYgY2ggPD0gJ3onKSB7XG4gICAgICBsZXQgaWQgPSAnJztcbiAgICAgIHdoaWxlIChpIDwgcy5sZW5ndGggJiYgc1tpXSA+PSAnYScgJiYgc1tpXSA8PSAneicpIHtcbiAgICAgICAgaWQgKz0gc1tpKytdO1xuICAgICAgfVxuICAgICAgaWYgKGlkID09PSAneCcpIHtcbiAgICAgICAgdG9rZW5zLnB1c2goeyB0eXBlOiAndmFyJywgdmFsdWU6ICd4JyB9KTtcbiAgICAgIH0gZWxzZSBpZiAoaWQgPT09ICdzcXJ0JyB8fCBpZCA9PT0gJ2NicnQnIHx8IGlkID09PSAnYWJzJykge1xuICAgICAgICB0b2tlbnMucHVzaCh7IHR5cGU6ICdmdW5jJywgdmFsdWU6IGlkIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHsgZXJyb3I6IGBVbmtub3duIHN5bWJvbCBcIiR7aWR9XCJgIH07XG4gICAgICB9XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBpZiAoY2ggPT09ICcrJyB8fCBjaCA9PT0gJy0nIHx8IGNoID09PSAnKicgfHwgY2ggPT09ICcvJyB8fCBjaCA9PT0gJ14nKSB7XG4gICAgICB0b2tlbnMucHVzaCh7IHR5cGU6ICdvcCcsIHZhbHVlOiBjaCB9KTtcbiAgICAgIGkrKztcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGlmIChjaCA9PT0gJygnKSB7XG4gICAgICB0b2tlbnMucHVzaCh7IHR5cGU6ICdscGFyZW4nLCB2YWx1ZTogJygnIH0pO1xuICAgICAgaSsrO1xuICAgICAgY29udGludWU7XG4gICAgfVxuXG4gICAgaWYgKGNoID09PSAnKScpIHtcbiAgICAgIHRva2Vucy5wdXNoKHsgdHlwZTogJ3JwYXJlbicsIHZhbHVlOiAnKScgfSk7XG4gICAgICBpKys7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICByZXR1cm4geyBlcnJvcjogYFVuZXhwZWN0ZWQgY2hhcmFjdGVyIFwiJHtjaH1cImAgfTtcbiAgfVxuXG4gIC8vIEluc2VydCBpbXBsaWNpdCBtdWx0aXBsaWNhdGlvbiB3aGVyZSBhcHByb3ByaWF0ZTpcbiAgLy8gZS5nLiAyeCAtPiAyKngsIDIoeCsxKSAtPiAyKih4KzEpLCAoeCsxKSh4LTEpIC0+ICh4KzEpKih4LTEpLCB4KHgrMSkgLT4geCooeCsxKSwgMnNxcnQoeCkgLT4gMipzcXJ0KHgpXG4gIGNvbnN0IGV4cGFuZGVkOiBUb2tlbltdID0gW107XG4gIGZvciAobGV0IGsgPSAwOyBrIDwgdG9rZW5zLmxlbmd0aDsgaysrKSB7XG4gICAgY29uc3QgY3VyID0gdG9rZW5zW2tdO1xuICAgIGlmIChrID4gMCkge1xuICAgICAgY29uc3QgcHJldiA9IHRva2Vuc1trIC0gMV07XG4gICAgICBjb25zdCBwcmV2RW5kc1ZhbHVlID1cbiAgICAgICAgcHJldi50eXBlID09PSAnbnVtJyB8fCBwcmV2LnR5cGUgPT09ICd2YXInIHx8IHByZXYudHlwZSA9PT0gJ3JwYXJlbic7XG4gICAgICBjb25zdCBjdXJTdGFydHNWYWx1ZSA9XG4gICAgICAgIGN1ci50eXBlID09PSAndmFyJyB8fFxuICAgICAgICBjdXIudHlwZSA9PT0gJ2Z1bmMnIHx8XG4gICAgICAgIGN1ci50eXBlID09PSAnbHBhcmVuJyB8fFxuICAgICAgICBjdXIudHlwZSA9PT0gJ251bSc7XG4gICAgICBpZiAocHJldkVuZHNWYWx1ZSAmJiBjdXJTdGFydHNWYWx1ZSkge1xuICAgICAgICBleHBhbmRlZC5wdXNoKHsgdHlwZTogJ29wJywgdmFsdWU6ICcqJyB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgZXhwYW5kZWQucHVzaChjdXIpO1xuICB9XG5cbiAgcmV0dXJuIGV4cGFuZGVkO1xufVxuXG4vKipcbiAqIFJlY3Vyc2l2ZSBkZXNjZW50IHBhcnNlciBmb3IgYWxnZWJyYWljIGV4cHJlc3Npb25zIGluIHguXG4gKiBHcmFtbWFyOlxuICogICBleHByICAgOj0gdGVybSAoKCcrJyB8ICctJykgdGVybSkqXG4gKiAgIHRlcm0gICA6PSB1bmFyeSAoKCcqJyB8ICcvJykgdW5hcnkpKlxuICogICB1bmFyeSAgOj0gKCcrJyB8ICctJykgdW5hcnkgfCBwb3dlclxuICogICBwb3dlciAgOj0gcHJpbWFyeSAoJ14nIHVuYXJ5KT9cbiAqICAgcHJpbWFyeTo9IG51bSB8ICd4JyB8IGZ1bmMgJygnIGV4cHIgJyknIHwgJygnIGV4cHIgJyknXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUV4cHJlc3Npb24ocmF3OiBzdHJpbmcpOiBQYXJzZVJlc3VsdCB7XG4gIGNvbnN0IHRva1JlcyA9IHRva2VuaXplKHJhdyk7XG4gIGlmICghQXJyYXkuaXNBcnJheSh0b2tSZXMpKSB7XG4gICAgcmV0dXJuIHsgZm46IG51bGwsIGVycm9yOiB0b2tSZXMuZXJyb3IgfTtcbiAgfVxuICBjb25zdCB0b2tlbnMgPSB0b2tSZXM7XG4gIGxldCBwb3MgPSAwO1xuXG4gIGNvbnN0IHBlZWsgPSAoKTogVG9rZW4gfCB1bmRlZmluZWQgPT4gdG9rZW5zW3Bvc107XG4gIGNvbnN0IGNvbnN1bWUgPSAoKTogVG9rZW4gPT4gdG9rZW5zW3BvcysrXTtcblxuICBmdW5jdGlvbiBwYXJzZUV4cHIoKTogQ29tcGlsZWRFeHByIHtcbiAgICBsZXQgbGVmdCA9IHBhcnNlVGVybSgpO1xuICAgIHdoaWxlIChwZWVrKCk/LnR5cGUgPT09ICdvcCcgJiYgKHBlZWsoKSEudmFsdWUgPT09ICcrJyB8fCBwZWVrKCkhLnZhbHVlID09PSAnLScpKSB7XG4gICAgICBjb25zdCBvcCA9IGNvbnN1bWUoKS52YWx1ZTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gcGFyc2VUZXJtKCk7XG4gICAgICBjb25zdCBsID0gbGVmdDtcbiAgICAgIGNvbnN0IHIgPSByaWdodDtcbiAgICAgIGxlZnQgPSBvcCA9PT0gJysnID8gKHgpID0+IGwoeCkgKyByKHgpIDogKHgpID0+IGwoeCkgLSByKHgpO1xuICAgIH1cbiAgICByZXR1cm4gbGVmdDtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBhcnNlVGVybSgpOiBDb21waWxlZEV4cHIge1xuICAgIGxldCBsZWZ0ID0gcGFyc2VVbmFyeSgpO1xuICAgIHdoaWxlIChwZWVrKCk/LnR5cGUgPT09ICdvcCcgJiYgKHBlZWsoKSEudmFsdWUgPT09ICcqJyB8fCBwZWVrKCkhLnZhbHVlID09PSAnLycpKSB7XG4gICAgICBjb25zdCBvcCA9IGNvbnN1bWUoKS52YWx1ZTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gcGFyc2VVbmFyeSgpO1xuICAgICAgY29uc3QgbCA9IGxlZnQ7XG4gICAgICBjb25zdCByID0gcmlnaHQ7XG4gICAgICBsZWZ0ID1cbiAgICAgICAgb3AgPT09ICcqJ1xuICAgICAgICAgID8gKHgpID0+IGwoeCkgKiByKHgpXG4gICAgICAgICAgOiAoeCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBkZW5vbSA9IHIoeCk7XG4gICAgICAgICAgICAgIHJldHVybiBNYXRoLmFicyhkZW5vbSkgPCAxZS0xMiA/IE5hTiA6IGwoeCkgLyBkZW5vbTtcbiAgICAgICAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiBsZWZ0O1xuICB9XG5cbiAgZnVuY3Rpb24gcGFyc2VVbmFyeSgpOiBDb21waWxlZEV4cHIge1xuICAgIGlmIChwZWVrKCk/LnR5cGUgPT09ICdvcCcgJiYgKHBlZWsoKSEudmFsdWUgPT09ICcrJyB8fCBwZWVrKCkhLnZhbHVlID09PSAnLScpKSB7XG4gICAgICBjb25zdCBvcCA9IGNvbnN1bWUoKS52YWx1ZTtcbiAgICAgIGNvbnN0IGlubmVyID0gcGFyc2VVbmFyeSgpO1xuICAgICAgcmV0dXJuIG9wID09PSAnLScgPyAoeCkgPT4gLWlubmVyKHgpIDogaW5uZXI7XG4gICAgfVxuICAgIHJldHVybiBwYXJzZVBvd2VyKCk7XG4gIH1cblxuICBmdW5jdGlvbiBwYXJzZVBvd2VyKCk6IENvbXBpbGVkRXhwciB7XG4gICAgY29uc3QgYmFzZSA9IHBhcnNlUHJpbWFyeSgpO1xuICAgIGlmIChwZWVrKCk/LnR5cGUgPT09ICdvcCcgJiYgcGVlaygpIS52YWx1ZSA9PT0gJ14nKSB7XG4gICAgICBjb25zdW1lKCk7XG4gICAgICBjb25zdCBleHAgPSBwYXJzZVVuYXJ5KCk7XG4gICAgICByZXR1cm4gKHgpID0+IHtcbiAgICAgICAgY29uc3QgYiA9IGJhc2UoeCk7XG4gICAgICAgIGNvbnN0IGUgPSBleHAoeCk7XG4gICAgICAgIGlmICghTnVtYmVyLmlzRmluaXRlKGIpIHx8ICFOdW1iZXIuaXNGaW5pdGUoZSkpIHJldHVybiBOYU47XG4gICAgICAgIC8vIEhhbmRsZSBmcmFjdGlvbmFsIGN1YmUgcm9vdHMgbGlrZSAoeCsxKV4oMS8zKSBjbGVhbmx5IGZvciBuZWdhdGl2ZSBiYXNlc1xuICAgICAgICBpZiAoYiA8IDAgJiYgTWF0aC5hYnMoZSAtIDEgLyAzKSA8IDFlLTYpIHtcbiAgICAgICAgICByZXR1cm4gTWF0aC5jYnJ0KGIpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBNYXRoLnBvdyhiLCBlKTtcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiBiYXNlO1xuICB9XG5cbiAgZnVuY3Rpb24gcGFyc2VQcmltYXJ5KCk6IENvbXBpbGVkRXhwciB7XG4gICAgY29uc3QgdG9rID0gcGVlaygpO1xuICAgIGlmICghdG9rKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ1VuZXhwZWN0ZWQgZW5kIG9mIGV4cHJlc3Npb24nKTtcbiAgICB9XG5cbiAgICBpZiAodG9rLnR5cGUgPT09ICdudW0nKSB7XG4gICAgICBjb25zdW1lKCk7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIodG9rLnZhbHVlKTtcbiAgICAgIGlmICghTnVtYmVyLmlzRmluaXRlKHZhbCkpIHRocm93IG5ldyBFcnJvcignSW52YWxpZCBudW1iZXInKTtcbiAgICAgIHJldHVybiAoKSA9PiB2YWw7XG4gICAgfVxuXG4gICAgaWYgKHRvay50eXBlID09PSAndmFyJykge1xuICAgICAgY29uc3VtZSgpO1xuICAgICAgcmV0dXJuICh4KSA9PiB4O1xuICAgIH1cblxuICAgIGlmICh0b2sudHlwZSA9PT0gJ2Z1bmMnKSB7XG4gICAgICBjb25zdCBmbk5hbWUgPSBjb25zdW1lKCkudmFsdWU7XG4gICAgICBpZiAocGVlaygpPy50eXBlICE9PSAnbHBhcmVuJykge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoYEV4cGVjdGVkIFwiKFwiIGFmdGVyICR7Zm5OYW1lfWApO1xuICAgICAgfVxuICAgICAgY29uc3VtZSgpOyAvLyAnKCdcbiAgICAgIGNvbnN0IGFyZyA9IHBhcnNlRXhwcigpO1xuICAgICAgaWYgKHBlZWsoKT8udHlwZSAhPT0gJ3JwYXJlbicpIHtcbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIGNsb3NpbmcgXCIpXCIgZm9yICR7Zm5OYW1lfWApO1xuICAgICAgfVxuICAgICAgY29uc3VtZSgpOyAvLyAnKSdcbiAgICAgIGlmIChmbk5hbWUgPT09ICdzcXJ0Jykge1xuICAgICAgICByZXR1cm4gKHgpID0+IHtcbiAgICAgICAgICBjb25zdCB2ID0gYXJnKHgpO1xuICAgICAgICAgIHJldHVybiB2IDwgLTFlLTkgPyBOYU4gOiBNYXRoLnNxcnQoTWF0aC5tYXgoMCwgdikpO1xuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgaWYgKGZuTmFtZSA9PT0gJ2NicnQnKSB7XG4gICAgICAgIHJldHVybiAoeCkgPT4gTWF0aC5jYnJ0KGFyZyh4KSk7XG4gICAgICB9XG4gICAgICBpZiAoZm5OYW1lID09PSAnYWJzJykge1xuICAgICAgICByZXR1cm4gKHgpID0+IE1hdGguYWJzKGFyZyh4KSk7XG4gICAgICB9XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoYFVuc3VwcG9ydGVkIGZ1bmN0aW9uICR7Zm5OYW1lfWApO1xuICAgIH1cblxuICAgIGlmICh0b2sudHlwZSA9PT0gJ2xwYXJlbicpIHtcbiAgICAgIGNvbnN1bWUoKTtcbiAgICAgIGNvbnN0IGlubmVyID0gcGFyc2VFeHByKCk7XG4gICAgICBpZiAocGVlaygpPy50eXBlICE9PSAncnBhcmVuJykge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgY2xvc2luZyBcIilcIicpO1xuICAgICAgfVxuICAgICAgY29uc3VtZSgpO1xuICAgICAgcmV0dXJuIGlubmVyO1xuICAgIH1cblxuICAgIHRocm93IG5ldyBFcnJvcihgVW5leHBlY3RlZCB0b2tlbiBcIiR7dG9rLnZhbHVlfVwiYCk7XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IGNvbXBpbGVkID0gcGFyc2VFeHByKCk7XG4gICAgaWYgKHBvcyA8IHRva2Vucy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiB7IGZuOiBudWxsLCBlcnJvcjogYFVuZXhwZWN0ZWQgXCIke3Rva2Vuc1twb3NdLnZhbHVlfVwiYCB9O1xuICAgIH1cbiAgICByZXR1cm4geyBmbjogY29tcGlsZWQsIGVycm9yOiBudWxsIH07XG4gIH0gY2F0Y2ggKGVycikge1xuICAgIHJldHVybiB7XG4gICAgICBmbjogbnVsbCxcbiAgICAgIGVycm9yOiBlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogJ1N5bnRheCBlcnJvcicsXG4gICAgfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNJbkRvbWFpbih4OiBudW1iZXIsIGRvbWFpbjogRG9tYWluUmVzdHJpY3Rpb24sIHRpZXI6IFRpZXJDb25maWcpOiBib29sZWFuIHtcbiAgaWYgKHRpZXIubmF0dXJhbERvbWFpbk1pbiAhPT0gdW5kZWZpbmVkICYmIHggPCB0aWVyLm5hdHVyYWxEb21haW5NaW4gLSAxZS05KSB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGlmIChkb21haW4ubW9kZSA9PT0gJ2d0ZScpIHtcbiAgICByZXR1cm4geCA+PSBkb21haW4uYm91bmQgLSAxZS05O1xuICB9XG4gIGlmIChkb21haW4ubW9kZSA9PT0gJ2x0ZScpIHtcbiAgICByZXR1cm4geCA8PSBkb21haW4uYm91bmQgKyAxZS05O1xuICB9XG4gIHJldHVybiB0cnVlO1xufVxuXG4vKipcbiAqIFBlcmZvcm1zIHRoZSBIb3Jpem9udGFsIExpbmUgVGVzdCBvbiBmKHgpIG92ZXIgdGhlIHBsYXllcidzIGNob3NlbiBkb21haW4uXG4gKiBEZXRlY3RzIGlmIGFueSBob3Jpem9udGFsIGxpbmUgeSA9IGMgaW50ZXJzZWN0cyBmKHgpIGF0IHR3byBkaXN0aW5jdCB4IHZhbHVlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJ1bkhvcml6b250YWxMaW5lVGVzdChcbiAgdGllcjogVGllckNvbmZpZyxcbiAgZG9tYWluOiBEb21haW5SZXN0cmljdGlvblxuKTogSExUUmVzdWx0IHtcbiAgY29uc3QgcmFuZ2UgPSB0aWVyLmdyYXBoUmFuZ2U7XG4gIGNvbnN0IG1pblggPVxuICAgIGRvbWFpbi5tb2RlID09PSAnZ3RlJ1xuICAgICAgPyBNYXRoLm1heCgtcmFuZ2UsIGRvbWFpbi5ib3VuZClcbiAgICAgIDogdGllci5uYXR1cmFsRG9tYWluTWluICE9PSB1bmRlZmluZWRcbiAgICAgICAgPyBNYXRoLm1heCgtcmFuZ2UsIHRpZXIubmF0dXJhbERvbWFpbk1pbilcbiAgICAgICAgOiAtcmFuZ2U7XG4gIGNvbnN0IG1heFggPSBkb21haW4ubW9kZSA9PT0gJ2x0ZScgPyBNYXRoLm1pbihyYW5nZSwgZG9tYWluLmJvdW5kKSA6IHJhbmdlO1xuXG4gIGlmIChtYXhYIC0gbWluWCA8IDAuMjUpIHtcbiAgICByZXR1cm4geyBwYXNzZWQ6IHRydWUgfTtcbiAgfVxuXG4gIC8vIEZvciBxdWFkcmF0aWNzLCBjaGVjayBkaXJlY3RseSBpZiB0aGUgdmVydGV4IGxpZXMgc3RyaWN0bHkgaW5zaWRlIHRoZSBhY3RpdmUgZG9tYWluXG4gIGlmICh0aWVyLnJlcXVpcmVzRG9tYWluUmVzdHJpY3Rpb24gJiYgdGllci52ZXJ0ZXhYICE9PSB1bmRlZmluZWQpIHtcbiAgICBjb25zdCB2eCA9IHRpZXIudmVydGV4WDtcbiAgICBjb25zdCBzdHJpY3RseUNvbnRhaW5zVmVydGV4ID0gbWluWCA8IHZ4IC0gMC4wNSAmJiBtYXhYID4gdnggKyAwLjA1O1xuICAgIGlmIChzdHJpY3RseUNvbnRhaW5zVmVydGV4KSB7XG4gICAgICBjb25zdCBkZWx0YSA9IE1hdGgubWluKDEuNSwgdnggLSBtaW5YLCBtYXhYIC0gdngpO1xuICAgICAgY29uc3QgaGl0WDEgPSB2eCAtIGRlbHRhO1xuICAgICAgY29uc3QgaGl0WDIgPSB2eCArIGRlbHRhO1xuICAgICAgY29uc3QgZmFpbFkgPSB0aWVyLmV2YWxGeChoaXRYMSk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBwYXNzZWQ6IGZhbHNlLFxuICAgICAgICBmYWlsWSxcbiAgICAgICAgaGl0WDEsXG4gICAgICAgIGhpdFgyLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvLyBHZW5lcmFsIG51bWVyaWNhbCBtb25vdG9uaWNpdHkgY2hlY2sgYWNyb3NzIDMwMCBzYW1wbGVzXG4gIGNvbnN0IHN0ZXBzID0gMzAwO1xuICBsZXQgbGFzdERpciA9IDA7XG4gIGxldCBwcmV2WCA9IG1pblg7XG4gIGxldCBwcmV2WSA9IHRpZXIuZXZhbEZ4KG1pblgpO1xuXG4gIGZvciAobGV0IGkgPSAxOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCB4ID0gbWluWCArICgobWF4WCAtIG1pblgpICogaSkgLyBzdGVwcztcbiAgICBjb25zdCB5ID0gdGllci5ldmFsRngoeCk7XG4gICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUoeSkgfHwgIU51bWJlci5pc0Zpbml0ZShwcmV2WSkpIHtcbiAgICAgIHByZXZYID0geDtcbiAgICAgIHByZXZZID0geTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICBjb25zdCBkeSA9IHkgLSBwcmV2WTtcbiAgICBpZiAoTWF0aC5hYnMoZHkpID4gMWUtNSkge1xuICAgICAgY29uc3QgZGlyID0gZHkgPiAwID8gMSA6IC0xO1xuICAgICAgaWYgKGxhc3REaXIgIT09IDAgJiYgZGlyICE9PSBsYXN0RGlyKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgcGFzc2VkOiBmYWxzZSxcbiAgICAgICAgICBmYWlsWTogcHJldlksXG4gICAgICAgICAgaGl0WDE6IE1hdGgubWF4KG1pblgsIHByZXZYIC0gMSksXG4gICAgICAgICAgaGl0WDI6IE1hdGgubWluKG1heFgsIHggKyAxKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGxhc3REaXIgPSBkaXI7XG4gICAgfVxuICAgIHByZXZYID0geDtcbiAgICBwcmV2WSA9IHk7XG4gIH1cblxuICByZXR1cm4geyBwYXNzZWQ6IHRydWUgfTtcbn1cblxuLyoqXG4gKiBGdWxsIHZlcmlmaWNhdGlvbiBwaXBlbGluZTpcbiAqIDEuIFBhcnNlIGNhbmRpZGF0ZSBmXi0xKHgpXG4gKiAyLiBIb3Jpem9udGFsIExpbmUgVGVzdCBvbiByZXN0cmljdGVkIGYoeClcbiAqIDMuIER1YWwtc3RhZ2UgY29tcG9zaXRpb24gdGVzdDogZihmXi0xKHgpKSA9IHggQU5EIGZeLTEoZih0KSkgPSB0IG92ZXIgYWN0aXZlIGRvbWFpblxuICovXG5leHBvcnQgZnVuY3Rpb24gdmVyaWZ5SW52ZXJzZUNhbmRpZGF0ZShcbiAgdGllcjogVGllckNvbmZpZyxcbiAgZXhwcmVzc2lvbjogc3RyaW5nLFxuICBkb21haW46IERvbWFpblJlc3RyaWN0aW9uXG4pOiBWZXJpZmljYXRpb25SZXN1bHQge1xuICBjb25zdCBwYXJzZWQgPSBwYXJzZUV4cHJlc3Npb24oZXhwcmVzc2lvbik7XG4gIGlmICghcGFyc2VkLmZuIHx8IHBhcnNlZC5lcnJvcikge1xuICAgIHJldHVybiB7XG4gICAgICBvazogZmFsc2UsXG4gICAgICBzdGFnZTogJ3BhcnNlJyxcbiAgICAgIG1lc3NhZ2U6IHBhcnNlZC5lcnJvciB8fCAnSW52YWxpZCBleHByZXNzaW9uJyxcbiAgICAgIGhsdDogeyBwYXNzZWQ6IHRydWUgfSxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgaGx0ID0gcnVuSG9yaXpvbnRhbExpbmVUZXN0KHRpZXIsIGRvbWFpbik7XG4gIGlmICghaGx0LnBhc3NlZCkge1xuICAgIGNvbnN0IHZ4ID0gdGllci52ZXJ0ZXhYID8/IDA7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIHN0YWdlOiAnaGx0JyxcbiAgICAgIG1lc3NhZ2U6IGBIT1JJWk9OVEFMIExJTkUgVEVTVCBGQUlMRUQgXHUyMDE0IFJlc3RyaWN0IGRvbWFpbiBhdCB2ZXJ0ZXggeCA9ICR7dnh9YCxcbiAgICAgIGhsdCxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgZyA9IHBhcnNlZC5mbjtcbiAgY29uc3QgcmFuZ2UgPSB0aWVyLmdyYXBoUmFuZ2U7XG4gIGNvbnN0IG1pblQgPVxuICAgIGRvbWFpbi5tb2RlID09PSAnZ3RlJ1xuICAgICAgPyBNYXRoLm1heCgtcmFuZ2UgKyAwLjUsIGRvbWFpbi5ib3VuZCArIDAuMDUpXG4gICAgICA6IHRpZXIubmF0dXJhbERvbWFpbk1pbiAhPT0gdW5kZWZpbmVkXG4gICAgICAgID8gTWF0aC5tYXgoLXJhbmdlICsgMC41LCB0aWVyLm5hdHVyYWxEb21haW5NaW4gKyAwLjA1KVxuICAgICAgICA6IC1yYW5nZSArIDAuNTtcbiAgY29uc3QgbWF4VCA9XG4gICAgZG9tYWluLm1vZGUgPT09ICdsdGUnID8gTWF0aC5taW4ocmFuZ2UgLSAwLjUsIGRvbWFpbi5ib3VuZCAtIDAuMDUpIDogcmFuZ2UgLSAwLjU7XG5cbiAgaWYgKG1heFQgPD0gbWluVCArIDAuMikge1xuICAgIHJldHVybiB7XG4gICAgICBvazogZmFsc2UsXG4gICAgICBzdGFnZTogJ2NvbXBvc2l0aW9uJyxcbiAgICAgIG1lc3NhZ2U6ICdBY3RpdmUgZG9tYWluIGlzIHRvbyBuYXJyb3cgdG8gdmVyaWZ5IHNpZ25hbC4nLFxuICAgICAgaGx0LFxuICAgIH07XG4gIH1cblxuICAvLyBHZW5lcmF0ZSB0ZXN0IHBvaW50cyB0IGluIHRoZSBhY3RpdmUgZG9tYWluIG9mIGYsIGNvbXB1dGUgeCA9IGYodCksXG4gIC8vIHRoZW4gdGVzdCB0aGUgRHVhbC1TdGFnZSBTaWduYWwgQm94OiB4IC0+IGcoeCkgPSB1IC0+IGYodSkgPSB5IChtdXN0IGVxdWFsIHgpIEFORCB1IG11c3QgZXF1YWwgdCFcbiAgY29uc3Qgc2FtcGxlQ291bnQgPSAxMjtcbiAgbGV0IHZhbGlkVGVzdHMgPSAwO1xuICBsZXQgcmVwcmVzZW50YXRpdmVTYW1wbGU6IHsgaW5wdXRYOiBudW1iZXI7IG1pZFU6IG51bWJlcjsgb3V0cHV0WTogbnVtYmVyOyBwYXNzZWQ6IGJvb2xlYW4gfSB8IHVuZGVmaW5lZDtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZUNvdW50OyBpKyspIHtcbiAgICBjb25zdCB0ID0gbWluVCArICgobWF4VCAtIG1pblQpICogKGkgKyAwLjUpKSAvIHNhbXBsZUNvdW50O1xuICAgIGNvbnN0IHhWYWwgPSB0aWVyLmV2YWxGeCh0KTtcbiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZSh4VmFsKSkgY29udGludWU7XG5cbiAgICBjb25zdCB1VmFsID0gZyh4VmFsKTtcbiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZSh1VmFsKSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICBzdGFnZTogJ2NvbXBvc2l0aW9uJyxcbiAgICAgICAgbWVzc2FnZTogYGZcdTIwN0JcdTAwQjkoJHtmb3JtYXROdW0oeFZhbCl9KSBpcyB1bmRlZmluZWQgXHUyMDE0IGNoZWNrIHlvdXIgZXhwcmVzc2lvbiBvciBzaWduLmAsXG4gICAgICAgIGhsdCxcbiAgICAgICAgc2FtcGxlOiB7XG4gICAgICAgICAgaW5wdXRYOiB4VmFsLFxuICAgICAgICAgIG1pZFU6IE5hTixcbiAgICAgICAgICBvdXRwdXRZOiBOYU4sXG4gICAgICAgICAgcGFzc2VkOiBmYWxzZSxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3Qgb3V0WSA9IHRpZXIuZXZhbEZ4KHVWYWwpO1xuICAgIGNvbnN0IGluUmVzdHJpY3RlZERvbWFpbiA9IGlzSW5Eb21haW4odVZhbCwgZG9tYWluLCB0aWVyKTtcbiAgICBjb25zdCBtYXRjaGVzSWRlbnRpdHkgPVxuICAgICAgTnVtYmVyLmlzRmluaXRlKG91dFkpICYmIE1hdGguYWJzKG91dFkgLSB4VmFsKSA8IDFlLTIgJiYgTWF0aC5hYnModVZhbCAtIHQpIDwgMWUtMjtcblxuICAgIGlmICghbWF0Y2hlc0lkZW50aXR5IHx8ICFpblJlc3RyaWN0ZWREb21haW4pIHtcbiAgICAgIGNvbnN0IGhpbnRCcmFuY2ggPVxuICAgICAgICBOdW1iZXIuaXNGaW5pdGUob3V0WSkgJiYgTWF0aC5hYnMob3V0WSAtIHhWYWwpIDwgMWUtMiAmJiAhaW5SZXN0cmljdGVkRG9tYWluXG4gICAgICAgICAgPyAnU2lnbiBtaXNtYXRjaCEgTWF0Y2ggXHUwMEIxXHUyMjFBIHRvIHlvdXIgY2hvc2VuIGRvbWFpbiBicmFuY2guJ1xuICAgICAgICAgIDogYGYoZlx1MjA3Qlx1MDBCOSgke2Zvcm1hdE51bSh4VmFsKX0pKSA9ICR7Zm9ybWF0TnVtKG91dFkpfSBcdTIyNjAgJHtmb3JtYXROdW0oeFZhbCl9YDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgc3RhZ2U6ICdjb21wb3NpdGlvbicsXG4gICAgICAgIG1lc3NhZ2U6IGhpbnRCcmFuY2gsXG4gICAgICAgIGhsdCxcbiAgICAgICAgc2FtcGxlOiB7XG4gICAgICAgICAgaW5wdXRYOiB4VmFsLFxuICAgICAgICAgIG1pZFU6IHVWYWwsXG4gICAgICAgICAgb3V0cHV0WTogb3V0WSxcbiAgICAgICAgICBwYXNzZWQ6IGZhbHNlLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9XG5cbiAgICB2YWxpZFRlc3RzKys7XG4gICAgaWYgKGkgPT09IE1hdGguZmxvb3Ioc2FtcGxlQ291bnQgLyAyKSkge1xuICAgICAgcmVwcmVzZW50YXRpdmVTYW1wbGUgPSB7XG4gICAgICAgIGlucHV0WDogeFZhbCxcbiAgICAgICAgbWlkVTogdVZhbCxcbiAgICAgICAgb3V0cHV0WTogb3V0WSxcbiAgICAgICAgcGFzc2VkOiB0cnVlLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBpZiAodmFsaWRUZXN0cyA8IDQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgb2s6IGZhbHNlLFxuICAgICAgc3RhZ2U6ICdjb21wb3NpdGlvbicsXG4gICAgICBtZXNzYWdlOiAnSW5zdWZmaWNpZW50IHZhbGlkIHNpZ25hbCBwb2ludHMgYWNyb3NzIGRvbWFpbi4nLFxuICAgICAgaGx0LFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG9rOiB0cnVlLFxuICAgIHN0YWdlOiAncGFzcycsXG4gICAgbWVzc2FnZTogJ1NJR05BTCBMT0NLRUQgXHUyMDE0IGYoZlx1MjA3Qlx1MDBCOSh4KSkgPSB4IFZFUklGSUVEJyxcbiAgICBobHQsXG4gICAgc2FtcGxlOiByZXByZXNlbnRhdGl2ZVNhbXBsZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE51bShuOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoIU51bWJlci5pc0Zpbml0ZShuKSkgcmV0dXJuICdFUlInO1xuICBjb25zdCByb3VuZGVkID0gTWF0aC5yb3VuZChuICogMTAwKSAvIDEwMDtcbiAgcmV0dXJuIE9iamVjdC5pcyhyb3VuZGVkLCAtMCkgPyAnMCcgOiBTdHJpbmcocm91bmRlZCk7XG59XG4iLCAiaW1wb3J0IHsgZm9ybWF0TnVtLCBpc0luRG9tYWluLCB0eXBlIENvbXBpbGVkRXhwciB9IGZyb20gJy4vbWF0aEVuZ2luZSc7XG5pbXBvcnQgdHlwZSB7XG4gIERvbWFpblJlc3RyaWN0aW9uLFxuICBGcmFjdHVyZUJyYW5jaCxcbiAgSW5zcGVjdGlvblBvaW50LFxuICBTY3JlZW5TdGF0ZSxcbiAgU3Rvcm1QYXJ0aWNsZSxcbiAgVGVzdEFuaW1hdGlvblN0YXRlLFxuICBUaWVyQ29uZmlnLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0RGF0YSB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gIHRpZXI6IFRpZXJDb25maWc7XG4gIGRvbWFpbjogRG9tYWluUmVzdHJpY3Rpb247XG4gIGNhbmRpZGF0ZUZuOiBDb21waWxlZEV4cHIgfCBudWxsO1xuICBpbnNwZWN0aW9uOiBJbnNwZWN0aW9uUG9pbnQgfCBudWxsO1xuICB0ZXN0QW5pbTogVGVzdEFuaW1hdGlvblN0YXRlO1xuICBmcmFjdHVyZXM6IEZyYWN0dXJlQnJhbmNoW107XG4gIHNoYWtlQW1vdW50OiBudW1iZXI7XG4gIGxvY2tHbG93OiBudW1iZXI7XG4gIHRpbWU6IG51bWJlcjtcbiAgaW50ZWdyaXR5OiBudW1iZXI7XG59XG5cbmNvbnN0IFNUT1JNX0dMWVBIUyA9IFsnMHgnLCAnXHUwMzk0JywgJ1x1MDNCQicsICdcdTIyMTEnLCAnZlx1MjA3Qlx1MDBCOScsICdcdTIyQTUnLCAnMTAnLCAnMDEnLCAnXHUyNUM4JywgJ1x1MjI2MSddO1xuXG5leHBvcnQgY2xhc3MgRHJhZnRpbmdSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDE7XG4gIHByaXZhdGUgaGVpZ2h0ID0gMTtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHBhcnRpY2xlczogU3Rvcm1QYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gR3JhcGggdHJhbnNmb3JtIGNhY2hlICh1cGRhdGVkIG9uIHJlbmRlcilcbiAgcHJpdmF0ZSBvcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSBvcmlnaW5ZID0gMDtcbiAgcHJpdmF0ZSBzY2FsZSA9IDQwO1xuICBwcml2YXRlIHJhbmdlID0gODtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG4gICAgdGhpcy5pbml0U3Rvcm1QYXJ0aWNsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0b3JtUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpICogMC4wNCArIDAuMDE1KSAqIChNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xKSxcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDIsXG4gICAgICAgIHNpemU6IDEwICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBnbHlwaDogU1RPUk1fR0xZUEhTW2kgJSBTVE9STV9HTFlQSFMubGVuZ3RoXSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoY3NzV2lkdGg6IG51bWJlciwgY3NzSGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGNzc1dpZHRoKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGNzc0hlaWdodCkpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIsIGludGVuc2l0eTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gMC42ICsgaW50ZW5zaXR5ICogMS40O1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgcC54ICs9IHAudnggKiBkdCAqIHNwZWVkTXVsdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQgKiBzcGVlZE11bHQ7XG4gICAgICBwLnBoYXNlICs9IGR0ICogMi4yO1xuICAgICAgaWYgKHAueCA+IDEuMDgpIHAueCA9IC0wLjA4O1xuICAgICAgaWYgKHAueCA8IC0wLjA4KSBwLnggPSAxLjA4O1xuICAgICAgaWYgKHAueSA+IDEuMDgpIHAueSA9IC0wLjA4O1xuICAgICAgaWYgKHAueSA8IC0wLjA4KSBwLnkgPSAxLjA4O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB3b3JsZFRvU2NyZWVuKHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLm9yaWdpblggKyB3eCAqIHRoaXMuc2NhbGUsXG4gICAgICB5OiB0aGlzLm9yaWdpblkgLSB3eSAqIHRoaXMuc2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzY3JlZW5Ub1dvcmxkKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSB0aGlzLm9yaWdpblgpIC8gdGhpcy5zY2FsZSxcbiAgICAgIHk6ICh0aGlzLm9yaWdpblkgLSBzeSkgLyB0aGlzLnNjYWxlLFxuICAgIH07XG4gIH1cblxuICAvKipcbiAgICogU25hcHMgYSBjYW52YXMgcG9pbnRlciBwb3NpdGlvbiB0byB0aGUgY2xvc2VzdCBwb2ludCBvbiB0aGUgYWN0aXZlIGYoeCkgY3VydmUuXG4gICAqL1xuICBwdWJsaWMgcGlja1BvaW50T25GeChcbiAgICBzeDogbnVtYmVyLFxuICAgIHN5OiBudW1iZXIsXG4gICAgdGllcjogVGllckNvbmZpZyxcbiAgICBkb21haW46IERvbWFpblJlc3RyaWN0aW9uXG4gICk6IEluc3BlY3Rpb25Qb2ludCB8IG51bGwge1xuICAgIGNvbnN0IHdvcmxkID0gdGhpcy5zY3JlZW5Ub1dvcmxkKHN4LCBzeSk7XG4gICAgaWYgKE1hdGguYWJzKHdvcmxkLngpID4gdGhpcy5yYW5nZSB8fCBNYXRoLmFicyh3b3JsZC55KSA+IHRoaXMucmFuZ2UpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIC8vIFNlYXJjaCBuZWFyYnkgeCB2YWx1ZXMgaW4gWy1yYW5nZSwgcmFuZ2VdIGZvciBjbG9zZXN0IGN1cnZlIHBvaW50IGluIHNjcmVlbiBzcGFjZVxuICAgIGxldCBiZXN0RGlzdFNxID0gSW5maW5pdHk7XG4gICAgbGV0IGJlc3RQdDogSW5zcGVjdGlvblBvaW50IHwgbnVsbCA9IG51bGw7XG4gICAgY29uc3QgbWluU2VhcmNoID0gTWF0aC5tYXgoLXRoaXMucmFuZ2UsIHdvcmxkLnggLSAyLjApO1xuICAgIGNvbnN0IG1heFNlYXJjaCA9IE1hdGgubWluKHRoaXMucmFuZ2UsIHdvcmxkLnggKyAyLjApO1xuICAgIGNvbnN0IHNhbXBsZXMgPSA4MDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgICAgY29uc3QgdHggPSBtaW5TZWFyY2ggKyAoKG1heFNlYXJjaCAtIG1pblNlYXJjaCkgKiBpKSAvIHNhbXBsZXM7XG4gICAgICBpZiAoIWlzSW5Eb21haW4odHgsIGRvbWFpbiwgdGllcikpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdHkgPSB0aWVyLmV2YWxGeCh0eCk7XG4gICAgICBpZiAoIU51bWJlci5pc0Zpbml0ZSh0eSkgfHwgTWF0aC5hYnModHkpID4gdGhpcy5yYW5nZSkgY29udGludWU7XG4gICAgICBjb25zdCBwdCA9IHRoaXMud29ybGRUb1NjcmVlbih0eCwgdHkpO1xuICAgICAgY29uc3QgZHggPSBwdC54IC0gc3g7XG4gICAgICBjb25zdCBkeSA9IHB0LnkgLSBzeTtcbiAgICAgIGNvbnN0IGRTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgaWYgKGRTcSA8IGJlc3REaXN0U3EpIHtcbiAgICAgICAgYmVzdERpc3RTcSA9IGRTcTtcbiAgICAgICAgYmVzdFB0ID0geyB4OiBNYXRoLnJvdW5kKHR4ICogNCkgLyA0LCB5OiB0aWVyLmV2YWxGeChNYXRoLnJvdW5kKHR4ICogNCkgLyA0KSB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFsc28gYWxsb3cgc25hcHBpbmcgdG8gY2xlYW4gMC41IGluY3JlbWVudHMgaWYgY2xvc2VcbiAgICBpZiAoYmVzdFB0ICYmIGJlc3REaXN0U3EgPCA2NCAqIDY0ICYmIE51bWJlci5pc0Zpbml0ZShiZXN0UHQueSkgJiYgaXNJbkRvbWFpbihiZXN0UHQueCwgZG9tYWluLCB0aWVyKSkge1xuICAgICAgcmV0dXJuIGJlc3RQdDtcbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25GcmFjdHVyZShvcmlnaW5Ob3JtWCA9IDAuNSwgb3JpZ2luTm9ybVkgPSAwLjUpOiBGcmFjdHVyZUJyYW5jaFtdIHtcbiAgICBjb25zdCBicmFuY2hlczogRnJhY3R1cmVCcmFuY2hbXSA9IFtdO1xuICAgIGNvbnN0IGNvdW50ID0gNiArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYmFzZUFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDU7XG4gICAgICBjb25zdCBzZWdzID0gNCArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDQpO1xuICAgICAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW3sgeDogb3JpZ2luTm9ybVgsIHk6IG9yaWdpbk5vcm1ZIH1dO1xuICAgICAgbGV0IGN4ID0gb3JpZ2luTm9ybVg7XG4gICAgICBsZXQgY3kgPSBvcmlnaW5Ob3JtWTtcbiAgICAgIGxldCBhbmdsZSA9IGJhc2VBbmdsZTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc2VnczsgcysrKSB7XG4gICAgICAgIGNvbnN0IGxlbiA9IDAuMDQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMDg1O1xuICAgICAgICBhbmdsZSArPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjU1O1xuICAgICAgICBjeCArPSBNYXRoLmNvcyhhbmdsZSkgKiBsZW47XG4gICAgICAgIGN5ICs9IE1hdGguc2luKGFuZ2xlKSAqIGxlbjtcbiAgICAgICAgcHRzLnB1c2goeyB4OiBjeCwgeTogY3kgfSk7XG4gICAgICB9XG4gICAgICBicmFuY2hlcy5wdXNoKHtcbiAgICAgICAgcG9pbnRzOiBwdHMsXG4gICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICB3aWR0aDogMS4yICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gYnJhbmNoZXM7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKGRhdGE6IFJlbmRlckNvbnRleHREYXRhKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIEFwcGx5IG1pY3JvIHNjcmVlbiBzaGFrZSBvbiBtaXJyb3Igc2hhdHRlclxuICAgIGlmIChkYXRhLnNoYWtlQW1vdW50ID4gMC4wMSkge1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCAqIGRhdGEuc2hha2VBbW91bnQ7XG4gICAgICBjb25zdCBzeSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0ICogZGF0YS5zaGFrZUFtb3VudDtcbiAgICAgIGN0eC50cmFuc2xhdGUoc3gsIHN5KTtcbiAgICB9XG5cbiAgICAvLyAxLiBEZWVwIHNsYXRlLW5hdnkgZHJhZnRpbmcgdGFibGUgYmFja2Ryb3BcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB3ICogMC41LFxuICAgICAgaCAqIDAuNSxcbiAgICAgIE1hdGgubWluKHcsIGgpICogMC4wOCxcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC41LFxuICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjc4XG4gICAgKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMGYxZDMzJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLjY1LCAnIzA5MTMyMicpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNTBhMTQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIENvbXB1dGUgc3F1YXJlIGNvb3JkaW5hdGUgc2NhbGUgZml0dGluZyBuaWNlbHkgaW5zaWRlIGNhbnZhcyB3aXRoIHNhZmUgcGFkZGluZ1xuICAgIHRoaXMucmFuZ2UgPSBkYXRhLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDcgOiBkYXRhLnRpZXIuZ3JhcGhSYW5nZTtcbiAgICBjb25zdCBwYWQgPSBNYXRoLm1pbih3LCBoKSA8IDQyMCA/IDIyIDogMzY7XG4gICAgY29uc3QgdXNhYmxlID0gTWF0aC5tYXgoMTIwLCBNYXRoLm1pbih3IC0gcGFkICogMiwgaCAtIHBhZCAqIDIpKTtcbiAgICB0aGlzLnNjYWxlID0gdXNhYmxlIC8gKHRoaXMucmFuZ2UgKiAyKTtcbiAgICB0aGlzLm9yaWdpblggPSB3ICogMC41O1xuICAgIHRoaXMub3JpZ2luWSA9IGggKiAwLjU7XG5cbiAgICAvLyAyLiBDb29yZGluYXRlIGRyYWZ0aW5nIGdyaWQgJiBheGVzXG4gICAgdGhpcy5kcmF3R3JpZChjdHgsIHcsIGgsIGRhdGEudGltZSk7XG5cbiAgICAvLyAzLiBEb21haW4gcmVzdHJpY3Rpb24gem9uZSBoaWdobGlnaHQgKGlmIGFjdGl2ZSBkdXJpbmcgcGxheSlcbiAgICBpZiAoZGF0YS5zY3JlZW4gIT09ICd0aXRsZScgJiYgZGF0YS5kb21haW4ubW9kZSAhPT0gJ2FsbCcpIHtcbiAgICAgIHRoaXMuZHJhd0RvbWFpblpvbmUoY3R4LCBkYXRhLmRvbWFpbiwgaCk7XG4gICAgfVxuXG4gICAgLy8gNC4gR29sZCA0NS1kZWdyZWUgeSA9IHggQ3J5c3RhbCBNaXJyb3IgYXhpc1xuICAgIHRoaXMuZHJhd01pcnJvckF4aXMoY3R4LCBkYXRhLnRpbWUsIGRhdGEubG9ja0dsb3csIGRhdGEuaW50ZWdyaXR5KTtcblxuICAgIGlmIChkYXRhLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gTGl2ZSBhbmltYXRlZCB0aXRsZSBzaG93Y2FzZTogZih4KSA9IDAuNDV4XjIgLSAyLjUgKHggPj0gMCkgJiBpdHMgY3lhbiBpbnZlcnNlXG4gICAgICB0aGlzLmRyYXdUaXRsZVNob3djYXNlKGN0eCwgZGF0YS50aW1lKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gNS4gQW1iZXIgZih4KSBjdXJ2ZSAoYWN0aXZlICsgZ2hvc3QgZXhjbHVkZWQgYnJhbmNoKVxuICAgICAgdGhpcy5kcmF3RnhDdXJ2ZShjdHgsIGRhdGEudGllciwgZGF0YS5kb21haW4sIGRhdGEubG9ja0dsb3cpO1xuXG4gICAgICAvLyA2LiBDeWFuIGZeLTEoeCkgY2FuZGlkYXRlIGN1cnZlXG4gICAgICBpZiAoZGF0YS5jYW5kaWRhdGVGbikge1xuICAgICAgICB0aGlzLmRyYXdJbnZlcnNlQ3VydmUoY3R4LCBkYXRhLmNhbmRpZGF0ZUZuLCBkYXRhLmxvY2tHbG93KTtcbiAgICAgIH1cblxuICAgICAgLy8gNy4gSW50ZXJhY3RpdmUgKHgsIHkpIC0+ICh5LCB4KSByZWZsZWN0aW9uIGluc3BlY3Rpb25cbiAgICAgIGlmIChkYXRhLmluc3BlY3Rpb24gJiYgIWRhdGEudGVzdEFuaW0uYWN0aXZlKSB7XG4gICAgICAgIHRoaXMuZHJhd0luc3BlY3Rpb24oY3R4LCBkYXRhLmluc3BlY3Rpb24sIGRhdGEudGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIDguIFRlc3QgYW5pbWF0aW9uIG92ZXJsYXlzIChITFQgbGFzZXIgb3Igc2lnbmFsIHRyYWNlKVxuICAgICAgaWYgKGRhdGEudGVzdEFuaW0uYWN0aXZlKSB7XG4gICAgICAgIHRoaXMuZHJhd1Rlc3RBbmltYXRpb24oY3R4LCBkYXRhLnRlc3RBbmltLCBkYXRhLnRpbWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDkuIEdsYXNzIG1pcnJvciBzcGxpbnRlciBmcmFjdHVyZXNcbiAgICBpZiAoZGF0YS5mcmFjdHVyZXMubGVuZ3RoID4gMCAmJiBkYXRhLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kcmF3RnJhY3R1cmVzKGN0eCwgZGF0YS5mcmFjdHVyZXMsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIDEwLiBTaWduYWwgU3Rvcm0gZHJpZnRpbmcgZGF0YSBwYXJ0aWNsZXMgKFRpZXJzIDMrKVxuICAgIGNvbnN0IHN0b3JtTGV2ZWwgPSBkYXRhLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDAuMjUgOiBkYXRhLnRpZXIuc3Rvcm1JbnRlbnNpdHk7XG4gICAgaWYgKHN0b3JtTGV2ZWwgPiAwLjAxKSB7XG4gICAgICB0aGlzLmRyYXdTdG9ybVBhcnRpY2xlcyhjdHgsIHcsIGgsIHN0b3JtTGV2ZWwsIGRhdGEudGltZSk7XG4gICAgfVxuXG4gICAgLy8gMTEuIFN1YnRsZSBkcmFmdGluZyBiZXplbCBjb3JuZXJzXG4gICAgdGhpcy5kcmF3RHJhZnRpbmdDb3JuZXJzKGN0eCwgdywgaCwgZGF0YS5sb2NrR2xvdyk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLnJhbmdlO1xuXG4gICAgLy8gU3VidGxlIHN1Yi1ncmlkICgwLjUgdW5pdHMpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAwLCAxNjAsIDIyMCwgMC4wNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB1ID0gLXI7IHUgPD0gcjsgdSArPSAwLjUpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLndvcmxkVG9TY3JlZW4odSwgdSk7XG4gICAgICBjdHgubW92ZVRvKHAueCwgMCk7XG4gICAgICBjdHgubGluZVRvKHAueCwgaCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHAueSk7XG4gICAgICBjdHgubGluZVRvKHcsIHAueSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEludGVnZXIgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgMTc1LCAyNDAsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IC1yOyBpIDw9IHI7IGkrKykge1xuICAgICAgaWYgKGkgPT09IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcCA9IHRoaXMud29ybGRUb1NjcmVlbihpLCBpKTtcbiAgICAgIGN0eC5tb3ZlVG8ocC54LCAwKTtcbiAgICAgIGN0eC5saW5lVG8ocC54LCBoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgcC55KTtcbiAgICAgIGN0eC5saW5lVG8odywgcC55KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUHJpbWFyeSBYIGFuZCBZIGF4ZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODYsIDIyMCwgMjU1LCAwLjM0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCB0aGlzLm9yaWdpblkpO1xuICAgIGN0eC5saW5lVG8odywgdGhpcy5vcmlnaW5ZKTtcbiAgICBjdHgubW92ZVRvKHRoaXMub3JpZ2luWCwgMCk7XG4gICAgY3R4LmxpbmVUbyh0aGlzLm9yaWdpblgsIGgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEF4aXMgdGlja3MgJiBjcmlzcCBTcGFjZU1vbm8gbnVtYmVyc1xuICAgIGNvbnN0IHN0ZXAgPSB0aGlzLnNjYWxlIDwgMjggPyAyIDogMTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTcwLCAyMDYsIDI0MiwgMC42NSknO1xuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IGkgPSAtcjsgaSA8PSByOyBpICs9IHN0ZXApIHtcbiAgICAgIGlmIChpID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHB4ID0gdGhpcy53b3JsZFRvU2NyZWVuKGksIDApLng7XG4gICAgICBpZiAocHggPiAxNiAmJiBweCA8IHcgLSAxNikge1xuICAgICAgICBjdHguZmlsbFRleHQoU3RyaW5nKGkpLCBweCwgdGhpcy5vcmlnaW5ZICsgNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAobGV0IGkgPSAtcjsgaSA8PSByOyBpICs9IHN0ZXApIHtcbiAgICAgIGlmIChpID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHB5ID0gdGhpcy53b3JsZFRvU2NyZWVuKDAsIGkpLnk7XG4gICAgICBpZiAocHkgPiAxNiAmJiBweSA8IGggLSAxNikge1xuICAgICAgICBjdHguZmlsbFRleHQoU3RyaW5nKGkpLCB0aGlzLm9yaWdpblggLSA3LCBweSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQXhpcyBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjEwLCAyMzIsIDI1NSwgMC43OCknO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTJweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnYm90dG9tJztcbiAgICBjdHguZmlsbFRleHQoJ3gnLCB3IC0gMTIsIHRoaXMub3JpZ2luWSAtIDYpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dCgneScsIHRoaXMub3JpZ2luWCArIDgsIDEwKTtcblxuICAgIC8vIFN1YnRsZSBvcmlnaW4gcHVsc2UgcmluZ1xuICAgIGNvbnN0IHB1bHNlID0gMy41ICsgTWF0aC5zaW4odGltZSAqIDIuNCkgKiAwLjg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ2LCAyMDEsIDEwNiwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModGhpcy5vcmlnaW5YLCB0aGlzLm9yaWdpblksIHB1bHNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RG9tYWluWm9uZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBkb21haW46IERvbWFpblJlc3RyaWN0aW9uLFxuICAgIGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBib3VuZFNjcmVlblggPSB0aGlzLndvcmxkVG9TY3JlZW4oZG9tYWluLmJvdW5kLCAwKS54O1xuXG4gICAgLy8gRGltIHRoZSBleGNsdWRlZCBoYWxmLXBsYW5lIHN1YnRseVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDksIDE4LCAwLjQyKSc7XG4gICAgaWYgKGRvbWFpbi5tb2RlID09PSAnZ3RlJykge1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIE1hdGgubWF4KDAsIGJvdW5kU2NyZWVuWCksIGgpO1xuICAgIH0gZWxzZSBpZiAoZG9tYWluLm1vZGUgPT09ICdsdGUnKSB7XG4gICAgICBjdHguZmlsbFJlY3QoYm91bmRTY3JlZW5YLCAwLCBNYXRoLm1heCgwLCB0aGlzLndpZHRoIC0gYm91bmRTY3JlZW5YKSwgaCk7XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyB2ZXJ0aWNhbCBkb21haW4gZ2F0ZSBsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxNjYsIDM1LCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDVdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhib3VuZFNjcmVlblgsIDApO1xuICAgIGN0eC5saW5lVG8oYm91bmRTY3JlZW5YLCBoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFBpbGwgdGFnIGF0IHRvcCBvZiBkb21haW4gZ2F0ZVxuICAgIGNvbnN0IGxhYmVsID0gZG9tYWluLm1vZGUgPT09ICdndGUnID8gYHggXHUyMjY1ICR7ZG9tYWluLmJvdW5kfWAgOiBgeCBcdTIyNjQgJHtkb21haW4uYm91bmR9YDtcbiAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGggKyAxNDtcbiAgICBjb25zdCB0eCA9IE1hdGgubWluKE1hdGgubWF4KGJvdW5kU2NyZWVuWCAtIHR3IC8gMiwgMTApLCB0aGlzLndpZHRoIC0gdHcgLSAxMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NSwgMTY2LCAzNSwgMC4yKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxNjYsIDM1LCAwLjcpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh0eCwgMTIsIHR3LCAyMiwgNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQwODAnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB0eCArIHR3IC8gMiwgMjMpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaXJyb3JBeGlzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBsb2NrR2xvdzogbnVtYmVyLFxuICAgIGludGVncml0eTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHAxID0gdGhpcy53b3JsZFRvU2NyZWVuKC10aGlzLnJhbmdlICogMS40LCAtdGhpcy5yYW5nZSAqIDEuNCk7XG4gICAgY29uc3QgcDIgPSB0aGlzLndvcmxkVG9TY3JlZW4odGhpcy5yYW5nZSAqIDEuNCwgdGhpcy5yYW5nZSAqIDEuNCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIE91dGVyIHByaXNtYXRpYyBnb2xkIGF1cmFcbiAgICBjdHguc3Ryb2tlU3R5bGUgPVxuICAgICAgbG9ja0dsb3cgPiAwLjA1XG4gICAgICAgID8gYHJnYmEoMTIwLCAyNTUsIDIyMCwgJHswLjI4ICsgbG9ja0dsb3cgKiAwLjQ1fSlgXG4gICAgICAgIDogYHJnYmEoMjQ1LCAyMDAsIDkwLCAkezAuMTQgKyAoaW50ZWdyaXR5IC8gMTAwKSAqIDAuMTJ9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDggKyBsb2NrR2xvdyAqIDY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocDEueCwgcDEueSk7XG4gICAgY3R4LmxpbmVUbyhwMi54LCBwMi55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDb3JlIGNyaXNwIGdvbGQgbWlycm9yIGNyeXN0YWwgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGxvY2tHbG93ID4gMC4yID8gJyNmZmY0YzInIDogJyNmNGM1NTMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LnNldExpbmVEYXNoKFsxMiwgNl0pO1xuICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aW1lICogMTg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocDEueCwgcDEueSk7XG4gICAgY3R4LmxpbmVUbyhwMi54LCBwMi55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFNoaW1tZXJpbmcgY3J5c3RhbCBwdWxzZSBtb3ZpbmcgYWxvbmcgeSA9IHhcbiAgICBjb25zdCBwdWxzZVQgPSAoKHRpbWUgKiAwLjIyKSAlIDEpICogMiAtIDE7IC8vIC0xLi4xXG4gICAgY29uc3QgcHVsc2VQdCA9IHRoaXMud29ybGRUb1NjcmVlbihwdWxzZVQgKiB0aGlzLnJhbmdlICogMC44NSwgcHVsc2VUICogdGhpcy5yYW5nZSAqIDAuODUpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocHVsc2VQdC54LCBwdWxzZVB0LnksIDEsIHB1bHNlUHQueCwgcHVsc2VQdC55LCAyMik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNDAsIDE3NSwgMC44NSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDQsIDE5NywgODMsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocHVsc2VQdC54LCBwdWxzZVB0LnksIDIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIExhYmVsIFwieSA9IHhcIiBpbiB1cHBlciByaWdodCBhbG9uZyBtaXJyb3JcbiAgICBjb25zdCBsYWJlbFB0ID0gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMucmFuZ2UgKiAwLjcyLCB0aGlzLnJhbmdlICogMC43Mik7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGxhYmVsUHQueCwgbGFiZWxQdC55KTtcbiAgICBjdHgucm90YXRlKC1NYXRoLlBJIC8gNCk7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxMnB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0OCwgMjExLCAxMTQsIDAuOTIpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgIGN0eC5maWxsVGV4dCgnTUlSUk9SICB5ID0geCcsIDAsIC03KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Z4Q3VydmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdGllcjogVGllckNvbmZpZyxcbiAgICBkb21haW46IERvbWFpblJlc3RyaWN0aW9uLFxuICAgIGxvY2tHbG93OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMucmFuZ2U7XG4gICAgY29uc3Qgc3RlcHMgPSAzNjA7XG5cbiAgICAvLyAxLiBFeGNsdWRlZCBicmFuY2ggYXMgZmFpbnQgZGFzaGVkIGFtYmVyIGdob3N0IChpZiBkb21haW4gcmVzdHJpY3RlZClcbiAgICBpZiAoZG9tYWluLm1vZGUgIT09ICdhbGwnKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxNTgsIDQ1LCAwLjI0KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNl0pO1xuICAgICAgdGhpcy5zdHJva2VGdW5jdGlvblBhdGgoY3R4LCB0aWVyLmV2YWxGeCwgLXIsIHIsIHN0ZXBzLCAoeCkgPT4gIWlzSW5Eb21haW4oeCwgZG9tYWluLCB0aWVyKSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDIuIEFjdGl2ZSBhbWJlciBmKHgpIGdsb3cgKyBjb3JlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBsb2NrR2xvdyA+IDAuMSA/ICcjZmZlMDhhJyA6ICcjZmY5ZjJlJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE0ICsgbG9ja0dsb3cgKiAxMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmYWEzMyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgICB0aGlzLnN0cm9rZUZ1bmN0aW9uUGF0aChjdHgsIHRpZXIuZXZhbEZ4LCAtciwgciwgc3RlcHMsICh4KSA9PiBpc0luRG9tYWluKHgsIGRvbWFpbiwgdGllcikpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBTb2xpZCBib3VuZGFyeSBkb3QgaWYgZG9tYWluIGlzIHJlc3RyaWN0ZWQgb3IgaGFzIG5hdHVyYWwgZG9tYWluIGVuZHBvaW50XG4gICAgY29uc3QgZW5kcG9pbnRYID1cbiAgICAgIGRvbWFpbi5tb2RlICE9PSAnYWxsJ1xuICAgICAgICA/IGRvbWFpbi5ib3VuZFxuICAgICAgICA6IHRpZXIubmF0dXJhbERvbWFpbk1pbiAhPT0gdW5kZWZpbmVkXG4gICAgICAgICAgPyB0aWVyLm5hdHVyYWxEb21haW5NaW5cbiAgICAgICAgICA6IG51bGw7XG5cbiAgICBpZiAoZW5kcG9pbnRYICE9PSBudWxsICYmIE1hdGguYWJzKGVuZHBvaW50WCkgPD0gcikge1xuICAgICAgY29uc3QgZXkgPSB0aWVyLmV2YWxGeChlbmRwb2ludFgpO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShleSkgJiYgTWF0aC5hYnMoZXkpIDw9IHIpIHtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLndvcmxkVG9TY3JlZW4oZW5kcG9pbnRYLCBleSk7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYmU1NSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMDkxMzIyJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwdC54LCBwdC55LCA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ludmVyc2VDdXJ2ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBmbjogQ29tcGlsZWRFeHByLFxuICAgIGxvY2tHbG93OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMucmFuZ2U7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBsb2NrR2xvdyA+IDAuMSA/ICcjODBmZmU4JyA6ICcjMjJkM2VlJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE1ICsgbG9ja0dsb3cgKiAxNDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBsb2NrR2xvdyA+IDAuMTUgPyAnIzdkZjlmZicgOiAnIzI2ZTBmNSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgICB0aGlzLnN0cm9rZUZ1bmN0aW9uUGF0aChjdHgsIGZuLCAtciwgciwgNDAwLCAoKSA9PiB0cnVlKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VGdW5jdGlvblBhdGgoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgZm46ICh4OiBudW1iZXIpID0+IG51bWJlcixcbiAgICBtaW5YOiBudW1iZXIsXG4gICAgbWF4WDogbnVtYmVyLFxuICAgIHN0ZXBzOiBudW1iZXIsXG4gICAgcHJlZGljYXRlOiAoeDogbnVtYmVyKSA9PiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wWSA9IHRoaXMucmFuZ2UgKiAxLjM1O1xuICAgIGxldCBkcmF3aW5nID0gZmFsc2U7XG4gICAgbGV0IHByZXZZID0gMDtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gbWluWCArICgobWF4WCAtIG1pblgpICogaSkgLyBzdGVwcztcbiAgICAgIGlmICghcHJlZGljYXRlKHgpKSB7XG4gICAgICAgIGRyYXdpbmcgPSBmYWxzZTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCB5ID0gZm4oeCk7XG4gICAgICBpZiAoIU51bWJlci5pc0Zpbml0ZSh5KSB8fCBNYXRoLmFicyh5KSA+IGNsYW1wWSkge1xuICAgICAgICBkcmF3aW5nID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcHQgPSB0aGlzLndvcmxkVG9TY3JlZW4oeCwgeSk7XG4gICAgICBpZiAoIWRyYXdpbmcgfHwgTWF0aC5hYnMoeSAtIHByZXZZKSA+IHRoaXMucmFuZ2UgKiAwLjg1KSB7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHQueCwgcHQueSk7XG4gICAgICAgIGRyYXdpbmcgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICAgIH1cbiAgICAgIHByZXZZID0geTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SW5zcGVjdGlvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwdDogSW5zcGVjdGlvblBvaW50LFxuICAgIHRpbWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwQSA9IHRoaXMud29ybGRUb1NjcmVlbihwdC54LCBwdC55KTtcbiAgICBjb25zdCBwQiA9IHRoaXMud29ybGRUb1NjcmVlbihwdC55LCBwdC54KTtcbiAgICBjb25zdCBtaWQgPSB0aGlzLndvcmxkVG9TY3JlZW4oKHB0LnggKyBwdC55KSAvIDIsIChwdC54ICsgcHQueSkgLyAyKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gUGVycGVuZGljdWxhciByZWZsZWN0aW9uIGNob3JkIGFjcm9zcyB5ID0geFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0OCwgMjExLCAxMTQsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBBLngsIHBBLnkpO1xuICAgIGN0eC5saW5lVG8ocEIueCwgcEIueSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBNaWRwb2ludCBkaWFtb25kIG9uIHkgPSB4IG1pcnJvclxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZDM3Mic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMobWlkLngsIG1pZC55LCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUG9pbnQgb24gZih4KSBpbiBhbWJlclxuICAgIGNvbnN0IHJpbmcgPSA3ICsgTWF0aC5zaW4odGltZSAqIDYpICogMS40O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTc2LCA1OSwgMC43NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocEEueCwgcEEueSwgcmluZywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmJlNTUnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBBLngsIHBBLnksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBSZWZsZWN0ZWQgcG9pbnQgKHksIHgpIGluIGN5YW5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgzOCwgMjI0LCAyNDUsIDAuNzUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwQi54LCBwQi55LCByaW5nLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVlZWVmZic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocEIueCwgcEIueSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENvb3JkaW5hdGUgcGlsbCB0YWdzXG4gICAgdGhpcy5kcmF3Q29vcmRUYWcoY3R4LCBwQS54LCBwQS55IC0gMTYsIGAoJHtmb3JtYXROdW0ocHQueCl9LCAke2Zvcm1hdE51bShwdC55KX0pYCwgJyNmZmJlNTUnLCAncmdiYSg0MCwgMjQsIDYsIDAuODgpJyk7XG4gICAgdGhpcy5kcmF3Q29vcmRUYWcoY3R4LCBwQi54LCBwQi55ICsgMTgsIGAoJHtmb3JtYXROdW0ocHQueSl9LCAke2Zvcm1hdE51bShwdC54KX0pYCwgJyM1ZWVlZmYnLCAncmdiYSg2LCAzMCwgNDIsIDAuODgpJyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Nvb3JkVGFnKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBiZzogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoICsgMTI7XG4gICAgY29uc3QgdGggPSAyMDtcbiAgICBjb25zdCB4ID0gTWF0aC5taW4oTWF0aC5tYXgoY3ggLSB0dyAvIDIsIDgpLCB0aGlzLndpZHRoIC0gdHcgLSA4KTtcbiAgICBjb25zdCB5ID0gTWF0aC5taW4oTWF0aC5tYXgoY3kgLSB0aCAvIDIsIDgpLCB0aGlzLmhlaWdodCAtIHRoIC0gOCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoeCwgeSwgdHcsIHRoLCA1KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0ZXh0LCB4ICsgdHcgLyAyLCB5ICsgdGggLyAyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Rlc3RBbmltYXRpb24oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYW5pbTogVGVzdEFuaW1hdGlvblN0YXRlLFxuICAgIHRpbWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgaWYgKGFuaW0ucGhhc2UgPT09ICdobHQnIHx8IChhbmltLnBoYXNlID09PSAnc2hhdHRlcicgJiYgYW5pbS5yZXN1bHQ/LnN0YWdlID09PSAnaGx0JykpIHtcbiAgICAgIGNvbnN0IGlzRmFpbCA9IGFuaW0ucGhhc2UgPT09ICdzaGF0dGVyJyAmJiBhbmltLnJlc3VsdD8uc3RhZ2UgPT09ICdobHQnO1xuICAgICAgY29uc3Qgc2NhblkgPVxuICAgICAgICBpc0ZhaWwgJiYgYW5pbS5yZXN1bHQ/LmhsdC5mYWlsWSAhPT0gdW5kZWZpbmVkXG4gICAgICAgICAgPyBhbmltLnJlc3VsdC5obHQuZmFpbFlcbiAgICAgICAgICA6IGFuaW0uaGx0WTtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy53b3JsZFRvU2NyZWVuKDAsIHNjYW5ZKS55O1xuXG4gICAgICAvLyBTd2VlcGluZyBIb3Jpem9udGFsIExpbmUgVGVzdCBiZWFtXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0ZhaWwgPyAnI2ZmNGQ2ZCcgOiAnIzVlZWVmZic7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBpc0ZhaWwgPyAnI2ZmMzM1NScgOiAnIzIyZDNlZSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE2O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzRmFpbCA/IDIuOCA6IDIuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgc3kpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCBzeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIExhYmVsIG9uIGxhc2VyXG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0ZhaWwgPyAnI2ZmOGZhMycgOiAnIzljZjZmZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBpc0ZhaWwgPyAnSExUIENPTExJU0lPTiBcdTIwMTQgMiBJTlRFUlNFQ1RJT05TJyA6ICdIT1JJWk9OVEFMIExJTkUgVEVTVCBTQ0FOJyxcbiAgICAgICAgMTQsXG4gICAgICAgIHN5IC0gNlxuICAgICAgKTtcblxuICAgICAgLy8gSGlnaGxpZ2h0IHRoZSAyIGZhaWxpbmcgaW50ZXJzZWN0aW9uIHBvaW50cyBvbiB1bnJlc3RyaWN0ZWQgcGFyYWJvbGFcbiAgICAgIGlmIChpc0ZhaWwgJiYgYW5pbS5yZXN1bHQ/LmhsdC5oaXRYMSAhPT0gdW5kZWZpbmVkICYmIGFuaW0ucmVzdWx0Py5obHQuaGl0WDIgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMud29ybGRUb1NjcmVlbihhbmltLnJlc3VsdC5obHQuaGl0WDEsIHNjYW5ZKTtcbiAgICAgICAgY29uc3QgcDIgPSB0aGlzLndvcmxkVG9TY3JlZW4oYW5pbS5yZXN1bHQuaGx0LmhpdFgyLCBzY2FuWSk7XG4gICAgICAgIGNvbnN0IHIgPSAxMCArIE1hdGguc2luKHRpbWUgKiAxOCkgKiAzO1xuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgW3AxLCBwMl0pIHtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmNGQ2ZCc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjRkNmQnO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKHAueCwgcC55LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhbmltLnJlc3VsdD8uc2FtcGxlKSB7XG4gICAgICAvLyBUcmFjZSBzaWduYWwgc2FtcGxlIHJlZmxlY3Rpb24gKG1pZFUsIGlucHV0WCkgPC0+IChpbnB1dFgsIG1pZFUpXG4gICAgICBjb25zdCB7IGlucHV0WCwgbWlkVSwgcGFzc2VkIH0gPSBhbmltLnJlc3VsdC5zYW1wbGU7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKGlucHV0WCkgJiYgTnVtYmVyLmlzRmluaXRlKG1pZFUpKSB7XG4gICAgICAgIGNvbnN0IHBJbnYgPSB0aGlzLndvcmxkVG9TY3JlZW4oaW5wdXRYLCBtaWRVKTtcbiAgICAgICAgY29uc3QgcEZ4ID0gdGhpcy53b3JsZFRvU2NyZWVuKG1pZFUsIGlucHV0WCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBhc3NlZCA/ICcjNGFkZTgwJyA6ICcjZmY0ZDZkJztcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcGFzc2VkID8gJyM0YWRlODAnIDogJyNmZjRkNmQnO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocEludi54LCBwSW52LnkpO1xuICAgICAgICBjdHgubGluZVRvKHBGeC54LCBwRngueSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBNb3ZpbmcgZW5lcmd5IHB1bHNlIGFsb25nIHJlZmxlY3Rpb24gY2hvcmRcbiAgICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIGFuaW0ucHJvZ3Jlc3MgKiAxLjQpO1xuICAgICAgICBjb25zdCBweCA9IHBJbnYueCArIChwRngueCAtIHBJbnYueCkgKiB0O1xuICAgICAgICBjb25zdCBweSA9IHBJbnYueSArIChwRngueSAtIHBJbnYueSkgKiB0O1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJhY3R1cmVzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGZyYWN0dXJlczogRnJhY3R1cmVCcmFuY2hbXSxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBicmFuY2ggb2YgZnJhY3R1cmVzKSB7XG4gICAgICBpZiAoYnJhbmNoLnBvaW50cy5sZW5ndGggPCAyKSBjb250aW51ZTtcbiAgICAgIC8vIE91dGVyIHJlZC1nb2xkIGdsYXNzIGNyYWNrIHNoZWVuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDExMCwgMTMwLCAke2JyYW5jaC5hbHBoYSAqIDAuNDV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gYnJhbmNoLndpZHRoICsgMi4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhicmFuY2gucG9pbnRzWzBdLnggKiB3LCBicmFuY2gucG9pbnRzWzBdLnkgKiBoKTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgYnJhbmNoLnBvaW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjdHgubGluZVRvKGJyYW5jaC5wb2ludHNbaV0ueCAqIHcsIGJyYW5jaC5wb2ludHNbaV0ueSAqIGgpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBSYXpvciB3aGl0ZS1jcnlzdGFsIGZyYWN0dXJlIGNvcmVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIzNSwgMjQ2LCAyNTUsICR7YnJhbmNoLmFscGhhICogMC44OH0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBicmFuY2gud2lkdGg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGJyYW5jaC5wb2ludHNbMF0ueCAqIHcsIGJyYW5jaC5wb2ludHNbMF0ueSAqIGgpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBicmFuY2gucG9pbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGN0eC5saW5lVG8oYnJhbmNoLnBvaW50c1tpXS54ICogdywgYnJhbmNoLnBvaW50c1tpXS55ICogaCk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdG9ybVBhcnRpY2xlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGludGVuc2l0eTogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gTWF0aC5mbG9vcih0aGlzLnBhcnRpY2xlcy5sZW5ndGggKiBNYXRoLm1pbigxLCBpbnRlbnNpdHkpKTtcblxuICAgIC8vIEZhaW50IHNjYW5uaW5nIGludGVyZmVyZW5jZSBiYW5kXG4gICAgY29uc3QgYmFuZFkgPSAoKHRpbWUgKiAwLjA4ICogKDAuNSArIGludGVuc2l0eSkpICUgMS4yIC0gMC4xKSAqIGg7XG4gICAgY29uc3QgYmFuZEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgYmFuZFkgLSAyOCwgMCwgYmFuZFkgKyAyOCk7XG4gICAgYmFuZEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDM0LCAyMTEsIDIzOCwgMCknKTtcbiAgICBiYW5kR3JhZC5hZGRDb2xvclN0b3AoMC41LCBgcmdiYSgzNCwgMjExLCAyMzgsICR7MC4wNiAqIGludGVuc2l0eX0pYCk7XG4gICAgYmFuZEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDM0LCAyMTEsIDIzOCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmFuZEdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIGJhbmRZIC0gMjgsIHcsIDU2KTtcblxuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhY3RpdmVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBjb25zdCBweCA9IHAueCAqIHc7XG4gICAgICBjb25zdCBweSA9IHAueSAqIGg7XG4gICAgICBjb25zdCBmbGlja2VyID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihwLnBoYXNlKTtcbiAgICAgIGNvbnN0IGEgPSBwLmFscGhhICogaW50ZW5zaXR5ICogZmxpY2tlcjtcblxuICAgICAgLy8gVHJhbnNsdWNlbnQgaW50ZXJmZXJlbmNlIHNoYXJkXG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTI1LCAyMTEsIDI1MiwgJHthICogMC4yNH0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwLnNpemUgKiAwLjU1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBEYXRhIGdseXBoXG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTg2LCAyMzAsIDI1MywgJHthICogMC44fSlgO1xuICAgICAgY3R4LmZpbGxUZXh0KHAuZ2x5cGgsIHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaXRsZVNob3djYXNlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmID0gKHg6IG51bWJlcikgPT4gMC4zNSAqIHggKiB4IC0gMi41O1xuICAgIGNvbnN0IGcgPSAoeDogbnVtYmVyKSA9PiAoeCA+PSAtMi41ID8gTWF0aC5zcXJ0KCh4ICsgMi41KSAvIDAuMzUpIDogTmFOKTtcblxuICAgIC8vIEdob3N0IGxlZnQgYnJhbmNoXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDUsIDE1OCwgNDUsIDAuMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNl0pO1xuICAgIHRoaXMuc3Ryb2tlRnVuY3Rpb25QYXRoKGN0eCwgZiwgLXRoaXMucmFuZ2UsIDAsIDEyMCwgKCkgPT4gdHJ1ZSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEFjdGl2ZSBhbWJlciBjdXJ2ZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZjlmMmUnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmFhMzMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjI7XG4gICAgdGhpcy5zdHJva2VGdW5jdGlvblBhdGgoY3R4LCBmLCAwLCB0aGlzLnJhbmdlLCAxNjAsICgpID0+IHRydWUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBTeW1tZXRyaWMgY3lhbiBpbnZlcnNlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAnIzIyZDNlZSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzI2ZTBmNSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgICB0aGlzLnN0cm9rZUZ1bmN0aW9uUGF0aChjdHgsIGcsIC0yLjUsIHRoaXMucmFuZ2UsIDIwMCwgKCkgPT4gdHJ1ZSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEFuaW1hdGVkIG9yYml0aW5nIHJlZmxlY3Rpb24gY2hvcmRcbiAgICBjb25zdCB4ID0gMC42ICsgKChNYXRoLnNpbih0aW1lICogMC45KSArIDEpICogMC41KSAqIDMuODtcbiAgICBjb25zdCB5ID0gZih4KTtcbiAgICB0aGlzLmRyYXdJbnNwZWN0aW9uKGN0eCwgeyB4LCB5IH0sIHRpbWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZnRpbmdDb3JuZXJzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbG9ja0dsb3c6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsZW4gPSAxNjtcbiAgICBjb25zdCBwYWQgPSAxMDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBsb2NrR2xvdyA+IDAuMVxuICAgICAgICA/IGByZ2JhKDEyMCwgMjU1LCAyMjAsICR7MC41ICsgbG9ja0dsb3cgKiAwLjV9KWBcbiAgICAgICAgOiAncmdiYSgyNDQsIDE5NywgODMsIDAuMzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuXG4gICAgLy8gNCBMLWJyYWNrZXRzXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIC8vIFRMXG4gICAgY3R4Lm1vdmVUbyhwYWQsIHBhZCArIGxlbik7XG4gICAgY3R4LmxpbmVUbyhwYWQsIHBhZCk7XG4gICAgY3R4LmxpbmVUbyhwYWQgKyBsZW4sIHBhZCk7XG4gICAgLy8gVFJcbiAgICBjdHgubW92ZVRvKHcgLSBwYWQgLSBsZW4sIHBhZCk7XG4gICAgY3R4LmxpbmVUbyh3IC0gcGFkLCBwYWQpO1xuICAgIGN0eC5saW5lVG8odyAtIHBhZCwgcGFkICsgbGVuKTtcbiAgICAvLyBCTFxuICAgIGN0eC5tb3ZlVG8ocGFkLCBoIC0gcGFkIC0gbGVuKTtcbiAgICBjdHgubGluZVRvKHBhZCwgaCAtIHBhZCk7XG4gICAgY3R4LmxpbmVUbyhwYWQgKyBsZW4sIGggLSBwYWQpO1xuICAgIC8vIEJSXG4gICAgY3R4Lm1vdmVUbyh3IC0gcGFkIC0gbGVuLCBoIC0gcGFkKTtcbiAgICBjdHgubGluZVRvKHcgLSBwYWQsIGggLSBwYWQpO1xuICAgIGN0eC5saW5lVG8odyAtIHBhZCwgaCAtIHBhZCAtIGxlbik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFRJRVJTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgZm9ybWF0TnVtLFxuICBwYXJzZUV4cHJlc3Npb24sXG4gIHZlcmlmeUludmVyc2VDYW5kaWRhdGUsXG4gIHR5cGUgQ29tcGlsZWRFeHByLFxufSBmcm9tICcuL21hdGhFbmdpbmUnO1xuaW1wb3J0IHsgRHJhZnRpbmdSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUge1xuICBEb21haW5Nb2RlLFxuICBEb21haW5SZXN0cmljdGlvbixcbiAgRnJhY3R1cmVCcmFuY2gsXG4gIEdhbWVTbmFwc2hvdCxcbiAgSW5zcGVjdGlvblBvaW50LFxuICBTY3JlZW5TdGF0ZSxcbiAgVGVzdEFuaW1hdGlvblN0YXRlLFxuICBUaWVyQ29uZmlnLFxuICBWZXJpZmljYXRpb25SZXN1bHQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBoaWdoZXN0VGllcjogbnVtYmVyO1xufVxuXG5jbGFzcyBJbnZlcnNlT3B0aWNzR2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZW5kZXJlcjogRHJhZnRpbmdSZW5kZXJlcjtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRpZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgaW50ZWdyaXR5ID0gMTAwOyAvLyAwLi4xMDAgKDQgaGl0cyBvZiAyNSUpXG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IFRJRVJTWzBdLnRpbWVMaW1pdDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGhpbnRVc2VkVGhpc1RpZXIgPSBmYWxzZTtcblxuICBwcml2YXRlIGV4cHJlc3Npb24gPSAnJztcbiAgcHJpdmF0ZSBjYW5kaWRhdGVGbjogQ29tcGlsZWRFeHByIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGFyc2VFcnJvcjogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZG9tYWluOiBEb21haW5SZXN0cmljdGlvbiA9IHsgbW9kZTogJ2FsbCcsIGJvdW5kOiAwIH07XG5cbiAgcHJpdmF0ZSBpbnNwZWN0aW9uOiBJbnNwZWN0aW9uUG9pbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmcmFjdHVyZXM6IEZyYWN0dXJlQnJhbmNoW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGFrZUFtb3VudCA9IDA7XG4gIHByaXZhdGUgbG9ja0dsb3cgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmFmVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSB0ZXN0QW5pbTogVGVzdEFuaW1hdGlvblN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgcGhhc2U6ICdobHQnLFxuICAgIHByb2dyZXNzOiAwLFxuICAgIGhsdFk6IDAsXG4gICAgcmVzdWx0OiBudWxsLFxuICB9O1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIGVsVGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFbmRPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFbmRCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRW5kVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEVuZERlc2MhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEVuZFNjb3JlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFbmRCZXN0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFbmRBY3Rpb25CdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsSHVkVGllciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkU2NvcmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFRpbWVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRJbnRlZ3JpdHlGaWxsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRJbnRlZ3JpdHlQY3QhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE11dGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsVGllck5hbWUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpZXJTdWJ0aXRsZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRnhEaXNwbGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdG9ybUJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIaW50QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIaW50Qm94ITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbERvbWFpbkNhcmQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbERvbWFpblJlcUJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxEb21haW5BbGxCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbERvbWFpbkd0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsRG9tYWluTHRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxEb21haW5Cb3VuZFdyYXAhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbERvbWFpbkJvdW5kVmFsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEV4cHJJbnB1dCE6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTeW50YXhTdGF0dXMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRlc3RCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNpZ25hbEJveCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU2lnSW4hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNpZ01pZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU2lnT3V0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGZWVkYmFja0Jhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSW5zcGVjdEhpbnQhOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmFmdGluZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IERyYWZ0aW5nUmVuZGVyZXIodGhpcy5jYW52YXMpO1xuXG4gICAgdGhpcy5iaW5kRG9tRWxlbWVudHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMubG9hZFNhdmVkKCk7XG4gICAgdGhpcy51cGRhdGVVaUZvclRpZXIoKTtcbiAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBXYWl0IGZvciBjdXN0b20gZm9udHMgYmVmb3JlIGZpcnN0IGZyYW1lIHRleHQgZHJhdywgdGhlbiBzdGFydCBsb29wXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5LmZpbmFsbHkoKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGFzdFJhZlRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50VGllcigpOiBUaWVyQ29uZmlnIHtcbiAgICByZXR1cm4gVElFUlNbdGhpcy50aWVySW5kZXhdID8/IFRJRVJTWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tRWxlbWVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgcSA9IDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpID0+IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBUO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkgPSBxKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5lbEVuZE92ZXJsYXkgPSBxKCdlbmQtb3ZlcmxheScpO1xuICAgIHRoaXMuZWxFbmRCYWRnZSA9IHEoJ2VuZC1iYWRnZScpO1xuICAgIHRoaXMuZWxFbmRUaXRsZSA9IHEoJ2VuZC10aXRsZScpO1xuICAgIHRoaXMuZWxFbmREZXNjID0gcSgnZW5kLWRlc2MnKTtcbiAgICB0aGlzLmVsRW5kU2NvcmUgPSBxKCdlbmQtc2NvcmUnKTtcbiAgICB0aGlzLmVsRW5kQmVzdCA9IHEoJ2VuZC1iZXN0Jyk7XG4gICAgdGhpcy5lbEVuZEFjdGlvbkJ0biA9IHEoJ2VuZC1hY3Rpb24tYnRuJyk7XG5cbiAgICB0aGlzLmVsSHVkVGllciA9IHEoJ2h1ZC10aWVyJyk7XG4gICAgdGhpcy5lbEh1ZFNjb3JlID0gcSgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5lbEh1ZFRpbWVyID0gcSgnaHVkLXRpbWVyJyk7XG4gICAgdGhpcy5lbEh1ZEludGVncml0eUZpbGwgPSBxKCdodWQtaW50ZWdyaXR5LWZpbGwnKTtcbiAgICB0aGlzLmVsSHVkSW50ZWdyaXR5UGN0ID0gcSgnaHVkLWludGVncml0eS1wY3QnKTtcbiAgICB0aGlzLmVsTXV0ZUJ0biA9IHEoJ211dGUtYnRuJyk7XG5cbiAgICB0aGlzLmVsVGllck5hbWUgPSBxKCd0aWVyLW5hbWUnKTtcbiAgICB0aGlzLmVsVGllclN1YnRpdGxlID0gcSgndGllci1zdWJ0aXRsZScpO1xuICAgIHRoaXMuZWxGeERpc3BsYXkgPSBxKCdmeC1kaXNwbGF5Jyk7XG4gICAgdGhpcy5lbFN0b3JtQmFkZ2UgPSBxKCdzdG9ybS1iYWRnZScpO1xuICAgIHRoaXMuZWxIaW50QnRuID0gcSgnaGludC1idG4nKTtcbiAgICB0aGlzLmVsSGludEJveCA9IHEoJ2hpbnQtYm94Jyk7XG5cbiAgICB0aGlzLmVsRG9tYWluQ2FyZCA9IHEoJ2RvbWFpbi1jYXJkJyk7XG4gICAgdGhpcy5lbERvbWFpblJlcUJhZGdlID0gcSgnZG9tYWluLXJlcS1iYWRnZScpO1xuICAgIHRoaXMuZWxEb21haW5BbGxCdG4gPSBxKCdkb20tYWxsJyk7XG4gICAgdGhpcy5lbERvbWFpbkd0ZUJ0biA9IHEoJ2RvbS1ndGUnKTtcbiAgICB0aGlzLmVsRG9tYWluTHRlQnRuID0gcSgnZG9tLWx0ZScpO1xuICAgIHRoaXMuZWxEb21haW5Cb3VuZFdyYXAgPSBxKCdkb20tYm91bmQtd3JhcCcpO1xuICAgIHRoaXMuZWxEb21haW5Cb3VuZFZhbCA9IHEoJ2RvbS1ib3VuZC12YWwnKTtcblxuICAgIHRoaXMuZWxFeHBySW5wdXQgPSBxKCdleHByLWlucHV0Jyk7XG4gICAgdGhpcy5lbFN5bnRheFN0YXR1cyA9IHEoJ3N5bnRheC1zdGF0dXMnKTtcbiAgICB0aGlzLmVsVGVzdEJ0biA9IHEoJ3Rlc3QtYnRuJyk7XG4gICAgdGhpcy5lbFNpZ25hbEJveCA9IHEoJ3NpZ25hbC1ib3gnKTtcbiAgICB0aGlzLmVsU2lnSW4gPSBxKCdzaWctaW4nKTtcbiAgICB0aGlzLmVsU2lnTWlkID0gcSgnc2lnLW1pZCcpO1xuICAgIHRoaXMuZWxTaWdPdXQgPSBxKCdzaWctb3V0Jyk7XG4gICAgdGhpcy5lbEZlZWRiYWNrQmFubmVyID0gcSgnZmVlZGJhY2stYmFubmVyJyk7XG4gICAgdGhpcy5lbEluc3BlY3RIaW50ID0gcSgnaW5zcGVjdC1oaW50Jyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gU3RhcnQgYnV0dG9uIChhbmQgY2xpY2tpbmcgdGl0bGUgYmFja2Ryb3Agc3RhcnRzIGltbWVkaWF0ZWx5KVxuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpO1xuICAgIHN0YXJ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuZWxFbmRBY3Rpb25CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5lbE11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IGxhYkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuZWxNdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQVVESU8gT0ZGJyA6ICdBVURJTyBPTic7XG4gICAgICB0aGlzLmVsTXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdtdXRlZCcsIG11dGVkKTtcbiAgICB9KTtcblxuICAgIC8vIEhpbnQgdG9nZ2xlXG4gICAgdGhpcy5lbEhpbnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soMS4xKTtcbiAgICAgIGNvbnN0IGlzSGlkZGVuID0gdGhpcy5lbEhpbnRCb3guY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxIaW50Qm94LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0hpZGRlbik7XG4gICAgICBpZiAoaXNIaWRkZW4pIHtcbiAgICAgICAgdGhpcy5oaW50VXNlZFRoaXNUaWVyID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIERvbWFpbiBtb2RlIGJ1dHRvbnNcbiAgICB0aGlzLmVsRG9tYWluQWxsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKDAuOTUpO1xuICAgICAgdGhpcy5zZXREb21haW4oJ2FsbCcpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxEb21haW5HdGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soMS4wNSk7XG4gICAgICB0aGlzLnNldERvbWFpbignZ3RlJywgdGhpcy5kb21haW4ubW9kZSA9PT0gJ2FsbCcgPyAodGhpcy5jdXJyZW50VGllci52ZXJ0ZXhYID8/IDApIDogdGhpcy5kb21haW4uYm91bmQpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxEb21haW5MdGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soMS4wNSk7XG4gICAgICB0aGlzLnNldERvbWFpbignbHRlJywgdGhpcy5kb21haW4ubW9kZSA9PT0gJ2FsbCcgPyAodGhpcy5jdXJyZW50VGllci52ZXJ0ZXhYID8/IDApIDogdGhpcy5kb21haW4uYm91bmQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvbS1kZWMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soMC45KTtcbiAgICAgIHRoaXMuc2V0RG9tYWluKHRoaXMuZG9tYWluLm1vZGUgPT09ICdhbGwnID8gJ2d0ZScgOiB0aGlzLmRvbWFpbi5tb2RlLCBNYXRoLm1heCgtNiwgdGhpcy5kb21haW4uYm91bmQgLSAxKSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvbS1pbmMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soMS4xKTtcbiAgICAgIHRoaXMuc2V0RG9tYWluKHRoaXMuZG9tYWluLm1vZGUgPT09ICdhbGwnID8gJ2d0ZScgOiB0aGlzLmRvbWFpbi5tb2RlLCBNYXRoLm1pbig2LCB0aGlzLmRvbWFpbi5ib3VuZCArIDEpKTtcbiAgICB9KTtcblxuICAgIC8vIEV4cHJlc3Npb24gdGV4dCBpbnB1dFxuICAgIHRoaXMuZWxFeHBySW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldEV4cHJlc3Npb24odGhpcy5lbEV4cHJJbnB1dC52YWx1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5lbEV4cHJJbnB1dC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyVGVzdCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gT3B0aWNhbCBLZXlwYWQgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS10b2tlbl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKDEuMCk7XG4gICAgICAgIGNvbnN0IHRvayA9IGJ0bi5kYXRhc2V0LnRva2VuID8/ICcnO1xuICAgICAgICBpZiAodG9rID09PSAnQkFDSycpIHtcbiAgICAgICAgICB0aGlzLnNldEV4cHJlc3Npb24odGhpcy5leHByZXNzaW9uLnNsaWNlKDAsIC0xKSk7XG4gICAgICAgIH0gZWxzZSBpZiAodG9rID09PSAnQ0xSJykge1xuICAgICAgICAgIHRoaXMuc2V0RXhwcmVzc2lvbignJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZXRFeHByZXNzaW9uKHRoaXMuZXhwcmVzc2lvbiArIHRvayk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5lbEV4cHJJbnB1dC5mb2N1cygpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBUZXN0IFNpZ25hbCBidXR0b25cbiAgICB0aGlzLmVsVGVzdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudHJpZ2dlclRlc3QoKTtcbiAgICB9KTtcblxuICAgIC8vIEludGVyYWN0aXZlIGNvb3JkaW5hdGUgaW5zcGVjdGlvbiBvbiBkcmFmdGluZyBjYW52YXNcbiAgICBjb25zdCBoYW5kbGVQb2ludGVySW5zcGVjdCA9IChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy50ZXN0QW5pbS5hY3RpdmUpIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHN4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHN5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgICAgdGhpcy5pbnNwZWN0aW9uID0gdGhpcy5yZW5kZXJlci5waWNrUG9pbnRPbkZ4KHN4LCBzeSwgdGhpcy5jdXJyZW50VGllciwgdGhpcy5kb21haW4pO1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBoYW5kbGVQb2ludGVySW5zcGVjdChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgbGFiQXVkaW8udW5sb2NrKCk7XG4gICAgICBoYW5kbGVQb2ludGVySW5zcGVjdChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5pbnNwZWN0aW9uID0gbnVsbDtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBrZXlib2FyZCBzaG9ydGN1dCAoRW50ZXIgb24gdGl0bGUvZW5kKVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JykpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgcmVzaXplXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgLy8gQ29hcnNlIHBvaW50ZXIgaGludCBjb3B5XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5lbEluc3BlY3RIaW50LnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgID8gJ1RBUCBDVVJWRSBUTyBJTlNQRUNUICh4LCB5KSBcdTIxOTQgKHksIHgpJ1xuICAgICAgOiAnSE9WRVIgQ1VSVkUgVE8gSU5TUEVDVCAoeCwgeSkgXHUyMTk0ICh5LCB4KSc7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRTYXZlZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPignaW52ZXJzZV9vcHRpY3NfbGFiX3YxJywge1xuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgaGlnaGVzdFRpZXI6IDEsXG4gICAgfSk7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBzYXZlZC5iZXN0U2NvcmUgPz8gMDtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdEJlc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2ludmVyc2Vfb3B0aWNzX2xhYl92MScsIHtcbiAgICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgICAgaGlnaGVzdFRpZXI6IHRoaXMudGllckluZGV4ICsgMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhcmVudCA9IHRoaXMuY2FudmFzLnBhcmVudEVsZW1lbnQ7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybjtcbiAgICBjb25zdCByZWN0ID0gcGFyZW50LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgbGFiQXVkaW8udW5sb2NrKCk7XG4gICAgbGFiQXVkaW8ucGxheUNsaWNrKDEuMik7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudGllckluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmludGVncml0eSA9IDEwMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5mcmFjdHVyZXMgPSBbXTtcbiAgICB0aGlzLnNoYWtlQW1vdW50ID0gMDtcbiAgICB0aGlzLmxvY2tHbG93ID0gMDtcbiAgICB0aGlzLnRlc3RBbmltLmFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5sb2FkVGllcigwKTtcbiAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRUaWVyKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aWVySW5kZXggPSBpZHg7XG4gICAgY29uc3QgdGllciA9IHRoaXMuY3VycmVudFRpZXI7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gdGllci50aW1lTGltaXQ7XG4gICAgdGhpcy5oaW50VXNlZFRoaXNUaWVyID0gZmFsc2U7XG4gICAgdGhpcy5leHByZXNzaW9uID0gJyc7XG4gICAgdGhpcy5jYW5kaWRhdGVGbiA9IG51bGw7XG4gICAgdGhpcy5wYXJzZUVycm9yID0gbnVsbDtcbiAgICB0aGlzLmRvbWFpbiA9IHsgbW9kZTogJ2FsbCcsIGJvdW5kOiB0aWVyLnZlcnRleFggPz8gMCB9O1xuICAgIHRoaXMuaW5zcGVjdGlvbiA9IG51bGw7XG4gICAgdGhpcy50ZXN0QW5pbS5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmxvY2tHbG93ID0gMDtcbiAgICB0aGlzLmVsSGludEJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc2V0U2lnbmFsQm94KCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjaygnQ29uc3RydWN0IGZcdTIwN0JcdTAwQjkoeCkgYW5kIHByZXNzIFRFU1QgU0lHTkFMLicsICduZXV0cmFsJyk7XG4gICAgdGhpcy51cGRhdGVVaUZvclRpZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVWlGb3JUaWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpZXIgPSB0aGlzLmN1cnJlbnRUaWVyO1xuICAgIHRoaXMuZWxIdWRUaWVyLnRleHRDb250ZW50ID0gYCR7dGllci5pZH0gLyAke1RJRVJTLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxUaWVyTmFtZS50ZXh0Q29udGVudCA9IGBUSUVSICR7dGllci5pZH0gXHUwMEI3ICR7dGllci5uYW1lfWA7XG4gICAgdGhpcy5lbFRpZXJTdWJ0aXRsZS50ZXh0Q29udGVudCA9IHRpZXIuc3VidGl0bGU7XG4gICAgdGhpcy5lbEZ4RGlzcGxheS50ZXh0Q29udGVudCA9IGBmKHgpID0gJHt0aWVyLmRpc3BsYXlGeH1gO1xuICAgIHRoaXMuZWxIaW50Qm94LnRleHRDb250ZW50ID0gdGllci5zd2FwSGludDtcbiAgICB0aGlzLmVsRXhwcklucHV0LnZhbHVlID0gdGhpcy5leHByZXNzaW9uO1xuXG4gICAgLy8gU3Rvcm0gYmFkZ2VcbiAgICBpZiAodGllci5zdG9ybUludGVuc2l0eSA+PSAwLjQ1KSB7XG4gICAgICB0aGlzLmVsU3Rvcm1CYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxTdG9ybUJhZGdlLnRleHRDb250ZW50ID1cbiAgICAgICAgdGllci5zdG9ybUludGVuc2l0eSA+PSAwLjggPyAnU0VWRVJFIFNUT1JNJyA6ICdTSUdOQUwgU1RPUk0nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsU3Rvcm1CYWRnZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgZG9tYWluIHJlc3RyaWN0aW9uIGNhcmQgZm9yIHF1YWRyYXRpY3NcbiAgICB0aGlzLmVsRG9tYWluQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdhdHRlbnRpb24nLCB0aWVyLnJlcXVpcmVzRG9tYWluUmVzdHJpY3Rpb24pO1xuICAgIHRoaXMuZWxEb21haW5SZXFCYWRnZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGllci5yZXF1aXJlc0RvbWFpblJlc3RyaWN0aW9uKTtcblxuICAgIHRoaXMuc3luY0RvbWFpbkJ1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNTeW50YXhTdGF0dXMoKTtcbiAgICB0aGlzLnN5bmNIdWROdW1iZXJzKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNEb21haW5CdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuZWxEb21haW5BbGxCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5kb21haW4ubW9kZSA9PT0gJ2FsbCcpO1xuICAgIHRoaXMuZWxEb21haW5HdGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5kb21haW4ubW9kZSA9PT0gJ2d0ZScpO1xuICAgIHRoaXMuZWxEb21haW5MdGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5kb21haW4ubW9kZSA9PT0gJ2x0ZScpO1xuICAgIHRoaXMuZWxEb21haW5Cb3VuZFdyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCB0aGlzLmRvbWFpbi5tb2RlID09PSAnYWxsJyk7XG4gICAgdGhpcy5lbERvbWFpbkJvdW5kVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuZG9tYWluLmJvdW5kKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1N5bnRheFN0YXR1cygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZXhwcmVzc2lvbi50cmltKCkpIHtcbiAgICAgIHRoaXMuZWxTeW50YXhTdGF0dXMudGV4dENvbnRlbnQgPSAnQVdBSVRJTkcgRVhQUkVTU0lPTic7XG4gICAgICB0aGlzLmVsU3ludGF4U3RhdHVzLmNsYXNzTmFtZSA9ICdzeW50YXgtc3RhdHVzIG5ldXRyYWwnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wYXJzZUVycm9yKSB7XG4gICAgICB0aGlzLmVsU3ludGF4U3RhdHVzLnRleHRDb250ZW50ID0gdGhpcy5wYXJzZUVycm9yO1xuICAgICAgdGhpcy5lbFN5bnRheFN0YXR1cy5jbGFzc05hbWUgPSAnc3ludGF4LXN0YXR1cyBlcnJvcic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxTeW50YXhTdGF0dXMudGV4dENvbnRlbnQgPSAnQ1VSVkUgUExPVFRFRCBMSVZFJztcbiAgICAgIHRoaXMuZWxTeW50YXhTdGF0dXMuY2xhc3NOYW1lID0gJ3N5bnRheC1zdGF0dXMgb2snO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZE51bWJlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5lbEh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKSk7XG4gICAgY29uc3QgbSA9IE1hdGguZmxvb3Ioc2VjcyAvIDYwKTtcbiAgICBjb25zdCBzID0gc2VjcyAlIDYwO1xuICAgIHRoaXMuZWxIdWRUaW1lci50ZXh0Q29udGVudCA9IGAke219OiR7cyA8IDEwID8gJzAnIDogJyd9JHtzfWA7XG4gICAgdGhpcy5lbEh1ZFRpbWVyLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIHNlY3MgPD0gMTUgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG5cbiAgICB0aGlzLmVsSHVkSW50ZWdyaXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIHRoaXMuaW50ZWdyaXR5KX0lYDtcbiAgICB0aGlzLmVsSHVkSW50ZWdyaXR5UGN0LnRleHRDb250ZW50ID0gYCR7TWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLmludGVncml0eSkpfSVgO1xuICAgIHRoaXMuZWxIdWRJbnRlZ3JpdHlGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIHRoaXMuaW50ZWdyaXR5IDw9IDI1KTtcbiAgICB0aGlzLmVsSHVkSW50ZWdyaXR5RmlsbC5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgdGhpcy5pbnRlZ3JpdHkgPT09IDUwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY092ZXJsYXlWaXNpYmlsaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IGFwcFNoZWxsID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcignLmFwcC1zaGVsbCcpO1xuICAgIGFwcFNoZWxsPy5jbGFzc0xpc3QudG9nZ2xlKCdvbi10aXRsZScsIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmVsRW5kT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ2hpZGRlbicsXG4gICAgICB0aGlzLnNjcmVlbiAhPT0gJ3ZpY3RvcnknICYmIHRoaXMuc2NyZWVuICE9PSAnZ2FtZW92ZXInXG4gICAgKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuZWxFbmRCYWRnZS50ZXh0Q29udGVudCA9ICdBTEwgOCBTSUdOQUxTIERFQ1JZUFRFRCc7XG4gICAgICB0aGlzLmVsRW5kQmFkZ2UuY2xhc3NOYW1lID0gJ292ZXJsYXktYmFkZ2Ugc3VjY2Vzcyc7XG4gICAgICB0aGlzLmVsRW5kVGl0bGUudGV4dENvbnRlbnQgPSAnT1BUSUNBTCBBUlJBWSBBTElHTkVEJztcbiAgICAgIHRoaXMuZWxFbmREZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0V2ZXJ5IHNjcmFtYmxlZCBjdXJ2ZSBoYXMgYmVlbiByZWZsZWN0ZWQgY2xlYW5seSBhY3Jvc3MgeSA9IHggd2l0aCBmdWxsIG9uZS10by1vbmUgbWlycm9yIGludGVncml0eS4nO1xuICAgICAgdGhpcy5lbEVuZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5lbEVuZEJlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5iZXN0U2NvcmUpO1xuICAgICAgdGhpcy5lbEVuZEFjdGlvbkJ0bi50ZXh0Q29udGVudCA9ICdQTEFZIEFHQUlOJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmVsRW5kQmFkZ2UudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmludGVncml0eSA8PSAwID8gJ0NSWVNUQUwgTUlSUk9SIFNIQVRURVJFRCcgOiAnU0lHTkFMIFdJTkRPVyBFWFBJUkVEJztcbiAgICAgIHRoaXMuZWxFbmRCYWRnZS5jbGFzc05hbWUgPSAnb3ZlcmxheS1iYWRnZSBkYW5nZXInO1xuICAgICAgdGhpcy5lbEVuZFRpdGxlLnRleHRDb250ZW50ID0gJ0NBTElCUkFUSU9OIExPU1QnO1xuICAgICAgdGhpcy5lbEVuZERlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmludGVncml0eSA8PSAwXG4gICAgICAgICAgPyAnVG9vIG1hbnkgSG9yaXpvbnRhbCBMaW5lIFRlc3Qgb3IgY29tcG9zaXRpb24gZmFpbHVyZXMgZnJhY3R1cmVkIHRoZSA0NVx1MDBCMCBwcmlzbSBtaXJyb3IuJ1xuICAgICAgICAgIDogJ1RoZSBvcHRpY2FsIHRyYW5zbWlzc2lvbiB3aW5kb3cgY2xvc2VkIGJlZm9yZSB0aGUgaW52ZXJzZSBzaWduYWwgbG9ja2VkIGluLic7XG4gICAgICB0aGlzLmVsRW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmVsRW5kQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmJlc3RTY29yZSk7XG4gICAgICB0aGlzLmVsRW5kQWN0aW9uQnRuLnRleHRDb250ZW50ID0gJ1JFVFJZIExBQic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldFNpZ25hbEJveCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsU2lnSW4udGV4dENvbnRlbnQgPSAneCc7XG4gICAgdGhpcy5lbFNpZ01pZC50ZXh0Q29udGVudCA9ICdmXHUyMDdCXHUwMEI5KHgpJztcbiAgICB0aGlzLmVsU2lnT3V0LnRleHRDb250ZW50ID0gJ2YoZlx1MjA3Qlx1MDBCOSh4KSknO1xuICAgIHRoaXMuZWxTaWduYWxCb3guY2xhc3NMaXN0LnJlbW92ZSgncGFzcycsICdmYWlsJywgJ3NjYW5uaW5nJyk7XG4gIH1cblxuICBwcml2YXRlIHNldEZlZWRiYWNrKG1zZzogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnb2snIHwgJ2Vycm9yJyk6IHZvaWQge1xuICAgIHRoaXMuZWxGZWVkYmFja0Jhbm5lci50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLmVsRmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciAke3RvbmV9YDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRFeHByZXNzaW9uKGV4cHI6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZXhwcmVzc2lvbiA9IGV4cHI7XG4gICAgaWYgKHRoaXMuZWxFeHBySW5wdXQudmFsdWUgIT09IGV4cHIpIHtcbiAgICAgIHRoaXMuZWxFeHBySW5wdXQudmFsdWUgPSBleHByO1xuICAgIH1cbiAgICBpZiAoIWV4cHIudHJpbSgpKSB7XG4gICAgICB0aGlzLmNhbmRpZGF0ZUZuID0gbnVsbDtcbiAgICAgIHRoaXMucGFyc2VFcnJvciA9IG51bGw7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHJlcyA9IHBhcnNlRXhwcmVzc2lvbihleHByKTtcbiAgICAgIHRoaXMuY2FuZGlkYXRlRm4gPSByZXMuZm47XG4gICAgICB0aGlzLnBhcnNlRXJyb3IgPSByZXMuZXJyb3I7XG4gICAgfVxuICAgIHRoaXMuc3luY1N5bnRheFN0YXR1cygpO1xuICB9XG5cbiAgcHVibGljIHNldERvbWFpbihtb2RlOiBEb21haW5Nb2RlLCBib3VuZD86IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZG9tYWluID0ge1xuICAgICAgbW9kZSxcbiAgICAgIGJvdW5kOiBib3VuZCAhPT0gdW5kZWZpbmVkID8gYm91bmQgOiB0aGlzLmRvbWFpbi5ib3VuZCxcbiAgICB9O1xuICAgIHRoaXMuc3luY0RvbWFpbkJ1dHRvbnMoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVGVzdCgpOiBWZXJpZmljYXRpb25SZXN1bHQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnRlc3RBbmltLmFjdGl2ZSkgcmV0dXJuIG51bGw7XG4gICAgbGFiQXVkaW8udW5sb2NrKCk7XG5cbiAgICBjb25zdCByZXN1bHQgPSB2ZXJpZnlJbnZlcnNlQ2FuZGlkYXRlKFxuICAgICAgdGhpcy5jdXJyZW50VGllcixcbiAgICAgIHRoaXMuZXhwcmVzc2lvbixcbiAgICAgIHRoaXMuZG9tYWluXG4gICAgKTtcblxuICAgIGlmIChyZXN1bHQuc3RhZ2UgPT09ICdwYXJzZScpIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlDbGljaygwLjcpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhyZXN1bHQubWVzc2FnZSwgJ2Vycm9yJyk7XG4gICAgICB0aGlzLnN5bmNTeW50YXhTdGF0dXMoKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfVxuXG4gICAgLy8gQmVnaW4gYW5pbWF0ZWQgb3B0aWNhbCB2ZXJpZmljYXRpb24gc3dlZXBcbiAgICBsYWJBdWRpby5wbGF5TGFzZXIoKTtcbiAgICB0aGlzLmVsU2lnbmFsQm94LmNsYXNzTGlzdC5yZW1vdmUoJ3Bhc3MnLCAnZmFpbCcpO1xuICAgIHRoaXMuZWxTaWduYWxCb3guY2xhc3NMaXN0LmFkZCgnc2Nhbm5pbmcnKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKCdSdW5uaW5nIEhvcml6b250YWwgTGluZSBUZXN0ICYgZihmXHUyMDdCXHUwMEI5KHgpKSBzaWduYWwgcHVsc2UuLi4nLCAnbmV1dHJhbCcpO1xuXG4gICAgdGhpcy50ZXN0QW5pbSA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIHBoYXNlOiAnaGx0JyxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgaGx0WTogLXRoaXMuY3VycmVudFRpZXIuZ3JhcGhSYW5nZSxcbiAgICAgIHJlc3VsdCxcbiAgICB9O1xuXG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVUZXN0UGhhc2UocmVzdWx0OiBWZXJpZmljYXRpb25SZXN1bHQpOiB2b2lkIHtcbiAgICBpZiAocmVzdWx0Lm9rKSB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgIHRoaXMubG9ja0dsb3cgPSAxLjA7XG4gICAgICB0aGlzLnN0cmVhaysrO1xuXG4gICAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDQpO1xuICAgICAgY29uc3QgaW50ZWdyaXR5Qm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuaW50ZWdyaXR5ICogMik7XG4gICAgICBjb25zdCBoaW50UGVuYWx0eSA9IHRoaXMuaGludFVzZWRUaGlzVGllciA/IDgwIDogMDtcbiAgICAgIGNvbnN0IHRpZXJQb2ludHMgPSBNYXRoLm1heCgxNTAsIDMwMCArIHRpbWVCb251cyArIGludGVncml0eUJvbnVzICsgdGhpcy5zdHJlYWsgKiA1MCAtIGhpbnRQZW5hbHR5KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gdGllclBvaW50cztcbiAgICAgIHRoaXMucGVyc2lzdEJlc3QoKTtcblxuICAgICAgaWYgKHJlc3VsdC5zYW1wbGUpIHtcbiAgICAgICAgdGhpcy5lbFNpZ0luLnRleHRDb250ZW50ID0gZm9ybWF0TnVtKHJlc3VsdC5zYW1wbGUuaW5wdXRYKTtcbiAgICAgICAgdGhpcy5lbFNpZ01pZC50ZXh0Q29udGVudCA9IGZvcm1hdE51bShyZXN1bHQuc2FtcGxlLm1pZFUpO1xuICAgICAgICB0aGlzLmVsU2lnT3V0LnRleHRDb250ZW50ID0gYCR7Zm9ybWF0TnVtKHJlc3VsdC5zYW1wbGUub3V0cHV0WSl9ID0geGA7XG4gICAgICB9XG4gICAgICB0aGlzLmVsU2lnbmFsQm94LmNsYXNzTGlzdC5yZW1vdmUoJ3NjYW5uaW5nJywgJ2ZhaWwnKTtcbiAgICAgIHRoaXMuZWxTaWduYWxCb3guY2xhc3NMaXN0LmFkZCgncGFzcycpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhgJHtyZXN1bHQubWVzc2FnZX0gKCske3RpZXJQb2ludHN9IFBUUylgLCAnb2snKTtcblxuICAgICAgdGhpcy50ZXN0QW5pbS5waGFzZSA9ICdzdWNjZXNzJztcbiAgICAgIHRoaXMudGVzdEFuaW0ucHJvZ3Jlc3MgPSAwO1xuICAgIH0gZWxzZSB7XG4gICAgICBsYWJBdWRpby5wbGF5U2hhdHRlcigpO1xuICAgICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDQwKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCB0aGlzLmludGVncml0eSAtIDI1KTtcbiAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIDgpO1xuICAgICAgdGhpcy5zaGFrZUFtb3VudCA9IDEuMDtcblxuICAgICAgLy8gU3Bhd24gZ2xvd2luZyBzcGlkZXIgZnJhY3R1cmVzIGFsb25nIHRoZSB5ID0geCBtaXJyb3IgbGluZVxuICAgICAgY29uc3Qgb3JpZ2luID0gMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjU7XG4gICAgICBjb25zdCBuZXdDcmFja3MgPSB0aGlzLnJlbmRlcmVyLnNwYXduRnJhY3R1cmUob3JpZ2luLCAxIC0gb3JpZ2luKTtcbiAgICAgIHRoaXMuZnJhY3R1cmVzLnB1c2goLi4ubmV3Q3JhY2tzKTtcblxuICAgICAgaWYgKHJlc3VsdC5zYW1wbGUpIHtcbiAgICAgICAgdGhpcy5lbFNpZ0luLnRleHRDb250ZW50ID0gZm9ybWF0TnVtKHJlc3VsdC5zYW1wbGUuaW5wdXRYKTtcbiAgICAgICAgdGhpcy5lbFNpZ01pZC50ZXh0Q29udGVudCA9IGZvcm1hdE51bShyZXN1bHQuc2FtcGxlLm1pZFUpO1xuICAgICAgICB0aGlzLmVsU2lnT3V0LnRleHRDb250ZW50ID0gYCR7Zm9ybWF0TnVtKHJlc3VsdC5zYW1wbGUub3V0cHV0WSl9IFx1MjI2MCB4YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxTaWdJbi50ZXh0Q29udGVudCA9ICdITFQnO1xuICAgICAgICB0aGlzLmVsU2lnTWlkLnRleHRDb250ZW50ID0gJzIgSElUUyc7XG4gICAgICAgIHRoaXMuZWxTaWdPdXQudGV4dENvbnRlbnQgPSAnU0hBVFRFUic7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZWxTaWduYWxCb3guY2xhc3NMaXN0LnJlbW92ZSgnc2Nhbm5pbmcnLCAncGFzcycpO1xuICAgICAgdGhpcy5lbFNpZ25hbEJveC5jbGFzc0xpc3QuYWRkKCdmYWlsJyk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKHJlc3VsdC5tZXNzYWdlLCAnZXJyb3InKTtcblxuICAgICAgdGhpcy50ZXN0QW5pbS5waGFzZSA9ICdzaGF0dGVyJztcbiAgICAgIHRoaXMudGVzdEFuaW0ucHJvZ3Jlc3MgPSAwO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0h1ZE51bWJlcnMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGNsYW1wZWREdDtcblxuICAgIC8vIERlY2F5IHNjcmVlbiBzaGFrZSAmIGxvY2sgZ2xvd1xuICAgIGlmICh0aGlzLnNoYWtlQW1vdW50ID4gMCkge1xuICAgICAgdGhpcy5zaGFrZUFtb3VudCA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VBbW91bnQgLSBjbGFtcGVkRHQgKiAyLjgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5sb2NrR2xvdyA+IDAgJiYgIXRoaXMudGVzdEFuaW0uYWN0aXZlKSB7XG4gICAgICB0aGlzLmxvY2tHbG93ID0gTWF0aC5tYXgoMCwgdGhpcy5sb2NrR2xvdyAtIGNsYW1wZWREdCAqIDEuNCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0b3JtIHBhcnRpY2xlc1xuICAgIGNvbnN0IHN0b3JtSW50ZW5zaXR5ID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gMC4yNSA6IHRoaXMuY3VycmVudFRpZXIuc3Rvcm1JbnRlbnNpdHk7XG4gICAgdGhpcy5yZW5kZXJlci51cGRhdGVQYXJ0aWNsZXMoY2xhbXBlZER0LCBzdG9ybUludGVuc2l0eSk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIC8vIENvdW50ZG93biB0aW1lciAocGF1c2VkIGR1cmluZyBjZWxlYnJhdG9yeSBsb2NrLWluKVxuICAgICAgaWYgKCF0aGlzLnRlc3RBbmltLmFjdGl2ZSB8fCB0aGlzLnRlc3RBbmltLnBoYXNlICE9PSAnc3VjY2VzcycpIHtcbiAgICAgICAgdGhpcy50aW1lUmVtYWluaW5nIC09IGNsYW1wZWREdDtcbiAgICAgICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gMDtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEFkdmFuY2Ugb3B0aWNhbCB0ZXN0IGFuaW1hdGlvbiBzdGF0ZSBtYWNoaW5lXG4gICAgICBpZiAodGhpcy50ZXN0QW5pbS5hY3RpdmUgJiYgdGhpcy50ZXN0QW5pbS5yZXN1bHQpIHtcbiAgICAgICAgY29uc3QgcmVzID0gdGhpcy50ZXN0QW5pbS5yZXN1bHQ7XG4gICAgICAgIGlmICh0aGlzLnRlc3RBbmltLnBoYXNlID09PSAnaGx0Jykge1xuICAgICAgICAgIHRoaXMudGVzdEFuaW0ucHJvZ3Jlc3MgKz0gY2xhbXBlZER0ICogMi4yO1xuICAgICAgICAgIGNvbnN0IHIgPSB0aGlzLmN1cnJlbnRUaWVyLmdyYXBoUmFuZ2U7XG4gICAgICAgICAgdGhpcy50ZXN0QW5pbS5obHRZID0gLXIgKyBNYXRoLm1pbigxLCB0aGlzLnRlc3RBbmltLnByb2dyZXNzKSAqIChyICogMik7XG4gICAgICAgICAgaWYgKHRoaXMudGVzdEFuaW0ucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgICAgaWYgKHJlcy5zdGFnZSA9PT0gJ2hsdCcpIHtcbiAgICAgICAgICAgICAgdGhpcy5jb21wbGV0ZVRlc3RQaGFzZShyZXMpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgdGhpcy50ZXN0QW5pbS5waGFzZSA9ICdzaWduYWwnO1xuICAgICAgICAgICAgICB0aGlzLnRlc3RBbmltLnByb2dyZXNzID0gMDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy50ZXN0QW5pbS5waGFzZSA9PT0gJ3NpZ25hbCcpIHtcbiAgICAgICAgICB0aGlzLnRlc3RBbmltLnByb2dyZXNzICs9IGNsYW1wZWREdCAqIDIuMTtcbiAgICAgICAgICBpZiAodGhpcy50ZXN0QW5pbS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgICB0aGlzLmNvbXBsZXRlVGVzdFBoYXNlKHJlcyk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRoaXMudGVzdEFuaW0ucGhhc2UgPT09ICdzdWNjZXNzJykge1xuICAgICAgICAgIHRoaXMudGVzdEFuaW0ucHJvZ3Jlc3MgKz0gY2xhbXBlZER0ICogMC43MjtcbiAgICAgICAgICBpZiAodGhpcy50ZXN0QW5pbS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgICB0aGlzLnRlc3RBbmltLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgICAgaWYgKHRoaXMudGllckluZGV4ICsgMSA+PSBUSUVSUy5sZW5ndGgpIHtcbiAgICAgICAgICAgICAgdGhpcy50cmlnZ2VyVmljdG9yeSgpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgLy8gUmVzdG9yZSBhIGJpdCBvZiBtaXJyb3IgaW50ZWdyaXR5IGJldHdlZW4gdGllcnMgZm9yIHJld2FyZGluZyBwcm9ncmVzc2lvblxuICAgICAgICAgICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5pbnRlZ3JpdHkgKyAyNSk7XG4gICAgICAgICAgICAgIGlmICh0aGlzLmludGVncml0eSA9PT0gMTAwKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5mcmFjdHVyZXMgPSBbXTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB0aGlzLmxvYWRUaWVyKHRoaXMudGllckluZGV4ICsgMSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRoaXMudGVzdEFuaW0ucGhhc2UgPT09ICdzaGF0dGVyJykge1xuICAgICAgICAgIHRoaXMudGVzdEFuaW0ucHJvZ3Jlc3MgKz0gY2xhbXBlZER0ICogMS4xNTtcbiAgICAgICAgICBpZiAodGhpcy50ZXN0QW5pbS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgICB0aGlzLnRlc3RBbmltLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgICAgaWYgKHRoaXMuaW50ZWdyaXR5IDw9IDApIHtcbiAgICAgICAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5zeW5jSHVkTnVtYmVycygpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICB0aWVyOiB0aGlzLmN1cnJlbnRUaWVyLFxuICAgICAgZG9tYWluOiB0aGlzLmRvbWFpbixcbiAgICAgIGNhbmRpZGF0ZUZuOiB0aGlzLmNhbmRpZGF0ZUZuLFxuICAgICAgaW5zcGVjdGlvbjogdGhpcy5pbnNwZWN0aW9uLFxuICAgICAgdGVzdEFuaW06IHRoaXMudGVzdEFuaW0sXG4gICAgICBmcmFjdHVyZXM6IHRoaXMuZnJhY3R1cmVzLFxuICAgICAgc2hha2VBbW91bnQ6IHRoaXMuc2hha2VBbW91bnQsXG4gICAgICBsb2NrR2xvdzogdGhpcy5sb2NrR2xvdyxcbiAgICAgIHRpbWU6IHRoaXMuZWxhcHNlZFRpbWUsXG4gICAgICBpbnRlZ3JpdHk6IHRoaXMuaW50ZWdyaXR5LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB0aGlzLnBlcnNpc3RCZXN0KCk7XG4gICAgbGFiQXVkaW8ucGxheVZpY3RvcnkoKTtcbiAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucGVyc2lzdEJlc3QoKTtcbiAgICBsYWJBdWRpby5wbGF5U2hhdHRlcigpO1xuICAgIHRoaXMuc3luY092ZXJsYXlWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwcml2YXRlIGxvb3Aobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IChub3cgLSB0aGlzLmxhc3RSYWZUaW1lKSAvIDEwMDA7XG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IG5vdztcbiAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGguY2VpbCh0aGlzLmludGVncml0eSAvIDI1KSxcbiAgICAgIGludGVncml0eTogdGhpcy5pbnRlZ3JpdHksXG4gICAgICB0aWVySW5kZXg6IHRoaXMudGllckluZGV4LFxuICAgICAgdGllcklkOiB0aGlzLmN1cnJlbnRUaWVyLmlkLFxuICAgICAgdGllck5hbWU6IHRoaXMuY3VycmVudFRpZXIubmFtZSxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgZXhwcmVzc2lvbjogdGhpcy5leHByZXNzaW9uLFxuICAgICAgZG9tYWluOiB7IC4uLnRoaXMuZG9tYWluIH0sXG4gICAgICBtdXRlZDogbGFiQXVkaW8uaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IHRoaXMuaW5zcGVjdGlvbj8ueCA/PyAwLFxuICAgICAgICB5OiB0aGlzLmluc3BlY3Rpb24/LnkgPz8gMCxcbiAgICAgICAgdGllcjogdGhpcy5jdXJyZW50VGllci5pZCxcbiAgICAgICAgaW50ZWdyaXR5OiB0aGlzLmludGVncml0eSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzZWxmLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHNldEV4cHJlc3Npb24oZXhwcjogc3RyaW5nKSB7XG4gICAgICAgIHNlbGYuc2V0RXhwcmVzc2lvbihleHByKTtcbiAgICAgIH0sXG4gICAgICBzZXREb21haW4obW9kZTogRG9tYWluTW9kZSwgYm91bmQ/OiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZXREb21haW4obW9kZSwgYm91bmQpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJUZXN0KCkge1xuICAgICAgICByZXR1cm4gc2VsZi50cmlnZ2VyVGVzdCgpO1xuICAgICAgfSxcbiAgICAgIHNvbHZlQ3VycmVudFRpZXIoKSB7XG4gICAgICAgIGNvbnN0IHQgPSBzZWxmLmN1cnJlbnRUaWVyO1xuICAgICAgICBzZWxmLnNldERvbWFpbih0LmV4YW1wbGVEb21haW4ubW9kZSwgdC5leGFtcGxlRG9tYWluLmJvdW5kKTtcbiAgICAgICAgc2VsZi5zZXRFeHByZXNzaW9uKHQuZXhhbXBsZUFuc3dlcik7XG4gICAgICAgIHNlbGYudHJpZ2dlclRlc3QoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IEludmVyc2VPcHRpY3NHYW1lKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNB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
