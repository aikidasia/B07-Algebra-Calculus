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

  // ../tmp/pf-build-phaser-shim-4Zvdx9/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-4Zvdx9/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/FoundryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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

  // src/problems.ts
  function getTermKind(term) {
    if (term.coeff === 0) return "zero";
    if (term.degree === 2) return "x2";
    if (term.degree === 1) return "x";
    return "const";
  }
  function termsEqual(a, b) {
    if (a.coeff === 0 && b.coeff === 0) return true;
    return a.coeff === b.coeff && a.degree === b.degree;
  }
  function multiplyTerms(a, b) {
    const coeff = a.coeff * b.coeff;
    const degree = Math.min(2, a.degree + b.degree);
    return { coeff, degree };
  }
  function formatTerm(term, showLeadingPlus = false) {
    const { coeff, degree } = term;
    if (coeff === 0) return "0";
    const sign = coeff < 0 ? "-" : showLeadingPlus ? "+" : "";
    const abs = Math.abs(coeff);
    if (degree === 0) return `${sign}${abs}`;
    const varPart = degree === 2 ? "x\xB2" : "x";
    if (abs === 1) return `${sign}${varPart}`;
    return `${sign}${abs}${varPart}`;
  }
  function formatBinomial(t0, t1) {
    const first = formatTerm(t0, false);
    const sign = t1.coeff < 0 ? " - " : " + ";
    const second = formatTerm({ coeff: Math.abs(t1.coeff), degree: t1.degree }, false);
    return `(${first}${sign}${second})`;
  }
  function formatFinalPolynomial(x2, mid, constant) {
    const parts = [];
    if (x2.coeff !== 0) {
      parts.push(formatTerm(x2, false));
    }
    if (mid.coeff !== 0) {
      const sign = mid.coeff < 0 ? " - " : " + ";
      parts.push(`${sign}${formatTerm({ coeff: Math.abs(mid.coeff), degree: 1 }, false)}`);
    }
    if (constant.coeff !== 0) {
      const sign = constant.coeff < 0 ? " - " : " + ";
      parts.push(`${sign}${Math.abs(constant.coeff)}`);
    }
    return parts.join("") || "0";
  }
  function makeProblem(id, tier, type, a1, b1, a2, b2) {
    const topTerms = [
      { coeff: a1, degree: 1 },
      { coeff: b1, degree: 0 }
    ];
    const leftTerms = [
      { coeff: a2, degree: 1 },
      { coeff: b2, degree: 0 }
    ];
    const c00 = multiplyTerms(leftTerms[0], topTerms[0]);
    const c01 = multiplyTerms(leftTerms[0], topTerms[1]);
    const c10 = multiplyTerms(leftTerms[1], topTerms[0]);
    const c11 = multiplyTerms(leftTerms[1], topTerms[1]);
    const mergedMiddle = { coeff: c01.coeff + c10.coeff, degree: 1 };
    const isPerfectSquare = a1 === a2 && b1 === b2;
    const expression = isPerfectSquare ? `${formatBinomial(topTerms[0], topTerms[1])}\xB2` : `${formatBinomial(topTerms[0], topTerms[1])}${formatBinomial(leftTerms[0], leftTerms[1])}`;
    const badgeMap = {
      standard: "STANDARD FOIL",
      leading_coeff: "HIGH-OUTPUT FOIL",
      diff_squares: "DIFFERENCE OF SQUARES",
      perfect_square: "PERFECT SQUARE"
    };
    const hintMap = {
      standard: "Multiply each row & column header into its solar cell.",
      leading_coeff: "Multiply both coefficients and powers of x carefully.",
      diff_squares: "Watch the opposite diagonal x-terms phase-cancel to 0!",
      perfect_square: "Do not forget the 2ab middle cross-terms when squaring!"
    };
    return {
      id,
      tier,
      type,
      badge: badgeMap[type],
      topTerms,
      leftTerms,
      cells: [c00, c01, c10, c11],
      mergedMiddle,
      expression,
      hint: hintMap[type]
    };
  }
  var CURATED_PROBLEMS = [
    // Tier 1: Standard Monic FOIL
    makeProblem("r1", 1, "standard", 1, 3, 1, 4),
    // (x + 3)(x + 4)
    makeProblem("r2", 1, "standard", 1, 5, 1, -2),
    // (x + 5)(x - 2)
    // Tier 2: Leading Coefficients > 1
    makeProblem("r3", 2, "leading_coeff", 2, -3, 1, 5),
    // (2x - 3)(x + 5)
    makeProblem("r4", 2, "leading_coeff", 3, 2, 2, -1),
    // (3x + 2)(2x - 1)
    // Tier 3: Difference of Squares
    makeProblem("r5", 3, "diff_squares", 1, 6, 1, -6),
    // (x + 6)(x - 6)
    makeProblem("r6", 3, "diff_squares", 2, -5, 2, 5),
    // (2x - 5)(2x + 5)
    // Tier 4: Perfect Squares
    makeProblem("r7", 4, "perfect_square", 1, 4, 1, 4),
    // (x + 4)²
    makeProblem("r8", 4, "perfect_square", 3, 4, 3, 4),
    // (3x + 4)²
    // Tier 5: Master Fabrication
    makeProblem("r9", 5, "perfect_square", 2, -5, 2, -5),
    // (2x - 5)²
    makeProblem("r10", 5, "leading_coeff", 3, -4, 2, 5)
    // (3x - 4)(2x + 5)
  ];
  function seededShuffle(arr, seed) {
    const out = [...arr];
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    for (let i = out.length - 1; i > 0; i--) {
      s = s * 16807 % 2147483647;
      const j = s % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function generateEndlessProblem(roundIndex) {
    const s = (roundIndex + 1) * 7919;
    const mod = roundIndex % 4;
    const a1 = 1 + s % 4;
    const b1Mag = 2 + (s >> 3) % 6;
    const b1 = ((s >> 6) % 2 === 0 ? 1 : -1) * b1Mag;
    if (mod === 0) {
      return makeProblem(`e_${roundIndex}`, 5, "perfect_square", a1, b1, a1, b1);
    }
    if (mod === 1) {
      return makeProblem(`e_${roundIndex}`, 5, "diff_squares", a1, b1, a1, -b1);
    }
    const a2 = 1 + (s >> 4) % 3;
    const b2Mag = 2 + (s >> 7) % 6;
    const b2 = ((s >> 9) % 2 === 0 ? 1 : -1) * b2Mag;
    return makeProblem(`e_${roundIndex}`, 5, "leading_coeff", a1, b1, a2, b2);
  }
  function getProblemForRound(roundIndex) {
    if (roundIndex < CURATED_PROBLEMS.length) {
      return CURATED_PROBLEMS[roundIndex];
    }
    return generateEndlessProblem(roundIndex);
  }
  function buildGridTrayOptions(problem, seedOffset = 1) {
    const options = problem.cells.map((term, idx) => ({
      id: `ans_${idx}`,
      term: { ...term },
      label: formatTerm(term, false),
      kind: getTermKind(term),
      used: false
    }));
    const [c00, c01, c10, c11] = problem.cells;
    const candidateDistractors = [
      // Sign-flipped constant (very common Algebra 1 error!)
      { coeff: -c11.coeff, degree: 0 },
      // Added constants instead of multiplied
      { coeff: problem.topTerms[1].coeff + problem.leftTerms[1].coeff, degree: 0 },
      // Forgot x^2 exponent on leading term
      { coeff: c00.coeff, degree: 1 },
      // Sign-flipped diagonal x-term
      { coeff: -c01.coeff, degree: 1 },
      // Sign-flipped other diagonal x-term
      { coeff: -c10.coeff, degree: 1 },
      // Wrong coefficient on x^2 (added instead of multiplied)
      { coeff: problem.topTerms[0].coeff + problem.leftTerms[0].coeff, degree: 2 },
      // Fallback offset constant
      { coeff: c11.coeff + (c11.coeff > 0 ? 2 : -2), degree: 0 }
    ];
    const hasTerm = (t) => t.coeff === 0 || options.some((o) => termsEqual(o.term, t));
    let added = 0;
    for (const cand of candidateDistractors) {
      if (added >= 2) break;
      if (!hasTerm(cand)) {
        options.push({
          id: `dist_${added}`,
          term: { ...cand },
          label: formatTerm(cand, false),
          kind: getTermKind(cand),
          used: false
        });
        added++;
      }
    }
    return seededShuffle(options, problem.tier * 131 + problem.cells[3].coeff * 17 + seedOffset * 41);
  }
  function buildMergeTrayOptions(problem, seedOffset = 7) {
    const c01 = problem.cells[1];
    const c10 = problem.cells[2];
    const correct = problem.mergedMiddle;
    const options = [];
    if (correct.coeff === 0) {
      options.push({
        id: "merge_correct",
        term: { coeff: 0, degree: 1 },
        label: "0 (CANCEL)",
        kind: "zero",
        isCancelOption: true
      });
    } else {
      options.push({
        id: "merge_correct",
        term: { ...correct },
        label: formatTerm(correct, true),
        kind: "x"
      });
    }
    if (problem.type === "perfect_square") {
      options.push({
        id: "merge_omit_trap",
        term: { coeff: 0, degree: 1 },
        label: "0 (OMIT)",
        kind: "zero",
        isOmitTrap: true
      });
    }
    const distractors = [];
    if (problem.type === "diff_squares") {
      const mag = Math.abs(c01.coeff);
      distractors.push(
        { coeff: 2 * mag, degree: 1 },
        { coeff: -2 * mag, degree: 1 },
        { coeff: mag, degree: 1 }
      );
    } else if (problem.type === "perfect_square") {
      distractors.push(
        { coeff: c01.coeff, degree: 1 },
        { coeff: -correct.coeff, degree: 1 },
        { coeff: correct.coeff + (correct.coeff > 0 ? 4 : -4), degree: 1 }
      );
    } else {
      const diff = c01.coeff - c10.coeff;
      distractors.push(
        { coeff: -correct.coeff, degree: 1 },
        { coeff: diff !== 0 ? diff : correct.coeff + 2, degree: 1 },
        { coeff: Math.abs(c01.coeff) + Math.abs(c10.coeff), degree: 1 },
        { coeff: -(Math.abs(c01.coeff) + Math.abs(c10.coeff)), degree: 1 },
        { coeff: correct.coeff + 3, degree: 1 }
      );
    }
    const usedCoeffs = new Set(options.map((o) => o.term.coeff));
    let dIdx = 0;
    for (const d of distractors) {
      if (options.length >= 4) break;
      if (d.coeff === 0 || usedCoeffs.has(d.coeff)) continue;
      usedCoeffs.add(d.coeff);
      options.push({
        id: `merge_dist_${dIdx++}`,
        term: { ...d },
        label: formatTerm(d, true),
        kind: "x"
      });
    }
    let fallback = 2;
    while (options.length < 4) {
      if (!usedCoeffs.has(fallback)) {
        usedCoeffs.add(fallback);
        options.push({
          id: `merge_fb_${fallback}`,
          term: { coeff: fallback, degree: 1 },
          label: formatTerm({ coeff: fallback, degree: 1 }, true),
          kind: "x"
        });
      }
      fallback++;
    }
    return seededShuffle(options, problem.tier * 97 + Math.abs(c01.coeff) * 23 + seedOffset * 13);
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

  // src/sound.ts
  var FoundrySound = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "solar_foil_foundry_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initBgm() {
      if (this.bgmLoaded) return;
      try {
        const res = await this.audio.load({ bgm: "assets/audio/foundry_bgm.mp3" });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        if (this.bgmLoaded) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        } else {
          void this.initBgm().then(() => {
            if (this.bgmLoaded && !this.audio.isMuted()) {
              this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
            }
          });
        }
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    /** Crisp mechanical snap + electric harmonic flash */
    playSnap(streakLevel = 1) {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = "triangle";
      clickOsc.frequency.setValueAtTime(1400, now);
      clickOsc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
      clickGain.gain.setValueAtTime(0.32, now);
      clickGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      clickOsc.connect(clickGain).connect(out);
      clickOsc.start(now);
      clickOsc.stop(now + 0.055);
      const baseFreq = 523.25 * Math.pow(1.06, Math.min(streakLevel - 1, 6));
      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = "sine";
      chimeOsc.frequency.setValueAtTime(baseFreq, now + 0.02);
      chimeOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.16);
      chimeGain.gain.setValueAtTime(1e-3, now);
      chimeGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
      chimeGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      chimeOsc.connect(chimeGain).connect(out);
      chimeOsc.start(now);
      chimeOsc.stop(now + 0.26);
    }
    /** Short-circuit spark buzz + downward electrical arc */
    playShortCircuit() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const buzz = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      buzz.type = "sawtooth";
      buzz.frequency.setValueAtTime(195, now);
      buzz.frequency.linearRampToValueAtTime(92, now + 0.34);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.Q.setValueAtTime(2.5, now);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.36);
      buzz.connect(filter).connect(gain).connect(out);
      buzz.start(now);
      buzz.stop(now + 0.38);
      const bufSize = Math.floor(ctx.sampleRate * 0.22);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.72 ? 1 : 0.25);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const nFilter = ctx.createBiquadFilter();
      nFilter.type = "highpass";
      nFilter.frequency.setValueAtTime(1800, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.28, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      noise.connect(nFilter).connect(nGain).connect(out);
      noise.start(now);
    }
    /** Resonant dual-tone harmonic chime for diagonal like-term merge */
    playMerge() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.045;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }
    /** Crisp phase-cancellation sweep for Difference of Squares */
    playCancel() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const gain = ctx.createGain();
      oscA.type = "sine";
      oscB.type = "sine";
      oscA.frequency.setValueAtTime(760, now);
      oscA.frequency.exponentialRampToValueAtTime(420, now + 0.25);
      oscB.frequency.setValueAtTime(240, now);
      oscB.frequency.exponentialRampToValueAtTime(420, now + 0.25);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(out);
      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + 0.34);
      oscB.stop(now + 0.34);
    }
    /** Hollow double-pulse warning for omitting 2ab in a Perfect Square */
    playHoleWarning() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      [0, 0.16].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        const t = now + offset;
        osc.frequency.setValueAtTime(280, t);
        osc.frequency.exponentialRampToValueAtTime(140, t + 0.13);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.15);
      });
    }
    /** Triumphant solar array power-up arpeggio */
    playComplete() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 3 ? "sine" : "triangle";
        const t = now + i * 0.06;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    playUiClick() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.035);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.04);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.045);
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/FoundryScene.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    totalBuilt: 0
  };
  var TRAY_LOCK_DURATION = 1.5;
  var TOTAL_SHIFT_ROUNDS = CURATED_PROBLEMS.length;
  var COLORS = {
    navyDeep: 462878,
    panelBg: 858927,
    panelBorder: 2509683,
    cyan: 2282478,
    cyanHex: "#22D3EE",
    amber: 16498468,
    amberHex: "#FBBF24",
    emerald: 3462041,
    emeraldHex: "#34D399",
    violet: 10980346,
    violetHex: "#A78BFA",
    red: 16007006,
    redHex: "#F43F5E",
    white: 15857145,
    whiteHex: "#F1F5F9",
    mutedHex: "#94A3B8"
  };
  var FoundryScene = class extends import_phaser.default.Scene {
    sfx;
    saveData = { ...DEFAULT_SAVE };
    // Core game state
    screen = "title";
    phase = "grid";
    roundIndex = 0;
    endlessMode = false;
    score = 0;
    streak = 0;
    bestStreakRun = 0;
    perfectBuilds = 0;
    mistakesThisRound = 0;
    trayLockRemaining = 0;
    holeWarningTimer = 0;
    cancelEffectTimer = 0;
    roundAdvanceTimer = 0;
    simTime = 0;
    isPaused = false;
    // Current round data
    problem = CURATED_PROBLEMS[0];
    filledCells = [null, null, null, null];
    trayOptions = [];
    selectedTileId = null;
    targetCellIndex = null;
    hoveredCellIndex = null;
    // Layout
    L;
    // Background & VFX layers
    bgImage;
    ambientGfx;
    vfxGfx;
    sparks = [];
    ambientNodes = [];
    // HUD
    hudContainer;
    hudBg;
    roundText;
    scoreText;
    streakBg;
    streakText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    // Target Expression Banner
    bannerContainer;
    bannerBg;
    badgeText;
    exprText;
    hintText;
    // 2x2 Area Grid
    gridContainer;
    gridFrameGfx;
    diagonalBeamGfx;
    holeOverlayGfx;
    holeWarningText;
    timesBadgeText;
    colHeaderBgs = [];
    colHeaderTexts = [];
    rowHeaderBgs = [];
    rowHeaderTexts = [];
    cellVisuals = [];
    // Tile Tray
    trayContainer;
    trayPanelGfx;
    trayTitleText;
    trayCompleteText;
    trayTiles = [];
    trayLockContainer;
    trayLockGfx;
    trayLockText;
    // Bottom Final Output Bar
    outputContainer;
    outputBg;
    outputTitleText;
    outputExprText;
    nextBtnContainer;
    nextBtnBg;
    nextBtnText;
    // Floating feedback callout
    toastText;
    toastTimer = 0;
    // Overlays (Title & Summary)
    titleOverlay;
    summaryOverlay;
    // Drag state
    activeDragTile = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // Bound listeners for cleanup
    onResizeBound;
    onKeyDownBound;
    constructor() {
      super({ key: "FoundryScene" });
    }
    preload() {
      this.load.image("blueprint_bg", "assets/backgrounds/blueprint_bg.png");
      this.load.image("cell_x2", "assets/sprites/cell_x2.png");
      this.load.image("cell_x", "assets/sprites/cell_x.png");
      this.load.image("cell_const", "assets/sprites/cell_const.png");
      this.load.image("cell_empty", "assets/sprites/cell_empty.png");
      this.load.image("cell_zero", "assets/sprites/cell_zero.png");
    }
    create() {
      this.screen = "title";
      this.phase = "grid";
      this.roundIndex = 0;
      this.endlessMode = false;
      this.score = 0;
      this.streak = 0;
      this.bestStreakRun = 0;
      this.perfectBuilds = 0;
      this.mistakesThisRound = 0;
      this.trayLockRemaining = 0;
      this.holeWarningTimer = 0;
      this.cancelEffectTimer = 0;
      this.roundAdvanceTimer = 0;
      this.simTime = 0;
      this.isPaused = false;
      this.sparks = [];
      this.selectedTileId = null;
      this.targetCellIndex = null;
      this.hoveredCellIndex = null;
      this.activeDragTile = null;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.dragMoved = false;
      this.sfx = new FoundrySound();
      void this.sfx.initBgm();
      void loadState("solar_foil_foundry_save", DEFAULT_SAVE).then((loaded) => {
        this.saveData = {
          schemaVersion: 1,
          highScore: Number.isFinite(loaded?.highScore) ? loaded.highScore : 0,
          bestStreak: Number.isFinite(loaded?.bestStreak) ? loaded.bestStreak : 0,
          totalBuilt: Number.isFinite(loaded?.totalBuilt) ? loaded.totalBuilt : 0
        };
        this.refreshHud();
      });
      this.ambientNodes = Array.from({ length: 18 }, (_, i) => ({
        xFrac: 0.08 + i * 37 % 85 / 100,
        yFrac: 0.12 + i * 53 % 78 / 100,
        phase: i * 0.7,
        speed: 1.2 + i % 4 * 0.4,
        radius: 2 + i % 3
      }));
      this.L = this.computeLayout(this.scale.width, this.scale.height);
      this.buildBackground();
      this.buildHud();
      this.buildBanner();
      this.buildGrid();
      this.buildTray();
      this.buildOutputBar();
      this.buildVfxLayer();
      this.buildTitleOverlay();
      this.buildSummaryOverlay();
      this.loadRound(0);
      this.setScreen("title");
      this.applyLayout();
      this.input.on("pointermove", (pointer) => {
        this.handleGlobalPointerMove(pointer);
      });
      this.input.on("pointerup", (pointer) => {
        this.handleGlobalPointerUp(pointer);
      });
      this.onKeyDownBound = (ev) => this.handleKeyDown(ev);
      window.addEventListener("keydown", this.onKeyDownBound);
      this.onResizeBound = (gameSize) => {
        if (!this.sys?.isActive()) return;
        this.L = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.onKeyDownBound) {
          window.removeEventListener("keydown", this.onKeyDownBound);
        }
        this.sfx?.dispose();
      });
      this.registerGameHandle();
    }
    registerGameHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const step = 1 / 60;
          let rem = Math.max(0, seconds);
          while (rem > 0) {
            const dt = Math.min(step, rem);
            scene.stepSimulation(dt);
            rem -= dt;
          }
        },
        pause() {
          scene.isPaused = true;
        },
        resume() {
          scene.isPaused = false;
        },
        startGame() {
          scene.startNewShift();
        },
        debugPlaceCorrectNext() {
          return scene.debugPlaceCorrectNext();
        },
        debugTriggerShortCircuit() {
          return scene.debugTriggerShortCircuit();
        },
        debugCompleteMerge() {
          return scene.debugCompleteMerge();
        }
      };
    }
    getStateSnapshot() {
      const filledCount = this.filledCells.filter((c) => c !== null).length;
      return {
        screen: this.screen,
        phase: this.phase,
        round: this.roundIndex + 1,
        totalRounds: this.endlessMode ? this.roundIndex + 1 : TOTAL_SHIFT_ROUNDS,
        endless: this.endlessMode,
        score: this.score,
        highScore: Math.max(this.saveData.highScore, this.score),
        lives: 3,
        streak: this.streak,
        multiplier: this.getMultiplier(),
        perfectBuilds: this.perfectBuilds,
        mistakesThisRound: this.mistakesThisRound,
        trayLocked: this.trayLockRemaining > 0,
        trayLockRemaining: Number(this.trayLockRemaining.toFixed(2)),
        filledCells: filledCount,
        currentExpression: this.problem.expression,
        problemType: this.problem.type,
        player: {
          x: Math.round(this.L.gridOriginX + this.L.cellSize),
          y: Math.round(this.L.gridOriginY + this.L.cellSize)
        }
      };
    }
    getMultiplier() {
      return Math.min(5, 1 + this.streak);
    }
    spriteKeyForKind(kind) {
      switch (kind) {
        case "x2":
          return "cell_x2";
        case "x":
          return "cell_x";
        case "const":
          return "cell_const";
        case "zero":
          return "cell_zero";
      }
    }
    colorHexForKind(kind) {
      switch (kind) {
        case "x2":
          return COLORS.cyanHex;
        case "x":
          return COLORS.amberHex;
        case "const":
          return COLORS.emeraldHex;
        case "zero":
          return COLORS.violetHex;
      }
    }
    colorNumForKind(kind) {
      switch (kind) {
        case "x2":
          return COLORS.cyan;
        case "x":
          return COLORS.amber;
        case "const":
          return COLORS.emerald;
        case "zero":
          return COLORS.violet;
      }
    }
    // =========================================================================
    // LAYOUT ENGINE (Responsive across 1280x720, 820x600, 844x390, 390x844)
    // =========================================================================
    computeLayout(w, h) {
      const safeW = Math.max(320, w);
      const safeH = Math.max(320, h);
      const isPortrait = safeH > safeW * 1.05;
      const isCompact = safeH < 480 || safeW < 640;
      const safePad = isCompact ? 10 : 18;
      const safeTop = isCompact ? 8 : 14;
      const hudH = isCompact ? 38 : 48;
      const bannerH = isCompact ? 50 : 66;
      const outputH = isCompact ? 52 : 70;
      const bannerY = safeTop + hudH + (isCompact ? 6 : 10);
      const outputY = safeH - safePad - outputH;
      const workTop = bannerY + bannerH + (isCompact ? 8 : 14);
      const workBottom = outputY - (isCompact ? 8 : 14);
      const workH = Math.max(140, workBottom - workTop);
      const workW = safeW - safePad * 2;
      if (!isPortrait) {
        const headerThickness = isCompact ? 38 : 54;
        const cellGap = isCompact ? 6 : 10;
        const leftZoneW = Math.min(workW * 0.48, workH + 40);
        const maxCellByH = Math.floor((workH - headerThickness - cellGap * 2 - 12) / 2);
        const maxCellByW = Math.floor((leftZoneW - headerThickness - cellGap * 2 - 12) / 2);
        const cellSize = import_phaser.default.Math.Clamp(Math.min(maxCellByH, maxCellByW), 56, 152);
        const totalGridW = headerThickness + cellSize * 2 + cellGap;
        const totalGridH = headerThickness + cellSize * 2 + cellGap;
        const trayW = import_phaser.default.Math.Clamp(workW - totalGridW - (isCompact ? 18 : 34), 210, 440);
        const trayH = Math.min(workH, Math.max(totalGridH, isCompact ? 170 : 280));
        const combinedW = totalGridW + (isCompact ? 18 : 34) + trayW;
        const startX = Math.floor((safeW - combinedW) / 2);
        const gridOriginX = startX + headerThickness;
        const gridOriginY = Math.floor(workTop + (workH - totalGridH) / 2 + headerThickness);
        const trayX = startX + totalGridW + (isCompact ? 18 : 34);
        const trayY = Math.floor(workTop + (workH - trayH) / 2);
        const wideTray = trayW > trayH * 1.45;
        return {
          w: safeW,
          h: safeH,
          isPortrait,
          isCompact,
          safeTop,
          safePad,
          hudH,
          bannerY,
          bannerH,
          outputY,
          outputH,
          cellSize,
          cellGap,
          headerThickness,
          gridOriginX,
          gridOriginY,
          trayX,
          trayY,
          trayW,
          trayH,
          trayCols: wideTray ? 3 : 2,
          trayRows: wideTray ? 2 : 3
        };
      } else {
        const headerThickness = 42;
        const cellGap = 8;
        const gridBudgetH = workH * 0.56;
        const maxCellByH = Math.floor((gridBudgetH - headerThickness - cellGap * 2 - 10) / 2);
        const maxCellByW = Math.floor((workW - headerThickness - cellGap * 2 - 16) / 2);
        const cellSize = import_phaser.default.Math.Clamp(Math.min(maxCellByH, maxCellByW), 62, 130);
        const totalGridW = headerThickness + cellSize * 2 + cellGap;
        const totalGridH = headerThickness + cellSize * 2 + cellGap;
        const gridOriginX = Math.floor((safeW - totalGridW) / 2 + headerThickness);
        const gridOriginY = Math.floor(workTop + headerThickness + 4);
        const trayY = gridOriginY + cellSize * 2 + cellGap + 14;
        const trayH = Math.max(118, workBottom - trayY);
        const trayW = Math.min(workW, 460);
        const trayX = Math.floor((safeW - trayW) / 2);
        return {
          w: safeW,
          h: safeH,
          isPortrait,
          isCompact,
          safeTop,
          safePad,
          hudH,
          bannerY,
          bannerH,
          outputY,
          outputH,
          cellSize,
          cellGap,
          headerThickness,
          gridOriginX,
          gridOriginY,
          trayX,
          trayY,
          trayW,
          trayH,
          trayCols: 3,
          trayRows: 2
        };
      }
    }
    // =========================================================================
    // BUILD SCENE OBJECTS
    // =========================================================================
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "blueprint_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.ambientGfx = this.add.graphics().setDepth(1);
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(20);
      this.hudBg = this.add.graphics();
      this.hudContainer.add(this.hudBg);
      this.roundText = this.add.text(0, 0, "ARRAY 1/10", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: COLORS.cyanHex
      }).setOrigin(0, 0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: COLORS.whiteHex
      }).setOrigin(0.5, 0.5);
      this.streakBg = this.add.graphics();
      this.streakText = this.add.text(0, 0, "STREAK 1\xD7", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.amberHex
      }).setOrigin(0.5, 0.5);
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "AUDIO ON", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: COLORS.cyanHex
      }).setOrigin(0.5, 0.5);
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtnContainer.setSize(96, 44);
      this.muteBtnContainer.setInteractive({ useHandCursor: true });
      this.muteBtnContainer.on("pointerdown", () => {
        this.sfx.toggleMute();
        this.sfx.playUiClick();
        this.refreshHud();
      });
      this.hudContainer.add([
        this.roundText,
        this.scoreText,
        this.streakBg,
        this.streakText,
        this.muteBtnContainer
      ]);
    }
    buildBanner() {
      this.bannerContainer = this.add.container(0, 0).setDepth(15);
      this.bannerBg = this.add.graphics();
      this.badgeText = this.add.text(0, 0, "STANDARD FOIL", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: COLORS.cyanHex
      }).setOrigin(0, 0.5);
      this.exprText = this.add.text(0, 0, "(x + 3)(x + 4)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#FFFFFF",
        stroke: "#07101E",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.hintText = this.add.text(0, 0, "Snap each term tile into the 2\xD72 area box.", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#CBD5E1"
      }).setOrigin(1, 0.5);
      this.bannerContainer.add([this.bannerBg, this.badgeText, this.exprText, this.hintText]);
    }
    buildGrid() {
      this.gridContainer = this.add.container(0, 0).setDepth(10);
      this.gridFrameGfx = this.add.graphics();
      this.diagonalBeamGfx = this.add.graphics();
      this.gridContainer.add([this.gridFrameGfx, this.diagonalBeamGfx]);
      this.timesBadgeText = this.add.text(0, 0, "\xD7", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: COLORS.cyanHex
      }).setOrigin(0.5, 0.5);
      this.gridContainer.add(this.timesBadgeText);
      this.colHeaderBgs = [];
      this.colHeaderTexts = [];
      this.rowHeaderBgs = [];
      this.rowHeaderTexts = [];
      for (let i = 0; i < 2; i++) {
        const cBg = this.add.graphics();
        const cTxt = this.add.text(0, 0, "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "22px",
          fontStyle: "bold",
          color: "#FFFFFF"
        }).setOrigin(0.5, 0.5);
        this.colHeaderBgs.push(cBg);
        this.colHeaderTexts.push(cTxt);
        this.gridContainer.add([cBg, cTxt]);
        const rBg = this.add.graphics();
        const rTxt = this.add.text(0, 0, "", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "22px",
          fontStyle: "bold",
          color: "#FFFFFF"
        }).setOrigin(0.5, 0.5);
        this.rowHeaderBgs.push(rBg);
        this.rowHeaderTexts.push(rTxt);
        this.gridContainer.add([rBg, rTxt]);
      }
      this.cellVisuals = [];
      for (let idx = 0; idx < 4; idx++) {
        const row = Math.floor(idx / 2);
        const col = idx % 2;
        const container = this.add.container(0, 0);
        const bgSprite = this.add.image(0, 0, "cell_empty").setOrigin(0.5, 0.5);
        const highlightGfx = this.add.graphics();
        const textPill = this.add.graphics();
        const label = this.add.text(0, 0, "?", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "24px",
          fontStyle: "bold",
          color: "#64748B",
          stroke: "#07101E",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, 0, 100, 100).setInteractive({ useHandCursor: true });
        hitZone.on("pointerover", () => {
          if (this.screen === "playing" && this.phase === "grid") {
            this.hoveredCellIndex = idx;
            this.redrawHeadersAndHighlights();
          }
        });
        hitZone.on("pointerout", () => {
          if (this.hoveredCellIndex === idx) {
            this.hoveredCellIndex = null;
            this.redrawHeadersAndHighlights();
          }
        });
        hitZone.on("pointerdown", () => {
          this.sfx.unlockAndStartBgm();
          this.handleCellTap(idx);
        });
        container.add([bgSprite, highlightGfx, textPill, label, hitZone]);
        this.gridContainer.add(container);
        this.cellVisuals.push({
          index: idx,
          row,
          col,
          container,
          bgSprite,
          highlightGfx,
          textPill,
          label,
          hitZone,
          x: 0,
          y: 0
        });
      }
      this.gridContainer.bringToTop(this.diagonalBeamGfx);
      this.holeOverlayGfx = this.add.graphics().setDepth(16);
      this.holeWarningText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#FFE4E6",
        backgroundColor: "#881337",
        padding: { x: 10, y: 6 },
        align: "center"
      }).setOrigin(0.5, 0.5).setDepth(17).setVisible(false);
    }
    buildTray() {
      this.trayContainer = this.add.container(0, 0).setDepth(14);
      this.trayPanelGfx = this.add.graphics();
      this.trayTitleText = this.add.text(0, 0, "SOLAR TILE TRAY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: COLORS.cyanHex
      }).setOrigin(0.5, 0.5);
      this.trayCompleteText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: COLORS.emeraldHex,
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.trayContainer.add([this.trayPanelGfx, this.trayTitleText, this.trayCompleteText]);
      this.trayLockContainer = this.add.container(0, 0).setDepth(28).setVisible(false);
      this.trayLockGfx = this.add.graphics();
      this.trayLockText = this.add.text(0, 0, "SHORT CIRCUIT! 1.5s", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#FFE4E6",
        stroke: "#4C0519",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.trayLockContainer.add([this.trayLockGfx, this.trayLockText]);
    }
    buildOutputBar() {
      this.outputContainer = this.add.container(0, 0).setDepth(15);
      this.outputBg = this.add.graphics();
      this.outputTitleText = this.add.text(0, 0, "EXPANDED SOLAR ARRAY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: COLORS.mutedHex
      }).setOrigin(0, 0.5);
      this.outputExprText = this.add.text(0, 0, "\u2014", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }).setOrigin(0.5, 0.5);
      this.nextBtnContainer = this.add.container(0, 0).setVisible(false);
      this.nextBtnBg = this.add.graphics();
      this.nextBtnText = this.add.text(0, 0, "NEXT ARRAY \u2192", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#07101E"
      }).setOrigin(0.5, 0.5);
      this.nextBtnContainer.add([this.nextBtnBg, this.nextBtnText]);
      this.nextBtnContainer.setSize(156, 44);
      this.nextBtnContainer.setInteractive({ useHandCursor: true });
      this.nextBtnContainer.on("pointerdown", () => {
        this.sfx.playUiClick();
        this.advanceToNextRound();
      });
      this.outputContainer.add([
        this.outputBg,
        this.outputTitleText,
        this.outputExprText,
        this.nextBtnContainer
      ]);
    }
    buildVfxLayer() {
      this.vfxGfx = this.add.graphics().setDepth(35);
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#FFFFFF",
        stroke: "#07101E",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(38).setVisible(false);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(50);
      const backdrop = this.add.graphics();
      backdrop.setName("titleBackdrop");
      const card = this.add.graphics();
      card.setName("titleCard");
      const kicker = this.add.text(0, -108, "ALGEBRA 1 \u2022 MODULAR SOLAR FABRICATOR", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: COLORS.cyanHex
      }).setOrigin(0.5, 0.5).setName("titleKicker");
      const title = this.add.text(0, -64, "SOLAR FOIL FOUNDRY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#FFFFFF",
        stroke: "#082F49",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5).setName("titleMain");
      const desc = this.add.text(
        0,
        -8,
        "Expand binomials into 2\xD72 solar area grids, merge diagonal x-terms,\nand master Difference of Squares & Perfect Squares.",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "16px",
          color: "#CBD5E1",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5, 0.5).setName("titleDesc");
      const legendContainer = this.add.container(0, 48).setName("titleLegend");
      const pills = [
        { text: "x\xB2  CORE", color: COLORS.cyan, hex: COLORS.cyanHex, x: -138 },
        { text: "x  CROSS-TERM", color: COLORS.amber, hex: COLORS.amberHex, x: 0 },
        { text: "const  CAP", color: COLORS.emerald, hex: COLORS.emeraldHex, x: 138 }
      ];
      for (const p of pills) {
        const g = this.add.graphics();
        g.fillStyle(726826, 0.95);
        g.lineStyle(2, p.color, 0.9);
        g.fillRoundedRect(p.x - 62, -16, 124, 32, 8);
        g.strokeRoundedRect(p.x - 62, -16, 124, 32, 8);
        const t = this.add.text(p.x, 0, p.text, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: p.hex
        }).setOrigin(0.5, 0.5);
        legendContainer.add([g, t]);
      }
      const btn = this.add.container(0, 114).setName("titleStartBtn");
      const btnBg = this.add.graphics();
      btnBg.fillStyle(COLORS.cyan, 1);
      btnBg.fillRoundedRect(-124, -26, 248, 52, 10);
      btnBg.lineStyle(2, 16777215, 0.7);
      btnBg.strokeRoundedRect(-124, -26, 248, 52, 10);
      const btnTxt = this.add.text(0, 0, "START FABRICATION", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#07101E"
      }).setOrigin(0.5, 0.5);
      btn.add([btnBg, btnTxt]);
      btn.setSize(248, 52);
      btn.setInteractive({ useHandCursor: true });
      btn.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        this.sfx.playUiClick();
        this.startNewShift();
      });
      this.titleOverlay.add([backdrop, card, kicker, title, desc, legendContainer, btn]);
    }
    buildSummaryOverlay() {
      this.summaryOverlay = this.add.container(0, 0).setDepth(55).setVisible(false);
      const backdrop = this.add.graphics().setName("sumBackdrop");
      const card = this.add.graphics().setName("sumCard");
      const kicker = this.add.text(0, -110, "SHIFT COMPLETE \u2022 ARRAY ONLINE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: COLORS.emeraldHex
      }).setOrigin(0.5, 0.5).setName("sumKicker");
      const title = this.add.text(0, -68, "SOLAR GRID POWERED", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "36px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }).setOrigin(0.5, 0.5).setName("sumTitle");
      const stats = this.add.text(0, 10, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#E2E8F0",
        align: "center",
        lineSpacing: 10
      }).setOrigin(0.5, 0.5).setName("sumStats");
      const endlessBtn = this.add.container(-96, 112).setName("sumEndlessBtn");
      const eBg = this.add.graphics();
      eBg.fillStyle(COLORS.amber, 1);
      eBg.fillRoundedRect(-86, -24, 172, 48, 10);
      const eTxt = this.add.text(0, 0, "ENDLESS SHIFT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#07101E"
      }).setOrigin(0.5, 0.5);
      endlessBtn.add([eBg, eTxt]);
      endlessBtn.setSize(172, 48);
      endlessBtn.setInteractive({ useHandCursor: true });
      endlessBtn.on("pointerdown", () => {
        this.sfx.playUiClick();
        this.startEndlessShift();
      });
      const replayBtn = this.add.container(96, 112).setName("sumReplayBtn");
      const rBg = this.add.graphics();
      rBg.fillStyle(COLORS.cyan, 1);
      rBg.fillRoundedRect(-86, -24, 172, 48, 10);
      const rTxt = this.add.text(0, 0, "NEW SHIFT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#07101E"
      }).setOrigin(0.5, 0.5);
      replayBtn.add([rBg, rTxt]);
      replayBtn.setSize(172, 48);
      replayBtn.setInteractive({ useHandCursor: true });
      replayBtn.on("pointerdown", () => {
        this.sfx.playUiClick();
        this.startNewShift();
      });
      this.summaryOverlay.add([backdrop, card, kicker, title, stats, endlessBtn, replayBtn]);
    }
    // =========================================================================
    // LAYOUT APPLICATION
    // =========================================================================
    applyLayout() {
      const L = this.L;
      this.bgImage.setPosition(L.w / 2, L.h / 2);
      const scaleX = L.w / this.bgImage.width;
      const scaleY = L.h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
      this.hudContainer.setPosition(0, 0);
      this.hudBg.clear();
      this.hudBg.fillStyle(COLORS.panelBg, 0.88);
      this.hudBg.lineStyle(1.5, COLORS.panelBorder, 0.9);
      this.hudBg.fillRoundedRect(L.safePad, L.safeTop, L.w - L.safePad * 2, L.hudH, 10);
      this.hudBg.strokeRoundedRect(L.safePad, L.safeTop, L.w - L.safePad * 2, L.hudH, 10);
      const hudCy = L.safeTop + L.hudH / 2;
      const hudFontSize = L.isCompact ? "13px" : "15px";
      this.roundText.setFontSize(hudFontSize).setPosition(L.safePad + 14, hudCy);
      this.scoreText.setFontSize(hudFontSize).setPosition(L.w * 0.42, hudCy);
      const streakX = L.w * 0.68;
      this.streakText.setFontSize(hudFontSize).setPosition(streakX, hudCy);
      this.redrawStreakPill();
      const muteW = L.isCompact ? 82 : 96;
      const muteH = Math.max(32, L.hudH - 8);
      this.muteBtnContainer.setPosition(L.w - L.safePad - muteW / 2 - 6, hudCy);
      this.muteBtnContainer.setSize(Math.max(44, muteW), Math.max(44, muteH));
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(1254978, 0.95);
      this.muteBtnBg.lineStyle(1.5, COLORS.cyan, 0.7);
      this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 8);
      this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 8);
      this.muteBtnText.setFontSize(L.isCompact ? "11px" : "13px");
      this.bannerContainer.setPosition(0, 0);
      this.bannerBg.clear();
      this.bannerBg.fillStyle(COLORS.panelBg, 0.86);
      this.bannerBg.lineStyle(1.5, this.getBadgeColor(), 0.75);
      this.bannerBg.fillRoundedRect(L.safePad, L.bannerY, L.w - L.safePad * 2, L.bannerH, 10);
      this.bannerBg.strokeRoundedRect(L.safePad, L.bannerY, L.w - L.safePad * 2, L.bannerH, 10);
      const banCy = L.bannerY + L.bannerH / 2;
      this.badgeText.setFontSize(L.isCompact ? "11px" : "13px").setPosition(L.safePad + 14, L.isCompact ? banCy : banCy - 10);
      this.exprText.setFontSize(L.isCompact ? "22px" : "30px").setPosition(L.isPortrait ? L.w * 0.56 : L.w * 0.44, banCy);
      if (L.isPortrait || L.w < 700) {
        this.hintText.setVisible(false);
      } else {
        this.hintText.setVisible(true).setFontSize(L.isCompact ? "12px" : "14px").setPosition(L.w - L.safePad - 14, banCy);
      }
      this.layoutGrid();
      this.layoutTray();
      this.outputContainer.setPosition(0, 0);
      this.outputBg.clear();
      this.outputBg.fillStyle(COLORS.panelBg, 0.92);
      this.outputBg.lineStyle(
        2,
        this.phase === "merge" ? COLORS.amber : this.phase === "celebrating" ? COLORS.emerald : COLORS.panelBorder,
        0.9
      );
      this.outputBg.fillRoundedRect(L.safePad, L.outputY, L.w - L.safePad * 2, L.outputH, 10);
      this.outputBg.strokeRoundedRect(L.safePad, L.outputY, L.w - L.safePad * 2, L.outputH, 10);
      const outCy = L.outputY + L.outputH / 2;
      this.outputTitleText.setFontSize(L.isCompact ? "10px" : "12px").setPosition(L.safePad + 14, outCy).setVisible(!L.isPortrait && L.w >= 680);
      const exprX = this.phase === "celebrating" ? L.w * 0.44 : L.w * 0.52;
      this.outputExprText.setFontSize(L.isCompact ? "20px" : "26px").setPosition(exprX, outCy);
      const nextW = L.isCompact ? 132 : 156;
      const nextH = Math.max(36, L.outputH - 14);
      this.nextBtnContainer.setPosition(L.w - L.safePad - nextW / 2 - 10, outCy);
      this.nextBtnContainer.setSize(Math.max(44, nextW), Math.max(44, nextH));
      this.nextBtnBg.clear();
      this.nextBtnBg.fillStyle(COLORS.emerald, 1);
      this.nextBtnBg.fillRoundedRect(-nextW / 2, -nextH / 2, nextW, nextH, 8);
      this.nextBtnText.setFontSize(L.isCompact ? "14px" : "16px");
      this.toastText.setPosition(L.w / 2, L.bannerY + L.bannerH + 18);
      this.layoutOverlays();
    }
    layoutGrid() {
      const L = this.L;
      const cs = L.cellSize;
      const gap = L.cellGap;
      const ht = L.headerThickness;
      const frameX = L.gridOriginX - ht - 8;
      const frameY = L.gridOriginY - ht - 8;
      const frameW = ht + cs * 2 + gap + 16;
      const frameH = ht + cs * 2 + gap + 16;
      this.gridFrameGfx.clear();
      this.gridFrameGfx.fillStyle(COLORS.panelBg, 0.8);
      this.gridFrameGfx.lineStyle(2, COLORS.panelBorder, 0.9);
      this.gridFrameGfx.fillRoundedRect(frameX, frameY, frameW, frameH, 12);
      this.gridFrameGfx.strokeRoundedRect(frameX, frameY, frameW, frameH, 12);
      this.timesBadgeText.setFontSize(L.isCompact ? "20px" : "26px").setPosition(L.gridOriginX - ht / 2, L.gridOriginY - ht / 2);
      for (let idx = 0; idx < 4; idx++) {
        const cv = this.cellVisuals[idx];
        const cx = L.gridOriginX + cv.col * (cs + gap) + cs / 2;
        const cy = L.gridOriginY + cv.row * (cs + gap) + cs / 2;
        cv.x = cx;
        cv.y = cy;
        cv.container.setPosition(cx, cy);
        cv.bgSprite.setDisplaySize(cs, cs);
        cv.hitZone.setSize(cs, cs);
        cv.label.setFontSize(L.isCompact ? "18px" : cs > 110 ? "26px" : "22px");
        this.redrawCellVisual(idx);
      }
      this.redrawHeadersAndHighlights();
      this.redrawDiagonalBeam();
    }
    layoutTray() {
      const L = this.L;
      const headerH = L.isCompact ? 24 : 32;
      this.trayPanelGfx.clear();
      this.trayPanelGfx.fillStyle(COLORS.panelBg, 0.86);
      this.trayPanelGfx.lineStyle(
        2,
        this.phase === "merge" ? COLORS.amber : COLORS.panelBorder,
        0.9
      );
      this.trayPanelGfx.fillRoundedRect(L.trayX, L.trayY, L.trayW, L.trayH, 12);
      this.trayPanelGfx.strokeRoundedRect(L.trayX, L.trayY, L.trayW, L.trayH, 12);
      this.trayTitleText.setFontSize(L.isCompact ? "11px" : "13px").setPosition(L.trayX + L.trayW / 2, L.trayY + headerH / 2 + 2);
      this.trayCompleteText.setFontSize(L.isCompact ? "15px" : "20px").setPosition(L.trayX + L.trayW / 2, L.trayY + headerH + (L.trayH - headerH) / 2);
      const isMerge = this.phase === "merge";
      const cols = isMerge ? 2 : L.trayCols;
      const rows = isMerge ? 2 : L.trayRows;
      const padX = L.isCompact ? 10 : 16;
      const padY = L.isCompact ? 8 : 12;
      const tileGap = L.isCompact ? 8 : 12;
      const availW = L.trayW - padX * 2 - tileGap * (cols - 1);
      const availH = L.trayH - headerH - padY * 2 - tileGap * (rows - 1);
      const tileW = Math.max(44, Math.floor(availW / cols));
      const tileH = Math.max(44, Math.floor(availH / rows));
      const spriteSide = Math.min(tileW, tileH) * 0.94;
      this.trayTiles.forEach((tv, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const tx = L.trayX + padX + c * (tileW + tileGap) + tileW / 2;
        const ty = L.trayY + headerH + padY + r * (tileH + tileGap) + tileH / 2;
        tv.homeX = tx;
        tv.homeY = ty;
        tv.width = tileW;
        tv.height = tileH;
        if (!tv.isDragging) {
          tv.container.setPosition(tx, ty);
        }
        tv.container.setSize(tileW, tileH);
        tv.sprite.setDisplaySize(spriteSide, spriteSide);
        const fontSize = isMerge ? L.isCompact ? "15px" : "19px" : L.isCompact ? "16px" : "22px";
        tv.label.setFontSize(fontSize);
        this.redrawTrayTile(tv);
      });
      this.trayLockContainer.setPosition(L.trayX + L.trayW / 2, L.trayY + L.trayH / 2);
      this.redrawTrayLock();
    }
    layoutOverlays() {
      const L = this.L;
      const cx = L.w / 2;
      const cy = L.h / 2;
      this.titleOverlay.setPosition(cx, cy);
      const tBackdrop = this.titleOverlay.getByName("titleBackdrop");
      tBackdrop.clear();
      tBackdrop.fillStyle(264982, 0.72);
      tBackdrop.fillRect(-L.w / 2, -L.h / 2, L.w, L.h);
      const cardW = Math.min(540, L.w - 32);
      const cardH = Math.min(320, L.h - 32);
      const tCard = this.titleOverlay.getByName("titleCard");
      tCard.clear();
      tCard.fillStyle(726826, 0.96);
      tCard.lineStyle(2.5, COLORS.cyan, 0.9);
      tCard.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      tCard.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      const scaleFactor = Math.min(1, (L.w - 40) / 540, (L.h - 40) / 330);
      this.titleOverlay.setScale(1);
      const childrenToScale = ["titleKicker", "titleMain", "titleDesc", "titleLegend", "titleStartBtn"];
      for (const name of childrenToScale) {
        const obj = this.titleOverlay.getByName(name);
        if (obj) {
          obj.setScale(scaleFactor);
        }
      }
      const kicker = this.titleOverlay.getByName("titleKicker");
      const title = this.titleOverlay.getByName("titleMain");
      const desc = this.titleOverlay.getByName("titleDesc");
      const legend = this.titleOverlay.getByName("titleLegend");
      const startBtn = this.titleOverlay.getByName("titleStartBtn");
      kicker.setY(-cardH * 0.36);
      title.setY(-cardH * 0.2);
      desc.setY(-cardH * 0.01);
      legend.setY(cardH * 0.16);
      startBtn.setY(cardH * 0.36);
      this.summaryOverlay.setPosition(cx, cy);
      const sBackdrop = this.summaryOverlay.getByName("sumBackdrop");
      sBackdrop.clear();
      sBackdrop.fillStyle(264982, 0.78);
      sBackdrop.fillRect(-L.w / 2, -L.h / 2, L.w, L.h);
      const sCardW = Math.min(480, L.w - 32);
      const sCardH = Math.min(310, L.h - 32);
      const sCard = this.summaryOverlay.getByName("sumCard");
      sCard.clear();
      sCard.fillStyle(726826, 0.97);
      sCard.lineStyle(2.5, COLORS.emerald, 0.9);
      sCard.fillRoundedRect(-sCardW / 2, -sCardH / 2, sCardW, sCardH, 16);
      sCard.strokeRoundedRect(-sCardW / 2, -sCardH / 2, sCardW, sCardH, 16);
      const sumScale = Math.min(1, (L.w - 40) / 480, (L.h - 40) / 320);
      ["sumKicker", "sumTitle", "sumStats", "sumEndlessBtn", "sumReplayBtn"].forEach((name) => {
        const obj = this.summaryOverlay.getByName(name);
        if (obj) obj.setScale(sumScale);
      });
      this.summaryOverlay.getByName("sumKicker").setY(-sCardH * 0.36);
      this.summaryOverlay.getByName("sumTitle").setY(-sCardH * 0.21);
      this.summaryOverlay.getByName("sumStats").setY(sCardH * 0.04);
      this.summaryOverlay.getByName("sumEndlessBtn").setPosition(-sCardW * 0.21, sCardH * 0.36);
      this.summaryOverlay.getByName("sumReplayBtn").setPosition(sCardW * 0.21, sCardH * 0.36);
    }
    // =========================================================================
    // GAME FLOW & ROUND MANAGEMENT
    // =========================================================================
    setScreen(next) {
      this.screen = next;
      this.titleOverlay.setVisible(next === "title");
      this.summaryOverlay.setVisible(next === "gameover");
      if (next === "gameover") {
        const statsText = this.summaryOverlay.getByName("sumStats");
        const high = Math.max(this.saveData.highScore, this.score);
        statsText.setText(
          `FINAL SCORE:  ${this.score}
HIGH SCORE:   ${high}
PERFECT BUILDS: ${this.perfectBuilds} / ${TOTAL_SHIFT_ROUNDS}
BEST STREAK:  ${this.bestStreakRun}\xD7`
        );
      }
    }
    startNewShift() {
      this.endlessMode = false;
      this.roundIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.bestStreakRun = 1;
      this.perfectBuilds = 0;
      this.setScreen("playing");
      this.loadRound(0);
    }
    startEndlessShift() {
      this.endlessMode = true;
      this.roundIndex = TOTAL_SHIFT_ROUNDS;
      this.setScreen("playing");
      this.loadRound(this.roundIndex);
    }
    loadRound(idx) {
      this.roundIndex = idx;
      this.problem = getProblemForRound(idx);
      this.phase = "grid";
      this.filledCells = [null, null, null, null];
      this.mistakesThisRound = 0;
      this.trayLockRemaining = 0;
      this.holeWarningTimer = 0;
      this.cancelEffectTimer = 0;
      this.roundAdvanceTimer = 0;
      this.selectedTileId = null;
      this.targetCellIndex = 0;
      this.hoveredCellIndex = null;
      this.activeDragTile = null;
      this.holeOverlayGfx.clear();
      this.holeWarningText.setVisible(false);
      this.trayCompleteText.setVisible(false);
      this.nextBtnContainer.setVisible(false);
      this.trayLockContainer.setVisible(false);
      this.trayOptions = buildGridTrayOptions(this.problem, idx + 1);
      this.rebuildTrayVisuals();
      this.refreshBannerAndOutput();
      this.refreshHud();
      this.applyLayout();
    }
    getBadgeColor() {
      switch (this.problem.type) {
        case "standard":
          return COLORS.cyan;
        case "leading_coeff":
          return COLORS.amber;
        case "diff_squares":
          return COLORS.violet;
        case "perfect_square":
          return COLORS.emerald;
      }
    }
    getBadgeColorHex() {
      switch (this.problem.type) {
        case "standard":
          return COLORS.cyanHex;
        case "leading_coeff":
          return COLORS.amberHex;
        case "diff_squares":
          return COLORS.violetHex;
        case "perfect_square":
          return COLORS.emeraldHex;
      }
    }
    refreshHud() {
      const roundLabel = this.endlessMode ? `ENDLESS #${this.roundIndex + 1}` : `ARRAY ${Math.min(this.roundIndex + 1, TOTAL_SHIFT_ROUNDS)}/${TOTAL_SHIFT_ROUNDS}`;
      this.roundText.setText(roundLabel);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.streakText.setText(`STREAK ${this.getMultiplier()}\xD7`);
      this.muteBtnText.setText(this.sfx.isMuted() ? "MUTED" : "AUDIO ON");
      this.muteBtnText.setColor(this.sfx.isMuted() ? COLORS.mutedHex : COLORS.cyanHex);
      this.redrawStreakPill();
    }
    redrawStreakPill() {
      const mult = this.getMultiplier();
      const color = mult >= 4 ? COLORS.emerald : mult >= 2 ? COLORS.amber : COLORS.panelBorder;
      const textHex = mult >= 4 ? COLORS.emeraldHex : mult >= 2 ? COLORS.amberHex : COLORS.whiteHex;
      this.streakText.setColor(textHex);
      this.streakBg.clear();
      const w = this.L.isCompact ? 94 : 112;
      const h = this.L.isCompact ? 26 : 30;
      const x = this.streakText.x - w / 2;
      const y = this.streakText.y - h / 2;
      this.streakBg.fillStyle(726826, 0.9);
      this.streakBg.lineStyle(1.5, color, 0.95);
      this.streakBg.fillRoundedRect(x, y, w, h, 8);
      this.streakBg.strokeRoundedRect(x, y, w, h, 8);
    }
    refreshBannerAndOutput() {
      this.badgeText.setText(this.problem.badge).setColor(this.getBadgeColorHex());
      this.exprText.setText(this.problem.expression);
      if (this.phase === "grid") {
        this.hintText.setText(this.problem.hint);
        this.trayTitleText.setText("SOLAR TILE TRAY \u2014 TAP OR DRAG").setColor(COLORS.cyanHex);
        const x2Str = this.filledCells[0] ? formatTerm(this.filledCells[0], false) : "[ x\xB2 ]";
        const midStr = "[ ?x ]";
        const constStr = this.filledCells[3] ? formatTerm(this.filledCells[3], true) : "+ [ c ]";
        this.outputExprText.setText(`${x2Str}  +  ${midStr}  ${constStr.startsWith("-") ? constStr : constStr}`).setColor("#94A3B8");
        this.outputTitleText.setText("EXPANDED OUTPUT");
      } else if (this.phase === "merge") {
        const c01 = formatTerm(this.problem.cells[1], false);
        const c10 = formatTerm(this.problem.cells[2], true);
        this.hintText.setText(`Combine diagonal x-terms: (${c01}) ${c10.startsWith("-") ? c10 : "+ " + c10.slice(1)}`);
        this.trayTitleText.setText("MERGE DIAGONAL x-TERMS").setColor(COLORS.amberHex);
        const x2Str = formatTerm(this.problem.cells[0], false);
        const cStr = formatTerm(this.problem.cells[3], true);
        const cDisplay = cStr.startsWith("-") ? `- ${cStr.slice(1)}` : `+ ${cStr.slice(1)}`;
        this.outputExprText.setText(`${x2Str}   [  ?  ]   ${cDisplay}`).setColor(COLORS.amberHex);
        this.outputTitleText.setText("SELECT MERGED MIDDLE");
      } else {
        const finalStr = formatFinalPolynomial(
          this.problem.cells[0],
          this.problem.mergedMiddle,
          this.problem.cells[3]
        );
        this.hintText.setText(
          this.problem.mergedMiddle.coeff === 0 ? "Difference of Squares: opposite cross-terms canceled to 0!" : "Solar array locked and energized!"
        );
        this.trayTitleText.setText("ARRAY ENERGIZED!").setColor(COLORS.emeraldHex);
        this.outputExprText.setText(`${this.problem.expression}  =  ${finalStr}`).setColor(COLORS.emeraldHex);
        this.outputTitleText.setText("COMPLETE");
      }
    }
    redrawHeadersAndHighlights() {
      const L = this.L;
      const cs = L.cellSize;
      const gap = L.cellGap;
      const ht = L.headerThickness;
      const activeIdx = this.hoveredCellIndex ?? this.targetCellIndex;
      const activeRow = activeIdx !== null ? Math.floor(activeIdx / 2) : -1;
      const activeCol = activeIdx !== null ? activeIdx % 2 : -1;
      for (let c = 0; c < 2; c++) {
        const hx = L.gridOriginX + c * (cs + gap) + cs / 2;
        const hy = L.gridOriginY - ht / 2 - 2;
        const isLit = this.phase === "grid" && activeCol === c;
        const term = this.problem.topTerms[c];
        const accent = term.degree === 1 ? COLORS.cyan : COLORS.emerald;
        this.colHeaderBgs[c].clear();
        this.colHeaderBgs[c].fillStyle(isLit ? 1455191 : 793392, 0.95);
        this.colHeaderBgs[c].lineStyle(isLit ? 2.5 : 1.5, isLit ? accent : COLORS.panelBorder, 0.95);
        this.colHeaderBgs[c].fillRoundedRect(hx - cs / 2 + 4, hy - ht / 2 + 4, cs - 8, ht - 8, 8);
        this.colHeaderBgs[c].strokeRoundedRect(hx - cs / 2 + 4, hy - ht / 2 + 4, cs - 8, ht - 8, 8);
        this.colHeaderTexts[c].setText(formatTerm(term, c === 1)).setFontSize(L.isCompact ? "17px" : "22px").setColor(isLit ? "#FFFFFF" : "#CBD5E1").setPosition(hx, hy);
      }
      for (let r = 0; r < 2; r++) {
        const hx = L.gridOriginX - ht / 2 - 2;
        const hy = L.gridOriginY + r * (cs + gap) + cs / 2;
        const isLit = this.phase === "grid" && activeRow === r;
        const term = this.problem.leftTerms[r];
        const accent = term.degree === 1 ? COLORS.cyan : COLORS.emerald;
        this.rowHeaderBgs[r].clear();
        this.rowHeaderBgs[r].fillStyle(isLit ? 1455191 : 793392, 0.95);
        this.rowHeaderBgs[r].lineStyle(isLit ? 2.5 : 1.5, isLit ? accent : COLORS.panelBorder, 0.95);
        this.rowHeaderBgs[r].fillRoundedRect(hx - ht / 2 + 4, hy - cs / 2 + 4, ht - 8, cs - 8, 8);
        this.rowHeaderBgs[r].strokeRoundedRect(hx - ht / 2 + 4, hy - cs / 2 + 4, ht - 8, cs - 8, 8);
        this.rowHeaderTexts[r].setText(formatTerm(term, r === 1)).setFontSize(L.isCompact ? "17px" : "22px").setColor(isLit ? "#FFFFFF" : "#CBD5E1").setPosition(hx, hy);
      }
      for (let i = 0; i < 4; i++) {
        this.redrawCellVisual(i);
      }
    }
    redrawCellVisual(idx) {
      const cv = this.cellVisuals[idx];
      const cs = this.L.cellSize;
      const filled = this.filledCells[idx];
      cv.highlightGfx.clear();
      cv.textPill.clear();
      if (filled) {
        const kind = filled.degree === 2 ? "x2" : filled.degree === 1 ? "x" : "const";
        cv.bgSprite.setTexture(this.spriteKeyForKind(kind));
        cv.bgSprite.setDisplaySize(cs, cs);
        const pillW = cs * 0.72;
        const pillH = cs * 0.38;
        cv.textPill.fillStyle(397343, 0.76);
        cv.textPill.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 8);
        cv.label.setText(formatTerm(filled, false)).setColor("#FFFFFF");
        if (this.phase === "merge" && (idx === 1 || idx === 2)) {
          const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 6);
          cv.highlightGfx.lineStyle(3.5, COLORS.amber, pulse);
          cv.highlightGfx.strokeRoundedRect(-cs / 2 + 2, -cs / 2 + 2, cs - 4, cs - 4, 10);
        }
      } else {
        cv.bgSprite.setTexture("cell_empty");
        cv.bgSprite.setDisplaySize(cs, cs);
        const isHovered = this.hoveredCellIndex === idx;
        const isTargeted = this.targetCellIndex === idx;
        if (this.phase === "grid" && (isHovered || isTargeted)) {
          const pulse = 0.6 + 0.4 * Math.sin(this.simTime * 5);
          cv.highlightGfx.lineStyle(isHovered ? 3.5 : 2.5, COLORS.cyan, isHovered ? 1 : pulse);
          cv.highlightGfx.strokeRoundedRect(-cs / 2 + 2, -cs / 2 + 2, cs - 4, cs - 4, 10);
          cv.label.setText("?").setColor(COLORS.cyanHex);
        } else {
          cv.label.setText("?").setColor("#475569");
        }
      }
    }
    redrawDiagonalBeam() {
      this.diagonalBeamGfx.clear();
      if (this.phase !== "merge" && this.cancelEffectTimer <= 0) return;
      const c1 = this.cellVisuals[1];
      const c2 = this.cellVisuals[2];
      const isCancel = this.cancelEffectTimer > 0;
      const color = isCancel ? COLORS.violet : COLORS.amber;
      const alpha = isCancel ? Math.min(1, this.cancelEffectTimer * 2) : 0.65 + 0.3 * Math.sin(this.simTime * 7);
      this.diagonalBeamGfx.lineStyle(8, color, alpha * 0.28);
      this.diagonalBeamGfx.beginPath();
      this.diagonalBeamGfx.moveTo(c1.x, c1.y);
      this.diagonalBeamGfx.lineTo(c2.x, c2.y);
      this.diagonalBeamGfx.strokePath();
      this.diagonalBeamGfx.lineStyle(3, isCancel ? 16777215 : color, alpha);
      this.diagonalBeamGfx.beginPath();
      this.diagonalBeamGfx.moveTo(c1.x, c1.y);
      this.diagonalBeamGfx.lineTo(c2.x, c2.y);
      this.diagonalBeamGfx.strokePath();
      const mx = (c1.x + c2.x) / 2;
      const my = (c1.y + c2.y) / 2;
      this.diagonalBeamGfx.fillStyle(color, alpha * 0.9);
      this.diagonalBeamGfx.fillCircle(mx, my, isCancel ? 14 : 7);
      this.diagonalBeamGfx.lineStyle(2, 16777215, alpha);
      this.diagonalBeamGfx.strokeCircle(mx, my, isCancel ? 22 : 11);
    }
    // =========================================================================
    // TRAY VISUALS & DRAG/TAP INTERACTION
    // =========================================================================
    rebuildTrayVisuals() {
      for (const tv of this.trayTiles) {
        tv.container.destroy();
      }
      this.trayTiles = [];
      for (const opt of this.trayOptions) {
        const container = this.add.container(0, 0).setDepth(22);
        const sprite = this.add.image(0, 0, this.spriteKeyForKind(opt.kind)).setOrigin(0.5, 0.5);
        const borderGfx = this.add.graphics();
        const textPill = this.add.graphics();
        const label = this.add.text(0, 0, opt.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "20px",
          fontStyle: "bold",
          color: "#FFFFFF",
          stroke: "#07101E",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5);
        container.add([sprite, borderGfx, textPill, label]);
        container.setSize(100, 100);
        container.setInteractive({ useHandCursor: true });
        const tv = {
          option: opt,
          container,
          sprite,
          borderGfx,
          textPill,
          label,
          homeX: 0,
          homeY: 0,
          width: 100,
          height: 100,
          isDragging: false
        };
        container.on("pointerdown", (pointer) => {
          this.sfx.unlockAndStartBgm();
          this.handleTrayTilePointerDown(tv, pointer);
        });
        this.trayTiles.push(tv);
      }
    }
    redrawTrayTile(tv) {
      tv.borderGfx.clear();
      tv.textPill.clear();
      if (tv.option.used) {
        tv.container.setAlpha(0.2);
        tv.container.disableInteractive();
        return;
      }
      tv.container.setAlpha(1);
      const pillW = Math.min(tv.width * 0.88, Math.max(54, tv.label.width + 18));
      const pillH = Math.min(tv.height * 0.52, 34);
      tv.textPill.fillStyle(397343, 0.82);
      tv.textPill.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 7);
      const isSelected = this.selectedTileId === tv.option.id;
      if (isSelected) {
        const sideW = tv.sprite.displayWidth;
        const sideH = tv.sprite.displayHeight;
        tv.borderGfx.lineStyle(3.5, 16777215, 1);
        tv.borderGfx.strokeRoundedRect(-sideW / 2 - 2, -sideH / 2 - 2, sideW + 4, sideH + 4, 10);
      }
    }
    handleTrayTilePointerDown(tv, pointer) {
      if (this.screen !== "playing" || this.trayLockRemaining > 0 || tv.option.used) return;
      if (this.phase === "celebrating") return;
      if (this.phase === "merge") {
        this.evaluateMergeChoice(tv.option, tv.container.x, tv.container.y);
        return;
      }
      this.activeDragTile = tv;
      tv.isDragging = true;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.dragMoved = false;
      tv.container.setDepth(40);
      tv.container.setScale(1.08);
    }
    handleGlobalPointerMove(pointer) {
      if (!this.activeDragTile) return;
      const tv = this.activeDragTile;
      const dist = import_phaser.default.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
      if (dist > 8) {
        this.dragMoved = true;
      }
      if (this.dragMoved) {
        tv.container.setPosition(pointer.x, pointer.y);
        const hitIdx = this.findCellUnderPoint(pointer.x, pointer.y);
        if (hitIdx !== this.hoveredCellIndex) {
          this.hoveredCellIndex = hitIdx;
          this.redrawHeadersAndHighlights();
        }
      }
    }
    handleGlobalPointerUp(pointer) {
      if (!this.activeDragTile) return;
      const tv = this.activeDragTile;
      this.activeDragTile = null;
      tv.isDragging = false;
      tv.container.setDepth(22);
      tv.container.setScale(1);
      if (this.dragMoved) {
        const dropIdx = this.findCellUnderPoint(pointer.x, pointer.y);
        this.hoveredCellIndex = null;
        if (dropIdx !== null && this.filledCells[dropIdx] === null) {
          this.tryPlaceTileInCell(tv, dropIdx);
        } else {
          this.snapTileHome(tv);
        }
        this.redrawHeadersAndHighlights();
        return;
      }
      if (this.targetCellIndex !== null && this.filledCells[this.targetCellIndex] === null) {
        this.tryPlaceTileInCell(tv, this.targetCellIndex);
      } else {
        this.selectedTileId = this.selectedTileId === tv.option.id ? null : tv.option.id;
        this.sfx.playUiClick();
        this.trayTiles.forEach((t) => this.redrawTrayTile(t));
      }
    }
    handleCellTap(cellIdx) {
      if (this.screen !== "playing" || this.phase !== "grid" || this.trayLockRemaining > 0) return;
      if (this.filledCells[cellIdx] !== null) return;
      if (this.selectedTileId) {
        const tv = this.trayTiles.find((t) => t.option.id === this.selectedTileId && !t.option.used);
        if (tv) {
          this.tryPlaceTileInCell(tv, cellIdx);
          return;
        }
      }
      this.targetCellIndex = cellIdx;
      this.sfx.playUiClick();
      this.redrawHeadersAndHighlights();
    }
    findCellUnderPoint(px, py) {
      const half = this.L.cellSize * 0.56;
      for (const cv of this.cellVisuals) {
        if (Math.abs(px - cv.x) <= half && Math.abs(py - cv.y) <= half) {
          return cv.index;
        }
      }
      return null;
    }
    snapTileHome(tv) {
      this.tweens.add({
        targets: tv.container,
        x: tv.homeX,
        y: tv.homeY,
        duration: 150,
        ease: "Back.easeOut"
      });
    }
    // =========================================================================
    // GAMEPLAY EVALUATION (GRID PLACEMENT, MERGE, SPECIAL PRODUCTS)
    // =========================================================================
    tryPlaceTileInCell(tv, cellIdx) {
      const expected = this.problem.cells[cellIdx];
      const cv = this.cellVisuals[cellIdx];
      if (termsEqual(tv.option.term, expected)) {
        this.filledCells[cellIdx] = { ...expected };
        tv.option.used = true;
        this.selectedTileId = null;
        this.redrawTrayTile(tv);
        tv.container.setPosition(tv.homeX, tv.homeY);
        const pts = 50 * this.getMultiplier();
        this.score += pts;
        this.sfx.playSnap(this.getMultiplier());
        this.redrawCellVisual(cellIdx);
        cv.container.setScale(1.14);
        this.tweens.add({
          targets: cv.container,
          scaleX: 1,
          scaleY: 1,
          duration: 200,
          ease: "Back.easeOut"
        });
        this.spawnSparks(cv.x, cv.y, this.colorNumForKind(tv.option.kind), 18);
        this.showToast(`+${pts}  LOCKED!`, this.colorHexForKind(tv.option.kind));
        const nextEmpty = this.filledCells.findIndex((c) => c === null);
        this.targetCellIndex = nextEmpty === -1 ? null : nextEmpty;
        this.redrawHeadersAndHighlights();
        this.refreshHud();
        this.refreshBannerAndOutput();
        if (nextEmpty === -1) {
          this.enterMergePhase();
        }
      } else {
        this.snapTileHome(tv);
        this.selectedTileId = null;
        this.trayTiles.forEach((t) => this.redrawTrayTile(t));
        this.triggerShortCircuit(cv.x, cv.y, false);
      }
    }
    enterMergePhase() {
      this.phase = "merge";
      this.targetCellIndex = null;
      this.hoveredCellIndex = null;
      this.selectedTileId = null;
      this.trayOptions = buildMergeTrayOptions(this.problem, this.roundIndex + 3);
      this.rebuildTrayVisuals();
      this.refreshBannerAndOutput();
      this.applyLayout();
      this.showToast("2\xD72 GRID LOCKED \u2014 MERGE DIAGONAL x-TERMS!", COLORS.amberHex);
    }
    evaluateMergeChoice(opt, fxX, fxY) {
      const correct = this.problem.mergedMiddle;
      const isCorrect = opt.term.coeff === correct.coeff;
      if (isCorrect) {
        const c1 = this.cellVisuals[1];
        const c2 = this.cellVisuals[2];
        const midX = (c1.x + c2.x) / 2;
        const midY = (c1.y + c2.y) / 2;
        if (correct.coeff === 0) {
          this.sfx.playCancel();
          this.cancelEffectTimer = 1.2;
          this.spawnSparks(midX, midY, COLORS.violet, 30);
          this.spawnSparks(midX, midY, 16777215, 14);
          this.showToast("PHASE CANCELED!  +ab - ab = 0", COLORS.violetHex);
        } else {
          this.sfx.playMerge();
          this.spawnSparks(midX, midY, COLORS.amber, 24);
          this.showToast(`MERGED ${formatTerm(correct, true)}!`, COLORS.amberHex);
        }
        this.completeRound();
      } else {
        const isHoleTrap = Boolean(opt.isOmitTrap && this.problem.type === "perfect_square");
        this.triggerShortCircuit(fxX, fxY, isHoleTrap);
      }
    }
    triggerShortCircuit(x, y, isHoleTrap) {
      this.mistakesThisRound++;
      this.streak = 0;
      this.trayLockRemaining = TRAY_LOCK_DURATION;
      if (isHoleTrap) {
        this.sfx.playHoleWarning();
        this.sfx.playShortCircuit();
        this.holeWarningTimer = 2.4;
        this.showToast("GAPING HOLE! (a \xB1 b)\xB2 needs the 2ab cross-term!", COLORS.redHex);
        const c1 = this.cellVisuals[1];
        const c2 = this.cellVisuals[2];
        this.spawnSparks((c1.x + c2.x) / 2, (c1.y + c2.y) / 2, COLORS.red, 34);
      } else {
        this.sfx.playShortCircuit();
        this.showToast("SHORT CIRCUIT! TRAY LOCKED 1.5s", COLORS.redHex);
        this.spawnSparks(x, y, COLORS.red, 26);
        this.spawnSparks(x, y, COLORS.amber, 14);
      }
      this.cameras.main.shake(170, 6e-3);
      this.trayLockContainer.setVisible(true);
      this.redrawTrayLock();
      this.refreshHud();
    }
    completeRound() {
      this.phase = "celebrating";
      this.holeWarningTimer = 0;
      this.holeOverlayGfx.clear();
      this.holeWarningText.setVisible(false);
      const wasPerfect = this.mistakesThisRound === 0;
      if (wasPerfect) {
        this.streak++;
        this.perfectBuilds++;
        this.bestStreakRun = Math.max(this.bestStreakRun, this.getMultiplier());
      }
      const roundBonus = (wasPerfect ? 200 : 100) * this.getMultiplier();
      this.score += roundBonus;
      const newHigh = Math.max(this.saveData.highScore, this.score);
      const newBestStreak = Math.max(this.saveData.bestStreak, this.getMultiplier());
      this.saveData = {
        schemaVersion: 1,
        highScore: newHigh,
        bestStreak: newBestStreak,
        totalBuilt: this.saveData.totalBuilt + 1
      };
      void saveState("solar_foil_foundry_save", this.saveData);
      this.sfx.playComplete();
      for (const cv of this.cellVisuals) {
        this.spawnSparks(cv.x, cv.y, COLORS.emerald, 10);
        this.tweens.add({
          targets: cv.container,
          scaleX: 1.07,
          scaleY: 1.07,
          yoyo: true,
          duration: 180
        });
      }
      for (const tv of this.trayTiles) {
        tv.container.setVisible(false);
        tv.container.disableInteractive();
      }
      const statusLine = wasPerfect ? `PERFECT BUILD!
+${roundBonus} PTS  (${this.getMultiplier()}\xD7 STREAK)` : `ARRAY ONLINE!
+${roundBonus} PTS`;
      this.trayCompleteText.setText(statusLine).setVisible(true);
      this.nextBtnContainer.setVisible(true);
      this.roundAdvanceTimer = 2.6;
      this.refreshHud();
      this.refreshBannerAndOutput();
      this.applyLayout();
    }
    advanceToNextRound() {
      if (this.screen !== "playing" || this.phase !== "celebrating") return;
      if (!this.endlessMode && this.roundIndex + 1 >= TOTAL_SHIFT_ROUNDS) {
        this.setScreen("gameover");
        return;
      }
      this.loadRound(this.roundIndex + 1);
    }
    // =========================================================================
    // KEYBOARD & DEBUG HELPERS
    // =========================================================================
    handleKeyDown(ev) {
      if (ev.key === "m" || ev.key === "M") {
        this.sfx.toggleMute();
        this.refreshHud();
        return;
      }
      if (this.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
        ev.preventDefault();
        this.sfx.unlockAndStartBgm();
        this.startNewShift();
        return;
      }
      if (this.screen === "playing" && this.phase === "celebrating" && (ev.key === "Enter" || ev.key === " ")) {
        ev.preventDefault();
        this.advanceToNextRound();
        return;
      }
      if (this.screen === "playing" && this.trayLockRemaining <= 0) {
        const num = parseInt(ev.key, 10);
        if (num >= 1 && num <= this.trayTiles.length) {
          const tv = this.trayTiles[num - 1];
          if (tv && !tv.option.used) {
            if (this.phase === "merge") {
              this.evaluateMergeChoice(tv.option, tv.container.x, tv.container.y);
            } else if (this.phase === "grid" && this.targetCellIndex !== null) {
              this.tryPlaceTileInCell(tv, this.targetCellIndex);
            }
          }
        }
      }
    }
    debugPlaceCorrectNext() {
      if (this.screen !== "playing" || this.phase !== "grid" || this.trayLockRemaining > 0) return false;
      const idx = this.filledCells.findIndex((c) => c === null);
      if (idx === -1) return false;
      const expected = this.problem.cells[idx];
      const tv = this.trayTiles.find((t) => !t.option.used && termsEqual(t.option.term, expected));
      if (!tv) return false;
      this.tryPlaceTileInCell(tv, idx);
      return true;
    }
    debugTriggerShortCircuit() {
      if (this.screen !== "playing" || this.phase !== "grid" || this.trayLockRemaining > 0) return false;
      const idx = this.filledCells.findIndex((c) => c === null);
      if (idx === -1) return false;
      const expected = this.problem.cells[idx];
      const tv = this.trayTiles.find((t) => !t.option.used && !termsEqual(t.option.term, expected));
      if (!tv) return false;
      this.tryPlaceTileInCell(tv, idx);
      return true;
    }
    debugCompleteMerge() {
      if (this.screen !== "playing" || this.phase !== "merge" || this.trayLockRemaining > 0) return false;
      const correct = this.problem.mergedMiddle;
      const tv = this.trayTiles.find((t) => t.option.term.coeff === correct.coeff);
      if (!tv) return false;
      this.evaluateMergeChoice(tv.option, tv.container.x, tv.container.y);
      return true;
    }
    // =========================================================================
    // VFX & SIMULATION LOOP
    // =========================================================================
    showToast(message, colorHex) {
      this.toastText.setText(message).setColor(colorHex).setVisible(true).setAlpha(1);
      this.toastTimer = 1.65;
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 70 + Math.random() * 190;
        const maxLife = 0.28 + Math.random() * 0.34;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: maxLife,
          maxLife,
          color,
          size: 2 + Math.random() * 3.5
        });
      }
    }
    redrawTrayLock() {
      const L = this.L;
      this.trayLockGfx.clear();
      if (this.trayLockRemaining <= 0) {
        this.trayLockContainer.setVisible(false);
        return;
      }
      const hw = L.trayW / 2;
      const hh = L.trayH / 2;
      this.trayLockGfx.fillStyle(2754578, 0.86);
      this.trayLockGfx.lineStyle(2.5, COLORS.red, 0.95);
      this.trayLockGfx.fillRoundedRect(-hw, -hh, L.trayW, L.trayH, 12);
      this.trayLockGfx.strokeRoundedRect(-hw, -hh, L.trayW, L.trayH, 12);
      const ratio = import_phaser.default.Math.Clamp(this.trayLockRemaining / TRAY_LOCK_DURATION, 0, 1);
      const barW = Math.min(220, L.trayW - 40);
      const barH = 10;
      this.trayLockGfx.fillStyle(4982041, 1);
      this.trayLockGfx.fillRoundedRect(-barW / 2, 18, barW, barH, 5);
      this.trayLockGfx.fillStyle(COLORS.red, 1);
      this.trayLockGfx.fillRoundedRect(-barW / 2, 18, barW * ratio, barH, 5);
      this.trayLockText.setText(`SHORT CIRCUIT \u2014 ${this.trayLockRemaining.toFixed(1)}s`);
      this.trayLockText.setPosition(0, -10);
    }
    redrawHoleWarning() {
      this.holeOverlayGfx.clear();
      if (this.holeWarningTimer <= 0) {
        this.holeWarningText.setVisible(false);
        return;
      }
      const c1 = this.cellVisuals[1];
      const c2 = this.cellVisuals[2];
      const cs = this.L.cellSize;
      const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 14);
      for (const cv of [c1, c2]) {
        this.holeOverlayGfx.fillStyle(328458, 0.86);
        this.holeOverlayGfx.lineStyle(3.5, COLORS.red, pulse);
        this.holeOverlayGfx.fillRoundedRect(cv.x - cs * 0.42, cv.y - cs * 0.42, cs * 0.84, cs * 0.84, 10);
        this.holeOverlayGfx.strokeRoundedRect(cv.x - cs * 0.42, cv.y - cs * 0.42, cs * 0.84, cs * 0.84, 10);
        this.holeOverlayGfx.lineStyle(3, COLORS.red, pulse * 0.9);
        this.holeOverlayGfx.beginPath();
        this.holeOverlayGfx.moveTo(cv.x - cs * 0.22, cv.y - cs * 0.22);
        this.holeOverlayGfx.lineTo(cv.x + cs * 0.22, cv.y + cs * 0.22);
        this.holeOverlayGfx.moveTo(cv.x + cs * 0.22, cv.y - cs * 0.22);
        this.holeOverlayGfx.lineTo(cv.x - cs * 0.22, cv.y + cs * 0.22);
        this.holeOverlayGfx.strokePath();
      }
      const midX = (c1.x + c2.x) / 2;
      const midY = (c1.y + c2.y) / 2;
      this.holeWarningText.setText("GAPING HOLE!\nMissing 2ab cross-term!").setPosition(midX, midY).setVisible(true);
    }
    drawAmbientBlueprint() {
      this.ambientGfx.clear();
      const { w, h } = this.L;
      for (const n of this.ambientNodes) {
        const alpha = 0.14 + 0.2 * Math.sin(this.simTime * n.speed + n.phase);
        const x = n.xFrac * w;
        const y = n.yFrac * h;
        this.ambientGfx.fillStyle(COLORS.cyan, alpha);
        this.ambientGfx.fillCircle(x, y, n.radius);
      }
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      this.simTime += dt;
      if (this.trayLockRemaining > 0) {
        this.trayLockRemaining = Math.max(0, this.trayLockRemaining - dt);
        this.redrawTrayLock();
      }
      if (this.holeWarningTimer > 0) {
        this.holeWarningTimer = Math.max(0, this.holeWarningTimer - dt);
        this.redrawHoleWarning();
      }
      if (this.cancelEffectTimer > 0) {
        this.cancelEffectTimer = Math.max(0, this.cancelEffectTimer - dt);
      }
      if (this.toastTimer > 0) {
        this.toastTimer = Math.max(0, this.toastTimer - dt);
        if (this.toastTimer <= 0.35) {
          this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.35));
        }
        if (this.toastTimer <= 0) {
          this.toastText.setVisible(false);
        }
      }
      if (this.screen === "playing" && this.phase === "celebrating" && this.roundAdvanceTimer > 0) {
        this.roundAdvanceTimer -= dt;
        if (this.roundAdvanceTimer <= 0) {
          this.advanceToNextRound();
        }
      }
      this.vfxGfx.clear();
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        const a = s.life / s.maxLife;
        this.vfxGfx.fillStyle(s.color, a);
        this.vfxGfx.fillCircle(s.x, s.y, s.size * a);
      }
      this.drawAmbientBlueprint();
      if (this.screen === "playing") {
        if (this.phase === "grid" && this.targetCellIndex !== null) {
          this.redrawCellVisual(this.targetCellIndex);
        } else if (this.phase === "merge") {
          this.redrawCellVisual(1);
          this.redrawCellVisual(2);
        }
        this.redrawDiagonalBeam();
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#07101e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [FoundryScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTRadmR4OS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRm91bmRyeVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3Byb2JsZW1zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NvdW5kLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEZvdW5kcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0ZvdW5kcnlTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyBjaGVjayByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMDFlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW0ZvdW5kcnlTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIENVUkFURURfUFJPQkxFTVMsXG4gIGJ1aWxkR3JpZFRyYXlPcHRpb25zLFxuICBidWlsZE1lcmdlVHJheU9wdGlvbnMsXG4gIGZvcm1hdEZpbmFsUG9seW5vbWlhbCxcbiAgZm9ybWF0VGVybSxcbiAgZ2V0UHJvYmxlbUZvclJvdW5kLFxuICB0ZXJtc0VxdWFsLFxufSBmcm9tICcuLi9wcm9ibGVtcyc7XG5pbXBvcnQgeyBGb3VuZHJ5U291bmQgfSBmcm9tICcuLi9zb3VuZCc7XG5pbXBvcnQge1xuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGxheVBoYXNlLFxuICBQcm9ibGVtLFxuICBTYXZlRGF0YSxcbiAgVGVybSxcbiAgVGVybUtpbmQsXG4gIFRpbGVPcHRpb24sXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICB0b3RhbEJ1aWx0OiAwLFxufTtcblxuY29uc3QgVFJBWV9MT0NLX0RVUkFUSU9OID0gMS41O1xuY29uc3QgVE9UQUxfU0hJRlRfUk9VTkRTID0gQ1VSQVRFRF9QUk9CTEVNUy5sZW5ndGg7XG5cbmNvbnN0IENPTE9SUyA9IHtcbiAgbmF2eURlZXA6IDB4MDcxMDFlLFxuICBwYW5lbEJnOiAweDBkMWIyZixcbiAgcGFuZWxCb3JkZXI6IDB4MjY0YjczLFxuICBjeWFuOiAweDIyZDNlZSxcbiAgY3lhbkhleDogJyMyMkQzRUUnLFxuICBhbWJlcjogMHhmYmJmMjQsXG4gIGFtYmVySGV4OiAnI0ZCQkYyNCcsXG4gIGVtZXJhbGQ6IDB4MzRkMzk5LFxuICBlbWVyYWxkSGV4OiAnIzM0RDM5OScsXG4gIHZpb2xldDogMHhhNzhiZmEsXG4gIHZpb2xldEhleDogJyNBNzhCRkEnLFxuICByZWQ6IDB4ZjQzZjVlLFxuICByZWRIZXg6ICcjRjQzRjVFJyxcbiAgd2hpdGU6IDB4ZjFmNWY5LFxuICB3aGl0ZUhleDogJyNGMUY1RjknLFxuICBtdXRlZEhleDogJyM5NEEzQjgnLFxufTtcblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgaXNQb3J0cmFpdDogYm9vbGVhbjtcbiAgaXNDb21wYWN0OiBib29sZWFuO1xuICBzYWZlVG9wOiBudW1iZXI7XG4gIHNhZmVQYWQ6IG51bWJlcjtcbiAgaHVkSDogbnVtYmVyO1xuICBiYW5uZXJZOiBudW1iZXI7XG4gIGJhbm5lckg6IG51bWJlcjtcbiAgb3V0cHV0WTogbnVtYmVyO1xuICBvdXRwdXRIOiBudW1iZXI7XG4gIGNlbGxTaXplOiBudW1iZXI7XG4gIGNlbGxHYXA6IG51bWJlcjtcbiAgaGVhZGVyVGhpY2tuZXNzOiBudW1iZXI7XG4gIGdyaWRPcmlnaW5YOiBudW1iZXI7IC8vIFRvcC1sZWZ0IG9mIHRoZSAyeDIgY2VsbHMgKGV4Y2x1ZGluZyBoZWFkZXJzKVxuICBncmlkT3JpZ2luWTogbnVtYmVyO1xuICB0cmF5WDogbnVtYmVyO1xuICB0cmF5WTogbnVtYmVyO1xuICB0cmF5VzogbnVtYmVyO1xuICB0cmF5SDogbnVtYmVyO1xuICB0cmF5Q29sczogbnVtYmVyO1xuICB0cmF5Um93czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ2VsbFZpc3VhbCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZ1Nwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoaWdobGlnaHRHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdGV4dFBpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUcmF5VGlsZVZpc3VhbCB7XG4gIG9wdGlvbjogVGlsZU9wdGlvbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYm9yZGVyR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRleHRQaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGlzRHJhZ2dpbmc6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50Tm9kZSB7XG4gIHhGcmFjOiBudW1iZXI7XG4gIHlGcmFjOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRm91bmRyeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzZnghOiBGb3VuZHJ5U291bmQ7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcblxuICAvLyBDb3JlIGdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBQbGF5UGhhc2UgPSAnZ3JpZCc7XG4gIHByaXZhdGUgcm91bmRJbmRleCA9IDA7XG4gIHByaXZhdGUgZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrUnVuID0gMDtcbiAgcHJpdmF0ZSBwZXJmZWN0QnVpbGRzID0gMDtcbiAgcHJpdmF0ZSBtaXN0YWtlc1RoaXNSb3VuZCA9IDA7XG4gIHByaXZhdGUgdHJheUxvY2tSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIGhvbGVXYXJuaW5nVGltZXIgPSAwO1xuICBwcml2YXRlIGNhbmNlbEVmZmVjdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSByb3VuZEFkdmFuY2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcblxuICAvLyBDdXJyZW50IHJvdW5kIGRhdGFcbiAgcHJpdmF0ZSBwcm9ibGVtOiBQcm9ibGVtID0gQ1VSQVRFRF9QUk9CTEVNU1swXTtcbiAgcHJpdmF0ZSBmaWxsZWRDZWxsczogKFRlcm0gfCBudWxsKVtdID0gW251bGwsIG51bGwsIG51bGwsIG51bGxdO1xuICBwcml2YXRlIHRyYXlPcHRpb25zOiBUaWxlT3B0aW9uW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRpbGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGFyZ2V0Q2VsbEluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlcmVkQ2VsbEluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBMYXlvdXRcbiAgcHJpdmF0ZSBMITogTGF5b3V0TWV0cmljcztcblxuICAvLyBCYWNrZ3JvdW5kICYgVkZYIGxheWVyc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYW1iaWVudEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbWJpZW50Tm9kZXM6IEFtYmllbnROb2RlW10gPSBbXTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvdW5kVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmVha0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUYXJnZXQgRXhwcmVzc2lvbiBCYW5uZXJcbiAgcHJpdmF0ZSBiYW5uZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGV4cHJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyAyeDIgQXJlYSBHcmlkXG4gIHByaXZhdGUgZ3JpZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ3JpZEZyYW1lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRpYWdvbmFsQmVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob2xlT3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob2xlV2FybmluZ1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aW1lc0JhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbEhlYWRlckJnczogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzW10gPSBbXTtcbiAgcHJpdmF0ZSBjb2xIZWFkZXJUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHJvd0hlYWRlckJnczogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzW10gPSBbXTtcbiAgcHJpdmF0ZSByb3dIZWFkZXJUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGNlbGxWaXN1YWxzOiBDZWxsVmlzdWFsW10gPSBbXTtcblxuICAvLyBUaWxlIFRyYXlcbiAgcHJpdmF0ZSB0cmF5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0cmF5UGFuZWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJheVRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRyYXlDb21wbGV0ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0cmF5VGlsZXM6IFRyYXlUaWxlVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSB0cmF5TG9ja0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdHJheUxvY2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJheUxvY2tUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQm90dG9tIEZpbmFsIE91dHB1dCBCYXJcbiAgcHJpdmF0ZSBvdXRwdXRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG91dHB1dEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG91dHB1dFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG91dHB1dEV4cHJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbmV4dEJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbmV4dEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG5leHRCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gRmxvYXRpbmcgZmVlZGJhY2sgY2FsbG91dFxuICBwcml2YXRlIHRvYXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuXG4gIC8vIE92ZXJsYXlzIChUaXRsZSAmIFN1bW1hcnkpXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gRHJhZyBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZURyYWdUaWxlOiBUcmF5VGlsZVZpc3VhbCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuXG4gIC8vIEJvdW5kIGxpc3RlbmVycyBmb3IgY2xlYW51cFxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25LZXlEb3duQm91bmQ/OiAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdGb3VuZHJ5U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JsdWVwcmludF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvYmx1ZXByaW50X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2VsbF94MicsICdhc3NldHMvc3ByaXRlcy9jZWxsX3gyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2VsbF94JywgJ2Fzc2V0cy9zcHJpdGVzL2NlbGxfeC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NlbGxfY29uc3QnLCAnYXNzZXRzL3Nwcml0ZXMvY2VsbF9jb25zdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NlbGxfZW1wdHknLCAnYXNzZXRzL3Nwcml0ZXMvY2VsbF9lbXB0eS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NlbGxfemVybycsICdhc3NldHMvc3ByaXRlcy9jZWxsX3plcm8ucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBvbiBzY2VuZSBjcmVhdGUvcmVzdGFydFxuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBoYXNlID0gJ2dyaWQnO1xuICAgIHRoaXMucm91bmRJbmRleCA9IDA7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWtSdW4gPSAwO1xuICAgIHRoaXMucGVyZmVjdEJ1aWxkcyA9IDA7XG4gICAgdGhpcy5taXN0YWtlc1RoaXNSb3VuZCA9IDA7XG4gICAgdGhpcy50cmF5TG9ja1JlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5ob2xlV2FybmluZ1RpbWVyID0gMDtcbiAgICB0aGlzLmNhbmNlbEVmZmVjdFRpbWVyID0gMDtcbiAgICB0aGlzLnJvdW5kQWR2YW5jZVRpbWVyID0gMDtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlSWQgPSBudWxsO1xuICAgIHRoaXMudGFyZ2V0Q2VsbEluZGV4ID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyZWRDZWxsSW5kZXggPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlRHJhZ1RpbGUgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IDA7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gMDtcbiAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zZnggPSBuZXcgRm91bmRyeVNvdW5kKCk7XG4gICAgdm9pZCB0aGlzLnNmeC5pbml0QmdtKCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIGxpZmV0aW1lIHJlY29yZHMgYXN5bmNocm9ub3VzbHlcbiAgICB2b2lkIGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ3NvbGFyX2ZvaWxfZm91bmRyeV9zYXZlJywgREVGQVVMVF9TQVZFKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8uaGlnaFNjb3JlKSA/IGxvYWRlZC5oaWdoU2NvcmUgOiAwLFxuICAgICAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5iZXN0U3RyZWFrKSA/IGxvYWRlZC5iZXN0U3RyZWFrIDogMCxcbiAgICAgICAgdG90YWxCdWlsdDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8udG90YWxCdWlsdCkgPyBsb2FkZWQudG90YWxCdWlsdCA6IDAsXG4gICAgICB9O1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfSk7XG5cbiAgICAvLyBHZW5lcmF0ZSBzdWJ0bGUgYW1iaWVudCBjaXJjdWl0IG5vZGVzXG4gICAgdGhpcy5hbWJpZW50Tm9kZXMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAxOCB9LCAoXywgaSkgPT4gKHtcbiAgICAgIHhGcmFjOiAwLjA4ICsgKChpICogMzcpICUgODUpIC8gMTAwLFxuICAgICAgeUZyYWM6IDAuMTIgKyAoKGkgKiA1MykgJSA3OCkgLyAxMDAsXG4gICAgICBwaGFzZTogaSAqIDAuNyxcbiAgICAgIHNwZWVkOiAxLjIgKyAoaSAlIDQpICogMC40LFxuICAgICAgcmFkaXVzOiAyICsgKGkgJSAzKSxcbiAgICB9KSk7XG5cbiAgICB0aGlzLkwgPSB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5idWlsZEJhY2tncm91bmQoKTtcbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgdGhpcy5idWlsZEJhbm5lcigpO1xuICAgIHRoaXMuYnVpbGRHcmlkKCk7XG4gICAgdGhpcy5idWlsZFRyYXkoKTtcbiAgICB0aGlzLmJ1aWxkT3V0cHV0QmFyKCk7XG4gICAgdGhpcy5idWlsZFZmeExheWVyKCk7XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRTdW1tYXJ5T3ZlcmxheSgpO1xuXG4gICAgLy8gTG9hZCBwcmV2aWV3IHByb2JsZW0gYmVoaW5kIHRpdGxlIHNjcmVlbiBzbyB0aGUgd29ybGQgbG9va3MgYWxpdmUhXG4gICAgdGhpcy5sb2FkUm91bmQoMCk7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ3RpdGxlJyk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuXG4gICAgLy8gUG9pbnRlciBtb3ZlIC8gdXAgZm9yIHNtb290aCBkcmFnZ2luZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZUdsb2JhbFBvaW50ZXJNb3ZlKHBvaW50ZXIpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVHbG9iYWxQb2ludGVyVXAocG9pbnRlcik7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLm9uS2V5RG93bkJvdW5kID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLmhhbmRsZUtleURvd24oZXYpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd25Cb3VuZCk7XG5cbiAgICAvLyBSZXNpemUgbGlzdGVuZXJcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zeXM/LmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMuTCA9IHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5vbktleURvd25Cb3VuZCkge1xuICAgICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMub25LZXlEb3duQm91bmQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zZng/LmRpc3Bvc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuZSA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgICAgbGV0IHJlbSA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgICB3aGlsZSAocmVtID4gMCkge1xuICAgICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtKTtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgICAgcmVtIC09IGR0O1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zdGFydE5ld1NoaWZ0KCk7XG4gICAgICB9LFxuICAgICAgZGVidWdQbGFjZUNvcnJlY3ROZXh0KCk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2NlbmUuZGVidWdQbGFjZUNvcnJlY3ROZXh0KCk7XG4gICAgICB9LFxuICAgICAgZGVidWdUcmlnZ2VyU2hvcnRDaXJjdWl0KCk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2NlbmUuZGVidWdUcmlnZ2VyU2hvcnRDaXJjdWl0KCk7XG4gICAgICB9LFxuICAgICAgZGVidWdDb21wbGV0ZU1lcmdlKCk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2NlbmUuZGVidWdDb21wbGV0ZU1lcmdlKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGZpbGxlZENvdW50ID0gdGhpcy5maWxsZWRDZWxscy5maWx0ZXIoKGMpID0+IGMgIT09IG51bGwpLmxlbmd0aDtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmRJbmRleCArIDEsXG4gICAgICB0b3RhbFJvdW5kczogdGhpcy5lbmRsZXNzTW9kZSA/IHRoaXMucm91bmRJbmRleCArIDEgOiBUT1RBTF9TSElGVF9ST1VORFMsXG4gICAgICBlbmRsZXNzOiB0aGlzLmVuZGxlc3NNb2RlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIG11bHRpcGxpZXI6IHRoaXMuZ2V0TXVsdGlwbGllcigpLFxuICAgICAgcGVyZmVjdEJ1aWxkczogdGhpcy5wZXJmZWN0QnVpbGRzLFxuICAgICAgbWlzdGFrZXNUaGlzUm91bmQ6IHRoaXMubWlzdGFrZXNUaGlzUm91bmQsXG4gICAgICB0cmF5TG9ja2VkOiB0aGlzLnRyYXlMb2NrUmVtYWluaW5nID4gMCxcbiAgICAgIHRyYXlMb2NrUmVtYWluaW5nOiBOdW1iZXIodGhpcy50cmF5TG9ja1JlbWFpbmluZy50b0ZpeGVkKDIpKSxcbiAgICAgIGZpbGxlZENlbGxzOiBmaWxsZWRDb3VudCxcbiAgICAgIGN1cnJlbnRFeHByZXNzaW9uOiB0aGlzLnByb2JsZW0uZXhwcmVzc2lvbixcbiAgICAgIHByb2JsZW1UeXBlOiB0aGlzLnByb2JsZW0udHlwZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuTC5ncmlkT3JpZ2luWCArIHRoaXMuTC5jZWxsU2l6ZSksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5MLmdyaWRPcmlnaW5ZICsgdGhpcy5MLmNlbGxTaXplKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1pbig1LCAxICsgdGhpcy5zdHJlYWspO1xuICB9XG5cbiAgcHJpdmF0ZSBzcHJpdGVLZXlGb3JLaW5kKGtpbmQ6IFRlcm1LaW5kKTogc3RyaW5nIHtcbiAgICBzd2l0Y2ggKGtpbmQpIHtcbiAgICAgIGNhc2UgJ3gyJzpcbiAgICAgICAgcmV0dXJuICdjZWxsX3gyJztcbiAgICAgIGNhc2UgJ3gnOlxuICAgICAgICByZXR1cm4gJ2NlbGxfeCc7XG4gICAgICBjYXNlICdjb25zdCc6XG4gICAgICAgIHJldHVybiAnY2VsbF9jb25zdCc7XG4gICAgICBjYXNlICd6ZXJvJzpcbiAgICAgICAgcmV0dXJuICdjZWxsX3plcm8nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29sb3JIZXhGb3JLaW5kKGtpbmQ6IFRlcm1LaW5kKTogc3RyaW5nIHtcbiAgICBzd2l0Y2ggKGtpbmQpIHtcbiAgICAgIGNhc2UgJ3gyJzpcbiAgICAgICAgcmV0dXJuIENPTE9SUy5jeWFuSGV4O1xuICAgICAgY2FzZSAneCc6XG4gICAgICAgIHJldHVybiBDT0xPUlMuYW1iZXJIZXg7XG4gICAgICBjYXNlICdjb25zdCc6XG4gICAgICAgIHJldHVybiBDT0xPUlMuZW1lcmFsZEhleDtcbiAgICAgIGNhc2UgJ3plcm8nOlxuICAgICAgICByZXR1cm4gQ09MT1JTLnZpb2xldEhleDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbG9yTnVtRm9yS2luZChraW5kOiBUZXJtS2luZCk6IG51bWJlciB7XG4gICAgc3dpdGNoIChraW5kKSB7XG4gICAgICBjYXNlICd4Mic6XG4gICAgICAgIHJldHVybiBDT0xPUlMuY3lhbjtcbiAgICAgIGNhc2UgJ3gnOlxuICAgICAgICByZXR1cm4gQ09MT1JTLmFtYmVyO1xuICAgICAgY2FzZSAnY29uc3QnOlxuICAgICAgICByZXR1cm4gQ09MT1JTLmVtZXJhbGQ7XG4gICAgICBjYXNlICd6ZXJvJzpcbiAgICAgICAgcmV0dXJuIENPTE9SUy52aW9sZXQ7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBMQVlPVVQgRU5HSU5FIChSZXNwb25zaXZlIGFjcm9zcyAxMjgweDcyMCwgODIweDYwMCwgODQ0eDM5MCwgMzkweDg0NClcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiBMYXlvdXRNZXRyaWNzIHtcbiAgICBjb25zdCBzYWZlVyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgY29uc3Qgc2FmZUggPSBNYXRoLm1heCgzMjAsIGgpO1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBzYWZlSCA+IHNhZmVXICogMS4wNTtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSBzYWZlSCA8IDQ4MCB8fCBzYWZlVyA8IDY0MDtcblxuICAgIGNvbnN0IHNhZmVQYWQgPSBpc0NvbXBhY3QgPyAxMCA6IDE4O1xuICAgIGNvbnN0IHNhZmVUb3AgPSBpc0NvbXBhY3QgPyA4IDogMTQ7XG4gICAgY29uc3QgaHVkSCA9IGlzQ29tcGFjdCA/IDM4IDogNDg7XG4gICAgY29uc3QgYmFubmVySCA9IGlzQ29tcGFjdCA/IDUwIDogNjY7XG4gICAgY29uc3Qgb3V0cHV0SCA9IGlzQ29tcGFjdCA/IDUyIDogNzA7XG5cbiAgICBjb25zdCBiYW5uZXJZID0gc2FmZVRvcCArIGh1ZEggKyAoaXNDb21wYWN0ID8gNiA6IDEwKTtcbiAgICBjb25zdCBvdXRwdXRZID0gc2FmZUggLSBzYWZlUGFkIC0gb3V0cHV0SDtcblxuICAgIGNvbnN0IHdvcmtUb3AgPSBiYW5uZXJZICsgYmFubmVySCArIChpc0NvbXBhY3QgPyA4IDogMTQpO1xuICAgIGNvbnN0IHdvcmtCb3R0b20gPSBvdXRwdXRZIC0gKGlzQ29tcGFjdCA/IDggOiAxNCk7XG4gICAgY29uc3Qgd29ya0ggPSBNYXRoLm1heCgxNDAsIHdvcmtCb3R0b20gLSB3b3JrVG9wKTtcbiAgICBjb25zdCB3b3JrVyA9IHNhZmVXIC0gc2FmZVBhZCAqIDI7XG5cbiAgICBpZiAoIWlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIExhbmRzY2FwZTogMngyIGFyZWEgZ3JpZCBvbiBsZWZ0LCB0aWxlIHRyYXkgb24gcmlnaHRcbiAgICAgIGNvbnN0IGhlYWRlclRoaWNrbmVzcyA9IGlzQ29tcGFjdCA/IDM4IDogNTQ7XG4gICAgICBjb25zdCBjZWxsR2FwID0gaXNDb21wYWN0ID8gNiA6IDEwO1xuICAgICAgY29uc3QgbGVmdFpvbmVXID0gTWF0aC5taW4od29ya1cgKiAwLjQ4LCB3b3JrSCArIDQwKTtcbiAgICAgIGNvbnN0IG1heENlbGxCeUggPSBNYXRoLmZsb29yKCh3b3JrSCAtIGhlYWRlclRoaWNrbmVzcyAtIGNlbGxHYXAgKiAyIC0gMTIpIC8gMik7XG4gICAgICBjb25zdCBtYXhDZWxsQnlXID0gTWF0aC5mbG9vcigobGVmdFpvbmVXIC0gaGVhZGVyVGhpY2tuZXNzIC0gY2VsbEdhcCAqIDIgLSAxMikgLyAyKTtcbiAgICAgIGNvbnN0IGNlbGxTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4obWF4Q2VsbEJ5SCwgbWF4Q2VsbEJ5VyksIDU2LCAxNTIpO1xuXG4gICAgICBjb25zdCB0b3RhbEdyaWRXID0gaGVhZGVyVGhpY2tuZXNzICsgY2VsbFNpemUgKiAyICsgY2VsbEdhcDtcbiAgICAgIGNvbnN0IHRvdGFsR3JpZEggPSBoZWFkZXJUaGlja25lc3MgKyBjZWxsU2l6ZSAqIDIgKyBjZWxsR2FwO1xuXG4gICAgICBjb25zdCB0cmF5VyA9IFBoYXNlci5NYXRoLkNsYW1wKHdvcmtXIC0gdG90YWxHcmlkVyAtIChpc0NvbXBhY3QgPyAxOCA6IDM0KSwgMjEwLCA0NDApO1xuICAgICAgY29uc3QgdHJheUggPSBNYXRoLm1pbih3b3JrSCwgTWF0aC5tYXgodG90YWxHcmlkSCwgaXNDb21wYWN0ID8gMTcwIDogMjgwKSk7XG5cbiAgICAgIGNvbnN0IGNvbWJpbmVkVyA9IHRvdGFsR3JpZFcgKyAoaXNDb21wYWN0ID8gMTggOiAzNCkgKyB0cmF5VztcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IE1hdGguZmxvb3IoKHNhZmVXIC0gY29tYmluZWRXKSAvIDIpO1xuXG4gICAgICBjb25zdCBncmlkT3JpZ2luWCA9IHN0YXJ0WCArIGhlYWRlclRoaWNrbmVzcztcbiAgICAgIGNvbnN0IGdyaWRPcmlnaW5ZID0gTWF0aC5mbG9vcih3b3JrVG9wICsgKHdvcmtIIC0gdG90YWxHcmlkSCkgLyAyICsgaGVhZGVyVGhpY2tuZXNzKTtcblxuICAgICAgY29uc3QgdHJheVggPSBzdGFydFggKyB0b3RhbEdyaWRXICsgKGlzQ29tcGFjdCA/IDE4IDogMzQpO1xuICAgICAgY29uc3QgdHJheVkgPSBNYXRoLmZsb29yKHdvcmtUb3AgKyAod29ya0ggLSB0cmF5SCkgLyAyKTtcblxuICAgICAgY29uc3Qgd2lkZVRyYXkgPSB0cmF5VyA+IHRyYXlIICogMS40NTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHc6IHNhZmVXLFxuICAgICAgICBoOiBzYWZlSCxcbiAgICAgICAgaXNQb3J0cmFpdCxcbiAgICAgICAgaXNDb21wYWN0LFxuICAgICAgICBzYWZlVG9wLFxuICAgICAgICBzYWZlUGFkLFxuICAgICAgICBodWRILFxuICAgICAgICBiYW5uZXJZLFxuICAgICAgICBiYW5uZXJILFxuICAgICAgICBvdXRwdXRZLFxuICAgICAgICBvdXRwdXRILFxuICAgICAgICBjZWxsU2l6ZSxcbiAgICAgICAgY2VsbEdhcCxcbiAgICAgICAgaGVhZGVyVGhpY2tuZXNzLFxuICAgICAgICBncmlkT3JpZ2luWCxcbiAgICAgICAgZ3JpZE9yaWdpblksXG4gICAgICAgIHRyYXlYLFxuICAgICAgICB0cmF5WSxcbiAgICAgICAgdHJheVcsXG4gICAgICAgIHRyYXlILFxuICAgICAgICB0cmF5Q29sczogd2lkZVRyYXkgPyAzIDogMixcbiAgICAgICAgdHJheVJvd3M6IHdpZGVUcmF5ID8gMiA6IDMsXG4gICAgICB9O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQb3J0cmFpdDogMngyIGFyZWEgZ3JpZCBvbiB0b3AsIHRpbGUgdHJheSBiZWxvd1xuICAgICAgY29uc3QgaGVhZGVyVGhpY2tuZXNzID0gNDI7XG4gICAgICBjb25zdCBjZWxsR2FwID0gODtcbiAgICAgIGNvbnN0IGdyaWRCdWRnZXRIID0gd29ya0ggKiAwLjU2O1xuICAgICAgY29uc3QgbWF4Q2VsbEJ5SCA9IE1hdGguZmxvb3IoKGdyaWRCdWRnZXRIIC0gaGVhZGVyVGhpY2tuZXNzIC0gY2VsbEdhcCAqIDIgLSAxMCkgLyAyKTtcbiAgICAgIGNvbnN0IG1heENlbGxCeVcgPSBNYXRoLmZsb29yKCh3b3JrVyAtIGhlYWRlclRoaWNrbmVzcyAtIGNlbGxHYXAgKiAyIC0gMTYpIC8gMik7XG4gICAgICBjb25zdCBjZWxsU2l6ZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKG1heENlbGxCeUgsIG1heENlbGxCeVcpLCA2MiwgMTMwKTtcblxuICAgICAgY29uc3QgdG90YWxHcmlkVyA9IGhlYWRlclRoaWNrbmVzcyArIGNlbGxTaXplICogMiArIGNlbGxHYXA7XG4gICAgICBjb25zdCB0b3RhbEdyaWRIID0gaGVhZGVyVGhpY2tuZXNzICsgY2VsbFNpemUgKiAyICsgY2VsbEdhcDtcblxuICAgICAgY29uc3QgZ3JpZE9yaWdpblggPSBNYXRoLmZsb29yKChzYWZlVyAtIHRvdGFsR3JpZFcpIC8gMiArIGhlYWRlclRoaWNrbmVzcyk7XG4gICAgICBjb25zdCBncmlkT3JpZ2luWSA9IE1hdGguZmxvb3Iod29ya1RvcCArIGhlYWRlclRoaWNrbmVzcyArIDQpO1xuXG4gICAgICBjb25zdCB0cmF5WSA9IGdyaWRPcmlnaW5ZICsgY2VsbFNpemUgKiAyICsgY2VsbEdhcCArIDE0O1xuICAgICAgY29uc3QgdHJheUggPSBNYXRoLm1heCgxMTgsIHdvcmtCb3R0b20gLSB0cmF5WSk7XG4gICAgICBjb25zdCB0cmF5VyA9IE1hdGgubWluKHdvcmtXLCA0NjApO1xuICAgICAgY29uc3QgdHJheVggPSBNYXRoLmZsb29yKChzYWZlVyAtIHRyYXlXKSAvIDIpO1xuXG4gICAgICByZXR1cm4ge1xuICAgICAgICB3OiBzYWZlVyxcbiAgICAgICAgaDogc2FmZUgsXG4gICAgICAgIGlzUG9ydHJhaXQsXG4gICAgICAgIGlzQ29tcGFjdCxcbiAgICAgICAgc2FmZVRvcCxcbiAgICAgICAgc2FmZVBhZCxcbiAgICAgICAgaHVkSCxcbiAgICAgICAgYmFubmVyWSxcbiAgICAgICAgYmFubmVySCxcbiAgICAgICAgb3V0cHV0WSxcbiAgICAgICAgb3V0cHV0SCxcbiAgICAgICAgY2VsbFNpemUsXG4gICAgICAgIGNlbGxHYXAsXG4gICAgICAgIGhlYWRlclRoaWNrbmVzcyxcbiAgICAgICAgZ3JpZE9yaWdpblgsXG4gICAgICAgIGdyaWRPcmlnaW5ZLFxuICAgICAgICB0cmF5WCxcbiAgICAgICAgdHJheVksXG4gICAgICAgIHRyYXlXLFxuICAgICAgICB0cmF5SCxcbiAgICAgICAgdHJheUNvbHM6IDMsXG4gICAgICAgIHRyYXlSb3dzOiAyLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIEJVSUxEIFNDRU5FIE9CSkVDVFNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIGJ1aWxkQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmx1ZXByaW50X2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmFtYmllbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMuaHVkQmcpO1xuXG4gICAgdGhpcy5yb3VuZFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBUlJBWSAxLzEwJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuY3lhbkhleCxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLndoaXRlSGV4LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnN0cmVha0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0cmVha1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTVFJFQUsgMVx1MDBENycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmFtYmVySGV4LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FVRElPIE9OJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuY3lhbkhleCxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5hZGQoW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UZXh0XSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFNpemUoOTYsIDQ0KTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNmeC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNmeC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5yb3VuZFRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuc3RyZWFrQmcsXG4gICAgICB0aGlzLnN0cmVha1RleHQsXG4gICAgICB0aGlzLm11dGVCdG5Db250YWluZXIsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmJhbm5lckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMuYmFkZ2VUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU1RBTkRBUkQgRk9JTCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmN5YW5IZXgsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmV4cHJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnKHggKyAzKSh4ICsgNCknLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgIHN0cm9rZTogJyMwNzEwMUUnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU25hcCBlYWNoIHRlcm0gdGlsZSBpbnRvIHRoZSAyXHUwMEQ3MiBhcmVhIGJveC4nLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI0NCRDVFMScsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5hZGQoW3RoaXMuYmFubmVyQmcsIHRoaXMuYmFkZ2VUZXh0LCB0aGlzLmV4cHJUZXh0LCB0aGlzLmhpbnRUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR3JpZCgpOiB2b2lkIHtcbiAgICB0aGlzLmdyaWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZ3JpZEZyYW1lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ncmlkQ29udGFpbmVyLmFkZChbdGhpcy5ncmlkRnJhbWVHZngsIHRoaXMuZGlhZ29uYWxCZWFtR2Z4XSk7XG5cbiAgICB0aGlzLnRpbWVzQmFkZ2VUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUwMEQ3Jywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuY3lhbkhleCxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuZ3JpZENvbnRhaW5lci5hZGQodGhpcy50aW1lc0JhZGdlVGV4dCk7XG5cbiAgICAvLyAyIENvbHVtbiBoZWFkZXJzICsgMiBSb3cgaGVhZGVyc1xuICAgIHRoaXMuY29sSGVhZGVyQmdzID0gW107XG4gICAgdGhpcy5jb2xIZWFkZXJUZXh0cyA9IFtdO1xuICAgIHRoaXMucm93SGVhZGVyQmdzID0gW107XG4gICAgdGhpcy5yb3dIZWFkZXJUZXh0cyA9IFtdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IGNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBjVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB0aGlzLmNvbEhlYWRlckJncy5wdXNoKGNCZyk7XG4gICAgICB0aGlzLmNvbEhlYWRlclRleHRzLnB1c2goY1R4dCk7XG4gICAgICB0aGlzLmdyaWRDb250YWluZXIuYWRkKFtjQmcsIGNUeHRdKTtcblxuICAgICAgY29uc3QgckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHJUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHRoaXMucm93SGVhZGVyQmdzLnB1c2gockJnKTtcbiAgICAgIHRoaXMucm93SGVhZGVyVGV4dHMucHVzaChyVHh0KTtcbiAgICAgIHRoaXMuZ3JpZENvbnRhaW5lci5hZGQoW3JCZywgclR4dF0pO1xuICAgIH1cblxuICAgIC8vIDQgQ2VsbHMgKHJvdy1tYWpvcjogMD0oMCwwKSwgMT0oMCwxKSwgMj0oMSwwKSwgMz0oMSwxKSlcbiAgICB0aGlzLmNlbGxWaXN1YWxzID0gW107XG4gICAgZm9yIChsZXQgaWR4ID0gMDsgaWR4IDwgNDsgaWR4KyspIHtcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaWR4IC8gMik7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSAyO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgY29uc3QgYmdTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2VsbF9lbXB0eScpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBjb25zdCBoaWdobGlnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgdGV4dFBpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc/Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNjQ3NDhCJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTAxRScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDEwMCwgMTAwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ2dyaWQnKSB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkQ2VsbEluZGV4ID0gaWR4O1xuICAgICAgICAgIHRoaXMucmVkcmF3SGVhZGVyc0FuZEhpZ2hsaWdodHMoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5ob3ZlcmVkQ2VsbEluZGV4ID09PSBpZHgpIHtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRDZWxsSW5kZXggPSBudWxsO1xuICAgICAgICAgIHRoaXMucmVkcmF3SGVhZGVyc0FuZEhpZ2hsaWdodHMoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5oYW5kbGVDZWxsVGFwKGlkeCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbYmdTcHJpdGUsIGhpZ2hsaWdodEdmeCwgdGV4dFBpbGwsIGxhYmVsLCBoaXRab25lXSk7XG4gICAgICB0aGlzLmdyaWRDb250YWluZXIuYWRkKGNvbnRhaW5lcik7XG5cbiAgICAgIHRoaXMuY2VsbFZpc3VhbHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpZHgsXG4gICAgICAgIHJvdyxcbiAgICAgICAgY29sLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnU3ByaXRlLFxuICAgICAgICBoaWdobGlnaHRHZngsXG4gICAgICAgIHRleHRQaWxsLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEVuc3VyZSBkaWFnb25hbCBtZXJnZSBiZWFtIGRyYXdzIGFib3ZlIHRoZSAyeDIgY2VsbCBzcHJpdGVzXG4gICAgdGhpcy5ncmlkQ29udGFpbmVyLmJyaW5nVG9Ub3AodGhpcy5kaWFnb25hbEJlYW1HZngpO1xuXG4gICAgLy8gR2FwaW5nIGhvbGUgd2FybmluZyBvdmVybGF5IChkcmF3biBhYm92ZSBjZWxscyB3aGVuIHRyaWdnZXJlZCBvbiBQZXJmZWN0IFNxdWFyZXMpXG4gICAgdGhpcy5ob2xlT3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMuaG9sZVdhcm5pbmdUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI0ZGRTRFNicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjODgxMzM3JyxcbiAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDYgfSxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDE3KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUcmF5KCk6IHZvaWQge1xuICAgIHRoaXMudHJheUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy50cmF5UGFuZWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHJheVRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NPTEFSIFRJTEUgVFJBWScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmN5YW5IZXgsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudHJheUNvbXBsZXRlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmVtZXJhbGRIZXgsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICBsaW5lU3BhY2luZzogOCxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy50cmF5Q29udGFpbmVyLmFkZChbdGhpcy50cmF5UGFuZWxHZngsIHRoaXMudHJheVRpdGxlVGV4dCwgdGhpcy50cmF5Q29tcGxldGVUZXh0XSk7XG5cbiAgICAvLyBTaG9ydC1jaXJjdWl0IGxvY2sgb3ZlcmxheVxuICAgIHRoaXMudHJheUxvY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjgpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudHJheUxvY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHJheUxvY2tUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0hPUlQgQ0lSQ1VJVCEgMS41cycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNGRkU0RTYnLFxuICAgICAgc3Ryb2tlOiAnIzRDMDUxOScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnRyYXlMb2NrQ29udGFpbmVyLmFkZChbdGhpcy50cmF5TG9ja0dmeCwgdGhpcy50cmF5TG9ja1RleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRPdXRwdXRCYXIoKTogdm9pZCB7XG4gICAgdGhpcy5vdXRwdXRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMub3V0cHV0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5vdXRwdXRUaXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFWFBBTkRFRCBTT0xBUiBBUlJBWScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLm11dGVkSGV4LFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5vdXRwdXRFeHByVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjAxNCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBOZXh0IEFycmF5IGJ1dHRvbiAoc2hvd24gZHVyaW5nIGNlbGVicmF0aW5nIHBoYXNlKVxuICAgIHRoaXMubmV4dEJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm5leHRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5uZXh0QnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ05FWFQgQVJSQVkgXHUyMTkyJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzA3MTAxRScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm5leHRCdG5Db250YWluZXIuYWRkKFt0aGlzLm5leHRCdG5CZywgdGhpcy5uZXh0QnRuVGV4dF0pO1xuICAgIHRoaXMubmV4dEJ0bkNvbnRhaW5lci5zZXRTaXplKDE1NiwgNDQpO1xuICAgIHRoaXMubmV4dEJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5uZXh0QnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmFkdmFuY2VUb05leHRSb3VuZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vdXRwdXRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMub3V0cHV0QmcsXG4gICAgICB0aGlzLm91dHB1dFRpdGxlVGV4dCxcbiAgICAgIHRoaXMub3V0cHV0RXhwclRleHQsXG4gICAgICB0aGlzLm5leHRCdG5Db250YWluZXIsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVmZ4TGF5ZXIoKTogdm9pZCB7XG4gICAgdGhpcy52ZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLnRvYXN0VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgc3Ryb2tlOiAnIzA3MTAxRScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgzOCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKTtcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWNrZHJvcC5zZXROYW1lKCd0aXRsZUJhY2tkcm9wJyk7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLnNldE5hbWUoJ3RpdGxlQ2FyZCcpO1xuXG4gICAgY29uc3Qga2lja2VyID0gdGhpcy5hZGQudGV4dCgwLCAtMTA4LCAnQUxHRUJSQSAxIFx1MjAyMiBNT0RVTEFSIFNPTEFSIEZBQlJJQ0FUT1InLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5jeWFuSGV4LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgndGl0bGVLaWNrZXInKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGQudGV4dCgwLCAtNjQsICdTT0xBUiBGT0lMIEZPVU5EUlknLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgIHN0cm9rZTogJyMwODJGNDknLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgndGl0bGVNYWluJyk7XG5cbiAgICBjb25zdCBkZXNjID0gdGhpcy5hZGQudGV4dChcbiAgICAgIDAsXG4gICAgICAtOCxcbiAgICAgICdFeHBhbmQgYmlub21pYWxzIGludG8gMlx1MDBENzIgc29sYXIgYXJlYSBncmlkcywgbWVyZ2UgZGlhZ29uYWwgeC10ZXJtcyxcXG5hbmQgbWFzdGVyIERpZmZlcmVuY2Ugb2YgU3F1YXJlcyAmIFBlcmZlY3QgU3F1YXJlcy4nLFxuICAgICAge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNDQkQ1RTEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgfSxcbiAgICApLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgndGl0bGVEZXNjJyk7XG5cbiAgICAvLyBDb2xvci1jb2RlZCB0aWxlIGxlZ2VuZCBwaWxsc1xuICAgIGNvbnN0IGxlZ2VuZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCA0OCkuc2V0TmFtZSgndGl0bGVMZWdlbmQnKTtcbiAgICBjb25zdCBwaWxsczogeyB0ZXh0OiBzdHJpbmc7IGNvbG9yOiBudW1iZXI7IGhleDogc3RyaW5nOyB4OiBudW1iZXIgfVtdID0gW1xuICAgICAgeyB0ZXh0OiAneFx1MDBCMiAgQ09SRScsIGNvbG9yOiBDT0xPUlMuY3lhbiwgaGV4OiBDT0xPUlMuY3lhbkhleCwgeDogLTEzOCB9LFxuICAgICAgeyB0ZXh0OiAneCAgQ1JPU1MtVEVSTScsIGNvbG9yOiBDT0xPUlMuYW1iZXIsIGhleDogQ09MT1JTLmFtYmVySGV4LCB4OiAwIH0sXG4gICAgICB7IHRleHQ6ICdjb25zdCAgQ0FQJywgY29sb3I6IENPTE9SUy5lbWVyYWxkLCBoZXg6IENPTE9SUy5lbWVyYWxkSGV4LCB4OiAxMzggfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgcCBvZiBwaWxscykge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDBiMTcyYSwgMC45NSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCBwLmNvbG9yLCAwLjkpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocC54IC0gNjIsIC0xNiwgMTI0LCAzMiwgOCk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHAueCAtIDYyLCAtMTYsIDEyNCwgMzIsIDgpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQocC54LCAwLCBwLnRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBwLmhleCxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBsZWdlbmRDb250YWluZXIuYWRkKFtnLCB0XSk7XG4gICAgfVxuXG4gICAgLy8gU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAxMTQpLnNldE5hbWUoJ3RpdGxlU3RhcnRCdG4nKTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKENPTE9SUy5jeWFuLCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLTEyNCwgLTI2LCAyNDgsIDUyLCAxMCk7XG4gICAgYnRuQmcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjcpO1xuICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMjQsIC0yNiwgMjQ4LCA1MiwgMTApO1xuXG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU1RBUlQgRkFCUklDQVRJT04nLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMDcxMDFFJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGJ0bi5hZGQoW2J0bkJnLCBidG5UeHRdKTtcbiAgICBidG4uc2V0U2l6ZSgyNDgsIDUyKTtcbiAgICBidG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zZngucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgY2FyZCwga2lja2VyLCB0aXRsZSwgZGVzYywgbGVnZW5kQ29udGFpbmVyLCBidG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdW1tYXJ5T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDU1KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXROYW1lKCdzdW1CYWNrZHJvcCcpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ3N1bUNhcmQnKTtcblxuICAgIGNvbnN0IGtpY2tlciA9IHRoaXMuYWRkLnRleHQoMCwgLTExMCwgJ1NISUZUIENPTVBMRVRFIFx1MjAyMiBBUlJBWSBPTkxJTkUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5lbWVyYWxkSGV4LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgnc3VtS2lja2VyJyk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkLnRleHQoMCwgLTY4LCAnU09MQVIgR1JJRCBQT1dFUkVEJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMzZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI0ZGRkZGRicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXROYW1lKCdzdW1UaXRsZScpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZC50ZXh0KDAsIDEwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyNFMkU4RjAnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgbGluZVNwYWNpbmc6IDEwLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0TmFtZSgnc3VtU3RhdHMnKTtcblxuICAgIC8vIEVuZGxlc3MgTW9kZSBDVEFcbiAgICBjb25zdCBlbmRsZXNzQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKC05NiwgMTEyKS5zZXROYW1lKCdzdW1FbmRsZXNzQnRuJyk7XG4gICAgY29uc3QgZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBlQmcuZmlsbFN0eWxlKENPTE9SUy5hbWJlciwgMSk7XG4gICAgZUJnLmZpbGxSb3VuZGVkUmVjdCgtODYsIC0yNCwgMTcyLCA0OCwgMTApO1xuICAgIGNvbnN0IGVUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFTkRMRVNTIFNISUZUJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzA3MTAxRScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBlbmRsZXNzQnRuLmFkZChbZUJnLCBlVHh0XSk7XG4gICAgZW5kbGVzc0J0bi5zZXRTaXplKDE3MiwgNDgpO1xuICAgIGVuZGxlc3NCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGVuZGxlc3NCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRFbmRsZXNzU2hpZnQoKTtcbiAgICB9KTtcblxuICAgIC8vIFJlcGxheSBTaGlmdCBDVEFcbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoOTYsIDExMikuc2V0TmFtZSgnc3VtUmVwbGF5QnRuJyk7XG4gICAgY29uc3QgckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICByQmcuZmlsbFN0eWxlKENPTE9SUy5jeWFuLCAxKTtcbiAgICByQmcuZmlsbFJvdW5kZWRSZWN0KC04NiwgLTI0LCAxNzIsIDQ4LCAxMCk7XG4gICAgY29uc3QgclR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ05FVyBTSElGVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMwNzEwMUUnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgcmVwbGF5QnRuLmFkZChbckJnLCByVHh0XSk7XG4gICAgcmVwbGF5QnRuLnNldFNpemUoMTcyLCA0OCk7XG4gICAgcmVwbGF5QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICByZXBsYXlCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5hZGQoW2JhY2tkcm9wLCBjYXJkLCBraWNrZXIsIHRpdGxlLCBzdGF0cywgZW5kbGVzc0J0biwgcmVwbGF5QnRuXSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIExBWU9VVCBBUFBMSUNBVElPTlxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMuTDtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgY292ZXItc2NhbGVcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oTC53IC8gMiwgTC5oIC8gMik7XG4gICAgY29uc3Qgc2NhbGVYID0gTC53IC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgIGNvbnN0IHNjYWxlWSA9IEwuaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG5cbiAgICAvLyAyLiBUb3AgSFVEXG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0UG9zaXRpb24oMCwgMCk7XG4gICAgdGhpcy5odWRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKENPTE9SUy5wYW5lbEJnLCAwLjg4KTtcbiAgICB0aGlzLmh1ZEJnLmxpbmVTdHlsZSgxLjUsIENPTE9SUy5wYW5lbEJvcmRlciwgMC45KTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxSb3VuZGVkUmVjdChMLnNhZmVQYWQsIEwuc2FmZVRvcCwgTC53IC0gTC5zYWZlUGFkICogMiwgTC5odWRILCAxMCk7XG4gICAgdGhpcy5odWRCZy5zdHJva2VSb3VuZGVkUmVjdChMLnNhZmVQYWQsIEwuc2FmZVRvcCwgTC53IC0gTC5zYWZlUGFkICogMiwgTC5odWRILCAxMCk7XG5cbiAgICBjb25zdCBodWRDeSA9IEwuc2FmZVRvcCArIEwuaHVkSCAvIDI7XG4gICAgY29uc3QgaHVkRm9udFNpemUgPSBMLmlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JztcbiAgICB0aGlzLnJvdW5kVGV4dC5zZXRGb250U2l6ZShodWRGb250U2l6ZSkuc2V0UG9zaXRpb24oTC5zYWZlUGFkICsgMTQsIGh1ZEN5KTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRGb250U2l6ZShodWRGb250U2l6ZSkuc2V0UG9zaXRpb24oTC53ICogMC40MiwgaHVkQ3kpO1xuXG4gICAgY29uc3Qgc3RyZWFrWCA9IEwudyAqIDAuNjg7XG4gICAgdGhpcy5zdHJlYWtUZXh0LnNldEZvbnRTaXplKGh1ZEZvbnRTaXplKS5zZXRQb3NpdGlvbihzdHJlYWtYLCBodWRDeSk7XG4gICAgdGhpcy5yZWRyYXdTdHJlYWtQaWxsKCk7XG5cbiAgICBjb25zdCBtdXRlVyA9IEwuaXNDb21wYWN0ID8gODIgOiA5NjtcbiAgICBjb25zdCBtdXRlSCA9IE1hdGgubWF4KDMyLCBMLmh1ZEggLSA4KTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0UG9zaXRpb24oTC53IC0gTC5zYWZlUGFkIC0gbXV0ZVcgLyAyIC0gNiwgaHVkQ3kpO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5zZXRTaXplKE1hdGgubWF4KDQ0LCBtdXRlVyksIE1hdGgubWF4KDQ0LCBtdXRlSCkpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKDB4MTMyNjQyLCAwLjk1KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMS41LCBDT0xPUlMuY3lhbiwgMC43KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QoLW11dGVXIC8gMiwgLW11dGVIIC8gMiwgbXV0ZVcsIG11dGVILCA4KTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtbXV0ZVcgLyAyLCAtbXV0ZUggLyAyLCBtdXRlVywgbXV0ZUgsIDgpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgLy8gMy4gVGFyZ2V0IEV4cHJlc3Npb24gQmFubmVyXG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0UG9zaXRpb24oMCwgMCk7XG4gICAgdGhpcy5iYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuYmFubmVyQmcuZmlsbFN0eWxlKENPTE9SUy5wYW5lbEJnLCAwLjg2KTtcbiAgICB0aGlzLmJhbm5lckJnLmxpbmVTdHlsZSgxLjUsIHRoaXMuZ2V0QmFkZ2VDb2xvcigpLCAwLjc1KTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdChMLnNhZmVQYWQsIEwuYmFubmVyWSwgTC53IC0gTC5zYWZlUGFkICogMiwgTC5iYW5uZXJILCAxMCk7XG4gICAgdGhpcy5iYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdChMLnNhZmVQYWQsIEwuYmFubmVyWSwgTC53IC0gTC5zYWZlUGFkICogMiwgTC5iYW5uZXJILCAxMCk7XG5cbiAgICBjb25zdCBiYW5DeSA9IEwuYmFubmVyWSArIEwuYmFubmVySCAvIDI7XG4gICAgdGhpcy5iYWRnZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLnNhZmVQYWQgKyAxNCwgTC5pc0NvbXBhY3QgPyBiYW5DeSA6IGJhbkN5IC0gMTApO1xuICAgIHRoaXMuZXhwclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcyMnB4JyA6ICczMHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLmlzUG9ydHJhaXQgPyBMLncgKiAwLjU2IDogTC53ICogMC40NCwgYmFuQ3kpO1xuXG4gICAgaWYgKEwuaXNQb3J0cmFpdCB8fCBMLncgPCA3MDApIHtcbiAgICAgIHRoaXMuaGludFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGludFRleHRcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgICAuc2V0UG9zaXRpb24oTC53IC0gTC5zYWZlUGFkIC0gMTQsIGJhbkN5KTtcbiAgICB9XG5cbiAgICAvLyA0LiAyeDIgQXJlYSBHcmlkXG4gICAgdGhpcy5sYXlvdXRHcmlkKCk7XG5cbiAgICAvLyA1LiBUaWxlIFRyYXlcbiAgICB0aGlzLmxheW91dFRyYXkoKTtcblxuICAgIC8vIDYuIE91dHB1dCBCYXJcbiAgICB0aGlzLm91dHB1dENvbnRhaW5lci5zZXRQb3NpdGlvbigwLCAwKTtcbiAgICB0aGlzLm91dHB1dEJnLmNsZWFyKCk7XG4gICAgdGhpcy5vdXRwdXRCZy5maWxsU3R5bGUoQ09MT1JTLnBhbmVsQmcsIDAuOTIpO1xuICAgIHRoaXMub3V0cHV0QmcubGluZVN0eWxlKFxuICAgICAgMixcbiAgICAgIHRoaXMucGhhc2UgPT09ICdtZXJnZScgPyBDT0xPUlMuYW1iZXIgOiB0aGlzLnBoYXNlID09PSAnY2VsZWJyYXRpbmcnID8gQ09MT1JTLmVtZXJhbGQgOiBDT0xPUlMucGFuZWxCb3JkZXIsXG4gICAgICAwLjksXG4gICAgKTtcbiAgICB0aGlzLm91dHB1dEJnLmZpbGxSb3VuZGVkUmVjdChMLnNhZmVQYWQsIEwub3V0cHV0WSwgTC53IC0gTC5zYWZlUGFkICogMiwgTC5vdXRwdXRILCAxMCk7XG4gICAgdGhpcy5vdXRwdXRCZy5zdHJva2VSb3VuZGVkUmVjdChMLnNhZmVQYWQsIEwub3V0cHV0WSwgTC53IC0gTC5zYWZlUGFkICogMiwgTC5vdXRwdXRILCAxMCk7XG5cbiAgICBjb25zdCBvdXRDeSA9IEwub3V0cHV0WSArIEwub3V0cHV0SCAvIDI7XG4gICAgdGhpcy5vdXRwdXRUaXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLnNhZmVQYWQgKyAxNCwgb3V0Q3kpXG4gICAgICAuc2V0VmlzaWJsZSghTC5pc1BvcnRyYWl0ICYmIEwudyA+PSA2ODApO1xuXG4gICAgY29uc3QgZXhwclggPSB0aGlzLnBoYXNlID09PSAnY2VsZWJyYXRpbmcnID8gTC53ICogMC40NCA6IEwudyAqIDAuNTI7XG4gICAgdGhpcy5vdXRwdXRFeHByVGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzIwcHgnIDogJzI2cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGV4cHJYLCBvdXRDeSk7XG5cbiAgICBjb25zdCBuZXh0VyA9IEwuaXNDb21wYWN0ID8gMTMyIDogMTU2O1xuICAgIGNvbnN0IG5leHRIID0gTWF0aC5tYXgoMzYsIEwub3V0cHV0SCAtIDE0KTtcbiAgICB0aGlzLm5leHRCdG5Db250YWluZXIuc2V0UG9zaXRpb24oTC53IC0gTC5zYWZlUGFkIC0gbmV4dFcgLyAyIC0gMTAsIG91dEN5KTtcbiAgICB0aGlzLm5leHRCdG5Db250YWluZXIuc2V0U2l6ZShNYXRoLm1heCg0NCwgbmV4dFcpLCBNYXRoLm1heCg0NCwgbmV4dEgpKTtcbiAgICB0aGlzLm5leHRCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubmV4dEJ0bkJnLmZpbGxTdHlsZShDT0xPUlMuZW1lcmFsZCwgMSk7XG4gICAgdGhpcy5uZXh0QnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1uZXh0VyAvIDIsIC1uZXh0SCAvIDIsIG5leHRXLCBuZXh0SCwgOCk7XG4gICAgdGhpcy5uZXh0QnRuVGV4dC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4Jyk7XG5cbiAgICAvLyA3LiBUb2FzdCBwb3NpdGlvblxuICAgIHRoaXMudG9hc3RUZXh0LnNldFBvc2l0aW9uKEwudyAvIDIsIEwuYmFubmVyWSArIEwuYmFubmVySCArIDE4KTtcblxuICAgIC8vIDguIE92ZXJsYXlzXG4gICAgdGhpcy5sYXlvdXRPdmVybGF5cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLkw7XG4gICAgY29uc3QgY3MgPSBMLmNlbGxTaXplO1xuICAgIGNvbnN0IGdhcCA9IEwuY2VsbEdhcDtcbiAgICBjb25zdCBodCA9IEwuaGVhZGVyVGhpY2tuZXNzO1xuXG4gICAgY29uc3QgZnJhbWVYID0gTC5ncmlkT3JpZ2luWCAtIGh0IC0gODtcbiAgICBjb25zdCBmcmFtZVkgPSBMLmdyaWRPcmlnaW5ZIC0gaHQgLSA4O1xuICAgIGNvbnN0IGZyYW1lVyA9IGh0ICsgY3MgKiAyICsgZ2FwICsgMTY7XG4gICAgY29uc3QgZnJhbWVIID0gaHQgKyBjcyAqIDIgKyBnYXAgKyAxNjtcblxuICAgIHRoaXMuZ3JpZEZyYW1lR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5ncmlkRnJhbWVHZnguZmlsbFN0eWxlKENPTE9SUy5wYW5lbEJnLCAwLjgpO1xuICAgIHRoaXMuZ3JpZEZyYW1lR2Z4LmxpbmVTdHlsZSgyLCBDT0xPUlMucGFuZWxCb3JkZXIsIDAuOSk7XG4gICAgdGhpcy5ncmlkRnJhbWVHZnguZmlsbFJvdW5kZWRSZWN0KGZyYW1lWCwgZnJhbWVZLCBmcmFtZVcsIGZyYW1lSCwgMTIpO1xuICAgIHRoaXMuZ3JpZEZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGZyYW1lWCwgZnJhbWVZLCBmcmFtZVcsIGZyYW1lSCwgMTIpO1xuXG4gICAgLy8gQ29ybmVyIFx1MDBENyBiYWRnZVxuICAgIHRoaXMudGltZXNCYWRnZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcyMHB4JyA6ICcyNnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLmdyaWRPcmlnaW5YIC0gaHQgLyAyLCBMLmdyaWRPcmlnaW5ZIC0gaHQgLyAyKTtcblxuICAgIC8vIFBvc2l0aW9uIGNlbGxzXG4gICAgZm9yIChsZXQgaWR4ID0gMDsgaWR4IDwgNDsgaWR4KyspIHtcbiAgICAgIGNvbnN0IGN2ID0gdGhpcy5jZWxsVmlzdWFsc1tpZHhdO1xuICAgICAgY29uc3QgY3ggPSBMLmdyaWRPcmlnaW5YICsgY3YuY29sICogKGNzICsgZ2FwKSArIGNzIC8gMjtcbiAgICAgIGNvbnN0IGN5ID0gTC5ncmlkT3JpZ2luWSArIGN2LnJvdyAqIChjcyArIGdhcCkgKyBjcyAvIDI7XG4gICAgICBjdi54ID0gY3g7XG4gICAgICBjdi55ID0gY3k7XG4gICAgICBjdi5jb250YWluZXIuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICAgIGN2LmJnU3ByaXRlLnNldERpc3BsYXlTaXplKGNzLCBjcyk7XG4gICAgICBjdi5oaXRab25lLnNldFNpemUoY3MsIGNzKTtcbiAgICAgIGN2LmxhYmVsLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzE4cHgnIDogY3MgPiAxMTAgPyAnMjZweCcgOiAnMjJweCcpO1xuICAgICAgdGhpcy5yZWRyYXdDZWxsVmlzdWFsKGlkeCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdIZWFkZXJzQW5kSGlnaGxpZ2h0cygpO1xuICAgIHRoaXMucmVkcmF3RGlhZ29uYWxCZWFtKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFRyYXkoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMuTDtcbiAgICBjb25zdCBoZWFkZXJIID0gTC5pc0NvbXBhY3QgPyAyNCA6IDMyO1xuXG4gICAgdGhpcy50cmF5UGFuZWxHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRyYXlQYW5lbEdmeC5maWxsU3R5bGUoQ09MT1JTLnBhbmVsQmcsIDAuODYpO1xuICAgIHRoaXMudHJheVBhbmVsR2Z4LmxpbmVTdHlsZShcbiAgICAgIDIsXG4gICAgICB0aGlzLnBoYXNlID09PSAnbWVyZ2UnID8gQ09MT1JTLmFtYmVyIDogQ09MT1JTLnBhbmVsQm9yZGVyLFxuICAgICAgMC45LFxuICAgICk7XG4gICAgdGhpcy50cmF5UGFuZWxHZnguZmlsbFJvdW5kZWRSZWN0KEwudHJheVgsIEwudHJheVksIEwudHJheVcsIEwudHJheUgsIDEyKTtcbiAgICB0aGlzLnRyYXlQYW5lbEdmeC5zdHJva2VSb3VuZGVkUmVjdChMLnRyYXlYLCBMLnRyYXlZLCBMLnRyYXlXLCBMLnRyYXlILCAxMik7XG5cbiAgICB0aGlzLnRyYXlUaXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLnRyYXlYICsgTC50cmF5VyAvIDIsIEwudHJheVkgKyBoZWFkZXJIIC8gMiArIDIpO1xuXG4gICAgdGhpcy50cmF5Q29tcGxldGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAnMTVweCcgOiAnMjBweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC50cmF5WCArIEwudHJheVcgLyAyLCBMLnRyYXlZICsgaGVhZGVySCArIChMLnRyYXlIIC0gaGVhZGVySCkgLyAyKTtcblxuICAgIC8vIFBvc2l0aW9uIHRyYXkgdGlsZXNcbiAgICBjb25zdCBpc01lcmdlID0gdGhpcy5waGFzZSA9PT0gJ21lcmdlJztcbiAgICBjb25zdCBjb2xzID0gaXNNZXJnZSA/IDIgOiBMLnRyYXlDb2xzO1xuICAgIGNvbnN0IHJvd3MgPSBpc01lcmdlID8gMiA6IEwudHJheVJvd3M7XG4gICAgY29uc3QgcGFkWCA9IEwuaXNDb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCBwYWRZID0gTC5pc0NvbXBhY3QgPyA4IDogMTI7XG4gICAgY29uc3QgdGlsZUdhcCA9IEwuaXNDb21wYWN0ID8gOCA6IDEyO1xuXG4gICAgY29uc3QgYXZhaWxXID0gTC50cmF5VyAtIHBhZFggKiAyIC0gdGlsZUdhcCAqIChjb2xzIC0gMSk7XG4gICAgY29uc3QgYXZhaWxIID0gTC50cmF5SCAtIGhlYWRlckggLSBwYWRZICogMiAtIHRpbGVHYXAgKiAocm93cyAtIDEpO1xuICAgIGNvbnN0IHRpbGVXID0gTWF0aC5tYXgoNDQsIE1hdGguZmxvb3IoYXZhaWxXIC8gY29scykpO1xuICAgIGNvbnN0IHRpbGVIID0gTWF0aC5tYXgoNDQsIE1hdGguZmxvb3IoYXZhaWxIIC8gcm93cykpO1xuICAgIGNvbnN0IHNwcml0ZVNpZGUgPSBNYXRoLm1pbih0aWxlVywgdGlsZUgpICogMC45NDtcblxuICAgIHRoaXMudHJheVRpbGVzLmZvckVhY2goKHR2LCBpKSA9PiB7XG4gICAgICBjb25zdCBjID0gaSAlIGNvbHM7XG4gICAgICBjb25zdCByID0gTWF0aC5mbG9vcihpIC8gY29scyk7XG4gICAgICBjb25zdCB0eCA9IEwudHJheVggKyBwYWRYICsgYyAqICh0aWxlVyArIHRpbGVHYXApICsgdGlsZVcgLyAyO1xuICAgICAgY29uc3QgdHkgPSBMLnRyYXlZICsgaGVhZGVySCArIHBhZFkgKyByICogKHRpbGVIICsgdGlsZUdhcCkgKyB0aWxlSCAvIDI7XG4gICAgICB0di5ob21lWCA9IHR4O1xuICAgICAgdHYuaG9tZVkgPSB0eTtcbiAgICAgIHR2LndpZHRoID0gdGlsZVc7XG4gICAgICB0di5oZWlnaHQgPSB0aWxlSDtcbiAgICAgIGlmICghdHYuaXNEcmFnZ2luZykge1xuICAgICAgICB0di5jb250YWluZXIuc2V0UG9zaXRpb24odHgsIHR5KTtcbiAgICAgIH1cbiAgICAgIHR2LmNvbnRhaW5lci5zZXRTaXplKHRpbGVXLCB0aWxlSCk7XG4gICAgICB0di5zcHJpdGUuc2V0RGlzcGxheVNpemUoc3ByaXRlU2lkZSwgc3ByaXRlU2lkZSk7XG5cbiAgICAgIGNvbnN0IGZvbnRTaXplID0gaXNNZXJnZVxuICAgICAgICA/IChMLmlzQ29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4JylcbiAgICAgICAgOiAoTC5pc0NvbXBhY3QgPyAnMTZweCcgOiAnMjJweCcpO1xuICAgICAgdHYubGFiZWwuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuICAgICAgdGhpcy5yZWRyYXdUcmF5VGlsZSh0dik7XG4gICAgfSk7XG5cbiAgICAvLyBMb2NrIG92ZXJsYXkgc2l6aW5nXG4gICAgdGhpcy50cmF5TG9ja0NvbnRhaW5lci5zZXRQb3NpdGlvbihMLnRyYXlYICsgTC50cmF5VyAvIDIsIEwudHJheVkgKyBMLnRyYXlIIC8gMik7XG4gICAgdGhpcy5yZWRyYXdUcmF5TG9jaygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRPdmVybGF5cygpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5MO1xuICAgIGNvbnN0IGN4ID0gTC53IC8gMjtcbiAgICBjb25zdCBjeSA9IEwuaCAvIDI7XG5cbiAgICAvLyBUaXRsZSBvdmVybGF5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICBjb25zdCB0QmFja2Ryb3AgPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXRCeU5hbWUoJ3RpdGxlQmFja2Ryb3AnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgdEJhY2tkcm9wLmNsZWFyKCk7XG4gICAgdEJhY2tkcm9wLmZpbGxTdHlsZSgweDA0MGIxNiwgMC43Mik7XG4gICAgdEJhY2tkcm9wLmZpbGxSZWN0KC1MLncgLyAyLCAtTC5oIC8gMiwgTC53LCBMLmgpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig1NDAsIEwudyAtIDMyKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKDMyMCwgTC5oIC0gMzIpO1xuICAgIGNvbnN0IHRDYXJkID0gdGhpcy50aXRsZU92ZXJsYXkuZ2V0QnlOYW1lKCd0aXRsZUNhcmQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgdENhcmQuY2xlYXIoKTtcbiAgICB0Q2FyZC5maWxsU3R5bGUoMHgwYjE3MmEsIDAuOTYpO1xuICAgIHRDYXJkLmxpbmVTdHlsZSgyLjUsIENPTE9SUy5jeWFuLCAwLjkpO1xuICAgIHRDYXJkLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICB0Q2FyZC5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcblxuICAgIGNvbnN0IHNjYWxlRmFjdG9yID0gTWF0aC5taW4oMSwgKEwudyAtIDQwKSAvIDU0MCwgKEwuaCAtIDQwKSAvIDMzMCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0U2NhbGUoMSk7XG4gICAgY29uc3QgY2hpbGRyZW5Ub1NjYWxlID0gWyd0aXRsZUtpY2tlcicsICd0aXRsZU1haW4nLCAndGl0bGVEZXNjJywgJ3RpdGxlTGVnZW5kJywgJ3RpdGxlU3RhcnRCdG4nXTtcbiAgICBmb3IgKGNvbnN0IG5hbWUgb2YgY2hpbGRyZW5Ub1NjYWxlKSB7XG4gICAgICBjb25zdCBvYmogPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXRCeU5hbWUobmFtZSkgYXMgdW5rbm93biBhcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29tcG9uZW50cy5UcmFuc2Zvcm0gfCBudWxsO1xuICAgICAgaWYgKG9iaikge1xuICAgICAgICBvYmouc2V0U2NhbGUoc2NhbGVGYWN0b3IpO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBraWNrZXIgPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXRCeU5hbWUoJ3RpdGxlS2lja2VyJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXRCeU5hbWUoJ3RpdGxlTWFpbicpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IGRlc2MgPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXRCeU5hbWUoJ3RpdGxlRGVzYycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IGxlZ2VuZCA9IHRoaXMudGl0bGVPdmVybGF5LmdldEJ5TmFtZSgndGl0bGVMZWdlbmQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy50aXRsZU92ZXJsYXkuZ2V0QnlOYW1lKCd0aXRsZVN0YXJ0QnRuJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgICBraWNrZXIuc2V0WSgtY2FyZEggKiAwLjM2KTtcbiAgICB0aXRsZS5zZXRZKC1jYXJkSCAqIDAuMik7XG4gICAgZGVzYy5zZXRZKC1jYXJkSCAqIDAuMDEpO1xuICAgIGxlZ2VuZC5zZXRZKGNhcmRIICogMC4xNik7XG4gICAgc3RhcnRCdG4uc2V0WShjYXJkSCAqIDAuMzYpO1xuXG4gICAgLy8gU3VtbWFyeSBvdmVybGF5XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgIGNvbnN0IHNCYWNrZHJvcCA9IHRoaXMuc3VtbWFyeU92ZXJsYXkuZ2V0QnlOYW1lKCdzdW1CYWNrZHJvcCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgICBzQmFja2Ryb3AuY2xlYXIoKTtcbiAgICBzQmFja2Ryb3AuZmlsbFN0eWxlKDB4MDQwYjE2LCAwLjc4KTtcbiAgICBzQmFja2Ryb3AuZmlsbFJlY3QoLUwudyAvIDIsIC1MLmggLyAyLCBMLncsIEwuaCk7XG5cbiAgICBjb25zdCBzQ2FyZFcgPSBNYXRoLm1pbig0ODAsIEwudyAtIDMyKTtcbiAgICBjb25zdCBzQ2FyZEggPSBNYXRoLm1pbigzMTAsIEwuaCAtIDMyKTtcbiAgICBjb25zdCBzQ2FyZCA9IHRoaXMuc3VtbWFyeU92ZXJsYXkuZ2V0QnlOYW1lKCdzdW1DYXJkJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIHNDYXJkLmNsZWFyKCk7XG4gICAgc0NhcmQuZmlsbFN0eWxlKDB4MGIxNzJhLCAwLjk3KTtcbiAgICBzQ2FyZC5saW5lU3R5bGUoMi41LCBDT0xPUlMuZW1lcmFsZCwgMC45KTtcbiAgICBzQ2FyZC5maWxsUm91bmRlZFJlY3QoLXNDYXJkVyAvIDIsIC1zQ2FyZEggLyAyLCBzQ2FyZFcsIHNDYXJkSCwgMTYpO1xuICAgIHNDYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC1zQ2FyZFcgLyAyLCAtc0NhcmRIIC8gMiwgc0NhcmRXLCBzQ2FyZEgsIDE2KTtcblxuICAgIGNvbnN0IHN1bVNjYWxlID0gTWF0aC5taW4oMSwgKEwudyAtIDQwKSAvIDQ4MCwgKEwuaCAtIDQwKSAvIDMyMCk7XG4gICAgWydzdW1LaWNrZXInLCAnc3VtVGl0bGUnLCAnc3VtU3RhdHMnLCAnc3VtRW5kbGVzc0J0bicsICdzdW1SZXBsYXlCdG4nXS5mb3JFYWNoKChuYW1lKSA9PiB7XG4gICAgICBjb25zdCBvYmogPSB0aGlzLnN1bW1hcnlPdmVybGF5LmdldEJ5TmFtZShuYW1lKSBhcyB1bmtub3duIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db21wb25lbnRzLlRyYW5zZm9ybSB8IG51bGw7XG4gICAgICBpZiAob2JqKSBvYmouc2V0U2NhbGUoc3VtU2NhbGUpO1xuICAgIH0pO1xuICAgICh0aGlzLnN1bW1hcnlPdmVybGF5LmdldEJ5TmFtZSgnc3VtS2lja2VyJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQpLnNldFkoLXNDYXJkSCAqIDAuMzYpO1xuICAgICh0aGlzLnN1bW1hcnlPdmVybGF5LmdldEJ5TmFtZSgnc3VtVGl0bGUnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCkuc2V0WSgtc0NhcmRIICogMC4yMSk7XG4gICAgKHRoaXMuc3VtbWFyeU92ZXJsYXkuZ2V0QnlOYW1lKCdzdW1TdGF0cycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KS5zZXRZKHNDYXJkSCAqIDAuMDQpO1xuICAgICh0aGlzLnN1bW1hcnlPdmVybGF5LmdldEJ5TmFtZSgnc3VtRW5kbGVzc0J0bicpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIpLnNldFBvc2l0aW9uKC1zQ2FyZFcgKiAwLjIxLCBzQ2FyZEggKiAwLjM2KTtcbiAgICAodGhpcy5zdW1tYXJ5T3ZlcmxheS5nZXRCeU5hbWUoJ3N1bVJlcGxheUJ0bicpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIpLnNldFBvc2l0aW9uKHNDYXJkVyAqIDAuMjEsIHNDYXJkSCAqIDAuMzYpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBHQU1FIEZMT1cgJiBST1VORCBNQU5BR0VNRU5UXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSBzZXRTY3JlZW4obmV4dDogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dDtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKG5leHQgPT09ICd0aXRsZScpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuc2V0VmlzaWJsZShuZXh0ID09PSAnZ2FtZW92ZXInKTtcbiAgICBpZiAobmV4dCA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3Qgc3RhdHNUZXh0ID0gdGhpcy5zdW1tYXJ5T3ZlcmxheS5nZXRCeU5hbWUoJ3N1bVN0YXRzJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgICBjb25zdCBoaWdoID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgc3RhdHNUZXh0LnNldFRleHQoXG4gICAgICAgIGBGSU5BTCBTQ09SRTogICR7dGhpcy5zY29yZX1cXG5gICtcbiAgICAgICAgYEhJR0ggU0NPUkU6ICAgJHtoaWdofVxcbmAgK1xuICAgICAgICBgUEVSRkVDVCBCVUlMRFM6ICR7dGhpcy5wZXJmZWN0QnVpbGRzfSAvICR7VE9UQUxfU0hJRlRfUk9VTkRTfVxcbmAgK1xuICAgICAgICBgQkVTVCBTVFJFQUs6ICAke3RoaXMuYmVzdFN0cmVha1J1bn1cdTAwRDdgLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrUnVuID0gMTtcbiAgICB0aGlzLnBlcmZlY3RCdWlsZHMgPSAwO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5sb2FkUm91bmQoMCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0RW5kbGVzc1NoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuZW5kbGVzc01vZGUgPSB0cnVlO1xuICAgIHRoaXMucm91bmRJbmRleCA9IFRPVEFMX1NISUZUX1JPVU5EUztcbiAgICB0aGlzLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMubG9hZFJvdW5kKHRoaXMucm91bmRJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRSb3VuZChpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm91bmRJbmRleCA9IGlkeDtcbiAgICB0aGlzLnByb2JsZW0gPSBnZXRQcm9ibGVtRm9yUm91bmQoaWR4KTtcbiAgICB0aGlzLnBoYXNlID0gJ2dyaWQnO1xuICAgIHRoaXMuZmlsbGVkQ2VsbHMgPSBbbnVsbCwgbnVsbCwgbnVsbCwgbnVsbF07XG4gICAgdGhpcy5taXN0YWtlc1RoaXNSb3VuZCA9IDA7XG4gICAgdGhpcy50cmF5TG9ja1JlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5ob2xlV2FybmluZ1RpbWVyID0gMDtcbiAgICB0aGlzLmNhbmNlbEVmZmVjdFRpbWVyID0gMDtcbiAgICB0aGlzLnJvdW5kQWR2YW5jZVRpbWVyID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkVGlsZUlkID0gbnVsbDtcbiAgICB0aGlzLnRhcmdldENlbGxJbmRleCA9IDA7IC8vIEF1dG8tdGFyZ2V0IGZpcnN0IGVtcHR5IGNlbGwgZm9yIHF1aWNrIGNsaWNrLXRvLXBsYWNlXG4gICAgdGhpcy5ob3ZlcmVkQ2VsbEluZGV4ID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZURyYWdUaWxlID0gbnVsbDtcbiAgICB0aGlzLmhvbGVPdmVybGF5R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5ob2xlV2FybmluZ1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50cmF5Q29tcGxldGVUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubmV4dEJ0bkNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnRyYXlMb2NrQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy50cmF5T3B0aW9ucyA9IGJ1aWxkR3JpZFRyYXlPcHRpb25zKHRoaXMucHJvYmxlbSwgaWR4ICsgMSk7XG4gICAgdGhpcy5yZWJ1aWxkVHJheVZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZnJlc2hCYW5uZXJBbmRPdXRwdXQoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gIH1cblxuICBwcml2YXRlIGdldEJhZGdlQ29sb3IoKTogbnVtYmVyIHtcbiAgICBzd2l0Y2ggKHRoaXMucHJvYmxlbS50eXBlKSB7XG4gICAgICBjYXNlICdzdGFuZGFyZCc6XG4gICAgICAgIHJldHVybiBDT0xPUlMuY3lhbjtcbiAgICAgIGNhc2UgJ2xlYWRpbmdfY29lZmYnOlxuICAgICAgICByZXR1cm4gQ09MT1JTLmFtYmVyO1xuICAgICAgY2FzZSAnZGlmZl9zcXVhcmVzJzpcbiAgICAgICAgcmV0dXJuIENPTE9SUy52aW9sZXQ7XG4gICAgICBjYXNlICdwZXJmZWN0X3NxdWFyZSc6XG4gICAgICAgIHJldHVybiBDT0xPUlMuZW1lcmFsZDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEJhZGdlQ29sb3JIZXgoKTogc3RyaW5nIHtcbiAgICBzd2l0Y2ggKHRoaXMucHJvYmxlbS50eXBlKSB7XG4gICAgICBjYXNlICdzdGFuZGFyZCc6XG4gICAgICAgIHJldHVybiBDT0xPUlMuY3lhbkhleDtcbiAgICAgIGNhc2UgJ2xlYWRpbmdfY29lZmYnOlxuICAgICAgICByZXR1cm4gQ09MT1JTLmFtYmVySGV4O1xuICAgICAgY2FzZSAnZGlmZl9zcXVhcmVzJzpcbiAgICAgICAgcmV0dXJuIENPTE9SUy52aW9sZXRIZXg7XG4gICAgICBjYXNlICdwZXJmZWN0X3NxdWFyZSc6XG4gICAgICAgIHJldHVybiBDT0xPUlMuZW1lcmFsZEhleDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3Qgcm91bmRMYWJlbCA9IHRoaXMuZW5kbGVzc01vZGVcbiAgICAgID8gYEVORExFU1MgIyR7dGhpcy5yb3VuZEluZGV4ICsgMX1gXG4gICAgICA6IGBBUlJBWSAke01hdGgubWluKHRoaXMucm91bmRJbmRleCArIDEsIFRPVEFMX1NISUZUX1JPVU5EUyl9LyR7VE9UQUxfU0hJRlRfUk9VTkRTfWA7XG4gICAgdGhpcy5yb3VuZFRleHQuc2V0VGV4dChyb3VuZExhYmVsKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5zdHJlYWtUZXh0LnNldFRleHQoYFNUUkVBSyAke3RoaXMuZ2V0TXVsdGlwbGllcigpfVx1MDBEN2ApO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dCh0aGlzLnNmeC5pc011dGVkKCkgPyAnTVVURUQnIDogJ0FVRElPIE9OJyk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRDb2xvcih0aGlzLnNmeC5pc011dGVkKCkgPyBDT0xPUlMubXV0ZWRIZXggOiBDT0xPUlMuY3lhbkhleCk7XG4gICAgdGhpcy5yZWRyYXdTdHJlYWtQaWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1N0cmVha1BpbGwoKTogdm9pZCB7XG4gICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0TXVsdGlwbGllcigpO1xuICAgIGNvbnN0IGNvbG9yID0gbXVsdCA+PSA0ID8gQ09MT1JTLmVtZXJhbGQgOiBtdWx0ID49IDIgPyBDT0xPUlMuYW1iZXIgOiBDT0xPUlMucGFuZWxCb3JkZXI7XG4gICAgY29uc3QgdGV4dEhleCA9IG11bHQgPj0gNCA/IENPTE9SUy5lbWVyYWxkSGV4IDogbXVsdCA+PSAyID8gQ09MT1JTLmFtYmVySGV4IDogQ09MT1JTLndoaXRlSGV4O1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRDb2xvcih0ZXh0SGV4KTtcbiAgICB0aGlzLnN0cmVha0JnLmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IHRoaXMuTC5pc0NvbXBhY3QgPyA5NCA6IDExMjtcbiAgICBjb25zdCBoID0gdGhpcy5MLmlzQ29tcGFjdCA/IDI2IDogMzA7XG4gICAgY29uc3QgeCA9IHRoaXMuc3RyZWFrVGV4dC54IC0gdyAvIDI7XG4gICAgY29uc3QgeSA9IHRoaXMuc3RyZWFrVGV4dC55IC0gaCAvIDI7XG4gICAgdGhpcy5zdHJlYWtCZy5maWxsU3R5bGUoMHgwYjE3MmEsIDAuOSk7XG4gICAgdGhpcy5zdHJlYWtCZy5saW5lU3R5bGUoMS41LCBjb2xvciwgMC45NSk7XG4gICAgdGhpcy5zdHJlYWtCZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgOCk7XG4gICAgdGhpcy5zdHJlYWtCZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCA4KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEJhbm5lckFuZE91dHB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmJhZGdlVGV4dC5zZXRUZXh0KHRoaXMucHJvYmxlbS5iYWRnZSkuc2V0Q29sb3IodGhpcy5nZXRCYWRnZUNvbG9ySGV4KCkpO1xuICAgIHRoaXMuZXhwclRleHQuc2V0VGV4dCh0aGlzLnByb2JsZW0uZXhwcmVzc2lvbik7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2dyaWQnKSB7XG4gICAgICB0aGlzLmhpbnRUZXh0LnNldFRleHQodGhpcy5wcm9ibGVtLmhpbnQpO1xuICAgICAgdGhpcy50cmF5VGl0bGVUZXh0LnNldFRleHQoJ1NPTEFSIFRJTEUgVFJBWSBcdTIwMTQgVEFQIE9SIERSQUcnKS5zZXRDb2xvcihDT0xPUlMuY3lhbkhleCk7XG4gICAgICBjb25zdCB4MlN0ciA9IHRoaXMuZmlsbGVkQ2VsbHNbMF0gPyBmb3JtYXRUZXJtKHRoaXMuZmlsbGVkQ2VsbHNbMF0sIGZhbHNlKSA6ICdbIHhcdTAwQjIgXSc7XG4gICAgICBjb25zdCBtaWRTdHIgPSAnWyA/eCBdJztcbiAgICAgIGNvbnN0IGNvbnN0U3RyID0gdGhpcy5maWxsZWRDZWxsc1szXVxuICAgICAgICA/IGZvcm1hdFRlcm0odGhpcy5maWxsZWRDZWxsc1szXSwgdHJ1ZSlcbiAgICAgICAgOiAnKyBbIGMgXSc7XG4gICAgICB0aGlzLm91dHB1dEV4cHJUZXh0XG4gICAgICAgIC5zZXRUZXh0KGAke3gyU3RyfSAgKyAgJHttaWRTdHJ9ICAke2NvbnN0U3RyLnN0YXJ0c1dpdGgoJy0nKSA/IGNvbnN0U3RyIDogY29uc3RTdHJ9YClcbiAgICAgICAgLnNldENvbG9yKCcjOTRBM0I4Jyk7XG4gICAgICB0aGlzLm91dHB1dFRpdGxlVGV4dC5zZXRUZXh0KCdFWFBBTkRFRCBPVVRQVVQnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZXJnZScpIHtcbiAgICAgIGNvbnN0IGMwMSA9IGZvcm1hdFRlcm0odGhpcy5wcm9ibGVtLmNlbGxzWzFdLCBmYWxzZSk7XG4gICAgICBjb25zdCBjMTAgPSBmb3JtYXRUZXJtKHRoaXMucHJvYmxlbS5jZWxsc1syXSwgdHJ1ZSk7XG4gICAgICB0aGlzLmhpbnRUZXh0LnNldFRleHQoYENvbWJpbmUgZGlhZ29uYWwgeC10ZXJtczogKCR7YzAxfSkgJHtjMTAuc3RhcnRzV2l0aCgnLScpID8gYzEwIDogJysgJyArIGMxMC5zbGljZSgxKX1gKTtcbiAgICAgIHRoaXMudHJheVRpdGxlVGV4dC5zZXRUZXh0KCdNRVJHRSBESUFHT05BTCB4LVRFUk1TJykuc2V0Q29sb3IoQ09MT1JTLmFtYmVySGV4KTtcbiAgICAgIGNvbnN0IHgyU3RyID0gZm9ybWF0VGVybSh0aGlzLnByb2JsZW0uY2VsbHNbMF0sIGZhbHNlKTtcbiAgICAgIGNvbnN0IGNTdHIgPSBmb3JtYXRUZXJtKHRoaXMucHJvYmxlbS5jZWxsc1szXSwgdHJ1ZSk7XG4gICAgICBjb25zdCBjRGlzcGxheSA9IGNTdHIuc3RhcnRzV2l0aCgnLScpID8gYC0gJHtjU3RyLnNsaWNlKDEpfWAgOiBgKyAke2NTdHIuc2xpY2UoMSl9YDtcbiAgICAgIHRoaXMub3V0cHV0RXhwclRleHRcbiAgICAgICAgLnNldFRleHQoYCR7eDJTdHJ9ICAgWyAgPyAgXSAgICR7Y0Rpc3BsYXl9YClcbiAgICAgICAgLnNldENvbG9yKENPTE9SUy5hbWJlckhleCk7XG4gICAgICB0aGlzLm91dHB1dFRpdGxlVGV4dC5zZXRUZXh0KCdTRUxFQ1QgTUVSR0VEIE1JRERMRScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBmaW5hbFN0ciA9IGZvcm1hdEZpbmFsUG9seW5vbWlhbChcbiAgICAgICAgdGhpcy5wcm9ibGVtLmNlbGxzWzBdLFxuICAgICAgICB0aGlzLnByb2JsZW0ubWVyZ2VkTWlkZGxlLFxuICAgICAgICB0aGlzLnByb2JsZW0uY2VsbHNbM10sXG4gICAgICApO1xuICAgICAgdGhpcy5oaW50VGV4dC5zZXRUZXh0KFxuICAgICAgICB0aGlzLnByb2JsZW0ubWVyZ2VkTWlkZGxlLmNvZWZmID09PSAwXG4gICAgICAgICAgPyAnRGlmZmVyZW5jZSBvZiBTcXVhcmVzOiBvcHBvc2l0ZSBjcm9zcy10ZXJtcyBjYW5jZWxlZCB0byAwISdcbiAgICAgICAgICA6ICdTb2xhciBhcnJheSBsb2NrZWQgYW5kIGVuZXJnaXplZCEnLFxuICAgICAgKTtcbiAgICAgIHRoaXMudHJheVRpdGxlVGV4dC5zZXRUZXh0KCdBUlJBWSBFTkVSR0laRUQhJykuc2V0Q29sb3IoQ09MT1JTLmVtZXJhbGRIZXgpO1xuICAgICAgdGhpcy5vdXRwdXRFeHByVGV4dFxuICAgICAgICAuc2V0VGV4dChgJHt0aGlzLnByb2JsZW0uZXhwcmVzc2lvbn0gID0gICR7ZmluYWxTdHJ9YClcbiAgICAgICAgLnNldENvbG9yKENPTE9SUy5lbWVyYWxkSGV4KTtcbiAgICAgIHRoaXMub3V0cHV0VGl0bGVUZXh0LnNldFRleHQoJ0NPTVBMRVRFJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdIZWFkZXJzQW5kSGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5MO1xuICAgIGNvbnN0IGNzID0gTC5jZWxsU2l6ZTtcbiAgICBjb25zdCBnYXAgPSBMLmNlbGxHYXA7XG4gICAgY29uc3QgaHQgPSBMLmhlYWRlclRoaWNrbmVzcztcblxuICAgIGNvbnN0IGFjdGl2ZUlkeCA9IHRoaXMuaG92ZXJlZENlbGxJbmRleCA/PyB0aGlzLnRhcmdldENlbGxJbmRleDtcbiAgICBjb25zdCBhY3RpdmVSb3cgPSBhY3RpdmVJZHggIT09IG51bGwgPyBNYXRoLmZsb29yKGFjdGl2ZUlkeCAvIDIpIDogLTE7XG4gICAgY29uc3QgYWN0aXZlQ29sID0gYWN0aXZlSWR4ICE9PSBudWxsID8gYWN0aXZlSWR4ICUgMiA6IC0xO1xuXG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCAyOyBjKyspIHtcbiAgICAgIGNvbnN0IGh4ID0gTC5ncmlkT3JpZ2luWCArIGMgKiAoY3MgKyBnYXApICsgY3MgLyAyO1xuICAgICAgY29uc3QgaHkgPSBMLmdyaWRPcmlnaW5ZIC0gaHQgLyAyIC0gMjtcbiAgICAgIGNvbnN0IGlzTGl0ID0gdGhpcy5waGFzZSA9PT0gJ2dyaWQnICYmIGFjdGl2ZUNvbCA9PT0gYztcbiAgICAgIGNvbnN0IHRlcm0gPSB0aGlzLnByb2JsZW0udG9wVGVybXNbY107XG4gICAgICBjb25zdCBhY2NlbnQgPSB0ZXJtLmRlZ3JlZSA9PT0gMSA/IENPTE9SUy5jeWFuIDogQ09MT1JTLmVtZXJhbGQ7XG5cbiAgICAgIHRoaXMuY29sSGVhZGVyQmdzW2NdLmNsZWFyKCk7XG4gICAgICB0aGlzLmNvbEhlYWRlckJnc1tjXS5maWxsU3R5bGUoaXNMaXQgPyAweDE2MzQ1NyA6IDB4MGMxYjMwLCAwLjk1KTtcbiAgICAgIHRoaXMuY29sSGVhZGVyQmdzW2NdLmxpbmVTdHlsZShpc0xpdCA/IDIuNSA6IDEuNSwgaXNMaXQgPyBhY2NlbnQgOiBDT0xPUlMucGFuZWxCb3JkZXIsIDAuOTUpO1xuICAgICAgdGhpcy5jb2xIZWFkZXJCZ3NbY10uZmlsbFJvdW5kZWRSZWN0KGh4IC0gY3MgLyAyICsgNCwgaHkgLSBodCAvIDIgKyA0LCBjcyAtIDgsIGh0IC0gOCwgOCk7XG4gICAgICB0aGlzLmNvbEhlYWRlckJnc1tjXS5zdHJva2VSb3VuZGVkUmVjdChoeCAtIGNzIC8gMiArIDQsIGh5IC0gaHQgLyAyICsgNCwgY3MgLSA4LCBodCAtIDgsIDgpO1xuXG4gICAgICB0aGlzLmNvbEhlYWRlclRleHRzW2NdXG4gICAgICAgIC5zZXRUZXh0KGZvcm1hdFRlcm0odGVybSwgYyA9PT0gMSkpXG4gICAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxN3B4JyA6ICcyMnB4JylcbiAgICAgICAgLnNldENvbG9yKGlzTGl0ID8gJyNGRkZGRkYnIDogJyNDQkQ1RTEnKVxuICAgICAgICAuc2V0UG9zaXRpb24oaHgsIGh5KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IDI7IHIrKykge1xuICAgICAgY29uc3QgaHggPSBMLmdyaWRPcmlnaW5YIC0gaHQgLyAyIC0gMjtcbiAgICAgIGNvbnN0IGh5ID0gTC5ncmlkT3JpZ2luWSArIHIgKiAoY3MgKyBnYXApICsgY3MgLyAyO1xuICAgICAgY29uc3QgaXNMaXQgPSB0aGlzLnBoYXNlID09PSAnZ3JpZCcgJiYgYWN0aXZlUm93ID09PSByO1xuICAgICAgY29uc3QgdGVybSA9IHRoaXMucHJvYmxlbS5sZWZ0VGVybXNbcl07XG4gICAgICBjb25zdCBhY2NlbnQgPSB0ZXJtLmRlZ3JlZSA9PT0gMSA/IENPTE9SUy5jeWFuIDogQ09MT1JTLmVtZXJhbGQ7XG5cbiAgICAgIHRoaXMucm93SGVhZGVyQmdzW3JdLmNsZWFyKCk7XG4gICAgICB0aGlzLnJvd0hlYWRlckJnc1tyXS5maWxsU3R5bGUoaXNMaXQgPyAweDE2MzQ1NyA6IDB4MGMxYjMwLCAwLjk1KTtcbiAgICAgIHRoaXMucm93SGVhZGVyQmdzW3JdLmxpbmVTdHlsZShpc0xpdCA/IDIuNSA6IDEuNSwgaXNMaXQgPyBhY2NlbnQgOiBDT0xPUlMucGFuZWxCb3JkZXIsIDAuOTUpO1xuICAgICAgdGhpcy5yb3dIZWFkZXJCZ3Nbcl0uZmlsbFJvdW5kZWRSZWN0KGh4IC0gaHQgLyAyICsgNCwgaHkgLSBjcyAvIDIgKyA0LCBodCAtIDgsIGNzIC0gOCwgOCk7XG4gICAgICB0aGlzLnJvd0hlYWRlckJnc1tyXS5zdHJva2VSb3VuZGVkUmVjdChoeCAtIGh0IC8gMiArIDQsIGh5IC0gY3MgLyAyICsgNCwgaHQgLSA4LCBjcyAtIDgsIDgpO1xuXG4gICAgICB0aGlzLnJvd0hlYWRlclRleHRzW3JdXG4gICAgICAgIC5zZXRUZXh0KGZvcm1hdFRlcm0odGVybSwgciA9PT0gMSkpXG4gICAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxN3B4JyA6ICcyMnB4JylcbiAgICAgICAgLnNldENvbG9yKGlzTGl0ID8gJyNGRkZGRkYnIDogJyNDQkQ1RTEnKVxuICAgICAgICAuc2V0UG9zaXRpb24oaHgsIGh5KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZWFjaCBjZWxsJ3MgaGlnaGxpZ2h0IGJvcmRlclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICB0aGlzLnJlZHJhd0NlbGxWaXN1YWwoaSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdDZWxsVmlzdWFsKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3YgPSB0aGlzLmNlbGxWaXN1YWxzW2lkeF07XG4gICAgY29uc3QgY3MgPSB0aGlzLkwuY2VsbFNpemU7XG4gICAgY29uc3QgZmlsbGVkID0gdGhpcy5maWxsZWRDZWxsc1tpZHhdO1xuXG4gICAgY3YuaGlnaGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgY3YudGV4dFBpbGwuY2xlYXIoKTtcblxuICAgIGlmIChmaWxsZWQpIHtcbiAgICAgIGNvbnN0IGtpbmQgPSBmaWxsZWQuZGVncmVlID09PSAyID8gJ3gyJyA6IGZpbGxlZC5kZWdyZWUgPT09IDEgPyAneCcgOiAnY29uc3QnO1xuICAgICAgY3YuYmdTcHJpdGUuc2V0VGV4dHVyZSh0aGlzLnNwcml0ZUtleUZvcktpbmQoa2luZCkpO1xuICAgICAgY3YuYmdTcHJpdGUuc2V0RGlzcGxheVNpemUoY3MsIGNzKTtcblxuICAgICAgLy8gRGFyayB0cmFuc2x1Y2VudCBiYWNraW5nIHBpbGwgc28gbWF0aCB0ZXh0IGlzIDEwMCUgY3Jpc3Agb3ZlciBicmlnaHQgZ2xvd2luZyBjZWxsc1xuICAgICAgY29uc3QgcGlsbFcgPSBjcyAqIDAuNzI7XG4gICAgICBjb25zdCBwaWxsSCA9IGNzICogMC4zODtcbiAgICAgIGN2LnRleHRQaWxsLmZpbGxTdHlsZSgweDA2MTAxZiwgMC43Nik7XG4gICAgICBjdi50ZXh0UGlsbC5maWxsUm91bmRlZFJlY3QoLXBpbGxXIC8gMiwgLXBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA4KTtcblxuICAgICAgY3YubGFiZWwuc2V0VGV4dChmb3JtYXRUZXJtKGZpbGxlZCwgZmFsc2UpKS5zZXRDb2xvcignI0ZGRkZGRicpO1xuXG4gICAgICAvLyBIaWdobGlnaHQgZGlhZ29uYWwgeC10ZXJtcyBkdXJpbmcgTWVyZ2UgcGhhc2VcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnbWVyZ2UnICYmIChpZHggPT09IDEgfHwgaWR4ID09PSAyKSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNik7XG4gICAgICAgIGN2LmhpZ2hsaWdodEdmeC5saW5lU3R5bGUoMy41LCBDT0xPUlMuYW1iZXIsIHB1bHNlKTtcbiAgICAgICAgY3YuaGlnaGxpZ2h0R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1jcyAvIDIgKyAyLCAtY3MgLyAyICsgMiwgY3MgLSA0LCBjcyAtIDQsIDEwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY3YuYmdTcHJpdGUuc2V0VGV4dHVyZSgnY2VsbF9lbXB0eScpO1xuICAgICAgY3YuYmdTcHJpdGUuc2V0RGlzcGxheVNpemUoY3MsIGNzKTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZENlbGxJbmRleCA9PT0gaWR4O1xuICAgICAgY29uc3QgaXNUYXJnZXRlZCA9IHRoaXMudGFyZ2V0Q2VsbEluZGV4ID09PSBpZHg7XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnZ3JpZCcgJiYgKGlzSG92ZXJlZCB8fCBpc1RhcmdldGVkKSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNiArIDAuNCAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUpO1xuICAgICAgICBjdi5oaWdobGlnaHRHZngubGluZVN0eWxlKGlzSG92ZXJlZCA/IDMuNSA6IDIuNSwgQ09MT1JTLmN5YW4sIGlzSG92ZXJlZCA/IDEgOiBwdWxzZSk7XG4gICAgICAgIGN2LmhpZ2hsaWdodEdmeC5zdHJva2VSb3VuZGVkUmVjdCgtY3MgLyAyICsgMiwgLWNzIC8gMiArIDIsIGNzIC0gNCwgY3MgLSA0LCAxMCk7XG4gICAgICAgIGN2LmxhYmVsLnNldFRleHQoJz8nKS5zZXRDb2xvcihDT0xPUlMuY3lhbkhleCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdi5sYWJlbC5zZXRUZXh0KCc/Jykuc2V0Q29sb3IoJyM0NzU1NjknKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0RpYWdvbmFsQmVhbSgpOiB2b2lkIHtcbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbWVyZ2UnICYmIHRoaXMuY2FuY2VsRWZmZWN0VGltZXIgPD0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGMxID0gdGhpcy5jZWxsVmlzdWFsc1sxXTsgLy8gdG9wLXJpZ2h0IChyb3cwLCBjb2wxKVxuICAgIGNvbnN0IGMyID0gdGhpcy5jZWxsVmlzdWFsc1syXTsgLy8gYm90dG9tLWxlZnQgKHJvdzEsIGNvbDApXG5cbiAgICBjb25zdCBpc0NhbmNlbCA9IHRoaXMuY2FuY2VsRWZmZWN0VGltZXIgPiAwO1xuICAgIGNvbnN0IGNvbG9yID0gaXNDYW5jZWwgPyBDT0xPUlMudmlvbGV0IDogQ09MT1JTLmFtYmVyO1xuICAgIGNvbnN0IGFscGhhID0gaXNDYW5jZWwgPyBNYXRoLm1pbigxLCB0aGlzLmNhbmNlbEVmZmVjdFRpbWVyICogMikgOiAwLjY1ICsgMC4zICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNyk7XG5cbiAgICAvLyBHbG93aW5nIGNvbmR1aXQgY29ubmVjdGluZyB0aGUgdHdvIGRpYWdvbmFsIHgtdGVybXNcbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeC5saW5lU3R5bGUoOCwgY29sb3IsIGFscGhhICogMC4yOCk7XG4gICAgdGhpcy5kaWFnb25hbEJlYW1HZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5kaWFnb25hbEJlYW1HZngubW92ZVRvKGMxLngsIGMxLnkpO1xuICAgIHRoaXMuZGlhZ29uYWxCZWFtR2Z4LmxpbmVUbyhjMi54LCBjMi55KTtcbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeC5saW5lU3R5bGUoMywgaXNDYW5jZWwgPyAweGZmZmZmZiA6IGNvbG9yLCBhbHBoYSk7XG4gICAgdGhpcy5kaWFnb25hbEJlYW1HZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5kaWFnb25hbEJlYW1HZngubW92ZVRvKGMxLngsIGMxLnkpO1xuICAgIHRoaXMuZGlhZ29uYWxCZWFtR2Z4LmxpbmVUbyhjMi54LCBjMi55KTtcbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDZW50cmFsIG1lcmdlIG5vZGUgcHVsc2VcbiAgICBjb25zdCBteCA9IChjMS54ICsgYzIueCkgLyAyO1xuICAgIGNvbnN0IG15ID0gKGMxLnkgKyBjMi55KSAvIDI7XG4gICAgdGhpcy5kaWFnb25hbEJlYW1HZnguZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSAqIDAuOSk7XG4gICAgdGhpcy5kaWFnb25hbEJlYW1HZnguZmlsbENpcmNsZShteCwgbXksIGlzQ2FuY2VsID8gMTQgOiA3KTtcbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIGFscGhhKTtcbiAgICB0aGlzLmRpYWdvbmFsQmVhbUdmeC5zdHJva2VDaXJjbGUobXgsIG15LCBpc0NhbmNlbCA/IDIyIDogMTEpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBUUkFZIFZJU1VBTFMgJiBEUkFHL1RBUCBJTlRFUkFDVElPTlxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgcmVidWlsZFRyYXlWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdHYgb2YgdGhpcy50cmF5VGlsZXMpIHtcbiAgICAgIHR2LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMudHJheVRpbGVzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IG9wdCBvZiB0aGlzLnRyYXlPcHRpb25zKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjIpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGhpcy5zcHJpdGVLZXlGb3JLaW5kKG9wdC5raW5kKSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIGNvbnN0IGJvcmRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCB0ZXh0UGlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgb3B0LmxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgICBzdHJva2U6ICcjMDcxMDFFJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbc3ByaXRlLCBib3JkZXJHZngsIHRleHRQaWxsLCBsYWJlbF0pO1xuICAgICAgY29udGFpbmVyLnNldFNpemUoMTAwLCAxMDApO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgY29uc3QgdHY6IFRyYXlUaWxlVmlzdWFsID0ge1xuICAgICAgICBvcHRpb246IG9wdCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGJvcmRlckdmeCxcbiAgICAgICAgdGV4dFBpbGwsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICBob21lWDogMCxcbiAgICAgICAgaG9tZVk6IDAsXG4gICAgICAgIHdpZHRoOiAxMDAsXG4gICAgICAgIGhlaWdodDogMTAwLFxuICAgICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5oYW5kbGVUcmF5VGlsZVBvaW50ZXJEb3duKHR2LCBwb2ludGVyKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnRyYXlUaWxlcy5wdXNoKHR2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1RyYXlUaWxlKHR2OiBUcmF5VGlsZVZpc3VhbCk6IHZvaWQge1xuICAgIHR2LmJvcmRlckdmeC5jbGVhcigpO1xuICAgIHR2LnRleHRQaWxsLmNsZWFyKCk7XG5cbiAgICBpZiAodHYub3B0aW9uLnVzZWQpIHtcbiAgICAgIHR2LmNvbnRhaW5lci5zZXRBbHBoYSgwLjIpO1xuICAgICAgdHYuY29udGFpbmVyLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHR2LmNvbnRhaW5lci5zZXRBbHBoYSgxKTtcbiAgICBjb25zdCBwaWxsVyA9IE1hdGgubWluKHR2LndpZHRoICogMC44OCwgTWF0aC5tYXgoNTQsIHR2LmxhYmVsLndpZHRoICsgMTgpKTtcbiAgICBjb25zdCBwaWxsSCA9IE1hdGgubWluKHR2LmhlaWdodCAqIDAuNTIsIDM0KTtcbiAgICB0di50ZXh0UGlsbC5maWxsU3R5bGUoMHgwNjEwMWYsIDAuODIpO1xuICAgIHR2LnRleHRQaWxsLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgLyAyLCAtcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDcpO1xuXG4gICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRUaWxlSWQgPT09IHR2Lm9wdGlvbi5pZDtcbiAgICBpZiAoaXNTZWxlY3RlZCkge1xuICAgICAgY29uc3Qgc2lkZVcgPSB0di5zcHJpdGUuZGlzcGxheVdpZHRoO1xuICAgICAgY29uc3Qgc2lkZUggPSB0di5zcHJpdGUuZGlzcGxheUhlaWdodDtcbiAgICAgIHR2LmJvcmRlckdmeC5saW5lU3R5bGUoMy41LCAweGZmZmZmZiwgMSk7XG4gICAgICB0di5ib3JkZXJHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXNpZGVXIC8gMiAtIDIsIC1zaWRlSCAvIDIgLSAyLCBzaWRlVyArIDQsIHNpZGVIICsgNCwgMTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVHJheVRpbGVQb2ludGVyRG93bih0djogVHJheVRpbGVWaXN1YWwsIHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy50cmF5TG9ja1JlbWFpbmluZyA+IDAgfHwgdHYub3B0aW9uLnVzZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NlbGVicmF0aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdtZXJnZScpIHtcbiAgICAgIC8vIERpcmVjdCB0YXAgdG8gcGljayBtZXJnZSBhbnN3ZXJcbiAgICAgIHRoaXMuZXZhbHVhdGVNZXJnZUNob2ljZSh0di5vcHRpb24sIHR2LmNvbnRhaW5lci54LCB0di5jb250YWluZXIueSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUGhhc2UgQSAoR3JpZCk6IGJlZ2luIHBvdGVudGlhbCBkcmFnIE9SIHRhcFxuICAgIHRoaXMuYWN0aXZlRHJhZ1RpbGUgPSB0djtcbiAgICB0di5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gcG9pbnRlci55O1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdHYuY29udGFpbmVyLnNldERlcHRoKDQwKTtcbiAgICB0di5jb250YWluZXIuc2V0U2NhbGUoMS4wOCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUdsb2JhbFBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZURyYWdUaWxlKSByZXR1cm47XG4gICAgY29uc3QgdHYgPSB0aGlzLmFjdGl2ZURyYWdUaWxlO1xuICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMuZHJhZ1N0YXJ0WCwgdGhpcy5kcmFnU3RhcnRZLCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgaWYgKGRpc3QgPiA4KSB7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgdHYuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGNvbnN0IGhpdElkeCA9IHRoaXMuZmluZENlbGxVbmRlclBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChoaXRJZHggIT09IHRoaXMuaG92ZXJlZENlbGxJbmRleCkge1xuICAgICAgICB0aGlzLmhvdmVyZWRDZWxsSW5kZXggPSBoaXRJZHg7XG4gICAgICAgIHRoaXMucmVkcmF3SGVhZGVyc0FuZEhpZ2hsaWdodHMoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUdsb2JhbFBvaW50ZXJVcChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVEcmFnVGlsZSkgcmV0dXJuO1xuICAgIGNvbnN0IHR2ID0gdGhpcy5hY3RpdmVEcmFnVGlsZTtcbiAgICB0aGlzLmFjdGl2ZURyYWdUaWxlID0gbnVsbDtcbiAgICB0di5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdHYuY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICB0di5jb250YWluZXIuc2V0U2NhbGUoMSk7XG5cbiAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgIGNvbnN0IGRyb3BJZHggPSB0aGlzLmZpbmRDZWxsVW5kZXJQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmhvdmVyZWRDZWxsSW5kZXggPSBudWxsO1xuICAgICAgaWYgKGRyb3BJZHggIT09IG51bGwgJiYgdGhpcy5maWxsZWRDZWxsc1tkcm9wSWR4XSA9PT0gbnVsbCkge1xuICAgICAgICB0aGlzLnRyeVBsYWNlVGlsZUluQ2VsbCh0diwgZHJvcElkeCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNuYXBUaWxlSG9tZSh0dik7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZHJhd0hlYWRlcnNBbmRIaWdobGlnaHRzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gV2FzIGEgY2xlYW4gdGFwIChubyBkcmFnKTpcbiAgICAvLyBJZiBhIGNlbGwgaXMgdGFyZ2V0ZWQgYW5kIGVtcHR5LCBwbGFjZSBkaXJlY3RseSBpbnRvIGl0ISBPdGhlcndpc2UgdG9nZ2xlIHNlbGVjdGlvbi5cbiAgICBpZiAodGhpcy50YXJnZXRDZWxsSW5kZXggIT09IG51bGwgJiYgdGhpcy5maWxsZWRDZWxsc1t0aGlzLnRhcmdldENlbGxJbmRleF0gPT09IG51bGwpIHtcbiAgICAgIHRoaXMudHJ5UGxhY2VUaWxlSW5DZWxsKHR2LCB0aGlzLnRhcmdldENlbGxJbmRleCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlSWQgPSB0aGlzLnNlbGVjdGVkVGlsZUlkID09PSB0di5vcHRpb24uaWQgPyBudWxsIDogdHYub3B0aW9uLmlkO1xuICAgICAgdGhpcy5zZngucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMudHJheVRpbGVzLmZvckVhY2goKHQpID0+IHRoaXMucmVkcmF3VHJheVRpbGUodCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2VsbFRhcChjZWxsSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnZ3JpZCcgfHwgdGhpcy50cmF5TG9ja1JlbWFpbmluZyA+IDApIHJldHVybjtcbiAgICBpZiAodGhpcy5maWxsZWRDZWxsc1tjZWxsSWR4XSAhPT0gbnVsbCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUaWxlSWQpIHtcbiAgICAgIGNvbnN0IHR2ID0gdGhpcy50cmF5VGlsZXMuZmluZCgodCkgPT4gdC5vcHRpb24uaWQgPT09IHRoaXMuc2VsZWN0ZWRUaWxlSWQgJiYgIXQub3B0aW9uLnVzZWQpO1xuICAgICAgaWYgKHR2KSB7XG4gICAgICAgIHRoaXMudHJ5UGxhY2VUaWxlSW5DZWxsKHR2LCBjZWxsSWR4KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudGFyZ2V0Q2VsbEluZGV4ID0gY2VsbElkeDtcbiAgICB0aGlzLnNmeC5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMucmVkcmF3SGVhZGVyc0FuZEhpZ2hsaWdodHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZENlbGxVbmRlclBvaW50KHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBudW1iZXIgfCBudWxsIHtcbiAgICBjb25zdCBoYWxmID0gdGhpcy5MLmNlbGxTaXplICogMC41NjtcbiAgICBmb3IgKGNvbnN0IGN2IG9mIHRoaXMuY2VsbFZpc3VhbHMpIHtcbiAgICAgIGlmIChNYXRoLmFicyhweCAtIGN2LngpIDw9IGhhbGYgJiYgTWF0aC5hYnMocHkgLSBjdi55KSA8PSBoYWxmKSB7XG4gICAgICAgIHJldHVybiBjdi5pbmRleDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIHNuYXBUaWxlSG9tZSh0djogVHJheVRpbGVWaXN1YWwpOiB2b2lkIHtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHYuY29udGFpbmVyLFxuICAgICAgeDogdHYuaG9tZVgsXG4gICAgICB5OiB0di5ob21lWSxcbiAgICAgIGR1cmF0aW9uOiAxNTAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gR0FNRVBMQVkgRVZBTFVBVElPTiAoR1JJRCBQTEFDRU1FTlQsIE1FUkdFLCBTUEVDSUFMIFBST0RVQ1RTKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgdHJ5UGxhY2VUaWxlSW5DZWxsKHR2OiBUcmF5VGlsZVZpc3VhbCwgY2VsbElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZXhwZWN0ZWQgPSB0aGlzLnByb2JsZW0uY2VsbHNbY2VsbElkeF07XG4gICAgY29uc3QgY3YgPSB0aGlzLmNlbGxWaXN1YWxzW2NlbGxJZHhdO1xuXG4gICAgaWYgKHRlcm1zRXF1YWwodHYub3B0aW9uLnRlcm0sIGV4cGVjdGVkKSkge1xuICAgICAgLy8gQ09SUkVDVCBQTEFDRU1FTlQhXG4gICAgICB0aGlzLmZpbGxlZENlbGxzW2NlbGxJZHhdID0geyAuLi5leHBlY3RlZCB9O1xuICAgICAgdHYub3B0aW9uLnVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zZWxlY3RlZFRpbGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnJlZHJhd1RyYXlUaWxlKHR2KTtcbiAgICAgIHR2LmNvbnRhaW5lci5zZXRQb3NpdGlvbih0di5ob21lWCwgdHYuaG9tZVkpO1xuXG4gICAgICBjb25zdCBwdHMgPSA1MCAqIHRoaXMuZ2V0TXVsdGlwbGllcigpO1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICB0aGlzLnNmeC5wbGF5U25hcCh0aGlzLmdldE11bHRpcGxpZXIoKSk7XG5cbiAgICAgIC8vIFBvcCArIGVsZWN0cmljYWwgZmxhc2ggVkZYXG4gICAgICB0aGlzLnJlZHJhd0NlbGxWaXN1YWwoY2VsbElkeCk7XG4gICAgICBjdi5jb250YWluZXIuc2V0U2NhbGUoMS4xNCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjdi5jb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICBkdXJhdGlvbjogMjAwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhjdi54LCBjdi55LCB0aGlzLmNvbG9yTnVtRm9yS2luZCh0di5vcHRpb24ua2luZCksIDE4KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGArJHtwdHN9ICBMT0NLRUQhYCwgdGhpcy5jb2xvckhleEZvcktpbmQodHYub3B0aW9uLmtpbmQpKTtcblxuICAgICAgLy8gQWR2YW5jZSB0YXJnZXRDZWxsSW5kZXggdG8gbmV4dCBlbXB0eSBjZWxsXG4gICAgICBjb25zdCBuZXh0RW1wdHkgPSB0aGlzLmZpbGxlZENlbGxzLmZpbmRJbmRleCgoYykgPT4gYyA9PT0gbnVsbCk7XG4gICAgICB0aGlzLnRhcmdldENlbGxJbmRleCA9IG5leHRFbXB0eSA9PT0gLTEgPyBudWxsIDogbmV4dEVtcHR5O1xuICAgICAgdGhpcy5yZWRyYXdIZWFkZXJzQW5kSGlnaGxpZ2h0cygpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICB0aGlzLnJlZnJlc2hCYW5uZXJBbmRPdXRwdXQoKTtcblxuICAgICAgaWYgKG5leHRFbXB0eSA9PT0gLTEpIHtcbiAgICAgICAgdGhpcy5lbnRlck1lcmdlUGhhc2UoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV1JPTkcgVElMRSAtPiBTSE9SVCBDSVJDVUlUIVxuICAgICAgdGhpcy5zbmFwVGlsZUhvbWUodHYpO1xuICAgICAgdGhpcy5zZWxlY3RlZFRpbGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnRyYXlUaWxlcy5mb3JFYWNoKCh0KSA9PiB0aGlzLnJlZHJhd1RyYXlUaWxlKHQpKTtcbiAgICAgIHRoaXMudHJpZ2dlclNob3J0Q2lyY3VpdChjdi54LCBjdi55LCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnRlck1lcmdlUGhhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdtZXJnZSc7XG4gICAgdGhpcy50YXJnZXRDZWxsSW5kZXggPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENlbGxJbmRleCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFRpbGVJZCA9IG51bGw7XG4gICAgdGhpcy50cmF5T3B0aW9ucyA9IGJ1aWxkTWVyZ2VUcmF5T3B0aW9ucyh0aGlzLnByb2JsZW0sIHRoaXMucm91bmRJbmRleCArIDMpO1xuICAgIHRoaXMucmVidWlsZFRyYXlWaXN1YWxzKCk7XG4gICAgdGhpcy5yZWZyZXNoQmFubmVyQW5kT3V0cHV0KCk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KCcyXHUwMEQ3MiBHUklEIExPQ0tFRCBcdTIwMTQgTUVSR0UgRElBR09OQUwgeC1URVJNUyEnLCBDT0xPUlMuYW1iZXJIZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZU1lcmdlQ2hvaWNlKG9wdDogVGlsZU9wdGlvbiwgZnhYOiBudW1iZXIsIGZ4WTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29ycmVjdCA9IHRoaXMucHJvYmxlbS5tZXJnZWRNaWRkbGU7XG4gICAgY29uc3QgaXNDb3JyZWN0ID0gb3B0LnRlcm0uY29lZmYgPT09IGNvcnJlY3QuY29lZmY7XG5cbiAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICBjb25zdCBjMSA9IHRoaXMuY2VsbFZpc3VhbHNbMV07XG4gICAgICBjb25zdCBjMiA9IHRoaXMuY2VsbFZpc3VhbHNbMl07XG4gICAgICBjb25zdCBtaWRYID0gKGMxLnggKyBjMi54KSAvIDI7XG4gICAgICBjb25zdCBtaWRZID0gKGMxLnkgKyBjMi55KSAvIDI7XG5cbiAgICAgIGlmIChjb3JyZWN0LmNvZWZmID09PSAwKSB7XG4gICAgICAgIC8vIERpZmZlcmVuY2Ugb2YgU3F1YXJlcyBwaGFzZS1jYW5jZWxsYXRpb24hXG4gICAgICAgIHRoaXMuc2Z4LnBsYXlDYW5jZWwoKTtcbiAgICAgICAgdGhpcy5jYW5jZWxFZmZlY3RUaW1lciA9IDEuMjtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhtaWRYLCBtaWRZLCBDT0xPUlMudmlvbGV0LCAzMCk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3MobWlkWCwgbWlkWSwgMHhmZmZmZmYsIDE0KTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1BIQVNFIENBTkNFTEVEISAgK2FiIC0gYWIgPSAwJywgQ09MT1JTLnZpb2xldEhleCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNmeC5wbGF5TWVyZ2UoKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhtaWRYLCBtaWRZLCBDT0xPUlMuYW1iZXIsIDI0KTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYE1FUkdFRCAke2Zvcm1hdFRlcm0oY29ycmVjdCwgdHJ1ZSl9IWAsIENPTE9SUy5hbWJlckhleCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuY29tcGxldGVSb3VuZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDaGVjayBmb3IgUGVyZmVjdCBTcXVhcmUgbmFpdmUtc3F1YXJpbmcgb21pc3Npb24gdHJhcCFcbiAgICAgIGNvbnN0IGlzSG9sZVRyYXAgPSBCb29sZWFuKG9wdC5pc09taXRUcmFwICYmIHRoaXMucHJvYmxlbS50eXBlID09PSAncGVyZmVjdF9zcXVhcmUnKTtcbiAgICAgIHRoaXMudHJpZ2dlclNob3J0Q2lyY3VpdChmeFgsIGZ4WSwgaXNIb2xlVHJhcCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU2hvcnRDaXJjdWl0KHg6IG51bWJlciwgeTogbnVtYmVyLCBpc0hvbGVUcmFwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5taXN0YWtlc1RoaXNSb3VuZCsrO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnRyYXlMb2NrUmVtYWluaW5nID0gVFJBWV9MT0NLX0RVUkFUSU9OO1xuXG4gICAgaWYgKGlzSG9sZVRyYXApIHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlIb2xlV2FybmluZygpO1xuICAgICAgdGhpcy5zZngucGxheVNob3J0Q2lyY3VpdCgpO1xuICAgICAgdGhpcy5ob2xlV2FybmluZ1RpbWVyID0gMi40O1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ0dBUElORyBIT0xFISAoYSBcdTAwQjEgYilcdTAwQjIgbmVlZHMgdGhlIDJhYiBjcm9zcy10ZXJtIScsIENPTE9SUy5yZWRIZXgpO1xuICAgICAgY29uc3QgYzEgPSB0aGlzLmNlbGxWaXN1YWxzWzFdO1xuICAgICAgY29uc3QgYzIgPSB0aGlzLmNlbGxWaXN1YWxzWzJdO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcygoYzEueCArIGMyLngpIC8gMiwgKGMxLnkgKyBjMi55KSAvIDIsIENPTE9SUy5yZWQsIDM0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZngucGxheVNob3J0Q2lyY3VpdCgpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1NIT1JUIENJUkNVSVQhIFRSQVkgTE9DS0VEIDEuNXMnLCBDT0xPUlMucmVkSGV4KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3MoeCwgeSwgQ09MT1JTLnJlZCwgMjYpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh4LCB5LCBDT0xPUlMuYW1iZXIsIDE0KTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNzAsIDAuMDA2KTtcbiAgICB0aGlzLnRyYXlMb2NrQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5yZWRyYXdUcmF5TG9jaygpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVJvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnY2VsZWJyYXRpbmcnO1xuICAgIHRoaXMuaG9sZVdhcm5pbmdUaW1lciA9IDA7XG4gICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5jbGVhcigpO1xuICAgIHRoaXMuaG9sZVdhcm5pbmdUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3Qgd2FzUGVyZmVjdCA9IHRoaXMubWlzdGFrZXNUaGlzUm91bmQgPT09IDA7XG4gICAgaWYgKHdhc1BlcmZlY3QpIHtcbiAgICAgIHRoaXMuc3RyZWFrKys7XG4gICAgICB0aGlzLnBlcmZlY3RCdWlsZHMrKztcbiAgICAgIHRoaXMuYmVzdFN0cmVha1J1biA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVha1J1biwgdGhpcy5nZXRNdWx0aXBsaWVyKCkpO1xuICAgIH1cblxuICAgIGNvbnN0IHJvdW5kQm9udXMgPSAod2FzUGVyZmVjdCA/IDIwMCA6IDEwMCkgKiB0aGlzLmdldE11bHRpcGxpZXIoKTtcbiAgICB0aGlzLnNjb3JlICs9IHJvdW5kQm9udXM7XG5cbiAgICAvLyBQZXJzaXN0IGxpZmV0aW1lIGhpZ2ggc2NvcmUgJiBzdHJlYWtcbiAgICBjb25zdCBuZXdIaWdoID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIGNvbnN0IG5ld0Jlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWssIHRoaXMuZ2V0TXVsdGlwbGllcigpKTtcbiAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogbmV3SGlnaCxcbiAgICAgIGJlc3RTdHJlYWs6IG5ld0Jlc3RTdHJlYWssXG4gICAgICB0b3RhbEJ1aWx0OiB0aGlzLnNhdmVEYXRhLnRvdGFsQnVpbHQgKyAxLFxuICAgIH07XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3NvbGFyX2ZvaWxfZm91bmRyeV9zYXZlJywgdGhpcy5zYXZlRGF0YSk7XG5cbiAgICB0aGlzLnNmeC5wbGF5Q29tcGxldGUoKTtcblxuICAgIC8vIENlbGVicmF0ZSBhY3Jvc3MgYWxsIDQgY2VsbHNcbiAgICBmb3IgKGNvbnN0IGN2IG9mIHRoaXMuY2VsbFZpc3VhbHMpIHtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3MoY3YueCwgY3YueSwgQ09MT1JTLmVtZXJhbGQsIDEwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGN2LmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGVYOiAxLjA3LFxuICAgICAgICBzY2FsZVk6IDEuMDcsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBIaWRlIG1lcmdlIHRpbGVzIGFuZCBzaG93IGNyaXNwIGVuZXJnaXplZCBzdGF0dXMgcmVhZG91dFxuICAgIGZvciAoY29uc3QgdHYgb2YgdGhpcy50cmF5VGlsZXMpIHtcbiAgICAgIHR2LmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHR2LmNvbnRhaW5lci5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgICB9XG4gICAgY29uc3Qgc3RhdHVzTGluZSA9IHdhc1BlcmZlY3RcbiAgICAgID8gYFBFUkZFQ1QgQlVJTEQhXFxuKyR7cm91bmRCb251c30gUFRTICAoJHt0aGlzLmdldE11bHRpcGxpZXIoKX1cdTAwRDcgU1RSRUFLKWBcbiAgICAgIDogYEFSUkFZIE9OTElORSFcXG4rJHtyb3VuZEJvbnVzfSBQVFNgO1xuICAgIHRoaXMudHJheUNvbXBsZXRlVGV4dC5zZXRUZXh0KHN0YXR1c0xpbmUpLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLm5leHRCdG5Db250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnJvdW5kQWR2YW5jZVRpbWVyID0gMi42O1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIHRoaXMucmVmcmVzaEJhbm5lckFuZE91dHB1dCgpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvTmV4dFJvdW5kKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdjZWxlYnJhdGluZycpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuZW5kbGVzc01vZGUgJiYgdGhpcy5yb3VuZEluZGV4ICsgMSA+PSBUT1RBTF9TSElGVF9ST1VORFMpIHtcbiAgICAgIHRoaXMuc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnJvdW5kSW5kZXggKyAxKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gS0VZQk9BUkQgJiBERUJVRyBIRUxQRVJTXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGV2OiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICB0aGlzLnNmeC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnY2VsZWJyYXRpbmcnICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0Um91bmQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy50cmF5TG9ja1JlbWFpbmluZyA8PSAwKSB7XG4gICAgICBjb25zdCBudW0gPSBwYXJzZUludChldi5rZXksIDEwKTtcbiAgICAgIGlmIChudW0gPj0gMSAmJiBudW0gPD0gdGhpcy50cmF5VGlsZXMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IHR2ID0gdGhpcy50cmF5VGlsZXNbbnVtIC0gMV07XG4gICAgICAgIGlmICh0diAmJiAhdHYub3B0aW9uLnVzZWQpIHtcbiAgICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ21lcmdlJykge1xuICAgICAgICAgICAgdGhpcy5ldmFsdWF0ZU1lcmdlQ2hvaWNlKHR2Lm9wdGlvbiwgdHYuY29udGFpbmVyLngsIHR2LmNvbnRhaW5lci55KTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdncmlkJyAmJiB0aGlzLnRhcmdldENlbGxJbmRleCAhPT0gbnVsbCkge1xuICAgICAgICAgICAgdGhpcy50cnlQbGFjZVRpbGVJbkNlbGwodHYsIHRoaXMudGFyZ2V0Q2VsbEluZGV4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRlYnVnUGxhY2VDb3JyZWN0TmV4dCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnZ3JpZCcgfHwgdGhpcy50cmF5TG9ja1JlbWFpbmluZyA+IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpZHggPSB0aGlzLmZpbGxlZENlbGxzLmZpbmRJbmRleCgoYykgPT4gYyA9PT0gbnVsbCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBleHBlY3RlZCA9IHRoaXMucHJvYmxlbS5jZWxsc1tpZHhdO1xuICAgIGNvbnN0IHR2ID0gdGhpcy50cmF5VGlsZXMuZmluZCgodCkgPT4gIXQub3B0aW9uLnVzZWQgJiYgdGVybXNFcXVhbCh0Lm9wdGlvbi50ZXJtLCBleHBlY3RlZCkpO1xuICAgIGlmICghdHYpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnRyeVBsYWNlVGlsZUluQ2VsbCh0diwgaWR4KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZGVidWdUcmlnZ2VyU2hvcnRDaXJjdWl0KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdncmlkJyB8fCB0aGlzLnRyYXlMb2NrUmVtYWluaW5nID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuZmlsbGVkQ2VsbHMuZmluZEluZGV4KChjKSA9PiBjID09PSBudWxsKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGV4cGVjdGVkID0gdGhpcy5wcm9ibGVtLmNlbGxzW2lkeF07XG4gICAgY29uc3QgdHYgPSB0aGlzLnRyYXlUaWxlcy5maW5kKCh0KSA9PiAhdC5vcHRpb24udXNlZCAmJiAhdGVybXNFcXVhbCh0Lm9wdGlvbi50ZXJtLCBleHBlY3RlZCkpO1xuICAgIGlmICghdHYpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnRyeVBsYWNlVGlsZUluQ2VsbCh0diwgaWR4KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZGVidWdDb21wbGV0ZU1lcmdlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdtZXJnZScgfHwgdGhpcy50cmF5TG9ja1JlbWFpbmluZyA+IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb3JyZWN0ID0gdGhpcy5wcm9ibGVtLm1lcmdlZE1pZGRsZTtcbiAgICBjb25zdCB0diA9IHRoaXMudHJheVRpbGVzLmZpbmQoKHQpID0+IHQub3B0aW9uLnRlcm0uY29lZmYgPT09IGNvcnJlY3QuY29lZmYpO1xuICAgIGlmICghdHYpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmV2YWx1YXRlTWVyZ2VDaG9pY2UodHYub3B0aW9uLCB0di5jb250YWluZXIueCwgdHYuY29udGFpbmVyLnkpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBWRlggJiBTSU1VTEFUSU9OIExPT1BcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGNvbG9ySGV4OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRUZXh0KG1lc3NhZ2UpLnNldENvbG9yKGNvbG9ySGV4KS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDEpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDEuNjU7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMzQ7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgIG1heExpZmUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3VHJheUxvY2soKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMuTDtcbiAgICB0aGlzLnRyYXlMb2NrR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMudHJheUxvY2tSZW1haW5pbmcgPD0gMCkge1xuICAgICAgdGhpcy50cmF5TG9ja0NvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBodyA9IEwudHJheVcgLyAyO1xuICAgIGNvbnN0IGhoID0gTC50cmF5SCAvIDI7XG4gICAgdGhpcy50cmF5TG9ja0dmeC5maWxsU3R5bGUoMHgyYTA4MTIsIDAuODYpO1xuICAgIHRoaXMudHJheUxvY2tHZngubGluZVN0eWxlKDIuNSwgQ09MT1JTLnJlZCwgMC45NSk7XG4gICAgdGhpcy50cmF5TG9ja0dmeC5maWxsUm91bmRlZFJlY3QoLWh3LCAtaGgsIEwudHJheVcsIEwudHJheUgsIDEyKTtcbiAgICB0aGlzLnRyYXlMb2NrR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1odywgLWhoLCBMLnRyYXlXLCBMLnRyYXlILCAxMik7XG5cbiAgICAvLyBDb29sZG93biBwcm9ncmVzcyBiYXJcbiAgICBjb25zdCByYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudHJheUxvY2tSZW1haW5pbmcgLyBUUkFZX0xPQ0tfRFVSQVRJT04sIDAsIDEpO1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigyMjAsIEwudHJheVcgLSA0MCk7XG4gICAgY29uc3QgYmFySCA9IDEwO1xuICAgIHRoaXMudHJheUxvY2tHZnguZmlsbFN0eWxlKDB4NGMwNTE5LCAxKTtcbiAgICB0aGlzLnRyYXlMb2NrR2Z4LmZpbGxSb3VuZGVkUmVjdCgtYmFyVyAvIDIsIDE4LCBiYXJXLCBiYXJILCA1KTtcbiAgICB0aGlzLnRyYXlMb2NrR2Z4LmZpbGxTdHlsZShDT0xPUlMucmVkLCAxKTtcbiAgICB0aGlzLnRyYXlMb2NrR2Z4LmZpbGxSb3VuZGVkUmVjdCgtYmFyVyAvIDIsIDE4LCBiYXJXICogcmF0aW8sIGJhckgsIDUpO1xuXG4gICAgdGhpcy50cmF5TG9ja1RleHQuc2V0VGV4dChgU0hPUlQgQ0lSQ1VJVCBcdTIwMTQgJHt0aGlzLnRyYXlMb2NrUmVtYWluaW5nLnRvRml4ZWQoMSl9c2ApO1xuICAgIHRoaXMudHJheUxvY2tUZXh0LnNldFBvc2l0aW9uKDAsIC0xMCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0hvbGVXYXJuaW5nKCk6IHZvaWQge1xuICAgIHRoaXMuaG9sZU92ZXJsYXlHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5ob2xlV2FybmluZ1RpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuaG9sZVdhcm5pbmdUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGMxID0gdGhpcy5jZWxsVmlzdWFsc1sxXTtcbiAgICBjb25zdCBjMiA9IHRoaXMuY2VsbFZpc3VhbHNbMl07XG4gICAgY29uc3QgY3MgPSB0aGlzLkwuY2VsbFNpemU7XG4gICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE0KTtcblxuICAgIC8vIERyYXcgZ2FwaW5nIHZvaWQgaG9sZXMgb3ZlciBib3RoIGRpYWdvbmFsIGNyb3NzLXRlcm0gY2VsbHMhXG4gICAgZm9yIChjb25zdCBjdiBvZiBbYzEsIGMyXSkge1xuICAgICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5maWxsU3R5bGUoMHgwNTAzMGEsIDAuODYpO1xuICAgICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5saW5lU3R5bGUoMy41LCBDT0xPUlMucmVkLCBwdWxzZSk7XG4gICAgICB0aGlzLmhvbGVPdmVybGF5R2Z4LmZpbGxSb3VuZGVkUmVjdChjdi54IC0gY3MgKiAwLjQyLCBjdi55IC0gY3MgKiAwLjQyLCBjcyAqIDAuODQsIGNzICogMC44NCwgMTApO1xuICAgICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5zdHJva2VSb3VuZGVkUmVjdChjdi54IC0gY3MgKiAwLjQyLCBjdi55IC0gY3MgKiAwLjQyLCBjcyAqIDAuODQsIGNzICogMC44NCwgMTApO1xuXG4gICAgICAvLyBYIGhhemFyZCBjcm9zcyBpbnNpZGUgdGhlIG1pc3Npbmcgdm9pZFxuICAgICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5saW5lU3R5bGUoMywgQ09MT1JTLnJlZCwgcHVsc2UgKiAwLjkpO1xuICAgICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuaG9sZU92ZXJsYXlHZngubW92ZVRvKGN2LnggLSBjcyAqIDAuMjIsIGN2LnkgLSBjcyAqIDAuMjIpO1xuICAgICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5saW5lVG8oY3YueCArIGNzICogMC4yMiwgY3YueSArIGNzICogMC4yMik7XG4gICAgICB0aGlzLmhvbGVPdmVybGF5R2Z4Lm1vdmVUbyhjdi54ICsgY3MgKiAwLjIyLCBjdi55IC0gY3MgKiAwLjIyKTtcbiAgICAgIHRoaXMuaG9sZU92ZXJsYXlHZngubGluZVRvKGN2LnggLSBjcyAqIDAuMjIsIGN2LnkgKyBjcyAqIDAuMjIpO1xuICAgICAgdGhpcy5ob2xlT3ZlcmxheUdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgY29uc3QgbWlkWCA9IChjMS54ICsgYzIueCkgLyAyO1xuICAgIGNvbnN0IG1pZFkgPSAoYzEueSArIGMyLnkpIC8gMjtcbiAgICB0aGlzLmhvbGVXYXJuaW5nVGV4dFxuICAgICAgLnNldFRleHQoJ0dBUElORyBIT0xFIVxcbk1pc3NpbmcgMmFiIGNyb3NzLXRlcm0hJylcbiAgICAgIC5zZXRQb3NpdGlvbihtaWRYLCBtaWRZKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbWJpZW50Qmx1ZXByaW50KCk6IHZvaWQge1xuICAgIHRoaXMuYW1iaWVudEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHsgdywgaCB9ID0gdGhpcy5MO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLmFtYmllbnROb2Rlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjE0ICsgMC4yICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogbi5zcGVlZCArIG4ucGhhc2UpO1xuICAgICAgY29uc3QgeCA9IG4ueEZyYWMgKiB3O1xuICAgICAgY29uc3QgeSA9IG4ueUZyYWMgKiBoO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxTdHlsZShDT0xPUlMuY3lhbiwgYWxwaGEpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxDaXJjbGUoeCwgeSwgbi5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gU2hvcnQtY2lyY3VpdCB0cmF5IGxvY2sgY291bnRkb3duXG4gICAgaWYgKHRoaXMudHJheUxvY2tSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLnRyYXlMb2NrUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50cmF5TG9ja1JlbWFpbmluZyAtIGR0KTtcbiAgICAgIHRoaXMucmVkcmF3VHJheUxvY2soKTtcbiAgICB9XG5cbiAgICAvLyBIb2xlIHdhcm5pbmcgdGltZXJcbiAgICBpZiAodGhpcy5ob2xlV2FybmluZ1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5ob2xlV2FybmluZ1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5ob2xlV2FybmluZ1RpbWVyIC0gZHQpO1xuICAgICAgdGhpcy5yZWRyYXdIb2xlV2FybmluZygpO1xuICAgIH1cblxuICAgIC8vIENhbmNlbCBlZmZlY3QgdGltZXJcbiAgICBpZiAodGhpcy5jYW5jZWxFZmZlY3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuY2FuY2VsRWZmZWN0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNhbmNlbEVmZmVjdFRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIFRvYXN0IGZhZGVcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy50b2FzdFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwLjM1KSB7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIHRoaXMudG9hc3RUaW1lciAvIDAuMzUpKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRvYXN0VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBdXRvLWFkdmFuY2UgYWZ0ZXIgY2VsZWJyYXRpb25cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnY2VsZWJyYXRpbmcnICYmIHRoaXMucm91bmRBZHZhbmNlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnJvdW5kQWR2YW5jZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucm91bmRBZHZhbmNlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRSb3VuZCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXJrcyBwaHlzaWNzICYgcmVuZGVyaW5nXG4gICAgdGhpcy52ZnhHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICBzLnZ5ICo9IDAuOTQ7XG4gICAgICBjb25zdCBhID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgdGhpcy52ZnhHZnguZmlsbFN0eWxlKHMuY29sb3IsIGEpO1xuICAgICAgdGhpcy52ZnhHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5zaXplICogYSk7XG4gICAgfVxuXG4gICAgLy8gUmVkcmF3IHB1bHNpbmcgaGlnaGxpZ2h0cyAmIGJlYW1zXG4gICAgdGhpcy5kcmF3QW1iaWVudEJsdWVwcmludCgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2dyaWQnICYmIHRoaXMudGFyZ2V0Q2VsbEluZGV4ICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMucmVkcmF3Q2VsbFZpc3VhbCh0aGlzLnRhcmdldENlbGxJbmRleCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZXJnZScpIHtcbiAgICAgICAgdGhpcy5yZWRyYXdDZWxsVmlzdWFsKDEpO1xuICAgICAgICB0aGlzLnJlZHJhd0NlbGxWaXN1YWwoMik7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZHJhd0RpYWdvbmFsQmVhbSgpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHsgUHJvYmxlbSwgUHJvYmxlbVR5cGUsIFRlcm0sIFRlcm1LaW5kLCBUaWxlT3B0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUZXJtS2luZCh0ZXJtOiBUZXJtKTogVGVybUtpbmQge1xuICBpZiAodGVybS5jb2VmZiA9PT0gMCkgcmV0dXJuICd6ZXJvJztcbiAgaWYgKHRlcm0uZGVncmVlID09PSAyKSByZXR1cm4gJ3gyJztcbiAgaWYgKHRlcm0uZGVncmVlID09PSAxKSByZXR1cm4gJ3gnO1xuICByZXR1cm4gJ2NvbnN0Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlcm1zRXF1YWwoYTogVGVybSwgYjogVGVybSk6IGJvb2xlYW4ge1xuICBpZiAoYS5jb2VmZiA9PT0gMCAmJiBiLmNvZWZmID09PSAwKSByZXR1cm4gdHJ1ZTtcbiAgcmV0dXJuIGEuY29lZmYgPT09IGIuY29lZmYgJiYgYS5kZWdyZWUgPT09IGIuZGVncmVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbXVsdGlwbHlUZXJtcyhhOiBUZXJtLCBiOiBUZXJtKTogVGVybSB7XG4gIGNvbnN0IGNvZWZmID0gYS5jb2VmZiAqIGIuY29lZmY7XG4gIGNvbnN0IGRlZ3JlZSA9IE1hdGgubWluKDIsIGEuZGVncmVlICsgYi5kZWdyZWUpIGFzIDAgfCAxIHwgMjtcbiAgcmV0dXJuIHsgY29lZmYsIGRlZ3JlZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0VGVybSh0ZXJtOiBUZXJtLCBzaG93TGVhZGluZ1BsdXMgPSBmYWxzZSk6IHN0cmluZyB7XG4gIGNvbnN0IHsgY29lZmYsIGRlZ3JlZSB9ID0gdGVybTtcbiAgaWYgKGNvZWZmID09PSAwKSByZXR1cm4gJzAnO1xuICBjb25zdCBzaWduID0gY29lZmYgPCAwID8gJy0nIDogc2hvd0xlYWRpbmdQbHVzID8gJysnIDogJyc7XG4gIGNvbnN0IGFicyA9IE1hdGguYWJzKGNvZWZmKTtcbiAgaWYgKGRlZ3JlZSA9PT0gMCkgcmV0dXJuIGAke3NpZ259JHthYnN9YDtcbiAgY29uc3QgdmFyUGFydCA9IGRlZ3JlZSA9PT0gMiA/ICd4XHUwMEIyJyA6ICd4JztcbiAgaWYgKGFicyA9PT0gMSkgcmV0dXJuIGAke3NpZ259JHt2YXJQYXJ0fWA7XG4gIHJldHVybiBgJHtzaWdufSR7YWJzfSR7dmFyUGFydH1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0Qmlub21pYWwodDA6IFRlcm0sIHQxOiBUZXJtKTogc3RyaW5nIHtcbiAgY29uc3QgZmlyc3QgPSBmb3JtYXRUZXJtKHQwLCBmYWxzZSk7XG4gIGNvbnN0IHNpZ24gPSB0MS5jb2VmZiA8IDAgPyAnIC0gJyA6ICcgKyAnO1xuICBjb25zdCBzZWNvbmQgPSBmb3JtYXRUZXJtKHsgY29lZmY6IE1hdGguYWJzKHQxLmNvZWZmKSwgZGVncmVlOiB0MS5kZWdyZWUgfSwgZmFsc2UpO1xuICByZXR1cm4gYCgke2ZpcnN0fSR7c2lnbn0ke3NlY29uZH0pYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEZpbmFsUG9seW5vbWlhbCh4MjogVGVybSwgbWlkOiBUZXJtLCBjb25zdGFudDogVGVybSk6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICBpZiAoeDIuY29lZmYgIT09IDApIHtcbiAgICBwYXJ0cy5wdXNoKGZvcm1hdFRlcm0oeDIsIGZhbHNlKSk7XG4gIH1cbiAgaWYgKG1pZC5jb2VmZiAhPT0gMCkge1xuICAgIGNvbnN0IHNpZ24gPSBtaWQuY29lZmYgPCAwID8gJyAtICcgOiAnICsgJztcbiAgICBwYXJ0cy5wdXNoKGAke3NpZ259JHtmb3JtYXRUZXJtKHsgY29lZmY6IE1hdGguYWJzKG1pZC5jb2VmZiksIGRlZ3JlZTogMSB9LCBmYWxzZSl9YCk7XG4gIH1cbiAgaWYgKGNvbnN0YW50LmNvZWZmICE9PSAwKSB7XG4gICAgY29uc3Qgc2lnbiA9IGNvbnN0YW50LmNvZWZmIDwgMCA/ICcgLSAnIDogJyArICc7XG4gICAgcGFydHMucHVzaChgJHtzaWdufSR7TWF0aC5hYnMoY29uc3RhbnQuY29lZmYpfWApO1xuICB9XG4gIHJldHVybiBwYXJ0cy5qb2luKCcnKSB8fCAnMCc7XG59XG5cbmZ1bmN0aW9uIG1ha2VQcm9ibGVtKFxuICBpZDogc3RyaW5nLFxuICB0aWVyOiBudW1iZXIsXG4gIHR5cGU6IFByb2JsZW1UeXBlLFxuICBhMTogbnVtYmVyLFxuICBiMTogbnVtYmVyLFxuICBhMjogbnVtYmVyLFxuICBiMjogbnVtYmVyLFxuKTogUHJvYmxlbSB7XG4gIGNvbnN0IHRvcFRlcm1zOiBbVGVybSwgVGVybV0gPSBbXG4gICAgeyBjb2VmZjogYTEsIGRlZ3JlZTogMSB9LFxuICAgIHsgY29lZmY6IGIxLCBkZWdyZWU6IDAgfSxcbiAgXTtcbiAgY29uc3QgbGVmdFRlcm1zOiBbVGVybSwgVGVybV0gPSBbXG4gICAgeyBjb2VmZjogYTIsIGRlZ3JlZTogMSB9LFxuICAgIHsgY29lZmY6IGIyLCBkZWdyZWU6IDAgfSxcbiAgXTtcbiAgY29uc3QgYzAwID0gbXVsdGlwbHlUZXJtcyhsZWZ0VGVybXNbMF0sIHRvcFRlcm1zWzBdKTtcbiAgY29uc3QgYzAxID0gbXVsdGlwbHlUZXJtcyhsZWZ0VGVybXNbMF0sIHRvcFRlcm1zWzFdKTtcbiAgY29uc3QgYzEwID0gbXVsdGlwbHlUZXJtcyhsZWZ0VGVybXNbMV0sIHRvcFRlcm1zWzBdKTtcbiAgY29uc3QgYzExID0gbXVsdGlwbHlUZXJtcyhsZWZ0VGVybXNbMV0sIHRvcFRlcm1zWzFdKTtcbiAgY29uc3QgbWVyZ2VkTWlkZGxlOiBUZXJtID0geyBjb2VmZjogYzAxLmNvZWZmICsgYzEwLmNvZWZmLCBkZWdyZWU6IDEgfTtcblxuICBjb25zdCBpc1BlcmZlY3RTcXVhcmUgPSBhMSA9PT0gYTIgJiYgYjEgPT09IGIyO1xuICBjb25zdCBleHByZXNzaW9uID0gaXNQZXJmZWN0U3F1YXJlXG4gICAgPyBgJHtmb3JtYXRCaW5vbWlhbCh0b3BUZXJtc1swXSwgdG9wVGVybXNbMV0pfVx1MDBCMmBcbiAgICA6IGAke2Zvcm1hdEJpbm9taWFsKHRvcFRlcm1zWzBdLCB0b3BUZXJtc1sxXSl9JHtmb3JtYXRCaW5vbWlhbChsZWZ0VGVybXNbMF0sIGxlZnRUZXJtc1sxXSl9YDtcblxuICBjb25zdCBiYWRnZU1hcDogUmVjb3JkPFByb2JsZW1UeXBlLCBzdHJpbmc+ID0ge1xuICAgIHN0YW5kYXJkOiAnU1RBTkRBUkQgRk9JTCcsXG4gICAgbGVhZGluZ19jb2VmZjogJ0hJR0gtT1VUUFVUIEZPSUwnLFxuICAgIGRpZmZfc3F1YXJlczogJ0RJRkZFUkVOQ0UgT0YgU1FVQVJFUycsXG4gICAgcGVyZmVjdF9zcXVhcmU6ICdQRVJGRUNUIFNRVUFSRScsXG4gIH07XG5cbiAgY29uc3QgaGludE1hcDogUmVjb3JkPFByb2JsZW1UeXBlLCBzdHJpbmc+ID0ge1xuICAgIHN0YW5kYXJkOiAnTXVsdGlwbHkgZWFjaCByb3cgJiBjb2x1bW4gaGVhZGVyIGludG8gaXRzIHNvbGFyIGNlbGwuJyxcbiAgICBsZWFkaW5nX2NvZWZmOiAnTXVsdGlwbHkgYm90aCBjb2VmZmljaWVudHMgYW5kIHBvd2VycyBvZiB4IGNhcmVmdWxseS4nLFxuICAgIGRpZmZfc3F1YXJlczogJ1dhdGNoIHRoZSBvcHBvc2l0ZSBkaWFnb25hbCB4LXRlcm1zIHBoYXNlLWNhbmNlbCB0byAwIScsXG4gICAgcGVyZmVjdF9zcXVhcmU6ICdEbyBub3QgZm9yZ2V0IHRoZSAyYWIgbWlkZGxlIGNyb3NzLXRlcm1zIHdoZW4gc3F1YXJpbmchJyxcbiAgfTtcblxuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIHRpZXIsXG4gICAgdHlwZSxcbiAgICBiYWRnZTogYmFkZ2VNYXBbdHlwZV0sXG4gICAgdG9wVGVybXMsXG4gICAgbGVmdFRlcm1zLFxuICAgIGNlbGxzOiBbYzAwLCBjMDEsIGMxMCwgYzExXSxcbiAgICBtZXJnZWRNaWRkbGUsXG4gICAgZXhwcmVzc2lvbixcbiAgICBoaW50OiBoaW50TWFwW3R5cGVdLFxuICB9O1xufVxuXG5leHBvcnQgY29uc3QgQ1VSQVRFRF9QUk9CTEVNUzogUHJvYmxlbVtdID0gW1xuICAvLyBUaWVyIDE6IFN0YW5kYXJkIE1vbmljIEZPSUxcbiAgbWFrZVByb2JsZW0oJ3IxJywgMSwgJ3N0YW5kYXJkJywgMSwgMywgMSwgNCksICAgICAgICAgIC8vICh4ICsgMykoeCArIDQpXG4gIG1ha2VQcm9ibGVtKCdyMicsIDEsICdzdGFuZGFyZCcsIDEsIDUsIDEsIC0yKSwgICAgICAgICAvLyAoeCArIDUpKHggLSAyKVxuICAvLyBUaWVyIDI6IExlYWRpbmcgQ29lZmZpY2llbnRzID4gMVxuICBtYWtlUHJvYmxlbSgncjMnLCAyLCAnbGVhZGluZ19jb2VmZicsIDIsIC0zLCAxLCA1KSwgICAgLy8gKDJ4IC0gMykoeCArIDUpXG4gIG1ha2VQcm9ibGVtKCdyNCcsIDIsICdsZWFkaW5nX2NvZWZmJywgMywgMiwgMiwgLTEpLCAgICAvLyAoM3ggKyAyKSgyeCAtIDEpXG4gIC8vIFRpZXIgMzogRGlmZmVyZW5jZSBvZiBTcXVhcmVzXG4gIG1ha2VQcm9ibGVtKCdyNScsIDMsICdkaWZmX3NxdWFyZXMnLCAxLCA2LCAxLCAtNiksICAgICAvLyAoeCArIDYpKHggLSA2KVxuICBtYWtlUHJvYmxlbSgncjYnLCAzLCAnZGlmZl9zcXVhcmVzJywgMiwgLTUsIDIsIDUpLCAgICAgLy8gKDJ4IC0gNSkoMnggKyA1KVxuICAvLyBUaWVyIDQ6IFBlcmZlY3QgU3F1YXJlc1xuICBtYWtlUHJvYmxlbSgncjcnLCA0LCAncGVyZmVjdF9zcXVhcmUnLCAxLCA0LCAxLCA0KSwgICAgLy8gKHggKyA0KVx1MDBCMlxuICBtYWtlUHJvYmxlbSgncjgnLCA0LCAncGVyZmVjdF9zcXVhcmUnLCAzLCA0LCAzLCA0KSwgICAgLy8gKDN4ICsgNClcdTAwQjJcbiAgLy8gVGllciA1OiBNYXN0ZXIgRmFicmljYXRpb25cbiAgbWFrZVByb2JsZW0oJ3I5JywgNSwgJ3BlcmZlY3Rfc3F1YXJlJywgMiwgLTUsIDIsIC01KSwgIC8vICgyeCAtIDUpXHUwMEIyXG4gIG1ha2VQcm9ibGVtKCdyMTAnLCA1LCAnbGVhZGluZ19jb2VmZicsIDMsIC00LCAyLCA1KSwgICAvLyAoM3ggLSA0KSgyeCArIDUpXG5dO1xuXG5mdW5jdGlvbiBzZWVkZWRTaHVmZmxlPFQ+KGFycjogVFtdLCBzZWVkOiBudW1iZXIpOiBUW10ge1xuICBjb25zdCBvdXQgPSBbLi4uYXJyXTtcbiAgbGV0IHMgPSBzZWVkICUgMjE0NzQ4MzY0NztcbiAgaWYgKHMgPD0gMCkgcyArPSAyMTQ3NDgzNjQ2O1xuICBmb3IgKGxldCBpID0gb3V0Lmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBzID0gKHMgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgIGNvbnN0IGogPSBzICUgKGkgKyAxKTtcbiAgICBbb3V0W2ldLCBvdXRbal1dID0gW291dFtqXSwgb3V0W2ldXTtcbiAgfVxuICByZXR1cm4gb3V0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVFbmRsZXNzUHJvYmxlbShyb3VuZEluZGV4OiBudW1iZXIpOiBQcm9ibGVtIHtcbiAgY29uc3QgcyA9IChyb3VuZEluZGV4ICsgMSkgKiA3OTE5O1xuICBjb25zdCBtb2QgPSByb3VuZEluZGV4ICUgNDtcbiAgY29uc3QgYTEgPSAxICsgKHMgJSA0KTtcbiAgY29uc3QgYjFNYWcgPSAyICsgKChzID4+IDMpICUgNik7XG4gIGNvbnN0IGIxID0gKChzID4+IDYpICUgMiA9PT0gMCA/IDEgOiAtMSkgKiBiMU1hZztcblxuICBpZiAobW9kID09PSAwKSB7XG4gICAgcmV0dXJuIG1ha2VQcm9ibGVtKGBlXyR7cm91bmRJbmRleH1gLCA1LCAncGVyZmVjdF9zcXVhcmUnLCBhMSwgYjEsIGExLCBiMSk7XG4gIH1cbiAgaWYgKG1vZCA9PT0gMSkge1xuICAgIHJldHVybiBtYWtlUHJvYmxlbShgZV8ke3JvdW5kSW5kZXh9YCwgNSwgJ2RpZmZfc3F1YXJlcycsIGExLCBiMSwgYTEsIC1iMSk7XG4gIH1cbiAgY29uc3QgYTIgPSAxICsgKChzID4+IDQpICUgMyk7XG4gIGNvbnN0IGIyTWFnID0gMiArICgocyA+PiA3KSAlIDYpO1xuICBjb25zdCBiMiA9ICgocyA+PiA5KSAlIDIgPT09IDAgPyAxIDogLTEpICogYjJNYWc7XG4gIHJldHVybiBtYWtlUHJvYmxlbShgZV8ke3JvdW5kSW5kZXh9YCwgNSwgJ2xlYWRpbmdfY29lZmYnLCBhMSwgYjEsIGEyLCBiMik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQcm9ibGVtRm9yUm91bmQocm91bmRJbmRleDogbnVtYmVyKTogUHJvYmxlbSB7XG4gIGlmIChyb3VuZEluZGV4IDwgQ1VSQVRFRF9QUk9CTEVNUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gQ1VSQVRFRF9QUk9CTEVNU1tyb3VuZEluZGV4XTtcbiAgfVxuICByZXR1cm4gZ2VuZXJhdGVFbmRsZXNzUHJvYmxlbShyb3VuZEluZGV4KTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgNiB0cmF5IHRpbGVzIGZvciBQaGFzZSBBICgyeDIgZ3JpZCBwb3B1bGF0aW9uKTpcbiAqIFRoZSA0IGV4YWN0IGNlbGwgYW5zd2VycyArIDIgcGxhdXNpYmxlIGRpc3RyYWN0b3JzIChzaWduIGZsaXBzLCB3cm9uZyBkZWdyZWUsIG9yIHN1bSBpbnN0ZWFkIG9mIHByb2R1Y3QpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRHcmlkVHJheU9wdGlvbnMocHJvYmxlbTogUHJvYmxlbSwgc2VlZE9mZnNldCA9IDEpOiBUaWxlT3B0aW9uW10ge1xuICBjb25zdCBvcHRpb25zOiBUaWxlT3B0aW9uW10gPSBwcm9ibGVtLmNlbGxzLm1hcCgodGVybSwgaWR4KSA9PiAoe1xuICAgIGlkOiBgYW5zXyR7aWR4fWAsXG4gICAgdGVybTogeyAuLi50ZXJtIH0sXG4gICAgbGFiZWw6IGZvcm1hdFRlcm0odGVybSwgZmFsc2UpLFxuICAgIGtpbmQ6IGdldFRlcm1LaW5kKHRlcm0pLFxuICAgIHVzZWQ6IGZhbHNlLFxuICB9KSk7XG5cbiAgY29uc3QgW2MwMCwgYzAxLCBjMTAsIGMxMV0gPSBwcm9ibGVtLmNlbGxzO1xuICBjb25zdCBjYW5kaWRhdGVEaXN0cmFjdG9yczogVGVybVtdID0gW1xuICAgIC8vIFNpZ24tZmxpcHBlZCBjb25zdGFudCAodmVyeSBjb21tb24gQWxnZWJyYSAxIGVycm9yISlcbiAgICB7IGNvZWZmOiAtYzExLmNvZWZmLCBkZWdyZWU6IDAgfSxcbiAgICAvLyBBZGRlZCBjb25zdGFudHMgaW5zdGVhZCBvZiBtdWx0aXBsaWVkXG4gICAgeyBjb2VmZjogcHJvYmxlbS50b3BUZXJtc1sxXS5jb2VmZiArIHByb2JsZW0ubGVmdFRlcm1zWzFdLmNvZWZmLCBkZWdyZWU6IDAgfSxcbiAgICAvLyBGb3Jnb3QgeF4yIGV4cG9uZW50IG9uIGxlYWRpbmcgdGVybVxuICAgIHsgY29lZmY6IGMwMC5jb2VmZiwgZGVncmVlOiAxIH0sXG4gICAgLy8gU2lnbi1mbGlwcGVkIGRpYWdvbmFsIHgtdGVybVxuICAgIHsgY29lZmY6IC1jMDEuY29lZmYsIGRlZ3JlZTogMSB9LFxuICAgIC8vIFNpZ24tZmxpcHBlZCBvdGhlciBkaWFnb25hbCB4LXRlcm1cbiAgICB7IGNvZWZmOiAtYzEwLmNvZWZmLCBkZWdyZWU6IDEgfSxcbiAgICAvLyBXcm9uZyBjb2VmZmljaWVudCBvbiB4XjIgKGFkZGVkIGluc3RlYWQgb2YgbXVsdGlwbGllZClcbiAgICB7IGNvZWZmOiBwcm9ibGVtLnRvcFRlcm1zWzBdLmNvZWZmICsgcHJvYmxlbS5sZWZ0VGVybXNbMF0uY29lZmYsIGRlZ3JlZTogMiB9LFxuICAgIC8vIEZhbGxiYWNrIG9mZnNldCBjb25zdGFudFxuICAgIHsgY29lZmY6IGMxMS5jb2VmZiArIChjMTEuY29lZmYgPiAwID8gMiA6IC0yKSwgZGVncmVlOiAwIH0sXG4gIF07XG5cbiAgY29uc3QgaGFzVGVybSA9ICh0OiBUZXJtKSA9PlxuICAgIHQuY29lZmYgPT09IDAgfHwgb3B0aW9ucy5zb21lKChvKSA9PiB0ZXJtc0VxdWFsKG8udGVybSwgdCkpO1xuXG4gIGxldCBhZGRlZCA9IDA7XG4gIGZvciAoY29uc3QgY2FuZCBvZiBjYW5kaWRhdGVEaXN0cmFjdG9ycykge1xuICAgIGlmIChhZGRlZCA+PSAyKSBicmVhaztcbiAgICBpZiAoIWhhc1Rlcm0oY2FuZCkpIHtcbiAgICAgIG9wdGlvbnMucHVzaCh7XG4gICAgICAgIGlkOiBgZGlzdF8ke2FkZGVkfWAsXG4gICAgICAgIHRlcm06IHsgLi4uY2FuZCB9LFxuICAgICAgICBsYWJlbDogZm9ybWF0VGVybShjYW5kLCBmYWxzZSksXG4gICAgICAgIGtpbmQ6IGdldFRlcm1LaW5kKGNhbmQpLFxuICAgICAgICB1c2VkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgYWRkZWQrKztcbiAgICB9XG4gIH1cblxuICByZXR1cm4gc2VlZGVkU2h1ZmZsZShvcHRpb25zLCBwcm9ibGVtLnRpZXIgKiAxMzEgKyBwcm9ibGVtLmNlbGxzWzNdLmNvZWZmICogMTcgKyBzZWVkT2Zmc2V0ICogNDEpO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyA0IG1lcmdlIG9wdGlvbnMgZm9yIFBoYXNlIEIgKGRpYWdvbmFsIGxpa2UtdGVybSBtZXJnaW5nKTpcbiAqIC0gQ29ycmVjdCBtZXJnZWQgeC10ZXJtIChvciBcIjAgKENBTkNFTClcIiBmb3IgRGlmZmVyZW5jZSBvZiBTcXVhcmVzKVxuICogLSAzIHBsYXVzaWJsZSBkaXN0cmFjdG9ycyAoaW5jbHVkaW5nIFwiMCAoT01JVClcIiBuYWl2ZS1zcXVhcmluZyB0cmFwIGZvciBQZXJmZWN0IFNxdWFyZXMhKVxuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRNZXJnZVRyYXlPcHRpb25zKHByb2JsZW06IFByb2JsZW0sIHNlZWRPZmZzZXQgPSA3KTogVGlsZU9wdGlvbltdIHtcbiAgY29uc3QgYzAxID0gcHJvYmxlbS5jZWxsc1sxXTtcbiAgY29uc3QgYzEwID0gcHJvYmxlbS5jZWxsc1syXTtcbiAgY29uc3QgY29ycmVjdCA9IHByb2JsZW0ubWVyZ2VkTWlkZGxlO1xuXG4gIGNvbnN0IG9wdGlvbnM6IFRpbGVPcHRpb25bXSA9IFtdO1xuXG4gIGlmIChjb3JyZWN0LmNvZWZmID09PSAwKSB7XG4gICAgLy8gRGlmZmVyZW5jZSBvZiBzcXVhcmVzOiBjb3JyZWN0IGFuc3dlciBpcyAwIChDQU5DRUwpXG4gICAgb3B0aW9ucy5wdXNoKHtcbiAgICAgIGlkOiAnbWVyZ2VfY29ycmVjdCcsXG4gICAgICB0ZXJtOiB7IGNvZWZmOiAwLCBkZWdyZWU6IDEgfSxcbiAgICAgIGxhYmVsOiAnMCAoQ0FOQ0VMKScsXG4gICAgICBraW5kOiAnemVybycsXG4gICAgICBpc0NhbmNlbE9wdGlvbjogdHJ1ZSxcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICBvcHRpb25zLnB1c2goe1xuICAgICAgaWQ6ICdtZXJnZV9jb3JyZWN0JyxcbiAgICAgIHRlcm06IHsgLi4uY29ycmVjdCB9LFxuICAgICAgbGFiZWw6IGZvcm1hdFRlcm0oY29ycmVjdCwgdHJ1ZSksXG4gICAgICBraW5kOiAneCcsXG4gICAgfSk7XG4gIH1cblxuICAvLyBBbHdheXMgaW5jbHVkZSB0aGUgY2xhc3NpYyBuYWl2ZS1zcXVhcmluZyB0cmFwIFwiMCAoT01JVClcIiBvbiBQZXJmZWN0IFNxdWFyZXMhXG4gIGlmIChwcm9ibGVtLnR5cGUgPT09ICdwZXJmZWN0X3NxdWFyZScpIHtcbiAgICBvcHRpb25zLnB1c2goe1xuICAgICAgaWQ6ICdtZXJnZV9vbWl0X3RyYXAnLFxuICAgICAgdGVybTogeyBjb2VmZjogMCwgZGVncmVlOiAxIH0sXG4gICAgICBsYWJlbDogJzAgKE9NSVQpJyxcbiAgICAgIGtpbmQ6ICd6ZXJvJyxcbiAgICAgIGlzT21pdFRyYXA6IHRydWUsXG4gICAgfSk7XG4gIH1cblxuICBjb25zdCBkaXN0cmFjdG9yczogVGVybVtdID0gW107XG4gIGlmIChwcm9ibGVtLnR5cGUgPT09ICdkaWZmX3NxdWFyZXMnKSB7XG4gICAgY29uc3QgbWFnID0gTWF0aC5hYnMoYzAxLmNvZWZmKTtcbiAgICBkaXN0cmFjdG9ycy5wdXNoKFxuICAgICAgeyBjb2VmZjogMiAqIG1hZywgZGVncmVlOiAxIH0sXG4gICAgICB7IGNvZWZmOiAtMiAqIG1hZywgZGVncmVlOiAxIH0sXG4gICAgICB7IGNvZWZmOiBtYWcsIGRlZ3JlZTogMSB9LFxuICAgICk7XG4gIH0gZWxzZSBpZiAocHJvYmxlbS50eXBlID09PSAncGVyZmVjdF9zcXVhcmUnKSB7XG4gICAgLy8gU2luZ2xlIGFiIGluc3RlYWQgb2YgMmFiLCBzaWduLWZsaXBwZWQgMmFiLCBtdWx0aXBsaWVkIGFiXG4gICAgZGlzdHJhY3RvcnMucHVzaChcbiAgICAgIHsgY29lZmY6IGMwMS5jb2VmZiwgZGVncmVlOiAxIH0sXG4gICAgICB7IGNvZWZmOiAtY29ycmVjdC5jb2VmZiwgZGVncmVlOiAxIH0sXG4gICAgICB7IGNvZWZmOiBjb3JyZWN0LmNvZWZmICsgKGNvcnJlY3QuY29lZmYgPiAwID8gNCA6IC00KSwgZGVncmVlOiAxIH0sXG4gICAgKTtcbiAgfSBlbHNlIHtcbiAgICAvLyBTdGFuZGFyZCAvIGxlYWRpbmcgY29lZmY6IHN1YnRyYWN0ZWQgaW5zdGVhZCBvZiBhZGRlZCwgc2lnbi1mbGlwcGVkLCBvciB6ZXJvXG4gICAgY29uc3QgZGlmZiA9IGMwMS5jb2VmZiAtIGMxMC5jb2VmZjtcbiAgICBkaXN0cmFjdG9ycy5wdXNoKFxuICAgICAgeyBjb2VmZjogLWNvcnJlY3QuY29lZmYsIGRlZ3JlZTogMSB9LFxuICAgICAgeyBjb2VmZjogZGlmZiAhPT0gMCA/IGRpZmYgOiBjb3JyZWN0LmNvZWZmICsgMiwgZGVncmVlOiAxIH0sXG4gICAgICB7IGNvZWZmOiBNYXRoLmFicyhjMDEuY29lZmYpICsgTWF0aC5hYnMoYzEwLmNvZWZmKSwgZGVncmVlOiAxIH0sXG4gICAgICB7IGNvZWZmOiAtKE1hdGguYWJzKGMwMS5jb2VmZikgKyBNYXRoLmFicyhjMTAuY29lZmYpKSwgZGVncmVlOiAxIH0sXG4gICAgICB7IGNvZWZmOiBjb3JyZWN0LmNvZWZmICsgMywgZGVncmVlOiAxIH0sXG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHVzZWRDb2VmZnMgPSBuZXcgU2V0PG51bWJlcj4ob3B0aW9ucy5tYXAoKG8pID0+IG8udGVybS5jb2VmZikpO1xuICBsZXQgZElkeCA9IDA7XG4gIGZvciAoY29uc3QgZCBvZiBkaXN0cmFjdG9ycykge1xuICAgIGlmIChvcHRpb25zLmxlbmd0aCA+PSA0KSBicmVhaztcbiAgICBpZiAoZC5jb2VmZiA9PT0gMCB8fCB1c2VkQ29lZmZzLmhhcyhkLmNvZWZmKSkgY29udGludWU7XG4gICAgdXNlZENvZWZmcy5hZGQoZC5jb2VmZik7XG4gICAgb3B0aW9ucy5wdXNoKHtcbiAgICAgIGlkOiBgbWVyZ2VfZGlzdF8ke2RJZHgrK31gLFxuICAgICAgdGVybTogeyAuLi5kIH0sXG4gICAgICBsYWJlbDogZm9ybWF0VGVybShkLCB0cnVlKSxcbiAgICAgIGtpbmQ6ICd4JyxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEVuc3VyZSBleGFjdGx5IDQgb3B0aW9ucyBldmVuIGluIHJhcmUgZWRnZSBjYXNlc1xuICBsZXQgZmFsbGJhY2sgPSAyO1xuICB3aGlsZSAob3B0aW9ucy5sZW5ndGggPCA0KSB7XG4gICAgaWYgKCF1c2VkQ29lZmZzLmhhcyhmYWxsYmFjaykpIHtcbiAgICAgIHVzZWRDb2VmZnMuYWRkKGZhbGxiYWNrKTtcbiAgICAgIG9wdGlvbnMucHVzaCh7XG4gICAgICAgIGlkOiBgbWVyZ2VfZmJfJHtmYWxsYmFja31gLFxuICAgICAgICB0ZXJtOiB7IGNvZWZmOiBmYWxsYmFjaywgZGVncmVlOiAxIH0sXG4gICAgICAgIGxhYmVsOiBmb3JtYXRUZXJtKHsgY29lZmY6IGZhbGxiYWNrLCBkZWdyZWU6IDEgfSwgdHJ1ZSksXG4gICAgICAgIGtpbmQ6ICd4JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmYWxsYmFjaysrO1xuICB9XG5cbiAgcmV0dXJuIHNlZWRlZFNodWZmbGUob3B0aW9ucywgcHJvYmxlbS50aWVyICogOTcgKyBNYXRoLmFicyhjMDEuY29lZmYpICogMjMgKyBzZWVkT2Zmc2V0ICogMTMpO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEZvdW5kcnlTb3VuZCB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc29sYXJfZm9pbF9mb3VuZHJ5X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vZm91bmRyeV9iZ20ubXAzJyB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2b2lkIHRoaXMuaW5pdEJnbSgpLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdHhBbmRPdXQoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICAvKiogQ3Jpc3AgbWVjaGFuaWNhbCBzbmFwICsgZWxlY3RyaWMgaGFybW9uaWMgZmxhc2ggKi9cbiAgcGxheVNuYXAoc3RyZWFrTGV2ZWwgPSAxKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyAxKSBUYWN0aWxlIGNsaWNrIHRyYW5zaWVudFxuICAgIGNvbnN0IGNsaWNrT3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBjbGlja0dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGNsaWNrT3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNsaWNrT3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAwLCBub3cpO1xuICAgIGNsaWNrT3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDIyMCwgbm93ICsgMC4wNDUpO1xuICAgIGNsaWNrR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgY2xpY2tHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG4gICAgY2xpY2tPc2MuY29ubmVjdChjbGlja0dhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBjbGlja09zYy5zdGFydChub3cpO1xuICAgIGNsaWNrT3NjLnN0b3Aobm93ICsgMC4wNTUpO1xuXG4gICAgLy8gMikgRWxlY3RyaWMgbG9jay1pbiBoYXJtb25pYyBjaGltZSAocGl0Y2ggcmlzZXMgZ2VudGx5IHdpdGggc3RyZWFrKVxuICAgIGNvbnN0IGJhc2VGcmVxID0gNTIzLjI1ICogTWF0aC5wb3coMS4wNiwgTWF0aC5taW4oc3RyZWFrTGV2ZWwgLSAxLCA2KSk7XG4gICAgY29uc3QgY2hpbWVPc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGNoaW1lR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY2hpbWVPc2MudHlwZSA9ICdzaW5lJztcbiAgICBjaGltZU9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyArIDAuMDIpO1xuICAgIGNoaW1lT3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS41LCBub3cgKyAwLjE2KTtcbiAgICBjaGltZUdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBjaGltZUdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI0LCBub3cgKyAwLjAzKTtcbiAgICBjaGltZUdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI0KTtcbiAgICBjaGltZU9zYy5jb25uZWN0KGNoaW1lR2FpbikuY29ubmVjdChvdXQpO1xuICAgIGNoaW1lT3NjLnN0YXJ0KG5vdyk7XG4gICAgY2hpbWVPc2Muc3RvcChub3cgKyAwLjI2KTtcbiAgfVxuXG4gIC8qKiBTaG9ydC1jaXJjdWl0IHNwYXJrIGJ1enogKyBkb3dud2FyZCBlbGVjdHJpY2FsIGFyYyAqL1xuICBwbGF5U2hvcnRDaXJjdWl0KCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gSGFyc2ggc2F3dG9vdGggYnV6elxuICAgIGNvbnN0IGJ1enogPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBidXp6LnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIGJ1enouZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE5NSwgbm93KTtcbiAgICBidXp6LmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSg5Miwgbm93ICsgMC4zNCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTAwLCBub3cpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDIuNSwgbm93KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM2KTtcbiAgICBidXp6LmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBidXp6LnN0YXJ0KG5vdyk7XG4gICAgYnV6ei5zdG9wKG5vdyArIDAuMzgpO1xuXG4gICAgLy8gQ3JhY2tsaW5nIHNwYXJrIG5vaXNlIGJ1cnN0XG4gICAgY29uc3QgYnVmU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjIyKTtcbiAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZlNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAoTWF0aC5yYW5kb20oKSA+IDAuNzIgPyAxIDogMC4yNSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZjtcbiAgICBjb25zdCBuRmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIG5GaWx0ZXIudHlwZSA9ICdoaWdocGFzcyc7XG4gICAgbkZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTgwMCwgbm93KTtcbiAgICBjb25zdCBuR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgbkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cpO1xuICAgIG5HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yMik7XG4gICAgbm9pc2UuY29ubmVjdChuRmlsdGVyKS5jb25uZWN0KG5HYWluKS5jb25uZWN0KG91dCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgfVxuXG4gIC8qKiBSZXNvbmFudCBkdWFsLXRvbmUgaGFybW9uaWMgY2hpbWUgZm9yIGRpYWdvbmFsIGxpa2UtdGVybSBtZXJnZSAqL1xuICBwbGF5TWVyZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNDQwLCA1NTQuMzcsIDY1OS4yNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA0NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zMik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNCk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogQ3Jpc3AgcGhhc2UtY2FuY2VsbGF0aW9uIHN3ZWVwIGZvciBEaWZmZXJlbmNlIG9mIFNxdWFyZXMgKi9cbiAgcGxheUNhbmNlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zY0EgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zY0IgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zY0EudHlwZSA9ICdzaW5lJztcbiAgICBvc2NCLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjQS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzYwLCBub3cpO1xuICAgIG9zY0EuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjI1KTtcbiAgICBvc2NCLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAsIG5vdyk7XG4gICAgb3NjQi5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0MjAsIG5vdyArIDAuMjUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjMyKTtcbiAgICBvc2NBLmNvbm5lY3QoZ2Fpbik7XG4gICAgb3NjQi5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zY0Euc3RhcnQobm93KTtcbiAgICBvc2NCLnN0YXJ0KG5vdyk7XG4gICAgb3NjQS5zdG9wKG5vdyArIDAuMzQpO1xuICAgIG9zY0Iuc3RvcChub3cgKyAwLjM0KTtcbiAgfVxuXG4gIC8qKiBIb2xsb3cgZG91YmxlLXB1bHNlIHdhcm5pbmcgZm9yIG9taXR0aW5nIDJhYiBpbiBhIFBlcmZlY3QgU3F1YXJlICovXG4gIHBsYXlIb2xlV2FybmluZygpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBbMCwgMC4xNl0uZm9yRWFjaCgob2Zmc2V0KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzcXVhcmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIG9mZnNldDtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjgwLCB0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxNDAsIHQgKyAwLjEzKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xNSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogVHJpdW1waGFudCBzb2xhciBhcnJheSBwb3dlci11cCBhcnBlZ2dpbyAqL1xuICBwbGF5Q29tcGxldGUoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgY2hvcmQgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBjaG9yZC5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGkgPT09IDMgPyAnc2luZScgOiAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA2O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yLCB0ICsgMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4ODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ0MCwgbm93ICsgMC4wMzUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNDUpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1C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
