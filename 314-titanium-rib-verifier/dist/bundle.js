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
  var MetrologyAudio = class {
    manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: "titanium_rib_verifier_mute",
      defaultSfxMinGapMs: 40
    });
    loaded = false;
    bgmStarted = false;
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_metrology.mp3",
        click: "assets/audio/sfx_click.wav",
        tag: "assets/audio/sfx_tag.wav",
        bell_pass: "assets/audio/sfx_bell_pass.wav",
        reject_trap: "assets/audio/sfx_reject_trap.wav",
        error: "assets/audio/sfx_error.wav",
        hinge_whoosh: "assets/audio/sfx_hinge_whoosh.wav",
        shift_complete: "assets/audio/sfx_shift_complete.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted && !this.manager.isMuted()) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 1,
        rate: opts?.rate ?? 1
      });
    }
    toggleMute() {
      this.manager.unlock();
      const next = this.manager.toggleMute();
      if (!next && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/cases.ts
  function rotatePoint(p, center, rad) {
    const dx = p.x - center.x;
    const dy = p.y - center.y;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return { x: center.x + dx * c - dy * s, y: center.y + dx * s + dy * c };
  }
  function centroid(tri) {
    return {
      x: (tri[0].x + tri[1].x + tri[2].x) / 3,
      y: (tri[0].y + tri[1].y + tri[2].y) / 3
    };
  }
  function transformTri(tri, offset, rotRad, scale = 1) {
    const c = centroid(tri);
    return tri.map((p) => {
      const scaled = { x: c.x + (p.x - c.x) * scale, y: c.y + (p.y - c.y) * scale };
      const rot = rotatePoint(scaled, c, rotRad);
      return { x: rot.x + offset.x, y: rot.y + offset.y };
    });
  }
  function buildSSACase(id, serial, angleDeg, bLen, aLen, baseTiltRad = 0) {
    const radA = angleDeg * Math.PI / 180;
    const h = bLen * Math.sin(radA);
    const cx = bLen * Math.cos(radA);
    const dx = Math.sqrt(Math.max(1e-4, aLen * aLen - h * h));
    const b1Local = { x: cx + dx, y: 0 };
    const b2Local = { x: cx - dx, y: 0 };
    const cLocal = { x: cx, y: -h };
    const aLocal = { x: 0, y: 0 };
    const rot = (p) => rotatePoint(p, { x: 0, y: 0 }, baseTiltRad);
    const anchorLeft = { x: -0.78, y: 0.22 };
    const triA = [
      { x: anchorLeft.x + rot(aLocal).x, y: anchorLeft.y + rot(aLocal).y },
      { x: anchorLeft.x + rot(b1Local).x, y: anchorLeft.y + rot(b1Local).y },
      { x: anchorLeft.x + rot(cLocal).x, y: anchorLeft.y + rot(cLocal).y }
    ];
    const anchorRight = { x: 0.08, y: 0.22 };
    const vertexA = { x: anchorRight.x + rot(aLocal).x, y: anchorRight.y + rot(aLocal).y };
    const pointB1 = { x: anchorRight.x + rot(b1Local).x, y: anchorRight.y + rot(b1Local).y };
    const pointB2 = { x: anchorRight.x + rot(b2Local).x, y: anchorRight.y + rot(b2Local).y };
    const pivotC = { x: anchorRight.x + rot(cLocal).x, y: anchorRight.y + rot(cLocal).y };
    const triB = [vertexA, pointB2, pivotC];
    return {
      id,
      serial,
      theorem: "SSA",
      isCongruent: false,
      triA,
      triB,
      // edge 2 = C->A (length b), edge 1 = B->C (length a), vertex 0 = angle A (non-included!)
      sideMarks: [
        { triIndex: 0, edgeIndex: 2, ticks: 1 },
        { triIndex: 1, edgeIndex: 2, ticks: 1 },
        { triIndex: 0, edgeIndex: 1, ticks: 2 },
        { triIndex: 1, edgeIndex: 1, ticks: 2 }
      ],
      angleMarks: [
        { triIndex: 0, vertexIndex: 0, arcs: 1 },
        { triIndex: 1, vertexIndex: 0, arcs: 1 }
      ],
      parallelMarks: [],
      hiddenFeature: {
        type: "none",
        label: "",
        hintText: "",
        hitPoint: { x: 0, y: 0 },
        hitRadius: 0
      },
      explanation: "SSA Swinging-Door Trap: The unfixed side swings to form two different triangles!",
      ssaDemo: {
        vertexA,
        pivotC,
        pointB1,
        pointB2,
        swingRadius: aLen,
        angleA: baseTiltRad,
        tickAC: 1,
        tickCB: 2,
        arcA: 1
      }
    };
  }
  function buildAAACase(id, serial, scaleB, rotRad) {
    const triA = [
      { x: -0.74, y: 0.24 },
      { x: -0.16, y: 0.2 },
      { x: -0.52, y: -0.26 }
    ];
    const triB = transformTri(triA, { x: 0.9, y: -0.02 }, rotRad, scaleB);
    const centerB = centroid(triB);
    return {
      id,
      serial,
      theorem: "AAA",
      isCongruent: false,
      triA,
      triB,
      sideMarks: [],
      angleMarks: [
        { triIndex: 0, vertexIndex: 0, arcs: 1 },
        { triIndex: 1, vertexIndex: 0, arcs: 1 },
        { triIndex: 0, vertexIndex: 1, arcs: 2 },
        { triIndex: 1, vertexIndex: 1, arcs: 2 },
        { triIndex: 0, vertexIndex: 2, arcs: 3 },
        { triIndex: 1, vertexIndex: 2, arcs: 3 }
      ],
      parallelMarks: [],
      hiddenFeature: {
        type: "none",
        label: "",
        hintText: "",
        hitPoint: { x: 0, y: 0 },
        hitRadius: 0
      },
      explanation: "AAA Similarity Trap: Equal angles guarantee similarity, never equal size!",
      aaaDemo: {
        centerB,
        baseScale: 1,
        minScale: 0.62,
        maxScale: 1.32
      }
    };
  }
  function createTitleDemoCase() {
    return buildSSACase("title-demo", "DEMO-SSA", 34, 0.52, 0.36, -0.04);
  }
  function buildShiftCases(shiftNumber) {
    const sssTriA = [
      { x: -0.74, y: 0.24 },
      { x: -0.18, y: 0.2 },
      { x: -0.54, y: -0.26 }
    ];
    const caseSSS = {
      id: "sss-1",
      serial: `RIB-S${shiftNumber}-01`,
      theorem: "SSS",
      isCongruent: true,
      triA: sssTriA,
      triB: transformTri(sssTriA, { x: 0.92, y: -0.02 }, 0.28),
      sideMarks: [
        { triIndex: 0, edgeIndex: 0, ticks: 1 },
        { triIndex: 1, edgeIndex: 0, ticks: 1 },
        { triIndex: 0, edgeIndex: 1, ticks: 2 },
        { triIndex: 1, edgeIndex: 1, ticks: 2 },
        { triIndex: 0, edgeIndex: 2, ticks: 3 },
        { triIndex: 1, edgeIndex: 2, ticks: 3 }
      ],
      angleMarks: [],
      parallelMarks: [],
      hiddenFeature: { type: "none", label: "", hintText: "", hitPoint: { x: 0, y: 0 }, hitRadius: 0 },
      explanation: "SSS Certified: All three pairs of corresponding sides are congruent."
    };
    const pTop = { x: 0, y: -0.34 };
    const pBot = { x: 0, y: 0.34 };
    const pLeft = { x: -0.54, y: 0.06 };
    const pRight = { x: 0.54, y: 0.06 };
    const caseReflexiveSAS = {
      id: "sas-reflexive",
      serial: `RIB-S${shiftNumber}-02`,
      theorem: "SAS",
      isCongruent: true,
      triA: [pTop, pBot, pLeft],
      triB: [pTop, pBot, pRight],
      sideMarks: [
        { triIndex: 0, edgeIndex: 2, ticks: 1 },
        { triIndex: 1, edgeIndex: 2, ticks: 1 },
        // Shared seam edge 0 (pTop -> pBot) is hidden until tagged!
        { triIndex: 0, edgeIndex: 0, ticks: 2, isHidden: true },
        { triIndex: 1, edgeIndex: 0, ticks: 2, isHidden: true }
      ],
      angleMarks: [
        { triIndex: 0, vertexIndex: 0, arcs: 1 },
        { triIndex: 1, vertexIndex: 0, arcs: 1 }
      ],
      parallelMarks: [],
      hiddenFeature: {
        type: "reflexive",
        label: "REFLEXIVE SIDE",
        hintText: "STEP 1: TAP THE SHARED CENTER SEAM (REFLEXIVE PROPERTY)",
        hitPoint: { x: 0, y: 0 },
        hitRadius: 0.16,
        segment: [pTop, pBot]
      },
      explanation: "SAS Certified: Shared reflexive seam + given side & included angle."
    };
    const caseSSA1 = buildSSACase("ssa-1", `RIB-S${shiftNumber}-03`, 34, 0.52, 0.36, -0.02);
    const vMid = { x: 0, y: 0 };
    const vA1 = { x: -0.56, y: -0.26 };
    const vA2 = { x: -0.46, y: 0.28 };
    const vB1 = { x: 0.56, y: 0.26 };
    const vB2 = { x: 0.46, y: -0.28 };
    const caseVerticalASA = {
      id: "asa-vertical",
      serial: `RIB-S${shiftNumber}-04`,
      theorem: "ASA",
      isCongruent: true,
      triA: [vMid, vA1, vA2],
      triB: [vMid, vB1, vB2],
      sideMarks: [
        { triIndex: 0, edgeIndex: 0, ticks: 1 },
        { triIndex: 1, edgeIndex: 0, ticks: 1 }
      ],
      angleMarks: [
        { triIndex: 0, vertexIndex: 1, arcs: 1 },
        { triIndex: 1, vertexIndex: 1, arcs: 1 },
        // Vertical angles at vertex 0 (vMid)
        { triIndex: 0, vertexIndex: 0, arcs: 2, isHidden: true },
        { triIndex: 1, vertexIndex: 0, arcs: 2, isHidden: true }
      ],
      parallelMarks: [],
      hiddenFeature: {
        type: "vertical",
        label: "VERTICAL \u2220",
        hintText: "STEP 1: TAP THE CROSSING VERTEX (VERTICAL ANGLES)",
        hitPoint: { x: 0, y: 0 },
        hitRadius: 0.15
      },
      explanation: "ASA Certified: Vertical angles + given angle with included side between them."
    };
    const rHyp = 0.44;
    const tilt = -0.36;
    const hP0 = { x: -rHyp * Math.cos(tilt), y: -rHyp * Math.sin(tilt) };
    const hP1 = { x: rHyp * Math.cos(tilt), y: rHyp * Math.sin(tilt) };
    const q1Ang = tilt - 1.15;
    const q2Ang = q1Ang + Math.PI;
    const hQ1 = { x: rHyp * Math.cos(q1Ang), y: rHyp * Math.sin(q1Ang) };
    const hQ2 = { x: rHyp * Math.cos(q2Ang), y: rHyp * Math.sin(q2Ang) };
    const caseHL = {
      id: "hl-reflexive",
      serial: `RIB-S${shiftNumber}-05`,
      theorem: "HL",
      isCongruent: true,
      triA: [hP0, hP1, hQ1],
      triB: [hP1, hP0, hQ2],
      sideMarks: [
        // Congruent legs: hP0-hQ1 (triA edge 2) and hP1-hQ2 (triB edge 2)
        { triIndex: 0, edgeIndex: 2, ticks: 1 },
        { triIndex: 1, edgeIndex: 2, ticks: 1 },
        // Shared hypotenuse: edge 0 on both
        { triIndex: 0, edgeIndex: 0, ticks: 2, isHidden: true },
        { triIndex: 1, edgeIndex: 0, ticks: 2, isHidden: true }
      ],
      angleMarks: [
        { triIndex: 0, vertexIndex: 2, arcs: 1, isRightAngle: true },
        { triIndex: 1, vertexIndex: 2, arcs: 1, isRightAngle: true }
      ],
      parallelMarks: [],
      hiddenFeature: {
        type: "reflexive",
        label: "SHARED HYPOTENUSE",
        hintText: "STEP 1: TAP THE SHARED DIAGONAL HYPOTENUSE (REFLEXIVE)",
        hitPoint: { x: 0, y: 0 },
        hitRadius: 0.16,
        segment: [hP0, hP1]
      },
      explanation: "HL Certified: Right triangles with congruent shared hypotenuse and leg."
    };
    const caseAAA = buildAAACase("aaa-1", `RIB-S${shiftNumber}-06`, 0.74, -0.18);
    const zP0 = { x: -0.52, y: -0.28 };
    const zP1 = { x: 0.18, y: -0.28 };
    const zP2 = { x: -0.18, y: 0.28 };
    const zP3 = { x: 0.52, y: 0.28 };
    const caseAltIntAAS = {
      id: "aas-alt-int",
      serial: `RIB-S${shiftNumber}-07`,
      theorem: "AAS",
      isCongruent: true,
      triA: [zP1, zP2, zP0],
      triB: [zP2, zP1, zP3],
      sideMarks: [
        { triIndex: 0, edgeIndex: 0, ticks: 1 },
        { triIndex: 1, edgeIndex: 0, ticks: 1 }
      ],
      angleMarks: [
        { triIndex: 0, vertexIndex: 2, arcs: 1 },
        { triIndex: 1, vertexIndex: 2, arcs: 1 },
        { triIndex: 0, vertexIndex: 0, arcs: 2, isHidden: true },
        { triIndex: 1, vertexIndex: 0, arcs: 2, isHidden: true }
      ],
      parallelMarks: [
        { triIndex: 0, edgeIndex: 2, chevrons: 1 },
        { triIndex: 1, edgeIndex: 2, chevrons: 1 }
      ],
      hiddenFeature: {
        type: "alt_interior",
        label: "ALT. INTERIOR \u2220",
        hintText: "STEP 1: TAP THE PARALLEL Z-ANGLES ALONG THE DIAGONAL",
        hitPoint: { x: 0.08, y: -0.18 },
        secondaryHitPoint: { x: -0.08, y: 0.18 },
        hitRadius: 0.22
      },
      explanation: "AAS Certified: Parallel lines give Alternate Interior angles + non-included side."
    };
    const caseSSA2 = buildSSACase("ssa-2", `RIB-S${shiftNumber}-08`, 30, 0.56, 0.35, 0.08);
    const sA1 = { x: -0.52, y: -0.28 };
    const sA2 = { x: -0.44, y: 0.26 };
    const sB1 = { x: 0.52, y: 0.28 };
    const sB2 = { x: 0.44, y: -0.26 };
    const caseVerticalSAS = {
      id: "sas-vertical",
      serial: `RIB-S${shiftNumber}-09`,
      theorem: "SAS",
      isCongruent: true,
      triA: [vMid, sA1, sA2],
      triB: [vMid, sB1, sB2],
      sideMarks: [
        { triIndex: 0, edgeIndex: 0, ticks: 1 },
        { triIndex: 1, edgeIndex: 0, ticks: 1 },
        { triIndex: 0, edgeIndex: 2, ticks: 2 },
        { triIndex: 1, edgeIndex: 2, ticks: 2 }
      ],
      angleMarks: [
        { triIndex: 0, vertexIndex: 0, arcs: 1, isHidden: true },
        { triIndex: 1, vertexIndex: 0, arcs: 1, isHidden: true }
      ],
      parallelMarks: [],
      hiddenFeature: {
        type: "vertical",
        label: "VERTICAL \u2220",
        hintText: "STEP 1: TAP THE CROSSING VERTEX (VERTICAL ANGLES)",
        hitPoint: { x: 0, y: 0 },
        hitRadius: 0.15
      },
      explanation: "SAS Certified: Vertical angles sit directly between the two pairs of equal sides."
    };
    const baseDeck = [
      caseSSS,
      caseReflexiveSAS,
      caseSSA1,
      caseVerticalASA,
      caseHL,
      caseAAA,
      caseAltIntAAS,
      caseSSA2,
      caseVerticalSAS
    ];
    if (shiftNumber > 1) {
      const shuffled = [...baseDeck];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = (i * 7 + shiftNumber * 3) % (i + 1);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled.map((c, idx) => ({
        ...c,
        serial: `RIB-S${shiftNumber}-${String(idx + 1).padStart(2, "0")}`
      }));
    }
    return baseDeck;
  }

  // src/renderer.ts
  var ScannerRenderer = class {
    canvas;
    ctx;
    bgImg = null;
    titaniumImg = null;
    titaniumPattern = null;
    width = 1280;
    height = 720;
    dpr = 1;
    // Computed scanner viewport box in CSS pixels
    bayX = 0;
    bayY = 0;
    bayW = 1280;
    bayH = 720;
    scaleUnit = 400;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
    }
    async loadAssets() {
      const loadImg = (src) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
      const [bg, ti] = await Promise.all([
        loadImg("assets/backgrounds/scanner_bay.png"),
        loadImg("assets/textures/brushed_titanium.png")
      ]);
      this.bgImg = bg;
      this.titaniumImg = ti;
      if (ti) {
        this.titaniumPattern = this.ctx.createPattern(ti, "repeat");
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      const compactH = this.height < 470;
      const topSafe = compactH ? 62 : 96;
      const botSafe = compactH ? 68 : 96;
      const sideSafe = Math.max(24, this.width * 0.05);
      this.bayX = sideSafe;
      this.bayY = topSafe;
      this.bayW = Math.max(240, this.width - sideSafe * 2);
      this.bayH = Math.max(160, this.height - topSafe - botSafe);
      this.scaleUnit = Math.min(this.bayW / 1.85, this.bayH / 0.98);
    }
    worldToScreen(p, offsetPx = { x: 0, y: 0 }) {
      const cx = this.bayX + this.bayW * 0.5 + offsetPx.x;
      const cy = this.bayY + this.bayH * 0.5 + offsetPx.y;
      return {
        x: cx + p.x * this.scaleUnit,
        y: cy + p.y * this.scaleUnit
      };
    }
    screenToWorld(sx, sy) {
      const cx = this.bayX + this.bayW * 0.5;
      const cy = this.bayY + this.bayH * 0.5;
      return {
        x: (sx - cx) / this.scaleUnit,
        y: (sy - cy) / this.scaleUnit
      };
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      if (state.shakeIntensity > 0.01) {
        const sx = Math.sin(state.time * 58) * 6 * state.shakeIntensity;
        const sy = Math.cos(state.time * 47) * 4 * state.shakeIntensity;
        ctx.translate(sx, sy);
      }
      this.drawBackdrop(ctx, state.time);
      this.drawHolographicGrid(ctx, state.time);
      const easeOut = 1 - Math.pow(1 - Math.min(1, state.enterProgress), 3);
      let globalOffset = { x: (1 - easeOut) * -this.width * 0.35, y: 0 };
      let alpha = Math.min(1, state.enterProgress * 1.4);
      if (state.phase === "anim_pass") {
        const slideT = Math.max(0, (state.phaseTime - 0.32) / 0.55);
        const slideEase = slideT * slideT;
        globalOffset = { x: slideEase * this.width * 0.72, y: 0 };
        alpha = Math.max(0, 1 - slideEase * 0.85);
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      const c = state.currentCase;
      const showLiveTrap = state.isTitleDemo || state.phase === "anim_trap";
      if (showLiveTrap && c.ssaDemo) {
        this.drawLiveSSA(ctx, c, state.isTitleDemo ? state.time : state.phaseTime, globalOffset, state.isTitleDemo);
      } else if (showLiveTrap && c.aaaDemo) {
        this.drawLiveAAA(ctx, c, state.phaseTime, globalOffset);
      } else {
        this.drawStandardPair(ctx, c, state, globalOffset);
      }
      ctx.restore();
      if (state.phase === "anim_error" && state.phaseTime < 0.6) {
        const flashA = (1 - state.phaseTime / 0.6) * 0.38;
        ctx.strokeStyle = `rgba(255, 93, 115, ${flashA})`;
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
      }
      if (state.phase === "anim_pass" && state.phaseTime < 0.75) {
        this.drawVerdictStamp(ctx, "CERTIFIED CONGRUENT", "#34f5c5", state.phaseTime);
      }
      for (const pt of state.particles) {
        const a = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * a + 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawBackdrop(ctx, time) {
      ctx.fillStyle = "#09101a";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewAspect = this.width / this.height;
        let dw = this.width;
        let dh = this.height;
        let dx = 0;
        let dy = 0;
        if (viewAspect > imgAspect) {
          dh = this.width / imgAspect;
          dy = (this.height - dh) * 0.5;
        } else {
          dw = this.height * imgAspect;
          dx = (this.width - dw) * 0.5;
        }
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.5,
          this.scaleUnit * 0.2,
          this.width * 0.5,
          this.height * 0.5,
          Math.max(this.width, this.height) * 0.72
        );
        grad.addColorStop(0, "rgba(8, 17, 29, 0.25)");
        grad.addColorStop(1, "rgba(4, 9, 16, 0.58)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const sweepX = this.bayX + time * 110 % (this.bayW + 180) - 90;
      const sweepGrad = ctx.createLinearGradient(sweepX - 60, 0, sweepX + 12, 0);
      sweepGrad.addColorStop(0, "rgba(56, 232, 255, 0)");
      sweepGrad.addColorStop(0.85, "rgba(56, 232, 255, 0.06)");
      sweepGrad.addColorStop(1, "rgba(56, 232, 255, 0)");
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(this.bayX, this.bayY, this.bayW, this.bayH);
    }
    drawHolographicGrid(ctx, time) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 232, 255, 0.08)";
      ctx.lineWidth = 1;
      const step = Math.max(32, Math.round(this.scaleUnit * 0.14));
      const cx = this.bayX + this.bayW * 0.5;
      const cy = this.bayY + this.bayH * 0.5;
      for (let x = cx % step; x < this.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, this.bayY);
        ctx.lineTo(x, this.bayY + this.bayH);
        ctx.stroke();
      }
      for (let y = cy % step; y < this.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(this.bayX, y);
        ctx.lineTo(this.bayX + this.bayW, y);
        ctx.stroke();
      }
      const pulse = 0.12 + 0.05 * Math.sin(time * 2.2);
      ctx.strokeStyle = `rgba(56, 232, 255, ${pulse})`;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy);
      ctx.lineTo(cx + 14, cy);
      ctx.moveTo(cx, cy - 14);
      ctx.lineTo(cx, cy + 14);
      ctx.stroke();
      ctx.restore();
    }
    drawStandardPair(ctx, c, state, offset) {
      const triAScreen = c.triA.map((p) => this.worldToScreen(p, offset));
      const triBScreen = c.triB.map((p) => this.worldToScreen(p, offset));
      this.drawTitaniumTriangle(ctx, triAScreen, "RIB-A", state.phase === "anim_pass");
      this.drawTitaniumTriangle(ctx, triBScreen, "RIB-B", state.phase === "anim_pass");
      for (const pm of c.parallelMarks) {
        const tri = pm.triIndex === 0 ? triAScreen : triBScreen;
        this.drawParallelMark(ctx, tri, pm);
      }
      for (const sm of c.sideMarks) {
        if (sm.isHidden && !state.hiddenTagged) continue;
        const tri = sm.triIndex === 0 ? triAScreen : triBScreen;
        this.drawSideTickMark(ctx, tri, sm, sm.isHidden ? "#34f5c5" : "#38e8ff");
      }
      for (const am of c.angleMarks) {
        if (am.isHidden && !state.hiddenTagged) continue;
        const tri = am.triIndex === 0 ? triAScreen : triBScreen;
        this.drawAngleMark(ctx, tri, am, am.isHidden ? "#34f5c5" : "#ffb84d");
      }
      if (c.hiddenFeature.type !== "none") {
        this.drawHiddenFeatureOverlay(ctx, c, state.hiddenTagged, state.hoverTag, state.time, offset);
      }
    }
    drawLiveSSA(ctx, c, animTime, offset, isTitleDemo) {
      const ssa = c.ssaDemo;
      const triAScreen = c.triA.map((p) => this.worldToScreen(p, offset));
      this.drawTitaniumTriangle(ctx, triAScreen, "RIB-A", false);
      for (const sm of c.sideMarks) {
        if (sm.triIndex === 0) this.drawSideTickMark(ctx, triAScreen, sm, "#38e8ff");
      }
      for (const am of c.angleMarks) {
        if (am.triIndex === 0) this.drawAngleMark(ctx, triAScreen, am, "#ffb84d");
      }
      const A = this.worldToScreen(ssa.vertexA, offset);
      const C = this.worldToScreen(ssa.pivotC, offset);
      const B1 = this.worldToScreen(ssa.pointB1, offset);
      const B2 = this.worldToScreen(ssa.pointB2, offset);
      const rPx = ssa.swingRadius * this.scaleUnit;
      const ang1 = Math.atan2(B1.y - C.y, B1.x - C.x);
      const ang2 = Math.atan2(B2.y - C.y, B2.x - C.x);
      const cycle = (Math.sin(animTime * 2.1 - Math.PI / 2) + 1) * 0.5;
      const dwell = cycle * cycle * (3 - 2 * cycle);
      const curAng = ang2 + (ang1 - ang2) * dwell;
      const Bcur = {
        x: C.x + Math.cos(curAng) * rPx,
        y: C.y + Math.sin(curAng) * rPx
      };
      const rayDir = { x: Math.cos(ssa.angleA), y: Math.sin(ssa.angleA) };
      ctx.save();
      ctx.strokeStyle = "rgba(255, 184, 77, 0.55)";
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(A.x + rayDir.x * this.scaleUnit * 0.78, A.y + rayDir.y * this.scaleUnit * 0.78);
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 232, 255, 0.65)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(C.x, C.y, rPx, Math.min(ang1, ang2) - 0.18, Math.max(ang1, ang2) + 0.18);
      ctx.stroke();
      ctx.setLineDash([]);
      const drawGhost = (ptB, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(ptB.x, ptB.y);
        ctx.lineTo(C.x, C.y);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ptB.x, ptB.y, 5, 0, Math.PI * 2);
        ctx.fill();
      };
      drawGhost(B1, "rgba(56, 232, 255, 0.75)");
      drawGhost(B2, "rgba(255, 93, 115, 0.85)");
      ctx.restore();
      const liveTri = [A, Bcur, C];
      this.drawTitaniumTriangle(ctx, liveTri, "SWINGING", false, true);
      ctx.save();
      ctx.strokeStyle = "#ff5d73";
      ctx.lineWidth = 3.5;
      ctx.shadowColor = "#ff5d73";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(C.x, C.y);
      ctx.lineTo(Bcur.x, Bcur.y);
      ctx.stroke();
      ctx.fillStyle = "#09101a";
      ctx.strokeStyle = "#38e8ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(C.x, C.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      this.drawSideTickMark(ctx, liveTri, { triIndex: 1, edgeIndex: 2, ticks: ssa.tickAC }, "#38e8ff");
      this.drawSideTickMark(ctx, liveTri, { triIndex: 1, edgeIndex: 1, ticks: ssa.tickCB }, "#ff5d73");
      this.drawAngleMark(ctx, liveTri, { triIndex: 1, vertexIndex: 0, arcs: ssa.arcA }, "#ffb84d");
      if (!isTitleDemo) {
        this.drawProofCallout(
          ctx,
          "SSA HINGE PROOF: SAME 2 SIDES & NON-INCLUDED ANGLE \u2192 2 DIFFERENT TRIANGLES",
          "#ffb84d"
        );
      }
    }
    drawLiveAAA(ctx, c, animTime, offset) {
      const aaa = c.aaaDemo;
      const triAScreen = c.triA.map((p) => this.worldToScreen(p, offset));
      this.drawTitaniumTriangle(ctx, triAScreen, "RIB-A", false);
      for (const am of c.angleMarks) {
        if (am.triIndex === 0) this.drawAngleMark(ctx, triAScreen, am, "#ffb84d");
      }
      const wave = (Math.sin(animTime * 2.4) + 1) * 0.5;
      const curScale = aaa.minScale + (aaa.maxScale - aaa.minScale) * wave;
      const scaleVert = (p, s) => ({
        x: aaa.centerB.x + (p.x - aaa.centerB.x) * s,
        y: aaa.centerB.y + (p.y - aaa.centerB.y) * s
      });
      const ghostMin = c.triB.map((p) => this.worldToScreen(scaleVert(p, aaa.minScale), offset));
      const ghostMax = c.triB.map((p) => this.worldToScreen(scaleVert(p, aaa.maxScale), offset));
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.8;
      for (const g of [ghostMin, ghostMax]) {
        ctx.strokeStyle = "rgba(255, 184, 77, 0.5)";
        ctx.beginPath();
        ctx.moveTo(g[0].x, g[0].y);
        ctx.lineTo(g[1].x, g[1].y);
        ctx.lineTo(g[2].x, g[2].y);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
      const liveTriB = c.triB.map(
        (p) => this.worldToScreen(scaleVert(p, curScale), offset)
      );
      this.drawTitaniumTriangle(ctx, liveTriB, `SCALE ${Math.round(curScale * 100)}%`, false, true);
      for (const am of c.angleMarks) {
        if (am.triIndex === 1) this.drawAngleMark(ctx, liveTriB, am, "#ffb84d");
      }
      this.drawProofCallout(
        ctx,
        "AAA SIMILARITY PROOF: ALL 3 ANGLES MATCH, BUT SIZE CAN SCALE FREELY",
        "#ffb84d"
      );
    }
    drawTitaniumTriangle(ctx, tri, label, isCertified, isWarn = false) {
      const [p0, p1, p2] = tri;
      const cx = (p0.x + p1.x + p2.x) / 3;
      const cy = (p0.y + p1.y + p2.y) / 3;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();
      if (this.titaniumPattern) {
        ctx.fillStyle = this.titaniumPattern;
        ctx.fill();
      } else {
        ctx.fillStyle = "#8b99a8";
        ctx.fill();
      }
      ctx.save();
      ctx.clip();
      ctx.shadowColor = "transparent";
      const sheen = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
      sheen.addColorStop(0, "rgba(215, 232, 248, 0.28)");
      sheen.addColorStop(0.5, "rgba(42, 60, 78, 0.34)");
      sheen.addColorStop(1, "rgba(180, 210, 235, 0.22)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, this.width, this.height);
      const shrink = 0.42;
      const i0 = { x: cx + (p0.x - cx) * shrink, y: cy + (p0.y - cy) * shrink };
      const i1 = { x: cx + (p1.x - cx) * shrink, y: cy + (p1.y - cy) * shrink };
      const i2 = { x: cx + (p2.x - cx) * shrink, y: cy + (p2.y - cy) * shrink };
      ctx.beginPath();
      ctx.moveTo(i0.x, i0.y);
      ctx.lineTo(i1.x, i1.y);
      ctx.lineTo(i2.x, i2.y);
      ctx.closePath();
      ctx.fillStyle = "rgba(10, 20, 32, 0.46)";
      ctx.fill();
      ctx.strokeStyle = "rgba(220, 238, 255, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      for (const v of tri) {
        const rx = v.x + (cx - v.x) * 0.16;
        const ry = v.y + (cy - v.y) * 0.16;
        ctx.fillStyle = "rgba(15, 25, 38, 0.65)";
        ctx.beginPath();
        ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(225, 240, 255, 0.5)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      ctx.restore();
      ctx.shadowColor = isCertified ? "rgba(52, 245, 197, 0.7)" : isWarn ? "rgba(255, 184, 77, 0.55)" : "rgba(56, 232, 255, 0.45)";
      ctx.shadowBlur = isCertified ? 18 : 10;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = isCertified ? "#34f5c5" : isWarn ? "#ffb84d" : "#c4ddf0";
      ctx.lineWidth = isCertified ? 3.2 : 2.4;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(218, 240, 255, 0.85)";
      ctx.fillText(label, cx, cy);
      ctx.restore();
    }
    drawSideTickMark(ctx, tri, sm, color) {
      const a = tri[sm.edgeIndex];
      const b = tri[(sm.edgeIndex + 1) % 3];
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len;
      const ty = dy / len;
      const nx = -ty;
      const ny = tx;
      const tickLen = 11;
      const spacing = 7;
      const startOffset = -((sm.ticks - 1) * spacing) * 0.5;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      for (let i = 0; i < sm.ticks; i++) {
        const off = startOffset + i * spacing;
        const px = mx + tx * off;
        const py = my + ty * off;
        ctx.beginPath();
        ctx.moveTo(px - nx * tickLen, py - ny * tickLen);
        ctx.lineTo(px + nx * tickLen, py + ny * tickLen);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawAngleMark(ctx, tri, am, color) {
      const v = tri[am.vertexIndex];
      const pPrev = tri[(am.vertexIndex + 2) % 3];
      const pNext = tri[(am.vertexIndex + 1) % 3];
      const u1x = pPrev.x - v.x;
      const u1y = pPrev.y - v.y;
      const l1 = Math.hypot(u1x, u1y) || 1;
      const u2x = pNext.x - v.x;
      const u2y = pNext.y - v.y;
      const l2 = Math.hypot(u2x, u2y) || 1;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = color;
      ctx.shadowBlur = 9;
      if (am.isRightAngle) {
        const s = 17;
        const e1x = u1x / l1 * s;
        const e1y = u1y / l1 * s;
        const e2x = u2x / l2 * s;
        const e2y = u2y / l2 * s;
        ctx.beginPath();
        ctx.moveTo(v.x + e1x, v.y + e1y);
        ctx.lineTo(v.x + e1x + e2x, v.y + e1y + e2y);
        ctx.lineTo(v.x + e2x, v.y + e2y);
        ctx.stroke();
        ctx.restore();
        return;
      }
      let a1 = Math.atan2(u1y, u1x);
      let a2 = Math.atan2(u2y, u2x);
      let diff = a2 - a1;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const anticlockwise = diff < 0;
      const baseR = 24;
      const stepR = 7;
      for (let i = 0; i < am.arcs; i++) {
        ctx.beginPath();
        ctx.arc(v.x, v.y, baseR + i * stepR, a1, a2, anticlockwise);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawParallelMark(ctx, tri, pm) {
      const a = tri[pm.edgeIndex];
      const b = tri[(pm.edgeIndex + 1) % 3];
      const leftToRight = b.x >= a.x;
      const pStart = leftToRight ? a : b;
      const pEnd = leftToRight ? b : a;
      const mx = (pStart.x + pEnd.x) * 0.5;
      const my = (pStart.y + pEnd.y) * 0.5;
      const dx = pEnd.x - pStart.x;
      const dy = pEnd.y - pStart.y;
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len;
      const ty = dy / len;
      const nx = -ty;
      const ny = tx;
      ctx.save();
      ctx.strokeStyle = "#ffb84d";
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "#ffb84d";
      ctx.shadowBlur = 10;
      const sz = 9;
      ctx.beginPath();
      ctx.moveTo(mx - tx * sz + nx * sz * 0.85, my - ty * sz + ny * sz * 0.85);
      ctx.lineTo(mx + tx * sz * 0.4, my + ty * sz * 0.4);
      ctx.lineTo(mx - tx * sz - nx * sz * 0.85, my - ty * sz - ny * sz * 0.85);
      ctx.stroke();
      ctx.restore();
    }
    drawHiddenFeatureOverlay(ctx, c, tagged, hovered, time, offset) {
      const hf = c.hiddenFeature;
      const pt = this.worldToScreen(hf.hitPoint, offset);
      if (!tagged) {
        const pulse = 0.55 + 0.45 * Math.sin(time * 4.2);
        ctx.save();
        if (hf.segment) {
          const s0 = this.worldToScreen(hf.segment[0], offset);
          const s1 = this.worldToScreen(hf.segment[1], offset);
          ctx.strokeStyle = hovered ? "rgba(52, 245, 197, 0.95)" : `rgba(52, 245, 197, ${0.35 + pulse * 0.4})`;
          ctx.lineWidth = hovered ? 5 : 3.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(s0.x, s0.y);
          ctx.lineTo(s1.x, s1.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        const drawTargetRing = (p) => {
          const r = (hovered ? 26 : 22) + pulse * 4;
          ctx.strokeStyle = hovered ? "#34f5c5" : `rgba(52, 245, 197, ${0.5 + pulse * 0.45})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "rgba(10, 26, 36, 0.82)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#34f5c5";
          ctx.font = '700 13px "Space Mono", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("+", p.x, p.y + 0.5);
        };
        drawTargetRing(pt);
        if (hf.secondaryHitPoint) {
          drawTargetRing(this.worldToScreen(hf.secondaryHitPoint, offset));
        }
        const pillY = pt.y + (hf.secondaryHitPoint ? 0 : -38);
        this.drawPill(ctx, pt.x, pillY, "TAP TO TAG", "#34f5c5");
        ctx.restore();
      } else {
        const pillY = pt.y - 36;
        this.drawPill(ctx, pt.x, pillY, `\u2713 ${hf.label}`, "#34f5c5");
      }
    }
    drawPill(ctx, x, y, text, accent) {
      ctx.save();
      ctx.font = '700 11px "Space Mono", monospace';
      const w = ctx.measureText(text).width + 18;
      const h = 22;
      ctx.fillStyle = "rgba(8, 18, 30, 0.9)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    }
    drawProofCallout(ctx, text, color) {
      ctx.save();
      const y = this.bayY + this.bayH - 18;
      ctx.font = '700 12px "Space Mono", monospace';
      const w = Math.min(this.width - 32, ctx.measureText(text).width + 26);
      const h = 28;
      const x = this.width * 0.5;
      ctx.fillStyle = "rgba(11, 20, 32, 0.92)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5, w - 16);
      ctx.restore();
    }
    drawVerdictStamp(ctx, text, color, t) {
      const scale = 1.3 - 0.3 * Math.min(1, t / 0.14);
      const alpha = Math.max(0, 1 - Math.max(0, t - 0.45) / 0.3);
      ctx.save();
      ctx.translate(this.width * 0.5, this.bayY + this.bayH * 0.5);
      ctx.rotate(-0.08);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.font = '700 28px "Chakra Petch", sans-serif';
      const w = ctx.measureText(text).width + 36;
      const h = 48;
      ctx.fillStyle = "rgba(8, 22, 30, 0.88)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 1);
      ctx.restore();
    }
  };

  // src/main.ts
  var DEFAULT_PROFILE = {
    highScore: 0,
    shiftsCompleted: 0,
    bestAccuracy: 0
  };
  var SHIFT_DURATION_SEC = 150;
  var ERROR_PENALTY_SEC = 15;
  var TRAP_ANIM_MIN_SEC = 2.6;
  var PASS_ANIM_DURATION_SEC = 0.85;
  var TitaniumRibVerifierGame = class {
    canvas;
    renderer;
    audio = new MetrologyAudio();
    // DOM elements
    hudLayer;
    titleOverlay;
    summaryOverlay;
    hudQuota;
    hudTimer;
    hudScore;
    hudAccuracy;
    hudSerial;
    hudPrompt;
    feedbackToast;
    btnStart;
    btnReplay;
    btnMute;
    btnNextRib;
    theoremButtons;
    titleBest;
    summaryBadge;
    summaryTitle;
    summarySubtitle;
    statScore;
    statAccuracy;
    statVerified;
    statTraps;
    summaryBest;
    // Game state
    screen = "title";
    shiftNumber = 1;
    cases = [];
    caseIndex = 0;
    titleDemoCase = createTitleDemoCase();
    hiddenTagged = false;
    hoverTag = false;
    phase = "inspect";
    phaseTime = 0;
    enterProgress = 1;
    shakeIntensity = 0;
    toastTimer = 0;
    timeRemaining = SHIFT_DURATION_SEC;
    score = 0;
    streak = 0;
    verified = 0;
    attempts = 0;
    correctCount = 0;
    trapsCaught = 0;
    shiftPassed = false;
    trapWasCorrectlyCaught = false;
    whooshPlayedForTrap = false;
    profile = { ...DEFAULT_PROFILE };
    particles = [];
    simTime = 0;
    paused = false;
    lastRafMs = 0;
    rafId = 0;
    gamepadCooldown = 0;
    constructor() {
      this.canvas = document.getElementById("scanner-canvas");
      this.renderer = new ScannerRenderer(this.canvas);
      this.hudLayer = document.getElementById("hud-layer");
      this.titleOverlay = document.getElementById("title-overlay");
      this.summaryOverlay = document.getElementById("summary-overlay");
      this.hudQuota = document.getElementById("hud-quota");
      this.hudTimer = document.getElementById("hud-timer");
      this.hudScore = document.getElementById("hud-score");
      this.hudAccuracy = document.getElementById("hud-accuracy");
      this.hudSerial = document.getElementById("hud-serial");
      this.hudPrompt = document.getElementById("hud-prompt");
      this.feedbackToast = document.getElementById("feedback-toast");
      this.btnStart = document.getElementById("btn-start");
      this.btnReplay = document.getElementById("btn-replay");
      this.btnMute = document.getElementById("btn-mute");
      this.btnNextRib = document.getElementById("btn-next-rib");
      this.theoremButtons = Array.from(
        document.querySelectorAll(".theorem-btn[data-theorem]")
      );
      this.titleBest = document.getElementById("title-best");
      this.summaryBadge = document.getElementById("summary-badge");
      this.summaryTitle = document.getElementById("summary-title");
      this.summarySubtitle = document.getElementById("summary-subtitle");
      this.statScore = document.getElementById("stat-score");
      this.statAccuracy = document.getElementById("stat-accuracy");
      this.statVerified = document.getElementById("stat-verified");
      this.statTraps = document.getElementById("stat-traps");
      this.summaryBest = document.getElementById("summary-best");
      this.bindEvents();
      this.registerWindowHandle();
    }
    async boot() {
      this.renderer.resize();
      await Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        this.renderer.loadAssets(),
        this.audio.init(),
        this.loadProfile()
      ]);
      this.updateMuteButton();
      this.updateTitleBest();
      this.lastRafMs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastRafMs) / 1e3));
        this.lastRafMs = now;
        if (!this.paused) {
          this.step(dt);
        }
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    async loadProfile() {
      const loaded = await loadState("trv_profile", DEFAULT_PROFILE);
      this.profile = {
        highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
        shiftsCompleted: Number.isFinite(loaded.shiftsCompleted) ? loaded.shiftsCompleted : 0,
        bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0
      };
    }
    async persistProfile() {
      await saveState("trv_profile", this.profile);
    }
    bindEvents() {
      window.addEventListener("resize", () => this.renderer.resize());
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.startShift(1);
      });
      this.btnReplay.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.startShift(this.shiftPassed ? this.shiftNumber + 1 : 1);
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.btnNextRib.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.advanceAfterTrap();
      });
      for (const btn of this.theoremButtons) {
        btn.addEventListener("click", () => {
          const theorem = btn.dataset.theorem;
          this.audio.unlockAndStartBgm();
          this.submitTheorem(theorem);
        });
      }
      this.canvas.addEventListener("pointerdown", (ev) => {
        if (this.screen !== "playing" || this.phase !== "inspect") return;
        this.audio.unlockAndStartBgm();
        const rect = this.canvas.getBoundingClientRect();
        const sx = ev.clientX - rect.left;
        const sy = ev.clientY - rect.top;
        this.tryTagAtScreen(sx, sy);
      });
      this.canvas.addEventListener("pointermove", (ev) => {
        if (this.screen !== "playing" || this.phase !== "inspect") {
          this.hoverTag = false;
          this.canvas.style.cursor = "default";
          return;
        }
        const rect = this.canvas.getBoundingClientRect();
        const hit = this.isPointOverHiddenFeature(ev.clientX - rect.left, ev.clientY - rect.top);
        this.hoverTag = hit;
        this.canvas.style.cursor = hit ? "pointer" : "default";
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.repeat) return;
        const k = ev.key.toLowerCase();
        if (k === "m") {
          this.audio.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.screen === "title" && (k === "enter" || k === " ")) {
          ev.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startShift(1);
          return;
        }
        if (this.screen === "gameover" && (k === "enter" || k === " ")) {
          ev.preventDefault();
          this.startShift(this.shiftPassed ? this.shiftNumber + 1 : 1);
          return;
        }
        if (this.screen !== "playing") return;
        if (this.phase === "anim_trap" && (k === "enter" || k === " ")) {
          ev.preventDefault();
          this.advanceAfterTrap();
          return;
        }
        if (this.phase === "inspect") {
          if (k === "t" || k === " ") {
            ev.preventDefault();
            this.tagHiddenFeature();
            return;
          }
          const map = {
            "1": "SSS",
            "2": "SAS",
            "3": "ASA",
            "4": "AAS",
            "5": "HL",
            "6": "SSA",
            "7": "AAA"
          };
          if (map[k]) {
            this.submitTheorem(map[k]);
          }
        }
      });
    }
    getCurrentCase() {
      return this.cases[this.caseIndex] ?? this.titleDemoCase;
    }
    startShift(shiftNum) {
      this.shiftNumber = shiftNum;
      this.cases = buildShiftCases(shiftNum);
      this.caseIndex = 0;
      this.screen = "playing";
      this.timeRemaining = SHIFT_DURATION_SEC;
      this.score = 0;
      this.streak = 0;
      this.verified = 0;
      this.attempts = 0;
      this.correctCount = 0;
      this.trapsCaught = 0;
      this.shiftPassed = false;
      this.particles = [];
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.loadCurrentCase();
      this.updateHud();
    }
    loadCurrentCase() {
      this.hiddenTagged = false;
      this.hoverTag = false;
      this.phase = "inspect";
      this.phaseTime = 0;
      this.enterProgress = 0;
      this.trapWasCorrectlyCaught = false;
      this.whooshPlayedForTrap = false;
      this.btnNextRib.classList.add("hidden");
      for (const btn of this.theoremButtons) {
        btn.classList.remove("hidden", "correct-flash", "wrong-flash");
        btn.disabled = false;
      }
      this.updateHud();
    }
    isPointOverHiddenFeature(sx, sy) {
      const c = this.getCurrentCase();
      if (c.hiddenFeature.type === "none" || this.hiddenTagged) return false;
      const w = this.renderer.screenToWorld(sx, sy);
      const r = Math.max(0.18, c.hiddenFeature.hitRadius);
      if (Math.hypot(w.x - c.hiddenFeature.hitPoint.x, w.y - c.hiddenFeature.hitPoint.y) <= r) {
        return true;
      }
      if (c.hiddenFeature.secondaryHitPoint) {
        const sp = c.hiddenFeature.secondaryHitPoint;
        if (Math.hypot(w.x - sp.x, w.y - sp.y) <= r) return true;
      }
      if (c.hiddenFeature.segment) {
        const [a, b] = c.hiddenFeature.segment;
        const dist = pointToSegmentDist(w, a, b);
        if (dist <= 0.12) return true;
      }
      return false;
    }
    tryTagAtScreen(sx, sy) {
      if (this.isPointOverHiddenFeature(sx, sy)) {
        this.tagHiddenFeature();
      }
    }
    tagHiddenFeature() {
      if (this.screen !== "playing" || this.phase !== "inspect") return false;
      const c = this.getCurrentCase();
      if (c.hiddenFeature.type === "none" || this.hiddenTagged) return false;
      this.hiddenTagged = true;
      this.hoverTag = false;
      this.canvas.style.cursor = "default";
      this.audio.playSfx("tag");
      navigator.vibrate?.(15);
      const pt = this.renderer.worldToScreen(c.hiddenFeature.hitPoint);
      this.spawnParticles(pt.x, pt.y, "#34f5c5", 16);
      this.showToast(`TAGGED: ${c.hiddenFeature.label} \u2014 NOW SELECT THEOREM`, "pass", 2.2);
      this.updateHud();
      return true;
    }
    submitTheorem(chosen) {
      if (this.screen !== "playing" || this.phase !== "inspect") return;
      const c = this.getCurrentCase();
      const btn = this.theoremButtons.find((b) => b.dataset.theorem === chosen);
      this.attempts += 1;
      if (c.hiddenFeature.type !== "none" && !this.hiddenTagged) {
        this.handleMistake(
          `AUDIT PENALTY -${ERROR_PENALTY_SEC}s: Tag the ${c.hiddenFeature.label.toLowerCase()} on the scanner first!`,
          btn
        );
        return;
      }
      if (chosen === c.theorem) {
        this.correctCount += 1;
        this.streak += 1;
        const bonus = 150 + Math.min(100, (this.streak - 1) * 25);
        this.score += bonus;
        this.verified += 1;
        if (btn) btn.classList.add("correct-flash");
        if (c.isCongruent) {
          this.phase = "anim_pass";
          this.phaseTime = 0;
          this.audio.playSfx("bell_pass");
          navigator.vibrate?.(20);
          this.spawnParticles(this.canvas.clientWidth * 0.5, this.canvas.clientHeight * 0.45, "#34f5c5", 24);
          this.showToast(`\u2713 +${bonus} PTS \u2014 ${c.explanation}`, "pass", 2.4);
        } else {
          this.trapsCaught += 1;
          this.trapWasCorrectlyCaught = true;
          this.phase = "anim_trap";
          this.phaseTime = 0;
          this.audio.playSfx("reject_trap");
          navigator.vibrate?.([15, 30, 15]);
          this.showToast(`\u2713 TRAP CAUGHT (+${bonus} PTS) \u2014 ${c.explanation}`, "trap", 5);
          this.enterTrapProofUI();
        }
        this.updateHud();
        return;
      }
      if (!c.isCongruent) {
        this.streak = 0;
        this.timeRemaining = Math.max(0, this.timeRemaining - ERROR_PENALTY_SEC);
        this.shakeIntensity = 1;
        this.audio.playSfx("error");
        navigator.vibrate?.(40);
        if (btn) btn.classList.add("wrong-flash");
        this.trapWasCorrectlyCaught = false;
        this.phase = "anim_trap";
        this.phaseTime = 0;
        this.showToast(
          `AUDIT PENALTY -${ERROR_PENALTY_SEC}s: ${c.theorem} TRAP! ${c.explanation}`,
          "error",
          5.5
        );
        this.enterTrapProofUI();
        this.updateHud();
        return;
      }
      this.handleMistake(
        `AUDIT PENALTY -${ERROR_PENALTY_SEC}s: ${chosen} does not match the marked sides & angles. Re-inspect!`,
        btn
      );
    }
    enterTrapProofUI() {
      for (const b of this.theoremButtons) {
        b.disabled = true;
        b.classList.add("hidden");
      }
      this.btnNextRib.classList.remove("hidden");
    }
    handleMistake(message, btn) {
      this.streak = 0;
      this.timeRemaining = Math.max(0, this.timeRemaining - ERROR_PENALTY_SEC);
      this.shakeIntensity = 1;
      this.phase = "anim_error";
      this.phaseTime = 0;
      this.audio.playSfx("error");
      navigator.vibrate?.(35);
      if (btn) btn.classList.add("wrong-flash");
      this.showToast(message, "error", 2.8);
      this.updateHud();
      if (this.timeRemaining <= 0) {
        this.finishShift(false);
      }
    }
    advanceAfterTrap() {
      if (this.screen !== "playing" || this.phase !== "anim_trap") return;
      if (this.timeRemaining <= 0) {
        this.finishShift(false);
        return;
      }
      if (this.trapWasCorrectlyCaught) {
        this.advanceToNextCase();
      } else {
        this.advanceToNextCase();
      }
    }
    advanceToNextCase() {
      if (this.caseIndex + 1 >= this.cases.length) {
        this.finishShift(true);
      } else {
        this.caseIndex += 1;
        this.loadCurrentCase();
      }
    }
    finishShift(completed) {
      this.screen = "gameover";
      this.shiftPassed = completed;
      this.hudLayer.classList.add("hidden");
      this.summaryOverlay.classList.remove("hidden");
      if (completed) {
        const timeBonus = Math.round(this.timeRemaining) * 5;
        this.score += timeBonus;
        this.audio.playSfx("shift_complete");
        this.profile.shiftsCompleted += 1;
      } else {
        this.audio.playSfx("error");
      }
      const acc = this.getAccuracy();
      if (this.score > this.profile.highScore) this.profile.highScore = this.score;
      if (acc > this.profile.bestAccuracy) this.profile.bestAccuracy = acc;
      void this.persistProfile();
      this.summaryBadge.textContent = completed ? `SHIFT 0${this.shiftNumber} COMPLETE` : "SUPERVISOR AUDIT FAILURE";
      this.summaryTitle.textContent = completed ? "SHIFT CERTIFIED" : "SHIFT EXPIRED";
      this.summarySubtitle.textContent = completed ? "Wing-rib tolerance verified. Approved parts loaded onto the assembly rack." : "Shift clock ran out during metrology inspection. Recalibrate and run a fresh shift.";
      this.statScore.textContent = this.score.toLocaleString();
      this.statAccuracy.textContent = `${acc}%`;
      this.statVerified.textContent = `${this.verified} / ${this.cases.length}`;
      this.statTraps.textContent = String(this.trapsCaught);
      this.summaryBest.textContent = `HIGH SCORE: ${this.profile.highScore.toLocaleString()} \xB7 SHIFTS CLEARED: ${this.profile.shiftsCompleted}`;
      this.btnReplay.textContent = completed ? "NEXT SHIFT" : "RETRY SHIFT";
    }
    step(dt) {
      this.simTime += dt;
      if (this.shakeIntensity > 0) {
        this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.8);
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.feedbackToast.classList.remove("visible");
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      this.pollGamepad(dt);
      if (this.screen !== "playing") return;
      if (this.enterProgress < 1) {
        this.enterProgress = Math.min(1, this.enterProgress + dt * 2.4);
      }
      if (this.phase === "inspect") {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        this.updateTimerDisplay();
        if (this.timeRemaining <= 0) {
          this.finishShift(false);
          return;
        }
      }
      this.phaseTime += dt;
      if (this.phase === "anim_pass" && this.phaseTime >= PASS_ANIM_DURATION_SEC) {
        this.advanceToNextCase();
      } else if (this.phase === "anim_error" && this.phaseTime >= 0.55) {
        this.phase = "inspect";
        this.phaseTime = 0;
        for (const b of this.theoremButtons) b.classList.remove("wrong-flash");
      } else if (this.phase === "anim_trap") {
        if (!this.whooshPlayedForTrap && this.phaseTime >= 0.25) {
          this.whooshPlayedForTrap = true;
          this.audio.playSfx("hinge_whoosh");
        }
        if (this.phaseTime >= TRAP_ANIM_MIN_SEC + 4) {
          this.advanceAfterTrap();
        }
      }
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      if (this.screen === "title" && pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.audio.unlockAndStartBgm();
        this.startShift(1);
      } else if (this.screen === "gameover" && pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.35;
        this.startShift(this.shiftPassed ? this.shiftNumber + 1 : 1);
      } else if (this.screen === "playing") {
        if (this.phase === "anim_trap" && pad.buttons[0]?.pressed) {
          this.gamepadCooldown = 0.35;
          this.advanceAfterTrap();
        } else if (this.phase === "inspect" && pad.buttons[3]?.pressed) {
          this.gamepadCooldown = 0.35;
          this.tagHiddenFeature();
        }
      }
    }
    render() {
      this.renderer.render({
        time: this.simTime,
        currentCase: this.screen === "title" ? this.titleDemoCase : this.getCurrentCase(),
        hiddenTagged: this.hiddenTagged,
        phase: this.phase,
        phaseTime: this.phaseTime,
        enterProgress: this.screen === "title" ? 1 : this.enterProgress,
        shakeIntensity: this.shakeIntensity,
        isTitleDemo: this.screen === "title",
        hoverTag: this.hoverTag,
        particles: this.particles
      });
    }
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = 80 + Math.random() * 210;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          size: 2.5 + Math.random() * 2.5,
          color
        });
      }
    }
    showToast(msg, kind, durationSec) {
      this.feedbackToast.textContent = msg;
      this.feedbackToast.className = `visible toast-${kind}`;
      this.toastTimer = durationSec;
    }
    getAccuracy() {
      if (this.attempts === 0) return 100;
      return Math.round(this.correctCount / this.attempts * 100);
    }
    updateTimerDisplay() {
      const sec = Math.ceil(this.timeRemaining);
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      this.hudTimer.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      this.hudTimer.classList.remove("warn", "danger");
      if (sec <= 25) this.hudTimer.classList.add("danger");
      else if (sec <= 55) this.hudTimer.classList.add("warn");
    }
    updateHud() {
      const c = this.getCurrentCase();
      this.hudQuota.textContent = `${this.verified} / ${this.cases.length}`;
      this.hudScore.textContent = this.score.toLocaleString();
      this.hudAccuracy.textContent = `${this.getAccuracy()}%`;
      this.hudSerial.textContent = c.serial;
      this.updateTimerDisplay();
      if (this.phase === "anim_trap") {
        this.hudPrompt.textContent = "LIVE GEOMETRIC COUNTEREXAMPLE \u2014 TAP NEXT RIB";
        this.hudPrompt.classList.remove("needs-tag");
      } else if (c.hiddenFeature.type !== "none" && !this.hiddenTagged) {
        this.hudPrompt.textContent = c.hiddenFeature.hintText;
        this.hudPrompt.classList.add("needs-tag");
      } else {
        this.hudPrompt.textContent = "SELECT CONGRUENCE THEOREM OR REJECT TRAP";
        this.hudPrompt.classList.remove("needs-tag");
      }
    }
    updateMuteButton() {
      this.btnMute.textContent = this.audio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    updateTitleBest() {
      this.titleBest.textContent = `HIGH SCORE: ${this.profile.highScore.toLocaleString()} \xB7 SHIFTS CLEARED: ${this.profile.shiftsCompleted}`;
    }
    getStateSnapshot() {
      const c = this.screen === "playing" ? this.getCurrentCase() : null;
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, Math.ceil(this.timeRemaining / ERROR_PENALTY_SEC)),
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        quota: this.cases.length || 9,
        verified: this.verified,
        attempts: this.attempts,
        correctCount: this.correctCount,
        trapsCaught: this.trapsCaught,
        accuracy: this.getAccuracy(),
        shiftPassed: this.shiftPassed,
        currentSerial: c?.serial ?? "",
        expectedTheorem: c?.theorem ?? null,
        hiddenFeatureType: c?.hiddenFeature.type ?? "none",
        hiddenFeatureTagged: this.hiddenTagged,
        phase: this.phase,
        player: { x: 0, y: 0 }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
          self.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastRafMs = performance.now();
        },
        tagHiddenFeature() {
          return self.tagHiddenFeature();
        },
        submitTheorem(theorem) {
          self.submitTheorem(theorem);
        },
        advanceCase() {
          self.advanceAfterTrap();
        }
      };
    }
  };
  function pointToSegmentDist(p, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  }
  var game = new TitaniumRibVerifierGame();
  void game.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ3RhZydcbiAgfCAnYmVsbF9wYXNzJ1xuICB8ICdyZWplY3RfdHJhcCdcbiAgfCAnZXJyb3InXG4gIHwgJ2hpbmdlX3dob29zaCdcbiAgfCAnc2hpZnRfY29tcGxldGUnO1xuXG5leHBvcnQgY2xhc3MgTWV0cm9sb2d5QXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC43MixcbiAgICBtdXRlU3RvcmFnZUtleTogJ3RpdGFuaXVtX3JpYl92ZXJpZmllcl9tdXRlJyxcbiAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICB9KTtcblxuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX21ldHJvbG9neS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICB0YWc6ICdhc3NldHMvYXVkaW8vc2Z4X3RhZy53YXYnLFxuICAgICAgYmVsbF9wYXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9iZWxsX3Bhc3Mud2F2JyxcbiAgICAgIHJlamVjdF90cmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZWplY3RfdHJhcC53YXYnLFxuICAgICAgZXJyb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2Vycm9yLndhdicsXG4gICAgICBoaW5nZV93aG9vc2g6ICdhc3NldHMvYXVkaW8vc2Z4X2hpbmdlX3dob29zaC53YXYnLFxuICAgICAgc2hpZnRfY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWZ0X2NvbXBsZXRlLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgIXRoaXMubWFuYWdlci5pc011dGVkKCkpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMS4wLFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLjAsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFJpYlBhaXJDYXNlLCBWZWMyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIHJvdGF0ZVBvaW50KHA6IFZlYzIsIGNlbnRlcjogVmVjMiwgcmFkOiBudW1iZXIpOiBWZWMyIHtcbiAgY29uc3QgZHggPSBwLnggLSBjZW50ZXIueDtcbiAgY29uc3QgZHkgPSBwLnkgLSBjZW50ZXIueTtcbiAgY29uc3QgYyA9IE1hdGguY29zKHJhZCk7XG4gIGNvbnN0IHMgPSBNYXRoLnNpbihyYWQpO1xuICByZXR1cm4geyB4OiBjZW50ZXIueCArIGR4ICogYyAtIGR5ICogcywgeTogY2VudGVyLnkgKyBkeCAqIHMgKyBkeSAqIGMgfTtcbn1cblxuZnVuY3Rpb24gY2VudHJvaWQodHJpOiBbVmVjMiwgVmVjMiwgVmVjMl0pOiBWZWMyIHtcbiAgcmV0dXJuIHtcbiAgICB4OiAodHJpWzBdLnggKyB0cmlbMV0ueCArIHRyaVsyXS54KSAvIDMsXG4gICAgeTogKHRyaVswXS55ICsgdHJpWzFdLnkgKyB0cmlbMl0ueSkgLyAzLFxuICB9O1xufVxuXG5mdW5jdGlvbiB0cmFuc2Zvcm1UcmkoXG4gIHRyaTogW1ZlYzIsIFZlYzIsIFZlYzJdLFxuICBvZmZzZXQ6IFZlYzIsXG4gIHJvdFJhZDogbnVtYmVyLFxuICBzY2FsZSA9IDEsXG4pOiBbVmVjMiwgVmVjMiwgVmVjMl0ge1xuICBjb25zdCBjID0gY2VudHJvaWQodHJpKTtcbiAgcmV0dXJuIHRyaS5tYXAoKHApID0+IHtcbiAgICBjb25zdCBzY2FsZWQgPSB7IHg6IGMueCArIChwLnggLSBjLngpICogc2NhbGUsIHk6IGMueSArIChwLnkgLSBjLnkpICogc2NhbGUgfTtcbiAgICBjb25zdCByb3QgPSByb3RhdGVQb2ludChzY2FsZWQsIGMsIHJvdFJhZCk7XG4gICAgcmV0dXJuIHsgeDogcm90LnggKyBvZmZzZXQueCwgeTogcm90LnkgKyBvZmZzZXQueSB9O1xuICB9KSBhcyBbVmVjMiwgVmVjMiwgVmVjMl07XG59XG5cbmZ1bmN0aW9uIGJ1aWxkU1NBQ2FzZShcbiAgaWQ6IHN0cmluZyxcbiAgc2VyaWFsOiBzdHJpbmcsXG4gIGFuZ2xlRGVnOiBudW1iZXIsXG4gIGJMZW46IG51bWJlcixcbiAgYUxlbjogbnVtYmVyLFxuICBiYXNlVGlsdFJhZCA9IDAsXG4pOiBSaWJQYWlyQ2FzZSB7XG4gIC8vIENvbnN0cnVjdCBleGFjdCBhbWJpZ3VvdXMgTGF3LW9mLVNpbmVzIFNTQSBwYWlyIGluIGxvY2FsIGZyYW1lOlxuICAvLyBBIGF0IG9yaWdpbiwgcmF5IGFsb25nICt4LCBDIGF0IChiIGNvcyBBLCAtYiBzaW4gQSlcbiAgY29uc3QgcmFkQSA9IChhbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICBjb25zdCBoID0gYkxlbiAqIE1hdGguc2luKHJhZEEpO1xuICBjb25zdCBjeCA9IGJMZW4gKiBNYXRoLmNvcyhyYWRBKTtcbiAgY29uc3QgZHggPSBNYXRoLnNxcnQoTWF0aC5tYXgoMC4wMDAxLCBhTGVuICogYUxlbiAtIGggKiBoKSk7XG4gIGNvbnN0IGIxTG9jYWw6IFZlYzIgPSB7IHg6IGN4ICsgZHgsIHk6IDAgfTsgLy8gYWN1dGUgc29sdXRpb25cbiAgY29uc3QgYjJMb2NhbDogVmVjMiA9IHsgeDogY3ggLSBkeCwgeTogMCB9OyAvLyBvYnR1c2Ugc29sdXRpb25cbiAgY29uc3QgY0xvY2FsOiBWZWMyID0geyB4OiBjeCwgeTogLWggfTtcbiAgY29uc3QgYUxvY2FsOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG5cbiAgY29uc3Qgcm90ID0gKHA6IFZlYzIpOiBWZWMyID0+IHJvdGF0ZVBvaW50KHAsIHsgeDogMCwgeTogMCB9LCBiYXNlVGlsdFJhZCk7XG5cbiAgLy8gUGxhY2UgVHJpIEEgKGFjdXRlKSBvbiBsZWZ0IHNpZGUgb2Ygc2Nhbm5lclxuICBjb25zdCBhbmNob3JMZWZ0OiBWZWMyID0geyB4OiAtMC43OCwgeTogMC4yMiB9O1xuICBjb25zdCB0cmlBOiBbVmVjMiwgVmVjMiwgVmVjMl0gPSBbXG4gICAgeyB4OiBhbmNob3JMZWZ0LnggKyByb3QoYUxvY2FsKS54LCB5OiBhbmNob3JMZWZ0LnkgKyByb3QoYUxvY2FsKS55IH0sXG4gICAgeyB4OiBhbmNob3JMZWZ0LnggKyByb3QoYjFMb2NhbCkueCwgeTogYW5jaG9yTGVmdC55ICsgcm90KGIxTG9jYWwpLnkgfSxcbiAgICB7IHg6IGFuY2hvckxlZnQueCArIHJvdChjTG9jYWwpLngsIHk6IGFuY2hvckxlZnQueSArIHJvdChjTG9jYWwpLnkgfSxcbiAgXTtcblxuICAvLyBQbGFjZSBUcmkgQiAoc3RhcnRzIGluIG9idHVzZSBwb3NlLCBzd2luZ3MgbGl2ZSBiZXR3ZWVuIEIyIGFuZCBCMSkgb24gcmlnaHQgc2lkZVxuICBjb25zdCBhbmNob3JSaWdodDogVmVjMiA9IHsgeDogMC4wOCwgeTogMC4yMiB9O1xuICBjb25zdCB2ZXJ0ZXhBOiBWZWMyID0geyB4OiBhbmNob3JSaWdodC54ICsgcm90KGFMb2NhbCkueCwgeTogYW5jaG9yUmlnaHQueSArIHJvdChhTG9jYWwpLnkgfTtcbiAgY29uc3QgcG9pbnRCMTogVmVjMiA9IHsgeDogYW5jaG9yUmlnaHQueCArIHJvdChiMUxvY2FsKS54LCB5OiBhbmNob3JSaWdodC55ICsgcm90KGIxTG9jYWwpLnkgfTtcbiAgY29uc3QgcG9pbnRCMjogVmVjMiA9IHsgeDogYW5jaG9yUmlnaHQueCArIHJvdChiMkxvY2FsKS54LCB5OiBhbmNob3JSaWdodC55ICsgcm90KGIyTG9jYWwpLnkgfTtcbiAgY29uc3QgcGl2b3RDOiBWZWMyID0geyB4OiBhbmNob3JSaWdodC54ICsgcm90KGNMb2NhbCkueCwgeTogYW5jaG9yUmlnaHQueSArIHJvdChjTG9jYWwpLnkgfTtcblxuICBjb25zdCB0cmlCOiBbVmVjMiwgVmVjMiwgVmVjMl0gPSBbdmVydGV4QSwgcG9pbnRCMiwgcGl2b3RDXTtcblxuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIHNlcmlhbCxcbiAgICB0aGVvcmVtOiAnU1NBJyxcbiAgICBpc0NvbmdydWVudDogZmFsc2UsXG4gICAgdHJpQSxcbiAgICB0cmlCLFxuICAgIC8vIGVkZ2UgMiA9IEMtPkEgKGxlbmd0aCBiKSwgZWRnZSAxID0gQi0+QyAobGVuZ3RoIGEpLCB2ZXJ0ZXggMCA9IGFuZ2xlIEEgKG5vbi1pbmNsdWRlZCEpXG4gICAgc2lkZU1hcmtzOiBbXG4gICAgICB7IHRyaUluZGV4OiAwLCBlZGdlSW5kZXg6IDIsIHRpY2tzOiAxIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCBlZGdlSW5kZXg6IDIsIHRpY2tzOiAxIH0sXG4gICAgICB7IHRyaUluZGV4OiAwLCBlZGdlSW5kZXg6IDEsIHRpY2tzOiAyIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCBlZGdlSW5kZXg6IDEsIHRpY2tzOiAyIH0sXG4gICAgXSxcbiAgICBhbmdsZU1hcmtzOiBbXG4gICAgICB7IHRyaUluZGV4OiAwLCB2ZXJ0ZXhJbmRleDogMCwgYXJjczogMSB9LFxuICAgICAgeyB0cmlJbmRleDogMSwgdmVydGV4SW5kZXg6IDAsIGFyY3M6IDEgfSxcbiAgICBdLFxuICAgIHBhcmFsbGVsTWFya3M6IFtdLFxuICAgIGhpZGRlbkZlYXR1cmU6IHtcbiAgICAgIHR5cGU6ICdub25lJyxcbiAgICAgIGxhYmVsOiAnJyxcbiAgICAgIGhpbnRUZXh0OiAnJyxcbiAgICAgIGhpdFBvaW50OiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIGhpdFJhZGl1czogMCxcbiAgICB9LFxuICAgIGV4cGxhbmF0aW9uOiAnU1NBIFN3aW5naW5nLURvb3IgVHJhcDogVGhlIHVuZml4ZWQgc2lkZSBzd2luZ3MgdG8gZm9ybSB0d28gZGlmZmVyZW50IHRyaWFuZ2xlcyEnLFxuICAgIHNzYURlbW86IHtcbiAgICAgIHZlcnRleEEsXG4gICAgICBwaXZvdEMsXG4gICAgICBwb2ludEIxLFxuICAgICAgcG9pbnRCMixcbiAgICAgIHN3aW5nUmFkaXVzOiBhTGVuLFxuICAgICAgYW5nbGVBOiBiYXNlVGlsdFJhZCxcbiAgICAgIHRpY2tBQzogMSxcbiAgICAgIHRpY2tDQjogMixcbiAgICAgIGFyY0E6IDEsXG4gICAgfSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gYnVpbGRBQUFDYXNlKGlkOiBzdHJpbmcsIHNlcmlhbDogc3RyaW5nLCBzY2FsZUI6IG51bWJlciwgcm90UmFkOiBudW1iZXIpOiBSaWJQYWlyQ2FzZSB7XG4gIGNvbnN0IHRyaUE6IFtWZWMyLCBWZWMyLCBWZWMyXSA9IFtcbiAgICB7IHg6IC0wLjc0LCB5OiAwLjI0IH0sXG4gICAgeyB4OiAtMC4xNiwgeTogMC4yMCB9LFxuICAgIHsgeDogLTAuNTIsIHk6IC0wLjI2IH0sXG4gIF07XG4gIGNvbnN0IHRyaUIgPSB0cmFuc2Zvcm1UcmkodHJpQSwgeyB4OiAwLjksIHk6IC0wLjAyIH0sIHJvdFJhZCwgc2NhbGVCKTtcbiAgY29uc3QgY2VudGVyQiA9IGNlbnRyb2lkKHRyaUIpO1xuXG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgc2VyaWFsLFxuICAgIHRoZW9yZW06ICdBQUEnLFxuICAgIGlzQ29uZ3J1ZW50OiBmYWxzZSxcbiAgICB0cmlBLFxuICAgIHRyaUIsXG4gICAgc2lkZU1hcmtzOiBbXSxcbiAgICBhbmdsZU1hcmtzOiBbXG4gICAgICB7IHRyaUluZGV4OiAwLCB2ZXJ0ZXhJbmRleDogMCwgYXJjczogMSB9LFxuICAgICAgeyB0cmlJbmRleDogMSwgdmVydGV4SW5kZXg6IDAsIGFyY3M6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDAsIHZlcnRleEluZGV4OiAxLCBhcmNzOiAyIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCB2ZXJ0ZXhJbmRleDogMSwgYXJjczogMiB9LFxuICAgICAgeyB0cmlJbmRleDogMCwgdmVydGV4SW5kZXg6IDIsIGFyY3M6IDMgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIHZlcnRleEluZGV4OiAyLCBhcmNzOiAzIH0sXG4gICAgXSxcbiAgICBwYXJhbGxlbE1hcmtzOiBbXSxcbiAgICBoaWRkZW5GZWF0dXJlOiB7XG4gICAgICB0eXBlOiAnbm9uZScsXG4gICAgICBsYWJlbDogJycsXG4gICAgICBoaW50VGV4dDogJycsXG4gICAgICBoaXRQb2ludDogeyB4OiAwLCB5OiAwIH0sXG4gICAgICBoaXRSYWRpdXM6IDAsXG4gICAgfSxcbiAgICBleHBsYW5hdGlvbjogJ0FBQSBTaW1pbGFyaXR5IFRyYXA6IEVxdWFsIGFuZ2xlcyBndWFyYW50ZWUgc2ltaWxhcml0eSwgbmV2ZXIgZXF1YWwgc2l6ZSEnLFxuICAgIGFhYURlbW86IHtcbiAgICAgIGNlbnRlckIsXG4gICAgICBiYXNlU2NhbGU6IDEsXG4gICAgICBtaW5TY2FsZTogMC42MixcbiAgICAgIG1heFNjYWxlOiAxLjMyLFxuICAgIH0sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVUaXRsZURlbW9DYXNlKCk6IFJpYlBhaXJDYXNlIHtcbiAgcmV0dXJuIGJ1aWxkU1NBQ2FzZSgndGl0bGUtZGVtbycsICdERU1PLVNTQScsIDM0LCAwLjUyLCAwLjM2LCAtMC4wNCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFNoaWZ0Q2FzZXMoc2hpZnROdW1iZXI6IG51bWJlcik6IFJpYlBhaXJDYXNlW10ge1xuICAvLyAxLiBDbGVhbiBTU1MgKHNlcGFyYXRlKVxuICBjb25zdCBzc3NUcmlBOiBbVmVjMiwgVmVjMiwgVmVjMl0gPSBbXG4gICAgeyB4OiAtMC43NCwgeTogMC4yNCB9LFxuICAgIHsgeDogLTAuMTgsIHk6IDAuMjAgfSxcbiAgICB7IHg6IC0wLjU0LCB5OiAtMC4yNiB9LFxuICBdO1xuICBjb25zdCBjYXNlU1NTOiBSaWJQYWlyQ2FzZSA9IHtcbiAgICBpZDogJ3Nzcy0xJyxcbiAgICBzZXJpYWw6IGBSSUItUyR7c2hpZnROdW1iZXJ9LTAxYCxcbiAgICB0aGVvcmVtOiAnU1NTJyxcbiAgICBpc0NvbmdydWVudDogdHJ1ZSxcbiAgICB0cmlBOiBzc3NUcmlBLFxuICAgIHRyaUI6IHRyYW5zZm9ybVRyaShzc3NUcmlBLCB7IHg6IDAuOTIsIHk6IC0wLjAyIH0sIDAuMjgpLFxuICAgIHNpZGVNYXJrczogW1xuICAgICAgeyB0cmlJbmRleDogMCwgZWRnZUluZGV4OiAwLCB0aWNrczogMSB9LFxuICAgICAgeyB0cmlJbmRleDogMSwgZWRnZUluZGV4OiAwLCB0aWNrczogMSB9LFxuICAgICAgeyB0cmlJbmRleDogMCwgZWRnZUluZGV4OiAxLCB0aWNrczogMiB9LFxuICAgICAgeyB0cmlJbmRleDogMSwgZWRnZUluZGV4OiAxLCB0aWNrczogMiB9LFxuICAgICAgeyB0cmlJbmRleDogMCwgZWRnZUluZGV4OiAyLCB0aWNrczogMyB9LFxuICAgICAgeyB0cmlJbmRleDogMSwgZWRnZUluZGV4OiAyLCB0aWNrczogMyB9LFxuICAgIF0sXG4gICAgYW5nbGVNYXJrczogW10sXG4gICAgcGFyYWxsZWxNYXJrczogW10sXG4gICAgaGlkZGVuRmVhdHVyZTogeyB0eXBlOiAnbm9uZScsIGxhYmVsOiAnJywgaGludFRleHQ6ICcnLCBoaXRQb2ludDogeyB4OiAwLCB5OiAwIH0sIGhpdFJhZGl1czogMCB9LFxuICAgIGV4cGxhbmF0aW9uOiAnU1NTIENlcnRpZmllZDogQWxsIHRocmVlIHBhaXJzIG9mIGNvcnJlc3BvbmRpbmcgc2lkZXMgYXJlIGNvbmdydWVudC4nLFxuICB9O1xuXG4gIC8vIDIuIFJlZmxleGl2ZSBTaGFyZWQgU2lkZSAtPiBTQVNcbiAgY29uc3QgcFRvcDogVmVjMiA9IHsgeDogMC4wLCB5OiAtMC4zNCB9O1xuICBjb25zdCBwQm90OiBWZWMyID0geyB4OiAwLjAsIHk6IDAuMzQgfTtcbiAgY29uc3QgcExlZnQ6IFZlYzIgPSB7IHg6IC0wLjU0LCB5OiAwLjA2IH07XG4gIGNvbnN0IHBSaWdodDogVmVjMiA9IHsgeDogMC41NCwgeTogMC4wNiB9O1xuICBjb25zdCBjYXNlUmVmbGV4aXZlU0FTOiBSaWJQYWlyQ2FzZSA9IHtcbiAgICBpZDogJ3Nhcy1yZWZsZXhpdmUnLFxuICAgIHNlcmlhbDogYFJJQi1TJHtzaGlmdE51bWJlcn0tMDJgLFxuICAgIHRoZW9yZW06ICdTQVMnLFxuICAgIGlzQ29uZ3J1ZW50OiB0cnVlLFxuICAgIHRyaUE6IFtwVG9wLCBwQm90LCBwTGVmdF0sXG4gICAgdHJpQjogW3BUb3AsIHBCb3QsIHBSaWdodF0sXG4gICAgc2lkZU1hcmtzOiBbXG4gICAgICB7IHRyaUluZGV4OiAwLCBlZGdlSW5kZXg6IDIsIHRpY2tzOiAxIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCBlZGdlSW5kZXg6IDIsIHRpY2tzOiAxIH0sXG4gICAgICAvLyBTaGFyZWQgc2VhbSBlZGdlIDAgKHBUb3AgLT4gcEJvdCkgaXMgaGlkZGVuIHVudGlsIHRhZ2dlZCFcbiAgICAgIHsgdHJpSW5kZXg6IDAsIGVkZ2VJbmRleDogMCwgdGlja3M6IDIsIGlzSGlkZGVuOiB0cnVlIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCBlZGdlSW5kZXg6IDAsIHRpY2tzOiAyLCBpc0hpZGRlbjogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5nbGVNYXJrczogW1xuICAgICAgeyB0cmlJbmRleDogMCwgdmVydGV4SW5kZXg6IDAsIGFyY3M6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIHZlcnRleEluZGV4OiAwLCBhcmNzOiAxIH0sXG4gICAgXSxcbiAgICBwYXJhbGxlbE1hcmtzOiBbXSxcbiAgICBoaWRkZW5GZWF0dXJlOiB7XG4gICAgICB0eXBlOiAncmVmbGV4aXZlJyxcbiAgICAgIGxhYmVsOiAnUkVGTEVYSVZFIFNJREUnLFxuICAgICAgaGludFRleHQ6ICdTVEVQIDE6IFRBUCBUSEUgU0hBUkVEIENFTlRFUiBTRUFNIChSRUZMRVhJVkUgUFJPUEVSVFkpJyxcbiAgICAgIGhpdFBvaW50OiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIGhpdFJhZGl1czogMC4xNixcbiAgICAgIHNlZ21lbnQ6IFtwVG9wLCBwQm90XSxcbiAgICB9LFxuICAgIGV4cGxhbmF0aW9uOiAnU0FTIENlcnRpZmllZDogU2hhcmVkIHJlZmxleGl2ZSBzZWFtICsgZ2l2ZW4gc2lkZSAmIGluY2x1ZGVkIGFuZ2xlLicsXG4gIH07XG5cbiAgLy8gMy4gU1NBIFN3aW5naW5nLURvb3IgVHJhcCAjMVxuICBjb25zdCBjYXNlU1NBMSA9IGJ1aWxkU1NBQ2FzZSgnc3NhLTEnLCBgUklCLVMke3NoaWZ0TnVtYmVyfS0wM2AsIDM0LCAwLjUyLCAwLjM2LCAtMC4wMik7XG5cbiAgLy8gNC4gVmVydGljYWwgQW5nbGVzIC0+IEFTQVxuICBjb25zdCB2TWlkOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG4gIGNvbnN0IHZBMTogVmVjMiA9IHsgeDogLTAuNTYsIHk6IC0wLjI2IH07XG4gIGNvbnN0IHZBMjogVmVjMiA9IHsgeDogLTAuNDYsIHk6IDAuMjggfTtcbiAgY29uc3QgdkIxOiBWZWMyID0geyB4OiAwLjU2LCB5OiAwLjI2IH07XG4gIGNvbnN0IHZCMjogVmVjMiA9IHsgeDogMC40NiwgeTogLTAuMjggfTtcbiAgY29uc3QgY2FzZVZlcnRpY2FsQVNBOiBSaWJQYWlyQ2FzZSA9IHtcbiAgICBpZDogJ2FzYS12ZXJ0aWNhbCcsXG4gICAgc2VyaWFsOiBgUklCLVMke3NoaWZ0TnVtYmVyfS0wNGAsXG4gICAgdGhlb3JlbTogJ0FTQScsXG4gICAgaXNDb25ncnVlbnQ6IHRydWUsXG4gICAgdHJpQTogW3ZNaWQsIHZBMSwgdkEyXSxcbiAgICB0cmlCOiBbdk1pZCwgdkIxLCB2QjJdLFxuICAgIHNpZGVNYXJrczogW1xuICAgICAgeyB0cmlJbmRleDogMCwgZWRnZUluZGV4OiAwLCB0aWNrczogMSB9LFxuICAgICAgeyB0cmlJbmRleDogMSwgZWRnZUluZGV4OiAwLCB0aWNrczogMSB9LFxuICAgIF0sXG4gICAgYW5nbGVNYXJrczogW1xuICAgICAgeyB0cmlJbmRleDogMCwgdmVydGV4SW5kZXg6IDEsIGFyY3M6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIHZlcnRleEluZGV4OiAxLCBhcmNzOiAxIH0sXG4gICAgICAvLyBWZXJ0aWNhbCBhbmdsZXMgYXQgdmVydGV4IDAgKHZNaWQpXG4gICAgICB7IHRyaUluZGV4OiAwLCB2ZXJ0ZXhJbmRleDogMCwgYXJjczogMiwgaXNIaWRkZW46IHRydWUgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIHZlcnRleEluZGV4OiAwLCBhcmNzOiAyLCBpc0hpZGRlbjogdHJ1ZSB9LFxuICAgIF0sXG4gICAgcGFyYWxsZWxNYXJrczogW10sXG4gICAgaGlkZGVuRmVhdHVyZToge1xuICAgICAgdHlwZTogJ3ZlcnRpY2FsJyxcbiAgICAgIGxhYmVsOiAnVkVSVElDQUwgXHUyMjIwJyxcbiAgICAgIGhpbnRUZXh0OiAnU1RFUCAxOiBUQVAgVEhFIENST1NTSU5HIFZFUlRFWCAoVkVSVElDQUwgQU5HTEVTKScsXG4gICAgICBoaXRQb2ludDogeyB4OiAwLCB5OiAwIH0sXG4gICAgICBoaXRSYWRpdXM6IDAuMTUsXG4gICAgfSxcbiAgICBleHBsYW5hdGlvbjogJ0FTQSBDZXJ0aWZpZWQ6IFZlcnRpY2FsIGFuZ2xlcyArIGdpdmVuIGFuZ2xlIHdpdGggaW5jbHVkZWQgc2lkZSBiZXR3ZWVuIHRoZW0uJyxcbiAgfTtcblxuICAvLyA1LiBITCBSaWdodCBUcmlhbmdsZSB3aXRoIFJlZmxleGl2ZSBTaGFyZWQgSHlwb3RlbnVzZSAoVGhhbGVzIHNlbWljaXJjbGUgY29uc3RydWN0aW9uKVxuICBjb25zdCBySHlwID0gMC40NDtcbiAgY29uc3QgdGlsdCA9IC0wLjM2O1xuICBjb25zdCBoUDA6IFZlYzIgPSB7IHg6IC1ySHlwICogTWF0aC5jb3ModGlsdCksIHk6IC1ySHlwICogTWF0aC5zaW4odGlsdCkgfTtcbiAgY29uc3QgaFAxOiBWZWMyID0geyB4OiBySHlwICogTWF0aC5jb3ModGlsdCksIHk6IHJIeXAgKiBNYXRoLnNpbih0aWx0KSB9O1xuICBjb25zdCBxMUFuZyA9IHRpbHQgLSAxLjE1O1xuICBjb25zdCBxMkFuZyA9IHExQW5nICsgTWF0aC5QSTtcbiAgY29uc3QgaFExOiBWZWMyID0geyB4OiBySHlwICogTWF0aC5jb3MocTFBbmcpLCB5OiBySHlwICogTWF0aC5zaW4ocTFBbmcpIH07XG4gIGNvbnN0IGhRMjogVmVjMiA9IHsgeDogckh5cCAqIE1hdGguY29zKHEyQW5nKSwgeTogckh5cCAqIE1hdGguc2luKHEyQW5nKSB9O1xuICBjb25zdCBjYXNlSEw6IFJpYlBhaXJDYXNlID0ge1xuICAgIGlkOiAnaGwtcmVmbGV4aXZlJyxcbiAgICBzZXJpYWw6IGBSSUItUyR7c2hpZnROdW1iZXJ9LTA1YCxcbiAgICB0aGVvcmVtOiAnSEwnLFxuICAgIGlzQ29uZ3J1ZW50OiB0cnVlLFxuICAgIHRyaUE6IFtoUDAsIGhQMSwgaFExXSxcbiAgICB0cmlCOiBbaFAxLCBoUDAsIGhRMl0sXG4gICAgc2lkZU1hcmtzOiBbXG4gICAgICAvLyBDb25ncnVlbnQgbGVnczogaFAwLWhRMSAodHJpQSBlZGdlIDIpIGFuZCBoUDEtaFEyICh0cmlCIGVkZ2UgMilcbiAgICAgIHsgdHJpSW5kZXg6IDAsIGVkZ2VJbmRleDogMiwgdGlja3M6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIGVkZ2VJbmRleDogMiwgdGlja3M6IDEgfSxcbiAgICAgIC8vIFNoYXJlZCBoeXBvdGVudXNlOiBlZGdlIDAgb24gYm90aFxuICAgICAgeyB0cmlJbmRleDogMCwgZWRnZUluZGV4OiAwLCB0aWNrczogMiwgaXNIaWRkZW46IHRydWUgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIGVkZ2VJbmRleDogMCwgdGlja3M6IDIsIGlzSGlkZGVuOiB0cnVlIH0sXG4gICAgXSxcbiAgICBhbmdsZU1hcmtzOiBbXG4gICAgICB7IHRyaUluZGV4OiAwLCB2ZXJ0ZXhJbmRleDogMiwgYXJjczogMSwgaXNSaWdodEFuZ2xlOiB0cnVlIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCB2ZXJ0ZXhJbmRleDogMiwgYXJjczogMSwgaXNSaWdodEFuZ2xlOiB0cnVlIH0sXG4gICAgXSxcbiAgICBwYXJhbGxlbE1hcmtzOiBbXSxcbiAgICBoaWRkZW5GZWF0dXJlOiB7XG4gICAgICB0eXBlOiAncmVmbGV4aXZlJyxcbiAgICAgIGxhYmVsOiAnU0hBUkVEIEhZUE9URU5VU0UnLFxuICAgICAgaGludFRleHQ6ICdTVEVQIDE6IFRBUCBUSEUgU0hBUkVEIERJQUdPTkFMIEhZUE9URU5VU0UgKFJFRkxFWElWRSknLFxuICAgICAgaGl0UG9pbnQ6IHsgeDogMCwgeTogMCB9LFxuICAgICAgaGl0UmFkaXVzOiAwLjE2LFxuICAgICAgc2VnbWVudDogW2hQMCwgaFAxXSxcbiAgICB9LFxuICAgIGV4cGxhbmF0aW9uOiAnSEwgQ2VydGlmaWVkOiBSaWdodCB0cmlhbmdsZXMgd2l0aCBjb25ncnVlbnQgc2hhcmVkIGh5cG90ZW51c2UgYW5kIGxlZy4nLFxuICB9O1xuXG4gIC8vIDYuIEFBQSBTaW1pbGFyaXR5IFRyYXBcbiAgY29uc3QgY2FzZUFBQSA9IGJ1aWxkQUFBQ2FzZSgnYWFhLTEnLCBgUklCLVMke3NoaWZ0TnVtYmVyfS0wNmAsIDAuNzQsIC0wLjE4KTtcblxuICAvLyA3LiBBbHRlcm5hdGUgSW50ZXJpb3IgQW5nbGVzIC0+IEFBU1xuICBjb25zdCB6UDA6IFZlYzIgPSB7IHg6IC0wLjUyLCB5OiAtMC4yOCB9OyAvLyB0b3AtbGVmdFxuICBjb25zdCB6UDE6IFZlYzIgPSB7IHg6IDAuMTgsIHk6IC0wLjI4IH07ICAvLyB0b3AtcmlnaHRcbiAgY29uc3QgelAyOiBWZWMyID0geyB4OiAtMC4xOCwgeTogMC4yOCB9OyAgLy8gYm90dG9tLWxlZnRcbiAgY29uc3QgelAzOiBWZWMyID0geyB4OiAwLjUyLCB5OiAwLjI4IH07ICAgLy8gYm90dG9tLXJpZ2h0XG4gIC8vIHRyaUEgPSBbelAxLCB6UDIsIHpQMF0sIHRyaUIgPSBbelAyLCB6UDEsIHpQM11cbiAgLy8gUGFyYWxsZWwgZWRnZXM6IHpQMC16UDEgKHRyaUEgZWRnZSAyKSB8fCB6UDMtelAyICh0cmlCIGVkZ2UgMilcbiAgLy8gVHJhbnN2ZXJzYWw6IHpQMS16UDIgKGVkZ2UgMCwgcHJlLW1hcmtlZCB3aXRoIDEgdGljayBhcyBzaGFyZWQgYmVhbSlcbiAgLy8gQWx0ZXJuYXRlIGludGVyaW9yIGFuZ2xlczogdmVydGV4IDAgb24gdHJpQSAoYXQgelAxKSBhbmQgdmVydGV4IDAgb24gdHJpQiAoYXQgelAyKVxuICAvLyBHaXZlbiBhbmdsZTogdmVydGV4IDIgb24gdHJpQSAoYXQgelAwKSBhbmQgdmVydGV4IDIgb24gdHJpQiAoYXQgelAzKVxuICAvLyBBbmdsZXMgdjAgJiB2MiB3aXRoIG5vbi1pbmNsdWRlZCBzaWRlIGVkZ2UgMCAob3Bwb3NpdGUgdjIpID0+IEFBUyFcbiAgY29uc3QgY2FzZUFsdEludEFBUzogUmliUGFpckNhc2UgPSB7XG4gICAgaWQ6ICdhYXMtYWx0LWludCcsXG4gICAgc2VyaWFsOiBgUklCLVMke3NoaWZ0TnVtYmVyfS0wN2AsXG4gICAgdGhlb3JlbTogJ0FBUycsXG4gICAgaXNDb25ncnVlbnQ6IHRydWUsXG4gICAgdHJpQTogW3pQMSwgelAyLCB6UDBdLFxuICAgIHRyaUI6IFt6UDIsIHpQMSwgelAzXSxcbiAgICBzaWRlTWFya3M6IFtcbiAgICAgIHsgdHJpSW5kZXg6IDAsIGVkZ2VJbmRleDogMCwgdGlja3M6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIGVkZ2VJbmRleDogMCwgdGlja3M6IDEgfSxcbiAgICBdLFxuICAgIGFuZ2xlTWFya3M6IFtcbiAgICAgIHsgdHJpSW5kZXg6IDAsIHZlcnRleEluZGV4OiAyLCBhcmNzOiAxIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCB2ZXJ0ZXhJbmRleDogMiwgYXJjczogMSB9LFxuICAgICAgeyB0cmlJbmRleDogMCwgdmVydGV4SW5kZXg6IDAsIGFyY3M6IDIsIGlzSGlkZGVuOiB0cnVlIH0sXG4gICAgICB7IHRyaUluZGV4OiAxLCB2ZXJ0ZXhJbmRleDogMCwgYXJjczogMiwgaXNIaWRkZW46IHRydWUgfSxcbiAgICBdLFxuICAgIHBhcmFsbGVsTWFya3M6IFtcbiAgICAgIHsgdHJpSW5kZXg6IDAsIGVkZ2VJbmRleDogMiwgY2hldnJvbnM6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIGVkZ2VJbmRleDogMiwgY2hldnJvbnM6IDEgfSxcbiAgICBdLFxuICAgIGhpZGRlbkZlYXR1cmU6IHtcbiAgICAgIHR5cGU6ICdhbHRfaW50ZXJpb3InLFxuICAgICAgbGFiZWw6ICdBTFQuIElOVEVSSU9SIFx1MjIyMCcsXG4gICAgICBoaW50VGV4dDogJ1NURVAgMTogVEFQIFRIRSBQQVJBTExFTCBaLUFOR0xFUyBBTE9ORyBUSEUgRElBR09OQUwnLFxuICAgICAgaGl0UG9pbnQ6IHsgeDogMC4wOCwgeTogLTAuMTggfSxcbiAgICAgIHNlY29uZGFyeUhpdFBvaW50OiB7IHg6IC0wLjA4LCB5OiAwLjE4IH0sXG4gICAgICBoaXRSYWRpdXM6IDAuMjIsXG4gICAgfSxcbiAgICBleHBsYW5hdGlvbjogJ0FBUyBDZXJ0aWZpZWQ6IFBhcmFsbGVsIGxpbmVzIGdpdmUgQWx0ZXJuYXRlIEludGVyaW9yIGFuZ2xlcyArIG5vbi1pbmNsdWRlZCBzaWRlLicsXG4gIH07XG5cbiAgLy8gOC4gU1NBIFN3aW5naW5nLURvb3IgVHJhcCAjMiAoZGlmZmVyZW50IGFuZ2xlICYgdGlsdClcbiAgY29uc3QgY2FzZVNTQTIgPSBidWlsZFNTQUNhc2UoJ3NzYS0yJywgYFJJQi1TJHtzaGlmdE51bWJlcn0tMDhgLCAzMCwgMC41NiwgMC4zNSwgMC4wOCk7XG5cbiAgLy8gOS4gVmVydGljYWwgQW5nbGVzIC0+IFNBUyAoRmluYWwgU2hpZnQgUmliKVxuICBjb25zdCBzQTE6IFZlYzIgPSB7IHg6IC0wLjUyLCB5OiAtMC4yOCB9O1xuICBjb25zdCBzQTI6IFZlYzIgPSB7IHg6IC0wLjQ0LCB5OiAwLjI2IH07XG4gIGNvbnN0IHNCMTogVmVjMiA9IHsgeDogMC41MiwgeTogMC4yOCB9O1xuICBjb25zdCBzQjI6IFZlYzIgPSB7IHg6IDAuNDQsIHk6IC0wLjI2IH07XG4gIGNvbnN0IGNhc2VWZXJ0aWNhbFNBUzogUmliUGFpckNhc2UgPSB7XG4gICAgaWQ6ICdzYXMtdmVydGljYWwnLFxuICAgIHNlcmlhbDogYFJJQi1TJHtzaGlmdE51bWJlcn0tMDlgLFxuICAgIHRoZW9yZW06ICdTQVMnLFxuICAgIGlzQ29uZ3J1ZW50OiB0cnVlLFxuICAgIHRyaUE6IFt2TWlkLCBzQTEsIHNBMl0sXG4gICAgdHJpQjogW3ZNaWQsIHNCMSwgc0IyXSxcbiAgICBzaWRlTWFya3M6IFtcbiAgICAgIHsgdHJpSW5kZXg6IDAsIGVkZ2VJbmRleDogMCwgdGlja3M6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIGVkZ2VJbmRleDogMCwgdGlja3M6IDEgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDAsIGVkZ2VJbmRleDogMiwgdGlja3M6IDIgfSxcbiAgICAgIHsgdHJpSW5kZXg6IDEsIGVkZ2VJbmRleDogMiwgdGlja3M6IDIgfSxcbiAgICBdLFxuICAgIGFuZ2xlTWFya3M6IFtcbiAgICAgIHsgdHJpSW5kZXg6IDAsIHZlcnRleEluZGV4OiAwLCBhcmNzOiAxLCBpc0hpZGRlbjogdHJ1ZSB9LFxuICAgICAgeyB0cmlJbmRleDogMSwgdmVydGV4SW5kZXg6IDAsIGFyY3M6IDEsIGlzSGlkZGVuOiB0cnVlIH0sXG4gICAgXSxcbiAgICBwYXJhbGxlbE1hcmtzOiBbXSxcbiAgICBoaWRkZW5GZWF0dXJlOiB7XG4gICAgICB0eXBlOiAndmVydGljYWwnLFxuICAgICAgbGFiZWw6ICdWRVJUSUNBTCBcdTIyMjAnLFxuICAgICAgaGludFRleHQ6ICdTVEVQIDE6IFRBUCBUSEUgQ1JPU1NJTkcgVkVSVEVYIChWRVJUSUNBTCBBTkdMRVMpJyxcbiAgICAgIGhpdFBvaW50OiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIGhpdFJhZGl1czogMC4xNSxcbiAgICB9LFxuICAgIGV4cGxhbmF0aW9uOiAnU0FTIENlcnRpZmllZDogVmVydGljYWwgYW5nbGVzIHNpdCBkaXJlY3RseSBiZXR3ZWVuIHRoZSB0d28gcGFpcnMgb2YgZXF1YWwgc2lkZXMuJyxcbiAgfTtcblxuICBjb25zdCBiYXNlRGVjayA9IFtcbiAgICBjYXNlU1NTLFxuICAgIGNhc2VSZWZsZXhpdmVTQVMsXG4gICAgY2FzZVNTQTEsXG4gICAgY2FzZVZlcnRpY2FsQVNBLFxuICAgIGNhc2VITCxcbiAgICBjYXNlQUFBLFxuICAgIGNhc2VBbHRJbnRBQVMsXG4gICAgY2FzZVNTQTIsXG4gICAgY2FzZVZlcnRpY2FsU0FTLFxuICBdO1xuXG4gIC8vIEZvciBzaGlmdHMgMissIGdlbnRseSByb3RhdGUvc2h1ZmZsZSB0aGUgbWlkZGxlIGNhc2VzIGZvciB2YXJpZXR5IHdoaWxlIGtlZXBpbmcgc2hpZnQgMSBjdXJhdGVkXG4gIGlmIChzaGlmdE51bWJlciA+IDEpIHtcbiAgICBjb25zdCBzaHVmZmxlZCA9IFsuLi5iYXNlRGVja107XG4gICAgZm9yIChsZXQgaSA9IHNodWZmbGVkLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSAoaSAqIDcgKyBzaGlmdE51bWJlciAqIDMpICUgKGkgKyAxKTtcbiAgICAgIFtzaHVmZmxlZFtpXSwgc2h1ZmZsZWRbal1dID0gW3NodWZmbGVkW2pdLCBzaHVmZmxlZFtpXV07XG4gICAgfVxuICAgIHJldHVybiBzaHVmZmxlZC5tYXAoKGMsIGlkeCkgPT4gKHtcbiAgICAgIC4uLmMsXG4gICAgICBzZXJpYWw6IGBSSUItUyR7c2hpZnROdW1iZXJ9LSR7U3RyaW5nKGlkeCArIDEpLnBhZFN0YXJ0KDIsICcwJyl9YCxcbiAgICB9KSk7XG4gIH1cblxuICByZXR1cm4gYmFzZURlY2s7XG59XG4iLCAiaW1wb3J0IHsgQW5nbGVNYXJrLCBQYXJhbGxlbE1hcmssIFBhcnRpY2xlLCBSaWJQYWlyQ2FzZSwgU2lkZU1hcmssIFZlYzIgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICB0aW1lOiBudW1iZXI7XG4gIGN1cnJlbnRDYXNlOiBSaWJQYWlyQ2FzZTtcbiAgaGlkZGVuVGFnZ2VkOiBib29sZWFuO1xuICBwaGFzZTogJ2luc3BlY3QnIHwgJ2FuaW1fcGFzcycgfCAnYW5pbV90cmFwJyB8ICdhbmltX2Vycm9yJztcbiAgcGhhc2VUaW1lOiBudW1iZXI7XG4gIGVudGVyUHJvZ3Jlc3M6IG51bWJlcjsgLy8gMCAtPiAxIGdsaWRlLWluXG4gIHNoYWtlSW50ZW5zaXR5OiBudW1iZXI7XG4gIGlzVGl0bGVEZW1vOiBib29sZWFuO1xuICBob3ZlclRhZzogYm9vbGVhbjtcbiAgcGFydGljbGVzOiBQYXJ0aWNsZVtdO1xufVxuXG5leHBvcnQgY2xhc3MgU2Nhbm5lclJlbmRlcmVyIHtcbiAgcHJpdmF0ZSByZWFkb25seSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGl0YW5pdW1JbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0aXRhbml1bVBhdHRlcm46IENhbnZhc1BhdHRlcm4gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICAvLyBDb21wdXRlZCBzY2FubmVyIHZpZXdwb3J0IGJveCBpbiBDU1MgcGl4ZWxzXG4gIHByaXZhdGUgYmF5WCA9IDA7XG4gIHByaXZhdGUgYmF5WSA9IDA7XG4gIHByaXZhdGUgYmF5VyA9IDEyODA7XG4gIHByaXZhdGUgYmF5SCA9IDcyMDtcbiAgcHJpdmF0ZSBzY2FsZVVuaXQgPSA0MDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICBhc3luYyBsb2FkQXNzZXRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IGxvYWRJbWcgPSAoc3JjOiBzdHJpbmcpOiBQcm9taXNlPEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsPiA9PlxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiByZXNvbHZlKGltZyk7XG4gICAgICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVzb2x2ZShudWxsKTtcbiAgICAgICAgaW1nLnNyYyA9IHNyYztcbiAgICAgIH0pO1xuXG4gICAgY29uc3QgW2JnLCB0aV0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkSW1nKCdhc3NldHMvYmFja2dyb3VuZHMvc2Nhbm5lcl9iYXkucG5nJyksXG4gICAgICBsb2FkSW1nKCdhc3NldHMvdGV4dHVyZXMvYnJ1c2hlZF90aXRhbml1bS5wbmcnKSxcbiAgICBdKTtcbiAgICB0aGlzLmJnSW1nID0gYmc7XG4gICAgdGhpcy50aXRhbml1bUltZyA9IHRpO1xuICAgIGlmICh0aSkge1xuICAgICAgdGhpcy50aXRhbml1bVBhdHRlcm4gPSB0aGlzLmN0eC5jcmVhdGVQYXR0ZXJuKHRpLCAncmVwZWF0Jyk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpKTtcblxuICAgIC8vIFJlc2VydmUgc2FmZSB0b3AvYm90dG9tIHpvbmVzIGZvciBIVUQgYmFyIGFuZCB0aGVvcmVtIGRlY2tcbiAgICBjb25zdCBjb21wYWN0SCA9IHRoaXMuaGVpZ2h0IDwgNDcwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0SCA/IDYyIDogOTY7XG4gICAgY29uc3QgYm90U2FmZSA9IGNvbXBhY3RIID8gNjggOiA5NjtcbiAgICBjb25zdCBzaWRlU2FmZSA9IE1hdGgubWF4KDI0LCB0aGlzLndpZHRoICogMC4wNSk7XG5cbiAgICB0aGlzLmJheVggPSBzaWRlU2FmZTtcbiAgICB0aGlzLmJheVkgPSB0b3BTYWZlO1xuICAgIHRoaXMuYmF5VyA9IE1hdGgubWF4KDI0MCwgdGhpcy53aWR0aCAtIHNpZGVTYWZlICogMik7XG4gICAgdGhpcy5iYXlIID0gTWF0aC5tYXgoMTYwLCB0aGlzLmhlaWdodCAtIHRvcFNhZmUgLSBib3RTYWZlKTtcblxuICAgIC8vIE5vcm1hbGl6ZWQgY29vcmRzIHNwYW4gcm91Z2hseSBbLTAuOS4uMC45XSBob3Jpem9udGFsbHkgYW5kIFstMC40NS4uMC40NV0gdmVydGljYWxseVxuICAgIHRoaXMuc2NhbGVVbml0ID0gTWF0aC5taW4odGhpcy5iYXlXIC8gMS44NSwgdGhpcy5iYXlIIC8gMC45OCk7XG4gIH1cblxuICB3b3JsZFRvU2NyZWVuKHA6IFZlYzIsIG9mZnNldFB4OiBWZWMyID0geyB4OiAwLCB5OiAwIH0pOiBWZWMyIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuYmF5WCArIHRoaXMuYmF5VyAqIDAuNSArIG9mZnNldFB4Lng7XG4gICAgY29uc3QgY3kgPSB0aGlzLmJheVkgKyB0aGlzLmJheUggKiAwLjUgKyBvZmZzZXRQeC55O1xuICAgIHJldHVybiB7XG4gICAgICB4OiBjeCArIHAueCAqIHRoaXMuc2NhbGVVbml0LFxuICAgICAgeTogY3kgKyBwLnkgKiB0aGlzLnNjYWxlVW5pdCxcbiAgICB9O1xuICB9XG5cbiAgc2NyZWVuVG9Xb3JsZChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogVmVjMiB7XG4gICAgY29uc3QgY3ggPSB0aGlzLmJheVggKyB0aGlzLmJheVcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLmJheVkgKyB0aGlzLmJheUggKiAwLjU7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIGN4KSAvIHRoaXMuc2NhbGVVbml0LFxuICAgICAgeTogKHN5IC0gY3kpIC8gdGhpcy5zY2FsZVVuaXQsXG4gICAgfTtcbiAgfVxuXG4gIHJlbmRlcihzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIFN1YnRsZSBzY3JlZW4gc2hha2Ugb24gZXJyb3JcbiAgICBpZiAoc3RhdGUuc2hha2VJbnRlbnNpdHkgPiAwLjAxKSB7XG4gICAgICBjb25zdCBzeCA9IChNYXRoLnNpbihzdGF0ZS50aW1lICogNTgpICogNikgKiBzdGF0ZS5zaGFrZUludGVuc2l0eTtcbiAgICAgIGNvbnN0IHN5ID0gKE1hdGguY29zKHN0YXRlLnRpbWUgKiA0NykgKiA0KSAqIHN0YXRlLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0JhY2tkcm9wKGN0eCwgc3RhdGUudGltZSk7XG4gICAgdGhpcy5kcmF3SG9sb2dyYXBoaWNHcmlkKGN0eCwgc3RhdGUudGltZSk7XG5cbiAgICAvLyBDb21wdXRlIGdsaWRlLWluIC8gcmFjayBzbGlkZS1vdXQgb2Zmc2V0c1xuICAgIGNvbnN0IGVhc2VPdXQgPSAxIC0gTWF0aC5wb3coMSAtIE1hdGgubWluKDEsIHN0YXRlLmVudGVyUHJvZ3Jlc3MpLCAzKTtcbiAgICBsZXQgZ2xvYmFsT2Zmc2V0OiBWZWMyID0geyB4OiAoMSAtIGVhc2VPdXQpICogLXRoaXMud2lkdGggKiAwLjM1LCB5OiAwIH07XG4gICAgbGV0IGFscGhhID0gTWF0aC5taW4oMSwgc3RhdGUuZW50ZXJQcm9ncmVzcyAqIDEuNCk7XG5cbiAgICBpZiAoc3RhdGUucGhhc2UgPT09ICdhbmltX3Bhc3MnKSB7XG4gICAgICAvLyBCcmllZiBnbG93IGhvbGQgKDAuLjAuMzhzKSwgdGhlbiBicmlzayBzbGlkZSByaWdodCBvbnRvIGFwcHJvdmVkIHJhY2tcbiAgICAgIGNvbnN0IHNsaWRlVCA9IE1hdGgubWF4KDAsIChzdGF0ZS5waGFzZVRpbWUgLSAwLjMyKSAvIDAuNTUpO1xuICAgICAgY29uc3Qgc2xpZGVFYXNlID0gc2xpZGVUICogc2xpZGVUO1xuICAgICAgZ2xvYmFsT2Zmc2V0ID0geyB4OiBzbGlkZUVhc2UgKiB0aGlzLndpZHRoICogMC43MiwgeTogMCB9O1xuICAgICAgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gc2xpZGVFYXNlICogMC44NSk7XG4gICAgfVxuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcblxuICAgIGNvbnN0IGMgPSBzdGF0ZS5jdXJyZW50Q2FzZTtcbiAgICBjb25zdCBzaG93TGl2ZVRyYXAgPSBzdGF0ZS5pc1RpdGxlRGVtbyB8fCBzdGF0ZS5waGFzZSA9PT0gJ2FuaW1fdHJhcCc7XG5cbiAgICBpZiAoc2hvd0xpdmVUcmFwICYmIGMuc3NhRGVtbykge1xuICAgICAgdGhpcy5kcmF3TGl2ZVNTQShjdHgsIGMsIHN0YXRlLmlzVGl0bGVEZW1vID8gc3RhdGUudGltZSA6IHN0YXRlLnBoYXNlVGltZSwgZ2xvYmFsT2Zmc2V0LCBzdGF0ZS5pc1RpdGxlRGVtbyk7XG4gICAgfSBlbHNlIGlmIChzaG93TGl2ZVRyYXAgJiYgYy5hYWFEZW1vKSB7XG4gICAgICB0aGlzLmRyYXdMaXZlQUFBKGN0eCwgYywgc3RhdGUucGhhc2VUaW1lLCBnbG9iYWxPZmZzZXQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYXdTdGFuZGFyZFBhaXIoY3R4LCBjLCBzdGF0ZSwgZ2xvYmFsT2Zmc2V0KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRXJyb3IgZmxhc2ggYm9yZGVyXG4gICAgaWYgKHN0YXRlLnBoYXNlID09PSAnYW5pbV9lcnJvcicgJiYgc3RhdGUucGhhc2VUaW1lIDwgMC42KSB7XG4gICAgICBjb25zdCBmbGFzaEEgPSAoMSAtIHN0YXRlLnBoYXNlVGltZSAvIDAuNikgKiAwLjM4O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCA5MywgMTE1LCAke2ZsYXNoQX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDUsIDUsIHRoaXMud2lkdGggLSAxMCwgdGhpcy5oZWlnaHQgLSAxMCk7XG4gICAgfVxuXG4gICAgLy8gUGFzcyBzdGFtcFxuICAgIGlmIChzdGF0ZS5waGFzZSA9PT0gJ2FuaW1fcGFzcycgJiYgc3RhdGUucGhhc2VUaW1lIDwgMC43NSkge1xuICAgICAgdGhpcy5kcmF3VmVyZGljdFN0YW1wKGN0eCwgJ0NFUlRJRklFRCBDT05HUlVFTlQnLCAnIzM0ZjVjNScsIHN0YXRlLnBoYXNlVGltZSk7XG4gICAgfVxuXG4gICAgLy8gUGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwdCBvZiBzdGF0ZS5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBwdC5saWZlIC8gcHQubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwdC5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHB0LmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwdC54LCBwdC55LCBwdC5zaXplICogYSArIDEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWNrZHJvcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDkxMDFhJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuYmdJbWcgJiYgdGhpcy5iZ0ltZy5jb21wbGV0ZSAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIC8vIERyYXcgY292ZXItZml0IHNvIHRoZSBzY2FubmVyIGJheSBmcmFtZSBmaWxscyB0aGUgdmlld3BvcnQgY2xlYW5seVxuICAgICAgY29uc3QgaW1nQXNwZWN0ID0gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdGhpcy53aWR0aCAvIHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGR3ID0gdGhpcy53aWR0aDtcbiAgICAgIGxldCBkaCA9IHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGR4ID0gMDtcbiAgICAgIGxldCBkeSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkaCA9IHRoaXMud2lkdGggLyBpbWdBc3BlY3Q7XG4gICAgICAgIGR5ID0gKHRoaXMuaGVpZ2h0IC0gZGgpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHcgPSB0aGlzLmhlaWdodCAqIGltZ0FzcGVjdDtcbiAgICAgICAgZHggPSAodGhpcy53aWR0aCAtIGR3KSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgZHgsIGR5LCBkdywgZGgpO1xuXG4gICAgICAvLyBTdWJ0bGUgZGFyayB2aWduZXR0ZSBvdmVyIGNlbnRlciBmb3IgbWF4aW11bSBjb250cmFzdCBvZiB0aXRhbml1bSB0cmlhbmdsZXMgJiBnbG93aW5nIG1hcmtzXG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgICB0aGlzLmhlaWdodCAqIDAuNSxcbiAgICAgICAgdGhpcy5zY2FsZVVuaXQgKiAwLjIsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjcyLFxuICAgICAgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDgsIDE3LCAyOSwgMC4yNSknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQsIDksIDE2LCAwLjU4KScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBhbmltYXRlZCBsYXNlciBzY2FubGluZSBzd2VlcGluZyBob3Jpem9udGFsbHkgYWNyb3NzIHRoZSBiYXlcbiAgICBjb25zdCBzd2VlcFggPSB0aGlzLmJheVggKyAoKHRpbWUgKiAxMTApICUgKHRoaXMuYmF5VyArIDE4MCkpIC0gOTA7XG4gICAgY29uc3Qgc3dlZXBHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHN3ZWVwWCAtIDYwLCAwLCBzd2VlcFggKyAxMiwgMCk7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMjMyLCAyNTUsIDApJyk7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgwLjg1LCAncmdiYSg1NiwgMjMyLCAyNTUsIDAuMDYpJyk7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMjMyLCAyNTUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN3ZWVwR3JhZDtcbiAgICBjdHguZmlsbFJlY3QodGhpcy5iYXlYLCB0aGlzLmJheVksIHRoaXMuYmF5VywgdGhpcy5iYXlIKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hvbG9ncmFwaGljR3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjMyLCAyNTUsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBzdGVwID0gTWF0aC5tYXgoMzIsIE1hdGgucm91bmQodGhpcy5zY2FsZVVuaXQgKiAwLjE0KSk7XG4gICAgY29uc3QgY3ggPSB0aGlzLmJheVggKyB0aGlzLmJheVcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLmJheVkgKyB0aGlzLmJheUggKiAwLjU7XG5cbiAgICBmb3IgKGxldCB4ID0gY3ggJSBzdGVwOyB4IDwgdGhpcy53aWR0aDsgeCArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHRoaXMuYmF5WSk7XG4gICAgICBjdHgubGluZVRvKHgsIHRoaXMuYmF5WSArIHRoaXMuYmF5SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSBjeSAlIHN0ZXA7IHkgPCB0aGlzLmhlaWdodDsgeSArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRoaXMuYmF5WCwgeSk7XG4gICAgICBjdHgubGluZVRvKHRoaXMuYmF5WCArIHRoaXMuYmF5VywgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGNlbnRlciBjYWxpYnJhdGlvbiByZXRpY2xlXG4gICAgY29uc3QgcHVsc2UgPSAwLjEyICsgMC4wNSAqIE1hdGguc2luKHRpbWUgKiAyLjIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDU2LCAyMzIsIDI1NSwgJHtwdWxzZX0pYDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIDE0LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIDE0LCBjeSk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kgLSAxNCk7XG4gICAgY3R4LmxpbmVUbyhjeCwgY3kgKyAxNCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFuZGFyZFBhaXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYzogUmliUGFpckNhc2UsXG4gICAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSxcbiAgICBvZmZzZXQ6IFZlYzIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHRyaUFTY3JlZW4gPSBjLnRyaUEubWFwKChwKSA9PiB0aGlzLndvcmxkVG9TY3JlZW4ocCwgb2Zmc2V0KSkgYXMgW1ZlYzIsIFZlYzIsIFZlYzJdO1xuICAgIGNvbnN0IHRyaUJTY3JlZW4gPSBjLnRyaUIubWFwKChwKSA9PiB0aGlzLndvcmxkVG9TY3JlZW4ocCwgb2Zmc2V0KSkgYXMgW1ZlYzIsIFZlYzIsIFZlYzJdO1xuXG4gICAgdGhpcy5kcmF3VGl0YW5pdW1UcmlhbmdsZShjdHgsIHRyaUFTY3JlZW4sICdSSUItQScsIHN0YXRlLnBoYXNlID09PSAnYW5pbV9wYXNzJyk7XG4gICAgdGhpcy5kcmF3VGl0YW5pdW1UcmlhbmdsZShjdHgsIHRyaUJTY3JlZW4sICdSSUItQicsIHN0YXRlLnBoYXNlID09PSAnYW5pbV9wYXNzJyk7XG5cbiAgICAvLyBQYXJhbGxlbCBjaGV2cm9uc1xuICAgIGZvciAoY29uc3QgcG0gb2YgYy5wYXJhbGxlbE1hcmtzKSB7XG4gICAgICBjb25zdCB0cmkgPSBwbS50cmlJbmRleCA9PT0gMCA/IHRyaUFTY3JlZW4gOiB0cmlCU2NyZWVuO1xuICAgICAgdGhpcy5kcmF3UGFyYWxsZWxNYXJrKGN0eCwgdHJpLCBwbSk7XG4gICAgfVxuXG4gICAgLy8gU2lkZSB0aWNrIG1hcmtzXG4gICAgZm9yIChjb25zdCBzbSBvZiBjLnNpZGVNYXJrcykge1xuICAgICAgaWYgKHNtLmlzSGlkZGVuICYmICFzdGF0ZS5oaWRkZW5UYWdnZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdHJpID0gc20udHJpSW5kZXggPT09IDAgPyB0cmlBU2NyZWVuIDogdHJpQlNjcmVlbjtcbiAgICAgIHRoaXMuZHJhd1NpZGVUaWNrTWFyayhjdHgsIHRyaSwgc20sIHNtLmlzSGlkZGVuID8gJyMzNGY1YzUnIDogJyMzOGU4ZmYnKTtcbiAgICB9XG5cbiAgICAvLyBBbmdsZSBhcmMgbWFya3NcbiAgICBmb3IgKGNvbnN0IGFtIG9mIGMuYW5nbGVNYXJrcykge1xuICAgICAgaWYgKGFtLmlzSGlkZGVuICYmICFzdGF0ZS5oaWRkZW5UYWdnZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdHJpID0gYW0udHJpSW5kZXggPT09IDAgPyB0cmlBU2NyZWVuIDogdHJpQlNjcmVlbjtcbiAgICAgIHRoaXMuZHJhd0FuZ2xlTWFyayhjdHgsIHRyaSwgYW0sIGFtLmlzSGlkZGVuID8gJyMzNGY1YzUnIDogJyNmZmI4NGQnKTtcbiAgICB9XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBoaWRkZW4gZmVhdHVyZSBwcm9tcHQgb3IgbG9ja2VkIHRhZyBwaWxsXG4gICAgaWYgKGMuaGlkZGVuRmVhdHVyZS50eXBlICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuZHJhd0hpZGRlbkZlYXR1cmVPdmVybGF5KGN0eCwgYywgc3RhdGUuaGlkZGVuVGFnZ2VkLCBzdGF0ZS5ob3ZlclRhZywgc3RhdGUudGltZSwgb2Zmc2V0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMaXZlU1NBKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGM6IFJpYlBhaXJDYXNlLFxuICAgIGFuaW1UaW1lOiBudW1iZXIsXG4gICAgb2Zmc2V0OiBWZWMyLFxuICAgIGlzVGl0bGVEZW1vOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzc2EgPSBjLnNzYURlbW8hO1xuICAgIGNvbnN0IHRyaUFTY3JlZW4gPSBjLnRyaUEubWFwKChwKSA9PiB0aGlzLndvcmxkVG9TY3JlZW4ocCwgb2Zmc2V0KSkgYXMgW1ZlYzIsIFZlYzIsIFZlYzJdO1xuICAgIHRoaXMuZHJhd1RpdGFuaXVtVHJpYW5nbGUoY3R4LCB0cmlBU2NyZWVuLCAnUklCLUEnLCBmYWxzZSk7XG5cbiAgICAvLyBEcmF3IG1hcmtzIG9uIFRyaSBBXG4gICAgZm9yIChjb25zdCBzbSBvZiBjLnNpZGVNYXJrcykge1xuICAgICAgaWYgKHNtLnRyaUluZGV4ID09PSAwKSB0aGlzLmRyYXdTaWRlVGlja01hcmsoY3R4LCB0cmlBU2NyZWVuLCBzbSwgJyMzOGU4ZmYnKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBhbSBvZiBjLmFuZ2xlTWFya3MpIHtcbiAgICAgIGlmIChhbS50cmlJbmRleCA9PT0gMCkgdGhpcy5kcmF3QW5nbGVNYXJrKGN0eCwgdHJpQVNjcmVlbiwgYW0sICcjZmZiODRkJyk7XG4gICAgfVxuXG4gICAgLy8gQ29tcHV0ZSBsaXZlIHN3aW5naW5nIHBvaW50IEIodCkgYWxvbmcgdGhlIGNvbXBhc3MgYXJjIGNlbnRlcmVkIGF0IHBpdm90Q1xuICAgIGNvbnN0IEEgPSB0aGlzLndvcmxkVG9TY3JlZW4oc3NhLnZlcnRleEEsIG9mZnNldCk7XG4gICAgY29uc3QgQyA9IHRoaXMud29ybGRUb1NjcmVlbihzc2EucGl2b3RDLCBvZmZzZXQpO1xuICAgIGNvbnN0IEIxID0gdGhpcy53b3JsZFRvU2NyZWVuKHNzYS5wb2ludEIxLCBvZmZzZXQpO1xuICAgIGNvbnN0IEIyID0gdGhpcy53b3JsZFRvU2NyZWVuKHNzYS5wb2ludEIyLCBvZmZzZXQpO1xuICAgIGNvbnN0IHJQeCA9IHNzYS5zd2luZ1JhZGl1cyAqIHRoaXMuc2NhbGVVbml0O1xuXG4gICAgY29uc3QgYW5nMSA9IE1hdGguYXRhbjIoQjEueSAtIEMueSwgQjEueCAtIEMueCk7XG4gICAgY29uc3QgYW5nMiA9IE1hdGguYXRhbjIoQjIueSAtIEMueSwgQjIueCAtIEMueCk7XG5cbiAgICAvLyBTbW9vdGggcGF1c2UgYXQgZWFjaCBlbmRwb2ludCBzbyBwbGF5ZXJzIGNsZWFybHkgc2VlIGJvdGggZGlzdGluY3QgdHJpYW5nbGVzIVxuICAgIGNvbnN0IGN5Y2xlID0gKE1hdGguc2luKGFuaW1UaW1lICogMi4xIC0gTWF0aC5QSSAvIDIpICsgMSkgKiAwLjU7XG4gICAgLy8gU2xpZ2h0IHNtb290aHN0ZXAgZHdlbGwgbmVhciAwIGFuZCAxXG4gICAgY29uc3QgZHdlbGwgPSBjeWNsZSAqIGN5Y2xlICogKDMgLSAyICogY3ljbGUpO1xuICAgIGNvbnN0IGN1ckFuZyA9IGFuZzIgKyAoYW5nMSAtIGFuZzIpICogZHdlbGw7XG4gICAgY29uc3QgQmN1cjogVmVjMiA9IHtcbiAgICAgIHg6IEMueCArIE1hdGguY29zKGN1ckFuZykgKiByUHgsXG4gICAgICB5OiBDLnkgKyBNYXRoLnNpbihjdXJBbmcpICogclB4LFxuICAgIH07XG5cbiAgICAvLyAxLiBFeHRlbmRlZCBiYXNlIHJheSBmcm9tIEEgdGhyb3VnaCBCMiBhbmQgQjFcbiAgICBjb25zdCByYXlEaXIgPSB7IHg6IE1hdGguY29zKHNzYS5hbmdsZUEpLCB5OiBNYXRoLnNpbihzc2EuYW5nbGVBKSB9O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAxODQsIDc3LCAwLjU1KSc7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA2XSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oQS54LCBBLnkpO1xuICAgIGN0eC5saW5lVG8oQS54ICsgcmF5RGlyLnggKiB0aGlzLnNjYWxlVW5pdCAqIDAuNzgsIEEueSArIHJheURpci55ICogdGhpcy5zY2FsZVVuaXQgKiAwLjc4KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyAyLiBDb21wYXNzIHN3aW5nIGFyYyBjZW50ZXJlZCBhdCBwaXZvdCBDXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDIzMiwgMjU1LCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoQy54LCBDLnksIHJQeCwgTWF0aC5taW4oYW5nMSwgYW5nMikgLSAwLjE4LCBNYXRoLm1heChhbmcxLCBhbmcyKSArIDAuMTgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gMy4gR2hvc3Qgb3V0bGluZXMgb2YgQk9USCB2YWxpZCBTU0EgdHJpYW5nbGVzIChhY3V0ZSAmIG9idHVzZSlcbiAgICBjb25zdCBkcmF3R2hvc3QgPSAocHRCOiBWZWMyLCBjb2xvcjogc3RyaW5nKSA9PiB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKEEueCwgQS55KTtcbiAgICAgIGN0eC5saW5lVG8ocHRCLngsIHB0Qi55KTtcbiAgICAgIGN0eC5saW5lVG8oQy54LCBDLnkpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gSW50ZXJzZWN0aW9uIHRhcmdldCBkb3Qgb24gYmFzZSByYXlcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHRCLngsIHB0Qi55LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH07XG4gICAgZHJhd0dob3N0KEIxLCAncmdiYSg1NiwgMjMyLCAyNTUsIDAuNzUpJyk7XG4gICAgZHJhd0dob3N0KEIyLCAncmdiYSgyNTUsIDkzLCAxMTUsIDAuODUpJyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDQuIExpdmUgc3dpbmdpbmcgdGl0YW5pdW0gdHJpYW5nbGUgW0EsIEJjdXIsIENdXG4gICAgY29uc3QgbGl2ZVRyaTogW1ZlYzIsIFZlYzIsIFZlYzJdID0gW0EsIEJjdXIsIENdO1xuICAgIHRoaXMuZHJhd1RpdGFuaXVtVHJpYW5nbGUoY3R4LCBsaXZlVHJpLCAnU1dJTkdJTkcnLCBmYWxzZSwgdHJ1ZSk7XG5cbiAgICAvLyBIaWdobGlnaHQgdGhlIHN3aW5naW5nIGhpbmdlIHNpZGUgQyAtPiBCY3VyIGluIGJyaWdodCBhbWJlci9jb3JhbFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjVkNzMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZjVkNzMnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oQy54LCBDLnkpO1xuICAgIGN0eC5saW5lVG8oQmN1ci54LCBCY3VyLnkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBpdm90IGhpbmdlIGpvaW50IHJpbmcgYXQgQ1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA5MTAxYSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOGU4ZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoQy54LCBDLnksIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gS2VlcCB0aGUgU1NBIG1hcmtzIHZpc2libGUgb24gdGhlIGxpdmUgc3dpbmdpbmcgdHJpYW5nbGVcbiAgICB0aGlzLmRyYXdTaWRlVGlja01hcmsoY3R4LCBsaXZlVHJpLCB7IHRyaUluZGV4OiAxLCBlZGdlSW5kZXg6IDIsIHRpY2tzOiBzc2EudGlja0FDIH0sICcjMzhlOGZmJyk7XG4gICAgdGhpcy5kcmF3U2lkZVRpY2tNYXJrKGN0eCwgbGl2ZVRyaSwgeyB0cmlJbmRleDogMSwgZWRnZUluZGV4OiAxLCB0aWNrczogc3NhLnRpY2tDQiB9LCAnI2ZmNWQ3MycpO1xuICAgIHRoaXMuZHJhd0FuZ2xlTWFyayhjdHgsIGxpdmVUcmksIHsgdHJpSW5kZXg6IDEsIHZlcnRleEluZGV4OiAwLCBhcmNzOiBzc2EuYXJjQSB9LCAnI2ZmYjg0ZCcpO1xuXG4gICAgaWYgKCFpc1RpdGxlRGVtbykge1xuICAgICAgdGhpcy5kcmF3UHJvb2ZDYWxsb3V0KFxuICAgICAgICBjdHgsXG4gICAgICAgICdTU0EgSElOR0UgUFJPT0Y6IFNBTUUgMiBTSURFUyAmIE5PTi1JTkNMVURFRCBBTkdMRSBcdTIxOTIgMiBESUZGRVJFTlQgVFJJQU5HTEVTJyxcbiAgICAgICAgJyNmZmI4NGQnLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMaXZlQUFBKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGM6IFJpYlBhaXJDYXNlLFxuICAgIGFuaW1UaW1lOiBudW1iZXIsXG4gICAgb2Zmc2V0OiBWZWMyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBhYWEgPSBjLmFhYURlbW8hO1xuICAgIGNvbnN0IHRyaUFTY3JlZW4gPSBjLnRyaUEubWFwKChwKSA9PiB0aGlzLndvcmxkVG9TY3JlZW4ocCwgb2Zmc2V0KSkgYXMgW1ZlYzIsIFZlYzIsIFZlYzJdO1xuICAgIHRoaXMuZHJhd1RpdGFuaXVtVHJpYW5nbGUoY3R4LCB0cmlBU2NyZWVuLCAnUklCLUEnLCBmYWxzZSk7XG4gICAgZm9yIChjb25zdCBhbSBvZiBjLmFuZ2xlTWFya3MpIHtcbiAgICAgIGlmIChhbS50cmlJbmRleCA9PT0gMCkgdGhpcy5kcmF3QW5nbGVNYXJrKGN0eCwgdHJpQVNjcmVlbiwgYW0sICcjZmZiODRkJyk7XG4gICAgfVxuXG4gICAgLy8gU21vb3RobHkgc2NhbGUgVHJpIEIgYmV0d2VlbiBtaW5TY2FsZSBhbmQgbWF4U2NhbGUgYXJvdW5kIGNlbnRlckJcbiAgICBjb25zdCB3YXZlID0gKE1hdGguc2luKGFuaW1UaW1lICogMi40KSArIDEpICogMC41O1xuICAgIGNvbnN0IGN1clNjYWxlID0gYWFhLm1pblNjYWxlICsgKGFhYS5tYXhTY2FsZSAtIGFhYS5taW5TY2FsZSkgKiB3YXZlO1xuXG4gICAgY29uc3Qgc2NhbGVWZXJ0ID0gKHA6IFZlYzIsIHM6IG51bWJlcik6IFZlYzIgPT4gKHtcbiAgICAgIHg6IGFhYS5jZW50ZXJCLnggKyAocC54IC0gYWFhLmNlbnRlckIueCkgKiBzLFxuICAgICAgeTogYWFhLmNlbnRlckIueSArIChwLnkgLSBhYWEuY2VudGVyQi55KSAqIHMsXG4gICAgfSk7XG5cbiAgICAvLyBHaG9zdCBvdXRsaW5lcyBhdCBtaW4gYW5kIG1heCBzY2FsZVxuICAgIGNvbnN0IGdob3N0TWluID0gYy50cmlCLm1hcCgocCkgPT4gdGhpcy53b3JsZFRvU2NyZWVuKHNjYWxlVmVydChwLCBhYWEubWluU2NhbGUpLCBvZmZzZXQpKTtcbiAgICBjb25zdCBnaG9zdE1heCA9IGMudHJpQi5tYXAoKHApID0+IHRoaXMud29ybGRUb1NjcmVlbihzY2FsZVZlcnQocCwgYWFhLm1heFNjYWxlKSwgb2Zmc2V0KSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgZm9yIChjb25zdCBnIG9mIFtnaG9zdE1pbiwgZ2hvc3RNYXhdKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhnWzBdLngsIGdbMF0ueSk7XG4gICAgICBjdHgubGluZVRvKGdbMV0ueCwgZ1sxXS55KTtcbiAgICAgIGN0eC5saW5lVG8oZ1syXS54LCBnWzJdLnkpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICBjb25zdCBsaXZlVHJpQiA9IGMudHJpQi5tYXAoKHApID0+XG4gICAgICB0aGlzLndvcmxkVG9TY3JlZW4oc2NhbGVWZXJ0KHAsIGN1clNjYWxlKSwgb2Zmc2V0KSxcbiAgICApIGFzIFtWZWMyLCBWZWMyLCBWZWMyXTtcblxuICAgIHRoaXMuZHJhd1RpdGFuaXVtVHJpYW5nbGUoY3R4LCBsaXZlVHJpQiwgYFNDQUxFICR7TWF0aC5yb3VuZChjdXJTY2FsZSAqIDEwMCl9JWAsIGZhbHNlLCB0cnVlKTtcblxuICAgIGZvciAoY29uc3QgYW0gb2YgYy5hbmdsZU1hcmtzKSB7XG4gICAgICBpZiAoYW0udHJpSW5kZXggPT09IDEpIHRoaXMuZHJhd0FuZ2xlTWFyayhjdHgsIGxpdmVUcmlCLCBhbSwgJyNmZmI4NGQnKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdQcm9vZkNhbGxvdXQoXG4gICAgICBjdHgsXG4gICAgICAnQUFBIFNJTUlMQVJJVFkgUFJPT0Y6IEFMTCAzIEFOR0xFUyBNQVRDSCwgQlVUIFNJWkUgQ0FOIFNDQUxFIEZSRUVMWScsXG4gICAgICAnI2ZmYjg0ZCcsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGFuaXVtVHJpYW5nbGUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdHJpOiBbVmVjMiwgVmVjMiwgVmVjMl0sXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBpc0NlcnRpZmllZDogYm9vbGVhbixcbiAgICBpc1dhcm4gPSBmYWxzZSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgW3AwLCBwMSwgcDJdID0gdHJpO1xuICAgIGNvbnN0IGN4ID0gKHAwLnggKyBwMS54ICsgcDIueCkgLyAzO1xuICAgIGNvbnN0IGN5ID0gKHAwLnkgKyBwMS55ICsgcDIueSkgLyAzO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBEcm9wIHNoYWRvdyBvbnRvIHNjYW5uZXIgZ2xhc3NcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLCAwLCAwLCAwLjY1KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxODtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDY7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICBjdHgubGluZVRvKHAxLngsIHAxLnkpO1xuICAgIGN0eC5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgLy8gQmFzZSBtZXRhbGxpYyBmaWxsIHVzaW5nIGJydXNoZWQgdGl0YW5pdW0gdGV4dHVyZVxuICAgIGlmICh0aGlzLnRpdGFuaXVtUGF0dGVybikge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMudGl0YW5pdW1QYXR0ZXJuO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOGI5OWE4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gQ2xpcCBpbnNpZGUgdHJpYW5nbGUgZm9yIGRpcmVjdGlvbmFsIGJydXNoZWQgc2hlZW4gJiBhZXJvc3BhY2UgY3V0b3V0IHJpYiBkZXRhaWxcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5jbGlwKCk7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3RyYW5zcGFyZW50JztcblxuICAgIGNvbnN0IHNoZWVuID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHAwLngsIHAwLnksIHAyLngsIHAyLnkpO1xuICAgIHNoZWVuLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMTUsIDIzMiwgMjQ4LCAwLjI4KScpO1xuICAgIHNoZWVuLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDQyLCA2MCwgNzgsIDAuMzQpJyk7XG4gICAgc2hlZW4uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE4MCwgMjEwLCAyMzUsIDAuMjIpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNoZWVuO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgZGFyayByZWNlc3NlZCB3ZWlnaHQtcmVkdWN0aW9uIHdpbmctcmliIGlubmVyIGN1dG91dFxuICAgIGNvbnN0IHNocmluayA9IDAuNDI7XG4gICAgY29uc3QgaTAgPSB7IHg6IGN4ICsgKHAwLnggLSBjeCkgKiBzaHJpbmssIHk6IGN5ICsgKHAwLnkgLSBjeSkgKiBzaHJpbmsgfTtcbiAgICBjb25zdCBpMSA9IHsgeDogY3ggKyAocDEueCAtIGN4KSAqIHNocmluaywgeTogY3kgKyAocDEueSAtIGN5KSAqIHNocmluayB9O1xuICAgIGNvbnN0IGkyID0geyB4OiBjeCArIChwMi54IC0gY3gpICogc2hyaW5rLCB5OiBjeSArIChwMi55IC0gY3kpICogc2hyaW5rIH07XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oaTAueCwgaTAueSk7XG4gICAgY3R4LmxpbmVUbyhpMS54LCBpMS55KTtcbiAgICBjdHgubGluZVRvKGkyLngsIGkyLnkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDIwLCAzMiwgMC40NiknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjIwLCAyMzgsIDI1NSwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ29ybmVyIG1hY2hpbmVkIHJpdmV0cyBuZWFyIGVhY2ggdmVydGV4XG4gICAgZm9yIChjb25zdCB2IG9mIHRyaSkge1xuICAgICAgY29uc3QgcnggPSB2LnggKyAoY3ggLSB2LngpICogMC4xNjtcbiAgICAgIGNvbnN0IHJ5ID0gdi55ICsgKGN5IC0gdi55KSAqIDAuMTY7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDI1LCAzOCwgMC42NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhyeCwgcnksIDIuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNSwgMjQwLCAyNTUsIDAuNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDAuOTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ3Jpc3Agb3V0ZXIgbWFjaGluZWQgYmV2ZWwgYm9yZGVyXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gaXNDZXJ0aWZpZWRcbiAgICAgID8gJ3JnYmEoNTIsIDI0NSwgMTk3LCAwLjcpJ1xuICAgICAgOiBpc1dhcm5cbiAgICAgICAgPyAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNTUpJ1xuICAgICAgICA6ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC40NSknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gaXNDZXJ0aWZpZWQgPyAxOCA6IDEwO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0NlcnRpZmllZCA/ICcjMzRmNWM1JyA6IGlzV2FybiA/ICcjZmZiODRkJyA6ICcjYzRkZGYwJztcbiAgICBjdHgubGluZVdpZHRoID0gaXNDZXJ0aWZpZWQgPyAzLjIgOiAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgY3R4LmxpbmVUbyhwMS54LCBwMS55KTtcbiAgICBjdHgubGluZVRvKHAyLngsIHAyLnkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFbmdyYXZlZCBwYXJ0IHN0ZW5jaWwgbGFiZWwgYXQgY2VudHJvaWRcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjE4LCAyNDAsIDI1NSwgMC44NSknO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgY3gsIGN5KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaWRlVGlja01hcmsoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdHJpOiBbVmVjMiwgVmVjMiwgVmVjMl0sXG4gICAgc206IFNpZGVNYXJrLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0cmlbc20uZWRnZUluZGV4XTtcbiAgICBjb25zdCBiID0gdHJpWyhzbS5lZGdlSW5kZXggKyAxKSAlIDNdO1xuICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgY29uc3QgbXkgPSAoYS55ICsgYi55KSAqIDAuNTtcbiAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICBjb25zdCB0eCA9IGR4IC8gbGVuO1xuICAgIGNvbnN0IHR5ID0gZHkgLyBsZW47XG4gICAgY29uc3QgbnggPSAtdHk7XG4gICAgY29uc3QgbnkgPSB0eDtcblxuICAgIGNvbnN0IHRpY2tMZW4gPSAxMTtcbiAgICBjb25zdCBzcGFjaW5nID0gNztcbiAgICBjb25zdCBzdGFydE9mZnNldCA9IC0oKHNtLnRpY2tzIC0gMSkgKiBzcGFjaW5nKSAqIDAuNTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNtLnRpY2tzOyBpKyspIHtcbiAgICAgIGNvbnN0IG9mZiA9IHN0YXJ0T2Zmc2V0ICsgaSAqIHNwYWNpbmc7XG4gICAgICBjb25zdCBweCA9IG14ICsgdHggKiBvZmY7XG4gICAgICBjb25zdCBweSA9IG15ICsgdHkgKiBvZmY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4IC0gbnggKiB0aWNrTGVuLCBweSAtIG55ICogdGlja0xlbik7XG4gICAgICBjdHgubGluZVRvKHB4ICsgbnggKiB0aWNrTGVuLCBweSArIG55ICogdGlja0xlbik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbmdsZU1hcmsoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdHJpOiBbVmVjMiwgVmVjMiwgVmVjMl0sXG4gICAgYW06IEFuZ2xlTWFyayxcbiAgICBjb2xvcjogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB2ID0gdHJpW2FtLnZlcnRleEluZGV4XTtcbiAgICBjb25zdCBwUHJldiA9IHRyaVsoYW0udmVydGV4SW5kZXggKyAyKSAlIDNdO1xuICAgIGNvbnN0IHBOZXh0ID0gdHJpWyhhbS52ZXJ0ZXhJbmRleCArIDEpICUgM107XG5cbiAgICBjb25zdCB1MXggPSBwUHJldi54IC0gdi54O1xuICAgIGNvbnN0IHUxeSA9IHBQcmV2LnkgLSB2Lnk7XG4gICAgY29uc3QgbDEgPSBNYXRoLmh5cG90KHUxeCwgdTF5KSB8fCAxO1xuICAgIGNvbnN0IHUyeCA9IHBOZXh0LnggLSB2Lng7XG4gICAgY29uc3QgdTJ5ID0gcE5leHQueSAtIHYueTtcbiAgICBjb25zdCBsMiA9IE1hdGguaHlwb3QodTJ4LCB1MnkpIHx8IDE7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gY29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSA5O1xuXG4gICAgaWYgKGFtLmlzUmlnaHRBbmdsZSkge1xuICAgICAgY29uc3QgcyA9IDE3O1xuICAgICAgY29uc3QgZTF4ID0gKHUxeCAvIGwxKSAqIHM7XG4gICAgICBjb25zdCBlMXkgPSAodTF5IC8gbDEpICogcztcbiAgICAgIGNvbnN0IGUyeCA9ICh1MnggLyBsMikgKiBzO1xuICAgICAgY29uc3QgZTJ5ID0gKHUyeSAvIGwyKSAqIHM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHYueCArIGUxeCwgdi55ICsgZTF5KTtcbiAgICAgIGN0eC5saW5lVG8odi54ICsgZTF4ICsgZTJ4LCB2LnkgKyBlMXkgKyBlMnkpO1xuICAgICAgY3R4LmxpbmVUbyh2LnggKyBlMngsIHYueSArIGUyeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGxldCBhMSA9IE1hdGguYXRhbjIodTF5LCB1MXgpO1xuICAgIGxldCBhMiA9IE1hdGguYXRhbjIodTJ5LCB1MngpO1xuICAgIC8vIFNob3J0ZXN0IGludGVyaW9yIHN3ZWVwXG4gICAgbGV0IGRpZmYgPSBhMiAtIGExO1xuICAgIHdoaWxlIChkaWZmID4gTWF0aC5QSSkgZGlmZiAtPSBNYXRoLlBJICogMjtcbiAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGFudGljbG9ja3dpc2UgPSBkaWZmIDwgMDtcblxuICAgIGNvbnN0IGJhc2VSID0gMjQ7XG4gICAgY29uc3Qgc3RlcFIgPSA3O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYW0uYXJjczsgaSsrKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHYueCwgdi55LCBiYXNlUiArIGkgKiBzdGVwUiwgYTEsIGEyLCBhbnRpY2xvY2t3aXNlKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcmFsbGVsTWFyayhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0cmk6IFtWZWMyLCBWZWMyLCBWZWMyXSxcbiAgICBwbTogUGFyYWxsZWxNYXJrLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdHJpW3BtLmVkZ2VJbmRleF07XG4gICAgY29uc3QgYiA9IHRyaVsocG0uZWRnZUluZGV4ICsgMSkgJSAzXTtcbiAgICAvLyBBbHdheXMgcG9pbnQgY2hldnJvbiBjb25zaXN0ZW50bHkgaW4gK3ggZGlyZWN0aW9uIHNvIHBhcmFsbGVsIGxpbmVzIG1hdGNoIHZpc3VhbGx5XG4gICAgY29uc3QgbGVmdFRvUmlnaHQgPSBiLnggPj0gYS54O1xuICAgIGNvbnN0IHBTdGFydCA9IGxlZnRUb1JpZ2h0ID8gYSA6IGI7XG4gICAgY29uc3QgcEVuZCA9IGxlZnRUb1JpZ2h0ID8gYiA6IGE7XG4gICAgY29uc3QgbXggPSAocFN0YXJ0LnggKyBwRW5kLngpICogMC41O1xuICAgIGNvbnN0IG15ID0gKHBTdGFydC55ICsgcEVuZC55KSAqIDAuNTtcbiAgICBjb25zdCBkeCA9IHBFbmQueCAtIHBTdGFydC54O1xuICAgIGNvbnN0IGR5ID0gcEVuZC55IC0gcFN0YXJ0Lnk7XG4gICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgY29uc3QgdHggPSBkeCAvIGxlbjtcbiAgICBjb25zdCB0eSA9IGR5IC8gbGVuO1xuICAgIGNvbnN0IG54ID0gLXR5O1xuICAgIGNvbnN0IG55ID0gdHg7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZiODRkJztcbiAgICBjdHgubGluZVdpZHRoID0gMi44O1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZmZiODRkJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuXG4gICAgY29uc3Qgc3ogPSA5O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG14IC0gdHggKiBzeiArIG54ICogc3ogKiAwLjg1LCBteSAtIHR5ICogc3ogKyBueSAqIHN6ICogMC44NSk7XG4gICAgY3R4LmxpbmVUbyhteCArIHR4ICogc3ogKiAwLjQsIG15ICsgdHkgKiBzeiAqIDAuNCk7XG4gICAgY3R4LmxpbmVUbyhteCAtIHR4ICogc3ogLSBueCAqIHN6ICogMC44NSwgbXkgLSB0eSAqIHN6IC0gbnkgKiBzeiAqIDAuODUpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGlkZGVuRmVhdHVyZU92ZXJsYXkoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYzogUmliUGFpckNhc2UsXG4gICAgdGFnZ2VkOiBib29sZWFuLFxuICAgIGhvdmVyZWQ6IGJvb2xlYW4sXG4gICAgdGltZTogbnVtYmVyLFxuICAgIG9mZnNldDogVmVjMixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaGYgPSBjLmhpZGRlbkZlYXR1cmU7XG4gICAgY29uc3QgcHQgPSB0aGlzLndvcmxkVG9TY3JlZW4oaGYuaGl0UG9pbnQsIG9mZnNldCk7XG5cbiAgICBpZiAoIXRhZ2dlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRpbWUgKiA0LjIpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGlmIChoZi5zZWdtZW50KSB7XG4gICAgICAgIGNvbnN0IHMwID0gdGhpcy53b3JsZFRvU2NyZWVuKGhmLnNlZ21lbnRbMF0sIG9mZnNldCk7XG4gICAgICAgIGNvbnN0IHMxID0gdGhpcy53b3JsZFRvU2NyZWVuKGhmLnNlZ21lbnRbMV0sIG9mZnNldCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGhvdmVyZWRcbiAgICAgICAgICA/ICdyZ2JhKDUyLCAyNDUsIDE5NywgMC45NSknXG4gICAgICAgICAgOiBgcmdiYSg1MiwgMjQ1LCAxOTcsICR7MC4zNSArIHB1bHNlICogMC40fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaG92ZXJlZCA/IDUgOiAzLjU7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgNl0pO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oczAueCwgczAueSk7XG4gICAgICAgIGN0eC5saW5lVG8oczEueCwgczEueSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZHJhd1RhcmdldFJpbmcgPSAocDogVmVjMikgPT4ge1xuICAgICAgICBjb25zdCByID0gKGhvdmVyZWQgPyAyNiA6IDIyKSArIHB1bHNlICogNDtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaG92ZXJlZCA/ICcjMzRmNWM1JyA6IGByZ2JhKDUyLCAyNDUsIDE5NywgJHswLjUgKyBwdWxzZSAqIDAuNDV9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAyNiwgMzYsIDAuODIpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHAueCwgcC55LCAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZjVjNSc7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCcrJywgcC54LCBwLnkgKyAwLjUpO1xuICAgICAgfTtcblxuICAgICAgZHJhd1RhcmdldFJpbmcocHQpO1xuICAgICAgaWYgKGhmLnNlY29uZGFyeUhpdFBvaW50KSB7XG4gICAgICAgIGRyYXdUYXJnZXRSaW5nKHRoaXMud29ybGRUb1NjcmVlbihoZi5zZWNvbmRhcnlIaXRQb2ludCwgb2Zmc2V0KSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbmNpc2UgXCJUQVAgVE8gVEFHXCIgbWljcm8gcGlsbFxuICAgICAgY29uc3QgcGlsbFkgPSBwdC55ICsgKGhmLnNlY29uZGFyeUhpdFBvaW50ID8gMCA6IC0zOCk7XG4gICAgICB0aGlzLmRyYXdQaWxsKGN0eCwgcHQueCwgcGlsbFksICdUQVAgVE8gVEFHJywgJyMzNGY1YzUnKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFRhZ2dlZCBjb25maXJtYXRpb24gYmFkZ2VcbiAgICAgIGNvbnN0IHBpbGxZID0gcHQueSAtIDM2O1xuICAgICAgdGhpcy5kcmF3UGlsbChjdHgsIHB0LngsIHBpbGxZLCBgXHUyNzEzICR7aGYubGFiZWx9YCwgJyMzNGY1YzUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQaWxsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGFjY2VudDogc3RyaW5nLFxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHcgPSBjdHgubWVhc3VyZVRleHQodGV4dCkud2lkdGggKyAxODtcbiAgICBjb25zdCBoID0gMjI7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDE4LCAzMCwgMC45KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYWNjZW50O1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoeCAtIHcgKiAwLjUsIHkgLSBoICogMC41LCB3LCBoLCA0KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgeCwgeSArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb29mQ2FsbG91dChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCB5ID0gdGhpcy5iYXlZICsgdGhpcy5iYXlIIC0gMTg7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgdyA9IE1hdGgubWluKHRoaXMud2lkdGggLSAzMiwgY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoICsgMjYpO1xuICAgIGNvbnN0IGggPSAyODtcbiAgICBjb25zdCB4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEsIDIwLCAzMiwgMC45MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoeCAtIHcgKiAwLjUsIHkgLSBoICogMC41LCB3LCBoLCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0ZXh0LCB4LCB5ICsgMC41LCB3IC0gMTYpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWZXJkaWN0U3RhbXAoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgdDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZSA9IDEuMyAtIDAuMyAqIE1hdGgubWluKDEsIHQgLyAwLjE0KTtcbiAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLm1heCgwLCB0IC0gMC40NSkgLyAwLjMpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh0aGlzLndpZHRoICogMC41LCB0aGlzLmJheVkgKyB0aGlzLmJheUggKiAwLjUpO1xuICAgIGN0eC5yb3RhdGUoLTAuMDgpO1xuICAgIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDI4cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY29uc3QgdyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aCArIDM2O1xuICAgIGNvbnN0IGggPSA0ODtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOCwgMjIsIDMwLCAwLjg4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoLXcgKiAwLjUsIC1oICogMC41LCB3LCBoLCA4KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0ZXh0LCAwLCAxKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IE1ldHJvbG9neUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBidWlsZFNoaWZ0Q2FzZXMsIGNyZWF0ZVRpdGxlRGVtb0Nhc2UgfSBmcm9tICcuL2Nhc2VzJztcbmltcG9ydCB7IFNjYW5uZXJSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBhcnRpY2xlLFxuICBSaWJQYWlyQ2FzZSxcbiAgU2F2ZVByb2ZpbGUsXG4gIFRoZW9yZW1JZCxcbiAgVmVjMixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfUFJPRklMRTogU2F2ZVByb2ZpbGUgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgc2hpZnRzQ29tcGxldGVkOiAwLFxuICBiZXN0QWNjdXJhY3k6IDAsXG59O1xuXG5jb25zdCBTSElGVF9EVVJBVElPTl9TRUMgPSAxNTA7IC8vIDI6MzAgcGVyIHNoaWZ0XG5jb25zdCBFUlJPUl9QRU5BTFRZX1NFQyA9IDE1O1xuY29uc3QgVFJBUF9BTklNX01JTl9TRUMgPSAyLjY7XG5jb25zdCBQQVNTX0FOSU1fRFVSQVRJT05fU0VDID0gMC44NTtcblxuY2xhc3MgVGl0YW5pdW1SaWJWZXJpZmllckdhbWUge1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcmVuZGVyZXI6IFNjYW5uZXJSZW5kZXJlcjtcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbyA9IG5ldyBNZXRyb2xvZ3lBdWRpbygpO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN1bW1hcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRRdW90YTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkVGltZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRBY2N1cmFjeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkU2VyaWFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRQcm9tcHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGZlZWRiYWNrVG9hc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5SZXBsYXk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk5leHRSaWI6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHRoZW9yZW1CdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdO1xuICBwcml2YXRlIHJlYWRvbmx5IHRpdGxlQmVzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtbWFyeUJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN1bW1hcnlTdWJ0aXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhdFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGF0QWNjdXJhY3k6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YXRWZXJpZmllZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhdFRyYXBzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5QmVzdDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2hpZnROdW1iZXIgPSAxO1xuICBwcml2YXRlIGNhc2VzOiBSaWJQYWlyQ2FzZVtdID0gW107XG4gIHByaXZhdGUgY2FzZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSB0aXRsZURlbW9DYXNlOiBSaWJQYWlyQ2FzZSA9IGNyZWF0ZVRpdGxlRGVtb0Nhc2UoKTtcbiAgcHJpdmF0ZSBoaWRkZW5UYWdnZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlclRhZyA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcGhhc2U6ICdpbnNwZWN0JyB8ICdhbmltX3Bhc3MnIHwgJ2FuaW1fdHJhcCcgfCAnYW5pbV9lcnJvcicgPSAnaW5zcGVjdCc7XG4gIHByaXZhdGUgcGhhc2VUaW1lID0gMDtcbiAgcHJpdmF0ZSBlbnRlclByb2dyZXNzID0gMTtcbiAgcHJpdmF0ZSBzaGFrZUludGVuc2l0eSA9IDA7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSB0aW1lUmVtYWluaW5nID0gU0hJRlRfRFVSQVRJT05fU0VDO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHZlcmlmaWVkID0gMDtcbiAgcHJpdmF0ZSBhdHRlbXB0cyA9IDA7XG4gIHByaXZhdGUgY29ycmVjdENvdW50ID0gMDtcbiAgcHJpdmF0ZSB0cmFwc0NhdWdodCA9IDA7XG4gIHByaXZhdGUgc2hpZnRQYXNzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0cmFwV2FzQ29ycmVjdGx5Q2F1Z2h0ID0gZmFsc2U7XG4gIHByaXZhdGUgd2hvb3NoUGxheWVkRm9yVHJhcCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcHJvZmlsZTogU2F2ZVByb2ZpbGUgPSB7IC4uLkRFRkFVTFRfUFJPRklMRSB9O1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJhZk1zID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FubmVyLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgU2Nhbm5lclJlbmRlcmVyKHRoaXMuY2FudmFzKTtcblxuICAgIHRoaXMuaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRRdW90YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcXVvdGEnKSE7XG4gICAgdGhpcy5odWRUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSE7XG4gICAgdGhpcy5odWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5odWRBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWNjdXJhY3knKSE7XG4gICAgdGhpcy5odWRTZXJpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlcmlhbCcpITtcbiAgICB0aGlzLmh1ZFByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvbXB0JykhO1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10b2FzdCcpITtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk5leHRSaWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtcmliJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50aGVvcmVtQnV0dG9ucyA9IEFycmF5LmZyb20oXG4gICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRoZW9yZW0tYnRuW2RhdGEtdGhlb3JlbV0nKSxcbiAgICApO1xuICAgIHRoaXMudGl0bGVCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QnKSE7XG4gICAgdGhpcy5zdW1tYXJ5QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1iYWRnZScpITtcbiAgICB0aGlzLnN1bW1hcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhO1xuICAgIHRoaXMuc3VtbWFyeVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKSE7XG4gICAgdGhpcy5zdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgICB0aGlzLnN0YXRBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWFjY3VyYWN5JykhO1xuICAgIHRoaXMuc3RhdFZlcmlmaWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdmVyaWZpZWQnKSE7XG4gICAgdGhpcy5zdGF0VHJhcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC10cmFwcycpITtcbiAgICB0aGlzLnN1bW1hcnlCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYmVzdCcpITtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHkgPz8gUHJvbWlzZS5yZXNvbHZlKCksXG4gICAgICB0aGlzLnJlbmRlcmVyLmxvYWRBc3NldHMoKSxcbiAgICAgIHRoaXMuYXVkaW8uaW5pdCgpLFxuICAgICAgdGhpcy5sb2FkUHJvZmlsZSgpLFxuICAgIF0pO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIHRoaXMudXBkYXRlVGl0bGVCZXN0KCk7XG5cbiAgICB0aGlzLmxhc3RSYWZNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdFJhZk1zKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdFJhZk1zID0gbm93O1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBsb2FkUHJvZmlsZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZVByb2ZpbGU+KCd0cnZfcHJvZmlsZScsIERFRkFVTFRfUFJPRklMRSk7XG4gICAgdGhpcy5wcm9maWxlID0ge1xuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmhpZ2hTY29yZSkgPyBsb2FkZWQuaGlnaFNjb3JlIDogMCxcbiAgICAgIHNoaWZ0c0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5zaGlmdHNDb21wbGV0ZWQpID8gbG9hZGVkLnNoaWZ0c0NvbXBsZXRlZCA6IDAsXG4gICAgICBiZXN0QWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdEFjY3VyYWN5KSA/IGxvYWRlZC5iZXN0QWNjdXJhY3kgOiAwLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHBlcnNpc3RQcm9maWxlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHNhdmVTdGF0ZSgndHJ2X3Byb2ZpbGUnLCB0aGlzLnByb2ZpbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpKTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQoMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0UGFzc2VkID8gdGhpcy5zaGlmdE51bWJlciArIDEgOiAxKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRSaWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmFkdmFuY2VBZnRlclRyYXAoKTtcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudGhlb3JlbUJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdGhlb3JlbSA9IGJ0bi5kYXRhc2V0LnRoZW9yZW0gYXMgVGhlb3JlbUlkO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3VibWl0VGhlb3JlbSh0aGVvcmVtKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENhbnZhcyBwb2ludGVyIGludGVyYWN0aW9ucyBmb3IgU3RlcCAxOiBUYWdnaW5nIFNoYXJlZC9IaWRkZW4gRmVhdHVyZXNcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2luc3BlY3QnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBzeCA9IGV2LmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgICBjb25zdCBzeSA9IGV2LmNsaWVudFkgLSByZWN0LnRvcDtcbiAgICAgIHRoaXMudHJ5VGFnQXRTY3JlZW4oc3gsIHN5KTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGV2KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnaW5zcGVjdCcpIHtcbiAgICAgICAgdGhpcy5ob3ZlclRhZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMuaXNQb2ludE92ZXJIaWRkZW5GZWF0dXJlKGV2LmNsaWVudFggLSByZWN0LmxlZnQsIGV2LmNsaWVudFkgLSByZWN0LnRvcCk7XG4gICAgICB0aGlzLmhvdmVyVGFnID0gaGl0O1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0ID8gJ3BvaW50ZXInIDogJ2RlZmF1bHQnO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzICgxLTcgZm9yIHRoZW9yZW1zLCBTcGFjZS9FbnRlciBmb3IgU3RhcnQvTmV4dCwgVCBmb3IgVGFnLCBNIGZvciBNdXRlKVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYucmVwZWF0KSByZXR1cm47XG4gICAgICBjb25zdCBrID0gZXYua2V5LnRvTG93ZXJDYXNlKCk7XG4gICAgICBpZiAoayA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChrID09PSAnZW50ZXInIHx8IGsgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoMSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoayA9PT0gJ2VudGVyJyB8fCBrID09PSAnICcpKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0UGFzc2VkID8gdGhpcy5zaGlmdE51bWJlciArIDEgOiAxKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdhbmltX3RyYXAnICYmIChrID09PSAnZW50ZXInIHx8IGsgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlQWZ0ZXJUcmFwKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdpbnNwZWN0Jykge1xuICAgICAgICBpZiAoayA9PT0gJ3QnIHx8IGsgPT09ICcgJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy50YWdIaWRkZW5GZWF0dXJlKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1hcDogUmVjb3JkPHN0cmluZywgVGhlb3JlbUlkPiA9IHtcbiAgICAgICAgICAnMSc6ICdTU1MnLFxuICAgICAgICAgICcyJzogJ1NBUycsXG4gICAgICAgICAgJzMnOiAnQVNBJyxcbiAgICAgICAgICAnNCc6ICdBQVMnLFxuICAgICAgICAgICc1JzogJ0hMJyxcbiAgICAgICAgICAnNic6ICdTU0EnLFxuICAgICAgICAgICc3JzogJ0FBQScsXG4gICAgICAgIH07XG4gICAgICAgIGlmIChtYXBba10pIHtcbiAgICAgICAgICB0aGlzLnN1Ym1pdFRoZW9yZW0obWFwW2tdKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50Q2FzZSgpOiBSaWJQYWlyQ2FzZSB7XG4gICAgcmV0dXJuIHRoaXMuY2FzZXNbdGhpcy5jYXNlSW5kZXhdID8/IHRoaXMudGl0bGVEZW1vQ2FzZTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRTaGlmdChzaGlmdE51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdE51bWJlciA9IHNoaWZ0TnVtO1xuICAgIHRoaXMuY2FzZXMgPSBidWlsZFNoaWZ0Q2FzZXMoc2hpZnROdW0pO1xuICAgIHRoaXMuY2FzZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBTSElGVF9EVVJBVElPTl9TRUM7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudmVyaWZpZWQgPSAwO1xuICAgIHRoaXMuYXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuY29ycmVjdENvdW50ID0gMDtcbiAgICB0aGlzLnRyYXBzQ2F1Z2h0ID0gMDtcbiAgICB0aGlzLnNoaWZ0UGFzc2VkID0gZmFsc2U7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMubG9hZEN1cnJlbnRDYXNlKCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEN1cnJlbnRDYXNlKCk6IHZvaWQge1xuICAgIHRoaXMuaGlkZGVuVGFnZ2VkID0gZmFsc2U7XG4gICAgdGhpcy5ob3ZlclRhZyA9IGZhbHNlO1xuICAgIHRoaXMucGhhc2UgPSAnaW5zcGVjdCc7XG4gICAgdGhpcy5waGFzZVRpbWUgPSAwO1xuICAgIHRoaXMuZW50ZXJQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy50cmFwV2FzQ29ycmVjdGx5Q2F1Z2h0ID0gZmFsc2U7XG4gICAgdGhpcy53aG9vc2hQbGF5ZWRGb3JUcmFwID0gZmFsc2U7XG5cbiAgICB0aGlzLmJ0bk5leHRSaWIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50aGVvcmVtQnV0dG9ucykge1xuICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdjb3JyZWN0LWZsYXNoJywgJ3dyb25nLWZsYXNoJyk7XG4gICAgICBidG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNQb2ludE92ZXJIaWRkZW5GZWF0dXJlKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGlmIChjLmhpZGRlbkZlYXR1cmUudHlwZSA9PT0gJ25vbmUnIHx8IHRoaXMuaGlkZGVuVGFnZ2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdyA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9Xb3JsZChzeCwgc3kpO1xuICAgIGNvbnN0IHIgPSBNYXRoLm1heCgwLjE4LCBjLmhpZGRlbkZlYXR1cmUuaGl0UmFkaXVzKTtcblxuICAgIC8vIENoZWNrIHByaW1hcnkgcG9pbnRcbiAgICBpZiAoTWF0aC5oeXBvdCh3LnggLSBjLmhpZGRlbkZlYXR1cmUuaGl0UG9pbnQueCwgdy55IC0gYy5oaWRkZW5GZWF0dXJlLmhpdFBvaW50LnkpIDw9IHIpIHtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICAvLyBDaGVjayBzZWNvbmRhcnkgcG9pbnQgKGUuZy4gYWx0IGludGVyaW9yKVxuICAgIGlmIChjLmhpZGRlbkZlYXR1cmUuc2Vjb25kYXJ5SGl0UG9pbnQpIHtcbiAgICAgIGNvbnN0IHNwID0gYy5oaWRkZW5GZWF0dXJlLnNlY29uZGFyeUhpdFBvaW50O1xuICAgICAgaWYgKE1hdGguaHlwb3Qody54IC0gc3AueCwgdy55IC0gc3AueSkgPD0gcikgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIC8vIENoZWNrIGRpc3RhbmNlIHRvIHJlZmxleGl2ZSBzZWdtZW50XG4gICAgaWYgKGMuaGlkZGVuRmVhdHVyZS5zZWdtZW50KSB7XG4gICAgICBjb25zdCBbYSwgYl0gPSBjLmhpZGRlbkZlYXR1cmUuc2VnbWVudDtcbiAgICAgIGNvbnN0IGRpc3QgPSBwb2ludFRvU2VnbWVudERpc3QodywgYSwgYik7XG4gICAgICBpZiAoZGlzdCA8PSAwLjEyKSByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlUYWdBdFNjcmVlbihzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQb2ludE92ZXJIaWRkZW5GZWF0dXJlKHN4LCBzeSkpIHtcbiAgICAgIHRoaXMudGFnSGlkZGVuRmVhdHVyZSgpO1xuICAgIH1cbiAgfVxuXG4gIHRhZ0hpZGRlbkZlYXR1cmUoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2luc3BlY3QnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICBpZiAoYy5oaWRkZW5GZWF0dXJlLnR5cGUgPT09ICdub25lJyB8fCB0aGlzLmhpZGRlblRhZ2dlZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5oaWRkZW5UYWdnZWQgPSB0cnVlO1xuICAgIHRoaXMuaG92ZXJUYWcgPSBmYWxzZTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0YWcnKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcblxuICAgIGNvbnN0IHB0ID0gdGhpcy5yZW5kZXJlci53b3JsZFRvU2NyZWVuKGMuaGlkZGVuRmVhdHVyZS5oaXRQb2ludCk7XG4gICAgdGhpcy5zcGF3blBhcnRpY2xlcyhwdC54LCBwdC55LCAnIzM0ZjVjNScsIDE2KTtcbiAgICB0aGlzLnNob3dUb2FzdChgVEFHR0VEOiAke2MuaGlkZGVuRmVhdHVyZS5sYWJlbH0gXHUyMDE0IE5PVyBTRUxFQ1QgVEhFT1JFTWAsICdwYXNzJywgMi4yKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgc3VibWl0VGhlb3JlbShjaG9zZW46IFRoZW9yZW1JZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdpbnNwZWN0JykgcmV0dXJuO1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgYnRuID0gdGhpcy50aGVvcmVtQnV0dG9ucy5maW5kKChiKSA9PiBiLmRhdGFzZXQudGhlb3JlbSA9PT0gY2hvc2VuKTtcblxuICAgIHRoaXMuYXR0ZW1wdHMgKz0gMTtcblxuICAgIC8vIFN0ZXAgMSBDaGVjazogRGlkIHRoZSBwbGF5ZXIgZm9yZ2V0IHRvIHRhZyBhIHJlcXVpcmVkIGhpZGRlbiBmZWF0dXJlP1xuICAgIGlmIChjLmhpZGRlbkZlYXR1cmUudHlwZSAhPT0gJ25vbmUnICYmICF0aGlzLmhpZGRlblRhZ2dlZCkge1xuICAgICAgdGhpcy5oYW5kbGVNaXN0YWtlKFxuICAgICAgICBgQVVESVQgUEVOQUxUWSAtJHtFUlJPUl9QRU5BTFRZX1NFQ31zOiBUYWcgdGhlICR7Yy5oaWRkZW5GZWF0dXJlLmxhYmVsLnRvTG93ZXJDYXNlKCl9IG9uIHRoZSBzY2FubmVyIGZpcnN0IWAsXG4gICAgICAgIGJ0bixcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ29ycmVjdCBhbnN3ZXIhXG4gICAgaWYgKGNob3NlbiA9PT0gYy50aGVvcmVtKSB7XG4gICAgICB0aGlzLmNvcnJlY3RDb3VudCArPSAxO1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gMTUwICsgTWF0aC5taW4oMTAwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDI1KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLnZlcmlmaWVkICs9IDE7XG5cbiAgICAgIGlmIChidG4pIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0LWZsYXNoJyk7XG5cbiAgICAgIGlmIChjLmlzQ29uZ3J1ZW50KSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnYW5pbV9wYXNzJztcbiAgICAgICAgdGhpcy5waGFzZVRpbWUgPSAwO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JlbGxfcGFzcycpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDIwKTtcbiAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyh0aGlzLmNhbnZhcy5jbGllbnRXaWR0aCAqIDAuNSwgdGhpcy5jYW52YXMuY2xpZW50SGVpZ2h0ICogMC40NSwgJyMzNGY1YzUnLCAyNCk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KGBcdTI3MTMgKyR7Ym9udXN9IFBUUyBcdTIwMTQgJHtjLmV4cGxhbmF0aW9ufWAsICdwYXNzJywgMi40KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENvcnJlY3RseSBjYXVnaHQgU1NBIG9yIEFBQSB0cmFwIC0+IGxhdW5jaCBsaXZlIGdlb21ldHJpYyBwcm9vZiBhbmltYXRpb24hXG4gICAgICAgIHRoaXMudHJhcHNDYXVnaHQgKz0gMTtcbiAgICAgICAgdGhpcy50cmFwV2FzQ29ycmVjdGx5Q2F1Z2h0ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdhbmltX3RyYXAnO1xuICAgICAgICB0aGlzLnBoYXNlVGltZSA9IDA7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVqZWN0X3RyYXAnKTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTUsIDMwLCAxNV0pO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgXHUyNzEzIFRSQVAgQ0FVR0hUICgrJHtib251c30gUFRTKSBcdTIwMTQgJHtjLmV4cGxhbmF0aW9ufWAsICd0cmFwJywgNS4wKTtcbiAgICAgICAgdGhpcy5lbnRlclRyYXBQcm9vZlVJKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEluY29ycmVjdCB0aGVvcmVtIGNob3NlblxuICAgIGlmICghYy5pc0NvbmdydWVudCkge1xuICAgICAgLy8gUGxheWVyIG1pc3Rha2VubHkgdHJpZWQgdG8gcGFzcyBhbiBTU0Egb3IgQUFBIHRyYXAgLT4gdHJpZ2dlciBwZW5hbHR5IEFORCBzaG93IHRoZSBsaXZlIHByb29mIGFuaW1hdGlvbiFcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIEVSUk9SX1BFTkFMVFlfU0VDKTtcbiAgICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/Lig0MCk7XG4gICAgICBpZiAoYnRuKSBidG4uY2xhc3NMaXN0LmFkZCgnd3JvbmctZmxhc2gnKTtcblxuICAgICAgdGhpcy50cmFwV2FzQ29ycmVjdGx5Q2F1Z2h0ID0gZmFsc2U7XG4gICAgICB0aGlzLnBoYXNlID0gJ2FuaW1fdHJhcCc7XG4gICAgICB0aGlzLnBoYXNlVGltZSA9IDA7XG4gICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgYEFVRElUIFBFTkFMVFkgLSR7RVJST1JfUEVOQUxUWV9TRUN9czogJHtjLnRoZW9yZW19IFRSQVAhICR7Yy5leHBsYW5hdGlvbn1gLFxuICAgICAgICAnZXJyb3InLFxuICAgICAgICA1LjUsXG4gICAgICApO1xuICAgICAgdGhpcy5lbnRlclRyYXBQcm9vZlVJKCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFdyb25nIHRoZW9yZW0gb24gYSB2YWxpZCBjb25ncnVlbnQgcmliXG4gICAgdGhpcy5oYW5kbGVNaXN0YWtlKFxuICAgICAgYEFVRElUIFBFTkFMVFkgLSR7RVJST1JfUEVOQUxUWV9TRUN9czogJHtjaG9zZW59IGRvZXMgbm90IG1hdGNoIHRoZSBtYXJrZWQgc2lkZXMgJiBhbmdsZXMuIFJlLWluc3BlY3QhYCxcbiAgICAgIGJ0bixcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnRlclRyYXBQcm9vZlVJKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnRoZW9yZW1CdXR0b25zKSB7XG4gICAgICBiLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIGIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHRoaXMuYnRuTmV4dFJpYi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWlzdGFrZShtZXNzYWdlOiBzdHJpbmcsIGJ0bj86IEhUTUxCdXR0b25FbGVtZW50KTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIEVSUk9SX1BFTkFMVFlfU0VDKTtcbiAgICB0aGlzLnNoYWtlSW50ZW5zaXR5ID0gMTtcbiAgICB0aGlzLnBoYXNlID0gJ2FuaW1fZXJyb3InO1xuICAgIHRoaXMucGhhc2VUaW1lID0gMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigzNSk7XG4gICAgaWYgKGJ0bikgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nLWZsYXNoJyk7XG4gICAgdGhpcy5zaG93VG9hc3QobWVzc2FnZSwgJ2Vycm9yJywgMi44KTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuXG4gICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaFNoaWZ0KGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBhZHZhbmNlQWZ0ZXJUcmFwKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdhbmltX3RyYXAnKSByZXR1cm47XG4gICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaFNoaWZ0KGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMudHJhcFdhc0NvcnJlY3RseUNhdWdodCkge1xuICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0Q2FzZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUaGV5IG1pc3NlZCB0aGUgdHJhcDsgYWR2YW5jZSB0byBuZXh0IHJpYiBvciBsZXQgdGhlbSByZXRyeT8gQWR2YW5jaW5nIGtlZXBzIHNoaWZ0IHBhY2UgYnJpc2sgYWZ0ZXIgc2VlaW5nIHRoZSBwcm9vZiFcbiAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dENhc2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRDYXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNhc2VJbmRleCArIDEgPj0gdGhpcy5jYXNlcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoU2hpZnQodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FzZUluZGV4ICs9IDE7XG4gICAgICB0aGlzLmxvYWRDdXJyZW50Q2FzZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU2hpZnQoY29tcGxldGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc2hpZnRQYXNzZWQgPSBjb21wbGV0ZWQ7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKGNvbXBsZXRlZCkge1xuICAgICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcpICogNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gdGltZUJvbnVzO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzaGlmdF9jb21wbGV0ZScpO1xuICAgICAgdGhpcy5wcm9maWxlLnNoaWZ0c0NvbXBsZXRlZCArPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJyk7XG4gICAgfVxuXG4gICAgY29uc3QgYWNjID0gdGhpcy5nZXRBY2N1cmFjeSgpO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5wcm9maWxlLmhpZ2hTY29yZSkgdGhpcy5wcm9maWxlLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgaWYgKGFjYyA+IHRoaXMucHJvZmlsZS5iZXN0QWNjdXJhY3kpIHRoaXMucHJvZmlsZS5iZXN0QWNjdXJhY3kgPSBhY2M7XG4gICAgdm9pZCB0aGlzLnBlcnNpc3RQcm9maWxlKCk7XG5cbiAgICB0aGlzLnN1bW1hcnlCYWRnZS50ZXh0Q29udGVudCA9IGNvbXBsZXRlZFxuICAgICAgPyBgU0hJRlQgMCR7dGhpcy5zaGlmdE51bWJlcn0gQ09NUExFVEVgXG4gICAgICA6ICdTVVBFUlZJU09SIEFVRElUIEZBSUxVUkUnO1xuICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gY29tcGxldGVkID8gJ1NISUZUIENFUlRJRklFRCcgOiAnU0hJRlQgRVhQSVJFRCc7XG4gICAgdGhpcy5zdW1tYXJ5U3VidGl0bGUudGV4dENvbnRlbnQgPSBjb21wbGV0ZWRcbiAgICAgID8gJ1dpbmctcmliIHRvbGVyYW5jZSB2ZXJpZmllZC4gQXBwcm92ZWQgcGFydHMgbG9hZGVkIG9udG8gdGhlIGFzc2VtYmx5IHJhY2suJ1xuICAgICAgOiAnU2hpZnQgY2xvY2sgcmFuIG91dCBkdXJpbmcgbWV0cm9sb2d5IGluc3BlY3Rpb24uIFJlY2FsaWJyYXRlIGFuZCBydW4gYSBmcmVzaCBzaGlmdC4nO1xuICAgIHRoaXMuc3RhdFNjb3JlLnRleHRDb250ZW50ID0gdGhpcy5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMuc3RhdEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgIHRoaXMuc3RhdFZlcmlmaWVkLnRleHRDb250ZW50ID0gYCR7dGhpcy52ZXJpZmllZH0gLyAke3RoaXMuY2FzZXMubGVuZ3RofWA7XG4gICAgdGhpcy5zdGF0VHJhcHMudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy50cmFwc0NhdWdodCk7XG4gICAgdGhpcy5zdW1tYXJ5QmVzdC50ZXh0Q29udGVudCA9IGBISUdIIFNDT1JFOiAke3RoaXMucHJvZmlsZS5oaWdoU2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gXHUwMEI3IFNISUZUUyBDTEVBUkVEOiAke3RoaXMucHJvZmlsZS5zaGlmdHNDb21wbGV0ZWR9YDtcbiAgICB0aGlzLmJ0blJlcGxheS50ZXh0Q29udGVudCA9IGNvbXBsZXRlZCA/ICdORVhUIFNISUZUJyA6ICdSRVRSWSBTSElGVCc7XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5zaGFrZUludGVuc2l0eSA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlSW50ZW5zaXR5IC0gZHQgKiAyLjgpO1xuICAgIH1cbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ5ICs9IDI2MCAqIGR0O1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuZW50ZXJQcm9ncmVzcyA8IDEpIHtcbiAgICAgIHRoaXMuZW50ZXJQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuZW50ZXJQcm9ncmVzcyArIGR0ICogMi40KTtcbiAgICB9XG5cbiAgICAvLyBUaWNrIHNoaWZ0IGNsb2NrIGR1cmluZyBhY3RpdmUgaW5zcGVjdGlvblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW5zcGVjdCcpIHtcbiAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgIHRoaXMudXBkYXRlVGltZXJEaXNwbGF5KCk7XG4gICAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hTaGlmdChmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYW5pbV9wYXNzJyAmJiB0aGlzLnBoYXNlVGltZSA+PSBQQVNTX0FOSU1fRFVSQVRJT05fU0VDKSB7XG4gICAgICB0aGlzLmFkdmFuY2VUb05leHRDYXNlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYW5pbV9lcnJvcicgJiYgdGhpcy5waGFzZVRpbWUgPj0gMC41NSkge1xuICAgICAgdGhpcy5waGFzZSA9ICdpbnNwZWN0JztcbiAgICAgIHRoaXMucGhhc2VUaW1lID0gMDtcbiAgICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnRoZW9yZW1CdXR0b25zKSBiLmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nLWZsYXNoJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYW5pbV90cmFwJykge1xuICAgICAgaWYgKCF0aGlzLndob29zaFBsYXllZEZvclRyYXAgJiYgdGhpcy5waGFzZVRpbWUgPj0gMC4yNSkge1xuICAgICAgICB0aGlzLndob29zaFBsYXllZEZvclRyYXAgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2hpbmdlX3dob29zaCcpO1xuICAgICAgfVxuICAgICAgLy8gQXV0by1hZHZhbmNlIG9wdGlvbiBpc24ndCBmb3JjZWQgaW1tZWRpYXRlbHkgc28gcGxheWVyIGNhbiBhZG1pcmUgdGhlIGhpbmdlL3NjYWxlIHByb29mLFxuICAgICAgLy8gYnV0IGlmIGxlZnQgcnVubmluZyBmb3IgNi41cyBpdCBhZHZhbmNlcyBjbGVhbmx5LlxuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lID49IFRSQVBfQU5JTV9NSU5fU0VDICsgNC4wKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZUFmdGVyVHJhcCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duIC09IGR0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgxKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMzU7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zaGlmdFBhc3NlZCA/IHRoaXMuc2hpZnROdW1iZXIgKyAxIDogMSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FuaW1fdHJhcCcgJiYgcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgICB0aGlzLmFkdmFuY2VBZnRlclRyYXAoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2luc3BlY3QnICYmIHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgICAgdGhpcy50YWdIaWRkZW5GZWF0dXJlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoe1xuICAgICAgdGltZTogdGhpcy5zaW1UaW1lLFxuICAgICAgY3VycmVudENhc2U6IHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gdGhpcy50aXRsZURlbW9DYXNlIDogdGhpcy5nZXRDdXJyZW50Q2FzZSgpLFxuICAgICAgaGlkZGVuVGFnZ2VkOiB0aGlzLmhpZGRlblRhZ2dlZCxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgcGhhc2VUaW1lOiB0aGlzLnBoYXNlVGltZSxcbiAgICAgIGVudGVyUHJvZ3Jlc3M6IHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gMSA6IHRoaXMuZW50ZXJQcm9ncmVzcyxcbiAgICAgIHNoYWtlSW50ZW5zaXR5OiB0aGlzLnNoYWtlSW50ZW5zaXR5LFxuICAgICAgaXNUaXRsZURlbW86IHRoaXMuc2NyZWVuID09PSAndGl0bGUnLFxuICAgICAgaG92ZXJUYWc6IHRoaXMuaG92ZXJUYWcsXG4gICAgICBwYXJ0aWNsZXM6IHRoaXMucGFydGljbGVzLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhcnRpY2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDgwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA2MCxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcsIGtpbmQ6ICdwYXNzJyB8ICd0cmFwJyB8ICdlcnJvcicsIGR1cmF0aW9uU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTmFtZSA9IGB2aXNpYmxlIHRvYXN0LSR7a2luZH1gO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IGR1cmF0aW9uU2VjO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY2N1cmFjeSgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLmF0dGVtcHRzID09PSAwKSByZXR1cm4gMTAwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKCh0aGlzLmNvcnJlY3RDb3VudCAvIHRoaXMuYXR0ZW1wdHMpICogMTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGltZXJEaXNwbGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IHNlYyA9IE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgIGNvbnN0IG0gPSBNYXRoLmZsb29yKHNlYyAvIDYwKTtcbiAgICBjb25zdCBzID0gc2VjICUgNjA7XG4gICAgdGhpcy5odWRUaW1lci50ZXh0Q29udGVudCA9IGAke1N0cmluZyhtKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gICAgdGhpcy5odWRUaW1lci5jbGFzc0xpc3QucmVtb3ZlKCd3YXJuJywgJ2RhbmdlcicpO1xuICAgIGlmIChzZWMgPD0gMjUpIHRoaXMuaHVkVGltZXIuY2xhc3NMaXN0LmFkZCgnZGFuZ2VyJyk7XG4gICAgZWxzZSBpZiAoc2VjIDw9IDU1KSB0aGlzLmh1ZFRpbWVyLmNsYXNzTGlzdC5hZGQoJ3dhcm4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgdGhpcy5odWRRdW90YS50ZXh0Q29udGVudCA9IGAke3RoaXMudmVyaWZpZWR9IC8gJHt0aGlzLmNhc2VzLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSB0aGlzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgdGhpcy5odWRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke3RoaXMuZ2V0QWNjdXJhY3koKX0lYDtcbiAgICB0aGlzLmh1ZFNlcmlhbC50ZXh0Q29udGVudCA9IGMuc2VyaWFsO1xuICAgIHRoaXMudXBkYXRlVGltZXJEaXNwbGF5KCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FuaW1fdHJhcCcpIHtcbiAgICAgIHRoaXMuaHVkUHJvbXB0LnRleHRDb250ZW50ID0gJ0xJVkUgR0VPTUVUUklDIENPVU5URVJFWEFNUExFIFx1MjAxNCBUQVAgTkVYVCBSSUInO1xuICAgICAgdGhpcy5odWRQcm9tcHQuY2xhc3NMaXN0LnJlbW92ZSgnbmVlZHMtdGFnJyk7XG4gICAgfSBlbHNlIGlmIChjLmhpZGRlbkZlYXR1cmUudHlwZSAhPT0gJ25vbmUnICYmICF0aGlzLmhpZGRlblRhZ2dlZCkge1xuICAgICAgdGhpcy5odWRQcm9tcHQudGV4dENvbnRlbnQgPSBjLmhpZGRlbkZlYXR1cmUuaGludFRleHQ7XG4gICAgICB0aGlzLmh1ZFByb21wdC5jbGFzc0xpc3QuYWRkKCduZWVkcy10YWcnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRQcm9tcHQudGV4dENvbnRlbnQgPSAnU0VMRUNUIENPTkdSVUVOQ0UgVEhFT1JFTSBPUiBSRUpFQ1QgVFJBUCc7XG4gICAgICB0aGlzLmh1ZFByb21wdC5jbGFzc0xpc3QucmVtb3ZlKCduZWVkcy10YWcnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGl0bGVCZXN0KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVCZXN0LnRleHRDb250ZW50ID0gYEhJR0ggU0NPUkU6ICR7dGhpcy5wcm9maWxlLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfSBcdTAwQjcgU0hJRlRTIENMRUFSRUQ6ICR7dGhpcy5wcm9maWxlLnNoaWZ0c0NvbXBsZXRlZH1gO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBjID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IHRoaXMuZ2V0Q3VycmVudENhc2UoKSA6IG51bGw7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nIC8gRVJST1JfUEVOQUxUWV9TRUMpKSxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICBxdW90YTogdGhpcy5jYXNlcy5sZW5ndGggfHwgOSxcbiAgICAgIHZlcmlmaWVkOiB0aGlzLnZlcmlmaWVkLFxuICAgICAgYXR0ZW1wdHM6IHRoaXMuYXR0ZW1wdHMsXG4gICAgICBjb3JyZWN0Q291bnQ6IHRoaXMuY29ycmVjdENvdW50LFxuICAgICAgdHJhcHNDYXVnaHQ6IHRoaXMudHJhcHNDYXVnaHQsXG4gICAgICBhY2N1cmFjeTogdGhpcy5nZXRBY2N1cmFjeSgpLFxuICAgICAgc2hpZnRQYXNzZWQ6IHRoaXMuc2hpZnRQYXNzZWQsXG4gICAgICBjdXJyZW50U2VyaWFsOiBjPy5zZXJpYWwgPz8gJycsXG4gICAgICBleHBlY3RlZFRoZW9yZW06IGM/LnRoZW9yZW0gPz8gbnVsbCxcbiAgICAgIGhpZGRlbkZlYXR1cmVUeXBlOiBjPy5oaWRkZW5GZWF0dXJlLnR5cGUgPz8gJ25vbmUnLFxuICAgICAgaGlkZGVuRmVhdHVyZVRhZ2dlZDogdGhpcy5oaWRkZW5UYWdnZWQsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLmxhc3RSYWZNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgfSxcbiAgICAgIHRhZ0hpZGRlbkZlYXR1cmUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLnRhZ0hpZGRlbkZlYXR1cmUoKTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRUaGVvcmVtKHRoZW9yZW06IFRoZW9yZW1JZCkge1xuICAgICAgICBzZWxmLnN1Ym1pdFRoZW9yZW0odGhlb3JlbSk7XG4gICAgICB9LFxuICAgICAgYWR2YW5jZUNhc2UoKSB7XG4gICAgICAgIHNlbGYuYWR2YW5jZUFmdGVyVHJhcCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmZ1bmN0aW9uIHBvaW50VG9TZWdtZW50RGlzdChwOiBWZWMyLCBhOiBWZWMyLCBiOiBWZWMyKTogbnVtYmVyIHtcbiAgY29uc3QgZHggPSBiLnggLSBhLng7XG4gIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICBjb25zdCBsMiA9IGR4ICogZHggKyBkeSAqIGR5O1xuICBpZiAobDIgPT09IDApIHJldHVybiBNYXRoLmh5cG90KHAueCAtIGEueCwgcC55IC0gYS55KTtcbiAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICgocC54IC0gYS54KSAqIGR4ICsgKHAueSAtIGEueSkgKiBkeSkgLyBsMikpO1xuICByZXR1cm4gTWF0aC5oeXBvdChwLnggLSAoYS54ICsgdCAqIGR4KSwgcC55IC0gKGEueSArIHQgKiBkeSkpO1xufVxuXG5jb25zdCBnYW1lID0gbmV3IFRpdGFuaXVtUmliVmVyaWZpZXJHYW1lKCk7XG52b2lkIGdhbWUuYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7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
