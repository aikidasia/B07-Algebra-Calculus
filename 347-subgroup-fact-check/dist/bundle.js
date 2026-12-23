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
  var NewsroomAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.65,
        muteStorageKey: "subgroup_fact_check_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      const res = await this.manager.load({
        bgm: "assets/audio/newsroom_bgm.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted && !this.manager.isMuted()) {
        this.bgmStarted = true;
        if (this.bgmLoaded) {
          this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
        }
      }
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    getSfxBus() {
      if (this.manager.isMuted()) return null;
      this.manager.unlock();
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out) return null;
      return { ctx, out };
    }
    /** Crisp typewriter / table-cell click */
    playClick() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    /** Satisfying subgroup filter lock-in */
    playFilterLock() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [440, 659.25];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.065;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
    /** Crisp step completion chime */
    playStepPass() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
    /** Gentle editorial error buzz */
    playError() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      [195, 165].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(480, now);
        const t = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.11);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    }
    /** Heavy newsroom rubber-stamp thud + verified shimmer */
    playStamp() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(140, now);
      thud.frequency.exponentialRampToValueAtTime(46, now + 0.14);
      thudGain.gain.setValueAtTime(0.42, now);
      thudGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      thud.connect(thudGain);
      thudGain.connect(out);
      thud.start(now);
      thud.stop(now + 0.18);
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + 0.07 + i * 0.03;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.42);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }
    /** End-of-shift celebratory cadence */
    playShiftComplete() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const melody = [523.25, 659.25, 783.99, 1046.5];
      melody.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.09;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.48);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    }
  };

  // src/cases.ts
  var AUDIT_CASES = [
    {
      id: "coffee-focus",
      desk: "CONSUMER DESK",
      title: "Coffee & Daily Focus",
      sampleNote: "National Adult Productivity Poll (n = 500)",
      draftHeadline: '"Only 31.0% of daily coffee drinkers report high focus!"',
      rewrittenHeadline: "62.0% (\xB13.8%) of daily coffee drinkers report high focus \u2014 a clear majority.",
      verdict: "CORRECTED",
      verdictSummary: "Caught the grand-total trap! The draft divided 155 by all 500 respondents instead of the 250 daily coffee drinkers.",
      conditionalPrompt: "Given that the respondent drinks coffee daily, what percentage report high focus?",
      givenPhrase: "drinks coffee daily",
      targetOutcomePhrase: "High Focus",
      rowHeaderTitle: "Coffee Habit",
      colHeaderTitle: "Focus Rating",
      rowLabels: ["Daily Coffee", "No Daily Coffee"],
      colLabels: ["High Focus", "Mod / Low Focus"],
      counts: [
        [155, 95],
        [65, 185]
      ],
      filterAxis: "row",
      filterIndex: 0,
      targetRow: 0,
      targetCol: 0,
      truePercent: 62,
      trapGrandTotalPercent: 31,
      percentOptions: [
        {
          id: "p-true",
          label: "62.0%",
          value: 62,
          correct: true,
          feedback: "Exact! 155 \xF7 250 = 62.0% within the Daily Coffee row."
        },
        {
          id: "p-grand",
          label: "31.0%",
          value: 31,
          correct: false,
          isGrandTotalTrap: true,
          feedback: "Grand-total trap! 155 \xF7 500 uses all respondents instead of the Daily Coffee total (250)."
        },
        {
          id: "p-rev",
          label: "70.5%",
          value: 70.5,
          correct: false,
          feedback: 'Reversed condition! 155 \xF7 220 assumes "given High Focus" rather than "given Daily Coffee."'
        },
        {
          id: "p-marg",
          label: "44.0%",
          value: 44,
          correct: false,
          feedback: "Marginal rate! 220 \xF7 500 is overall High Focus across everyone."
        }
      ],
      moe: 3.8,
      ciLow: 58.2,
      ciHigh: 65.8,
      thresholdPercent: 50,
      moeQuestion: 'With a \xB13.8% margin of error, is the claim "over 50% of daily coffee drinkers report high focus" supported?',
      moeOptions: [
        {
          id: "m-sup",
          label: "Supported \u2014 interval 58.2% to 65.8% stays entirely above 50%",
          shortLabel: "Supported (58.2%\u201365.8% > 50%)",
          correct: true,
          feedback: "Verified! Even at the lower bound (58.2%), the interval clears 50%."
        },
        {
          id: "m-inc",
          label: "Inconclusive \u2014 interval crosses the 50% threshold",
          shortLabel: "Inconclusive (crosses 50%)",
          correct: false,
          feedback: "Check 62.0% \u2212 3.8% = 58.2%. The entire range sits well above 50%."
        },
        {
          id: "m-ref",
          label: "Refuted \u2014 interval falls below 50%",
          shortLabel: "Refuted (below 50%)",
          correct: false,
          feedback: "Both 58.2% and 65.8% are above 50%, so the majority claim holds."
        }
      ]
    },
    {
      id: "screen-sleep",
      desk: "PUBLIC HEALTH",
      title: "Bedtime Screens & Sleep",
      sampleNote: "Metro Sleep Hygiene Survey (n = 440)",
      draftHeadline: '"38.2% of bedtime screen users wake up fatigued."',
      rewrittenHeadline: "70.0% (\xB14.2%) of bedtime screen users report waking up fatigued.",
      verdict: "CORRECTED",
      verdictSummary: "Fixed denominator error! Dividing 168 by the column total (240) reveals 70.0% \u2014 nearly double the draft claim.",
      conditionalPrompt: "Given that a respondent uses a screen before bed, what percentage wake up fatigued?",
      givenPhrase: "uses a screen before bed",
      targetOutcomePhrase: "Fatigued (<7 hrs)",
      rowHeaderTitle: "Sleep Quality",
      colHeaderTitle: "Bedtime Screen",
      rowLabels: ["Rested (7+ hrs)", "Fatigued (<7 hrs)"],
      colLabels: ["Screen Before Bed", "No Screen"],
      counts: [
        [72, 138],
        [168, 62]
      ],
      filterAxis: "col",
      filterIndex: 0,
      targetRow: 1,
      targetCol: 0,
      truePercent: 70,
      trapGrandTotalPercent: 38.2,
      percentOptions: [
        {
          id: "p-grand",
          label: "38.2%",
          value: 38.2,
          correct: false,
          isGrandTotalTrap: true,
          feedback: "Grand-total trap! 168 \xF7 440 divides by everyone instead of Screen Before Bed users (240)."
        },
        {
          id: "p-true",
          label: "70.0%",
          value: 70,
          correct: true,
          feedback: "Spot on! 168 \xF7 240 = 70.0% of bedtime screen users."
        },
        {
          id: "p-rev",
          label: "73.0%",
          value: 73,
          correct: false,
          feedback: "Wrong axis! 168 \xF7 230 conditions on Fatigued respondents rather than Screen Before Bed."
        },
        {
          id: "p-marg",
          label: "52.3%",
          value: 52.3,
          correct: false,
          feedback: "That is 230 \xF7 440, the overall fatigue rate for the whole sample."
        }
      ],
      moe: 4.2,
      ciLow: 65.8,
      ciHigh: 74.2,
      thresholdPercent: null,
      moeQuestion: "The survey reports a \xB14.2% margin of error. Select the valid 95% confidence interval for 70.0%:",
      moeOptions: [
        {
          id: "m-half",
          label: "67.9% \u2013 72.1%  (\xB12.1%)",
          shortLabel: "67.9% \u2013 72.1%",
          correct: false,
          feedback: "Do not halve the margin of error \u2014 add and subtract the full 4.2% from 70.0%."
        },
        {
          id: "m-true",
          label: "65.8% \u2013 74.2%  (70.0% \xB1 4.2%)",
          shortLabel: "65.8% \u2013 74.2%",
          correct: true,
          feedback: "Correct! 70.0 \u2212 4.2 = 65.8% and 70.0 + 4.2 = 74.2%."
        },
        {
          id: "m-dbl",
          label: "61.6% \u2013 78.4%  (\xB18.4%)",
          shortLabel: "61.6% \u2013 78.4%",
          correct: false,
          feedback: "That doubled the margin of error. Use \xB14.2% once in each direction."
        },
        {
          id: "m-trap",
          label: "34.0% \u2013 42.4%  (38.2% \xB1 4.2%)",
          shortLabel: "34.0% \u2013 42.4%",
          correct: false,
          feedback: "That centers on the flawed grand-total percentage (38.2%) instead of 70.0%."
        }
      ]
    },
    {
      id: "vaccine-recovery",
      desk: "MEDICAL DESK",
      title: "Flu Shot & Fast Recovery",
      sampleNote: "Clinic Recovery Cohort (n = 500)",
      draftHeadline: '"55.0% of vaccinated patients recover under 4 days \u2014 proving a strict majority!"',
      rewrittenHeadline: "55.0% (\xB16.0%) of vaccinated patients recovered under 4 days \u2014 too close to call a strict majority.",
      verdict: "CORRECTED",
      verdictSummary: 'The percentage (55.0%) was right, but the \xB16.0% margin of error dips to 49.0% \u2014 crossing 50%, so "strict majority" is overclaimed.',
      conditionalPrompt: "Given that a patient was vaccinated, what percentage recovered in under 4 days?",
      givenPhrase: "was vaccinated",
      targetOutcomePhrase: "Under 4 Days",
      rowHeaderTitle: "Flu Vaccine",
      colHeaderTitle: "Recovery Time",
      rowLabels: ["Vaccinated", "Unvaccinated"],
      colLabels: ["Under 4 Days", "4+ Days"],
      counts: [
        [165, 135],
        [70, 130]
      ],
      filterAxis: "row",
      filterIndex: 0,
      targetRow: 0,
      targetCol: 0,
      truePercent: 55,
      trapGrandTotalPercent: 33,
      percentOptions: [
        {
          id: "p-grand",
          label: "33.0%",
          value: 33,
          correct: false,
          isGrandTotalTrap: true,
          feedback: "Grand-total trap! 165 \xF7 500 divides by all patients instead of the 300 vaccinated patients."
        },
        {
          id: "p-rev",
          label: "70.2%",
          value: 70.2,
          correct: false,
          feedback: "Reversed condition! 165 \xF7 235 uses the Under 4 Days column total instead of Vaccinated."
        },
        {
          id: "p-true",
          label: "55.0%",
          value: 55,
          correct: true,
          feedback: "Correct! 165 \xF7 300 = 55.0% of vaccinated patients."
        },
        {
          id: "p-marg",
          label: "47.0%",
          value: 47,
          correct: false,
          feedback: "Marginal rate! 235 \xF7 500 mixes vaccinated and unvaccinated patients together."
        }
      ],
      moe: 6,
      ciLow: 49,
      ciHigh: 61,
      thresholdPercent: 50,
      moeQuestion: 'With a \xB16.0% margin of error, can the headline claim "proving a strict majority (over 50%)"?',
      moeOptions: [
        {
          id: "m-sup",
          label: "Supported \u2014 55.0% is clearly above 50%",
          shortLabel: "Supported (55% > 50%)",
          correct: false,
          feedback: "Watch the lower bound! 55.0% \u2212 6.0% = 49.0%, which dips below 50%."
        },
        {
          id: "m-inc",
          label: "Inconclusive \u2014 interval 49.0% to 61.0% crosses 50%",
          shortLabel: "Inconclusive (49%\u201361% crosses 50%)",
          correct: true,
          feedback: "Sharp editorial catch! Because 49.0% is inside the interval, a majority is not guaranteed."
        },
        {
          id: "m-ref",
          label: "Refuted \u2014 the true value must be below 50%",
          shortLabel: "Refuted (below 50%)",
          correct: false,
          feedback: "Crossing 50% means inconclusive, not refuted \u2014 values up to 61.0% remain plausible."
        }
      ]
    },
    {
      id: "remote-burnout",
      desk: "WORKPLACE DESK",
      title: "Remote Work & Burnout",
      sampleNote: "Tech & Finance Staff Audit (n = 420)",
      draftHeadline: '"64.0% of high-burnout workers are in-office staff."',
      rewrittenHeadline: "VERIFIED: 64.0% (\xB14.5%) of high-burnout workers are in-office staff.",
      verdict: "VERIFIED",
      verdictSummary: "Clean reporting! The draft used the true High Burnout column denominator (200) and stayed well above the 55% benchmark.",
      conditionalPrompt: "Given that a worker reports high burnout, what percentage work in-office?",
      givenPhrase: "reports high burnout",
      targetOutcomePhrase: "In-Office",
      rowHeaderTitle: "Work Mode",
      colHeaderTitle: "Burnout Level",
      rowLabels: ["Fully Remote", "In-Office"],
      colLabels: ["Low Burnout", "High Burnout"],
      counts: [
        [108, 72],
        [112, 128]
      ],
      filterAxis: "col",
      filterIndex: 1,
      targetRow: 1,
      targetCol: 1,
      truePercent: 64,
      trapGrandTotalPercent: 30.5,
      percentOptions: [
        {
          id: "p-rev",
          label: "53.3%",
          value: 53.3,
          correct: false,
          feedback: "Reversed condition! 128 \xF7 240 is P(High Burnout | In-Office), not P(In-Office | High Burnout)."
        },
        {
          id: "p-true",
          label: "64.0%",
          value: 64,
          correct: true,
          feedback: "Verified! 128 \xF7 200 = 64.0% of the High Burnout column."
        },
        {
          id: "p-grand",
          label: "30.5%",
          value: 30.5,
          correct: false,
          isGrandTotalTrap: true,
          feedback: "Grand-total trap! 128 \xF7 420 divides by all workers instead of the 200 High Burnout workers."
        },
        {
          id: "p-marg",
          label: "47.6%",
          value: 47.6,
          correct: false,
          feedback: "That is 200 \xF7 420, the share of all workers reporting high burnout."
        }
      ],
      moe: 4.5,
      ciLow: 59.5,
      ciHigh: 68.5,
      thresholdPercent: 55,
      moeQuestion: 'With a \xB14.5% margin of error, is the editor note "over 55% of high-burnout workers are in-office" supported?',
      moeOptions: [
        {
          id: "m-sup",
          label: "Supported \u2014 interval 59.5% to 68.5% is entirely above 55%",
          shortLabel: "Supported (59.5%\u201368.5% > 55%)",
          correct: true,
          feedback: "Confirmed! The lower bound (59.5%) clears 55%, so the headline passes fact-check."
        },
        {
          id: "m-inc",
          label: "Inconclusive \u2014 interval crosses 55%",
          shortLabel: "Inconclusive (crosses 55%)",
          correct: false,
          feedback: "64.0% \u2212 4.5% = 59.5%, which stays comfortably above 55%."
        },
        {
          id: "m-ref",
          label: "Refuted \u2014 below 55%",
          shortLabel: "Refuted (below 55%)",
          correct: false,
          feedback: "Both bounds (59.5% and 68.5%) are above 55%."
        }
      ]
    },
    {
      id: "transit-commute",
      desk: "METRO DESK",
      title: "Transit & Commute Mood",
      sampleNote: "City Commuter Pulse (n = 600)",
      draftHeadline: '"Just 24.0% of rail/bus commuters say they are satisfied."',
      rewrittenHeadline: "60.0% (\xB13.5%) of rail/bus commuters report commute satisfaction.",
      verdict: "CORRECTED",
      verdictSummary: "Major distortion prevented! Dividing 144 by 600 shrank 60.0% down to 24.0% by including solo car drivers in the denominator.",
      conditionalPrompt: "Given that a commuter rides rail or bus, what percentage are satisfied?",
      givenPhrase: "rides rail or bus",
      targetOutcomePhrase: "Satisfied",
      rowHeaderTitle: "Primary Mode",
      colHeaderTitle: "Commute Rating",
      rowLabels: ["Rail / Bus", "Solo Car"],
      colLabels: ["Satisfied", "Dissatisfied"],
      counts: [
        [144, 96],
        [126, 234]
      ],
      filterAxis: "row",
      filterIndex: 0,
      targetRow: 0,
      targetCol: 0,
      truePercent: 60,
      trapGrandTotalPercent: 24,
      percentOptions: [
        {
          id: "p-grand",
          label: "24.0%",
          value: 24,
          correct: false,
          isGrandTotalTrap: true,
          feedback: "Grand-total trap! 144 \xF7 600 divides by every commuter instead of the 240 Rail/Bus riders."
        },
        {
          id: "p-marg",
          label: "45.0%",
          value: 45,
          correct: false,
          feedback: "Marginal rate! 270 \xF7 600 combines Rail/Bus and Solo Car commuters."
        },
        {
          id: "p-rev",
          label: "53.3%",
          value: 53.3,
          correct: false,
          feedback: "Reversed condition! 144 \xF7 270 conditions on Satisfied commuters, not Rail/Bus riders."
        },
        {
          id: "p-true",
          label: "60.0%",
          value: 60,
          correct: true,
          feedback: "Nailed it! 144 \xF7 240 = 60.0% of rail/bus commuters."
        }
      ],
      moe: 3.5,
      ciLow: 56.5,
      ciHigh: 63.5,
      thresholdPercent: null,
      moeQuestion: "With a \xB13.5% margin of error, select the valid confidence interval around 60.0%:",
      moeOptions: [
        {
          id: "m-true",
          label: "56.5% \u2013 63.5%  (60.0% \xB1 3.5%)",
          shortLabel: "56.5% \u2013 63.5%",
          correct: true,
          feedback: "Exact! 60.0 \u2212 3.5 = 56.5% and 60.0 + 3.5 = 63.5%."
        },
        {
          id: "m-half",
          label: "58.3% \u2013 61.8%  (\xB11.75%)",
          shortLabel: "58.3% \u2013 61.8%",
          correct: false,
          feedback: "Apply the full \xB13.5% in both directions rather than splitting it in half."
        },
        {
          id: "m-dbl",
          label: "53.0% \u2013 67.0%  (\xB17.0%)",
          shortLabel: "53.0% \u2013 67.0%",
          correct: false,
          feedback: "That is twice the stated margin of error (\xB17.0% instead of \xB13.5%)."
        },
        {
          id: "m-trap",
          label: "20.5% \u2013 27.5%  (24.0% \xB1 3.5%)",
          shortLabel: "20.5% \u2013 27.5%",
          correct: false,
          feedback: "That centers on the incorrect 24.0% grand-total figure."
        }
      ]
    },
    {
      id: "youth-hydration",
      desk: "SPORTS SCIENCE",
      title: "Youth Sports & Hydration",
      sampleNote: "Regional Track Meet Study (n = 400)",
      draftHeadline: '"Over half (52.8%) of cramp-free athletes use electrolyte bottles \u2014 case closed!"',
      rewrittenHeadline: "52.8% (\xB14.4%) of cramp-free athletes used electrolyte bottles \u2014 not statistically above 50%.",
      verdict: "CORRECTED",
      verdictSummary: 'Statistically sharp! 132 \xF7 250 = 52.8%, but \xB14.4% spans 48.4%\u201357.2%, so "definitely over half" is inconclusive.',
      conditionalPrompt: "Given that an athlete had no cramps, what percentage used an electrolyte bottle?",
      givenPhrase: "had no cramps",
      targetOutcomePhrase: "Electrolyte Bottle",
      rowHeaderTitle: "Hydration Plan",
      colHeaderTitle: "Cramp Incidence",
      rowLabels: ["Electrolyte Bottle", "Water Only"],
      colLabels: ["No Cramps", "Had Cramps"],
      counts: [
        [132, 48],
        [118, 102]
      ],
      filterAxis: "col",
      filterIndex: 0,
      targetRow: 0,
      targetCol: 0,
      truePercent: 52.8,
      trapGrandTotalPercent: 33,
      percentOptions: [
        {
          id: "p-true",
          label: "52.8%",
          value: 52.8,
          correct: true,
          feedback: "Exact! 132 \xF7 250 = 52.8% of the No Cramps column."
        },
        {
          id: "p-grand",
          label: "33.0%",
          value: 33,
          correct: false,
          isGrandTotalTrap: true,
          feedback: "Grand-total trap! 132 \xF7 400 divides by all athletes instead of the 250 cramp-free athletes."
        },
        {
          id: "p-rev",
          label: "73.3%",
          value: 73.3,
          correct: false,
          feedback: "Reversed condition! 132 \xF7 180 is P(No Cramps | Electrolyte), not P(Electrolyte | No Cramps)."
        },
        {
          id: "p-marg",
          label: "45.0%",
          value: 45,
          correct: false,
          feedback: "That is 180 \xF7 400, the overall share of athletes using electrolyte bottles."
        }
      ],
      moe: 4.4,
      ciLow: 48.4,
      ciHigh: 57.2,
      thresholdPercent: 50,
      moeQuestion: 'With a \xB14.4% margin of error, is "definitely over half (50%)" supported by the data?',
      moeOptions: [
        {
          id: "m-sup",
          label: "Supported \u2014 52.8% is above 50%",
          shortLabel: "Supported (52.8% > 50%)",
          correct: false,
          feedback: 'Check 52.8% \u2212 4.4% = 48.4%. Because it dips below 50%, we cannot claim "definitely over half."'
        },
        {
          id: "m-inc",
          label: "Inconclusive \u2014 interval 48.4% to 57.2% crosses 50%",
          shortLabel: "Inconclusive (48.4%\u201357.2% crosses 50%)",
          correct: true,
          feedback: "Great catch! When a confidence interval straddles 50%, the majority claim is statistically inconclusive."
        },
        {
          id: "m-ref",
          label: "Refuted \u2014 fewer than half use electrolyte bottles",
          shortLabel: "Refuted (below 50%)",
          correct: false,
          feedback: "Values up to 57.2% are still plausible, so the claim is inconclusive rather than refuted."
        }
      ]
    }
  ];
  function getTableTotals(c) {
    const rowTotals = [
      c.counts[0][0] + c.counts[0][1],
      c.counts[1][0] + c.counts[1][1]
    ];
    const colTotals = [
      c.counts[0][0] + c.counts[1][0],
      c.counts[0][1] + c.counts[1][1]
    ];
    const grandTotal = rowTotals[0] + rowTotals[1];
    const subgroupTotal = c.filterAxis === "row" ? rowTotals[c.filterIndex] : colTotals[c.filterIndex];
    const numerator = c.counts[c.targetRow][c.targetCol];
    return { rowTotals, colTotals, grandTotal, subgroupTotal, numerator };
  }

  // src/chartCanvas.ts
  var EditorialBackdrop = class {
    canvas;
    ctx;
    width = 1;
    height = 1;
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for backdrop");
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(1, rect.width || window.innerWidth);
      this.height = Math.max(1, rect.height || window.innerHeight);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    tick(dt) {
      this.time += dt;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      const spacing = 32;
      ctx.fillStyle = "rgba(19, 34, 56, 0.055)";
      for (let x = spacing * 0.5; x < this.width; x += spacing) {
        for (let y = spacing * 0.5; y < this.height; y += spacing) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
      ctx.save();
      ctx.strokeStyle = "rgba(13, 122, 114, 0.08)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const baseY = this.height * 0.86;
      const stepX = Math.max(24, this.width / 28);
      for (let x = 0; x <= this.width + stepX; x += stepX) {
        const wave = Math.sin(x * 8e-3 + this.time * 0.45) * 14 + Math.cos(x * 0.017 - this.time * 0.3) * 7;
        const y = baseY + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(217, 119, 6, 0.065)";
      ctx.beginPath();
      const baseY2 = this.height * 0.91;
      for (let x = 0; x <= this.width + stepX; x += stepX) {
        const wave = Math.cos(x * 0.01 - this.time * 0.35) * 10 + Math.sin(x * 0.02 + this.time * 0.25) * 5;
        const y = baseY2 + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };
  var AuditChartRenderer = class {
    canvas;
    ctx;
    width = 320;
    height = 160;
    anim = {
      trueBar: 0,
      trapBar: 0,
      ciReveal: 0,
      pulse: 0
    };
    currentCase = null;
    currentStep = "filter";
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for chart");
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(200, rect.width || 320);
      this.height = Math.max(112, rect.height || 150);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setCaseState(auditCase, step, resetBars = false) {
      this.currentCase = auditCase;
      this.currentStep = step;
      if (resetBars) {
        this.anim.trueBar = 0;
        this.anim.trapBar = 0;
        this.anim.ciReveal = 0;
      }
    }
    tick(dt) {
      this.anim.pulse += dt * 3;
      const c = this.currentCase;
      if (!c) return;
      const showBars = this.currentStep === "moe" || this.currentStep === "verdict";
      const showCi = this.currentStep === "moe" || this.currentStep === "verdict";
      const targetTrue = showBars ? c.truePercent : this.currentStep === "percent" ? 12 : 4;
      const targetTrap = showBars ? c.trapGrandTotalPercent : this.currentStep === "percent" ? 8 : 4;
      const targetCi = showCi ? 1 : 0;
      const speed = Math.min(1, dt * 7.5);
      this.anim.trueBar += (targetTrue - this.anim.trueBar) * speed;
      this.anim.trapBar += (targetTrap - this.anim.trapBar) * speed;
      this.anim.ciReveal += (targetCi - this.anim.ciReveal) * speed;
      this.render(c);
    }
    render(c) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      const padX = 14;
      const innerW = w - padX * 2;
      const isCompact = h < 135;
      ctx.fillStyle = "#FAF8F3";
      ctx.fillRect(0, 0, w, h);
      const barAreaTop = isCompact ? 18 : 22;
      const barAreaBottom = isCompact ? h * 0.56 : h * 0.55;
      for (let pct = 0; pct <= 100; pct += 25) {
        const gx = padX + pct / 100 * innerW;
        ctx.strokeStyle = pct === 50 ? "rgba(19, 34, 56, 0.22)" : "rgba(19, 34, 56, 0.08)";
        ctx.lineWidth = pct === 50 ? 1.2 : 1;
        ctx.beginPath();
        ctx.moveTo(gx, barAreaTop - 4);
        ctx.lineTo(gx, barAreaBottom);
        ctx.stroke();
      }
      ctx.font = `700 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillStyle = "#475569";
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      const showSolved = this.currentStep === "moe" || this.currentStep === "verdict";
      ctx.fillText(
        showSolved ? "LIVE CHART: TRUE CONDITIONAL vs. GRAND-TOTAL TRAP" : "LIVE CHART: LOCK SUBGROUP & SOLVE %",
        padX,
        5
      );
      const barH = isCompact ? 16 : 20;
      const barGap = isCompact ? 8 : 10;
      const y1 = barAreaTop + 4;
      const y2 = y1 + barH + barGap;
      this.drawBar(
        padX,
        y1,
        innerW,
        barH,
        this.anim.trueBar,
        showSolved ? "#0D7A72" : "#94A3B8",
        showSolved ? `Conditional: ${c.truePercent.toFixed(1)}%` : "Conditional: --.-%",
        isCompact
      );
      this.drawBar(
        padX,
        y2,
        innerW,
        barH,
        this.anim.trapBar,
        showSolved ? "#DC2626" : "#CBD5E1",
        showSolved ? `Grand-Total Trap: ${c.trapGrandTotalPercent.toFixed(1)}%` : "Grand-Total Trap: --.-%",
        isCompact
      );
      const ciTop = barAreaBottom + (isCompact ? 10 : 14);
      const trackY = ciTop + (isCompact ? 18 : 22);
      ctx.font = `700 ${isCompact ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillStyle = "#132238";
      ctx.textAlign = "left";
      ctx.fillText(
        showSolved ? `95% CI (\xB1${c.moe.toFixed(1)}%): ${c.ciLow.toFixed(1)}% \u2013 ${c.ciHigh.toFixed(1)}%` : "95% CONFIDENCE INTERVAL: AWAITING STEP 2",
        padX,
        ciTop
      );
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(padX, trackY);
      ctx.lineTo(padX + innerW, trackY);
      ctx.stroke();
      ctx.font = `400 ${isCompact ? 9 : 10}px "Space Mono", monospace`;
      ctx.fillStyle = "#64748B";
      ctx.textAlign = "center";
      for (const tick of [0, 25, 50, 75, 100]) {
        const tx = padX + tick / 100 * innerW;
        ctx.fillText(`${tick}%`, tx, trackY + 7);
      }
      if (c.thresholdPercent !== null) {
        const threshX = padX + c.thresholdPercent / 100 * innerW;
        ctx.save();
        ctx.strokeStyle = "#D97706";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(threshX, trackY - 12);
        ctx.lineTo(threshX, trackY + 8);
        ctx.stroke();
        ctx.restore();
      }
      if (this.anim.ciReveal > 0.03) {
        const center = c.truePercent;
        const halfSpan = c.moe * this.anim.ciReveal;
        const xLow = padX + (center - halfSpan) / 100 * innerW;
        const xHigh = padX + (center + halfSpan) / 100 * innerW;
        const xMid = padX + center / 100 * innerW;
        const crosses = c.thresholdPercent !== null && c.ciLow <= c.thresholdPercent && c.ciHigh >= c.thresholdPercent;
        ctx.fillStyle = crosses ? "rgba(217, 119, 6, 0.25)" : "rgba(13, 122, 114, 0.24)";
        ctx.fillRect(xLow, trackY - 7, Math.max(2, xHigh - xLow), 14);
        ctx.strokeStyle = crosses ? "#B45309" : "#0D7A72";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(xLow, trackY);
        ctx.lineTo(xHigh, trackY);
        ctx.moveTo(xLow, trackY - 7);
        ctx.lineTo(xLow, trackY + 7);
        ctx.moveTo(xHigh, trackY - 7);
        ctx.lineTo(xHigh, trackY + 7);
        ctx.stroke();
        ctx.fillStyle = "#132238";
        ctx.beginPath();
        ctx.arc(xMid, trackY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawBar(x, y, maxW, h, pct, color, label, compact) {
      const ctx = this.ctx;
      ctx.fillStyle = "#EAE6DC";
      ctx.fillRect(x, y, maxW, h);
      const fillW = Math.max(0, Math.min(maxW, pct / 100 * maxW));
      ctx.fillStyle = color;
      ctx.fillRect(x, y, fillW, h);
      ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
      ctx.textBaseline = "middle";
      const textW = ctx.measureText(label).width;
      if (fillW > textW + 14) {
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "left";
        ctx.fillText(label, x + 7, y + h / 2);
      } else {
        ctx.fillStyle = "#132238";
        ctx.textAlign = "left";
        ctx.fillText(label, x + fillW + 6, y + h / 2);
      }
    }
  };

  // src/main.ts
  var STORAGE_KEY = "subgroup_fact_check_records_v1";
  var DEFAULT_RECORDS = {
    bestScore: 0,
    bestAccuracy: 0,
    shiftsCompleted: 0
  };
  function computeRank(accuracy) {
    if (accuracy >= 92) return "CHIEF DATA EDITOR";
    if (accuracy >= 78) return "SENIOR FACT-CHECKER";
    if (accuracy >= 60) return "COPY DESK ANALYST";
    return "JUNIOR NEWSROOM INTERN";
  }
  var SubgroupFactCheckApp = class {
    audio = new NewsroomAudio();
    backdrop;
    chart;
    records = { ...DEFAULT_RECORDS };
    wrongIds = /* @__PURE__ */ new Set();
    rafId = 0;
    lastTimestamp = 0;
    state = {
      screen: "title",
      score: 0,
      lives: 3,
      streak: 0,
      bestStreak: 0,
      caseIndex: 0,
      totalCases: AUDIT_CASES.length,
      step: "filter",
      correctSteps: 0,
      totalAttempts: 0,
      mistakesOnCurrentStep: 0,
      casesAudited: 0,
      casesClean: 0,
      muted: false,
      paused: false,
      elapsedSeconds: 0,
      player: {
        x: 0,
        y: 0,
        rank: "COPY DESK ANALYST"
      }
    };
    // DOM refs
    titleScreen = document.getElementById("title-screen");
    gameScreen = document.getElementById("game-screen");
    summaryScreen = document.getElementById("summary-screen");
    bestRecordEl = document.getElementById("best-record");
    hudCase = document.getElementById("hud-case");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudAcc = document.getElementById("hud-acc");
    btnMute = document.getElementById("btn-mute");
    caseDesk = document.getElementById("case-desk");
    caseSample = document.getElementById("case-sample");
    headlineText = document.getElementById("headline-text");
    verdictStamp = document.getElementById("verdict-stamp");
    promptText = document.getElementById("prompt-text");
    filterStatus = document.getElementById("filter-status");
    freqTable = document.getElementById("freq-table");
    feedbackBar = document.getElementById("feedback-bar");
    auditActionArea = document.getElementById("audit-action-area");
    stepPill1 = document.getElementById("step-pill-1");
    stepPill2 = document.getElementById("step-pill-2");
    stepPill3 = document.getElementById("step-pill-3");
    sumRank = document.getElementById("summary-rank");
    sumSub = document.getElementById("summary-sub");
    sumCases = document.getElementById("sum-cases");
    sumAcc = document.getElementById("sum-acc");
    sumScore = document.getElementById("sum-score");
    sumBest = document.getElementById("sum-best");
    constructor() {
      const bgCanvas = document.getElementById("bg-canvas");
      const chartCanvas = document.getElementById("chart-canvas");
      this.backdrop = new EditorialBackdrop(bgCanvas);
      this.chart = new AuditChartRenderer(chartCanvas);
      this.bindEvents();
      this.exposeWindowHandle();
      void this.initAsync();
      this.startLoop();
    }
    async initAsync() {
      await Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        this.audio.preload(),
        this.hydrateRecords()
      ]);
      this.state.muted = this.audio.isMuted();
      this.updateMuteButton();
      this.renderBestRecordLine();
      this.backdrop.resize();
      this.chart.resize();
    }
    async hydrateRecords() {
      const loaded = await loadState(STORAGE_KEY, DEFAULT_RECORDS);
      if (loaded && typeof loaded === "object") {
        this.records = {
          bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
          bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
          shiftsCompleted: Number.isFinite(loaded.shiftsCompleted) ? loaded.shiftsCompleted : 0
        };
      }
    }
    renderBestRecordLine() {
      if (this.records.shiftsCompleted > 0) {
        this.bestRecordEl.textContent = `Best Score: ${this.records.bestScore} \u2022 Best Accuracy: ${this.records.bestAccuracy}% \u2022 ${AUDIT_CASES.length} Cases`;
      } else {
        this.bestRecordEl.textContent = `${AUDIT_CASES.length} Survey Cases \u2022 Newsroom Shift Ready`;
      }
    }
    bindEvents() {
      const btnStart = document.getElementById("btn-start");
      const btnReplay = document.getElementById("btn-replay");
      btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startShift();
      });
      btnReplay.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startShift();
      });
      this.btnMute.addEventListener("click", () => {
        this.state.muted = this.audio.toggleMute();
        this.updateMuteButton();
      });
      window.addEventListener("resize", () => {
        this.backdrop.resize();
        this.chart.resize();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.state.muted = this.audio.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.startShift();
          return;
        }
        if (this.state.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.startShift();
          return;
        }
        if (this.state.screen !== "playing") return;
        const c = this.getCurrentCase();
        if (this.state.step === "verdict" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.nextCase();
          return;
        }
        if (this.state.step === "percent") {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < c.percentOptions.length) {
            this.selectPercent(c.percentOptions[idx].id);
          }
        } else if (this.state.step === "moe") {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < c.moeOptions.length) {
            this.selectMoe(c.moeOptions[idx].id);
          }
        }
      });
    }
    exposeWindowHandle() {
      const handle = {
        state: this.state,
        sim: (seconds) => {
          const dt = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
          const stepSize = 1 / 60;
          let rem = dt;
          while (rem > 0) {
            const slice = Math.min(stepSize, rem);
            this.tick(slice);
            rem -= slice;
          }
        },
        pause: () => {
          this.state.paused = true;
        },
        resume: () => {
          this.state.paused = false;
        },
        startShift: () => this.startShift(),
        selectFilter: (axis, index) => this.selectFilter(axis, index),
        selectPercent: (optionId) => this.selectPercent(optionId),
        selectMoe: (optionId) => this.selectMoe(optionId),
        nextCase: () => this.nextCase()
      };
      window.game = handle;
    }
    startLoop() {
      const frame = (ts) => {
        if (!this.lastTimestamp) this.lastTimestamp = ts;
        const dt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1e3));
        this.lastTimestamp = ts;
        if (!this.state.paused) {
          this.tick(dt);
        }
        this.rafId = requestAnimationFrame(frame);
      };
      this.rafId = requestAnimationFrame(frame);
    }
    tick(dt) {
      this.state.elapsedSeconds += dt;
      this.backdrop.tick(dt);
      if (this.state.screen === "playing") {
        this.chart.tick(dt);
      }
    }
    updateMuteButton() {
      this.btnMute.textContent = this.state.muted ? "MUTED" : "SFX ON";
    }
    getCurrentCase() {
      return AUDIT_CASES[Math.min(this.state.caseIndex, AUDIT_CASES.length - 1)];
    }
    getAccuracy() {
      if (this.state.totalAttempts === 0) return 100;
      return Math.round(this.state.correctSteps / this.state.totalAttempts * 100);
    }
    updateHud() {
      this.hudCase.textContent = `CASE ${this.state.caseIndex + 1} / ${AUDIT_CASES.length}`;
      this.hudScore.textContent = String(this.state.score);
      this.hudStreak.textContent = String(this.state.streak);
      const acc = this.getAccuracy();
      this.hudAcc.textContent = `${acc}%`;
      this.state.player.rank = computeRank(acc);
    }
    setFeedback(message, tone) {
      this.feedbackBar.textContent = message;
      this.feedbackBar.classList.remove("is-error", "is-success");
      if (tone === "error") this.feedbackBar.classList.add("is-error");
      if (tone === "success") this.feedbackBar.classList.add("is-success");
    }
    startShift() {
      this.state.screen = "playing";
      this.state.score = 0;
      this.state.lives = 3;
      this.state.streak = 0;
      this.state.bestStreak = 0;
      this.state.caseIndex = 0;
      this.state.step = "filter";
      this.state.correctSteps = 0;
      this.state.totalAttempts = 0;
      this.state.mistakesOnCurrentStep = 0;
      this.state.casesAudited = 0;
      this.state.casesClean = 0;
      this.wrongIds.clear();
      this.titleScreen.classList.add("hidden");
      this.summaryScreen.classList.add("hidden");
      this.gameScreen.classList.remove("hidden");
      this.loadCase(0);
      requestAnimationFrame(() => {
        this.chart.resize();
        this.backdrop.resize();
      });
    }
    loadCase(index) {
      this.state.caseIndex = index;
      this.state.step = "filter";
      this.state.mistakesOnCurrentStep = 0;
      this.wrongIds.clear();
      const c = this.getCurrentCase();
      this.caseDesk.textContent = c.desk;
      this.caseSample.textContent = c.sampleNote;
      this.headlineText.textContent = c.draftHeadline;
      this.headlineText.classList.remove("corrected");
      this.verdictStamp.classList.add("hidden");
      this.verdictStamp.classList.remove("verified");
      this.promptText.textContent = c.conditionalPrompt;
      this.chart.setCaseState(c, "filter", true);
      this.setFeedback(
        `Step 1: Click the exact row or column header for "${c.givenPhrase}" to isolate the true denominator.`,
        "neutral"
      );
      this.updateHud();
      this.renderStepPills();
      this.renderTable();
      this.renderActionPanel();
    }
    renderStepPills() {
      const step = this.state.step;
      const setPill = (el, status) => {
        el.classList.remove("active", "done");
        if (status !== "idle") el.classList.add(status);
      };
      setPill(this.stepPill1, step === "filter" ? "active" : "done");
      setPill(
        this.stepPill2,
        step === "filter" ? "idle" : step === "percent" ? "active" : "done"
      );
      setPill(
        this.stepPill3,
        step === "moe" ? "active" : step === "verdict" ? "done" : "idle"
      );
    }
    renderTable() {
      const c = this.getCurrentCase();
      const { rowTotals, colTotals, grandTotal } = getTableTotals(c);
      const locked = this.state.step !== "filter";
      this.filterStatus.textContent = locked ? `LOCKED: ${c.filterAxis === "row" ? c.rowLabels[c.filterIndex] : c.colLabels[c.filterIndex]}` : "CLICK ROW OR COL HEADER";
      this.filterStatus.classList.toggle("locked", locked);
      const isCellLit = (r, col) => {
        if (!locked) return false;
        return c.filterAxis === "row" ? r === c.filterIndex : col === c.filterIndex;
      };
      const isCellDim = (r, col) => locked && !isCellLit(r, col);
      const isRowTotalLit = (r) => locked && c.filterAxis === "row" && r === c.filterIndex;
      const isColTotalLit = (col) => locked && c.filterAxis === "col" && col === c.filterIndex;
      const showNumerator = locked;
      this.freqTable.innerHTML = "";
      const thead = document.createElement("thead");
      const headRow = document.createElement("tr");
      const corner = document.createElement("th");
      corner.className = "corner-cell";
      corner.innerHTML = `<strong>${c.rowHeaderTitle}</strong><br>\xD7 ${c.colHeaderTitle}`;
      headRow.appendChild(corner);
      c.colLabels.forEach((colLabel, ci) => {
        const th = document.createElement("th");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-btn";
        btn.dataset.axis = "col";
        btn.dataset.index = String(ci);
        if (!locked) {
          btn.classList.add("step1-pulse");
        } else if (c.filterAxis === "col" && c.filterIndex === ci) {
          btn.classList.add("locked-header");
        } else if (c.filterAxis === "col") {
          th.classList.add("cell-dimmed");
        }
        btn.innerHTML = `<span>${colLabel}</span><span class="filter-hint">${locked && c.filterAxis === "col" && c.filterIndex === ci ? "SUBGROUP \u2713" : "FILTER COL"}</span>`;
        btn.disabled = locked;
        btn.addEventListener("click", () => this.selectFilter("col", ci));
        th.appendChild(btn);
        headRow.appendChild(th);
      });
      const rowTotTh = document.createElement("th");
      rowTotTh.className = "total-header-cell";
      if (locked && c.filterAxis === "col") rowTotTh.classList.add("cell-dimmed");
      rowTotTh.textContent = "Row Total";
      headRow.appendChild(rowTotTh);
      thead.appendChild(headRow);
      this.freqTable.appendChild(thead);
      const tbody = document.createElement("tbody");
      c.rowLabels.forEach((rowLabel, ri) => {
        const tr = document.createElement("tr");
        const rowTh = document.createElement("th");
        const rBtn = document.createElement("button");
        rBtn.type = "button";
        rBtn.className = "filter-btn";
        rBtn.dataset.axis = "row";
        rBtn.dataset.index = String(ri);
        if (!locked) {
          rBtn.classList.add("step1-pulse");
        } else if (c.filterAxis === "row" && c.filterIndex === ri) {
          rBtn.classList.add("locked-header");
        } else if (c.filterAxis === "row") {
          rowTh.classList.add("cell-dimmed");
        }
        rBtn.innerHTML = `<span>${rowLabel}</span><span class="filter-hint">${locked && c.filterAxis === "row" && c.filterIndex === ri ? "SUBGROUP \u2713" : "FILTER ROW"}</span>`;
        rBtn.disabled = locked;
        rBtn.addEventListener("click", () => this.selectFilter("row", ri));
        rowTh.appendChild(rBtn);
        tr.appendChild(rowTh);
        c.counts[ri].forEach((val, ci) => {
          const td = document.createElement("td");
          td.className = "data-cell";
          const isNum = showNumerator && ri === c.targetRow && ci === c.targetCol;
          if (isNum) {
            td.classList.add("cell-numerator");
            td.innerHTML = `${val}<span class="cell-badge">NUMERATOR</span>`;
          } else if (isCellLit(ri, ci)) {
            td.classList.add("cell-lit");
            td.textContent = String(val);
          } else if (isCellDim(ri, ci)) {
            td.classList.add("cell-dimmed");
            td.textContent = String(val);
          } else {
            td.textContent = String(val);
          }
          tr.appendChild(td);
        });
        const rtTd = document.createElement("td");
        rtTd.className = "total-cell";
        if (isRowTotalLit(ri)) {
          rtTd.classList.add("cell-denominator");
          rtTd.innerHTML = `${rowTotals[ri]}<span class="cell-badge">DENOMINATOR</span>`;
        } else if (locked) {
          rtTd.classList.add("cell-dimmed");
          rtTd.textContent = String(rowTotals[ri]);
        } else {
          rtTd.textContent = String(rowTotals[ri]);
        }
        tr.appendChild(rtTd);
        tbody.appendChild(tr);
      });
      const footTr = document.createElement("tr");
      const colTotLabel = document.createElement("th");
      colTotLabel.className = "total-header-cell";
      if (locked && c.filterAxis === "row") colTotLabel.classList.add("cell-dimmed");
      colTotLabel.textContent = "Col Total";
      footTr.appendChild(colTotLabel);
      colTotals.forEach((ct, ci) => {
        const td = document.createElement("td");
        td.className = "total-cell";
        if (isColTotalLit(ci)) {
          td.classList.add("cell-denominator");
          td.innerHTML = `${ct}<span class="cell-badge">DENOMINATOR</span>`;
        } else if (locked) {
          td.classList.add("cell-dimmed");
          td.textContent = String(ct);
        } else {
          td.textContent = String(ct);
        }
        footTr.appendChild(td);
      });
      const grandTd = document.createElement("td");
      const grandBtn = document.createElement("button");
      grandBtn.type = "button";
      grandBtn.className = "grand-total-btn";
      grandBtn.innerHTML = `${grandTotal}<span>GRAND TOTAL</span>`;
      grandBtn.disabled = locked;
      if (locked) grandTd.classList.add("cell-dimmed");
      grandBtn.addEventListener("click", () => this.selectFilter("grand", 0));
      grandTd.appendChild(grandBtn);
      footTr.appendChild(grandTd);
      tbody.appendChild(footTr);
      this.freqTable.appendChild(tbody);
    }
    renderActionPanel() {
      const c = this.getCurrentCase();
      const { subgroupTotal, numerator } = getTableTotals(c);
      this.auditActionArea.innerHTML = "";
      if (this.state.step === "filter") {
        const p = document.createElement("p");
        p.className = "step-instruction";
        p.textContent = `Identify the conditional subgroup first: click the row or column header for "${c.givenPhrase}".`;
        const hint = document.createElement("div");
        hint.className = "formula-box";
        hint.innerHTML = `Target Subgroup: <span class="formula-den">"${c.givenPhrase}"</span>`;
        this.auditActionArea.append(p, hint);
        return;
      }
      if (this.state.step === "percent") {
        const p = document.createElement("p");
        p.className = "step-instruction";
        p.textContent = `Compute the conditional percentage for "${c.targetOutcomePhrase}" inside the lit subgroup:`;
        const formula = document.createElement("div");
        formula.className = "formula-box";
        formula.innerHTML = `<span class="formula-num">${numerator}</span> \xF7 <span class="formula-den">${subgroupTotal}</span> = ?`;
        const grid = document.createElement("div");
        grid.className = "percent-grid";
        c.percentOptions.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn";
          btn.dataset.optionId = opt.id;
          btn.textContent = opt.label;
          if (this.wrongIds.has(opt.id)) {
            btn.classList.add("wrong-choice");
            btn.disabled = true;
          }
          btn.addEventListener("click", () => this.selectPercent(opt.id));
          grid.appendChild(btn);
        });
        this.auditActionArea.append(p, formula, grid);
        return;
      }
      if (this.state.step === "moe") {
        const p = document.createElement("p");
        p.className = "step-instruction";
        p.textContent = c.moeQuestion;
        const list = document.createElement("div");
        list.className = "moe-list";
        c.moeOptions.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "moe-btn";
          btn.dataset.optionId = opt.id;
          btn.textContent = opt.label;
          if (this.wrongIds.has(opt.id)) {
            btn.classList.add("wrong-choice");
            btn.disabled = true;
          }
          btn.addEventListener("click", () => this.selectMoe(opt.id));
          list.appendChild(btn);
        });
        this.auditActionArea.append(p, list);
        return;
      }
      const box = document.createElement("div");
      box.className = "verdict-box";
      const summary = document.createElement("p");
      summary.className = "verdict-summary-text";
      summary.textContent = c.verdictSummary;
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn-primary";
      nextBtn.id = "btn-next-case";
      nextBtn.textContent = this.state.caseIndex + 1 < AUDIT_CASES.length ? "Next Case \u2192" : "View Shift Report \u2192";
      nextBtn.addEventListener("click", () => this.nextCase());
      box.append(summary, nextBtn);
      this.auditActionArea.appendChild(box);
    }
    selectFilter(axis, index) {
      if (this.state.screen !== "playing" || this.state.step !== "filter") return;
      this.audio.unlockAndStartBgm();
      const c = this.getCurrentCase();
      const { grandTotal, subgroupTotal } = getTableTotals(c);
      this.state.totalAttempts++;
      if (axis === "grand") {
        this.state.mistakesOnCurrentStep++;
        this.state.streak = 0;
        this.audio.playError();
        this.triggerTableShake();
        this.setFeedback(
          `That's the Grand Total (${grandTotal})! Look for the "given that" subgroup: "${c.givenPhrase}".`,
          "error"
        );
        this.updateHud();
        return;
      }
      if (axis === c.filterAxis && index === c.filterIndex) {
        this.state.correctSteps++;
        this.state.streak++;
        this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
        const pts = this.state.mistakesOnCurrentStep === 0 ? 100 : 60;
        this.state.score += pts + Math.min(50, this.state.streak * 10);
        this.state.step = "percent";
        this.state.mistakesOnCurrentStep = 0;
        this.wrongIds.clear();
        this.audio.playFilterLock();
        navigator.vibrate?.(15);
        this.chart.setCaseState(c, "percent", false);
        this.setFeedback(
          `Subgroup locked! Irrelevant counts dimmed \u2014 your true denominator is ${subgroupTotal}.`,
          "success"
        );
        this.updateHud();
        this.renderStepPills();
        this.renderTable();
        this.renderActionPanel();
      } else {
        this.state.mistakesOnCurrentStep++;
        this.state.streak = 0;
        this.audio.playError();
        this.triggerTableShake();
        const clickedLabel = axis === "row" ? c.rowLabels[index] : c.colLabels[index];
        this.setFeedback(
          `"${clickedLabel}" isn't the condition! Re-read "Given that ${c.givenPhrase}..." and click that exact header.`,
          "error"
        );
        this.updateHud();
      }
    }
    selectPercent(optionId) {
      if (this.state.screen !== "playing" || this.state.step !== "percent") return;
      this.audio.unlockAndStartBgm();
      const c = this.getCurrentCase();
      const opt = c.percentOptions.find((o) => o.id === optionId);
      if (!opt || this.wrongIds.has(opt.id)) return;
      this.state.totalAttempts++;
      if (opt.correct) {
        this.state.correctSteps++;
        this.state.streak++;
        this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
        const pts = this.state.mistakesOnCurrentStep === 0 ? 150 : 80;
        this.state.score += pts + Math.min(60, this.state.streak * 10);
        this.state.step = "moe";
        this.state.mistakesOnCurrentStep = 0;
        this.wrongIds.clear();
        this.audio.playStepPass();
        navigator.vibrate?.(15);
        this.chart.setCaseState(c, "moe", false);
        this.setFeedback(opt.feedback, "success");
        this.updateHud();
        this.renderStepPills();
        this.renderActionPanel();
      } else {
        this.state.mistakesOnCurrentStep++;
        this.state.streak = 0;
        this.wrongIds.add(opt.id);
        this.audio.playError();
        this.setFeedback(opt.feedback, "error");
        this.updateHud();
        this.renderActionPanel();
      }
    }
    selectMoe(optionId) {
      if (this.state.screen !== "playing" || this.state.step !== "moe") return;
      this.audio.unlockAndStartBgm();
      const c = this.getCurrentCase();
      const opt = c.moeOptions.find((o) => o.id === optionId);
      if (!opt || this.wrongIds.has(opt.id)) return;
      this.state.totalAttempts++;
      if (opt.correct) {
        this.state.correctSteps++;
        this.state.streak++;
        this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
        const pts = this.state.mistakesOnCurrentStep === 0 ? 150 : 80;
        this.state.score += pts + Math.min(60, this.state.streak * 10);
        this.state.casesAudited++;
        this.state.step = "verdict";
        this.state.mistakesOnCurrentStep = 0;
        this.wrongIds.clear();
        this.headlineText.textContent = c.rewrittenHeadline;
        this.headlineText.classList.add("corrected");
        this.verdictStamp.textContent = c.verdict;
        this.verdictStamp.classList.remove("hidden", "verified");
        if (c.verdict === "VERIFIED") {
          this.verdictStamp.classList.add("verified");
        }
        this.audio.playStamp();
        navigator.vibrate?.([15, 30, 20]);
        this.chart.setCaseState(c, "verdict", false);
        this.setFeedback(opt.feedback, "success");
        this.updateHud();
        this.renderStepPills();
        this.renderActionPanel();
      } else {
        this.state.mistakesOnCurrentStep++;
        this.state.streak = 0;
        this.wrongIds.add(opt.id);
        this.audio.playError();
        this.setFeedback(opt.feedback, "error");
        this.updateHud();
        this.renderActionPanel();
      }
    }
    nextCase() {
      if (this.state.screen !== "playing") return;
      this.audio.playClick();
      if (this.state.caseIndex + 1 < AUDIT_CASES.length) {
        this.loadCase(this.state.caseIndex + 1);
      } else {
        void this.finishShift();
      }
    }
    async finishShift() {
      this.state.screen = "gameover";
      const acc = this.getAccuracy();
      const rank = computeRank(acc);
      this.state.player.rank = rank;
      this.records = {
        bestScore: Math.max(this.records.bestScore, this.state.score),
        bestAccuracy: Math.max(this.records.bestAccuracy, acc),
        shiftsCompleted: this.records.shiftsCompleted + 1
      };
      await saveState(STORAGE_KEY, this.records);
      this.gameScreen.classList.add("hidden");
      this.summaryScreen.classList.remove("hidden");
      this.sumRank.textContent = rank;
      this.sumSub.textContent = acc >= 85 ? "Outstanding data-literacy audit! Every grand-total trap and margin-of-error overclaim was caught." : "Shift complete! Review conditional denominators and margin-of-error bounds on your next run.";
      this.sumCases.textContent = `${this.state.casesAudited}/${AUDIT_CASES.length}`;
      this.sumAcc.textContent = `${acc}%`;
      this.sumScore.textContent = String(this.state.score);
      this.sumBest.textContent = String(this.records.bestScore);
      this.renderBestRecordLine();
      this.audio.playShiftComplete();
    }
    triggerTableShake() {
      this.freqTable.classList.remove("shake");
      void this.freqTable.offsetWidth;
      this.freqTable.classList.add("shake");
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new SubgroupFactCheckApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vc3JjL2NoYXJ0Q2FudmFzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBOZXdzcm9vbUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3ViZ3JvdXBfZmFjdF9jaGVja19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbmV3c3Jvb21fYmdtLm1wMycsXG4gICAgfSk7XG4gICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiAhdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZnhCdXMoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0KSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgLyoqIENyaXNwIHR5cGV3cml0ZXIgLyB0YWJsZS1jZWxsIGNsaWNrICovXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNDAsIG5vdyArIDAuMDQ1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDU1KTtcbiAgfVxuXG4gIC8qKiBTYXRpc2Z5aW5nIHN1Ymdyb3VwIGZpbHRlciBsb2NrLWluICovXG4gIHBsYXlGaWx0ZXJMb2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgbm90ZXMgPSBbNDQwLCA2NTkuMjVdOyAvLyBBNCAtPiBFNVxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA2NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjI0KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBzdGVwIGNvbXBsZXRpb24gY2hpbWUgKi9cbiAgcGxheVN0ZXBQYXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV07IC8vIEM1IEU1IEc1XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAxMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjQpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjI2KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBHZW50bGUgZWRpdG9yaWFsIGVycm9yIGJ1enogKi9cbiAgcGxheUVycm9yKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgWzE5NSwgMTY1XS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDgwLCBub3cpO1xuXG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDg7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjExKTtcblxuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xMik7XG4gICAgfSk7XG4gIH1cblxuICAvKiogSGVhdnkgbmV3c3Jvb20gcnViYmVyLXN0YW1wIHRodWQgKyB2ZXJpZmllZCBzaGltbWVyICovXG4gIHBsYXlTdGFtcCgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIExvdyB0aHVkXG4gICAgY29uc3QgdGh1ZCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgdGh1ZEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRodWQudHlwZSA9ICdzaW5lJztcbiAgICB0aHVkLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAsIG5vdyk7XG4gICAgdGh1ZC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0Niwgbm93ICsgMC4xNCk7XG4gICAgdGh1ZEdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjQyLCBub3cpO1xuICAgIHRodWRHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNik7XG4gICAgdGh1ZC5jb25uZWN0KHRodWRHYWluKTtcbiAgICB0aHVkR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgdGh1ZC5zdGFydChub3cpO1xuICAgIHRodWQuc3RvcChub3cgKyAwLjE4KTtcblxuICAgIC8vIEJyaWdodCBlZGl0b3JpYWwgY29uZmlybWF0aW9uIGNob3JkIHJpZ2h0IGFmdGVyIHN0YW1wIGhpdHNcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIDAuMDcgKyBpICogMC4wMztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40Mik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIEVuZC1vZi1zaGlmdCBjZWxlYnJhdG9yeSBjYWRlbmNlICovXG4gIHBsYXlTaGlmdENvbXBsZXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgbWVsb2R5ID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbWVsb2R5LmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wOTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMiwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQXVkaXRDYXNlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBVURJVF9DQVNFUzogQXVkaXRDYXNlW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvZmZlZS1mb2N1cycsXG4gICAgZGVzazogJ0NPTlNVTUVSIERFU0snLFxuICAgIHRpdGxlOiAnQ29mZmVlICYgRGFpbHkgRm9jdXMnLFxuICAgIHNhbXBsZU5vdGU6ICdOYXRpb25hbCBBZHVsdCBQcm9kdWN0aXZpdHkgUG9sbCAobiA9IDUwMCknLFxuICAgIGRyYWZ0SGVhZGxpbmU6ICdcIk9ubHkgMzEuMCUgb2YgZGFpbHkgY29mZmVlIGRyaW5rZXJzIHJlcG9ydCBoaWdoIGZvY3VzIVwiJyxcbiAgICByZXdyaXR0ZW5IZWFkbGluZTogJzYyLjAlIChcdTAwQjEzLjglKSBvZiBkYWlseSBjb2ZmZWUgZHJpbmtlcnMgcmVwb3J0IGhpZ2ggZm9jdXMgXHUyMDE0IGEgY2xlYXIgbWFqb3JpdHkuJyxcbiAgICB2ZXJkaWN0OiAnQ09SUkVDVEVEJyxcbiAgICB2ZXJkaWN0U3VtbWFyeTogJ0NhdWdodCB0aGUgZ3JhbmQtdG90YWwgdHJhcCEgVGhlIGRyYWZ0IGRpdmlkZWQgMTU1IGJ5IGFsbCA1MDAgcmVzcG9uZGVudHMgaW5zdGVhZCBvZiB0aGUgMjUwIGRhaWx5IGNvZmZlZSBkcmlua2Vycy4nLFxuICAgIGNvbmRpdGlvbmFsUHJvbXB0OiAnR2l2ZW4gdGhhdCB0aGUgcmVzcG9uZGVudCBkcmlua3MgY29mZmVlIGRhaWx5LCB3aGF0IHBlcmNlbnRhZ2UgcmVwb3J0IGhpZ2ggZm9jdXM/JyxcbiAgICBnaXZlblBocmFzZTogJ2RyaW5rcyBjb2ZmZWUgZGFpbHknLFxuICAgIHRhcmdldE91dGNvbWVQaHJhc2U6ICdIaWdoIEZvY3VzJyxcbiAgICByb3dIZWFkZXJUaXRsZTogJ0NvZmZlZSBIYWJpdCcsXG4gICAgY29sSGVhZGVyVGl0bGU6ICdGb2N1cyBSYXRpbmcnLFxuICAgIHJvd0xhYmVsczogWydEYWlseSBDb2ZmZWUnLCAnTm8gRGFpbHkgQ29mZmVlJ10sXG4gICAgY29sTGFiZWxzOiBbJ0hpZ2ggRm9jdXMnLCAnTW9kIC8gTG93IEZvY3VzJ10sXG4gICAgY291bnRzOiBbXG4gICAgICBbMTU1LCA5NV0sXG4gICAgICBbNjUsIDE4NV0sXG4gICAgXSxcbiAgICBmaWx0ZXJBeGlzOiAncm93JyxcbiAgICBmaWx0ZXJJbmRleDogMCxcbiAgICB0YXJnZXRSb3c6IDAsXG4gICAgdGFyZ2V0Q29sOiAwLFxuICAgIHRydWVQZXJjZW50OiA2Mi4wLFxuICAgIHRyYXBHcmFuZFRvdGFsUGVyY2VudDogMzEuMCxcbiAgICBwZXJjZW50T3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AtdHJ1ZScsXG4gICAgICAgIGxhYmVsOiAnNjIuMCUnLFxuICAgICAgICB2YWx1ZTogNjIuMCxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCEgMTU1IFx1MDBGNyAyNTAgPSA2Mi4wJSB3aXRoaW4gdGhlIERhaWx5IENvZmZlZSByb3cuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncC1ncmFuZCcsXG4gICAgICAgIGxhYmVsOiAnMzEuMCUnLFxuICAgICAgICB2YWx1ZTogMzEuMCxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGlzR3JhbmRUb3RhbFRyYXA6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnR3JhbmQtdG90YWwgdHJhcCEgMTU1IFx1MDBGNyA1MDAgdXNlcyBhbGwgcmVzcG9uZGVudHMgaW5zdGVhZCBvZiB0aGUgRGFpbHkgQ29mZmVlIHRvdGFsICgyNTApLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AtcmV2JyxcbiAgICAgICAgbGFiZWw6ICc3MC41JScsXG4gICAgICAgIHZhbHVlOiA3MC41LFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdSZXZlcnNlZCBjb25kaXRpb24hIDE1NSBcdTAwRjcgMjIwIGFzc3VtZXMgXCJnaXZlbiBIaWdoIEZvY3VzXCIgcmF0aGVyIHRoYW4gXCJnaXZlbiBEYWlseSBDb2ZmZWUuXCInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLW1hcmcnLFxuICAgICAgICBsYWJlbDogJzQ0LjAlJyxcbiAgICAgICAgdmFsdWU6IDQ0LjAsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ01hcmdpbmFsIHJhdGUhIDIyMCBcdTAwRjcgNTAwIGlzIG92ZXJhbGwgSGlnaCBGb2N1cyBhY3Jvc3MgZXZlcnlvbmUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBtb2U6IDMuOCxcbiAgICBjaUxvdzogNTguMixcbiAgICBjaUhpZ2g6IDY1LjgsXG4gICAgdGhyZXNob2xkUGVyY2VudDogNTAsXG4gICAgbW9lUXVlc3Rpb246ICdXaXRoIGEgXHUwMEIxMy44JSBtYXJnaW4gb2YgZXJyb3IsIGlzIHRoZSBjbGFpbSBcIm92ZXIgNTAlIG9mIGRhaWx5IGNvZmZlZSBkcmlua2VycyByZXBvcnQgaGlnaCBmb2N1c1wiIHN1cHBvcnRlZD8nLFxuICAgIG1vZU9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtLXN1cCcsXG4gICAgICAgIGxhYmVsOiAnU3VwcG9ydGVkIFx1MjAxNCBpbnRlcnZhbCA1OC4yJSB0byA2NS44JSBzdGF5cyBlbnRpcmVseSBhYm92ZSA1MCUnLFxuICAgICAgICBzaG9ydExhYmVsOiAnU3VwcG9ydGVkICg1OC4yJVx1MjAxMzY1LjglID4gNTAlKScsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnVmVyaWZpZWQhIEV2ZW4gYXQgdGhlIGxvd2VyIGJvdW5kICg1OC4yJSksIHRoZSBpbnRlcnZhbCBjbGVhcnMgNTAlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20taW5jJyxcbiAgICAgICAgbGFiZWw6ICdJbmNvbmNsdXNpdmUgXHUyMDE0IGludGVydmFsIGNyb3NzZXMgdGhlIDUwJSB0aHJlc2hvbGQnLFxuICAgICAgICBzaG9ydExhYmVsOiAnSW5jb25jbHVzaXZlIChjcm9zc2VzIDUwJSknLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdDaGVjayA2Mi4wJSBcdTIyMTIgMy44JSA9IDU4LjIlLiBUaGUgZW50aXJlIHJhbmdlIHNpdHMgd2VsbCBhYm92ZSA1MCUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS1yZWYnLFxuICAgICAgICBsYWJlbDogJ1JlZnV0ZWQgXHUyMDE0IGludGVydmFsIGZhbGxzIGJlbG93IDUwJScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdSZWZ1dGVkIChiZWxvdyA1MCUpJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnQm90aCA1OC4yJSBhbmQgNjUuOCUgYXJlIGFib3ZlIDUwJSwgc28gdGhlIG1ham9yaXR5IGNsYWltIGhvbGRzLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjcmVlbi1zbGVlcCcsXG4gICAgZGVzazogJ1BVQkxJQyBIRUFMVEgnLFxuICAgIHRpdGxlOiAnQmVkdGltZSBTY3JlZW5zICYgU2xlZXAnLFxuICAgIHNhbXBsZU5vdGU6ICdNZXRybyBTbGVlcCBIeWdpZW5lIFN1cnZleSAobiA9IDQ0MCknLFxuICAgIGRyYWZ0SGVhZGxpbmU6ICdcIjM4LjIlIG9mIGJlZHRpbWUgc2NyZWVuIHVzZXJzIHdha2UgdXAgZmF0aWd1ZWQuXCInLFxuICAgIHJld3JpdHRlbkhlYWRsaW5lOiAnNzAuMCUgKFx1MDBCMTQuMiUpIG9mIGJlZHRpbWUgc2NyZWVuIHVzZXJzIHJlcG9ydCB3YWtpbmcgdXAgZmF0aWd1ZWQuJyxcbiAgICB2ZXJkaWN0OiAnQ09SUkVDVEVEJyxcbiAgICB2ZXJkaWN0U3VtbWFyeTogJ0ZpeGVkIGRlbm9taW5hdG9yIGVycm9yISBEaXZpZGluZyAxNjggYnkgdGhlIGNvbHVtbiB0b3RhbCAoMjQwKSByZXZlYWxzIDcwLjAlIFx1MjAxNCBuZWFybHkgZG91YmxlIHRoZSBkcmFmdCBjbGFpbS4nLFxuICAgIGNvbmRpdGlvbmFsUHJvbXB0OiAnR2l2ZW4gdGhhdCBhIHJlc3BvbmRlbnQgdXNlcyBhIHNjcmVlbiBiZWZvcmUgYmVkLCB3aGF0IHBlcmNlbnRhZ2Ugd2FrZSB1cCBmYXRpZ3VlZD8nLFxuICAgIGdpdmVuUGhyYXNlOiAndXNlcyBhIHNjcmVlbiBiZWZvcmUgYmVkJyxcbiAgICB0YXJnZXRPdXRjb21lUGhyYXNlOiAnRmF0aWd1ZWQgKDw3IGhycyknLFxuICAgIHJvd0hlYWRlclRpdGxlOiAnU2xlZXAgUXVhbGl0eScsXG4gICAgY29sSGVhZGVyVGl0bGU6ICdCZWR0aW1lIFNjcmVlbicsXG4gICAgcm93TGFiZWxzOiBbJ1Jlc3RlZCAoNysgaHJzKScsICdGYXRpZ3VlZCAoPDcgaHJzKSddLFxuICAgIGNvbExhYmVsczogWydTY3JlZW4gQmVmb3JlIEJlZCcsICdObyBTY3JlZW4nXSxcbiAgICBjb3VudHM6IFtcbiAgICAgIFs3MiwgMTM4XSxcbiAgICAgIFsxNjgsIDYyXSxcbiAgICBdLFxuICAgIGZpbHRlckF4aXM6ICdjb2wnLFxuICAgIGZpbHRlckluZGV4OiAwLFxuICAgIHRhcmdldFJvdzogMSxcbiAgICB0YXJnZXRDb2w6IDAsXG4gICAgdHJ1ZVBlcmNlbnQ6IDcwLjAsXG4gICAgdHJhcEdyYW5kVG90YWxQZXJjZW50OiAzOC4yLFxuICAgIHBlcmNlbnRPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncC1ncmFuZCcsXG4gICAgICAgIGxhYmVsOiAnMzguMiUnLFxuICAgICAgICB2YWx1ZTogMzguMixcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGlzR3JhbmRUb3RhbFRyYXA6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnR3JhbmQtdG90YWwgdHJhcCEgMTY4IFx1MDBGNyA0NDAgZGl2aWRlcyBieSBldmVyeW9uZSBpbnN0ZWFkIG9mIFNjcmVlbiBCZWZvcmUgQmVkIHVzZXJzICgyNDApLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AtdHJ1ZScsXG4gICAgICAgIGxhYmVsOiAnNzAuMCUnLFxuICAgICAgICB2YWx1ZTogNzAuMCxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTcG90IG9uISAxNjggXHUwMEY3IDI0MCA9IDcwLjAlIG9mIGJlZHRpbWUgc2NyZWVuIHVzZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AtcmV2JyxcbiAgICAgICAgbGFiZWw6ICc3My4wJScsXG4gICAgICAgIHZhbHVlOiA3My4wLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdXcm9uZyBheGlzISAxNjggXHUwMEY3IDIzMCBjb25kaXRpb25zIG9uIEZhdGlndWVkIHJlc3BvbmRlbnRzIHJhdGhlciB0aGFuIFNjcmVlbiBCZWZvcmUgQmVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AtbWFyZycsXG4gICAgICAgIGxhYmVsOiAnNTIuMyUnLFxuICAgICAgICB2YWx1ZTogNTIuMyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhhdCBpcyAyMzAgXHUwMEY3IDQ0MCwgdGhlIG92ZXJhbGwgZmF0aWd1ZSByYXRlIGZvciB0aGUgd2hvbGUgc2FtcGxlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbW9lOiA0LjIsXG4gICAgY2lMb3c6IDY1LjgsXG4gICAgY2lIaWdoOiA3NC4yLFxuICAgIHRocmVzaG9sZFBlcmNlbnQ6IG51bGwsXG4gICAgbW9lUXVlc3Rpb246ICdUaGUgc3VydmV5IHJlcG9ydHMgYSBcdTAwQjE0LjIlIG1hcmdpbiBvZiBlcnJvci4gU2VsZWN0IHRoZSB2YWxpZCA5NSUgY29uZmlkZW5jZSBpbnRlcnZhbCBmb3IgNzAuMCU6JyxcbiAgICBtb2VPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS1oYWxmJyxcbiAgICAgICAgbGFiZWw6ICc2Ny45JSBcdTIwMTMgNzIuMSUgIChcdTAwQjEyLjElKScsXG4gICAgICAgIHNob3J0TGFiZWw6ICc2Ny45JSBcdTIwMTMgNzIuMSUnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdEbyBub3QgaGFsdmUgdGhlIG1hcmdpbiBvZiBlcnJvciBcdTIwMTQgYWRkIGFuZCBzdWJ0cmFjdCB0aGUgZnVsbCA0LjIlIGZyb20gNzAuMCUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS10cnVlJyxcbiAgICAgICAgbGFiZWw6ICc2NS44JSBcdTIwMTMgNzQuMiUgICg3MC4wJSBcdTAwQjEgNC4yJSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnNjUuOCUgXHUyMDEzIDc0LjIlJyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdDb3JyZWN0ISA3MC4wIFx1MjIxMiA0LjIgPSA2NS44JSBhbmQgNzAuMCArIDQuMiA9IDc0LjIlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20tZGJsJyxcbiAgICAgICAgbGFiZWw6ICc2MS42JSBcdTIwMTMgNzguNCUgIChcdTAwQjE4LjQlKScsXG4gICAgICAgIHNob3J0TGFiZWw6ICc2MS42JSBcdTIwMTMgNzguNCUnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdUaGF0IGRvdWJsZWQgdGhlIG1hcmdpbiBvZiBlcnJvci4gVXNlIFx1MDBCMTQuMiUgb25jZSBpbiBlYWNoIGRpcmVjdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtLXRyYXAnLFxuICAgICAgICBsYWJlbDogJzM0LjAlIFx1MjAxMyA0Mi40JSAgKDM4LjIlIFx1MDBCMSA0LjIlKScsXG4gICAgICAgIHNob3J0TGFiZWw6ICczNC4wJSBcdTIwMTMgNDIuNCUnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdUaGF0IGNlbnRlcnMgb24gdGhlIGZsYXdlZCBncmFuZC10b3RhbCBwZXJjZW50YWdlICgzOC4yJSkgaW5zdGVhZCBvZiA3MC4wJS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2YWNjaW5lLXJlY292ZXJ5JyxcbiAgICBkZXNrOiAnTUVESUNBTCBERVNLJyxcbiAgICB0aXRsZTogJ0ZsdSBTaG90ICYgRmFzdCBSZWNvdmVyeScsXG4gICAgc2FtcGxlTm90ZTogJ0NsaW5pYyBSZWNvdmVyeSBDb2hvcnQgKG4gPSA1MDApJyxcbiAgICBkcmFmdEhlYWRsaW5lOiAnXCI1NS4wJSBvZiB2YWNjaW5hdGVkIHBhdGllbnRzIHJlY292ZXIgdW5kZXIgNCBkYXlzIFx1MjAxNCBwcm92aW5nIGEgc3RyaWN0IG1ham9yaXR5IVwiJyxcbiAgICByZXdyaXR0ZW5IZWFkbGluZTogJzU1LjAlIChcdTAwQjE2LjAlKSBvZiB2YWNjaW5hdGVkIHBhdGllbnRzIHJlY292ZXJlZCB1bmRlciA0IGRheXMgXHUyMDE0IHRvbyBjbG9zZSB0byBjYWxsIGEgc3RyaWN0IG1ham9yaXR5LicsXG4gICAgdmVyZGljdDogJ0NPUlJFQ1RFRCcsXG4gICAgdmVyZGljdFN1bW1hcnk6ICdUaGUgcGVyY2VudGFnZSAoNTUuMCUpIHdhcyByaWdodCwgYnV0IHRoZSBcdTAwQjE2LjAlIG1hcmdpbiBvZiBlcnJvciBkaXBzIHRvIDQ5LjAlIFx1MjAxNCBjcm9zc2luZyA1MCUsIHNvIFwic3RyaWN0IG1ham9yaXR5XCIgaXMgb3ZlcmNsYWltZWQuJyxcbiAgICBjb25kaXRpb25hbFByb21wdDogJ0dpdmVuIHRoYXQgYSBwYXRpZW50IHdhcyB2YWNjaW5hdGVkLCB3aGF0IHBlcmNlbnRhZ2UgcmVjb3ZlcmVkIGluIHVuZGVyIDQgZGF5cz8nLFxuICAgIGdpdmVuUGhyYXNlOiAnd2FzIHZhY2NpbmF0ZWQnLFxuICAgIHRhcmdldE91dGNvbWVQaHJhc2U6ICdVbmRlciA0IERheXMnLFxuICAgIHJvd0hlYWRlclRpdGxlOiAnRmx1IFZhY2NpbmUnLFxuICAgIGNvbEhlYWRlclRpdGxlOiAnUmVjb3ZlcnkgVGltZScsXG4gICAgcm93TGFiZWxzOiBbJ1ZhY2NpbmF0ZWQnLCAnVW52YWNjaW5hdGVkJ10sXG4gICAgY29sTGFiZWxzOiBbJ1VuZGVyIDQgRGF5cycsICc0KyBEYXlzJ10sXG4gICAgY291bnRzOiBbXG4gICAgICBbMTY1LCAxMzVdLFxuICAgICAgWzcwLCAxMzBdLFxuICAgIF0sXG4gICAgZmlsdGVyQXhpczogJ3JvdycsXG4gICAgZmlsdGVySW5kZXg6IDAsXG4gICAgdGFyZ2V0Um93OiAwLFxuICAgIHRhcmdldENvbDogMCxcbiAgICB0cnVlUGVyY2VudDogNTUuMCxcbiAgICB0cmFwR3JhbmRUb3RhbFBlcmNlbnQ6IDMzLjAsXG4gICAgcGVyY2VudE9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLWdyYW5kJyxcbiAgICAgICAgbGFiZWw6ICczMy4wJScsXG4gICAgICAgIHZhbHVlOiAzMy4wLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaXNHcmFuZFRvdGFsVHJhcDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdHcmFuZC10b3RhbCB0cmFwISAxNjUgXHUwMEY3IDUwMCBkaXZpZGVzIGJ5IGFsbCBwYXRpZW50cyBpbnN0ZWFkIG9mIHRoZSAzMDAgdmFjY2luYXRlZCBwYXRpZW50cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLXJldicsXG4gICAgICAgIGxhYmVsOiAnNzAuMiUnLFxuICAgICAgICB2YWx1ZTogNzAuMixcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnUmV2ZXJzZWQgY29uZGl0aW9uISAxNjUgXHUwMEY3IDIzNSB1c2VzIHRoZSBVbmRlciA0IERheXMgY29sdW1uIHRvdGFsIGluc3RlYWQgb2YgVmFjY2luYXRlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLXRydWUnLFxuICAgICAgICBsYWJlbDogJzU1LjAlJyxcbiAgICAgICAgdmFsdWU6IDU1LjAsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnQ29ycmVjdCEgMTY1IFx1MDBGNyAzMDAgPSA1NS4wJSBvZiB2YWNjaW5hdGVkIHBhdGllbnRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AtbWFyZycsXG4gICAgICAgIGxhYmVsOiAnNDcuMCUnLFxuICAgICAgICB2YWx1ZTogNDcuMCxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnTWFyZ2luYWwgcmF0ZSEgMjM1IFx1MDBGNyA1MDAgbWl4ZXMgdmFjY2luYXRlZCBhbmQgdW52YWNjaW5hdGVkIHBhdGllbnRzIHRvZ2V0aGVyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbW9lOiA2LjAsXG4gICAgY2lMb3c6IDQ5LjAsXG4gICAgY2lIaWdoOiA2MS4wLFxuICAgIHRocmVzaG9sZFBlcmNlbnQ6IDUwLFxuICAgIG1vZVF1ZXN0aW9uOiAnV2l0aCBhIFx1MDBCMTYuMCUgbWFyZ2luIG9mIGVycm9yLCBjYW4gdGhlIGhlYWRsaW5lIGNsYWltIFwicHJvdmluZyBhIHN0cmljdCBtYWpvcml0eSAob3ZlciA1MCUpXCI/JyxcbiAgICBtb2VPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS1zdXAnLFxuICAgICAgICBsYWJlbDogJ1N1cHBvcnRlZCBcdTIwMTQgNTUuMCUgaXMgY2xlYXJseSBhYm92ZSA1MCUnLFxuICAgICAgICBzaG9ydExhYmVsOiAnU3VwcG9ydGVkICg1NSUgPiA1MCUpJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnV2F0Y2ggdGhlIGxvd2VyIGJvdW5kISA1NS4wJSBcdTIyMTIgNi4wJSA9IDQ5LjAlLCB3aGljaCBkaXBzIGJlbG93IDUwJS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtLWluYycsXG4gICAgICAgIGxhYmVsOiAnSW5jb25jbHVzaXZlIFx1MjAxNCBpbnRlcnZhbCA0OS4wJSB0byA2MS4wJSBjcm9zc2VzIDUwJScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdJbmNvbmNsdXNpdmUgKDQ5JVx1MjAxMzYxJSBjcm9zc2VzIDUwJSknLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1NoYXJwIGVkaXRvcmlhbCBjYXRjaCEgQmVjYXVzZSA0OS4wJSBpcyBpbnNpZGUgdGhlIGludGVydmFsLCBhIG1ham9yaXR5IGlzIG5vdCBndWFyYW50ZWVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20tcmVmJyxcbiAgICAgICAgbGFiZWw6ICdSZWZ1dGVkIFx1MjAxNCB0aGUgdHJ1ZSB2YWx1ZSBtdXN0IGJlIGJlbG93IDUwJScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdSZWZ1dGVkIChiZWxvdyA1MCUpJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnQ3Jvc3NpbmcgNTAlIG1lYW5zIGluY29uY2x1c2l2ZSwgbm90IHJlZnV0ZWQgXHUyMDE0IHZhbHVlcyB1cCB0byA2MS4wJSByZW1haW4gcGxhdXNpYmxlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlbW90ZS1idXJub3V0JyxcbiAgICBkZXNrOiAnV09SS1BMQUNFIERFU0snLFxuICAgIHRpdGxlOiAnUmVtb3RlIFdvcmsgJiBCdXJub3V0JyxcbiAgICBzYW1wbGVOb3RlOiAnVGVjaCAmIEZpbmFuY2UgU3RhZmYgQXVkaXQgKG4gPSA0MjApJyxcbiAgICBkcmFmdEhlYWRsaW5lOiAnXCI2NC4wJSBvZiBoaWdoLWJ1cm5vdXQgd29ya2VycyBhcmUgaW4tb2ZmaWNlIHN0YWZmLlwiJyxcbiAgICByZXdyaXR0ZW5IZWFkbGluZTogJ1ZFUklGSUVEOiA2NC4wJSAoXHUwMEIxNC41JSkgb2YgaGlnaC1idXJub3V0IHdvcmtlcnMgYXJlIGluLW9mZmljZSBzdGFmZi4nLFxuICAgIHZlcmRpY3Q6ICdWRVJJRklFRCcsXG4gICAgdmVyZGljdFN1bW1hcnk6ICdDbGVhbiByZXBvcnRpbmchIFRoZSBkcmFmdCB1c2VkIHRoZSB0cnVlIEhpZ2ggQnVybm91dCBjb2x1bW4gZGVub21pbmF0b3IgKDIwMCkgYW5kIHN0YXllZCB3ZWxsIGFib3ZlIHRoZSA1NSUgYmVuY2htYXJrLicsXG4gICAgY29uZGl0aW9uYWxQcm9tcHQ6ICdHaXZlbiB0aGF0IGEgd29ya2VyIHJlcG9ydHMgaGlnaCBidXJub3V0LCB3aGF0IHBlcmNlbnRhZ2Ugd29yayBpbi1vZmZpY2U/JyxcbiAgICBnaXZlblBocmFzZTogJ3JlcG9ydHMgaGlnaCBidXJub3V0JyxcbiAgICB0YXJnZXRPdXRjb21lUGhyYXNlOiAnSW4tT2ZmaWNlJyxcbiAgICByb3dIZWFkZXJUaXRsZTogJ1dvcmsgTW9kZScsXG4gICAgY29sSGVhZGVyVGl0bGU6ICdCdXJub3V0IExldmVsJyxcbiAgICByb3dMYWJlbHM6IFsnRnVsbHkgUmVtb3RlJywgJ0luLU9mZmljZSddLFxuICAgIGNvbExhYmVsczogWydMb3cgQnVybm91dCcsICdIaWdoIEJ1cm5vdXQnXSxcbiAgICBjb3VudHM6IFtcbiAgICAgIFsxMDgsIDcyXSxcbiAgICAgIFsxMTIsIDEyOF0sXG4gICAgXSxcbiAgICBmaWx0ZXJBeGlzOiAnY29sJyxcbiAgICBmaWx0ZXJJbmRleDogMSxcbiAgICB0YXJnZXRSb3c6IDEsXG4gICAgdGFyZ2V0Q29sOiAxLFxuICAgIHRydWVQZXJjZW50OiA2NC4wLFxuICAgIHRyYXBHcmFuZFRvdGFsUGVyY2VudDogMzAuNSxcbiAgICBwZXJjZW50T3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AtcmV2JyxcbiAgICAgICAgbGFiZWw6ICc1My4zJScsXG4gICAgICAgIHZhbHVlOiA1My4zLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdSZXZlcnNlZCBjb25kaXRpb24hIDEyOCBcdTAwRjcgMjQwIGlzIFAoSGlnaCBCdXJub3V0IHwgSW4tT2ZmaWNlKSwgbm90IFAoSW4tT2ZmaWNlIHwgSGlnaCBCdXJub3V0KS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLXRydWUnLFxuICAgICAgICBsYWJlbDogJzY0LjAlJyxcbiAgICAgICAgdmFsdWU6IDY0LjAsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnVmVyaWZpZWQhIDEyOCBcdTAwRjcgMjAwID0gNjQuMCUgb2YgdGhlIEhpZ2ggQnVybm91dCBjb2x1bW4uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncC1ncmFuZCcsXG4gICAgICAgIGxhYmVsOiAnMzAuNSUnLFxuICAgICAgICB2YWx1ZTogMzAuNSxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGlzR3JhbmRUb3RhbFRyYXA6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnR3JhbmQtdG90YWwgdHJhcCEgMTI4IFx1MDBGNyA0MjAgZGl2aWRlcyBieSBhbGwgd29ya2VycyBpbnN0ZWFkIG9mIHRoZSAyMDAgSGlnaCBCdXJub3V0IHdvcmtlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncC1tYXJnJyxcbiAgICAgICAgbGFiZWw6ICc0Ny42JScsXG4gICAgICAgIHZhbHVlOiA0Ny42LFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdUaGF0IGlzIDIwMCBcdTAwRjcgNDIwLCB0aGUgc2hhcmUgb2YgYWxsIHdvcmtlcnMgcmVwb3J0aW5nIGhpZ2ggYnVybm91dC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1vZTogNC41LFxuICAgIGNpTG93OiA1OS41LFxuICAgIGNpSGlnaDogNjguNSxcbiAgICB0aHJlc2hvbGRQZXJjZW50OiA1NSxcbiAgICBtb2VRdWVzdGlvbjogJ1dpdGggYSBcdTAwQjE0LjUlIG1hcmdpbiBvZiBlcnJvciwgaXMgdGhlIGVkaXRvciBub3RlIFwib3ZlciA1NSUgb2YgaGlnaC1idXJub3V0IHdvcmtlcnMgYXJlIGluLW9mZmljZVwiIHN1cHBvcnRlZD8nLFxuICAgIG1vZU9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtLXN1cCcsXG4gICAgICAgIGxhYmVsOiAnU3VwcG9ydGVkIFx1MjAxNCBpbnRlcnZhbCA1OS41JSB0byA2OC41JSBpcyBlbnRpcmVseSBhYm92ZSA1NSUnLFxuICAgICAgICBzaG9ydExhYmVsOiAnU3VwcG9ydGVkICg1OS41JVx1MjAxMzY4LjUlID4gNTUlKScsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnQ29uZmlybWVkISBUaGUgbG93ZXIgYm91bmQgKDU5LjUlKSBjbGVhcnMgNTUlLCBzbyB0aGUgaGVhZGxpbmUgcGFzc2VzIGZhY3QtY2hlY2suJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS1pbmMnLFxuICAgICAgICBsYWJlbDogJ0luY29uY2x1c2l2ZSBcdTIwMTQgaW50ZXJ2YWwgY3Jvc3NlcyA1NSUnLFxuICAgICAgICBzaG9ydExhYmVsOiAnSW5jb25jbHVzaXZlIChjcm9zc2VzIDU1JSknLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICc2NC4wJSBcdTIyMTIgNC41JSA9IDU5LjUlLCB3aGljaCBzdGF5cyBjb21mb3J0YWJseSBhYm92ZSA1NSUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS1yZWYnLFxuICAgICAgICBsYWJlbDogJ1JlZnV0ZWQgXHUyMDE0IGJlbG93IDU1JScsXG4gICAgICAgIHNob3J0TGFiZWw6ICdSZWZ1dGVkIChiZWxvdyA1NSUpJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnQm90aCBib3VuZHMgKDU5LjUlIGFuZCA2OC41JSkgYXJlIGFib3ZlIDU1JS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0cmFuc2l0LWNvbW11dGUnLFxuICAgIGRlc2s6ICdNRVRSTyBERVNLJyxcbiAgICB0aXRsZTogJ1RyYW5zaXQgJiBDb21tdXRlIE1vb2QnLFxuICAgIHNhbXBsZU5vdGU6ICdDaXR5IENvbW11dGVyIFB1bHNlIChuID0gNjAwKScsXG4gICAgZHJhZnRIZWFkbGluZTogJ1wiSnVzdCAyNC4wJSBvZiByYWlsL2J1cyBjb21tdXRlcnMgc2F5IHRoZXkgYXJlIHNhdGlzZmllZC5cIicsXG4gICAgcmV3cml0dGVuSGVhZGxpbmU6ICc2MC4wJSAoXHUwMEIxMy41JSkgb2YgcmFpbC9idXMgY29tbXV0ZXJzIHJlcG9ydCBjb21tdXRlIHNhdGlzZmFjdGlvbi4nLFxuICAgIHZlcmRpY3Q6ICdDT1JSRUNURUQnLFxuICAgIHZlcmRpY3RTdW1tYXJ5OiAnTWFqb3IgZGlzdG9ydGlvbiBwcmV2ZW50ZWQhIERpdmlkaW5nIDE0NCBieSA2MDAgc2hyYW5rIDYwLjAlIGRvd24gdG8gMjQuMCUgYnkgaW5jbHVkaW5nIHNvbG8gY2FyIGRyaXZlcnMgaW4gdGhlIGRlbm9taW5hdG9yLicsXG4gICAgY29uZGl0aW9uYWxQcm9tcHQ6ICdHaXZlbiB0aGF0IGEgY29tbXV0ZXIgcmlkZXMgcmFpbCBvciBidXMsIHdoYXQgcGVyY2VudGFnZSBhcmUgc2F0aXNmaWVkPycsXG4gICAgZ2l2ZW5QaHJhc2U6ICdyaWRlcyByYWlsIG9yIGJ1cycsXG4gICAgdGFyZ2V0T3V0Y29tZVBocmFzZTogJ1NhdGlzZmllZCcsXG4gICAgcm93SGVhZGVyVGl0bGU6ICdQcmltYXJ5IE1vZGUnLFxuICAgIGNvbEhlYWRlclRpdGxlOiAnQ29tbXV0ZSBSYXRpbmcnLFxuICAgIHJvd0xhYmVsczogWydSYWlsIC8gQnVzJywgJ1NvbG8gQ2FyJ10sXG4gICAgY29sTGFiZWxzOiBbJ1NhdGlzZmllZCcsICdEaXNzYXRpc2ZpZWQnXSxcbiAgICBjb3VudHM6IFtcbiAgICAgIFsxNDQsIDk2XSxcbiAgICAgIFsxMjYsIDIzNF0sXG4gICAgXSxcbiAgICBmaWx0ZXJBeGlzOiAncm93JyxcbiAgICBmaWx0ZXJJbmRleDogMCxcbiAgICB0YXJnZXRSb3c6IDAsXG4gICAgdGFyZ2V0Q29sOiAwLFxuICAgIHRydWVQZXJjZW50OiA2MC4wLFxuICAgIHRyYXBHcmFuZFRvdGFsUGVyY2VudDogMjQuMCxcbiAgICBwZXJjZW50T3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AtZ3JhbmQnLFxuICAgICAgICBsYWJlbDogJzI0LjAlJyxcbiAgICAgICAgdmFsdWU6IDI0LjAsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBpc0dyYW5kVG90YWxUcmFwOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ0dyYW5kLXRvdGFsIHRyYXAhIDE0NCBcdTAwRjcgNjAwIGRpdmlkZXMgYnkgZXZlcnkgY29tbXV0ZXIgaW5zdGVhZCBvZiB0aGUgMjQwIFJhaWwvQnVzIHJpZGVycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLW1hcmcnLFxuICAgICAgICBsYWJlbDogJzQ1LjAlJyxcbiAgICAgICAgdmFsdWU6IDQ1LjAsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ01hcmdpbmFsIHJhdGUhIDI3MCBcdTAwRjcgNjAwIGNvbWJpbmVzIFJhaWwvQnVzIGFuZCBTb2xvIENhciBjb21tdXRlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncC1yZXYnLFxuICAgICAgICBsYWJlbDogJzUzLjMlJyxcbiAgICAgICAgdmFsdWU6IDUzLjMsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ1JldmVyc2VkIGNvbmRpdGlvbiEgMTQ0IFx1MDBGNyAyNzAgY29uZGl0aW9ucyBvbiBTYXRpc2ZpZWQgY29tbXV0ZXJzLCBub3QgUmFpbC9CdXMgcmlkZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AtdHJ1ZScsXG4gICAgICAgIGxhYmVsOiAnNjAuMCUnLFxuICAgICAgICB2YWx1ZTogNjAuMCxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdOYWlsZWQgaXQhIDE0NCBcdTAwRjcgMjQwID0gNjAuMCUgb2YgcmFpbC9idXMgY29tbXV0ZXJzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbW9lOiAzLjUsXG4gICAgY2lMb3c6IDU2LjUsXG4gICAgY2lIaWdoOiA2My41LFxuICAgIHRocmVzaG9sZFBlcmNlbnQ6IG51bGwsXG4gICAgbW9lUXVlc3Rpb246ICdXaXRoIGEgXHUwMEIxMy41JSBtYXJnaW4gb2YgZXJyb3IsIHNlbGVjdCB0aGUgdmFsaWQgY29uZmlkZW5jZSBpbnRlcnZhbCBhcm91bmQgNjAuMCU6JyxcbiAgICBtb2VPcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS10cnVlJyxcbiAgICAgICAgbGFiZWw6ICc1Ni41JSBcdTIwMTMgNjMuNSUgICg2MC4wJSBcdTAwQjEgMy41JSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnNTYuNSUgXHUyMDEzIDYzLjUlJyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCEgNjAuMCBcdTIyMTIgMy41ID0gNTYuNSUgYW5kIDYwLjAgKyAzLjUgPSA2My41JS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtLWhhbGYnLFxuICAgICAgICBsYWJlbDogJzU4LjMlIFx1MjAxMyA2MS44JSAgKFx1MDBCMTEuNzUlKScsXG4gICAgICAgIHNob3J0TGFiZWw6ICc1OC4zJSBcdTIwMTMgNjEuOCUnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdBcHBseSB0aGUgZnVsbCBcdTAwQjEzLjUlIGluIGJvdGggZGlyZWN0aW9ucyByYXRoZXIgdGhhbiBzcGxpdHRpbmcgaXQgaW4gaGFsZi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtLWRibCcsXG4gICAgICAgIGxhYmVsOiAnNTMuMCUgXHUyMDEzIDY3LjAlICAoXHUwMEIxNy4wJSknLFxuICAgICAgICBzaG9ydExhYmVsOiAnNTMuMCUgXHUyMDEzIDY3LjAlJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhhdCBpcyB0d2ljZSB0aGUgc3RhdGVkIG1hcmdpbiBvZiBlcnJvciAoXHUwMEIxNy4wJSBpbnN0ZWFkIG9mIFx1MDBCMTMuNSUpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20tdHJhcCcsXG4gICAgICAgIGxhYmVsOiAnMjAuNSUgXHUyMDEzIDI3LjUlICAoMjQuMCUgXHUwMEIxIDMuNSUpJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJzIwLjUlIFx1MjAxMyAyNy41JScsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ1RoYXQgY2VudGVycyBvbiB0aGUgaW5jb3JyZWN0IDI0LjAlIGdyYW5kLXRvdGFsIGZpZ3VyZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd5b3V0aC1oeWRyYXRpb24nLFxuICAgIGRlc2s6ICdTUE9SVFMgU0NJRU5DRScsXG4gICAgdGl0bGU6ICdZb3V0aCBTcG9ydHMgJiBIeWRyYXRpb24nLFxuICAgIHNhbXBsZU5vdGU6ICdSZWdpb25hbCBUcmFjayBNZWV0IFN0dWR5IChuID0gNDAwKScsXG4gICAgZHJhZnRIZWFkbGluZTogJ1wiT3ZlciBoYWxmICg1Mi44JSkgb2YgY3JhbXAtZnJlZSBhdGhsZXRlcyB1c2UgZWxlY3Ryb2x5dGUgYm90dGxlcyBcdTIwMTQgY2FzZSBjbG9zZWQhXCInLFxuICAgIHJld3JpdHRlbkhlYWRsaW5lOiAnNTIuOCUgKFx1MDBCMTQuNCUpIG9mIGNyYW1wLWZyZWUgYXRobGV0ZXMgdXNlZCBlbGVjdHJvbHl0ZSBib3R0bGVzIFx1MjAxNCBub3Qgc3RhdGlzdGljYWxseSBhYm92ZSA1MCUuJyxcbiAgICB2ZXJkaWN0OiAnQ09SUkVDVEVEJyxcbiAgICB2ZXJkaWN0U3VtbWFyeTogJ1N0YXRpc3RpY2FsbHkgc2hhcnAhIDEzMiBcdTAwRjcgMjUwID0gNTIuOCUsIGJ1dCBcdTAwQjE0LjQlIHNwYW5zIDQ4LjQlXHUyMDEzNTcuMiUsIHNvIFwiZGVmaW5pdGVseSBvdmVyIGhhbGZcIiBpcyBpbmNvbmNsdXNpdmUuJyxcbiAgICBjb25kaXRpb25hbFByb21wdDogJ0dpdmVuIHRoYXQgYW4gYXRobGV0ZSBoYWQgbm8gY3JhbXBzLCB3aGF0IHBlcmNlbnRhZ2UgdXNlZCBhbiBlbGVjdHJvbHl0ZSBib3R0bGU/JyxcbiAgICBnaXZlblBocmFzZTogJ2hhZCBubyBjcmFtcHMnLFxuICAgIHRhcmdldE91dGNvbWVQaHJhc2U6ICdFbGVjdHJvbHl0ZSBCb3R0bGUnLFxuICAgIHJvd0hlYWRlclRpdGxlOiAnSHlkcmF0aW9uIFBsYW4nLFxuICAgIGNvbEhlYWRlclRpdGxlOiAnQ3JhbXAgSW5jaWRlbmNlJyxcbiAgICByb3dMYWJlbHM6IFsnRWxlY3Ryb2x5dGUgQm90dGxlJywgJ1dhdGVyIE9ubHknXSxcbiAgICBjb2xMYWJlbHM6IFsnTm8gQ3JhbXBzJywgJ0hhZCBDcmFtcHMnXSxcbiAgICBjb3VudHM6IFtcbiAgICAgIFsxMzIsIDQ4XSxcbiAgICAgIFsxMTgsIDEwMl0sXG4gICAgXSxcbiAgICBmaWx0ZXJBeGlzOiAnY29sJyxcbiAgICBmaWx0ZXJJbmRleDogMCxcbiAgICB0YXJnZXRSb3c6IDAsXG4gICAgdGFyZ2V0Q29sOiAwLFxuICAgIHRydWVQZXJjZW50OiA1Mi44LFxuICAgIHRyYXBHcmFuZFRvdGFsUGVyY2VudDogMzMuMCxcbiAgICBwZXJjZW50T3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AtdHJ1ZScsXG4gICAgICAgIGxhYmVsOiAnNTIuOCUnLFxuICAgICAgICB2YWx1ZTogNTIuOCxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCEgMTMyIFx1MDBGNyAyNTAgPSA1Mi44JSBvZiB0aGUgTm8gQ3JhbXBzIGNvbHVtbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLWdyYW5kJyxcbiAgICAgICAgbGFiZWw6ICczMy4wJScsXG4gICAgICAgIHZhbHVlOiAzMy4wLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaXNHcmFuZFRvdGFsVHJhcDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdHcmFuZC10b3RhbCB0cmFwISAxMzIgXHUwMEY3IDQwMCBkaXZpZGVzIGJ5IGFsbCBhdGhsZXRlcyBpbnN0ZWFkIG9mIHRoZSAyNTAgY3JhbXAtZnJlZSBhdGhsZXRlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwLXJldicsXG4gICAgICAgIGxhYmVsOiAnNzMuMyUnLFxuICAgICAgICB2YWx1ZTogNzMuMyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnUmV2ZXJzZWQgY29uZGl0aW9uISAxMzIgXHUwMEY3IDE4MCBpcyBQKE5vIENyYW1wcyB8IEVsZWN0cm9seXRlKSwgbm90IFAoRWxlY3Ryb2x5dGUgfCBObyBDcmFtcHMpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AtbWFyZycsXG4gICAgICAgIGxhYmVsOiAnNDUuMCUnLFxuICAgICAgICB2YWx1ZTogNDUuMCxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhhdCBpcyAxODAgXHUwMEY3IDQwMCwgdGhlIG92ZXJhbGwgc2hhcmUgb2YgYXRobGV0ZXMgdXNpbmcgZWxlY3Ryb2x5dGUgYm90dGxlcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1vZTogNC40LFxuICAgIGNpTG93OiA0OC40LFxuICAgIGNpSGlnaDogNTcuMixcbiAgICB0aHJlc2hvbGRQZXJjZW50OiA1MCxcbiAgICBtb2VRdWVzdGlvbjogJ1dpdGggYSBcdTAwQjE0LjQlIG1hcmdpbiBvZiBlcnJvciwgaXMgXCJkZWZpbml0ZWx5IG92ZXIgaGFsZiAoNTAlKVwiIHN1cHBvcnRlZCBieSB0aGUgZGF0YT8nLFxuICAgIG1vZU9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtLXN1cCcsXG4gICAgICAgIGxhYmVsOiAnU3VwcG9ydGVkIFx1MjAxNCA1Mi44JSBpcyBhYm92ZSA1MCUnLFxuICAgICAgICBzaG9ydExhYmVsOiAnU3VwcG9ydGVkICg1Mi44JSA+IDUwJSknLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdDaGVjayA1Mi44JSBcdTIyMTIgNC40JSA9IDQ4LjQlLiBCZWNhdXNlIGl0IGRpcHMgYmVsb3cgNTAlLCB3ZSBjYW5ub3QgY2xhaW0gXCJkZWZpbml0ZWx5IG92ZXIgaGFsZi5cIicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20taW5jJyxcbiAgICAgICAgbGFiZWw6ICdJbmNvbmNsdXNpdmUgXHUyMDE0IGludGVydmFsIDQ4LjQlIHRvIDU3LjIlIGNyb3NzZXMgNTAlJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0luY29uY2x1c2l2ZSAoNDguNCVcdTIwMTM1Ny4yJSBjcm9zc2VzIDUwJSknLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ0dyZWF0IGNhdGNoISBXaGVuIGEgY29uZmlkZW5jZSBpbnRlcnZhbCBzdHJhZGRsZXMgNTAlLCB0aGUgbWFqb3JpdHkgY2xhaW0gaXMgc3RhdGlzdGljYWxseSBpbmNvbmNsdXNpdmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbS1yZWYnLFxuICAgICAgICBsYWJlbDogJ1JlZnV0ZWQgXHUyMDE0IGZld2VyIHRoYW4gaGFsZiB1c2UgZWxlY3Ryb2x5dGUgYm90dGxlcycsXG4gICAgICAgIHNob3J0TGFiZWw6ICdSZWZ1dGVkIChiZWxvdyA1MCUpJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVmFsdWVzIHVwIHRvIDU3LjIlIGFyZSBzdGlsbCBwbGF1c2libGUsIHNvIHRoZSBjbGFpbSBpcyBpbmNvbmNsdXNpdmUgcmF0aGVyIHRoYW4gcmVmdXRlZC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRhYmxlVG90YWxzKGM6IEF1ZGl0Q2FzZSkge1xuICBjb25zdCByb3dUb3RhbHM6IFtudW1iZXIsIG51bWJlcl0gPSBbXG4gICAgYy5jb3VudHNbMF1bMF0gKyBjLmNvdW50c1swXVsxXSxcbiAgICBjLmNvdW50c1sxXVswXSArIGMuY291bnRzWzFdWzFdLFxuICBdO1xuICBjb25zdCBjb2xUb3RhbHM6IFtudW1iZXIsIG51bWJlcl0gPSBbXG4gICAgYy5jb3VudHNbMF1bMF0gKyBjLmNvdW50c1sxXVswXSxcbiAgICBjLmNvdW50c1swXVsxXSArIGMuY291bnRzWzFdWzFdLFxuICBdO1xuICBjb25zdCBncmFuZFRvdGFsID0gcm93VG90YWxzWzBdICsgcm93VG90YWxzWzFdO1xuICBjb25zdCBzdWJncm91cFRvdGFsID1cbiAgICBjLmZpbHRlckF4aXMgPT09ICdyb3cnID8gcm93VG90YWxzW2MuZmlsdGVySW5kZXhdIDogY29sVG90YWxzW2MuZmlsdGVySW5kZXhdO1xuICBjb25zdCBudW1lcmF0b3IgPSBjLmNvdW50c1tjLnRhcmdldFJvd11bYy50YXJnZXRDb2xdO1xuICByZXR1cm4geyByb3dUb3RhbHMsIGNvbFRvdGFscywgZ3JhbmRUb3RhbCwgc3ViZ3JvdXBUb3RhbCwgbnVtZXJhdG9yIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdWRpdENhc2UsIEF1ZGl0U3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ2hhcnRBbmltU3RhdGUge1xuICB0cnVlQmFyOiBudW1iZXI7XG4gIHRyYXBCYXI6IG51bWJlcjtcbiAgY2lSZXZlYWw6IG51bWJlcjtcbiAgcHVsc2U6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBTdWJ0bGUgYW5pbWF0ZWQgZWRpdG9yaWFsIGRvdC1ncmlkICYgcmlzaW5nIG1pY3JvLXRpY2tzIGJhY2tncm91bmQgY2FudmFzXG4gKiBzbyB0aGUgZ2FtZSB2aWV3cG9ydCBhbHdheXMgaGFzIGEgbGl2ZSwgY2FsbSBuZXdzcm9vbS1hbmFseXRpY3MgY2FudmFzIGxheWVyLlxuICovXG5leHBvcnQgY2xhc3MgRWRpdG9yaWFsQmFja2Ryb3Age1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxO1xuICBwcml2YXRlIGhlaWdodCA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIGJhY2tkcm9wJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEsIHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgcmVjdC5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHRpY2soZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBlZGl0b3JpYWwgcGFwZXIgZ3JpZCBkb3RzXG4gICAgY29uc3Qgc3BhY2luZyA9IDMyO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOSwgMzQsIDU2LCAwLjA1NSknO1xuICAgIGZvciAobGV0IHggPSBzcGFjaW5nICogMC41OyB4IDwgdGhpcy53aWR0aDsgeCArPSBzcGFjaW5nKSB7XG4gICAgICBmb3IgKGxldCB5ID0gc3BhY2luZyAqIDAuNTsgeSA8IHRoaXMuaGVpZ2h0OyB5ICs9IHNwYWNpbmcpIHtcbiAgICAgICAgY3R4LmZpbGxSZWN0KHgsIHksIDEuNSwgMS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bGUgYW5pbWF0ZWQgYW5hbHl0aWNzIHRyZW5kbGluZXMgYWxvbmcgdGhlIGxvd2VyIGJhY2tncm91bmQgZWRnZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMsIDEyMiwgMTE0LCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY29uc3QgYmFzZVkgPSB0aGlzLmhlaWdodCAqIDAuODY7XG4gICAgY29uc3Qgc3RlcFggPSBNYXRoLm1heCgyNCwgdGhpcy53aWR0aCAvIDI4KTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB0aGlzLndpZHRoICsgc3RlcFg7IHggKz0gc3RlcFgpIHtcbiAgICAgIGNvbnN0IHdhdmUgPVxuICAgICAgICBNYXRoLnNpbih4ICogMC4wMDggKyB0aGlzLnRpbWUgKiAwLjQ1KSAqIDE0ICtcbiAgICAgICAgTWF0aC5jb3MoeCAqIDAuMDE3IC0gdGhpcy50aW1lICogMC4zKSAqIDc7XG4gICAgICBjb25zdCB5ID0gYmFzZVkgKyB3YXZlO1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxNywgMTE5LCA2LCAwLjA2NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjb25zdCBiYXNlWTIgPSB0aGlzLmhlaWdodCAqIDAuOTE7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdGhpcy53aWR0aCArIHN0ZXBYOyB4ICs9IHN0ZXBYKSB7XG4gICAgICBjb25zdCB3YXZlID1cbiAgICAgICAgTWF0aC5jb3MoeCAqIDAuMDEgLSB0aGlzLnRpbWUgKiAwLjM1KSAqIDEwICtcbiAgICAgICAgTWF0aC5zaW4oeCAqIDAuMDIgKyB0aGlzLnRpbWUgKiAwLjI1KSAqIDU7XG4gICAgICBjb25zdCB5ID0gYmFzZVkyICsgd2F2ZTtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG4vKipcbiAqIExpdmUgQ2FudmFzIDJEIG5ld3Nyb29tIGNoYXJ0OlxuICogLSBBbmltYXRlZCBjb21wYXJpc29uIGJhcnMgKFRydWUgQ29uZGl0aW9uYWwgJSB2cyBHcmFuZC1Ub3RhbCBUcmFwICUpXG4gKiAtIEFuaW1hdGVkIE1hcmdpbi1vZi1FcnJvciBDb25maWRlbmNlIEludGVydmFsIGJhbmQgd2l0aCA1MCUvNTUlIHRocmVzaG9sZCBsaW5lXG4gKi9cbmV4cG9ydCBjbGFzcyBBdWRpdENoYXJ0UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAzMjA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gMTYwO1xuICBwcml2YXRlIGFuaW06IENoYXJ0QW5pbVN0YXRlID0ge1xuICAgIHRydWVCYXI6IDAsXG4gICAgdHJhcEJhcjogMCxcbiAgICBjaVJldmVhbDogMCxcbiAgICBwdWxzZTogMCxcbiAgfTtcbiAgcHJpdmF0ZSBjdXJyZW50Q2FzZTogQXVkaXRDYXNlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudFN0ZXA6IEF1ZGl0U3RlcCA9ICdmaWx0ZXInO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBjaGFydCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgyMDAsIHJlY3Qud2lkdGggfHwgMzIwKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDExMiwgcmVjdC5oZWlnaHQgfHwgMTUwKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIHNldENhc2VTdGF0ZShhdWRpdENhc2U6IEF1ZGl0Q2FzZSwgc3RlcDogQXVkaXRTdGVwLCByZXNldEJhcnMgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudENhc2UgPSBhdWRpdENhc2U7XG4gICAgdGhpcy5jdXJyZW50U3RlcCA9IHN0ZXA7XG4gICAgaWYgKHJlc2V0QmFycykge1xuICAgICAgdGhpcy5hbmltLnRydWVCYXIgPSAwO1xuICAgICAgdGhpcy5hbmltLnRyYXBCYXIgPSAwO1xuICAgICAgdGhpcy5hbmltLmNpUmV2ZWFsID0gMDtcbiAgICB9XG4gIH1cblxuICB0aWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW0ucHVsc2UgKz0gZHQgKiAzO1xuICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRDYXNlO1xuICAgIGlmICghYykgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2hvd0JhcnMgPSB0aGlzLmN1cnJlbnRTdGVwID09PSAnbW9lJyB8fCB0aGlzLmN1cnJlbnRTdGVwID09PSAndmVyZGljdCc7XG4gICAgY29uc3Qgc2hvd0NpID0gdGhpcy5jdXJyZW50U3RlcCA9PT0gJ21vZScgfHwgdGhpcy5jdXJyZW50U3RlcCA9PT0gJ3ZlcmRpY3QnO1xuICAgIGNvbnN0IHRhcmdldFRydWUgPSBzaG93QmFycyA/IGMudHJ1ZVBlcmNlbnQgOiB0aGlzLmN1cnJlbnRTdGVwID09PSAncGVyY2VudCcgPyAxMiA6IDQ7XG4gICAgY29uc3QgdGFyZ2V0VHJhcCA9IHNob3dCYXJzID8gYy50cmFwR3JhbmRUb3RhbFBlcmNlbnQgOiB0aGlzLmN1cnJlbnRTdGVwID09PSAncGVyY2VudCcgPyA4IDogNDtcbiAgICBjb25zdCB0YXJnZXRDaSA9IHNob3dDaSA/IDEgOiAwO1xuXG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLm1pbigxLCBkdCAqIDcuNSk7XG4gICAgdGhpcy5hbmltLnRydWVCYXIgKz0gKHRhcmdldFRydWUgLSB0aGlzLmFuaW0udHJ1ZUJhcikgKiBzcGVlZDtcbiAgICB0aGlzLmFuaW0udHJhcEJhciArPSAodGFyZ2V0VHJhcCAtIHRoaXMuYW5pbS50cmFwQmFyKSAqIHNwZWVkO1xuICAgIHRoaXMuYW5pbS5jaVJldmVhbCArPSAodGFyZ2V0Q2kgLSB0aGlzLmFuaW0uY2lSZXZlYWwpICogc3BlZWQ7XG5cbiAgICB0aGlzLnJlbmRlcihjKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKGM6IEF1ZGl0Q2FzZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgcGFkWCA9IDE0O1xuICAgIGNvbnN0IGlubmVyVyA9IHcgLSBwYWRYICogMjtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSBoIDwgMTM1O1xuXG4gICAgLy8gU3VidGxlIGNoYXJ0IHBhcGVyIGJhY2tncm91bmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGQUY4RjMnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFZlcnRpY2FsIGdyaWRsaW5lcyAoMCUsIDI1JSwgNTAlLCA3NSUsIDEwMCUpXG4gICAgY29uc3QgYmFyQXJlYVRvcCA9IGlzQ29tcGFjdCA/IDE4IDogMjI7XG4gICAgY29uc3QgYmFyQXJlYUJvdHRvbSA9IGlzQ29tcGFjdCA/IGggKiAwLjU2IDogaCAqIDAuNTU7XG4gICAgZm9yIChsZXQgcGN0ID0gMDsgcGN0IDw9IDEwMDsgcGN0ICs9IDI1KSB7XG4gICAgICBjb25zdCBneCA9IHBhZFggKyAocGN0IC8gMTAwKSAqIGlubmVyVztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHBjdCA9PT0gNTAgPyAncmdiYSgxOSwgMzQsIDU2LCAwLjIyKScgOiAncmdiYSgxOSwgMzQsIDU2LCAwLjA4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gcGN0ID09PSA1MCA/IDEuMiA6IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGd4LCBiYXJBcmVhVG9wIC0gNCk7XG4gICAgICBjdHgubGluZVRvKGd4LCBiYXJBcmVhQm90dG9tKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBIZWFkZXIgbGFiZWxcbiAgICBjdHguZm9udCA9IGA3MDAgJHtpc0NvbXBhY3QgPyAxMCA6IDExfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzQ3NTU2OSc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY29uc3Qgc2hvd1NvbHZlZCA9IHRoaXMuY3VycmVudFN0ZXAgPT09ICdtb2UnIHx8IHRoaXMuY3VycmVudFN0ZXAgPT09ICd2ZXJkaWN0JztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBzaG93U29sdmVkID8gJ0xJVkUgQ0hBUlQ6IFRSVUUgQ09ORElUSU9OQUwgdnMuIEdSQU5ELVRPVEFMIFRSQVAnIDogJ0xJVkUgQ0hBUlQ6IExPQ0sgU1VCR1JPVVAgJiBTT0xWRSAlJyxcbiAgICAgIHBhZFgsXG4gICAgICA1LFxuICAgICk7XG5cbiAgICBjb25zdCBiYXJIID0gaXNDb21wYWN0ID8gMTYgOiAyMDtcbiAgICBjb25zdCBiYXJHYXAgPSBpc0NvbXBhY3QgPyA4IDogMTA7XG4gICAgY29uc3QgeTEgPSBiYXJBcmVhVG9wICsgNDtcbiAgICBjb25zdCB5MiA9IHkxICsgYmFySCArIGJhckdhcDtcblxuICAgIC8vIEJhciAxOiBUcnVlIENvbmRpdGlvbmFsICVcbiAgICB0aGlzLmRyYXdCYXIoXG4gICAgICBwYWRYLFxuICAgICAgeTEsXG4gICAgICBpbm5lclcsXG4gICAgICBiYXJILFxuICAgICAgdGhpcy5hbmltLnRydWVCYXIsXG4gICAgICBzaG93U29sdmVkID8gJyMwRDdBNzInIDogJyM5NEEzQjgnLFxuICAgICAgc2hvd1NvbHZlZCA/IGBDb25kaXRpb25hbDogJHtjLnRydWVQZXJjZW50LnRvRml4ZWQoMSl9JWAgOiAnQ29uZGl0aW9uYWw6IC0tLi0lJyxcbiAgICAgIGlzQ29tcGFjdCxcbiAgICApO1xuXG4gICAgLy8gQmFyIDI6IEdyYW5kLVRvdGFsIFRyYXAgJVxuICAgIHRoaXMuZHJhd0JhcihcbiAgICAgIHBhZFgsXG4gICAgICB5MixcbiAgICAgIGlubmVyVyxcbiAgICAgIGJhckgsXG4gICAgICB0aGlzLmFuaW0udHJhcEJhcixcbiAgICAgIHNob3dTb2x2ZWQgPyAnI0RDMjYyNicgOiAnI0NCRDVFMScsXG4gICAgICBzaG93U29sdmVkID8gYEdyYW5kLVRvdGFsIFRyYXA6ICR7Yy50cmFwR3JhbmRUb3RhbFBlcmNlbnQudG9GaXhlZCgxKX0lYCA6ICdHcmFuZC1Ub3RhbCBUcmFwOiAtLS4tJScsXG4gICAgICBpc0NvbXBhY3QsXG4gICAgKTtcblxuICAgIC8vIEJvdHRvbSBzZWN0aW9uOiBNYXJnaW4tb2YtRXJyb3IgQ29uZmlkZW5jZSBJbnRlcnZhbCBudW1iZXIgbGluZVxuICAgIGNvbnN0IGNpVG9wID0gYmFyQXJlYUJvdHRvbSArIChpc0NvbXBhY3QgPyAxMCA6IDE0KTtcbiAgICBjb25zdCB0cmFja1kgPSBjaVRvcCArIChpc0NvbXBhY3QgPyAxOCA6IDIyKTtcblxuICAgIGN0eC5mb250ID0gYDcwMCAke2lzQ29tcGFjdCA/IDEwIDogMTF9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTMyMjM4JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgIHNob3dTb2x2ZWRcbiAgICAgICAgPyBgOTUlIENJIChcdTAwQjEke2MubW9lLnRvRml4ZWQoMSl9JSk6ICR7Yy5jaUxvdy50b0ZpeGVkKDEpfSUgXHUyMDEzICR7Yy5jaUhpZ2gudG9GaXhlZCgxKX0lYFxuICAgICAgICA6ICc5NSUgQ09ORklERU5DRSBJTlRFUlZBTDogQVdBSVRJTkcgU1RFUCAyJyxcbiAgICAgIHBhZFgsXG4gICAgICBjaVRvcCxcbiAgICApO1xuXG4gICAgLy8gQmFzZSBudW1iZXIgbGluZSB0cmFjayAoMCUgdG8gMTAwJSlcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0NCRDVFMSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZFgsIHRyYWNrWSk7XG4gICAgY3R4LmxpbmVUbyhwYWRYICsgaW5uZXJXLCB0cmFja1kpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNjYWxlIHRpY2tzIDAsIDI1LCA1MCwgNzUsIDEwMFxuICAgIGN0eC5mb250ID0gYDQwMCAke2lzQ29tcGFjdCA/IDkgOiAxMH1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2NDc0OEInO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGNvbnN0IHRpY2sgb2YgWzAsIDI1LCA1MCwgNzUsIDEwMF0pIHtcbiAgICAgIGNvbnN0IHR4ID0gcGFkWCArICh0aWNrIC8gMTAwKSAqIGlubmVyVztcbiAgICAgIGN0eC5maWxsVGV4dChgJHt0aWNrfSVgLCB0eCwgdHJhY2tZICsgNyk7XG4gICAgfVxuXG4gICAgLy8gVGhyZXNob2xkIG1hcmtlciAoZS5nLiwgNTAlIG9yIDU1JSlcbiAgICBpZiAoYy50aHJlc2hvbGRQZXJjZW50ICE9PSBudWxsKSB7XG4gICAgICBjb25zdCB0aHJlc2hYID0gcGFkWCArIChjLnRocmVzaG9sZFBlcmNlbnQgLyAxMDApICogaW5uZXJXO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRDk3NzA2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odGhyZXNoWCwgdHJhY2tZIC0gMTIpO1xuICAgICAgY3R4LmxpbmVUbyh0aHJlc2hYLCB0cmFja1kgKyA4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29uZmlkZW5jZSBpbnRlcnZhbCB3aGlza2VyICYgZG90XG4gICAgaWYgKHRoaXMuYW5pbS5jaVJldmVhbCA+IDAuMDMpIHtcbiAgICAgIGNvbnN0IGNlbnRlciA9IGMudHJ1ZVBlcmNlbnQ7XG4gICAgICBjb25zdCBoYWxmU3BhbiA9IGMubW9lICogdGhpcy5hbmltLmNpUmV2ZWFsO1xuICAgICAgY29uc3QgeExvdyA9IHBhZFggKyAoKGNlbnRlciAtIGhhbGZTcGFuKSAvIDEwMCkgKiBpbm5lclc7XG4gICAgICBjb25zdCB4SGlnaCA9IHBhZFggKyAoKGNlbnRlciArIGhhbGZTcGFuKSAvIDEwMCkgKiBpbm5lclc7XG4gICAgICBjb25zdCB4TWlkID0gcGFkWCArIChjZW50ZXIgLyAxMDApICogaW5uZXJXO1xuICAgICAgY29uc3QgY3Jvc3NlcyA9XG4gICAgICAgIGMudGhyZXNob2xkUGVyY2VudCAhPT0gbnVsbCAmJlxuICAgICAgICBjLmNpTG93IDw9IGMudGhyZXNob2xkUGVyY2VudCAmJlxuICAgICAgICBjLmNpSGlnaCA+PSBjLnRocmVzaG9sZFBlcmNlbnQ7XG5cbiAgICAgIC8vIFNoYWRlZCBpbnRlcnZhbCBiYW5kXG4gICAgICBjdHguZmlsbFN0eWxlID0gY3Jvc3Nlc1xuICAgICAgICA/ICdyZ2JhKDIxNywgMTE5LCA2LCAwLjI1KSdcbiAgICAgICAgOiAncmdiYSgxMywgMTIyLCAxMTQsIDAuMjQpJztcbiAgICAgIGN0eC5maWxsUmVjdCh4TG93LCB0cmFja1kgLSA3LCBNYXRoLm1heCgyLCB4SGlnaCAtIHhMb3cpLCAxNCk7XG5cbiAgICAgIC8vIEludGVydmFsIGJhciArIGVuZCBjYXBzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjcm9zc2VzID8gJyNCNDUzMDknIDogJyMwRDdBNzInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHhMb3csIHRyYWNrWSk7XG4gICAgICBjdHgubGluZVRvKHhIaWdoLCB0cmFja1kpO1xuICAgICAgY3R4Lm1vdmVUbyh4TG93LCB0cmFja1kgLSA3KTtcbiAgICAgIGN0eC5saW5lVG8oeExvdywgdHJhY2tZICsgNyk7XG4gICAgICBjdHgubW92ZVRvKHhIaWdoLCB0cmFja1kgLSA3KTtcbiAgICAgIGN0eC5saW5lVG8oeEhpZ2gsIHRyYWNrWSArIDcpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBQb2ludCBlc3RpbWF0ZSBkb3RcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzEzMjIzOCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHhNaWQsIHRyYWNrWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhcihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIG1heFc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcGN0OiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIC8vIFRyYWNrIGJhY2tncm91bmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNFQUU2REMnO1xuICAgIGN0eC5maWxsUmVjdCh4LCB5LCBtYXhXLCBoKTtcblxuICAgIC8vIEZpbGxlZCBiYXJcbiAgICBjb25zdCBmaWxsVyA9IE1hdGgubWF4KDAsIE1hdGgubWluKG1heFcsIChwY3QgLyAxMDApICogbWF4VykpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHguZmlsbFJlY3QoeCwgeSwgZmlsbFcsIGgpO1xuXG4gICAgLy8gTGFiZWxcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTAgOiAxMX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY29uc3QgdGV4dFcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgIGlmIChmaWxsVyA+IHRleHRXICsgMTQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB4ICsgNywgeSArIGggLyAyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMTMyMjM4JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsIHggKyBmaWxsVyArIDYsIHkgKyBoIC8gMik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE5ld3Nyb29tQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEFVRElUX0NBU0VTLCBnZXRUYWJsZVRvdGFscyB9IGZyb20gJy4vY2FzZXMnO1xuaW1wb3J0IHsgQXVkaXRDaGFydFJlbmRlcmVyLCBFZGl0b3JpYWxCYWNrZHJvcCB9IGZyb20gJy4vY2hhcnRDYW52YXMnO1xuaW1wb3J0IHR5cGUge1xuICBBdWRpdENhc2UsXG4gIEF1ZGl0U3RlcCxcbiAgRmlsdGVyQXhpcyxcbiAgR2FtZUhhbmRsZSxcbiAgUnVudGltZUdhbWVTdGF0ZSxcbiAgU2F2ZWRSZWNvcmRzLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnc3ViZ3JvdXBfZmFjdF9jaGVja19yZWNvcmRzX3YxJztcblxuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBTYXZlZFJlY29yZHMgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdEFjY3VyYWN5OiAwLFxuICBzaGlmdHNDb21wbGV0ZWQ6IDAsXG59O1xuXG5mdW5jdGlvbiBjb21wdXRlUmFuayhhY2N1cmFjeTogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKGFjY3VyYWN5ID49IDkyKSByZXR1cm4gJ0NISUVGIERBVEEgRURJVE9SJztcbiAgaWYgKGFjY3VyYWN5ID49IDc4KSByZXR1cm4gJ1NFTklPUiBGQUNULUNIRUNLRVInO1xuICBpZiAoYWNjdXJhY3kgPj0gNjApIHJldHVybiAnQ09QWSBERVNLIEFOQUxZU1QnO1xuICByZXR1cm4gJ0pVTklPUiBORVdTUk9PTSBJTlRFUk4nO1xufVxuXG5jbGFzcyBTdWJncm91cEZhY3RDaGVja0FwcCB7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgTmV3c3Jvb21BdWRpbygpO1xuICBwcml2YXRlIGJhY2tkcm9wOiBFZGl0b3JpYWxCYWNrZHJvcDtcbiAgcHJpdmF0ZSBjaGFydDogQXVkaXRDaGFydFJlbmRlcmVyO1xuICBwcml2YXRlIHJlY29yZHM6IFNhdmVkUmVjb3JkcyA9IHsgLi4uREVGQVVMVF9SRUNPUkRTIH07XG4gIHByaXZhdGUgd3JvbmdJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG5cbiAgcmVhZG9ubHkgc3RhdGU6IFJ1bnRpbWVHYW1lU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIHN0cmVhazogMCxcbiAgICBiZXN0U3RyZWFrOiAwLFxuICAgIGNhc2VJbmRleDogMCxcbiAgICB0b3RhbENhc2VzOiBBVURJVF9DQVNFUy5sZW5ndGgsXG4gICAgc3RlcDogJ2ZpbHRlcicsXG4gICAgY29ycmVjdFN0ZXBzOiAwLFxuICAgIHRvdGFsQXR0ZW1wdHM6IDAsXG4gICAgbWlzdGFrZXNPbkN1cnJlbnRTdGVwOiAwLFxuICAgIGNhc2VzQXVkaXRlZDogMCxcbiAgICBjYXNlc0NsZWFuOiAwLFxuICAgIG11dGVkOiBmYWxzZSxcbiAgICBwYXVzZWQ6IGZhbHNlLFxuICAgIGVsYXBzZWRTZWNvbmRzOiAwLFxuICAgIHBsYXllcjoge1xuICAgICAgeDogMCxcbiAgICAgIHk6IDAsXG4gICAgICByYW5rOiAnQ09QWSBERVNLIEFOQUxZU1QnLFxuICAgIH0sXG4gIH07XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtc2NyZWVuJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXNjcmVlbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJlc3RSZWNvcmRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZXN0LXJlY29yZCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkQ2FzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2FzZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQWNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hY2MnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjYXNlRGVzayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWRlc2snKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXNlU2FtcGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2Utc2FtcGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGVhZGxpbmVUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlYWRsaW5lLXRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2ZXJkaWN0U3RhbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVyZGljdC1zdGFtcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb21wdFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvbXB0LXRleHQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGZpbHRlclN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaWx0ZXItc3RhdHVzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZnJlcVRhYmxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZyZXEtdGFibGUnKSBhcyBIVE1MVGFibGVFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGF1ZGl0QWN0aW9uQXJlYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdWRpdC1hY3Rpb24tYXJlYScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc3RlcFBpbGwxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtcGlsbC0xJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RlcFBpbGwyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtcGlsbC0yJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RlcFBpbGwzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtcGlsbC0zJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdW1SYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktcmFuaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bVN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN1YicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bUNhc2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1jYXNlcycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bUFjYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYWNjJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYmVzdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGJnQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JnLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGNoYXJ0Q2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXJ0LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuYmFja2Ryb3AgPSBuZXcgRWRpdG9yaWFsQmFja2Ryb3AoYmdDYW52YXMpO1xuICAgIHRoaXMuY2hhcnQgPSBuZXcgQXVkaXRDaGFydFJlbmRlcmVyKGNoYXJ0Q2FudmFzKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG4gICAgdm9pZCB0aGlzLmluaXRBc3luYygpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGluaXRBc3luYygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHkgPz8gUHJvbWlzZS5yZXNvbHZlKCksXG4gICAgICB0aGlzLmF1ZGlvLnByZWxvYWQoKSxcbiAgICAgIHRoaXMuaHlkcmF0ZVJlY29yZHMoKSxcbiAgICBdKTtcbiAgICB0aGlzLnN0YXRlLm11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5yZW5kZXJCZXN0UmVjb3JkTGluZSgpO1xuICAgIHRoaXMuYmFja2Ryb3AucmVzaXplKCk7XG4gICAgdGhpcy5jaGFydC5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVJlY29yZHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUmVjb3Jkcz4oU1RPUkFHRV9LRVksIERFRkFVTFRfUkVDT1JEUyk7XG4gICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFNjb3JlKSA/IGxvYWRlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgICBiZXN0QWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdEFjY3VyYWN5KSA/IGxvYWRlZC5iZXN0QWNjdXJhY3kgOiAwLFxuICAgICAgICBzaGlmdHNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuc2hpZnRzQ29tcGxldGVkKSA/IGxvYWRlZC5zaGlmdHNDb21wbGV0ZWQgOiAwLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJlc3RSZWNvcmRMaW5lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlY29yZHMuc2hpZnRzQ29tcGxldGVkID4gMCkge1xuICAgICAgdGhpcy5iZXN0UmVjb3JkRWwudGV4dENvbnRlbnQgPSBgQmVzdCBTY29yZTogJHt0aGlzLnJlY29yZHMuYmVzdFNjb3JlfSBcdTIwMjIgQmVzdCBBY2N1cmFjeTogJHt0aGlzLnJlY29yZHMuYmVzdEFjY3VyYWN5fSUgXHUyMDIyICR7QVVESVRfQ0FTRVMubGVuZ3RofSBDYXNlc2A7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmVzdFJlY29yZEVsLnRleHRDb250ZW50ID0gYCR7QVVESVRfQ0FTRVMubGVuZ3RofSBTdXJ2ZXkgQ2FzZXMgXHUyMDIyIE5ld3Nyb29tIFNoaWZ0IFJlYWR5YDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgY29uc3QgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIGJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGF0ZS5tdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5iYWNrZHJvcC5yZXNpemUoKTtcbiAgICAgIHRoaXMuY2hhcnQucmVzaXplKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuc3RhdGUubXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnN0ZXAgPT09ICd2ZXJkaWN0JyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLm5leHRDYXNlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YXRlLnN0ZXAgPT09ICdwZXJjZW50Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IGMucGVyY2VudE9wdGlvbnMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RQZXJjZW50KGMucGVyY2VudE9wdGlvbnNbaWR4XS5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5zdGVwID09PSAnbW9lJykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IGMubW9lT3B0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdE1vZShjLm1vZU9wdGlvbnNbaWR4XS5pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLnN0YXRlLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5tYXgoMCwgTnVtYmVyLmlzRmluaXRlKHNlY29uZHMpID8gc2Vjb25kcyA6IDApO1xuICAgICAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICAgICAgbGV0IHJlbSA9IGR0O1xuICAgICAgICB3aGlsZSAocmVtID4gMCkge1xuICAgICAgICAgIGNvbnN0IHNsaWNlID0gTWF0aC5taW4oc3RlcFNpemUsIHJlbSk7XG4gICAgICAgICAgdGhpcy50aWNrKHNsaWNlKTtcbiAgICAgICAgICByZW0gLT0gc2xpY2U7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRTaGlmdDogKCkgPT4gdGhpcy5zdGFydFNoaWZ0KCksXG4gICAgICBzZWxlY3RGaWx0ZXI6IChheGlzLCBpbmRleCkgPT4gdGhpcy5zZWxlY3RGaWx0ZXIoYXhpcywgaW5kZXgpLFxuICAgICAgc2VsZWN0UGVyY2VudDogKG9wdGlvbklkKSA9PiB0aGlzLnNlbGVjdFBlcmNlbnQob3B0aW9uSWQpLFxuICAgICAgc2VsZWN0TW9lOiAob3B0aW9uSWQpID0+IHRoaXMuc2VsZWN0TW9lKG9wdGlvbklkKSxcbiAgICAgIG5leHRDYXNlOiAoKSA9PiB0aGlzLm5leHRDYXNlKCksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IGZyYW1lID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5sYXN0VGltZXN0YW1wKSB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0cztcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHRzO1xuICAgICAgaWYgKCF0aGlzLnN0YXRlLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnRpY2soZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfVxuXG4gIHByaXZhdGUgdGljayhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5lbGFwc2VkU2Vjb25kcyArPSBkdDtcbiAgICB0aGlzLmJhY2tkcm9wLnRpY2soZHQpO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmNoYXJ0LnRpY2soZHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLnN0YXRlLm11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50Q2FzZSgpOiBBdWRpdENhc2Uge1xuICAgIHJldHVybiBBVURJVF9DQVNFU1tNYXRoLm1pbih0aGlzLnN0YXRlLmNhc2VJbmRleCwgQVVESVRfQ0FTRVMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY2N1cmFjeSgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLnN0YXRlLnRvdGFsQXR0ZW1wdHMgPT09IDApIHJldHVybiAxMDA7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHRoaXMuc3RhdGUuY29ycmVjdFN0ZXBzIC8gdGhpcy5zdGF0ZS50b3RhbEF0dGVtcHRzKSAqIDEwMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENhc2UudGV4dENvbnRlbnQgPSBgQ0FTRSAke3RoaXMuc3RhdGUuY2FzZUluZGV4ICsgMX0gLyAke0FVRElUX0NBU0VTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdGF0ZS5zdHJlYWspO1xuICAgIGNvbnN0IGFjYyA9IHRoaXMuZ2V0QWNjdXJhY3koKTtcbiAgICB0aGlzLmh1ZEFjYy50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5yYW5rID0gY29tcHV0ZVJhbmsoYWNjKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0Jhci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja0Jhci5jbGFzc0xpc3QucmVtb3ZlKCdpcy1lcnJvcicsICdpcy1zdWNjZXNzJyk7XG4gICAgaWYgKHRvbmUgPT09ICdlcnJvcicpIHRoaXMuZmVlZGJhY2tCYXIuY2xhc3NMaXN0LmFkZCgnaXMtZXJyb3InKTtcbiAgICBpZiAodG9uZSA9PT0gJ3N1Y2Nlc3MnKSB0aGlzLmZlZWRiYWNrQmFyLmNsYXNzTGlzdC5hZGQoJ2lzLXN1Y2Nlc3MnKTtcbiAgfVxuXG4gIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSA9IDA7XG4gICAgdGhpcy5zdGF0ZS5saXZlcyA9IDM7XG4gICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc3RhdGUuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGF0ZS5jYXNlSW5kZXggPSAwO1xuICAgIHRoaXMuc3RhdGUuc3RlcCA9ICdmaWx0ZXInO1xuICAgIHRoaXMuc3RhdGUuY29ycmVjdFN0ZXBzID0gMDtcbiAgICB0aGlzLnN0YXRlLnRvdGFsQXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuc3RhdGUubWlzdGFrZXNPbkN1cnJlbnRTdGVwID0gMDtcbiAgICB0aGlzLnN0YXRlLmNhc2VzQXVkaXRlZCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5jYXNlc0NsZWFuID0gMDtcbiAgICB0aGlzLndyb25nSWRzLmNsZWFyKCk7XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdhbWVTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmxvYWRDYXNlKDApO1xuICAgIC8vIEVuc3VyZSBjYW52YXMgbWVhc3VyZXMgY2xlYW5seSBhZnRlciBiZWNvbWluZyB2aXNpYmxlXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHtcbiAgICAgIHRoaXMuY2hhcnQucmVzaXplKCk7XG4gICAgICB0aGlzLmJhY2tkcm9wLnJlc2l6ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ2FzZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5jYXNlSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLnN0YXRlLnN0ZXAgPSAnZmlsdGVyJztcbiAgICB0aGlzLnN0YXRlLm1pc3Rha2VzT25DdXJyZW50U3RlcCA9IDA7XG4gICAgdGhpcy53cm9uZ0lkcy5jbGVhcigpO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICB0aGlzLmNhc2VEZXNrLnRleHRDb250ZW50ID0gYy5kZXNrO1xuICAgIHRoaXMuY2FzZVNhbXBsZS50ZXh0Q29udGVudCA9IGMuc2FtcGxlTm90ZTtcbiAgICB0aGlzLmhlYWRsaW5lVGV4dC50ZXh0Q29udGVudCA9IGMuZHJhZnRIZWFkbGluZTtcbiAgICB0aGlzLmhlYWRsaW5lVGV4dC5jbGFzc0xpc3QucmVtb3ZlKCdjb3JyZWN0ZWQnKTtcbiAgICB0aGlzLnZlcmRpY3RTdGFtcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZlcmRpY3RTdGFtcC5jbGFzc0xpc3QucmVtb3ZlKCd2ZXJpZmllZCcpO1xuICAgIHRoaXMucHJvbXB0VGV4dC50ZXh0Q29udGVudCA9IGMuY29uZGl0aW9uYWxQcm9tcHQ7XG5cbiAgICB0aGlzLmNoYXJ0LnNldENhc2VTdGF0ZShjLCAnZmlsdGVyJywgdHJ1ZSk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgIGBTdGVwIDE6IENsaWNrIHRoZSBleGFjdCByb3cgb3IgY29sdW1uIGhlYWRlciBmb3IgXCIke2MuZ2l2ZW5QaHJhc2V9XCIgdG8gaXNvbGF0ZSB0aGUgdHJ1ZSBkZW5vbWluYXRvci5gLFxuICAgICAgJ25ldXRyYWwnLFxuICAgICk7XG5cbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMucmVuZGVyU3RlcFBpbGxzKCk7XG4gICAgdGhpcy5yZW5kZXJUYWJsZSgpO1xuICAgIHRoaXMucmVuZGVyQWN0aW9uUGFuZWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RlcFBpbGxzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSB0aGlzLnN0YXRlLnN0ZXA7XG4gICAgY29uc3Qgc2V0UGlsbCA9IChlbDogSFRNTEVsZW1lbnQsIHN0YXR1czogJ2lkbGUnIHwgJ2FjdGl2ZScgfCAnZG9uZScpID0+IHtcbiAgICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScsICdkb25lJyk7XG4gICAgICBpZiAoc3RhdHVzICE9PSAnaWRsZScpIGVsLmNsYXNzTGlzdC5hZGQoc3RhdHVzKTtcbiAgICB9O1xuICAgIHNldFBpbGwodGhpcy5zdGVwUGlsbDEsIHN0ZXAgPT09ICdmaWx0ZXInID8gJ2FjdGl2ZScgOiAnZG9uZScpO1xuICAgIHNldFBpbGwoXG4gICAgICB0aGlzLnN0ZXBQaWxsMixcbiAgICAgIHN0ZXAgPT09ICdmaWx0ZXInID8gJ2lkbGUnIDogc3RlcCA9PT0gJ3BlcmNlbnQnID8gJ2FjdGl2ZScgOiAnZG9uZScsXG4gICAgKTtcbiAgICBzZXRQaWxsKFxuICAgICAgdGhpcy5zdGVwUGlsbDMsXG4gICAgICBzdGVwID09PSAnbW9lJyA/ICdhY3RpdmUnIDogc3RlcCA9PT0gJ3ZlcmRpY3QnID8gJ2RvbmUnIDogJ2lkbGUnLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRhYmxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgeyByb3dUb3RhbHMsIGNvbFRvdGFscywgZ3JhbmRUb3RhbCB9ID0gZ2V0VGFibGVUb3RhbHMoYyk7XG4gICAgY29uc3QgbG9ja2VkID0gdGhpcy5zdGF0ZS5zdGVwICE9PSAnZmlsdGVyJztcblxuICAgIHRoaXMuZmlsdGVyU3RhdHVzLnRleHRDb250ZW50ID0gbG9ja2VkXG4gICAgICA/IGBMT0NLRUQ6ICR7Yy5maWx0ZXJBeGlzID09PSAncm93JyA/IGMucm93TGFiZWxzW2MuZmlsdGVySW5kZXhdIDogYy5jb2xMYWJlbHNbYy5maWx0ZXJJbmRleF19YFxuICAgICAgOiAnQ0xJQ0sgUk9XIE9SIENPTCBIRUFERVInO1xuICAgIHRoaXMuZmlsdGVyU3RhdHVzLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIGxvY2tlZCk7XG5cbiAgICBjb25zdCBpc0NlbGxMaXQgPSAocjogbnVtYmVyLCBjb2w6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgICAgaWYgKCFsb2NrZWQpIHJldHVybiBmYWxzZTtcbiAgICAgIHJldHVybiBjLmZpbHRlckF4aXMgPT09ICdyb3cnID8gciA9PT0gYy5maWx0ZXJJbmRleCA6IGNvbCA9PT0gYy5maWx0ZXJJbmRleDtcbiAgICB9O1xuXG4gICAgY29uc3QgaXNDZWxsRGltID0gKHI6IG51bWJlciwgY29sOiBudW1iZXIpOiBib29sZWFuID0+IGxvY2tlZCAmJiAhaXNDZWxsTGl0KHIsIGNvbCk7XG5cbiAgICBjb25zdCBpc1Jvd1RvdGFsTGl0ID0gKHI6IG51bWJlcik6IGJvb2xlYW4gPT5cbiAgICAgIGxvY2tlZCAmJiBjLmZpbHRlckF4aXMgPT09ICdyb3cnICYmIHIgPT09IGMuZmlsdGVySW5kZXg7XG4gICAgY29uc3QgaXNDb2xUb3RhbExpdCA9IChjb2w6IG51bWJlcik6IGJvb2xlYW4gPT5cbiAgICAgIGxvY2tlZCAmJiBjLmZpbHRlckF4aXMgPT09ICdjb2wnICYmIGNvbCA9PT0gYy5maWx0ZXJJbmRleDtcblxuICAgIGNvbnN0IHNob3dOdW1lcmF0b3IgPSBsb2NrZWQ7XG5cbiAgICB0aGlzLmZyZXFUYWJsZS5pbm5lckhUTUwgPSAnJztcblxuICAgIC8vIFRIRUFEXG4gICAgY29uc3QgdGhlYWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0aGVhZCcpO1xuICAgIGNvbnN0IGhlYWRSb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0cicpO1xuXG4gICAgY29uc3QgY29ybmVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndGgnKTtcbiAgICBjb3JuZXIuY2xhc3NOYW1lID0gJ2Nvcm5lci1jZWxsJztcbiAgICBjb3JuZXIuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtjLnJvd0hlYWRlclRpdGxlfTwvc3Ryb25nPjxicj5cdTAwRDcgJHtjLmNvbEhlYWRlclRpdGxlfWA7XG4gICAgaGVhZFJvdy5hcHBlbmRDaGlsZChjb3JuZXIpO1xuXG4gICAgYy5jb2xMYWJlbHMuZm9yRWFjaCgoY29sTGFiZWwsIGNpKSA9PiB7XG4gICAgICBjb25zdCB0aCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3RoJyk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2ZpbHRlci1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQuYXhpcyA9ICdjb2wnO1xuICAgICAgYnRuLmRhdGFzZXQuaW5kZXggPSBTdHJpbmcoY2kpO1xuXG4gICAgICBpZiAoIWxvY2tlZCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnc3RlcDEtcHVsc2UnKTtcbiAgICAgIH0gZWxzZSBpZiAoYy5maWx0ZXJBeGlzID09PSAnY29sJyAmJiBjLmZpbHRlckluZGV4ID09PSBjaSkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnbG9ja2VkLWhlYWRlcicpO1xuICAgICAgfSBlbHNlIGlmIChjLmZpbHRlckF4aXMgPT09ICdjb2wnKSB7XG4gICAgICAgIHRoLmNsYXNzTGlzdC5hZGQoJ2NlbGwtZGltbWVkJyk7XG4gICAgICB9XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4+JHtjb2xMYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJmaWx0ZXItaGludFwiPiR7XG4gICAgICAgIGxvY2tlZCAmJiBjLmZpbHRlckF4aXMgPT09ICdjb2wnICYmIGMuZmlsdGVySW5kZXggPT09IGNpID8gJ1NVQkdST1VQIFx1MjcxMycgOiAnRklMVEVSIENPTCdcbiAgICAgIH08L3NwYW4+YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGxvY2tlZDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0RmlsdGVyKCdjb2wnLCBjaSkpO1xuICAgICAgdGguYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIGhlYWRSb3cuYXBwZW5kQ2hpbGQodGgpO1xuICAgIH0pO1xuXG4gICAgY29uc3Qgcm93VG90VGggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0aCcpO1xuICAgIHJvd1RvdFRoLmNsYXNzTmFtZSA9ICd0b3RhbC1oZWFkZXItY2VsbCc7XG4gICAgaWYgKGxvY2tlZCAmJiBjLmZpbHRlckF4aXMgPT09ICdjb2wnKSByb3dUb3RUaC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRpbW1lZCcpO1xuICAgIHJvd1RvdFRoLnRleHRDb250ZW50ID0gJ1JvdyBUb3RhbCc7XG4gICAgaGVhZFJvdy5hcHBlbmRDaGlsZChyb3dUb3RUaCk7XG5cbiAgICB0aGVhZC5hcHBlbmRDaGlsZChoZWFkUm93KTtcbiAgICB0aGlzLmZyZXFUYWJsZS5hcHBlbmRDaGlsZCh0aGVhZCk7XG5cbiAgICAvLyBUQk9EWVxuICAgIGNvbnN0IHRib2R5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndGJvZHknKTtcblxuICAgIGMucm93TGFiZWxzLmZvckVhY2goKHJvd0xhYmVsLCByaSkgPT4ge1xuICAgICAgY29uc3QgdHIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0cicpO1xuXG4gICAgICAvLyBSb3cgaGVhZGVyIGJ1dHRvblxuICAgICAgY29uc3Qgcm93VGggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0aCcpO1xuICAgICAgY29uc3QgckJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgckJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICByQnRuLmNsYXNzTmFtZSA9ICdmaWx0ZXItYnRuJztcbiAgICAgIHJCdG4uZGF0YXNldC5heGlzID0gJ3Jvdyc7XG4gICAgICByQnRuLmRhdGFzZXQuaW5kZXggPSBTdHJpbmcocmkpO1xuXG4gICAgICBpZiAoIWxvY2tlZCkge1xuICAgICAgICByQnRuLmNsYXNzTGlzdC5hZGQoJ3N0ZXAxLXB1bHNlJyk7XG4gICAgICB9IGVsc2UgaWYgKGMuZmlsdGVyQXhpcyA9PT0gJ3JvdycgJiYgYy5maWx0ZXJJbmRleCA9PT0gcmkpIHtcbiAgICAgICAgckJ0bi5jbGFzc0xpc3QuYWRkKCdsb2NrZWQtaGVhZGVyJyk7XG4gICAgICB9IGVsc2UgaWYgKGMuZmlsdGVyQXhpcyA9PT0gJ3JvdycpIHtcbiAgICAgICAgcm93VGguY2xhc3NMaXN0LmFkZCgnY2VsbC1kaW1tZWQnKTtcbiAgICAgIH1cblxuICAgICAgckJ0bi5pbm5lckhUTUwgPSBgPHNwYW4+JHtyb3dMYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJmaWx0ZXItaGludFwiPiR7XG4gICAgICAgIGxvY2tlZCAmJiBjLmZpbHRlckF4aXMgPT09ICdyb3cnICYmIGMuZmlsdGVySW5kZXggPT09IHJpID8gJ1NVQkdST1VQIFx1MjcxMycgOiAnRklMVEVSIFJPVydcbiAgICAgIH08L3NwYW4+YDtcbiAgICAgIHJCdG4uZGlzYWJsZWQgPSBsb2NrZWQ7XG4gICAgICByQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RGaWx0ZXIoJ3JvdycsIHJpKSk7XG4gICAgICByb3dUaC5hcHBlbmRDaGlsZChyQnRuKTtcbiAgICAgIHRyLmFwcGVuZENoaWxkKHJvd1RoKTtcblxuICAgICAgLy8gRGF0YSBjZWxsc1xuICAgICAgYy5jb3VudHNbcmldLmZvckVhY2goKHZhbCwgY2kpID0+IHtcbiAgICAgICAgY29uc3QgdGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0ZCcpO1xuICAgICAgICB0ZC5jbGFzc05hbWUgPSAnZGF0YS1jZWxsJztcbiAgICAgICAgY29uc3QgaXNOdW0gPSBzaG93TnVtZXJhdG9yICYmIHJpID09PSBjLnRhcmdldFJvdyAmJiBjaSA9PT0gYy50YXJnZXRDb2w7XG5cbiAgICAgICAgaWYgKGlzTnVtKSB7XG4gICAgICAgICAgdGQuY2xhc3NMaXN0LmFkZCgnY2VsbC1udW1lcmF0b3InKTtcbiAgICAgICAgICB0ZC5pbm5lckhUTUwgPSBgJHt2YWx9PHNwYW4gY2xhc3M9XCJjZWxsLWJhZGdlXCI+TlVNRVJBVE9SPC9zcGFuPmA7XG4gICAgICAgIH0gZWxzZSBpZiAoaXNDZWxsTGl0KHJpLCBjaSkpIHtcbiAgICAgICAgICB0ZC5jbGFzc0xpc3QuYWRkKCdjZWxsLWxpdCcpO1xuICAgICAgICAgIHRkLnRleHRDb250ZW50ID0gU3RyaW5nKHZhbCk7XG4gICAgICAgIH0gZWxzZSBpZiAoaXNDZWxsRGltKHJpLCBjaSkpIHtcbiAgICAgICAgICB0ZC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRpbW1lZCcpO1xuICAgICAgICAgIHRkLnRleHRDb250ZW50ID0gU3RyaW5nKHZhbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGQudGV4dENvbnRlbnQgPSBTdHJpbmcodmFsKTtcbiAgICAgICAgfVxuICAgICAgICB0ci5hcHBlbmRDaGlsZCh0ZCk7XG4gICAgICB9KTtcblxuICAgICAgLy8gUm93IHRvdGFsIGNlbGxcbiAgICAgIGNvbnN0IHJ0VGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0ZCcpO1xuICAgICAgcnRUZC5jbGFzc05hbWUgPSAndG90YWwtY2VsbCc7XG4gICAgICBpZiAoaXNSb3dUb3RhbExpdChyaSkpIHtcbiAgICAgICAgcnRUZC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRlbm9taW5hdG9yJyk7XG4gICAgICAgIHJ0VGQuaW5uZXJIVE1MID0gYCR7cm93VG90YWxzW3JpXX08c3BhbiBjbGFzcz1cImNlbGwtYmFkZ2VcIj5ERU5PTUlOQVRPUjwvc3Bhbj5gO1xuICAgICAgfSBlbHNlIGlmIChsb2NrZWQpIHtcbiAgICAgICAgcnRUZC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRpbW1lZCcpO1xuICAgICAgICBydFRkLnRleHRDb250ZW50ID0gU3RyaW5nKHJvd1RvdGFsc1tyaV0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcnRUZC50ZXh0Q29udGVudCA9IFN0cmluZyhyb3dUb3RhbHNbcmldKTtcbiAgICAgIH1cbiAgICAgIHRyLmFwcGVuZENoaWxkKHJ0VGQpO1xuXG4gICAgICB0Ym9keS5hcHBlbmRDaGlsZCh0cik7XG4gICAgfSk7XG5cbiAgICAvLyBCb3R0b20gdG90YWxzIHJvd1xuICAgIGNvbnN0IGZvb3RUciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3RyJyk7XG4gICAgY29uc3QgY29sVG90TGFiZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCd0aCcpO1xuICAgIGNvbFRvdExhYmVsLmNsYXNzTmFtZSA9ICd0b3RhbC1oZWFkZXItY2VsbCc7XG4gICAgaWYgKGxvY2tlZCAmJiBjLmZpbHRlckF4aXMgPT09ICdyb3cnKSBjb2xUb3RMYWJlbC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRpbW1lZCcpO1xuICAgIGNvbFRvdExhYmVsLnRleHRDb250ZW50ID0gJ0NvbCBUb3RhbCc7XG4gICAgZm9vdFRyLmFwcGVuZENoaWxkKGNvbFRvdExhYmVsKTtcblxuICAgIGNvbFRvdGFscy5mb3JFYWNoKChjdCwgY2kpID0+IHtcbiAgICAgIGNvbnN0IHRkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndGQnKTtcbiAgICAgIHRkLmNsYXNzTmFtZSA9ICd0b3RhbC1jZWxsJztcbiAgICAgIGlmIChpc0NvbFRvdGFsTGl0KGNpKSkge1xuICAgICAgICB0ZC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRlbm9taW5hdG9yJyk7XG4gICAgICAgIHRkLmlubmVySFRNTCA9IGAke2N0fTxzcGFuIGNsYXNzPVwiY2VsbC1iYWRnZVwiPkRFTk9NSU5BVE9SPC9zcGFuPmA7XG4gICAgICB9IGVsc2UgaWYgKGxvY2tlZCkge1xuICAgICAgICB0ZC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRpbW1lZCcpO1xuICAgICAgICB0ZC50ZXh0Q29udGVudCA9IFN0cmluZyhjdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0ZC50ZXh0Q29udGVudCA9IFN0cmluZyhjdCk7XG4gICAgICB9XG4gICAgICBmb290VHIuYXBwZW5kQ2hpbGQodGQpO1xuICAgIH0pO1xuXG4gICAgLy8gR3JhbmQgVG90YWwgY2VsbCAoY2xpY2thYmxlIHRyYXAgY2hlY2sgaW4gU3RlcCAxISlcbiAgICBjb25zdCBncmFuZFRkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndGQnKTtcbiAgICBjb25zdCBncmFuZEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGdyYW5kQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBncmFuZEJ0bi5jbGFzc05hbWUgPSAnZ3JhbmQtdG90YWwtYnRuJztcbiAgICBncmFuZEJ0bi5pbm5lckhUTUwgPSBgJHtncmFuZFRvdGFsfTxzcGFuPkdSQU5EIFRPVEFMPC9zcGFuPmA7XG4gICAgZ3JhbmRCdG4uZGlzYWJsZWQgPSBsb2NrZWQ7XG4gICAgaWYgKGxvY2tlZCkgZ3JhbmRUZC5jbGFzc0xpc3QuYWRkKCdjZWxsLWRpbW1lZCcpO1xuICAgIGdyYW5kQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RGaWx0ZXIoJ2dyYW5kJywgMCkpO1xuICAgIGdyYW5kVGQuYXBwZW5kQ2hpbGQoZ3JhbmRCdG4pO1xuICAgIGZvb3RUci5hcHBlbmRDaGlsZChncmFuZFRkKTtcblxuICAgIHRib2R5LmFwcGVuZENoaWxkKGZvb3RUcik7XG4gICAgdGhpcy5mcmVxVGFibGUuYXBwZW5kQ2hpbGQodGJvZHkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBY3Rpb25QYW5lbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IHsgc3ViZ3JvdXBUb3RhbCwgbnVtZXJhdG9yIH0gPSBnZXRUYWJsZVRvdGFscyhjKTtcbiAgICB0aGlzLmF1ZGl0QWN0aW9uQXJlYS5pbm5lckhUTUwgPSAnJztcblxuICAgIGlmICh0aGlzLnN0YXRlLnN0ZXAgPT09ICdmaWx0ZXInKSB7XG4gICAgICBjb25zdCBwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgncCcpO1xuICAgICAgcC5jbGFzc05hbWUgPSAnc3RlcC1pbnN0cnVjdGlvbic7XG4gICAgICBwLnRleHRDb250ZW50ID0gYElkZW50aWZ5IHRoZSBjb25kaXRpb25hbCBzdWJncm91cCBmaXJzdDogY2xpY2sgdGhlIHJvdyBvciBjb2x1bW4gaGVhZGVyIGZvciBcIiR7Yy5naXZlblBocmFzZX1cIi5gO1xuICAgICAgY29uc3QgaGludCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaGludC5jbGFzc05hbWUgPSAnZm9ybXVsYS1ib3gnO1xuICAgICAgaGludC5pbm5lckhUTUwgPSBgVGFyZ2V0IFN1Ymdyb3VwOiA8c3BhbiBjbGFzcz1cImZvcm11bGEtZGVuXCI+XCIke2MuZ2l2ZW5QaHJhc2V9XCI8L3NwYW4+YDtcbiAgICAgIHRoaXMuYXVkaXRBY3Rpb25BcmVhLmFwcGVuZChwLCBoaW50KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5zdGVwID09PSAncGVyY2VudCcpIHtcbiAgICAgIGNvbnN0IHAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBwLmNsYXNzTmFtZSA9ICdzdGVwLWluc3RydWN0aW9uJztcbiAgICAgIHAudGV4dENvbnRlbnQgPSBgQ29tcHV0ZSB0aGUgY29uZGl0aW9uYWwgcGVyY2VudGFnZSBmb3IgXCIke2MudGFyZ2V0T3V0Y29tZVBocmFzZX1cIiBpbnNpZGUgdGhlIGxpdCBzdWJncm91cDpgO1xuXG4gICAgICBjb25zdCBmb3JtdWxhID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBmb3JtdWxhLmNsYXNzTmFtZSA9ICdmb3JtdWxhLWJveCc7XG4gICAgICBmb3JtdWxhLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImZvcm11bGEtbnVtXCI+JHtudW1lcmF0b3J9PC9zcGFuPiBcdTAwRjcgPHNwYW4gY2xhc3M9XCJmb3JtdWxhLWRlblwiPiR7c3ViZ3JvdXBUb3RhbH08L3NwYW4+ID0gP2A7XG5cbiAgICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGdyaWQuY2xhc3NOYW1lID0gJ3BlcmNlbnQtZ3JpZCc7XG4gICAgICBjLnBlcmNlbnRPcHRpb25zLmZvckVhY2goKG9wdCkgPT4ge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtYnRuJztcbiAgICAgICAgYnRuLmRhdGFzZXQub3B0aW9uSWQgPSBvcHQuaWQ7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG9wdC5sYWJlbDtcbiAgICAgICAgaWYgKHRoaXMud3JvbmdJZHMuaGFzKG9wdC5pZCkpIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnd3JvbmctY2hvaWNlJyk7XG4gICAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdFBlcmNlbnQob3B0LmlkKSk7XG4gICAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmF1ZGl0QWN0aW9uQXJlYS5hcHBlbmQocCwgZm9ybXVsYSwgZ3JpZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUuc3RlcCA9PT0gJ21vZScpIHtcbiAgICAgIGNvbnN0IHAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBwLmNsYXNzTmFtZSA9ICdzdGVwLWluc3RydWN0aW9uJztcbiAgICAgIHAudGV4dENvbnRlbnQgPSBjLm1vZVF1ZXN0aW9uO1xuXG4gICAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBsaXN0LmNsYXNzTmFtZSA9ICdtb2UtbGlzdCc7XG4gICAgICBjLm1vZU9wdGlvbnMuZm9yRWFjaCgob3B0KSA9PiB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ21vZS1idG4nO1xuICAgICAgICBidG4uZGF0YXNldC5vcHRpb25JZCA9IG9wdC5pZDtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gb3B0LmxhYmVsO1xuICAgICAgICBpZiAodGhpcy53cm9uZ0lkcy5oYXMob3B0LmlkKSkge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZy1jaG9pY2UnKTtcbiAgICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0TW9lKG9wdC5pZCkpO1xuICAgICAgICBsaXN0LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5hdWRpdEFjdGlvbkFyZWEuYXBwZW5kKHAsIGxpc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFZlcmRpY3Qgc3RlcFxuICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGJveC5jbGFzc05hbWUgPSAndmVyZGljdC1ib3gnO1xuXG4gICAgY29uc3Qgc3VtbWFyeSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICBzdW1tYXJ5LmNsYXNzTmFtZSA9ICd2ZXJkaWN0LXN1bW1hcnktdGV4dCc7XG4gICAgc3VtbWFyeS50ZXh0Q29udGVudCA9IGMudmVyZGljdFN1bW1hcnk7XG5cbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgbmV4dEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgbmV4dEJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgIG5leHRCdG4uaWQgPSAnYnRuLW5leHQtY2FzZSc7XG4gICAgbmV4dEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnN0YXRlLmNhc2VJbmRleCArIDEgPCBBVURJVF9DQVNFUy5sZW5ndGggPyAnTmV4dCBDYXNlIFx1MjE5MicgOiAnVmlldyBTaGlmdCBSZXBvcnQgXHUyMTkyJztcbiAgICBuZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5uZXh0Q2FzZSgpKTtcblxuICAgIGJveC5hcHBlbmQoc3VtbWFyeSwgbmV4dEJ0bik7XG4gICAgdGhpcy5hdWRpdEFjdGlvbkFyZWEuYXBwZW5kQ2hpbGQoYm94KTtcbiAgfVxuXG4gIHNlbGVjdEZpbHRlcihheGlzOiBGaWx0ZXJBeGlzIHwgJ2dyYW5kJywgaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuc3RlcCAhPT0gJ2ZpbHRlcicpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IHsgZ3JhbmRUb3RhbCwgc3ViZ3JvdXBUb3RhbCB9ID0gZ2V0VGFibGVUb3RhbHMoYyk7XG4gICAgdGhpcy5zdGF0ZS50b3RhbEF0dGVtcHRzKys7XG5cbiAgICBpZiAoYXhpcyA9PT0gJ2dyYW5kJykge1xuICAgICAgdGhpcy5zdGF0ZS5taXN0YWtlc09uQ3VycmVudFN0ZXArKztcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICB0aGlzLnRyaWdnZXJUYWJsZVNoYWtlKCk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgVGhhdCdzIHRoZSBHcmFuZCBUb3RhbCAoJHtncmFuZFRvdGFsfSkhIExvb2sgZm9yIHRoZSBcImdpdmVuIHRoYXRcIiBzdWJncm91cDogXCIke2MuZ2l2ZW5QaHJhc2V9XCIuYCxcbiAgICAgICAgJ2Vycm9yJyxcbiAgICAgICk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChheGlzID09PSBjLmZpbHRlckF4aXMgJiYgaW5kZXggPT09IGMuZmlsdGVySW5kZXgpIHtcbiAgICAgIHRoaXMuc3RhdGUuY29ycmVjdFN0ZXBzKys7XG4gICAgICB0aGlzLnN0YXRlLnN0cmVhaysrO1xuICAgICAgdGhpcy5zdGF0ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5iZXN0U3RyZWFrLCB0aGlzLnN0YXRlLnN0cmVhayk7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLnN0YXRlLm1pc3Rha2VzT25DdXJyZW50U3RlcCA9PT0gMCA/IDEwMCA6IDYwO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBwdHMgKyBNYXRoLm1pbig1MCwgdGhpcy5zdGF0ZS5zdHJlYWsgKiAxMCk7XG4gICAgICB0aGlzLnN0YXRlLnN0ZXAgPSAncGVyY2VudCc7XG4gICAgICB0aGlzLnN0YXRlLm1pc3Rha2VzT25DdXJyZW50U3RlcCA9IDA7XG4gICAgICB0aGlzLndyb25nSWRzLmNsZWFyKCk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheUZpbHRlckxvY2soKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgICAgdGhpcy5jaGFydC5zZXRDYXNlU3RhdGUoYywgJ3BlcmNlbnQnLCBmYWxzZSk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgU3ViZ3JvdXAgbG9ja2VkISBJcnJlbGV2YW50IGNvdW50cyBkaW1tZWQgXHUyMDE0IHlvdXIgdHJ1ZSBkZW5vbWluYXRvciBpcyAke3N1Ymdyb3VwVG90YWx9LmAsXG4gICAgICAgICdzdWNjZXNzJyxcbiAgICAgICk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgICAgdGhpcy5yZW5kZXJTdGVwUGlsbHMoKTtcbiAgICAgIHRoaXMucmVuZGVyVGFibGUoKTtcbiAgICAgIHRoaXMucmVuZGVyQWN0aW9uUGFuZWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5taXN0YWtlc09uQ3VycmVudFN0ZXArKztcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICB0aGlzLnRyaWdnZXJUYWJsZVNoYWtlKCk7XG4gICAgICBjb25zdCBjbGlja2VkTGFiZWwgPSBheGlzID09PSAncm93JyA/IGMucm93TGFiZWxzW2luZGV4XSA6IGMuY29sTGFiZWxzW2luZGV4XTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgIGBcIiR7Y2xpY2tlZExhYmVsfVwiIGlzbid0IHRoZSBjb25kaXRpb24hIFJlLXJlYWQgXCJHaXZlbiB0aGF0ICR7Yy5naXZlblBocmFzZX0uLi5cIiBhbmQgY2xpY2sgdGhhdCBleGFjdCBoZWFkZXIuYCxcbiAgICAgICAgJ2Vycm9yJyxcbiAgICAgICk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHNlbGVjdFBlcmNlbnQob3B0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuc3RlcCAhPT0gJ3BlcmNlbnQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICBjb25zdCBvcHQgPSBjLnBlcmNlbnRPcHRpb25zLmZpbmQoKG8pID0+IG8uaWQgPT09IG9wdGlvbklkKTtcbiAgICBpZiAoIW9wdCB8fCB0aGlzLndyb25nSWRzLmhhcyhvcHQuaWQpKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRlLnRvdGFsQXR0ZW1wdHMrKztcblxuICAgIGlmIChvcHQuY29ycmVjdCkge1xuICAgICAgdGhpcy5zdGF0ZS5jb3JyZWN0U3RlcHMrKztcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrKys7XG4gICAgICB0aGlzLnN0YXRlLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnN0YXRlLmJlc3RTdHJlYWssIHRoaXMuc3RhdGUuc3RyZWFrKTtcbiAgICAgIGNvbnN0IHB0cyA9IHRoaXMuc3RhdGUubWlzdGFrZXNPbkN1cnJlbnRTdGVwID09PSAwID8gMTUwIDogODA7XG4gICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IHB0cyArIE1hdGgubWluKDYwLCB0aGlzLnN0YXRlLnN0cmVhayAqIDEwKTtcbiAgICAgIHRoaXMuc3RhdGUuc3RlcCA9ICdtb2UnO1xuICAgICAgdGhpcy5zdGF0ZS5taXN0YWtlc09uQ3VycmVudFN0ZXAgPSAwO1xuICAgICAgdGhpcy53cm9uZ0lkcy5jbGVhcigpO1xuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdGVwUGFzcygpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG4gICAgICB0aGlzLmNoYXJ0LnNldENhc2VTdGF0ZShjLCAnbW9lJywgZmFsc2UpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhvcHQuZmVlZGJhY2ssICdzdWNjZXNzJyk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgICAgdGhpcy5yZW5kZXJTdGVwUGlsbHMoKTtcbiAgICAgIHRoaXMucmVuZGVyQWN0aW9uUGFuZWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0ZS5taXN0YWtlc09uQ3VycmVudFN0ZXArKztcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMud3JvbmdJZHMuYWRkKG9wdC5pZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhvcHQuZmVlZGJhY2ssICdlcnJvcicpO1xuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgIHRoaXMucmVuZGVyQWN0aW9uUGFuZWwoKTtcbiAgICB9XG4gIH1cblxuICBzZWxlY3RNb2Uob3B0aW9uSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUuc3RlcCAhPT0gJ21vZScpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IG9wdCA9IGMubW9lT3B0aW9ucy5maW5kKChvKSA9PiBvLmlkID09PSBvcHRpb25JZCk7XG4gICAgaWYgKCFvcHQgfHwgdGhpcy53cm9uZ0lkcy5oYXMob3B0LmlkKSkgcmV0dXJuO1xuXG4gICAgdGhpcy5zdGF0ZS50b3RhbEF0dGVtcHRzKys7XG5cbiAgICBpZiAob3B0LmNvcnJlY3QpIHtcbiAgICAgIHRoaXMuc3RhdGUuY29ycmVjdFN0ZXBzKys7XG4gICAgICB0aGlzLnN0YXRlLnN0cmVhaysrO1xuICAgICAgdGhpcy5zdGF0ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5iZXN0U3RyZWFrLCB0aGlzLnN0YXRlLnN0cmVhayk7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLnN0YXRlLm1pc3Rha2VzT25DdXJyZW50U3RlcCA9PT0gMCA/IDE1MCA6IDgwO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBwdHMgKyBNYXRoLm1pbig2MCwgdGhpcy5zdGF0ZS5zdHJlYWsgKiAxMCk7XG4gICAgICB0aGlzLnN0YXRlLmNhc2VzQXVkaXRlZCsrO1xuICAgICAgdGhpcy5zdGF0ZS5zdGVwID0gJ3ZlcmRpY3QnO1xuICAgICAgdGhpcy5zdGF0ZS5taXN0YWtlc09uQ3VycmVudFN0ZXAgPSAwO1xuICAgICAgdGhpcy53cm9uZ0lkcy5jbGVhcigpO1xuXG4gICAgICAvLyBUcmlnZ2VyIGhlYWRsaW5lIHJld3JpdGUgJiBydWJiZXIgc3RhbXAhXG4gICAgICB0aGlzLmhlYWRsaW5lVGV4dC50ZXh0Q29udGVudCA9IGMucmV3cml0dGVuSGVhZGxpbmU7XG4gICAgICB0aGlzLmhlYWRsaW5lVGV4dC5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0ZWQnKTtcbiAgICAgIHRoaXMudmVyZGljdFN0YW1wLnRleHRDb250ZW50ID0gYy52ZXJkaWN0O1xuICAgICAgdGhpcy52ZXJkaWN0U3RhbXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3ZlcmlmaWVkJyk7XG4gICAgICBpZiAoYy52ZXJkaWN0ID09PSAnVkVSSUZJRUQnKSB7XG4gICAgICAgIHRoaXMudmVyZGljdFN0YW1wLmNsYXNzTGlzdC5hZGQoJ3ZlcmlmaWVkJyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVN0YW1wKCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsxNSwgMzAsIDIwXSk7XG4gICAgICB0aGlzLmNoYXJ0LnNldENhc2VTdGF0ZShjLCAndmVyZGljdCcsIGZhbHNlKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2sob3B0LmZlZWRiYWNrLCAnc3VjY2VzcycpO1xuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgIHRoaXMucmVuZGVyU3RlcFBpbGxzKCk7XG4gICAgICB0aGlzLnJlbmRlckFjdGlvblBhbmVsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUubWlzdGFrZXNPbkN1cnJlbnRTdGVwKys7XG4gICAgICB0aGlzLnN0YXRlLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLndyb25nSWRzLmFkZChvcHQuaWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2sob3B0LmZlZWRiYWNrLCAnZXJyb3InKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICB0aGlzLnJlbmRlckFjdGlvblBhbmVsKCk7XG4gICAgfVxuICB9XG5cbiAgbmV4dENhc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIGlmICh0aGlzLnN0YXRlLmNhc2VJbmRleCArIDEgPCBBVURJVF9DQVNFUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubG9hZENhc2UodGhpcy5zdGF0ZS5jYXNlSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdm9pZCB0aGlzLmZpbmlzaFNoaWZ0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBmaW5pc2hTaGlmdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgY29uc3QgYWNjID0gdGhpcy5nZXRBY2N1cmFjeSgpO1xuICAgIGNvbnN0IHJhbmsgPSBjb21wdXRlUmFuayhhY2MpO1xuICAgIHRoaXMuc3RhdGUucGxheWVyLnJhbmsgPSByYW5rO1xuXG4gICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnJlY29yZHMuYmVzdFNjb3JlLCB0aGlzLnN0YXRlLnNjb3JlKSxcbiAgICAgIGJlc3RBY2N1cmFjeTogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RBY2N1cmFjeSwgYWNjKSxcbiAgICAgIHNoaWZ0c0NvbXBsZXRlZDogdGhpcy5yZWNvcmRzLnNoaWZ0c0NvbXBsZXRlZCArIDEsXG4gICAgfTtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHRoaXMucmVjb3Jkcyk7XG5cbiAgICB0aGlzLmdhbWVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5U2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5zdW1SYW5rLnRleHRDb250ZW50ID0gcmFuaztcbiAgICB0aGlzLnN1bVN1Yi50ZXh0Q29udGVudCA9XG4gICAgICBhY2MgPj0gODVcbiAgICAgICAgPyAnT3V0c3RhbmRpbmcgZGF0YS1saXRlcmFjeSBhdWRpdCEgRXZlcnkgZ3JhbmQtdG90YWwgdHJhcCBhbmQgbWFyZ2luLW9mLWVycm9yIG92ZXJjbGFpbSB3YXMgY2F1Z2h0LidcbiAgICAgICAgOiAnU2hpZnQgY29tcGxldGUhIFJldmlldyBjb25kaXRpb25hbCBkZW5vbWluYXRvcnMgYW5kIG1hcmdpbi1vZi1lcnJvciBib3VuZHMgb24geW91ciBuZXh0IHJ1bi4nO1xuICAgIHRoaXMuc3VtQ2FzZXMudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0YXRlLmNhc2VzQXVkaXRlZH0vJHtBVURJVF9DQVNFUy5sZW5ndGh9YDtcbiAgICB0aGlzLnN1bUFjYy50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcbiAgICB0aGlzLnN1bVNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc3RhdGUuc2NvcmUpO1xuICAgIHRoaXMuc3VtQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnJlY29yZHMuYmVzdFNjb3JlKTtcblxuICAgIHRoaXMucmVuZGVyQmVzdFJlY29yZExpbmUoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTaGlmdENvbXBsZXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJUYWJsZVNoYWtlKCk6IHZvaWQge1xuICAgIHRoaXMuZnJlcVRhYmxlLmNsYXNzTGlzdC5yZW1vdmUoJ3NoYWtlJyk7XG4gICAgdm9pZCB0aGlzLmZyZXFUYWJsZS5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmZyZXFUYWJsZS5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgU3ViZ3JvdXBGYWN0Q2hlY2tBcHAoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FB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
