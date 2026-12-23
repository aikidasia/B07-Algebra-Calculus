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

  // ../tmp/pf-build-phaser-shim-ZM9SRw/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ZM9SRw/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/puzzles.ts
  function nPr(n, r) {
    if (r < 0 || r > n) return 0;
    let result = 1;
    for (let i = 0; i < r; i++) result *= n - i;
    return result;
  }
  function nCr(n, r) {
    if (r < 0 || r > n) return 0;
    const k = Math.min(r, n - r);
    let num = 1;
    let den = 1;
    for (let i = 1; i <= k; i++) {
      num *= n - k + i;
      den *= i;
    }
    return Math.round(num / den);
  }
  function gcd(a, b) {
    let x = Math.abs(Math.trunc(a));
    let y = Math.abs(Math.trunc(b));
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }
  function buildPascalRows(maxRow) {
    const rows = [];
    for (let n = 0; n <= maxRow; n++) {
      const row = [];
      for (let k = 0; k <= n; k++) {
        row.push(nCr(n, k));
      }
      rows.push(row);
    }
    return rows;
  }
  var NPR_CASES = [
    {
      id: "npr-vault-pin",
      type: "npr",
      categoryLabel: "VAULT LOCK AUDIT",
      title: "Brass Vault PIN Sequence",
      prompt: "A gallery vault uses a 3-digit PIN formed from 6 distinct brass tiles (no repeats). How many unique PINs exist?",
      n: 6,
      r: 3,
      itemLabel: "Tiles",
      slotLabels: ["1st", "2nd", "3rd"],
      expectedOrder: "npr",
      expectedValue: nPr(6, 3),
      orderWrongHint: "Under-provisioned! Swapping PIN digits creates a different code\u2014order matters, so use nPr.",
      valueWrongHint: "For nPr with n = 6, r = 3: multiply 6 \xD7 5 \xD7 4 = 120.",
      successNote: "6P3 = 6 \xD7 5 \xD7 4 = 120 distinct ordered PIN sequences verified."
    },
    {
      id: "npr-podium-medals",
      type: "npr",
      categoryLabel: "TOURNAMENT BRACKET",
      title: "Championship Podium Order",
      prompt: "Award Gold, Silver, and Bronze medals among 5 museum-chess finalists. How many distinct podium rankings exist?",
      n: 5,
      r: 3,
      itemLabel: "Finalists",
      slotLabels: ["Gold", "Silver", "Bronze"],
      expectedOrder: "npr",
      expectedValue: nPr(5, 3),
      orderWrongHint: "Order matters! Gold vs. Silver is a different podium outcome\u2014select nPr.",
      valueWrongHint: "For nPr with n = 5, r = 3: multiply 5 \xD7 4 \xD7 3 = 60.",
      successNote: "5P3 = 5 \xD7 4 \xD7 3 = 60 podium rankings audited."
    },
    {
      id: "npr-gallery-cases",
      type: "npr",
      categoryLabel: "EXHIBITION SECURITY",
      title: "Ordered Display Pedestals",
      prompt: "Assign 2 rare artifacts from 7 vault pieces into the North and South spotlight cases. How many arrangements exist?",
      n: 7,
      r: 2,
      itemLabel: "Artifacts",
      slotLabels: ["North", "South"],
      expectedOrder: "npr",
      expectedValue: nPr(7, 2),
      orderWrongHint: "Named pedestals mean position matters! Swapping North & South is a new layout\u2014use nPr.",
      valueWrongHint: "For nPr with n = 7, r = 2: multiply 7 \xD7 6 = 42.",
      successNote: "7P2 = 7 \xD7 6 = 42 spotlight arrangements verified."
    },
    {
      id: "npr-guard-roles",
      type: "npr",
      categoryLabel: "SECURITY ROSTER",
      title: "Night-Watch Command Chain",
      prompt: "Assign Chief, Deputy, and Vault-Key officer roles from 4 senior guards. How many distinct assignments exist?",
      n: 4,
      r: 3,
      itemLabel: "Guards",
      slotLabels: ["Chief", "Deputy", "Key"],
      expectedOrder: "npr",
      expectedValue: nPr(4, 3),
      orderWrongHint: "Each officer receives a distinct titled role, so order matters\u2014use nPr.",
      valueWrongHint: "For nPr with n = 4, r = 3: multiply 4 \xD7 3 \xD7 2 = 24.",
      successNote: "4P3 = 4 \xD7 3 \xD7 2 = 24 command rosters verified."
    }
  ];
  var NCR_CASES = [
    {
      id: "ncr-curator-panel",
      type: "ncr",
      categoryLabel: "COMMITTEE AUDIT",
      title: "Curator Review Panel",
      prompt: "Select an unranked committee of 3 exhibition curators from 7 candidates. How many distinct committees can be formed?",
      n: 7,
      r: 3,
      itemLabel: "Candidates",
      expectedOrder: "ncr",
      expectedValue: nCr(7, 3),
      orderWrongHint: "Over-provisioned! Swapping members inside an unranked committee is the same group\u2014use nCr.",
      valueWrongHint: "For nCr with n = 7, r = 3: (7 \xD7 6 \xD7 5) / (3 \xD7 2 \xD7 1) = 35.",
      successNote: "7C3 = 35 distinct curator committees verified."
    },
    {
      id: "ncr-keycard-hand",
      type: "ncr",
      categoryLabel: "PASSCARD DECK",
      title: "Vault Keycard Hand",
      prompt: "Deal a hand of 2 master keycards from 8 distinct museum zones (order in hand does not matter). How many hands exist?",
      n: 8,
      r: 2,
      itemLabel: "Keycards",
      expectedOrder: "ncr",
      expectedValue: nCr(8, 2),
      orderWrongHint: "Order in a dealt hand does not matter\u2014divide out duplicate orderings using nCr.",
      valueWrongHint: "For nCr with n = 8, r = 2: (8 \xD7 7) / 2 = 28.",
      successNote: "8C2 = 28 unique keycard pairs verified."
    },
    {
      id: "ncr-wildcard-pool",
      type: "ncr",
      categoryLabel: "TOURNAMENT BRACKET",
      title: "Wildcard Bracket Pool",
      prompt: "Pick 3 wildcard teams from 6 contenders to enter an unseeded qualifying pool. How many team groups are possible?",
      n: 6,
      r: 3,
      itemLabel: "Contenders",
      expectedOrder: "ncr",
      expectedValue: nCr(6, 3),
      orderWrongHint: "An unseeded pool has no rank order\u2014selecting the same 3 teams in any order is 1 group (nCr).",
      valueWrongHint: "For nCr with n = 6, r = 3: (6 \xD7 5 \xD7 4) / (3 \xD7 2 \xD7 1) = 20.",
      successNote: "6C3 = 20 wildcard pools confirmed."
    },
    {
      id: "ncr-gallery-wall",
      type: "ncr",
      categoryLabel: "COLLECTION AUDIT",
      title: "Vault Loan Selection",
      prompt: "Choose 4 paintings from 6 stored masterpieces to ship together in a crate. How many crate selections exist?",
      n: 6,
      r: 4,
      itemLabel: "Paintings",
      expectedOrder: "ncr",
      expectedValue: nCr(6, 4),
      orderWrongHint: "Inside a shipping crate, order does not change which 4 paintings were chosen\u2014use nCr.",
      valueWrongHint: "For nCr with n = 6, r = 4: 6C4 = 6C2 = (6 \xD7 5) / 2 = 15.",
      successNote: "6C4 = 15 vault crate combinations verified."
    }
  ];
  var BINOMIAL_CASES = [
    {
      id: "bin-row5-k2",
      type: "binomial",
      categoryLabel: "PASCAL MATRIX",
      title: "Binomial Expansion Coefficient",
      prompt: "Find the coefficient of x\xB3y\xB2 in the expansion of (x + y)\u2075 using Pascal\u2019s Triangle (Row 5, entry k = 2).",
      pascalRow: 5,
      pascalCol: 2,
      expression: "(x + y)\u2075",
      targetTerm: "x\xB3y\xB2",
      expectedValue: nCr(5, 2),
      valueWrongHint: "In Row 5, add the two entries directly above (4 + 6), or compute C(5, 2) = 10.",
      successNote: "C(5, 2) = 10 matches Row 5 of Pascal\u2019s Triangle (4 + 6 = 10)."
    },
    {
      id: "bin-row6-k3",
      type: "binomial",
      categoryLabel: "PASCAL MATRIX",
      title: "Central Bracket Node",
      prompt: "Audit the missing central coefficient for x\xB3y\xB3 in (x + y)\u2076 (Row 6, entry k = 3).",
      pascalRow: 6,
      pascalCol: 3,
      expression: "(x + y)\u2076",
      targetTerm: "x\xB3y\xB3",
      expectedValue: nCr(6, 3),
      valueWrongHint: "Sum the two parent entries in Row 5 (10 + 10), or compute C(6, 3) = 20.",
      successNote: "C(6, 3) = 20 locks the central node of Row 6 (10 + 10 = 20)."
    },
    {
      id: "bin-row6-k2",
      type: "binomial",
      categoryLabel: "PASCAL MATRIX",
      title: "Symmetric Wing Coefficient",
      prompt: "Find the coefficient of a\u2074b\xB2 in (a + b)\u2076 (Row 6, entry k = 2).",
      pascalRow: 6,
      pascalCol: 2,
      expression: "(a + b)\u2076",
      targetTerm: "a\u2074b\xB2",
      expectedValue: nCr(6, 2),
      valueWrongHint: "Add the two parent cells in Row 5 (5 + 10), or compute C(6, 2) = 15.",
      successNote: "C(6, 2) = 15 confirmed in Row 6 (5 + 10 = 15)."
    },
    {
      id: "bin-row7-k3",
      type: "binomial",
      categoryLabel: "PASCAL MATRIX",
      title: "Vault Cipher Weight",
      prompt: "Compute the coefficient of x\u2074y\xB3 in (x + y)\u2077 (Row 7, entry k = 3).",
      pascalRow: 7,
      pascalCol: 3,
      expression: "(x + y)\u2077",
      targetTerm: "x\u2074y\xB3",
      expectedValue: nCr(7, 3),
      valueWrongHint: "Sum the two parent entries in Row 6 (15 + 20), or compute C(7, 3) = 35.",
      successNote: "C(7, 3) = 35 calibrated in Row 7 (15 + 20 = 35)."
    }
  ];
  var CONDITIONAL_CASES = [
    {
      id: "cond-gold-vip",
      type: "conditional",
      categoryLabel: "CONDITIONAL AUDIT",
      title: "Security Badge Narrowing",
      prompt: "12 museum badges: 5 Gold (3 VIP, 2 Staff) and 7 Silver (2 VIP, 5 Staff). Given a badge is Gold, find P(VIP | Gold) in lowest terms.",
      eventALabel: "VIP Access",
      eventBLabel: "Gold Badge",
      badgeGroups: [
        { label: "Gold Badges (Condition B)", color: "gold", matchesB: true, total: 5, matchesA: 3, labelA: "VIP", labelNotA: "Staff" },
        { label: "Silver Badges (Excluded)", color: "silver", matchesB: false, total: 7, matchesA: 2, labelA: "VIP", labelNotA: "Staff" }
      ],
      expectedNum: 3,
      expectedDen: 5,
      valueWrongHint: "Narrow the sample space to Gold badges only: n(Gold) = 5, and 3 of them are VIP \u2192 3/5.",
      successNote: "P(VIP | Gold) = 3/5 using the narrowed Gold sample space."
    },
    {
      id: "cond-emerald-vault",
      type: "conditional",
      categoryLabel: "CONDITIONAL AUDIT",
      title: "Restricted Wing Passcards",
      prompt: "14 passcards: 6 Emerald (4 Vault-Cleared, 2 Public) and 8 Sapphire (3 Vault-Cleared, 5 Public). Find P(Vault-Cleared | Emerald) in lowest terms.",
      eventALabel: "Vault-Cleared",
      eventBLabel: "Emerald Pass",
      badgeGroups: [
        { label: "Emerald Pass (Condition B)", color: "emerald", matchesB: true, total: 6, matchesA: 4, labelA: "Vault", labelNotA: "Public" },
        { label: "Sapphire Pass (Excluded)", color: "sapphire", matchesB: false, total: 8, matchesA: 3, labelA: "Vault", labelNotA: "Public" }
      ],
      expectedNum: 2,
      expectedDen: 3,
      valueWrongHint: "Among the 6 Emerald passes, 4 are Vault-Cleared: 4/6 simplifies to 2/3.",
      successNote: "P(Vault | Emerald) = 4/6 = 2/3 verified."
    },
    {
      id: "cond-bracket-seeded",
      type: "conditional",
      categoryLabel: "CONDITIONAL AUDIT",
      title: "Tournament Seeded Draw",
      prompt: "15 bracket tokens: 8 Gold Division (2 Seeded, 6 Open) and 7 Silver Division (4 Seeded, 3 Open). Find P(Seeded | Gold) in lowest terms.",
      eventALabel: "Seeded",
      eventBLabel: "Gold Division",
      badgeGroups: [
        { label: "Gold Division (Condition B)", color: "gold", matchesB: true, total: 8, matchesA: 2, labelA: "Seed", labelNotA: "Open" },
        { label: "Silver Division (Excluded)", color: "silver", matchesB: false, total: 7, matchesA: 4, labelA: "Seed", labelNotA: "Open" }
      ],
      expectedNum: 1,
      expectedDen: 4,
      valueWrongHint: "Restrict to the 8 Gold Division tokens: 2 are Seeded \u2192 2/8 simplifies to 1/4.",
      successNote: "P(Seeded | Gold) = 2/8 = 1/4 confirmed."
    },
    {
      id: "cond-night-alert",
      type: "conditional",
      categoryLabel: "CONDITIONAL AUDIT",
      title: "Sensor Sector Audit",
      prompt: "16 gallery sensors: 10 North Wing (6 Laser, 4 Motion) and 6 South Wing (2 Laser, 4 Motion). Find P(Laser | North Wing) in lowest terms.",
      eventALabel: "Laser Sensor",
      eventBLabel: "North Wing",
      badgeGroups: [
        { label: "North Wing (Condition B)", color: "sapphire", matchesB: true, total: 10, matchesA: 6, labelA: "Laser", labelNotA: "Motion" },
        { label: "South Wing (Excluded)", color: "silver", matchesB: false, total: 6, matchesA: 2, labelA: "Laser", labelNotA: "Motion" }
      ],
      expectedNum: 3,
      expectedDen: 5,
      valueWrongHint: "Narrow to the 10 North Wing sensors: 6 are Laser \u2192 6/10 simplifies to 3/5.",
      successNote: "P(Laser | North Wing) = 6/10 = 3/5 audited."
    }
  ];
  function shuffleWithOffset(items, offset) {
    const copy = items.slice();
    const shift = (offset % copy.length + copy.length) % copy.length;
    return copy.slice(shift).concat(copy.slice(0, shift));
  }
  function buildAuditDeck(runIndex = 0) {
    const npr = shuffleWithOffset(NPR_CASES, runIndex);
    const ncr = shuffleWithOffset(NCR_CASES, runIndex);
    const bin = shuffleWithOffset(BINOMIAL_CASES, runIndex);
    const cond = shuffleWithOffset(CONDITIONAL_CASES, runIndex);
    return [
      npr[0],
      ncr[0],
      bin[0],
      cond[0],
      ncr[1],
      npr[1],
      bin[1],
      cond[1]
    ];
  }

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

  // src/sound.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "order-matters-vault-muted",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_vault.mp3",
        click: "assets/audio/sfx_click.wav",
        toggle: "assets/audio/sfx_toggle.wav",
        gear: "assets/audio/sfx_gear.wav",
        tumbler: "assets/audio/sfx_tumbler.wav",
        lockdown: "assets/audio/sfx_lockdown.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/ui.ts
  var PASCAL_FULL = buildPascalRows(7);
  function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  var VaultUI = class {
    sound;
    scene;
    hooks;
    // Root overlays
    titleOverlay;
    hudBar;
    workspace;
    reportOverlay;
    drawerEl;
    drawerBackdrop;
    // HUD elements
    hudCaseEl;
    hudScoreEl;
    hudTimerEl;
    hudStatusEl;
    btnMute;
    btnFormula;
    // Workspace left stage
    stageCatEl;
    stageTitleEl;
    stagePromptEl;
    stageVisualEl;
    feedbackEl;
    // Workspace right console
    orderSectionEl;
    btnOrderNpr;
    btnOrderNcr;
    paramSectionEl;
    paramNValEl;
    paramRValEl;
    readoutSingleEl;
    readoutValueEl;
    readoutFractionEl;
    fracNumEl;
    fracDenEl;
    btnVerify;
    keypadEl;
    // Drawer interactive Pascal
    drawerPascalEl;
    drawerPascalNoteEl;
    // Report elements
    reportGradeEl;
    reportScoreEl;
    reportAccEl;
    reportTimeEl;
    reportLockdownsEl;
    reportSummaryEl;
    // Live case state
    currentCase = null;
    orderChoice = null;
    nValue = 6;
    rValue = 3;
    inputBuffer = "";
    fracNum = "";
    fracDen = "";
    activeFracPart = "num";
    filterConditionB = true;
    lockedOut = false;
    solvedTransition = false;
    scrambleIntervalAccum = 0;
    drawerOpen = false;
    isCoarsePointer = false;
    constructor(sound, scene, hooks) {
      this.sound = sound;
      this.scene = scene;
      this.hooks = hooks;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.titleOverlay = this.mustGet("title-overlay");
      this.hudBar = this.mustGet("hud-bar");
      this.workspace = this.mustGet("workspace");
      this.reportOverlay = this.mustGet("report-overlay");
      this.drawerEl = this.mustGet("formula-drawer");
      this.drawerBackdrop = this.mustGet("drawer-backdrop");
      this.hudCaseEl = this.mustGet("hud-case");
      this.hudScoreEl = this.mustGet("hud-score");
      this.hudTimerEl = this.mustGet("hud-timer");
      this.hudStatusEl = this.mustGet("hud-status");
      this.btnMute = this.mustGet("btn-mute");
      this.btnFormula = this.mustGet("btn-formula");
      this.stageCatEl = this.mustGet("stage-category");
      this.stageTitleEl = this.mustGet("stage-title");
      this.stagePromptEl = this.mustGet("stage-prompt");
      this.stageVisualEl = this.mustGet("stage-visual");
      this.feedbackEl = this.mustGet("stage-feedback");
      this.orderSectionEl = this.mustGet("order-section");
      this.btnOrderNpr = this.mustGet("btn-order-npr");
      this.btnOrderNcr = this.mustGet("btn-order-ncr");
      this.paramSectionEl = this.mustGet("param-section");
      this.paramNValEl = this.mustGet("param-n-val");
      this.paramRValEl = this.mustGet("param-r-val");
      this.readoutSingleEl = this.mustGet("readout-single");
      this.readoutValueEl = this.mustGet("readout-value");
      this.readoutFractionEl = this.mustGet("readout-fraction");
      this.fracNumEl = this.mustGet("frac-num");
      this.fracDenEl = this.mustGet("frac-den");
      this.btnVerify = this.mustGet("btn-verify");
      this.keypadEl = this.mustGet("brass-keypad");
      this.drawerPascalEl = this.mustGet("drawer-pascal");
      this.drawerPascalNoteEl = this.mustGet("drawer-pascal-note");
      this.reportGradeEl = this.mustGet("report-grade");
      this.reportScoreEl = this.mustGet("report-score");
      this.reportAccEl = this.mustGet("report-accuracy");
      this.reportTimeEl = this.mustGet("report-time");
      this.reportLockdownsEl = this.mustGet("report-lockdowns");
      this.reportSummaryEl = this.mustGet("report-summary");
      this.bindEvents();
      this.renderDrawerPascal();
      this.updateMuteButton();
      const hintEl = document.getElementById("title-controls-hint");
      if (hintEl) {
        hintEl.textContent = this.isCoarsePointer ? "Tap controls & brass keypad to audit each vault" : "Click or type digits \xB7 P/C toggle order \xB7 F for Formula Drawer";
      }
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required UI element #${id}`);
      return el;
    }
    bindEvents() {
      const startBtn = this.mustGet("btn-start-audit");
      startBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playSfx("tumbler");
        this.hooks.onStartAudit();
      });
      const newAuditBtn = this.mustGet("btn-new-audit");
      newAuditBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playSfx("tumbler");
        this.hooks.onNewAudit();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      this.btnFormula.addEventListener("click", () => {
        this.sound.playSfx("click");
        this.setDrawerOpen(!this.drawerOpen);
      });
      const closeDrawerBtn = this.mustGet("btn-close-drawer");
      closeDrawerBtn.addEventListener("click", () => {
        this.sound.playSfx("click");
        this.setDrawerOpen(false);
      });
      this.drawerBackdrop.addEventListener("click", () => {
        this.setDrawerOpen(false);
      });
      this.btnOrderNpr.addEventListener("click", () => this.selectOrder("npr"));
      this.btnOrderNcr.addEventListener("click", () => this.selectOrder("ncr"));
      this.mustGet("btn-n-dec").addEventListener("click", () => this.adjustParam("n", -1));
      this.mustGet("btn-n-inc").addEventListener("click", () => this.adjustParam("n", 1));
      this.mustGet("btn-r-dec").addEventListener("click", () => this.adjustParam("r", -1));
      this.mustGet("btn-r-inc").addEventListener("click", () => this.adjustParam("r", 1));
      this.fracNumEl.addEventListener("click", () => {
        if (this.lockedOut || this.solvedTransition) return;
        this.sound.playSfx("click", { rate: 1.1 });
        this.activeFracPart = "num";
        this.updateReadoutDisplay();
      });
      this.fracDenEl.addEventListener("click", () => {
        if (this.lockedOut || this.solvedTransition) return;
        this.sound.playSfx("click", { rate: 0.95 });
        this.activeFracPart = "den";
        this.updateReadoutDisplay();
      });
      this.keypadEl.addEventListener("click", (ev) => {
        const btn = ev.target.closest("button[data-key]");
        if (!btn) return;
        const key = btn.dataset.key;
        if (key) this.handleKeypadInput(key);
      });
      this.btnVerify.addEventListener("click", () => this.submitCurrentAnswer());
      window.addEventListener("keydown", (ev) => this.handleKeyDown(ev));
    }
    handleKeyDown(ev) {
      if (!this.titleOverlay.classList.contains("hidden")) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this.sound.unlockAndStartBgm();
          this.sound.playSfx("tumbler");
          this.hooks.onStartAudit();
        }
        return;
      }
      if (!this.reportOverlay.classList.contains("hidden")) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this.sound.unlockAndStartBgm();
          this.sound.playSfx("tumbler");
          this.hooks.onNewAudit();
        }
        return;
      }
      if (ev.key === "f" || ev.key === "F" || ev.key === "?") {
        ev.preventDefault();
        this.sound.playSfx("click");
        this.setDrawerOpen(!this.drawerOpen);
        return;
      }
      if (ev.key === "Escape" && this.drawerOpen) {
        ev.preventDefault();
        this.setDrawerOpen(false);
        return;
      }
      if (ev.key === "m" || ev.key === "M") {
        this.sound.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.lockedOut || this.solvedTransition || !this.currentCase) return;
      if (ev.key >= "0" && ev.key <= "9") {
        ev.preventDefault();
        this.handleKeypadInput(ev.key);
      } else if (ev.key === "Backspace") {
        ev.preventDefault();
        this.handleKeypadInput("back");
      } else if (ev.key === "Delete") {
        ev.preventDefault();
        this.handleKeypadInput("clear");
      } else if (ev.key === "Enter") {
        ev.preventDefault();
        this.submitCurrentAnswer();
      } else if ((ev.key === "p" || ev.key === "P") && (this.currentCase.type === "npr" || this.currentCase.type === "ncr")) {
        ev.preventDefault();
        this.selectOrder("npr");
      } else if ((ev.key === "c" || ev.key === "C") && (this.currentCase.type === "npr" || this.currentCase.type === "ncr")) {
        ev.preventDefault();
        this.selectOrder("ncr");
      } else if ((ev.key === "/" || ev.key === "Tab") && this.currentCase.type === "conditional") {
        ev.preventDefault();
        this.activeFracPart = this.activeFracPart === "num" ? "den" : "num";
        this.sound.playSfx("click");
        this.updateReadoutDisplay();
      }
    }
    setDrawerOpen(open) {
      this.drawerOpen = open;
      this.drawerEl.classList.toggle("open", open);
      this.drawerBackdrop.classList.toggle("open", open);
      this.btnFormula.classList.toggle("active", open);
      this.hooks.onDrawerToggled(open);
      this.renderDrawerPascal();
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.btnMute.textContent = muted ? "MUTED" : "AUDIO";
      this.btnMute.classList.toggle("muted", muted);
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudBar.classList.add("hidden");
      this.workspace.classList.add("hidden");
      this.reportOverlay.classList.add("hidden");
      this.setDrawerOpen(false);
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.workspace.classList.remove("hidden");
      this.reportOverlay.classList.add("hidden");
    }
    showReport(state) {
      this.titleOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.workspace.classList.add("hidden");
      this.reportOverlay.classList.remove("hidden");
      this.setDrawerOpen(false);
      const acc = state.accuracy;
      let grade = "C";
      let summary = "Audit complete. Review order-matters rules and conditional narrowing to avoid lockdowns.";
      if (acc >= 95 && state.lockdowns === 0) {
        grade = "S";
        summary = "Flawless security audit! Every vault lock, bracket node, and passcard space calibrated with zero lockdowns.";
      } else if (acc >= 80) {
        grade = "A";
        summary = "Strong audit clearance. Minimal security over-provisioning across permutations, combinations, and probability.";
      } else if (acc >= 60) {
        grade = "B";
        summary = "Solid museum certification. Double-check whether order changes the outcome before locking the tumblers.";
      }
      this.reportGradeEl.textContent = grade;
      this.reportScoreEl.textContent = String(state.score);
      this.reportAccEl.textContent = `${acc}%`;
      this.reportTimeEl.textContent = state.penaltySeconds > 0 ? `${formatClock(state.elapsedSeconds + state.penaltySeconds)} (+${state.penaltySeconds}s pen.)` : formatClock(state.elapsedSeconds);
      this.reportLockdownsEl.textContent = String(state.lockdowns);
      this.reportSummaryEl.textContent = summary;
    }
    loadCase(auditCase) {
      this.currentCase = auditCase;
      this.orderChoice = null;
      this.nValue = auditCase.n ?? 6;
      this.rValue = auditCase.r ?? 3;
      this.inputBuffer = "";
      this.fracNum = "";
      this.fracDen = "";
      this.activeFracPart = "num";
      this.filterConditionB = true;
      this.lockedOut = false;
      this.solvedTransition = false;
      this.stageCatEl.textContent = auditCase.categoryLabel;
      this.stageTitleEl.textContent = auditCase.title;
      this.stagePromptEl.textContent = auditCase.prompt;
      this.setFeedback("neutral", this.getDefaultPromptHint(auditCase));
      const isOrderCase = auditCase.type === "npr" || auditCase.type === "ncr";
      const isConditional = auditCase.type === "conditional";
      this.orderSectionEl.classList.toggle("hidden", !isOrderCase);
      this.paramSectionEl.classList.toggle("hidden", !isOrderCase);
      this.readoutSingleEl.classList.toggle("hidden", isConditional);
      this.readoutFractionEl.classList.toggle("hidden", !isConditional);
      this.btnOrderNpr.classList.remove("selected");
      this.btnOrderNcr.classList.remove("selected");
      this.paramNValEl.textContent = String(this.nValue);
      this.paramRValEl.textContent = String(this.rValue);
      this.updateReadoutDisplay();
      this.renderStageVisual();
      this.renderDrawerPascal();
      this.setControlsDisabled(false);
    }
    getDefaultPromptHint(auditCase) {
      if (auditCase.type === "npr" || auditCase.type === "ncr") {
        return "Step 1: Choose whether order matters (nPr vs nCr). Step 2: Enter the exact count.";
      }
      if (auditCase.type === "binomial") {
        return "Use Pascal\u2019s Triangle (sum the two highlighted entries above) or C(n, k) to find the coefficient.";
      }
      return "Narrow the sample space to Condition B, then enter P(A | B) as a simplified fraction.";
    }
    getPlayerInputSnapshot() {
      return {
        orderChoice: this.orderChoice,
        nValue: this.nValue,
        rValue: this.rValue,
        inputBuffer: this.currentCase?.type === "conditional" ? `${this.fracNum}/${this.fracDen}` : this.inputBuffer
      };
    }
    selectOrder(choice) {
      if (this.lockedOut || this.solvedTransition) return;
      this.sound.playSfx("toggle");
      this.scene.triggerDialTurn(choice === "npr" ? 1 : -1);
      this.orderChoice = choice;
      this.btnOrderNpr.classList.toggle("selected", choice === "npr");
      this.btnOrderNcr.classList.toggle("selected", choice === "ncr");
      this.renderStageVisual();
    }
    adjustParam(which, delta) {
      if (this.lockedOut || this.solvedTransition) return;
      this.sound.playSfx("gear", { rate: delta > 0 ? 1.05 : 0.92 });
      this.scene.triggerDialTurn(delta);
      if (which === "n") {
        this.nValue = Math.max(2, Math.min(9, this.nValue + delta));
        if (this.rValue > this.nValue) this.rValue = this.nValue;
      } else {
        this.rValue = Math.max(1, Math.min(this.nValue, this.rValue + delta));
      }
      this.paramNValEl.textContent = String(this.nValue);
      this.paramRValEl.textContent = String(this.rValue);
      this.renderStageVisual();
    }
    handleKeypadInput(key) {
      if (this.lockedOut || this.solvedTransition || !this.currentCase) return;
      this.sound.playSfx("click", { jitter: 0.06 });
      this.scene.triggerDialTurn(key === "back" || key === "clear" ? -0.5 : 0.5);
      if (this.currentCase.type === "conditional") {
        if (key === "clear") {
          this.fracNum = "";
          this.fracDen = "";
          this.activeFracPart = "num";
        } else if (key === "back") {
          if (this.activeFracPart === "num") {
            this.fracNum = this.fracNum.slice(0, -1);
          } else if (this.fracDen.length > 0) {
            this.fracDen = this.fracDen.slice(0, -1);
          } else {
            this.activeFracPart = "num";
          }
        } else if (key === "/") {
          this.activeFracPart = this.activeFracPart === "num" ? "den" : "num";
        } else {
          if (this.activeFracPart === "num" && this.fracNum.length < 2) {
            this.fracNum += key;
          } else if (this.activeFracPart === "den" && this.fracDen.length < 2) {
            this.fracDen += key;
          }
        }
        this.updateReadoutDisplay();
        return;
      }
      if (key === "clear") {
        this.inputBuffer = "";
      } else if (key === "back") {
        this.inputBuffer = this.inputBuffer.slice(0, -1);
      } else if (key >= "0" && key <= "9" && this.inputBuffer.length < 5) {
        this.inputBuffer += key;
      }
      this.updateReadoutDisplay();
      if (this.currentCase.type === "binomial") {
        this.renderStageVisual();
      }
    }
    updateReadoutDisplay() {
      if (this.currentCase?.type === "conditional") {
        this.fracNumEl.textContent = this.fracNum || "?";
        this.fracDenEl.textContent = this.fracDen || "?";
        this.fracNumEl.classList.toggle("active-slot", this.activeFracPart === "num");
        this.fracDenEl.classList.toggle("active-slot", this.activeFracPart === "den");
      } else {
        this.readoutValueEl.textContent = this.inputBuffer || "\u2014";
      }
    }
    setFeedback(kind, text) {
      this.feedbackEl.className = `stage-feedback ${kind}`;
      this.feedbackEl.textContent = text;
    }
    setControlsDisabled(disabled) {
      this.btnVerify.disabled = disabled;
      this.btnOrderNpr.disabled = disabled;
      this.btnOrderNcr.disabled = disabled;
      const keys = this.keypadEl.querySelectorAll("button");
      keys.forEach((b) => {
        b.disabled = disabled;
      });
    }
    submitCurrentAnswer() {
      if (this.lockedOut || this.solvedTransition || !this.currentCase) return;
      const c = this.currentCase;
      if (c.type === "npr" || c.type === "ncr") {
        if (!this.orderChoice) {
          this.sound.playSfx("click", { rate: 0.7 });
          this.setFeedback("warn", "Select ORDER MATTERS (nPr) or ORDER DOESN\u2019T MATTER (nCr) first.");
          return;
        }
        if (!this.inputBuffer) {
          this.sound.playSfx("click", { rate: 0.7 });
          this.setFeedback("warn", "Enter the calculated passcode/committee count on the keypad.");
          return;
        }
        const entered = parseInt(this.inputBuffer, 10);
        if (this.orderChoice !== c.expectedOrder) {
          this.triggerLockdownUI(c.orderWrongHint || "Wrong arrangement mode! Re-evaluate if order matters.");
          return;
        }
        if (entered !== c.expectedValue) {
          this.triggerLockdownUI(c.valueWrongHint);
          return;
        }
        this.triggerSolveUI(c.successNote);
        return;
      }
      if (c.type === "binomial") {
        if (!this.inputBuffer) {
          this.sound.playSfx("click", { rate: 0.7 });
          this.setFeedback("warn", "Enter the missing Pascal / Binomial coefficient.");
          return;
        }
        const entered = parseInt(this.inputBuffer, 10);
        if (entered !== c.expectedValue) {
          this.triggerLockdownUI(c.valueWrongHint);
          return;
        }
        this.triggerSolveUI(c.successNote);
        return;
      }
      if (c.type === "conditional") {
        const num = parseInt(this.fracNum, 10);
        const den = parseInt(this.fracDen, 10);
        if (!this.fracNum || !this.fracDen || Number.isNaN(num) || Number.isNaN(den) || den === 0) {
          this.sound.playSfx("click", { rate: 0.7 });
          this.setFeedback("warn", "Enter both numerator and non-zero denominator for P(A | B).");
          return;
        }
        const expNum = c.expectedNum ?? 1;
        const expDen = c.expectedDen ?? 1;
        if (num === expNum && den === expDen) {
          this.triggerSolveUI(c.successNote);
          return;
        }
        if (num * expDen === expNum * den && gcd(num, den) > 1) {
          this.sound.playSfx("click", { rate: 0.8 });
          this.setFeedback("warn", `${num}/${den} is equivalent\u2014simplify to lowest terms (divide by ${gcd(num, den)})!`);
          return;
        }
        this.triggerLockdownUI(c.valueWrongHint);
      }
    }
    triggerSolveUI(note) {
      this.solvedTransition = true;
      this.setControlsDisabled(true);
      this.sound.playSfx("tumbler");
      this.scene.triggerTumblerSnap();
      this.setFeedback("success", `VERIFIED \u2014 ${note}`);
      navigator.vibrate?.(18);
      this.hooks.onCaseSolved(150);
    }
    triggerLockdownUI(hint) {
      this.lockedOut = true;
      this.setControlsDisabled(true);
      this.sound.playSfx("lockdown");
      this.scene.triggerLockdown(3);
      this.workspace.classList.add("lockdown-active");
      this.setFeedback("error", `LOCKDOWN (+10s): ${hint}`);
      navigator.vibrate?.([35, 30, 35]);
      this.hooks.onAttemptFailed(10);
    }
    updateHudAndLockdown(state, dt) {
      this.hudCaseEl.textContent = `CASE ${Math.min(state.caseIndex + 1, state.totalCases)}/${state.totalCases}`;
      this.hudScoreEl.textContent = `SCORE ${state.score} \xB7 ${state.accuracy}%`;
      this.hudTimerEl.textContent = formatClock(state.elapsedSeconds + state.penaltySeconds);
      if (state.lockdownRemaining > 0) {
        this.hudStatusEl.textContent = `LOCKDOWN ${state.lockdownRemaining.toFixed(1)}s`;
        this.hudStatusEl.className = "hud-pill status-lockdown";
        this.scrambleIntervalAccum += dt;
        if (this.scrambleIntervalAccum >= 0.075) {
          this.scrambleIntervalAccum = 0;
          const rnd = Math.floor(100 + Math.random() * 899);
          if (this.currentCase?.type === "conditional") {
            this.fracNumEl.textContent = String(Math.floor(1 + Math.random() * 9));
            this.fracDenEl.textContent = String(Math.floor(2 + Math.random() * 8));
          } else {
            this.readoutValueEl.textContent = String(rnd);
          }
        }
      } else {
        this.hudStatusEl.textContent = "SECURE";
        this.hudStatusEl.className = "hud-pill status-secure";
        if (this.lockedOut) {
          this.lockedOut = false;
          this.workspace.classList.remove("lockdown-active");
          if (!this.solvedTransition) {
            this.setControlsDisabled(false);
            this.updateReadoutDisplay();
          }
        }
      }
    }
    renderStageVisual() {
      const c = this.currentCase;
      if (!c) return;
      this.stageVisualEl.innerHTML = "";
      if (c.type === "npr" || c.type === "ncr") {
        const wrap = document.createElement("div");
        wrap.className = "vis-combinator";
        const poolHeader = document.createElement("div");
        poolHeader.className = "vis-sublabel";
        poolHeader.textContent = `AVAILABLE POOL: n = ${this.nValue} ${c.itemLabel ?? "Items"}`;
        wrap.appendChild(poolHeader);
        const tileRow = document.createElement("div");
        tileRow.className = "brass-tile-row";
        for (let i = 1; i <= this.nValue; i++) {
          const tile = document.createElement("div");
          tile.className = "brass-tile";
          tile.textContent = String(i);
          tileRow.appendChild(tile);
        }
        wrap.appendChild(tileRow);
        const modeHeader = document.createElement("div");
        modeHeader.className = "vis-sublabel";
        if (this.orderChoice === "npr") {
          modeHeader.textContent = `ORDERED LOCK TUMBLERS (r = ${this.rValue}) \xB7 A\u2013B \u2260 B\u2013A`;
        } else if (this.orderChoice === "ncr") {
          modeHeader.textContent = `UNORDERED VELVET TRAY (r = ${this.rValue}) \xB7 {A, B} = {B, A}`;
        } else {
          modeHeader.textContent = `CHOOSE MODE ON RIGHT: DOES ORDER CHANGE THE OUTCOME?`;
        }
        wrap.appendChild(modeHeader);
        const slotBox = document.createElement("div");
        slotBox.className = `slot-container ${this.orderChoice ?? "undecided"}`;
        for (let i = 0; i < this.rValue; i++) {
          const slot = document.createElement("div");
          slot.className = "lock-slot";
          const label = this.orderChoice === "npr" ? c.slotLabels?.[i] ?? `#${i + 1}` : this.orderChoice === "ncr" ? "PICK" : "?";
          slot.innerHTML = `<span class="slot-tag">${label}</span><span class="slot-val">${this.orderChoice === "npr" ? `${this.nValue - i}` : "\u2022"}</span>`;
          slotBox.appendChild(slot);
          if (this.orderChoice === "npr" && i < this.rValue - 1) {
            const mul = document.createElement("span");
            mul.className = "slot-mul";
            mul.textContent = "\xD7";
            slotBox.appendChild(mul);
          }
        }
        wrap.appendChild(slotBox);
        this.stageVisualEl.appendChild(wrap);
        return;
      }
      if (c.type === "binomial") {
        const targetRow = c.pascalRow ?? 5;
        const targetCol = c.pascalCol ?? 2;
        const wrap = document.createElement("div");
        wrap.className = "vis-pascal-wrap";
        const exprBanner = document.createElement("div");
        exprBanner.className = "binomial-banner";
        exprBanner.innerHTML = `<span>Expansion: <strong>${c.expression}</strong></span><span>Target Term: <strong>${c.targetTerm}</strong></span>`;
        wrap.appendChild(exprBanner);
        const tri = document.createElement("div");
        tri.className = "pascal-triangle";
        const startRow = targetRow >= 7 ? 2 : 0;
        for (let r = startRow; r <= targetRow; r++) {
          const rowEl = document.createElement("div");
          rowEl.className = `pascal-row${r === targetRow ? " target-row" : ""}`;
          const rowTag = document.createElement("span");
          rowTag.className = "pascal-row-idx";
          rowTag.textContent = `n=${r}`;
          rowEl.appendChild(rowTag);
          const cells = PASCAL_FULL[r];
          for (let k = 0; k < cells.length; k++) {
            const cell = document.createElement("div");
            const isTarget = r === targetRow && k === targetCol;
            const isParent = r === targetRow - 1 && (k === targetCol - 1 || k === targetCol);
            cell.className = "pascal-cell";
            if (isTarget) {
              cell.classList.add("is-target");
              cell.textContent = this.inputBuffer || "?";
            } else {
              if (isParent) cell.classList.add("is-parent");
              cell.textContent = String(cells[k]);
            }
            rowEl.appendChild(cell);
          }
          tri.appendChild(rowEl);
        }
        wrap.appendChild(tri);
        this.stageVisualEl.appendChild(wrap);
        return;
      }
      if (c.type === "conditional" && c.badgeGroups) {
        const wrap = document.createElement("div");
        wrap.className = "vis-conditional-wrap";
        const topRow = document.createElement("div");
        topRow.className = "cond-header-row";
        const formulaTag = document.createElement("div");
        formulaTag.className = "cond-formula-tag";
        formulaTag.textContent = `Find P(${c.eventALabel} | ${c.eventBLabel})`;
        topRow.appendChild(formulaTag);
        const filterBtn = document.createElement("button");
        filterBtn.type = "button";
        filterBtn.className = `cond-filter-btn${this.filterConditionB ? " active" : ""}`;
        filterBtn.textContent = this.filterConditionB ? "NARROWED TO B" : "SHOWING ALL";
        filterBtn.addEventListener("click", () => {
          this.sound.playSfx("toggle");
          this.filterConditionB = !this.filterConditionB;
          this.renderStageVisual();
        });
        topRow.appendChild(filterBtn);
        wrap.appendChild(topRow);
        const treeGrid = document.createElement("div");
        treeGrid.className = "cond-groups";
        for (const grp of c.badgeGroups) {
          const card = document.createElement("div");
          const dimmed = this.filterConditionB && !grp.matchesB;
          card.className = `cond-group-card color-${grp.color}${dimmed ? " dimmed" : ""}${grp.matchesB ? " focus-b" : ""}`;
          const hdr = document.createElement("div");
          hdr.className = "cond-group-header";
          hdr.innerHTML = `<span>${grp.label}</span><strong>n = ${grp.total}</strong>`;
          card.appendChild(hdr);
          const badgesWrap = document.createElement("div");
          badgesWrap.className = "badge-chips";
          for (let i = 0; i < grp.total; i++) {
            const isA = i < grp.matchesA;
            const chip = document.createElement("span");
            chip.className = `badge-chip ${isA ? "is-a" : "not-a"}`;
            chip.textContent = isA ? grp.labelA : grp.labelNotA;
            badgesWrap.appendChild(chip);
          }
          card.appendChild(badgesWrap);
          treeGrid.appendChild(card);
        }
        wrap.appendChild(treeGrid);
        this.stageVisualEl.appendChild(wrap);
      }
    }
    renderDrawerPascal() {
      this.drawerPascalEl.innerHTML = "";
      const hideRow = this.currentCase?.type === "binomial" ? this.currentCase.pascalRow : -1;
      const hideCol = this.currentCase?.type === "binomial" ? this.currentCase.pascalCol : -1;
      for (let r = 0; r <= 7; r++) {
        const rowEl = document.createElement("div");
        rowEl.className = "drawer-pascal-row";
        for (let k = 0; k <= r; k++) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "drawer-pascal-cell";
          const masked = r === hideRow && k === hideCol;
          btn.textContent = masked ? "?" : String(PASCAL_FULL[r][k]);
          if (masked) btn.classList.add("masked");
          btn.addEventListener("click", () => {
            this.sound.playSfx("click", { rate: 1.1 });
            if (masked) {
              this.drawerPascalNoteEl.textContent = `Row ${r}, k=${k} is the active audit target! Sum its two parents above.`;
            } else {
              this.drawerPascalNoteEl.textContent = `C(${r}, ${k}) = ${PASCAL_FULL[r][k]} (Row ${r}, entry ${k})`;
            }
          });
          rowEl.appendChild(btn);
        }
        this.drawerPascalEl.appendChild(rowEl);
      }
    }
  };

  // src/VaultScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var VaultScene = class extends import_phaser.default.Scene {
    deskBg;
    lockDial;
    waxSeal;
    gears = [];
    crimsonOverlay;
    glowRing;
    pulseTime = 0;
    lockTargetAngle = 0;
    gearImpulse = 0;
    lockdownTimer = 0;
    readyCallback;
    constructor() {
      super({ key: "VaultScene" });
    }
    setReadyCallback(cb) {
      this.readyCallback = cb;
    }
    preload() {
      if (!this.textures.exists("audit_desk")) {
        this.load.image("audit_desk", "assets/backgrounds/audit_desk.png");
      }
      if (!this.textures.exists("brass_lock")) {
        this.load.image("brass_lock", "assets/sprites/brass_lock.png");
      }
      if (!this.textures.exists("brass_gear")) {
        this.load.image("brass_gear", "assets/sprites/brass_gear.png");
      }
      if (!this.textures.exists("wax_seal")) {
        this.load.image("wax_seal", "assets/sprites/wax_seal.png");
      }
    }
    create() {
      this.pulseTime = 0;
      this.lockTargetAngle = 0;
      this.gearImpulse = 0;
      this.lockdownTimer = 0;
      this.gears = [];
      this.deskBg = this.add.image(0, 0, "audit_desk").setOrigin(0.5, 0.5).setDepth(0);
      const gearSpecs = [
        { ax: 0.06, ay: 0.18, scale: 0.78, speed: 0.18, alpha: 0.48 },
        { ax: 0.14, ay: 0.11, scale: 0.44, speed: -0.32, alpha: 0.36 },
        { ax: 0.94, ay: 0.84, scale: 0.86, speed: -0.16, alpha: 0.48 },
        { ax: 0.85, ay: 0.91, scale: 0.48, speed: 0.28, alpha: 0.36 },
        { ax: 0.08, ay: 0.88, scale: 0.52, speed: 0.22, alpha: 0.3 },
        { ax: 0.92, ay: 0.16, scale: 0.52, speed: -0.22, alpha: 0.3 }
      ];
      for (const spec of gearSpecs) {
        const sprite = this.add.image(0, 0, "brass_gear").setOrigin(0.5, 0.5).setAlpha(spec.alpha).setDepth(2);
        this.gears.push({
          sprite,
          baseSpeed: spec.speed,
          anchorX: spec.ax,
          anchorY: spec.ay,
          scaleFactor: spec.scale
        });
      }
      this.glowRing = this.add.circle(0, 0, 170, 13936202, 0.05).setDepth(3);
      this.glowRing.setStrokeStyle(2, 13936202, 0.28);
      this.lockDial = this.add.image(0, 0, "brass_lock").setOrigin(0.5, 0.5).setAlpha(0.44).setDepth(4);
      this.waxSeal = this.add.image(0, 0, "wax_seal").setOrigin(0.5, 0.5).setAlpha(0.18).setDepth(3);
      this.crimsonOverlay = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 15087942, 0).setOrigin(0, 0).setDepth(50);
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.readyCallback?.();
    }
    layout(width, height) {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const minDim = Math.min(width, height);
      if (this.deskBg) {
        this.deskBg.setPosition(cx, cy);
        const texW = this.deskBg.texture.getSourceImage().width || 2048;
        const texH = this.deskBg.texture.getSourceImage().height || 1024;
        const coverScale = Math.max(width / texW, height / texH);
        this.deskBg.setScale(coverScale);
      }
      const baseGearUnit = Math.max(0.45, Math.min(1, minDim / 720));
      for (const g of this.gears) {
        g.sprite.setPosition(width * g.anchorX, height * g.anchorY);
        g.sprite.setScale(g.scaleFactor * baseGearUnit);
      }
      if (this.lockDial && this.glowRing) {
        const dialX = width * 0.34;
        const dialY = height * 0.54;
        const dialScale = Math.max(0.42, Math.min(0.95, minDim / 640));
        this.lockDial.setPosition(dialX, dialY).setScale(dialScale);
        this.glowRing.setPosition(dialX, dialY).setScale(dialScale);
      }
      if (this.waxSeal) {
        const sealScale = Math.max(0.28, Math.min(0.55, minDim / 950));
        this.waxSeal.setPosition(width * 0.92, height * 0.28).setScale(sealScale);
      }
      if (this.crimsonOverlay) {
        this.crimsonOverlay.setSize(width, height);
      }
    }
    triggerDialTurn(direction = 1) {
      this.lockTargetAngle += direction * 28;
      this.gearImpulse = Math.min(4.5, this.gearImpulse + 2.2);
    }
    triggerTumblerSnap() {
      this.lockTargetAngle += 90;
      this.gearImpulse = 5.5;
      if (this.glowRing) {
        this.glowRing.setStrokeStyle(3, 3725718, 0.85);
        this.tweens.add({
          targets: this.glowRing,
          scaleX: this.glowRing.scaleX * 1.28,
          scaleY: this.glowRing.scaleY * 1.28,
          alpha: 0.9,
          duration: 280,
          yoyo: true,
          ease: "Cubic.Out",
          onComplete: () => {
            this.glowRing?.setStrokeStyle(2, 13936202, 0.28);
            this.glowRing?.setAlpha(1);
          }
        });
      }
    }
    triggerLockdown(durationSeconds = 3) {
      this.lockdownTimer = durationSeconds;
      this.gearImpulse = -4;
      this.cameras.main.shake(320, 8e-3);
      if (this.lockDial) {
        this.lockDial.setTint(15087942).setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
      for (const g of this.gears) {
        g.sprite.setTint(15087942).setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
      if (this.crimsonOverlay) {
        this.crimsonOverlay.setAlpha(0.32);
        this.tweens.killTweensOf(this.crimsonOverlay);
        this.tweens.add({
          targets: this.crimsonOverlay,
          alpha: 0.06,
          duration: 450,
          yoyo: true,
          repeat: 2,
          ease: "Sine.InOut",
          onComplete: () => {
            this.crimsonOverlay?.setAlpha(0);
          }
        });
      }
    }
    stepVisuals(dt) {
      this.pulseTime += dt;
      this.gearImpulse *= Math.exp(-dt * 3.2);
      if (this.lockdownTimer > 0) {
        this.lockdownTimer = Math.max(0, this.lockdownTimer - dt);
        if (this.lockDial) {
          this.lockDial.angle += Math.sin(this.pulseTime * 42) * 140 * dt;
        }
        if (this.lockdownTimer === 0) {
          this.lockDial?.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          for (const g of this.gears) {
            g.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
          this.crimsonOverlay?.setAlpha(0);
        }
      } else if (this.lockDial) {
        const diff = this.lockTargetAngle - this.lockDial.angle;
        this.lockDial.angle += diff * Math.min(1, dt * 8);
      }
      const boost = 1 + Math.abs(this.gearImpulse) * 2.2;
      const dir = this.lockdownTimer > 0 ? Math.sin(this.pulseTime * 28) : 1;
      for (const g of this.gears) {
        g.sprite.angle += g.baseSpeed * 28 * boost * dir * dt;
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepVisuals(dt);
    }
  };

  // src/main.ts
  var OrderMattersVaultGame = class {
    phaserGame;
    scene;
    sound;
    ui;
    deck = [];
    runCount = 0;
    paused = false;
    advanceTimeout = null;
    rafId = null;
    lastTimestamp = 0;
    lastGamepadButtons = [];
    state = {
      screen: "title",
      score: 0,
      lives: 3,
      caseIndex: 0,
      totalCases: 8,
      caseType: null,
      accuracy: 100,
      elapsedSeconds: 0,
      penaltySeconds: 0,
      lockdownRemaining: 0,
      lockdowns: 0,
      attempts: 0,
      correctCount: 0,
      drawerOpen: false,
      player: {
        x: 0,
        y: 0,
        orderChoice: null,
        nValue: 6,
        rValue: 3,
        inputBuffer: ""
      }
    };
    constructor() {
      this.sound = new SoundManager();
      this.scene = new VaultScene();
      this.ui = new VaultUI(this.sound, this.scene, {
        onStartAudit: () => this.startAudit(),
        onNewAudit: () => this.startAudit(),
        onCaseSolved: (points) => this.handleCaseSolved(points),
        onAttemptFailed: (penaltySeconds) => this.handleAttemptFailed(penaltySeconds),
        onDrawerToggled: (open) => {
          this.state.drawerOpen = open;
        }
      });
      const mount = document.getElementById("phaser-root");
      if (!mount) throw new Error("Missing #phaser-root mount element");
      const config = {
        type: import_phaser2.default.AUTO,
        parent: mount,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#0d121a",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: "100%",
          height: "100%"
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.events.once(import_phaser2.default.Core.Events.READY, () => {
        const canvas = this.phaserGame.canvas;
        if (canvas) {
          canvas.style.touchAction = "none";
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            this.paused = true;
          });
          canvas.addEventListener("webglcontextrestored", () => {
            this.paused = false;
          });
        }
      });
      void this.sound.init();
      this.ui.showTitle();
      this.registerDebugHandle();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.tick(ts));
    }
    registerDebugHandle() {
      const handle = {
        state: this.state,
        sim: (seconds) => this.sim(seconds),
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startAudit: () => this.startAudit(),
        getCurrentCase: () => this.deck[this.state.caseIndex] ?? null
      };
      window.game = handle;
    }
    startAudit() {
      if (this.advanceTimeout !== null) {
        window.clearTimeout(this.advanceTimeout);
        this.advanceTimeout = null;
      }
      this.deck = buildAuditDeck(this.runCount);
      this.runCount += 1;
      this.state.screen = "playing";
      this.state.score = 0;
      this.state.lives = 3;
      this.state.caseIndex = 0;
      this.state.totalCases = this.deck.length;
      this.state.accuracy = 100;
      this.state.elapsedSeconds = 0;
      this.state.penaltySeconds = 0;
      this.state.lockdownRemaining = 0;
      this.state.lockdowns = 0;
      this.state.attempts = 0;
      this.state.correctCount = 0;
      this.state.drawerOpen = false;
      this.ui.showPlaying();
      this.loadCurrentCase();
    }
    loadCurrentCase() {
      const c = this.deck[this.state.caseIndex];
      if (!c) {
        this.finishAudit();
        return;
      }
      this.state.caseType = c.type;
      this.ui.loadCase(c);
      this.syncPlayerSnapshot();
      this.ui.updateHudAndLockdown(this.state, 0);
    }
    handleCaseSolved(points) {
      this.state.attempts += 1;
      this.state.correctCount += 1;
      this.state.score += points;
      this.state.accuracy = Math.round(this.state.correctCount / this.state.attempts * 100);
      this.ui.updateHudAndLockdown(this.state, 0);
      if (this.advanceTimeout !== null) {
        window.clearTimeout(this.advanceTimeout);
      }
      this.advanceTimeout = window.setTimeout(() => {
        this.advanceTimeout = null;
        if (this.state.screen !== "playing") return;
        this.state.caseIndex += 1;
        if (this.state.caseIndex >= this.deck.length) {
          this.finishAudit();
        } else {
          this.loadCurrentCase();
        }
      }, 1050);
    }
    handleAttemptFailed(penaltySeconds) {
      this.state.attempts += 1;
      this.state.lockdowns += 1;
      this.state.penaltySeconds += penaltySeconds;
      this.state.lockdownRemaining = 3;
      this.state.score = Math.max(0, this.state.score - 25);
      this.state.accuracy = Math.round(this.state.correctCount / this.state.attempts * 100);
      this.ui.updateHudAndLockdown(this.state, 0);
    }
    finishAudit() {
      this.state.screen = "gameover";
      this.state.caseType = null;
      this.sound.playSfx("victory");
      this.ui.showReport(this.state);
    }
    syncPlayerSnapshot() {
      const snap = this.ui.getPlayerInputSnapshot();
      this.state.player.orderChoice = snap.orderChoice;
      this.state.player.nValue = snap.nValue;
      this.state.player.rValue = snap.rValue;
      this.state.player.inputBuffer = snap.inputBuffer;
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => {
        const isDown = Boolean(pad.buttons[idx]?.pressed);
        const wasDown = Boolean(this.lastGamepadButtons[idx]);
        return isDown && !wasDown;
      };
      if (pressed(0)) {
        if (this.state.screen === "title" || this.state.screen === "gameover") {
          this.sound.unlockAndStartBgm();
          this.startAudit();
        } else {
          this.ui.submitCurrentAnswer();
        }
      }
      if (pressed(3) && this.state.screen === "playing") {
        this.ui.setDrawerOpen(!this.state.drawerOpen);
      }
      this.lastGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.step(dt);
      }
    }
    step(dt) {
      if (this.paused) return;
      this.scene.stepVisuals(dt);
      if (this.state.screen === "playing") {
        this.state.elapsedSeconds += dt;
        if (this.state.lockdownRemaining > 0) {
          this.state.lockdownRemaining = Math.max(0, this.state.lockdownRemaining - dt);
        }
        this.syncPlayerSnapshot();
        this.ui.updateHudAndLockdown(this.state, dt);
      }
    }
    tick(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1e3));
      this.lastTimestamp = ts;
      this.pollGamepad();
      if (!this.paused && this.state.screen === "playing") {
        this.state.elapsedSeconds += dt;
        if (this.state.lockdownRemaining > 0) {
          this.state.lockdownRemaining = Math.max(0, this.state.lockdownRemaining - dt);
        }
        this.syncPlayerSnapshot();
        this.ui.updateHudAndLockdown(this.state, dt);
      }
      this.rafId = requestAnimationFrame((nextTs) => this.tick(nextTs));
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new OrderMattersVaultGame();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot());
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVpNOVNSdy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9wdXp6bGVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc291bmQudHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9WYXVsdFNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGJ1aWxkQXVkaXREZWNrIH0gZnJvbSAnLi9wdXp6bGVzJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vc291bmQnO1xuaW1wb3J0IHR5cGUgeyBBdWRpdENhc2UsIEdhbWVIYW5kbGUsIEdhbWVTY3JlZW5TdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVmF1bHRVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgVmF1bHRTY2VuZSB9IGZyb20gJy4vVmF1bHRTY2VuZSc7XG5cbmNsYXNzIE9yZGVyTWF0dGVyc1ZhdWx0R2FtZSB7XG4gIHByaXZhdGUgcGhhc2VyR2FtZTogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmU6IFZhdWx0U2NlbmU7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kTWFuYWdlcjtcbiAgcHJpdmF0ZSB1aTogVmF1bHRVSTtcblxuICBwcml2YXRlIGRlY2s6IEF1ZGl0Q2FzZVtdID0gW107XG4gIHByaXZhdGUgcnVuQ291bnQgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGFkdmFuY2VUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByYWZJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBwcml2YXRlIHN0YXRlOiBHYW1lU2NyZWVuU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIGNhc2VJbmRleDogMCxcbiAgICB0b3RhbENhc2VzOiA4LFxuICAgIGNhc2VUeXBlOiBudWxsLFxuICAgIGFjY3VyYWN5OiAxMDAsXG4gICAgZWxhcHNlZFNlY29uZHM6IDAsXG4gICAgcGVuYWx0eVNlY29uZHM6IDAsXG4gICAgbG9ja2Rvd25SZW1haW5pbmc6IDAsXG4gICAgbG9ja2Rvd25zOiAwLFxuICAgIGF0dGVtcHRzOiAwLFxuICAgIGNvcnJlY3RDb3VudDogMCxcbiAgICBkcmF3ZXJPcGVuOiBmYWxzZSxcbiAgICBwbGF5ZXI6IHtcbiAgICAgIHg6IDAsXG4gICAgICB5OiAwLFxuICAgICAgb3JkZXJDaG9pY2U6IG51bGwsXG4gICAgICBuVmFsdWU6IDYsXG4gICAgICByVmFsdWU6IDMsXG4gICAgICBpbnB1dEJ1ZmZlcjogJycsXG4gICAgfSxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuICAgIHRoaXMuc2NlbmUgPSBuZXcgVmF1bHRTY2VuZSgpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBWYXVsdFVJKHRoaXMuc291bmQsIHRoaXMuc2NlbmUsIHtcbiAgICAgIG9uU3RhcnRBdWRpdDogKCkgPT4gdGhpcy5zdGFydEF1ZGl0KCksXG4gICAgICBvbk5ld0F1ZGl0OiAoKSA9PiB0aGlzLnN0YXJ0QXVkaXQoKSxcbiAgICAgIG9uQ2FzZVNvbHZlZDogKHBvaW50cykgPT4gdGhpcy5oYW5kbGVDYXNlU29sdmVkKHBvaW50cyksXG4gICAgICBvbkF0dGVtcHRGYWlsZWQ6IChwZW5hbHR5U2Vjb25kcykgPT4gdGhpcy5oYW5kbGVBdHRlbXB0RmFpbGVkKHBlbmFsdHlTZWNvbmRzKSxcbiAgICAgIG9uRHJhd2VyVG9nZ2xlZDogKG9wZW4pID0+IHtcbiAgICAgICAgdGhpcy5zdGF0ZS5kcmF3ZXJPcGVuID0gb3BlbjtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBjb25zdCBtb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZXItcm9vdCcpO1xuICAgIGlmICghbW91bnQpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjcGhhc2VyLXJvb3QgbW91bnQgZWxlbWVudCcpO1xuXG4gICAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6IG1vdW50LFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGQxMjFhJyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIHdpZHRoOiAnMTAwJScsXG4gICAgICAgIGhlaWdodDogJzEwMCUnLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH07XG5cbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMucGhhc2VyR2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMucGhhc2VyR2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5zdHlsZS50b3VjaEFjdGlvbiA9ICdub25lJztcbiAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIH0pO1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB2b2lkIHRoaXMuc291bmQuaW5pdCgpO1xuICAgIHRoaXMudWkuc2hvd1RpdGxlKCk7XG4gICAgdGhpcy5yZWdpc3RlckRlYnVnSGFuZGxlKCk7XG5cbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy50aWNrKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyRGVidWdIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHRoaXMuc2ltKHNlY29uZHMpLFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0QXVkaXQ6ICgpID0+IHRoaXMuc3RhcnRBdWRpdCgpLFxuICAgICAgZ2V0Q3VycmVudENhc2U6ICgpID0+IHRoaXMuZGVja1t0aGlzLnN0YXRlLmNhc2VJbmRleF0gPz8gbnVsbCxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG5cbiAgc3RhcnRBdWRpdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hZHZhbmNlVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmFkdmFuY2VUaW1lb3V0KTtcbiAgICAgIHRoaXMuYWR2YW5jZVRpbWVvdXQgPSBudWxsO1xuICAgIH1cblxuICAgIHRoaXMuZGVjayA9IGJ1aWxkQXVkaXREZWNrKHRoaXMucnVuQ291bnQpO1xuICAgIHRoaXMucnVuQ291bnQgKz0gMTtcblxuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhdGUubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RhdGUuY2FzZUluZGV4ID0gMDtcbiAgICB0aGlzLnN0YXRlLnRvdGFsQ2FzZXMgPSB0aGlzLmRlY2subGVuZ3RoO1xuICAgIHRoaXMuc3RhdGUuYWNjdXJhY3kgPSAxMDA7XG4gICAgdGhpcy5zdGF0ZS5lbGFwc2VkU2Vjb25kcyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5wZW5hbHR5U2Vjb25kcyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5sb2NrZG93blJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zdGF0ZS5sb2NrZG93bnMgPSAwO1xuICAgIHRoaXMuc3RhdGUuYXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuc3RhdGUuY29ycmVjdENvdW50ID0gMDtcbiAgICB0aGlzLnN0YXRlLmRyYXdlck9wZW4gPSBmYWxzZTtcblxuICAgIHRoaXMudWkuc2hvd1BsYXlpbmcoKTtcbiAgICB0aGlzLmxvYWRDdXJyZW50Q2FzZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ3VycmVudENhc2UoKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuZGVja1t0aGlzLnN0YXRlLmNhc2VJbmRleF07XG4gICAgaWYgKCFjKSB7XG4gICAgICB0aGlzLmZpbmlzaEF1ZGl0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuY2FzZVR5cGUgPSBjLnR5cGU7XG4gICAgdGhpcy51aS5sb2FkQ2FzZShjKTtcbiAgICB0aGlzLnN5bmNQbGF5ZXJTbmFwc2hvdCgpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkQW5kTG9ja2Rvd24odGhpcy5zdGF0ZSwgMCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNhc2VTb2x2ZWQocG9pbnRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLmF0dGVtcHRzICs9IDE7XG4gICAgdGhpcy5zdGF0ZS5jb3JyZWN0Q291bnQgKz0gMTtcbiAgICB0aGlzLnN0YXRlLnNjb3JlICs9IHBvaW50cztcbiAgICB0aGlzLnN0YXRlLmFjY3VyYWN5ID0gTWF0aC5yb3VuZCgodGhpcy5zdGF0ZS5jb3JyZWN0Q291bnQgLyB0aGlzLnN0YXRlLmF0dGVtcHRzKSAqIDEwMCk7XG4gICAgdGhpcy51aS51cGRhdGVIdWRBbmRMb2NrZG93bih0aGlzLnN0YXRlLCAwKTtcblxuICAgIGlmICh0aGlzLmFkdmFuY2VUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYWR2YW5jZVRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLmFkdmFuY2VUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5hZHZhbmNlVGltZW91dCA9IG51bGw7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zdGF0ZS5jYXNlSW5kZXggKz0gMTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmNhc2VJbmRleCA+PSB0aGlzLmRlY2subGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuZmluaXNoQXVkaXQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubG9hZEN1cnJlbnRDYXNlKCk7XG4gICAgICB9XG4gICAgfSwgMTA1MCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUF0dGVtcHRGYWlsZWQocGVuYWx0eVNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuYXR0ZW1wdHMgKz0gMTtcbiAgICB0aGlzLnN0YXRlLmxvY2tkb3ducyArPSAxO1xuICAgIHRoaXMuc3RhdGUucGVuYWx0eVNlY29uZHMgKz0gcGVuYWx0eVNlY29uZHM7XG4gICAgdGhpcy5zdGF0ZS5sb2NrZG93blJlbWFpbmluZyA9IDMuMDtcbiAgICB0aGlzLnN0YXRlLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5zY29yZSAtIDI1KTtcbiAgICB0aGlzLnN0YXRlLmFjY3VyYWN5ID0gTWF0aC5yb3VuZCgodGhpcy5zdGF0ZS5jb3JyZWN0Q291bnQgLyB0aGlzLnN0YXRlLmF0dGVtcHRzKSAqIDEwMCk7XG4gICAgdGhpcy51aS51cGRhdGVIdWRBbmRMb2NrZG93bih0aGlzLnN0YXRlLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoQXVkaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuc3RhdGUuY2FzZVR5cGUgPSBudWxsO1xuICAgIHRoaXMuc291bmQucGxheVNmeCgndmljdG9yeScpO1xuICAgIHRoaXMudWkuc2hvd1JlcG9ydCh0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1BsYXllclNuYXBzaG90KCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnVpLmdldFBsYXllcklucHV0U25hcHNob3QoKTtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5vcmRlckNob2ljZSA9IHNuYXAub3JkZXJDaG9pY2U7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIublZhbHVlID0gc25hcC5uVmFsdWU7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuclZhbHVlID0gc25hcC5yVmFsdWU7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuaW5wdXRCdWZmZXIgPSBzbmFwLmlucHV0QnVmZmVyO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBjb25zdCBpc0Rvd24gPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3Qgd2FzRG93biA9IEJvb2xlYW4odGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XSk7XG4gICAgICByZXR1cm4gaXNEb3duICYmICF3YXNEb3duO1xuICAgIH07XG5cbiAgICBpZiAocHJlc3NlZCgwKSkge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zdGFydEF1ZGl0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnVpLnN1Ym1pdEN1cnJlbnRBbnN3ZXIoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHByZXNzZWQoMykgJiYgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51aS5zZXREcmF3ZXJPcGVuKCF0aGlzLnN0YXRlLmRyYXdlck9wZW4pO1xuICAgIH1cblxuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGIucHJlc3NlZCkpO1xuICB9XG5cbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5zY2VuZS5zdGVwVmlzdWFscyhkdCk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGF0ZS5lbGFwc2VkU2Vjb25kcyArPSBkdDtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmxvY2tkb3duUmVtYWluaW5nID4gMCkge1xuICAgICAgICB0aGlzLnN0YXRlLmxvY2tkb3duUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5sb2NrZG93blJlbWFpbmluZyAtIGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1BsYXllclNuYXBzaG90KCk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZUh1ZEFuZExvY2tkb3duKHRoaXMuc3RhdGUsIGR0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRpY2sodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSB0cztcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCAmJiB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnN0YXRlLmVsYXBzZWRTZWNvbmRzICs9IGR0O1xuICAgICAgaWYgKHRoaXMuc3RhdGUubG9ja2Rvd25SZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIHRoaXMuc3RhdGUubG9ja2Rvd25SZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmxvY2tkb3duUmVtYWluaW5nIC0gZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jUGxheWVyU25hcHNob3QoKTtcbiAgICAgIHRoaXMudWkudXBkYXRlSHVkQW5kTG9ja2Rvd24odGhpcy5zdGF0ZSwgZHQpO1xuICAgIH1cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0VHMpID0+IHRoaXMudGljayhuZXh0VHMpKTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBzYWZlbHkgaWYgZm9udHMgQVBJIGZhaWxzXG4gICAgfVxuICB9XG4gIG5ldyBPcmRlck1hdHRlcnNWYXVsdEdhbWUoKTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4gdm9pZCBib290KCkpO1xufSBlbHNlIHtcbiAgdm9pZCBib290KCk7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdWRpdENhc2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGZhY3RvcmlhbChuOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAobiA8PSAxKSByZXR1cm4gMTtcbiAgbGV0IHJlc3VsdCA9IDE7XG4gIGZvciAobGV0IGkgPSAyOyBpIDw9IG47IGkrKykgcmVzdWx0ICo9IGk7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBuUHIobjogbnVtYmVyLCByOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAociA8IDAgfHwgciA+IG4pIHJldHVybiAwO1xuICBsZXQgcmVzdWx0ID0gMTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCByOyBpKyspIHJlc3VsdCAqPSBuIC0gaTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5DcihuOiBudW1iZXIsIHI6IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChyIDwgMCB8fCByID4gbikgcmV0dXJuIDA7XG4gIGNvbnN0IGsgPSBNYXRoLm1pbihyLCBuIC0gcik7XG4gIGxldCBudW0gPSAxO1xuICBsZXQgZGVuID0gMTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPD0gazsgaSsrKSB7XG4gICAgbnVtICo9IG4gLSBrICsgaTtcbiAgICBkZW4gKj0gaTtcbiAgfVxuICByZXR1cm4gTWF0aC5yb3VuZChudW0gLyBkZW4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2NkKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHggPSBNYXRoLmFicyhNYXRoLnRydW5jKGEpKTtcbiAgbGV0IHkgPSBNYXRoLmFicyhNYXRoLnRydW5jKGIpKTtcbiAgd2hpbGUgKHkgIT09IDApIHtcbiAgICBjb25zdCB0ID0geCAlIHk7XG4gICAgeCA9IHk7XG4gICAgeSA9IHQ7XG4gIH1cbiAgcmV0dXJuIHggfHwgMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkUGFzY2FsUm93cyhtYXhSb3c6IG51bWJlcik6IG51bWJlcltdW10ge1xuICBjb25zdCByb3dzOiBudW1iZXJbXVtdID0gW107XG4gIGZvciAobGV0IG4gPSAwOyBuIDw9IG1heFJvdzsgbisrKSB7XG4gICAgY29uc3Qgcm93OiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDw9IG47IGsrKykge1xuICAgICAgcm93LnB1c2gobkNyKG4sIGspKTtcbiAgICB9XG4gICAgcm93cy5wdXNoKHJvdyk7XG4gIH1cbiAgcmV0dXJuIHJvd3M7XG59XG5cbmNvbnN0IE5QUl9DQVNFUzogQXVkaXRDYXNlW10gPSBbXG4gIHtcbiAgICBpZDogJ25wci12YXVsdC1waW4nLFxuICAgIHR5cGU6ICducHInLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdWQVVMVCBMT0NLIEFVRElUJyxcbiAgICB0aXRsZTogJ0JyYXNzIFZhdWx0IFBJTiBTZXF1ZW5jZScsXG4gICAgcHJvbXB0OiAnQSBnYWxsZXJ5IHZhdWx0IHVzZXMgYSAzLWRpZ2l0IFBJTiBmb3JtZWQgZnJvbSA2IGRpc3RpbmN0IGJyYXNzIHRpbGVzIChubyByZXBlYXRzKS4gSG93IG1hbnkgdW5pcXVlIFBJTnMgZXhpc3Q/JyxcbiAgICBuOiA2LFxuICAgIHI6IDMsXG4gICAgaXRlbUxhYmVsOiAnVGlsZXMnLFxuICAgIHNsb3RMYWJlbHM6IFsnMXN0JywgJzJuZCcsICczcmQnXSxcbiAgICBleHBlY3RlZE9yZGVyOiAnbnByJyxcbiAgICBleHBlY3RlZFZhbHVlOiBuUHIoNiwgMyksXG4gICAgb3JkZXJXcm9uZ0hpbnQ6ICdVbmRlci1wcm92aXNpb25lZCEgU3dhcHBpbmcgUElOIGRpZ2l0cyBjcmVhdGVzIGEgZGlmZmVyZW50IGNvZGVcdTIwMTRvcmRlciBtYXR0ZXJzLCBzbyB1c2UgblByLicsXG4gICAgdmFsdWVXcm9uZ0hpbnQ6ICdGb3IgblByIHdpdGggbiA9IDYsIHIgPSAzOiBtdWx0aXBseSA2IFx1MDBENyA1IFx1MDBENyA0ID0gMTIwLicsXG4gICAgc3VjY2Vzc05vdGU6ICc2UDMgPSA2IFx1MDBENyA1IFx1MDBENyA0ID0gMTIwIGRpc3RpbmN0IG9yZGVyZWQgUElOIHNlcXVlbmNlcyB2ZXJpZmllZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICducHItcG9kaXVtLW1lZGFscycsXG4gICAgdHlwZTogJ25wcicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1RPVVJOQU1FTlQgQlJBQ0tFVCcsXG4gICAgdGl0bGU6ICdDaGFtcGlvbnNoaXAgUG9kaXVtIE9yZGVyJyxcbiAgICBwcm9tcHQ6ICdBd2FyZCBHb2xkLCBTaWx2ZXIsIGFuZCBCcm9uemUgbWVkYWxzIGFtb25nIDUgbXVzZXVtLWNoZXNzIGZpbmFsaXN0cy4gSG93IG1hbnkgZGlzdGluY3QgcG9kaXVtIHJhbmtpbmdzIGV4aXN0PycsXG4gICAgbjogNSxcbiAgICByOiAzLFxuICAgIGl0ZW1MYWJlbDogJ0ZpbmFsaXN0cycsXG4gICAgc2xvdExhYmVsczogWydHb2xkJywgJ1NpbHZlcicsICdCcm9uemUnXSxcbiAgICBleHBlY3RlZE9yZGVyOiAnbnByJyxcbiAgICBleHBlY3RlZFZhbHVlOiBuUHIoNSwgMyksXG4gICAgb3JkZXJXcm9uZ0hpbnQ6ICdPcmRlciBtYXR0ZXJzISBHb2xkIHZzLiBTaWx2ZXIgaXMgYSBkaWZmZXJlbnQgcG9kaXVtIG91dGNvbWVcdTIwMTRzZWxlY3QgblByLicsXG4gICAgdmFsdWVXcm9uZ0hpbnQ6ICdGb3IgblByIHdpdGggbiA9IDUsIHIgPSAzOiBtdWx0aXBseSA1IFx1MDBENyA0IFx1MDBENyAzID0gNjAuJyxcbiAgICBzdWNjZXNzTm90ZTogJzVQMyA9IDUgXHUwMEQ3IDQgXHUwMEQ3IDMgPSA2MCBwb2RpdW0gcmFua2luZ3MgYXVkaXRlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICducHItZ2FsbGVyeS1jYXNlcycsXG4gICAgdHlwZTogJ25wcicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0VYSElCSVRJT04gU0VDVVJJVFknLFxuICAgIHRpdGxlOiAnT3JkZXJlZCBEaXNwbGF5IFBlZGVzdGFscycsXG4gICAgcHJvbXB0OiAnQXNzaWduIDIgcmFyZSBhcnRpZmFjdHMgZnJvbSA3IHZhdWx0IHBpZWNlcyBpbnRvIHRoZSBOb3J0aCBhbmQgU291dGggc3BvdGxpZ2h0IGNhc2VzLiBIb3cgbWFueSBhcnJhbmdlbWVudHMgZXhpc3Q/JyxcbiAgICBuOiA3LFxuICAgIHI6IDIsXG4gICAgaXRlbUxhYmVsOiAnQXJ0aWZhY3RzJyxcbiAgICBzbG90TGFiZWxzOiBbJ05vcnRoJywgJ1NvdXRoJ10sXG4gICAgZXhwZWN0ZWRPcmRlcjogJ25wcicsXG4gICAgZXhwZWN0ZWRWYWx1ZTogblByKDcsIDIpLFxuICAgIG9yZGVyV3JvbmdIaW50OiAnTmFtZWQgcGVkZXN0YWxzIG1lYW4gcG9zaXRpb24gbWF0dGVycyEgU3dhcHBpbmcgTm9ydGggJiBTb3V0aCBpcyBhIG5ldyBsYXlvdXRcdTIwMTR1c2UgblByLicsXG4gICAgdmFsdWVXcm9uZ0hpbnQ6ICdGb3IgblByIHdpdGggbiA9IDcsIHIgPSAyOiBtdWx0aXBseSA3IFx1MDBENyA2ID0gNDIuJyxcbiAgICBzdWNjZXNzTm90ZTogJzdQMiA9IDcgXHUwMEQ3IDYgPSA0MiBzcG90bGlnaHQgYXJyYW5nZW1lbnRzIHZlcmlmaWVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25wci1ndWFyZC1yb2xlcycsXG4gICAgdHlwZTogJ25wcicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1NFQ1VSSVRZIFJPU1RFUicsXG4gICAgdGl0bGU6ICdOaWdodC1XYXRjaCBDb21tYW5kIENoYWluJyxcbiAgICBwcm9tcHQ6ICdBc3NpZ24gQ2hpZWYsIERlcHV0eSwgYW5kIFZhdWx0LUtleSBvZmZpY2VyIHJvbGVzIGZyb20gNCBzZW5pb3IgZ3VhcmRzLiBIb3cgbWFueSBkaXN0aW5jdCBhc3NpZ25tZW50cyBleGlzdD8nLFxuICAgIG46IDQsXG4gICAgcjogMyxcbiAgICBpdGVtTGFiZWw6ICdHdWFyZHMnLFxuICAgIHNsb3RMYWJlbHM6IFsnQ2hpZWYnLCAnRGVwdXR5JywgJ0tleSddLFxuICAgIGV4cGVjdGVkT3JkZXI6ICducHInLFxuICAgIGV4cGVjdGVkVmFsdWU6IG5Qcig0LCAzKSxcbiAgICBvcmRlcldyb25nSGludDogJ0VhY2ggb2ZmaWNlciByZWNlaXZlcyBhIGRpc3RpbmN0IHRpdGxlZCByb2xlLCBzbyBvcmRlciBtYXR0ZXJzXHUyMDE0dXNlIG5Qci4nLFxuICAgIHZhbHVlV3JvbmdIaW50OiAnRm9yIG5QciB3aXRoIG4gPSA0LCByID0gMzogbXVsdGlwbHkgNCBcdTAwRDcgMyBcdTAwRDcgMiA9IDI0LicsXG4gICAgc3VjY2Vzc05vdGU6ICc0UDMgPSA0IFx1MDBENyAzIFx1MDBENyAyID0gMjQgY29tbWFuZCByb3N0ZXJzIHZlcmlmaWVkLicsXG4gIH0sXG5dO1xuXG5jb25zdCBOQ1JfQ0FTRVM6IEF1ZGl0Q2FzZVtdID0gW1xuICB7XG4gICAgaWQ6ICduY3ItY3VyYXRvci1wYW5lbCcsXG4gICAgdHlwZTogJ25jcicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0NPTU1JVFRFRSBBVURJVCcsXG4gICAgdGl0bGU6ICdDdXJhdG9yIFJldmlldyBQYW5lbCcsXG4gICAgcHJvbXB0OiAnU2VsZWN0IGFuIHVucmFua2VkIGNvbW1pdHRlZSBvZiAzIGV4aGliaXRpb24gY3VyYXRvcnMgZnJvbSA3IGNhbmRpZGF0ZXMuIEhvdyBtYW55IGRpc3RpbmN0IGNvbW1pdHRlZXMgY2FuIGJlIGZvcm1lZD8nLFxuICAgIG46IDcsXG4gICAgcjogMyxcbiAgICBpdGVtTGFiZWw6ICdDYW5kaWRhdGVzJyxcbiAgICBleHBlY3RlZE9yZGVyOiAnbmNyJyxcbiAgICBleHBlY3RlZFZhbHVlOiBuQ3IoNywgMyksXG4gICAgb3JkZXJXcm9uZ0hpbnQ6ICdPdmVyLXByb3Zpc2lvbmVkISBTd2FwcGluZyBtZW1iZXJzIGluc2lkZSBhbiB1bnJhbmtlZCBjb21taXR0ZWUgaXMgdGhlIHNhbWUgZ3JvdXBcdTIwMTR1c2UgbkNyLicsXG4gICAgdmFsdWVXcm9uZ0hpbnQ6ICdGb3IgbkNyIHdpdGggbiA9IDcsIHIgPSAzOiAoNyBcdTAwRDcgNiBcdTAwRDcgNSkgLyAoMyBcdTAwRDcgMiBcdTAwRDcgMSkgPSAzNS4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnN0MzID0gMzUgZGlzdGluY3QgY3VyYXRvciBjb21taXR0ZWVzIHZlcmlmaWVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25jci1rZXljYXJkLWhhbmQnLFxuICAgIHR5cGU6ICduY3InLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQQVNTQ0FSRCBERUNLJyxcbiAgICB0aXRsZTogJ1ZhdWx0IEtleWNhcmQgSGFuZCcsXG4gICAgcHJvbXB0OiAnRGVhbCBhIGhhbmQgb2YgMiBtYXN0ZXIga2V5Y2FyZHMgZnJvbSA4IGRpc3RpbmN0IG11c2V1bSB6b25lcyAob3JkZXIgaW4gaGFuZCBkb2VzIG5vdCBtYXR0ZXIpLiBIb3cgbWFueSBoYW5kcyBleGlzdD8nLFxuICAgIG46IDgsXG4gICAgcjogMixcbiAgICBpdGVtTGFiZWw6ICdLZXljYXJkcycsXG4gICAgZXhwZWN0ZWRPcmRlcjogJ25jcicsXG4gICAgZXhwZWN0ZWRWYWx1ZTogbkNyKDgsIDIpLFxuICAgIG9yZGVyV3JvbmdIaW50OiAnT3JkZXIgaW4gYSBkZWFsdCBoYW5kIGRvZXMgbm90IG1hdHRlclx1MjAxNGRpdmlkZSBvdXQgZHVwbGljYXRlIG9yZGVyaW5ncyB1c2luZyBuQ3IuJyxcbiAgICB2YWx1ZVdyb25nSGludDogJ0ZvciBuQ3Igd2l0aCBuID0gOCwgciA9IDI6ICg4IFx1MDBENyA3KSAvIDIgPSAyOC4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnOEMyID0gMjggdW5pcXVlIGtleWNhcmQgcGFpcnMgdmVyaWZpZWQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmNyLXdpbGRjYXJkLXBvb2wnLFxuICAgIHR5cGU6ICduY3InLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdUT1VSTkFNRU5UIEJSQUNLRVQnLFxuICAgIHRpdGxlOiAnV2lsZGNhcmQgQnJhY2tldCBQb29sJyxcbiAgICBwcm9tcHQ6ICdQaWNrIDMgd2lsZGNhcmQgdGVhbXMgZnJvbSA2IGNvbnRlbmRlcnMgdG8gZW50ZXIgYW4gdW5zZWVkZWQgcXVhbGlmeWluZyBwb29sLiBIb3cgbWFueSB0ZWFtIGdyb3VwcyBhcmUgcG9zc2libGU/JyxcbiAgICBuOiA2LFxuICAgIHI6IDMsXG4gICAgaXRlbUxhYmVsOiAnQ29udGVuZGVycycsXG4gICAgZXhwZWN0ZWRPcmRlcjogJ25jcicsXG4gICAgZXhwZWN0ZWRWYWx1ZTogbkNyKDYsIDMpLFxuICAgIG9yZGVyV3JvbmdIaW50OiAnQW4gdW5zZWVkZWQgcG9vbCBoYXMgbm8gcmFuayBvcmRlclx1MjAxNHNlbGVjdGluZyB0aGUgc2FtZSAzIHRlYW1zIGluIGFueSBvcmRlciBpcyAxIGdyb3VwIChuQ3IpLicsXG4gICAgdmFsdWVXcm9uZ0hpbnQ6ICdGb3IgbkNyIHdpdGggbiA9IDYsIHIgPSAzOiAoNiBcdTAwRDcgNSBcdTAwRDcgNCkgLyAoMyBcdTAwRDcgMiBcdTAwRDcgMSkgPSAyMC4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnNkMzID0gMjAgd2lsZGNhcmQgcG9vbHMgY29uZmlybWVkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25jci1nYWxsZXJ5LXdhbGwnLFxuICAgIHR5cGU6ICduY3InLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDT0xMRUNUSU9OIEFVRElUJyxcbiAgICB0aXRsZTogJ1ZhdWx0IExvYW4gU2VsZWN0aW9uJyxcbiAgICBwcm9tcHQ6ICdDaG9vc2UgNCBwYWludGluZ3MgZnJvbSA2IHN0b3JlZCBtYXN0ZXJwaWVjZXMgdG8gc2hpcCB0b2dldGhlciBpbiBhIGNyYXRlLiBIb3cgbWFueSBjcmF0ZSBzZWxlY3Rpb25zIGV4aXN0PycsXG4gICAgbjogNixcbiAgICByOiA0LFxuICAgIGl0ZW1MYWJlbDogJ1BhaW50aW5ncycsXG4gICAgZXhwZWN0ZWRPcmRlcjogJ25jcicsXG4gICAgZXhwZWN0ZWRWYWx1ZTogbkNyKDYsIDQpLFxuICAgIG9yZGVyV3JvbmdIaW50OiAnSW5zaWRlIGEgc2hpcHBpbmcgY3JhdGUsIG9yZGVyIGRvZXMgbm90IGNoYW5nZSB3aGljaCA0IHBhaW50aW5ncyB3ZXJlIGNob3Nlblx1MjAxNHVzZSBuQ3IuJyxcbiAgICB2YWx1ZVdyb25nSGludDogJ0ZvciBuQ3Igd2l0aCBuID0gNiwgciA9IDQ6IDZDNCA9IDZDMiA9ICg2IFx1MDBENyA1KSAvIDIgPSAxNS4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnNkM0ID0gMTUgdmF1bHQgY3JhdGUgY29tYmluYXRpb25zIHZlcmlmaWVkLicsXG4gIH0sXG5dO1xuXG5jb25zdCBCSU5PTUlBTF9DQVNFUzogQXVkaXRDYXNlW10gPSBbXG4gIHtcbiAgICBpZDogJ2Jpbi1yb3c1LWsyJyxcbiAgICB0eXBlOiAnYmlub21pYWwnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQQVNDQUwgTUFUUklYJyxcbiAgICB0aXRsZTogJ0Jpbm9taWFsIEV4cGFuc2lvbiBDb2VmZmljaWVudCcsXG4gICAgcHJvbXB0OiAnRmluZCB0aGUgY29lZmZpY2llbnQgb2YgeFx1MDBCM3lcdTAwQjIgaW4gdGhlIGV4cGFuc2lvbiBvZiAoeCArIHkpXHUyMDc1IHVzaW5nIFBhc2NhbFx1MjAxOXMgVHJpYW5nbGUgKFJvdyA1LCBlbnRyeSBrID0gMikuJyxcbiAgICBwYXNjYWxSb3c6IDUsXG4gICAgcGFzY2FsQ29sOiAyLFxuICAgIGV4cHJlc3Npb246ICcoeCArIHkpXHUyMDc1JyxcbiAgICB0YXJnZXRUZXJtOiAneFx1MDBCM3lcdTAwQjInLFxuICAgIGV4cGVjdGVkVmFsdWU6IG5Dcig1LCAyKSxcbiAgICB2YWx1ZVdyb25nSGludDogJ0luIFJvdyA1LCBhZGQgdGhlIHR3byBlbnRyaWVzIGRpcmVjdGx5IGFib3ZlICg0ICsgNiksIG9yIGNvbXB1dGUgQyg1LCAyKSA9IDEwLicsXG4gICAgc3VjY2Vzc05vdGU6ICdDKDUsIDIpID0gMTAgbWF0Y2hlcyBSb3cgNSBvZiBQYXNjYWxcdTIwMTlzIFRyaWFuZ2xlICg0ICsgNiA9IDEwKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaW4tcm93Ni1rMycsXG4gICAgdHlwZTogJ2Jpbm9taWFsJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUEFTQ0FMIE1BVFJJWCcsXG4gICAgdGl0bGU6ICdDZW50cmFsIEJyYWNrZXQgTm9kZScsXG4gICAgcHJvbXB0OiAnQXVkaXQgdGhlIG1pc3NpbmcgY2VudHJhbCBjb2VmZmljaWVudCBmb3IgeFx1MDBCM3lcdTAwQjMgaW4gKHggKyB5KVx1MjA3NiAoUm93IDYsIGVudHJ5IGsgPSAzKS4nLFxuICAgIHBhc2NhbFJvdzogNixcbiAgICBwYXNjYWxDb2w6IDMsXG4gICAgZXhwcmVzc2lvbjogJyh4ICsgeSlcdTIwNzYnLFxuICAgIHRhcmdldFRlcm06ICd4XHUwMEIzeVx1MDBCMycsXG4gICAgZXhwZWN0ZWRWYWx1ZTogbkNyKDYsIDMpLFxuICAgIHZhbHVlV3JvbmdIaW50OiAnU3VtIHRoZSB0d28gcGFyZW50IGVudHJpZXMgaW4gUm93IDUgKDEwICsgMTApLCBvciBjb21wdXRlIEMoNiwgMykgPSAyMC4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnQyg2LCAzKSA9IDIwIGxvY2tzIHRoZSBjZW50cmFsIG5vZGUgb2YgUm93IDYgKDEwICsgMTAgPSAyMCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmluLXJvdzYtazInLFxuICAgIHR5cGU6ICdiaW5vbWlhbCcsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1BBU0NBTCBNQVRSSVgnLFxuICAgIHRpdGxlOiAnU3ltbWV0cmljIFdpbmcgQ29lZmZpY2llbnQnLFxuICAgIHByb21wdDogJ0ZpbmQgdGhlIGNvZWZmaWNpZW50IG9mIGFcdTIwNzRiXHUwMEIyIGluIChhICsgYilcdTIwNzYgKFJvdyA2LCBlbnRyeSBrID0gMikuJyxcbiAgICBwYXNjYWxSb3c6IDYsXG4gICAgcGFzY2FsQ29sOiAyLFxuICAgIGV4cHJlc3Npb246ICcoYSArIGIpXHUyMDc2JyxcbiAgICB0YXJnZXRUZXJtOiAnYVx1MjA3NGJcdTAwQjInLFxuICAgIGV4cGVjdGVkVmFsdWU6IG5Dcig2LCAyKSxcbiAgICB2YWx1ZVdyb25nSGludDogJ0FkZCB0aGUgdHdvIHBhcmVudCBjZWxscyBpbiBSb3cgNSAoNSArIDEwKSwgb3IgY29tcHV0ZSBDKDYsIDIpID0gMTUuJyxcbiAgICBzdWNjZXNzTm90ZTogJ0MoNiwgMikgPSAxNSBjb25maXJtZWQgaW4gUm93IDYgKDUgKyAxMCA9IDE1KS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaW4tcm93Ny1rMycsXG4gICAgdHlwZTogJ2Jpbm9taWFsJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUEFTQ0FMIE1BVFJJWCcsXG4gICAgdGl0bGU6ICdWYXVsdCBDaXBoZXIgV2VpZ2h0JyxcbiAgICBwcm9tcHQ6ICdDb21wdXRlIHRoZSBjb2VmZmljaWVudCBvZiB4XHUyMDc0eVx1MDBCMyBpbiAoeCArIHkpXHUyMDc3IChSb3cgNywgZW50cnkgayA9IDMpLicsXG4gICAgcGFzY2FsUm93OiA3LFxuICAgIHBhc2NhbENvbDogMyxcbiAgICBleHByZXNzaW9uOiAnKHggKyB5KVx1MjA3NycsXG4gICAgdGFyZ2V0VGVybTogJ3hcdTIwNzR5XHUwMEIzJyxcbiAgICBleHBlY3RlZFZhbHVlOiBuQ3IoNywgMyksXG4gICAgdmFsdWVXcm9uZ0hpbnQ6ICdTdW0gdGhlIHR3byBwYXJlbnQgZW50cmllcyBpbiBSb3cgNiAoMTUgKyAyMCksIG9yIGNvbXB1dGUgQyg3LCAzKSA9IDM1LicsXG4gICAgc3VjY2Vzc05vdGU6ICdDKDcsIDMpID0gMzUgY2FsaWJyYXRlZCBpbiBSb3cgNyAoMTUgKyAyMCA9IDM1KS4nLFxuICB9LFxuXTtcblxuY29uc3QgQ09ORElUSU9OQUxfQ0FTRVM6IEF1ZGl0Q2FzZVtdID0gW1xuICB7XG4gICAgaWQ6ICdjb25kLWdvbGQtdmlwJyxcbiAgICB0eXBlOiAnY29uZGl0aW9uYWwnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDT05ESVRJT05BTCBBVURJVCcsXG4gICAgdGl0bGU6ICdTZWN1cml0eSBCYWRnZSBOYXJyb3dpbmcnLFxuICAgIHByb21wdDogJzEyIG11c2V1bSBiYWRnZXM6IDUgR29sZCAoMyBWSVAsIDIgU3RhZmYpIGFuZCA3IFNpbHZlciAoMiBWSVAsIDUgU3RhZmYpLiBHaXZlbiBhIGJhZGdlIGlzIEdvbGQsIGZpbmQgUChWSVAgfCBHb2xkKSBpbiBsb3dlc3QgdGVybXMuJyxcbiAgICBldmVudEFMYWJlbDogJ1ZJUCBBY2Nlc3MnLFxuICAgIGV2ZW50QkxhYmVsOiAnR29sZCBCYWRnZScsXG4gICAgYmFkZ2VHcm91cHM6IFtcbiAgICAgIHsgbGFiZWw6ICdHb2xkIEJhZGdlcyAoQ29uZGl0aW9uIEIpJywgY29sb3I6ICdnb2xkJywgbWF0Y2hlc0I6IHRydWUsIHRvdGFsOiA1LCBtYXRjaGVzQTogMywgbGFiZWxBOiAnVklQJywgbGFiZWxOb3RBOiAnU3RhZmYnIH0sXG4gICAgICB7IGxhYmVsOiAnU2lsdmVyIEJhZGdlcyAoRXhjbHVkZWQpJywgY29sb3I6ICdzaWx2ZXInLCBtYXRjaGVzQjogZmFsc2UsIHRvdGFsOiA3LCBtYXRjaGVzQTogMiwgbGFiZWxBOiAnVklQJywgbGFiZWxOb3RBOiAnU3RhZmYnIH0sXG4gICAgXSxcbiAgICBleHBlY3RlZE51bTogMyxcbiAgICBleHBlY3RlZERlbjogNSxcbiAgICB2YWx1ZVdyb25nSGludDogJ05hcnJvdyB0aGUgc2FtcGxlIHNwYWNlIHRvIEdvbGQgYmFkZ2VzIG9ubHk6IG4oR29sZCkgPSA1LCBhbmQgMyBvZiB0aGVtIGFyZSBWSVAgXHUyMTkyIDMvNS4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnUChWSVAgfCBHb2xkKSA9IDMvNSB1c2luZyB0aGUgbmFycm93ZWQgR29sZCBzYW1wbGUgc3BhY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29uZC1lbWVyYWxkLXZhdWx0JyxcbiAgICB0eXBlOiAnY29uZGl0aW9uYWwnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDT05ESVRJT05BTCBBVURJVCcsXG4gICAgdGl0bGU6ICdSZXN0cmljdGVkIFdpbmcgUGFzc2NhcmRzJyxcbiAgICBwcm9tcHQ6ICcxNCBwYXNzY2FyZHM6IDYgRW1lcmFsZCAoNCBWYXVsdC1DbGVhcmVkLCAyIFB1YmxpYykgYW5kIDggU2FwcGhpcmUgKDMgVmF1bHQtQ2xlYXJlZCwgNSBQdWJsaWMpLiBGaW5kIFAoVmF1bHQtQ2xlYXJlZCB8IEVtZXJhbGQpIGluIGxvd2VzdCB0ZXJtcy4nLFxuICAgIGV2ZW50QUxhYmVsOiAnVmF1bHQtQ2xlYXJlZCcsXG4gICAgZXZlbnRCTGFiZWw6ICdFbWVyYWxkIFBhc3MnLFxuICAgIGJhZGdlR3JvdXBzOiBbXG4gICAgICB7IGxhYmVsOiAnRW1lcmFsZCBQYXNzIChDb25kaXRpb24gQiknLCBjb2xvcjogJ2VtZXJhbGQnLCBtYXRjaGVzQjogdHJ1ZSwgdG90YWw6IDYsIG1hdGNoZXNBOiA0LCBsYWJlbEE6ICdWYXVsdCcsIGxhYmVsTm90QTogJ1B1YmxpYycgfSxcbiAgICAgIHsgbGFiZWw6ICdTYXBwaGlyZSBQYXNzIChFeGNsdWRlZCknLCBjb2xvcjogJ3NhcHBoaXJlJywgbWF0Y2hlc0I6IGZhbHNlLCB0b3RhbDogOCwgbWF0Y2hlc0E6IDMsIGxhYmVsQTogJ1ZhdWx0JywgbGFiZWxOb3RBOiAnUHVibGljJyB9LFxuICAgIF0sXG4gICAgZXhwZWN0ZWROdW06IDIsXG4gICAgZXhwZWN0ZWREZW46IDMsXG4gICAgdmFsdWVXcm9uZ0hpbnQ6ICdBbW9uZyB0aGUgNiBFbWVyYWxkIHBhc3NlcywgNCBhcmUgVmF1bHQtQ2xlYXJlZDogNC82IHNpbXBsaWZpZXMgdG8gMi8zLicsXG4gICAgc3VjY2Vzc05vdGU6ICdQKFZhdWx0IHwgRW1lcmFsZCkgPSA0LzYgPSAyLzMgdmVyaWZpZWQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29uZC1icmFja2V0LXNlZWRlZCcsXG4gICAgdHlwZTogJ2NvbmRpdGlvbmFsJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ09ORElUSU9OQUwgQVVESVQnLFxuICAgIHRpdGxlOiAnVG91cm5hbWVudCBTZWVkZWQgRHJhdycsXG4gICAgcHJvbXB0OiAnMTUgYnJhY2tldCB0b2tlbnM6IDggR29sZCBEaXZpc2lvbiAoMiBTZWVkZWQsIDYgT3BlbikgYW5kIDcgU2lsdmVyIERpdmlzaW9uICg0IFNlZWRlZCwgMyBPcGVuKS4gRmluZCBQKFNlZWRlZCB8IEdvbGQpIGluIGxvd2VzdCB0ZXJtcy4nLFxuICAgIGV2ZW50QUxhYmVsOiAnU2VlZGVkJyxcbiAgICBldmVudEJMYWJlbDogJ0dvbGQgRGl2aXNpb24nLFxuICAgIGJhZGdlR3JvdXBzOiBbXG4gICAgICB7IGxhYmVsOiAnR29sZCBEaXZpc2lvbiAoQ29uZGl0aW9uIEIpJywgY29sb3I6ICdnb2xkJywgbWF0Y2hlc0I6IHRydWUsIHRvdGFsOiA4LCBtYXRjaGVzQTogMiwgbGFiZWxBOiAnU2VlZCcsIGxhYmVsTm90QTogJ09wZW4nIH0sXG4gICAgICB7IGxhYmVsOiAnU2lsdmVyIERpdmlzaW9uIChFeGNsdWRlZCknLCBjb2xvcjogJ3NpbHZlcicsIG1hdGNoZXNCOiBmYWxzZSwgdG90YWw6IDcsIG1hdGNoZXNBOiA0LCBsYWJlbEE6ICdTZWVkJywgbGFiZWxOb3RBOiAnT3BlbicgfSxcbiAgICBdLFxuICAgIGV4cGVjdGVkTnVtOiAxLFxuICAgIGV4cGVjdGVkRGVuOiA0LFxuICAgIHZhbHVlV3JvbmdIaW50OiAnUmVzdHJpY3QgdG8gdGhlIDggR29sZCBEaXZpc2lvbiB0b2tlbnM6IDIgYXJlIFNlZWRlZCBcdTIxOTIgMi84IHNpbXBsaWZpZXMgdG8gMS80LicsXG4gICAgc3VjY2Vzc05vdGU6ICdQKFNlZWRlZCB8IEdvbGQpID0gMi84ID0gMS80IGNvbmZpcm1lZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb25kLW5pZ2h0LWFsZXJ0JyxcbiAgICB0eXBlOiAnY29uZGl0aW9uYWwnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDT05ESVRJT05BTCBBVURJVCcsXG4gICAgdGl0bGU6ICdTZW5zb3IgU2VjdG9yIEF1ZGl0JyxcbiAgICBwcm9tcHQ6ICcxNiBnYWxsZXJ5IHNlbnNvcnM6IDEwIE5vcnRoIFdpbmcgKDYgTGFzZXIsIDQgTW90aW9uKSBhbmQgNiBTb3V0aCBXaW5nICgyIExhc2VyLCA0IE1vdGlvbikuIEZpbmQgUChMYXNlciB8IE5vcnRoIFdpbmcpIGluIGxvd2VzdCB0ZXJtcy4nLFxuICAgIGV2ZW50QUxhYmVsOiAnTGFzZXIgU2Vuc29yJyxcbiAgICBldmVudEJMYWJlbDogJ05vcnRoIFdpbmcnLFxuICAgIGJhZGdlR3JvdXBzOiBbXG4gICAgICB7IGxhYmVsOiAnTm9ydGggV2luZyAoQ29uZGl0aW9uIEIpJywgY29sb3I6ICdzYXBwaGlyZScsIG1hdGNoZXNCOiB0cnVlLCB0b3RhbDogMTAsIG1hdGNoZXNBOiA2LCBsYWJlbEE6ICdMYXNlcicsIGxhYmVsTm90QTogJ01vdGlvbicgfSxcbiAgICAgIHsgbGFiZWw6ICdTb3V0aCBXaW5nIChFeGNsdWRlZCknLCBjb2xvcjogJ3NpbHZlcicsIG1hdGNoZXNCOiBmYWxzZSwgdG90YWw6IDYsIG1hdGNoZXNBOiAyLCBsYWJlbEE6ICdMYXNlcicsIGxhYmVsTm90QTogJ01vdGlvbicgfSxcbiAgICBdLFxuICAgIGV4cGVjdGVkTnVtOiAzLFxuICAgIGV4cGVjdGVkRGVuOiA1LFxuICAgIHZhbHVlV3JvbmdIaW50OiAnTmFycm93IHRvIHRoZSAxMCBOb3J0aCBXaW5nIHNlbnNvcnM6IDYgYXJlIExhc2VyIFx1MjE5MiA2LzEwIHNpbXBsaWZpZXMgdG8gMy81LicsXG4gICAgc3VjY2Vzc05vdGU6ICdQKExhc2VyIHwgTm9ydGggV2luZykgPSA2LzEwID0gMy81IGF1ZGl0ZWQuJyxcbiAgfSxcbl07XG5cbmZ1bmN0aW9uIHNodWZmbGVXaXRoT2Zmc2V0PFQ+KGl0ZW1zOiBUW10sIG9mZnNldDogbnVtYmVyKTogVFtdIHtcbiAgY29uc3QgY29weSA9IGl0ZW1zLnNsaWNlKCk7XG4gIGNvbnN0IHNoaWZ0ID0gKChvZmZzZXQgJSBjb3B5Lmxlbmd0aCkgKyBjb3B5Lmxlbmd0aCkgJSBjb3B5Lmxlbmd0aDtcbiAgcmV0dXJuIGNvcHkuc2xpY2Uoc2hpZnQpLmNvbmNhdChjb3B5LnNsaWNlKDAsIHNoaWZ0KSk7XG59XG5cbi8qKlxuICogQnVpbGRzIGFuIDgtY2FzZSBiYWxhbmNlZCBBdWRpdCBEZWNrOlxuICogMiBuUHIsIDIgbkNyLCAyIEJpbm9taWFsL1Bhc2NhbCwgMiBDb25kaXRpb25hbCBQcm9iYWJpbGl0eSwgaW50ZXJsZWF2ZWQgc21vb3RobHkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZEF1ZGl0RGVjayhydW5JbmRleCA9IDApOiBBdWRpdENhc2VbXSB7XG4gIGNvbnN0IG5wciA9IHNodWZmbGVXaXRoT2Zmc2V0KE5QUl9DQVNFUywgcnVuSW5kZXgpO1xuICBjb25zdCBuY3IgPSBzaHVmZmxlV2l0aE9mZnNldChOQ1JfQ0FTRVMsIHJ1bkluZGV4KTtcbiAgY29uc3QgYmluID0gc2h1ZmZsZVdpdGhPZmZzZXQoQklOT01JQUxfQ0FTRVMsIHJ1bkluZGV4KTtcbiAgY29uc3QgY29uZCA9IHNodWZmbGVXaXRoT2Zmc2V0KENPTkRJVElPTkFMX0NBU0VTLCBydW5JbmRleCk7XG5cbiAgcmV0dXJuIFtcbiAgICBucHJbMF0sXG4gICAgbmNyWzBdLFxuICAgIGJpblswXSxcbiAgICBjb25kWzBdLFxuICAgIG5jclsxXSxcbiAgICBucHJbMV0sXG4gICAgYmluWzFdLFxuICAgIGNvbmRbMV0sXG4gIF07XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPSAnY2xpY2snIHwgJ3RvZ2dsZScgfCAnZ2VhcicgfCAndHVtYmxlcicgfCAnbG9ja2Rvd24nIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdvcmRlci1tYXR0ZXJzLXZhdWx0LW11dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV92YXVsdC5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICB0b2dnbGU6ICdhc3NldHMvYXVkaW8vc2Z4X3RvZ2dsZS53YXYnLFxuICAgICAgZ2VhcjogJ2Fzc2V0cy9hdWRpby9zZnhfZ2Vhci53YXYnLFxuICAgICAgdHVtYmxlcjogJ2Fzc2V0cy9hdWRpby9zZnhfdHVtYmxlci53YXYnLFxuICAgICAgbG9ja2Rvd246ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2tkb3duLndhdicsXG4gICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChrZXk6IFNmeEtleSwgb3B0cz86IHsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyOyB2b2x1bWU/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgYnVpbGRQYXNjYWxSb3dzLCBnY2QgfSBmcm9tICcuL3B1enpsZXMnO1xuaW1wb3J0IHR5cGUgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL3NvdW5kJztcbmltcG9ydCB0eXBlIHsgQXVkaXRDYXNlLCBHYW1lU2NyZWVuU3RhdGUsIE9yZGVyQ2hvaWNlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFZhdWx0U2NlbmUgfSBmcm9tICcuL1ZhdWx0U2NlbmUnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJSG9va3Mge1xuICBvblN0YXJ0QXVkaXQ6ICgpID0+IHZvaWQ7XG4gIG9uTmV3QXVkaXQ6ICgpID0+IHZvaWQ7XG4gIG9uQ2FzZVNvbHZlZDogKHBvaW50czogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkF0dGVtcHRGYWlsZWQ6IChwZW5hbHR5U2Vjb25kczogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkRyYXdlclRvZ2dsZWQ6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5jb25zdCBQQVNDQUxfRlVMTCA9IGJ1aWxkUGFzY2FsUm93cyg3KTtcblxuZnVuY3Rpb24gZm9ybWF0Q2xvY2sodG90YWxTZWNvbmRzOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBzID0gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcih0b3RhbFNlY29uZHMpKTtcbiAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IocyAvIDYwKTtcbiAgY29uc3Qgc2VjcyA9IHMgJSA2MDtcbiAgcmV0dXJuIGAke1N0cmluZyhtaW5zKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzZWNzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG59XG5cbmV4cG9ydCBjbGFzcyBWYXVsdFVJIHtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIHNjZW5lOiBWYXVsdFNjZW5lO1xuICBwcml2YXRlIGhvb2tzOiBVSUhvb2tzO1xuXG4gIC8vIFJvb3Qgb3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd29ya3NwYWNlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBvcnRPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmF3ZXJFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJhd2VyQmFja2Ryb3A6IEhUTUxFbGVtZW50O1xuXG4gIC8vIEhVRCBlbGVtZW50c1xuICBwcml2YXRlIGh1ZENhc2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGltZXJFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RhdHVzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkZvcm11bGE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIFdvcmtzcGFjZSBsZWZ0IHN0YWdlXG4gIHByaXZhdGUgc3RhZ2VDYXRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhZ2VUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFnZVByb21wdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFnZVZpc3VhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0VsOiBIVE1MRWxlbWVudDtcblxuICAvLyBXb3Jrc3BhY2UgcmlnaHQgY29uc29sZVxuICBwcml2YXRlIG9yZGVyU2VjdGlvbkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5PcmRlck5wcjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuT3JkZXJOY3I6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBhcmFtU2VjdGlvbkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXJhbU5WYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFyYW1SVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRTaW5nbGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG91dFZhbHVlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRGcmFjdGlvbkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmcmFjTnVtRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZyYWNEZW5FbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVmVyaWZ5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBrZXlwYWRFbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gRHJhd2VyIGludGVyYWN0aXZlIFBhc2NhbFxuICBwcml2YXRlIGRyYXdlclBhc2NhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmF3ZXJQYXNjYWxOb3RlRWw6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFJlcG9ydCBlbGVtZW50c1xuICBwcml2YXRlIHJlcG9ydEdyYWRlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcG9ydFNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcG9ydEFjY0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBvcnRUaW1lRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlcG9ydExvY2tkb3duc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBvcnRTdW1tYXJ5RWw6IEhUTUxFbGVtZW50O1xuXG4gIC8vIExpdmUgY2FzZSBzdGF0ZVxuICBwcml2YXRlIGN1cnJlbnRDYXNlOiBBdWRpdENhc2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvcmRlckNob2ljZTogT3JkZXJDaG9pY2UgPSBudWxsO1xuICBwcml2YXRlIG5WYWx1ZSA9IDY7XG4gIHByaXZhdGUgclZhbHVlID0gMztcbiAgcHJpdmF0ZSBpbnB1dEJ1ZmZlciA9ICcnO1xuICBwcml2YXRlIGZyYWNOdW0gPSAnJztcbiAgcHJpdmF0ZSBmcmFjRGVuID0gJyc7XG4gIHByaXZhdGUgYWN0aXZlRnJhY1BhcnQ6ICdudW0nIHwgJ2RlbicgPSAnbnVtJztcbiAgcHJpdmF0ZSBmaWx0ZXJDb25kaXRpb25CID0gdHJ1ZTtcbiAgcHJpdmF0ZSBsb2NrZWRPdXQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzb2x2ZWRUcmFuc2l0aW9uID0gZmFsc2U7XG4gIHByaXZhdGUgc2NyYW1ibGVJbnRlcnZhbEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBkcmF3ZXJPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc291bmQ6IFNvdW5kTWFuYWdlciwgc2NlbmU6IFZhdWx0U2NlbmUsIGhvb2tzOiBVSUhvb2tzKSB7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMubXVzdEdldCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkQmFyID0gdGhpcy5tdXN0R2V0KCdodWQtYmFyJyk7XG4gICAgdGhpcy53b3Jrc3BhY2UgPSB0aGlzLm11c3RHZXQoJ3dvcmtzcGFjZScpO1xuICAgIHRoaXMucmVwb3J0T3ZlcmxheSA9IHRoaXMubXVzdEdldCgncmVwb3J0LW92ZXJsYXknKTtcbiAgICB0aGlzLmRyYXdlckVsID0gdGhpcy5tdXN0R2V0KCdmb3JtdWxhLWRyYXdlcicpO1xuICAgIHRoaXMuZHJhd2VyQmFja2Ryb3AgPSB0aGlzLm11c3RHZXQoJ2RyYXdlci1iYWNrZHJvcCcpO1xuXG4gICAgdGhpcy5odWRDYXNlRWwgPSB0aGlzLm11c3RHZXQoJ2h1ZC1jYXNlJyk7XG4gICAgdGhpcy5odWRTY29yZUVsID0gdGhpcy5tdXN0R2V0KCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmh1ZFRpbWVyRWwgPSB0aGlzLm11c3RHZXQoJ2h1ZC10aW1lcicpO1xuICAgIHRoaXMuaHVkU3RhdHVzRWwgPSB0aGlzLm11c3RHZXQoJ2h1ZC1zdGF0dXMnKTtcbiAgICB0aGlzLmJ0bk11dGUgPSB0aGlzLm11c3RHZXQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5Gb3JtdWxhID0gdGhpcy5tdXN0R2V0KCdidG4tZm9ybXVsYScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5zdGFnZUNhdEVsID0gdGhpcy5tdXN0R2V0KCdzdGFnZS1jYXRlZ29yeScpO1xuICAgIHRoaXMuc3RhZ2VUaXRsZUVsID0gdGhpcy5tdXN0R2V0KCdzdGFnZS10aXRsZScpO1xuICAgIHRoaXMuc3RhZ2VQcm9tcHRFbCA9IHRoaXMubXVzdEdldCgnc3RhZ2UtcHJvbXB0Jyk7XG4gICAgdGhpcy5zdGFnZVZpc3VhbEVsID0gdGhpcy5tdXN0R2V0KCdzdGFnZS12aXN1YWwnKTtcbiAgICB0aGlzLmZlZWRiYWNrRWwgPSB0aGlzLm11c3RHZXQoJ3N0YWdlLWZlZWRiYWNrJyk7XG5cbiAgICB0aGlzLm9yZGVyU2VjdGlvbkVsID0gdGhpcy5tdXN0R2V0KCdvcmRlci1zZWN0aW9uJyk7XG4gICAgdGhpcy5idG5PcmRlck5wciA9IHRoaXMubXVzdEdldCgnYnRuLW9yZGVyLW5wcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuT3JkZXJOY3IgPSB0aGlzLm11c3RHZXQoJ2J0bi1vcmRlci1uY3InKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnBhcmFtU2VjdGlvbkVsID0gdGhpcy5tdXN0R2V0KCdwYXJhbS1zZWN0aW9uJyk7XG4gICAgdGhpcy5wYXJhbU5WYWxFbCA9IHRoaXMubXVzdEdldCgncGFyYW0tbi12YWwnKTtcbiAgICB0aGlzLnBhcmFtUlZhbEVsID0gdGhpcy5tdXN0R2V0KCdwYXJhbS1yLXZhbCcpO1xuICAgIHRoaXMucmVhZG91dFNpbmdsZUVsID0gdGhpcy5tdXN0R2V0KCdyZWFkb3V0LXNpbmdsZScpO1xuICAgIHRoaXMucmVhZG91dFZhbHVlRWwgPSB0aGlzLm11c3RHZXQoJ3JlYWRvdXQtdmFsdWUnKTtcbiAgICB0aGlzLnJlYWRvdXRGcmFjdGlvbkVsID0gdGhpcy5tdXN0R2V0KCdyZWFkb3V0LWZyYWN0aW9uJyk7XG4gICAgdGhpcy5mcmFjTnVtRWwgPSB0aGlzLm11c3RHZXQoJ2ZyYWMtbnVtJyk7XG4gICAgdGhpcy5mcmFjRGVuRWwgPSB0aGlzLm11c3RHZXQoJ2ZyYWMtZGVuJyk7XG4gICAgdGhpcy5idG5WZXJpZnkgPSB0aGlzLm11c3RHZXQoJ2J0bi12ZXJpZnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmtleXBhZEVsID0gdGhpcy5tdXN0R2V0KCdicmFzcy1rZXlwYWQnKTtcblxuICAgIHRoaXMuZHJhd2VyUGFzY2FsRWwgPSB0aGlzLm11c3RHZXQoJ2RyYXdlci1wYXNjYWwnKTtcbiAgICB0aGlzLmRyYXdlclBhc2NhbE5vdGVFbCA9IHRoaXMubXVzdEdldCgnZHJhd2VyLXBhc2NhbC1ub3RlJyk7XG5cbiAgICB0aGlzLnJlcG9ydEdyYWRlRWwgPSB0aGlzLm11c3RHZXQoJ3JlcG9ydC1ncmFkZScpO1xuICAgIHRoaXMucmVwb3J0U2NvcmVFbCA9IHRoaXMubXVzdEdldCgncmVwb3J0LXNjb3JlJyk7XG4gICAgdGhpcy5yZXBvcnRBY2NFbCA9IHRoaXMubXVzdEdldCgncmVwb3J0LWFjY3VyYWN5Jyk7XG4gICAgdGhpcy5yZXBvcnRUaW1lRWwgPSB0aGlzLm11c3RHZXQoJ3JlcG9ydC10aW1lJyk7XG4gICAgdGhpcy5yZXBvcnRMb2NrZG93bnNFbCA9IHRoaXMubXVzdEdldCgncmVwb3J0LWxvY2tkb3ducycpO1xuICAgIHRoaXMucmVwb3J0U3VtbWFyeUVsID0gdGhpcy5tdXN0R2V0KCdyZXBvcnQtc3VtbWFyeScpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJEcmF3ZXJQYXNjYWwoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAgIGNvbnN0IGhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1oaW50Jyk7XG4gICAgaWYgKGhpbnRFbCkge1xuICAgICAgaGludEVsLnRleHRDb250ZW50ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgPyAnVGFwIGNvbnRyb2xzICYgYnJhc3Mga2V5cGFkIHRvIGF1ZGl0IGVhY2ggdmF1bHQnXG4gICAgICAgIDogJ0NsaWNrIG9yIHR5cGUgZGlnaXRzIFx1MDBCNyBQL0MgdG9nZ2xlIG9yZGVyIFx1MDBCNyBGIGZvciBGb3JtdWxhIERyYXdlcic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtdXN0R2V0KGlkOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIFVJIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5tdXN0R2V0KCdidG4tc3RhcnQtYXVkaXQnKTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVNmeCgndHVtYmxlcicpO1xuICAgICAgdGhpcy5ob29rcy5vblN0YXJ0QXVkaXQoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IG5ld0F1ZGl0QnRuID0gdGhpcy5tdXN0R2V0KCdidG4tbmV3LWF1ZGl0Jyk7XG4gICAgbmV3QXVkaXRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ3R1bWJsZXInKTtcbiAgICAgIHRoaXMuaG9va3Mub25OZXdBdWRpdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRm9ybXVsYS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2V0RHJhd2VyT3BlbighdGhpcy5kcmF3ZXJPcGVuKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNsb3NlRHJhd2VyQnRuID0gdGhpcy5tdXN0R2V0KCdidG4tY2xvc2UtZHJhd2VyJyk7XG4gICAgY2xvc2VEcmF3ZXJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNldERyYXdlck9wZW4oZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMuZHJhd2VyQmFja2Ryb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldERyYXdlck9wZW4oZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5PcmRlck5wci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0T3JkZXIoJ25wcicpKTtcbiAgICB0aGlzLmJ0bk9yZGVyTmNyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RPcmRlcignbmNyJykpO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdidG4tbi1kZWMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWRqdXN0UGFyYW0oJ24nLCAtMSkpO1xuICAgIHRoaXMubXVzdEdldCgnYnRuLW4taW5jJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkanVzdFBhcmFtKCduJywgMSkpO1xuICAgIHRoaXMubXVzdEdldCgnYnRuLXItZGVjJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkanVzdFBhcmFtKCdyJywgLTEpKTtcbiAgICB0aGlzLm11c3RHZXQoJ2J0bi1yLWluYycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hZGp1c3RQYXJhbSgncicsIDEpKTtcblxuICAgIHRoaXMuZnJhY051bUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubG9ja2VkT3V0IHx8IHRoaXMuc29sdmVkVHJhbnNpdGlvbikgcmV0dXJuO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycsIHsgcmF0ZTogMS4xIH0pO1xuICAgICAgdGhpcy5hY3RpdmVGcmFjUGFydCA9ICdudW0nO1xuICAgICAgdGhpcy51cGRhdGVSZWFkb3V0RGlzcGxheSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5mcmFjRGVuRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5sb2NrZWRPdXQgfHwgdGhpcy5zb2x2ZWRUcmFuc2l0aW9uKSByZXR1cm47XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NsaWNrJywgeyByYXRlOiAwLjk1IH0pO1xuICAgICAgdGhpcy5hY3RpdmVGcmFjUGFydCA9ICdkZW4nO1xuICAgICAgdGhpcy51cGRhdGVSZWFkb3V0RGlzcGxheSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5rZXlwYWRFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgY29uc3QgYnRuID0gKGV2LnRhcmdldCBhcyBIVE1MRWxlbWVudCkuY2xvc2VzdCgnYnV0dG9uW2RhdGEta2V5XScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmICghYnRuKSByZXR1cm47XG4gICAgICBjb25zdCBrZXkgPSBidG4uZGF0YXNldC5rZXk7XG4gICAgICBpZiAoa2V5KSB0aGlzLmhhbmRsZUtleXBhZElucHV0KGtleSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blZlcmlmeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3VibWl0Q3VycmVudEFuc3dlcigpKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB0aGlzLmhhbmRsZUtleURvd24oZXYpKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihldjogS2V5Ym9hcmRFdmVudCk6IHZvaWQge1xuICAgIC8vIEFsbG93IEVudGVyL1NwYWNlIG9uIHRpdGxlIG9yIGdhbWVvdmVyIHNjcmVlblxuICAgIGlmICghdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNmeCgndHVtYmxlcicpO1xuICAgICAgICB0aGlzLmhvb2tzLm9uU3RhcnRBdWRpdCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5yZXBvcnRPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIGlmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ3R1bWJsZXInKTtcbiAgICAgICAgdGhpcy5ob29rcy5vbk5ld0F1ZGl0KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGV2LmtleSA9PT0gJ2YnIHx8IGV2LmtleSA9PT0gJ0YnIHx8IGV2LmtleSA9PT0gJz8nKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zZXREcmF3ZXJPcGVuKCF0aGlzLmRyYXdlck9wZW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChldi5rZXkgPT09ICdFc2NhcGUnICYmIHRoaXMuZHJhd2VyT3Blbikge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc2V0RHJhd2VyT3BlbihmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmxvY2tlZE91dCB8fCB0aGlzLnNvbHZlZFRyYW5zaXRpb24gfHwgIXRoaXMuY3VycmVudENhc2UpIHJldHVybjtcblxuICAgIGlmIChldi5rZXkgPj0gJzAnICYmIGV2LmtleSA8PSAnOScpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmhhbmRsZUtleXBhZElucHV0KGV2LmtleSk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5oYW5kbGVLZXlwYWRJbnB1dCgnYmFjaycpO1xuICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnRGVsZXRlJykge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuaGFuZGxlS2V5cGFkSW5wdXQoJ2NsZWFyJyk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnN1Ym1pdEN1cnJlbnRBbnN3ZXIoKTtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgKGV2LmtleSA9PT0gJ3AnIHx8IGV2LmtleSA9PT0gJ1AnKSAmJlxuICAgICAgKHRoaXMuY3VycmVudENhc2UudHlwZSA9PT0gJ25wcicgfHwgdGhpcy5jdXJyZW50Q2FzZS50eXBlID09PSAnbmNyJylcbiAgICApIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnNlbGVjdE9yZGVyKCducHInKTtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgKGV2LmtleSA9PT0gJ2MnIHx8IGV2LmtleSA9PT0gJ0MnKSAmJlxuICAgICAgKHRoaXMuY3VycmVudENhc2UudHlwZSA9PT0gJ25wcicgfHwgdGhpcy5jdXJyZW50Q2FzZS50eXBlID09PSAnbmNyJylcbiAgICApIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnNlbGVjdE9yZGVyKCduY3InKTtcbiAgICB9IGVsc2UgaWYgKChldi5rZXkgPT09ICcvJyB8fCBldi5rZXkgPT09ICdUYWInKSAmJiB0aGlzLmN1cnJlbnRDYXNlLnR5cGUgPT09ICdjb25kaXRpb25hbCcpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmFjdGl2ZUZyYWNQYXJ0ID0gdGhpcy5hY3RpdmVGcmFjUGFydCA9PT0gJ251bScgPyAnZGVuJyA6ICdudW0nO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy51cGRhdGVSZWFkb3V0RGlzcGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHNldERyYXdlck9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZHJhd2VyT3BlbiA9IG9wZW47XG4gICAgdGhpcy5kcmF3ZXJFbC5jbGFzc0xpc3QudG9nZ2xlKCdvcGVuJywgb3Blbik7XG4gICAgdGhpcy5kcmF3ZXJCYWNrZHJvcC5jbGFzc0xpc3QudG9nZ2xlKCdvcGVuJywgb3Blbik7XG4gICAgdGhpcy5idG5Gb3JtdWxhLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG9wZW4pO1xuICAgIHRoaXMuaG9va3Mub25EcmF3ZXJUb2dnbGVkKG9wZW4pO1xuICAgIHRoaXMucmVuZGVyRHJhd2VyUGFzY2FsKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnQVVESU8nO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdtdXRlZCcsIG11dGVkKTtcbiAgfVxuXG4gIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLndvcmtzcGFjZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlcG9ydE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXREcmF3ZXJPcGVuKGZhbHNlKTtcbiAgfVxuXG4gIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMud29ya3NwYWNlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVwb3J0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dSZXBvcnQoc3RhdGU6IEdhbWVTY3JlZW5TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMud29ya3NwYWNlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVwb3J0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNldERyYXdlck9wZW4oZmFsc2UpO1xuXG4gICAgY29uc3QgYWNjID0gc3RhdGUuYWNjdXJhY3k7XG4gICAgbGV0IGdyYWRlID0gJ0MnO1xuICAgIGxldCBzdW1tYXJ5ID0gJ0F1ZGl0IGNvbXBsZXRlLiBSZXZpZXcgb3JkZXItbWF0dGVycyBydWxlcyBhbmQgY29uZGl0aW9uYWwgbmFycm93aW5nIHRvIGF2b2lkIGxvY2tkb3ducy4nO1xuICAgIGlmIChhY2MgPj0gOTUgJiYgc3RhdGUubG9ja2Rvd25zID09PSAwKSB7XG4gICAgICBncmFkZSA9ICdTJztcbiAgICAgIHN1bW1hcnkgPSAnRmxhd2xlc3Mgc2VjdXJpdHkgYXVkaXQhIEV2ZXJ5IHZhdWx0IGxvY2ssIGJyYWNrZXQgbm9kZSwgYW5kIHBhc3NjYXJkIHNwYWNlIGNhbGlicmF0ZWQgd2l0aCB6ZXJvIGxvY2tkb3ducy4nO1xuICAgIH0gZWxzZSBpZiAoYWNjID49IDgwKSB7XG4gICAgICBncmFkZSA9ICdBJztcbiAgICAgIHN1bW1hcnkgPSAnU3Ryb25nIGF1ZGl0IGNsZWFyYW5jZS4gTWluaW1hbCBzZWN1cml0eSBvdmVyLXByb3Zpc2lvbmluZyBhY3Jvc3MgcGVybXV0YXRpb25zLCBjb21iaW5hdGlvbnMsIGFuZCBwcm9iYWJpbGl0eS4nO1xuICAgIH0gZWxzZSBpZiAoYWNjID49IDYwKSB7XG4gICAgICBncmFkZSA9ICdCJztcbiAgICAgIHN1bW1hcnkgPSAnU29saWQgbXVzZXVtIGNlcnRpZmljYXRpb24uIERvdWJsZS1jaGVjayB3aGV0aGVyIG9yZGVyIGNoYW5nZXMgdGhlIG91dGNvbWUgYmVmb3JlIGxvY2tpbmcgdGhlIHR1bWJsZXJzLic7XG4gICAgfVxuXG4gICAgdGhpcy5yZXBvcnRHcmFkZUVsLnRleHRDb250ZW50ID0gZ3JhZGU7XG4gICAgdGhpcy5yZXBvcnRTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLnJlcG9ydEFjY0VsLnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgIHRoaXMucmVwb3J0VGltZUVsLnRleHRDb250ZW50ID1cbiAgICAgIHN0YXRlLnBlbmFsdHlTZWNvbmRzID4gMFxuICAgICAgICA/IGAke2Zvcm1hdENsb2NrKHN0YXRlLmVsYXBzZWRTZWNvbmRzICsgc3RhdGUucGVuYWx0eVNlY29uZHMpfSAoKyR7c3RhdGUucGVuYWx0eVNlY29uZHN9cyBwZW4uKWBcbiAgICAgICAgOiBmb3JtYXRDbG9jayhzdGF0ZS5lbGFwc2VkU2Vjb25kcyk7XG4gICAgdGhpcy5yZXBvcnRMb2NrZG93bnNFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5sb2NrZG93bnMpO1xuICAgIHRoaXMucmVwb3J0U3VtbWFyeUVsLnRleHRDb250ZW50ID0gc3VtbWFyeTtcbiAgfVxuXG4gIGxvYWRDYXNlKGF1ZGl0Q2FzZTogQXVkaXRDYXNlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Q2FzZSA9IGF1ZGl0Q2FzZTtcbiAgICB0aGlzLm9yZGVyQ2hvaWNlID0gbnVsbDtcbiAgICB0aGlzLm5WYWx1ZSA9IGF1ZGl0Q2FzZS5uID8/IDY7XG4gICAgdGhpcy5yVmFsdWUgPSBhdWRpdENhc2UuciA/PyAzO1xuICAgIHRoaXMuaW5wdXRCdWZmZXIgPSAnJztcbiAgICB0aGlzLmZyYWNOdW0gPSAnJztcbiAgICB0aGlzLmZyYWNEZW4gPSAnJztcbiAgICB0aGlzLmFjdGl2ZUZyYWNQYXJ0ID0gJ251bSc7XG4gICAgdGhpcy5maWx0ZXJDb25kaXRpb25CID0gdHJ1ZTtcbiAgICB0aGlzLmxvY2tlZE91dCA9IGZhbHNlO1xuICAgIHRoaXMuc29sdmVkVHJhbnNpdGlvbiA9IGZhbHNlO1xuXG4gICAgdGhpcy5zdGFnZUNhdEVsLnRleHRDb250ZW50ID0gYXVkaXRDYXNlLmNhdGVnb3J5TGFiZWw7XG4gICAgdGhpcy5zdGFnZVRpdGxlRWwudGV4dENvbnRlbnQgPSBhdWRpdENhc2UudGl0bGU7XG4gICAgdGhpcy5zdGFnZVByb21wdEVsLnRleHRDb250ZW50ID0gYXVkaXRDYXNlLnByb21wdDtcbiAgICB0aGlzLnNldEZlZWRiYWNrKCduZXV0cmFsJywgdGhpcy5nZXREZWZhdWx0UHJvbXB0SGludChhdWRpdENhc2UpKTtcblxuICAgIGNvbnN0IGlzT3JkZXJDYXNlID0gYXVkaXRDYXNlLnR5cGUgPT09ICducHInIHx8IGF1ZGl0Q2FzZS50eXBlID09PSAnbmNyJztcbiAgICBjb25zdCBpc0NvbmRpdGlvbmFsID0gYXVkaXRDYXNlLnR5cGUgPT09ICdjb25kaXRpb25hbCc7XG5cbiAgICB0aGlzLm9yZGVyU2VjdGlvbkVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc09yZGVyQ2FzZSk7XG4gICAgdGhpcy5wYXJhbVNlY3Rpb25FbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNPcmRlckNhc2UpO1xuICAgIHRoaXMucmVhZG91dFNpbmdsZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzQ29uZGl0aW9uYWwpO1xuICAgIHRoaXMucmVhZG91dEZyYWN0aW9uRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzQ29uZGl0aW9uYWwpO1xuXG4gICAgdGhpcy5idG5PcmRlck5wci5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcpO1xuICAgIHRoaXMuYnRuT3JkZXJOY3IuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKTtcbiAgICB0aGlzLnBhcmFtTlZhbEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMublZhbHVlKTtcbiAgICB0aGlzLnBhcmFtUlZhbEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuclZhbHVlKTtcblxuICAgIHRoaXMudXBkYXRlUmVhZG91dERpc3BsYXkoKTtcbiAgICB0aGlzLnJlbmRlclN0YWdlVmlzdWFsKCk7XG4gICAgdGhpcy5yZW5kZXJEcmF3ZXJQYXNjYWwoKTtcbiAgICB0aGlzLnNldENvbnRyb2xzRGlzYWJsZWQoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXREZWZhdWx0UHJvbXB0SGludChhdWRpdENhc2U6IEF1ZGl0Q2FzZSk6IHN0cmluZyB7XG4gICAgaWYgKGF1ZGl0Q2FzZS50eXBlID09PSAnbnByJyB8fCBhdWRpdENhc2UudHlwZSA9PT0gJ25jcicpIHtcbiAgICAgIHJldHVybiAnU3RlcCAxOiBDaG9vc2Ugd2hldGhlciBvcmRlciBtYXR0ZXJzIChuUHIgdnMgbkNyKS4gU3RlcCAyOiBFbnRlciB0aGUgZXhhY3QgY291bnQuJztcbiAgICB9XG4gICAgaWYgKGF1ZGl0Q2FzZS50eXBlID09PSAnYmlub21pYWwnKSB7XG4gICAgICByZXR1cm4gJ1VzZSBQYXNjYWxcdTIwMTlzIFRyaWFuZ2xlIChzdW0gdGhlIHR3byBoaWdobGlnaHRlZCBlbnRyaWVzIGFib3ZlKSBvciBDKG4sIGspIHRvIGZpbmQgdGhlIGNvZWZmaWNpZW50Lic7XG4gICAgfVxuICAgIHJldHVybiAnTmFycm93IHRoZSBzYW1wbGUgc3BhY2UgdG8gQ29uZGl0aW9uIEIsIHRoZW4gZW50ZXIgUChBIHwgQikgYXMgYSBzaW1wbGlmaWVkIGZyYWN0aW9uLic7XG4gIH1cblxuICBnZXRQbGF5ZXJJbnB1dFNuYXBzaG90KCk6IHtcbiAgICBvcmRlckNob2ljZTogT3JkZXJDaG9pY2U7XG4gICAgblZhbHVlOiBudW1iZXI7XG4gICAgclZhbHVlOiBudW1iZXI7XG4gICAgaW5wdXRCdWZmZXI6IHN0cmluZztcbiAgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9yZGVyQ2hvaWNlOiB0aGlzLm9yZGVyQ2hvaWNlLFxuICAgICAgblZhbHVlOiB0aGlzLm5WYWx1ZSxcbiAgICAgIHJWYWx1ZTogdGhpcy5yVmFsdWUsXG4gICAgICBpbnB1dEJ1ZmZlcjpcbiAgICAgICAgdGhpcy5jdXJyZW50Q2FzZT8udHlwZSA9PT0gJ2NvbmRpdGlvbmFsJ1xuICAgICAgICAgID8gYCR7dGhpcy5mcmFjTnVtfS8ke3RoaXMuZnJhY0Rlbn1gXG4gICAgICAgICAgOiB0aGlzLmlucHV0QnVmZmVyLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdE9yZGVyKGNob2ljZTogJ25wcicgfCAnbmNyJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZE91dCB8fCB0aGlzLnNvbHZlZFRyYW5zaXRpb24pIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ3RvZ2dsZScpO1xuICAgIHRoaXMuc2NlbmUudHJpZ2dlckRpYWxUdXJuKGNob2ljZSA9PT0gJ25wcicgPyAxIDogLTEpO1xuICAgIHRoaXMub3JkZXJDaG9pY2UgPSBjaG9pY2U7XG4gICAgdGhpcy5idG5PcmRlck5wci5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGNob2ljZSA9PT0gJ25wcicpO1xuICAgIHRoaXMuYnRuT3JkZXJOY3IuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBjaG9pY2UgPT09ICduY3InKTtcbiAgICB0aGlzLnJlbmRlclN0YWdlVmlzdWFsKCk7XG4gIH1cblxuICBwcml2YXRlIGFkanVzdFBhcmFtKHdoaWNoOiAnbicgfCAncicsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2NrZWRPdXQgfHwgdGhpcy5zb2x2ZWRUcmFuc2l0aW9uKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdnZWFyJywgeyByYXRlOiBkZWx0YSA+IDAgPyAxLjA1IDogMC45MiB9KTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJEaWFsVHVybihkZWx0YSk7XG4gICAgaWYgKHdoaWNoID09PSAnbicpIHtcbiAgICAgIHRoaXMublZhbHVlID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oOSwgdGhpcy5uVmFsdWUgKyBkZWx0YSkpO1xuICAgICAgaWYgKHRoaXMuclZhbHVlID4gdGhpcy5uVmFsdWUpIHRoaXMuclZhbHVlID0gdGhpcy5uVmFsdWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuclZhbHVlID0gTWF0aC5tYXgoMSwgTWF0aC5taW4odGhpcy5uVmFsdWUsIHRoaXMuclZhbHVlICsgZGVsdGEpKTtcbiAgICB9XG4gICAgdGhpcy5wYXJhbU5WYWxFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLm5WYWx1ZSk7XG4gICAgdGhpcy5wYXJhbVJWYWxFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnJWYWx1ZSk7XG4gICAgdGhpcy5yZW5kZXJTdGFnZVZpc3VhbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlwYWRJbnB1dChrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZE91dCB8fCB0aGlzLnNvbHZlZFRyYW5zaXRpb24gfHwgIXRoaXMuY3VycmVudENhc2UpIHJldHVybjtcblxuICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snLCB7IGppdHRlcjogMC4wNiB9KTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJEaWFsVHVybihrZXkgPT09ICdiYWNrJyB8fCBrZXkgPT09ICdjbGVhcicgPyAtMC41IDogMC41KTtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRDYXNlLnR5cGUgPT09ICdjb25kaXRpb25hbCcpIHtcbiAgICAgIGlmIChrZXkgPT09ICdjbGVhcicpIHtcbiAgICAgICAgdGhpcy5mcmFjTnVtID0gJyc7XG4gICAgICAgIHRoaXMuZnJhY0RlbiA9ICcnO1xuICAgICAgICB0aGlzLmFjdGl2ZUZyYWNQYXJ0ID0gJ251bSc7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2JhY2snKSB7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZUZyYWNQYXJ0ID09PSAnbnVtJykge1xuICAgICAgICAgIHRoaXMuZnJhY051bSA9IHRoaXMuZnJhY051bS5zbGljZSgwLCAtMSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5mcmFjRGVuLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICB0aGlzLmZyYWNEZW4gPSB0aGlzLmZyYWNEZW4uc2xpY2UoMCwgLTEpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuYWN0aXZlRnJhY1BhcnQgPSAnbnVtJztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICcvJykge1xuICAgICAgICB0aGlzLmFjdGl2ZUZyYWNQYXJ0ID0gdGhpcy5hY3RpdmVGcmFjUGFydCA9PT0gJ251bScgPyAnZGVuJyA6ICdudW0nO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlRnJhY1BhcnQgPT09ICdudW0nICYmIHRoaXMuZnJhY051bS5sZW5ndGggPCAyKSB7XG4gICAgICAgICAgdGhpcy5mcmFjTnVtICs9IGtleTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUZyYWNQYXJ0ID09PSAnZGVuJyAmJiB0aGlzLmZyYWNEZW4ubGVuZ3RoIDwgMikge1xuICAgICAgICAgIHRoaXMuZnJhY0RlbiArPSBrZXk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlUmVhZG91dERpc3BsYXkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSAnY2xlYXInKSB7XG4gICAgICB0aGlzLmlucHV0QnVmZmVyID0gJyc7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdiYWNrJykge1xuICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9IHRoaXMuaW5wdXRCdWZmZXIuc2xpY2UoMCwgLTEpO1xuICAgIH0gZWxzZSBpZiAoa2V5ID49ICcwJyAmJiBrZXkgPD0gJzknICYmIHRoaXMuaW5wdXRCdWZmZXIubGVuZ3RoIDwgNSkge1xuICAgICAgdGhpcy5pbnB1dEJ1ZmZlciArPSBrZXk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVSZWFkb3V0RGlzcGxheSgpO1xuICAgIGlmICh0aGlzLmN1cnJlbnRDYXNlLnR5cGUgPT09ICdiaW5vbWlhbCcpIHtcbiAgICAgIHRoaXMucmVuZGVyU3RhZ2VWaXN1YWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJlYWRvdXREaXNwbGF5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmN1cnJlbnRDYXNlPy50eXBlID09PSAnY29uZGl0aW9uYWwnKSB7XG4gICAgICB0aGlzLmZyYWNOdW1FbC50ZXh0Q29udGVudCA9IHRoaXMuZnJhY051bSB8fCAnPyc7XG4gICAgICB0aGlzLmZyYWNEZW5FbC50ZXh0Q29udGVudCA9IHRoaXMuZnJhY0RlbiB8fCAnPyc7XG4gICAgICB0aGlzLmZyYWNOdW1FbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtc2xvdCcsIHRoaXMuYWN0aXZlRnJhY1BhcnQgPT09ICdudW0nKTtcbiAgICAgIHRoaXMuZnJhY0RlbkVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1zbG90JywgdGhpcy5hY3RpdmVGcmFjUGFydCA9PT0gJ2RlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlYWRvdXRWYWx1ZUVsLnRleHRDb250ZW50ID0gdGhpcy5pbnB1dEJ1ZmZlciB8fCAnXHUyMDE0JztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldEZlZWRiYWNrKGtpbmQ6ICduZXV0cmFsJyB8ICdzdWNjZXNzJyB8ICdlcnJvcicgfCAnd2FybicsIHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tFbC5jbGFzc05hbWUgPSBgc3RhZ2UtZmVlZGJhY2sgJHtraW5kfWA7XG4gICAgdGhpcy5mZWVkYmFja0VsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgfVxuXG4gIHByaXZhdGUgc2V0Q29udHJvbHNEaXNhYmxlZChkaXNhYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuVmVyaWZ5LmRpc2FibGVkID0gZGlzYWJsZWQ7XG4gICAgdGhpcy5idG5PcmRlck5wci5kaXNhYmxlZCA9IGRpc2FibGVkO1xuICAgIHRoaXMuYnRuT3JkZXJOY3IuZGlzYWJsZWQgPSBkaXNhYmxlZDtcbiAgICBjb25zdCBrZXlzID0gdGhpcy5rZXlwYWRFbC5xdWVyeVNlbGVjdG9yQWxsKCdidXR0b24nKTtcbiAgICBrZXlzLmZvckVhY2goKGIpID0+IHtcbiAgICAgIChiIGFzIEhUTUxCdXR0b25FbGVtZW50KS5kaXNhYmxlZCA9IGRpc2FibGVkO1xuICAgIH0pO1xuICB9XG5cbiAgc3VibWl0Q3VycmVudEFuc3dlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2NrZWRPdXQgfHwgdGhpcy5zb2x2ZWRUcmFuc2l0aW9uIHx8ICF0aGlzLmN1cnJlbnRDYXNlKSByZXR1cm47XG4gICAgY29uc3QgYyA9IHRoaXMuY3VycmVudENhc2U7XG5cbiAgICAvLyAxLiBPcmRlci1NYXR0ZXJzIC8gblByIC8gbkNyIHZhbGlkYXRpb25cbiAgICBpZiAoYy50eXBlID09PSAnbnByJyB8fCBjLnR5cGUgPT09ICduY3InKSB7XG4gICAgICBpZiAoIXRoaXMub3JkZXJDaG9pY2UpIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycsIHsgcmF0ZTogMC43IH0pO1xuICAgICAgICB0aGlzLnNldEZlZWRiYWNrKCd3YXJuJywgJ1NlbGVjdCBPUkRFUiBNQVRURVJTIChuUHIpIG9yIE9SREVSIERPRVNOXHUyMDE5VCBNQVRURVIgKG5DcikgZmlyc3QuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5pbnB1dEJ1ZmZlcikge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NsaWNrJywgeyByYXRlOiAwLjcgfSk7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ3dhcm4nLCAnRW50ZXIgdGhlIGNhbGN1bGF0ZWQgcGFzc2NvZGUvY29tbWl0dGVlIGNvdW50IG9uIHRoZSBrZXlwYWQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZW50ZXJlZCA9IHBhcnNlSW50KHRoaXMuaW5wdXRCdWZmZXIsIDEwKTtcbiAgICAgIGlmICh0aGlzLm9yZGVyQ2hvaWNlICE9PSBjLmV4cGVjdGVkT3JkZXIpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyTG9ja2Rvd25VSShjLm9yZGVyV3JvbmdIaW50IHx8ICdXcm9uZyBhcnJhbmdlbWVudCBtb2RlISBSZS1ldmFsdWF0ZSBpZiBvcmRlciBtYXR0ZXJzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZW50ZXJlZCAhPT0gYy5leHBlY3RlZFZhbHVlKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckxvY2tkb3duVUkoYy52YWx1ZVdyb25nSGludCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgdGhpcy50cmlnZ2VyU29sdmVVSShjLnN1Y2Nlc3NOb3RlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBCaW5vbWlhbCAvIFBhc2NhbCB2YWxpZGF0aW9uXG4gICAgaWYgKGMudHlwZSA9PT0gJ2Jpbm9taWFsJykge1xuICAgICAgaWYgKCF0aGlzLmlucHV0QnVmZmVyKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snLCB7IHJhdGU6IDAuNyB9KTtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjaygnd2FybicsICdFbnRlciB0aGUgbWlzc2luZyBQYXNjYWwgLyBCaW5vbWlhbCBjb2VmZmljaWVudC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgZW50ZXJlZCA9IHBhcnNlSW50KHRoaXMuaW5wdXRCdWZmZXIsIDEwKTtcbiAgICAgIGlmIChlbnRlcmVkICE9PSBjLmV4cGVjdGVkVmFsdWUpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyTG9ja2Rvd25VSShjLnZhbHVlV3JvbmdIaW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy50cmlnZ2VyU29sdmVVSShjLnN1Y2Nlc3NOb3RlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBDb25kaXRpb25hbCBQcm9iYWJpbGl0eSB2YWxpZGF0aW9uXG4gICAgaWYgKGMudHlwZSA9PT0gJ2NvbmRpdGlvbmFsJykge1xuICAgICAgY29uc3QgbnVtID0gcGFyc2VJbnQodGhpcy5mcmFjTnVtLCAxMCk7XG4gICAgICBjb25zdCBkZW4gPSBwYXJzZUludCh0aGlzLmZyYWNEZW4sIDEwKTtcbiAgICAgIGlmICghdGhpcy5mcmFjTnVtIHx8ICF0aGlzLmZyYWNEZW4gfHwgTnVtYmVyLmlzTmFOKG51bSkgfHwgTnVtYmVyLmlzTmFOKGRlbikgfHwgZGVuID09PSAwKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snLCB7IHJhdGU6IDAuNyB9KTtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjaygnd2FybicsICdFbnRlciBib3RoIG51bWVyYXRvciBhbmQgbm9uLXplcm8gZGVub21pbmF0b3IgZm9yIFAoQSB8IEIpLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGV4cE51bSA9IGMuZXhwZWN0ZWROdW0gPz8gMTtcbiAgICAgIGNvbnN0IGV4cERlbiA9IGMuZXhwZWN0ZWREZW4gPz8gMTtcblxuICAgICAgaWYgKG51bSA9PT0gZXhwTnVtICYmIGRlbiA9PT0gZXhwRGVuKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclNvbHZlVUkoYy5zdWNjZXNzTm90ZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgbWF0aGVtYXRpY2FsbHkgZXF1aXZhbGVudCBidXQgdW5zaW1wbGlmaWVkXG4gICAgICBpZiAobnVtICogZXhwRGVuID09PSBleHBOdW0gKiBkZW4gJiYgZ2NkKG51bSwgZGVuKSA+IDEpIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycsIHsgcmF0ZTogMC44IH0pO1xuICAgICAgICB0aGlzLnNldEZlZWRiYWNrKCd3YXJuJywgYCR7bnVtfS8ke2Rlbn0gaXMgZXF1aXZhbGVudFx1MjAxNHNpbXBsaWZ5IHRvIGxvd2VzdCB0ZXJtcyAoZGl2aWRlIGJ5ICR7Z2NkKG51bSwgZGVuKX0pIWApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMudHJpZ2dlckxvY2tkb3duVUkoYy52YWx1ZVdyb25nSGludCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU29sdmVVSShub3RlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNvbHZlZFRyYW5zaXRpb24gPSB0cnVlO1xuICAgIHRoaXMuc2V0Q29udHJvbHNEaXNhYmxlZCh0cnVlKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ3R1bWJsZXInKTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJUdW1ibGVyU25hcCgpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soJ3N1Y2Nlc3MnLCBgVkVSSUZJRUQgXHUyMDE0ICR7bm90ZX1gKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcbiAgICB0aGlzLmhvb2tzLm9uQ2FzZVNvbHZlZCgxNTApO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTG9ja2Rvd25VSShoaW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmxvY2tlZE91dCA9IHRydWU7XG4gICAgdGhpcy5zZXRDb250cm9sc0Rpc2FibGVkKHRydWUpO1xuICAgIHRoaXMuc291bmQucGxheVNmeCgnbG9ja2Rvd24nKTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJMb2NrZG93bigzLjApO1xuICAgIHRoaXMud29ya3NwYWNlLmNsYXNzTGlzdC5hZGQoJ2xvY2tkb3duLWFjdGl2ZScpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soJ2Vycm9yJywgYExPQ0tET1dOICgrMTBzKTogJHtoaW50fWApO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzM1LCAzMCwgMzVdKTtcbiAgICB0aGlzLmhvb2tzLm9uQXR0ZW1wdEZhaWxlZCgxMCk7XG4gIH1cblxuICB1cGRhdGVIdWRBbmRMb2NrZG93bihzdGF0ZTogR2FtZVNjcmVlblN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5odWRDYXNlRWwudGV4dENvbnRlbnQgPSBgQ0FTRSAke01hdGgubWluKHN0YXRlLmNhc2VJbmRleCArIDEsIHN0YXRlLnRvdGFsQ2FzZXMpfS8ke3N0YXRlLnRvdGFsQ2FzZXN9YDtcbiAgICB0aGlzLmh1ZFNjb3JlRWwudGV4dENvbnRlbnQgPSBgU0NPUkUgJHtzdGF0ZS5zY29yZX0gXHUwMEI3ICR7c3RhdGUuYWNjdXJhY3l9JWA7XG4gICAgdGhpcy5odWRUaW1lckVsLnRleHRDb250ZW50ID0gZm9ybWF0Q2xvY2soc3RhdGUuZWxhcHNlZFNlY29uZHMgKyBzdGF0ZS5wZW5hbHR5U2Vjb25kcyk7XG5cbiAgICBpZiAoc3RhdGUubG9ja2Rvd25SZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLmh1ZFN0YXR1c0VsLnRleHRDb250ZW50ID0gYExPQ0tET1dOICR7c3RhdGUubG9ja2Rvd25SZW1haW5pbmcudG9GaXhlZCgxKX1zYDtcbiAgICAgIHRoaXMuaHVkU3RhdHVzRWwuY2xhc3NOYW1lID0gJ2h1ZC1waWxsIHN0YXR1cy1sb2NrZG93bic7XG5cbiAgICAgIC8vIFNjcmFtYmxlIHJlYWRvdXQgZGlnaXRzIHZpc3VhbGx5IGR1cmluZyBsb2NrZG93blxuICAgICAgdGhpcy5zY3JhbWJsZUludGVydmFsQWNjdW0gKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zY3JhbWJsZUludGVydmFsQWNjdW0gPj0gMC4wNzUpIHtcbiAgICAgICAgdGhpcy5zY3JhbWJsZUludGVydmFsQWNjdW0gPSAwO1xuICAgICAgICBjb25zdCBybmQgPSBNYXRoLmZsb29yKDEwMCArIE1hdGgucmFuZG9tKCkgKiA4OTkpO1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50Q2FzZT8udHlwZSA9PT0gJ2NvbmRpdGlvbmFsJykge1xuICAgICAgICAgIHRoaXMuZnJhY051bUVsLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IoMSArIE1hdGgucmFuZG9tKCkgKiA5KSk7XG4gICAgICAgICAgdGhpcy5mcmFjRGVuRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcigyICsgTWF0aC5yYW5kb20oKSAqIDgpKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnJlYWRvdXRWYWx1ZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHJuZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRTdGF0dXNFbC50ZXh0Q29udGVudCA9ICdTRUNVUkUnO1xuICAgICAgdGhpcy5odWRTdGF0dXNFbC5jbGFzc05hbWUgPSAnaHVkLXBpbGwgc3RhdHVzLXNlY3VyZSc7XG5cbiAgICAgIGlmICh0aGlzLmxvY2tlZE91dCkge1xuICAgICAgICB0aGlzLmxvY2tlZE91dCA9IGZhbHNlO1xuICAgICAgICB0aGlzLndvcmtzcGFjZS5jbGFzc0xpc3QucmVtb3ZlKCdsb2NrZG93bi1hY3RpdmUnKTtcbiAgICAgICAgaWYgKCF0aGlzLnNvbHZlZFRyYW5zaXRpb24pIHtcbiAgICAgICAgICB0aGlzLnNldENvbnRyb2xzRGlzYWJsZWQoZmFsc2UpO1xuICAgICAgICAgIHRoaXMudXBkYXRlUmVhZG91dERpc3BsYXkoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhZ2VWaXN1YWwoKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuY3VycmVudENhc2U7XG4gICAgaWYgKCFjKSByZXR1cm47XG4gICAgdGhpcy5zdGFnZVZpc3VhbEVsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKGMudHlwZSA9PT0gJ25wcicgfHwgYy50eXBlID09PSAnbmNyJykge1xuICAgICAgY29uc3Qgd3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgd3JhcC5jbGFzc05hbWUgPSAndmlzLWNvbWJpbmF0b3InO1xuXG4gICAgICAvLyBQb29sIG9mIG4gbnVtYmVyZWQgYnJhc3MgdGlsZXNcbiAgICAgIGNvbnN0IHBvb2xIZWFkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHBvb2xIZWFkZXIuY2xhc3NOYW1lID0gJ3Zpcy1zdWJsYWJlbCc7XG4gICAgICBwb29sSGVhZGVyLnRleHRDb250ZW50ID0gYEFWQUlMQUJMRSBQT09MOiBuID0gJHt0aGlzLm5WYWx1ZX0gJHtjLml0ZW1MYWJlbCA/PyAnSXRlbXMnfWA7XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKHBvb2xIZWFkZXIpO1xuXG4gICAgICBjb25zdCB0aWxlUm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0aWxlUm93LmNsYXNzTmFtZSA9ICdicmFzcy10aWxlLXJvdyc7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8PSB0aGlzLm5WYWx1ZTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHRpbGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgdGlsZS5jbGFzc05hbWUgPSAnYnJhc3MtdGlsZSc7XG4gICAgICAgIHRpbGUudGV4dENvbnRlbnQgPSBTdHJpbmcoaSk7XG4gICAgICAgIHRpbGVSb3cuYXBwZW5kQ2hpbGQodGlsZSk7XG4gICAgICB9XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKHRpbGVSb3cpO1xuXG4gICAgICAvLyBTZWxlY3Rpb24gbWVjaGFuaXNtIHByZXZpZXcgKG9yZGVyZWQgbG9jayBzbG90cyB2cyB1bm9yZGVyZWQgdmVsdmV0IHRyYXkpXG4gICAgICBjb25zdCBtb2RlSGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBtb2RlSGVhZGVyLmNsYXNzTmFtZSA9ICd2aXMtc3VibGFiZWwnO1xuICAgICAgaWYgKHRoaXMub3JkZXJDaG9pY2UgPT09ICducHInKSB7XG4gICAgICAgIG1vZGVIZWFkZXIudGV4dENvbnRlbnQgPSBgT1JERVJFRCBMT0NLIFRVTUJMRVJTIChyID0gJHt0aGlzLnJWYWx1ZX0pIFx1MDBCNyBBXHUyMDEzQiBcdTIyNjAgQlx1MjAxM0FgO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm9yZGVyQ2hvaWNlID09PSAnbmNyJykge1xuICAgICAgICBtb2RlSGVhZGVyLnRleHRDb250ZW50ID0gYFVOT1JERVJFRCBWRUxWRVQgVFJBWSAociA9ICR7dGhpcy5yVmFsdWV9KSBcdTAwQjcge0EsIEJ9ID0ge0IsIEF9YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG1vZGVIZWFkZXIudGV4dENvbnRlbnQgPSBgQ0hPT1NFIE1PREUgT04gUklHSFQ6IERPRVMgT1JERVIgQ0hBTkdFIFRIRSBPVVRDT01FP2A7XG4gICAgICB9XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKG1vZGVIZWFkZXIpO1xuXG4gICAgICBjb25zdCBzbG90Qm94ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzbG90Qm94LmNsYXNzTmFtZSA9IGBzbG90LWNvbnRhaW5lciAke3RoaXMub3JkZXJDaG9pY2UgPz8gJ3VuZGVjaWRlZCd9YDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5yVmFsdWU7IGkrKykge1xuICAgICAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHNsb3QuY2xhc3NOYW1lID0gJ2xvY2stc2xvdCc7XG4gICAgICAgIGNvbnN0IGxhYmVsID1cbiAgICAgICAgICB0aGlzLm9yZGVyQ2hvaWNlID09PSAnbnByJ1xuICAgICAgICAgICAgPyBjLnNsb3RMYWJlbHM/LltpXSA/PyBgIyR7aSArIDF9YFxuICAgICAgICAgICAgOiB0aGlzLm9yZGVyQ2hvaWNlID09PSAnbmNyJ1xuICAgICAgICAgICAgPyAnUElDSydcbiAgICAgICAgICAgIDogJz8nO1xuICAgICAgICBzbG90LmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInNsb3QtdGFnXCI+JHtsYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJzbG90LXZhbFwiPiR7XG4gICAgICAgICAgdGhpcy5vcmRlckNob2ljZSA9PT0gJ25wcicgPyBgJHt0aGlzLm5WYWx1ZSAtIGl9YCA6ICdcdTIwMjInXG4gICAgICAgIH08L3NwYW4+YDtcbiAgICAgICAgc2xvdEJveC5hcHBlbmRDaGlsZChzbG90KTtcbiAgICAgICAgaWYgKHRoaXMub3JkZXJDaG9pY2UgPT09ICducHInICYmIGkgPCB0aGlzLnJWYWx1ZSAtIDEpIHtcbiAgICAgICAgICBjb25zdCBtdWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgbXVsLmNsYXNzTmFtZSA9ICdzbG90LW11bCc7XG4gICAgICAgICAgbXVsLnRleHRDb250ZW50ID0gJ1x1MDBENyc7XG4gICAgICAgICAgc2xvdEJveC5hcHBlbmRDaGlsZChtdWwpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKHNsb3RCb3gpO1xuICAgICAgdGhpcy5zdGFnZVZpc3VhbEVsLmFwcGVuZENoaWxkKHdyYXApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChjLnR5cGUgPT09ICdiaW5vbWlhbCcpIHtcbiAgICAgIGNvbnN0IHRhcmdldFJvdyA9IGMucGFzY2FsUm93ID8/IDU7XG4gICAgICBjb25zdCB0YXJnZXRDb2wgPSBjLnBhc2NhbENvbCA/PyAyO1xuXG4gICAgICBjb25zdCB3cmFwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB3cmFwLmNsYXNzTmFtZSA9ICd2aXMtcGFzY2FsLXdyYXAnO1xuXG4gICAgICBjb25zdCBleHByQmFubmVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBleHByQmFubmVyLmNsYXNzTmFtZSA9ICdiaW5vbWlhbC1iYW5uZXInO1xuICAgICAgZXhwckJhbm5lci5pbm5lckhUTUwgPSBgPHNwYW4+RXhwYW5zaW9uOiA8c3Ryb25nPiR7Yy5leHByZXNzaW9ufTwvc3Ryb25nPjwvc3Bhbj48c3Bhbj5UYXJnZXQgVGVybTogPHN0cm9uZz4ke2MudGFyZ2V0VGVybX08L3N0cm9uZz48L3NwYW4+YDtcbiAgICAgIHdyYXAuYXBwZW5kQ2hpbGQoZXhwckJhbm5lcik7XG5cbiAgICAgIGNvbnN0IHRyaSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdHJpLmNsYXNzTmFtZSA9ICdwYXNjYWwtdHJpYW5nbGUnO1xuXG4gICAgICAvLyBTaG93IHJvd3MgdXAgdG8gdGFyZ2V0Um93IChjb21wYWN0bHkgZnJvbSByb3cgMSBpZiB0YXJnZXRSb3cgPj0gNiBzbyBpdCBuZXZlciBvdmVyZmxvd3MpXG4gICAgICBjb25zdCBzdGFydFJvdyA9IHRhcmdldFJvdyA+PSA3ID8gMiA6IDA7XG4gICAgICBmb3IgKGxldCByID0gc3RhcnRSb3c7IHIgPD0gdGFyZ2V0Um93OyByKyspIHtcbiAgICAgICAgY29uc3Qgcm93RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgcm93RWwuY2xhc3NOYW1lID0gYHBhc2NhbC1yb3cke3IgPT09IHRhcmdldFJvdyA/ICcgdGFyZ2V0LXJvdycgOiAnJ31gO1xuXG4gICAgICAgIGNvbnN0IHJvd1RhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgcm93VGFnLmNsYXNzTmFtZSA9ICdwYXNjYWwtcm93LWlkeCc7XG4gICAgICAgIHJvd1RhZy50ZXh0Q29udGVudCA9IGBuPSR7cn1gO1xuICAgICAgICByb3dFbC5hcHBlbmRDaGlsZChyb3dUYWcpO1xuXG4gICAgICAgIGNvbnN0IGNlbGxzID0gUEFTQ0FMX0ZVTExbcl07XG4gICAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgY2VsbHMubGVuZ3RoOyBrKyspIHtcbiAgICAgICAgICBjb25zdCBjZWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgICAgY29uc3QgaXNUYXJnZXQgPSByID09PSB0YXJnZXRSb3cgJiYgayA9PT0gdGFyZ2V0Q29sO1xuICAgICAgICAgIGNvbnN0IGlzUGFyZW50ID1cbiAgICAgICAgICAgIHIgPT09IHRhcmdldFJvdyAtIDEgJiYgKGsgPT09IHRhcmdldENvbCAtIDEgfHwgayA9PT0gdGFyZ2V0Q29sKTtcblxuICAgICAgICAgIGNlbGwuY2xhc3NOYW1lID0gJ3Bhc2NhbC1jZWxsJztcbiAgICAgICAgICBpZiAoaXNUYXJnZXQpIHtcbiAgICAgICAgICAgIGNlbGwuY2xhc3NMaXN0LmFkZCgnaXMtdGFyZ2V0Jyk7XG4gICAgICAgICAgICBjZWxsLnRleHRDb250ZW50ID0gdGhpcy5pbnB1dEJ1ZmZlciB8fCAnPyc7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlmIChpc1BhcmVudCkgY2VsbC5jbGFzc0xpc3QuYWRkKCdpcy1wYXJlbnQnKTtcbiAgICAgICAgICAgIGNlbGwudGV4dENvbnRlbnQgPSBTdHJpbmcoY2VsbHNba10pO1xuICAgICAgICAgIH1cbiAgICAgICAgICByb3dFbC5hcHBlbmRDaGlsZChjZWxsKTtcbiAgICAgICAgfVxuICAgICAgICB0cmkuYXBwZW5kQ2hpbGQocm93RWwpO1xuICAgICAgfVxuXG4gICAgICB3cmFwLmFwcGVuZENoaWxkKHRyaSk7XG4gICAgICB0aGlzLnN0YWdlVmlzdWFsRWwuYXBwZW5kQ2hpbGQod3JhcCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGMudHlwZSA9PT0gJ2NvbmRpdGlvbmFsJyAmJiBjLmJhZGdlR3JvdXBzKSB7XG4gICAgICBjb25zdCB3cmFwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB3cmFwLmNsYXNzTmFtZSA9ICd2aXMtY29uZGl0aW9uYWwtd3JhcCc7XG5cbiAgICAgIGNvbnN0IHRvcFJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdG9wUm93LmNsYXNzTmFtZSA9ICdjb25kLWhlYWRlci1yb3cnO1xuXG4gICAgICBjb25zdCBmb3JtdWxhVGFnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBmb3JtdWxhVGFnLmNsYXNzTmFtZSA9ICdjb25kLWZvcm11bGEtdGFnJztcbiAgICAgIGZvcm11bGFUYWcudGV4dENvbnRlbnQgPSBgRmluZCBQKCR7Yy5ldmVudEFMYWJlbH0gfCAke2MuZXZlbnRCTGFiZWx9KWA7XG4gICAgICB0b3BSb3cuYXBwZW5kQ2hpbGQoZm9ybXVsYVRhZyk7XG5cbiAgICAgIGNvbnN0IGZpbHRlckJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgZmlsdGVyQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGZpbHRlckJ0bi5jbGFzc05hbWUgPSBgY29uZC1maWx0ZXItYnRuJHt0aGlzLmZpbHRlckNvbmRpdGlvbkIgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgZmlsdGVyQnRuLnRleHRDb250ZW50ID0gdGhpcy5maWx0ZXJDb25kaXRpb25CID8gJ05BUlJPV0VEIFRPIEInIDogJ1NIT1dJTkcgQUxMJztcbiAgICAgIGZpbHRlckJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCd0b2dnbGUnKTtcbiAgICAgICAgdGhpcy5maWx0ZXJDb25kaXRpb25CID0gIXRoaXMuZmlsdGVyQ29uZGl0aW9uQjtcbiAgICAgICAgdGhpcy5yZW5kZXJTdGFnZVZpc3VhbCgpO1xuICAgICAgfSk7XG4gICAgICB0b3BSb3cuYXBwZW5kQ2hpbGQoZmlsdGVyQnRuKTtcbiAgICAgIHdyYXAuYXBwZW5kQ2hpbGQodG9wUm93KTtcblxuICAgICAgY29uc3QgdHJlZUdyaWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRyZWVHcmlkLmNsYXNzTmFtZSA9ICdjb25kLWdyb3Vwcyc7XG5cbiAgICAgIGZvciAoY29uc3QgZ3JwIG9mIGMuYmFkZ2VHcm91cHMpIHtcbiAgICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjb25zdCBkaW1tZWQgPSB0aGlzLmZpbHRlckNvbmRpdGlvbkIgJiYgIWdycC5tYXRjaGVzQjtcbiAgICAgICAgY2FyZC5jbGFzc05hbWUgPSBgY29uZC1ncm91cC1jYXJkIGNvbG9yLSR7Z3JwLmNvbG9yfSR7ZGltbWVkID8gJyBkaW1tZWQnIDogJyd9JHtcbiAgICAgICAgICBncnAubWF0Y2hlc0IgPyAnIGZvY3VzLWInIDogJydcbiAgICAgICAgfWA7XG5cbiAgICAgICAgY29uc3QgaGRyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGhkci5jbGFzc05hbWUgPSAnY29uZC1ncm91cC1oZWFkZXInO1xuICAgICAgICBoZHIuaW5uZXJIVE1MID0gYDxzcGFuPiR7Z3JwLmxhYmVsfTwvc3Bhbj48c3Ryb25nPm4gPSAke2dycC50b3RhbH08L3N0cm9uZz5gO1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGhkcik7XG5cbiAgICAgICAgY29uc3QgYmFkZ2VzV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBiYWRnZXNXcmFwLmNsYXNzTmFtZSA9ICdiYWRnZS1jaGlwcyc7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZ3JwLnRvdGFsOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBpc0EgPSBpIDwgZ3JwLm1hdGNoZXNBO1xuICAgICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgY2hpcC5jbGFzc05hbWUgPSBgYmFkZ2UtY2hpcCAke2lzQSA/ICdpcy1hJyA6ICdub3QtYSd9YDtcbiAgICAgICAgICBjaGlwLnRleHRDb250ZW50ID0gaXNBID8gZ3JwLmxhYmVsQSA6IGdycC5sYWJlbE5vdEE7XG4gICAgICAgICAgYmFkZ2VzV3JhcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICAgICAgfVxuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGJhZGdlc1dyYXApO1xuICAgICAgICB0cmVlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICAgIH1cblxuICAgICAgd3JhcC5hcHBlbmRDaGlsZCh0cmVlR3JpZCk7XG4gICAgICB0aGlzLnN0YWdlVmlzdWFsRWwuYXBwZW5kQ2hpbGQod3JhcCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEcmF3ZXJQYXNjYWwoKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3ZXJQYXNjYWxFbC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBoaWRlUm93ID1cbiAgICAgIHRoaXMuY3VycmVudENhc2U/LnR5cGUgPT09ICdiaW5vbWlhbCcgPyB0aGlzLmN1cnJlbnRDYXNlLnBhc2NhbFJvdyA6IC0xO1xuICAgIGNvbnN0IGhpZGVDb2wgPVxuICAgICAgdGhpcy5jdXJyZW50Q2FzZT8udHlwZSA9PT0gJ2Jpbm9taWFsJyA/IHRoaXMuY3VycmVudENhc2UucGFzY2FsQ29sIDogLTE7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8PSA3OyByKyspIHtcbiAgICAgIGNvbnN0IHJvd0VsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3dFbC5jbGFzc05hbWUgPSAnZHJhd2VyLXBhc2NhbC1yb3cnO1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPD0gcjsgaysrKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2RyYXdlci1wYXNjYWwtY2VsbCc7XG4gICAgICAgIGNvbnN0IG1hc2tlZCA9IHIgPT09IGhpZGVSb3cgJiYgayA9PT0gaGlkZUNvbDtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gbWFza2VkID8gJz8nIDogU3RyaW5nKFBBU0NBTF9GVUxMW3JdW2tdKTtcbiAgICAgICAgaWYgKG1hc2tlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ21hc2tlZCcpO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycsIHsgcmF0ZTogMS4xIH0pO1xuICAgICAgICAgIGlmIChtYXNrZWQpIHtcbiAgICAgICAgICAgIHRoaXMuZHJhd2VyUGFzY2FsTm90ZUVsLnRleHRDb250ZW50ID0gYFJvdyAke3J9LCBrPSR7a30gaXMgdGhlIGFjdGl2ZSBhdWRpdCB0YXJnZXQhIFN1bSBpdHMgdHdvIHBhcmVudHMgYWJvdmUuYDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5kcmF3ZXJQYXNjYWxOb3RlRWwudGV4dENvbnRlbnQgPSBgQygke3J9LCAke2t9KSA9ICR7UEFTQ0FMX0ZVTExbcl1ba119IChSb3cgJHtyfSwgZW50cnkgJHtrfSlgO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHJvd0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYXdlclBhc2NhbEVsLmFwcGVuZENoaWxkKHJvd0VsKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmludGVyZmFjZSBHZWFyTm9kZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXNlU3BlZWQ6IG51bWJlcjtcbiAgYW5jaG9yWDogbnVtYmVyO1xuICBhbmNob3JZOiBudW1iZXI7XG4gIHNjYWxlRmFjdG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBWYXVsdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBkZXNrQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbG9ja0RpYWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd2F4U2VhbD86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWFyczogR2Vhck5vZGVbXSA9IFtdO1xuICBwcml2YXRlIGNyaW1zb25PdmVybGF5PzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBnbG93UmluZz86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcbiAgcHJpdmF0ZSBsb2NrVGFyZ2V0QW5nbGUgPSAwO1xuICBwcml2YXRlIGdlYXJJbXB1bHNlID0gMDtcbiAgcHJpdmF0ZSBsb2NrZG93blRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1ZhdWx0U2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0UmVhZHlDYWxsYmFjayhjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMucmVhZHlDYWxsYmFjayA9IGNiO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdhdWRpdF9kZXNrJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnYXVkaXRfZGVzaycsICdhc3NldHMvYmFja2dyb3VuZHMvYXVkaXRfZGVzay5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnYnJhc3NfbG9jaycpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyYXNzX2xvY2snLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfbG9jay5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnYnJhc3NfZ2VhcicpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyYXNzX2dlYXInLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfZ2Vhci5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnd2F4X3NlYWwnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd3YXhfc2VhbCcsICdhc3NldHMvc3ByaXRlcy93YXhfc2VhbC5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZVRpbWUgPSAwO1xuICAgIHRoaXMubG9ja1RhcmdldEFuZ2xlID0gMDtcbiAgICB0aGlzLmdlYXJJbXB1bHNlID0gMDtcbiAgICB0aGlzLmxvY2tkb3duVGltZXIgPSAwO1xuICAgIHRoaXMuZ2VhcnMgPSBbXTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgdmVsdmV0IGRlc2tcbiAgICB0aGlzLmRlc2tCZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhdWRpdF9kZXNrJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIERlY29yYXRpdmUgaW50ZXJsb2NraW5nIGJyYXNzIGdlYXJzIGluIGNvcm5lcnMvZmxhbmtzXG4gICAgY29uc3QgZ2VhclNwZWNzOiBBcnJheTx7IGF4OiBudW1iZXI7IGF5OiBudW1iZXI7IHNjYWxlOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IGFscGhhOiBudW1iZXIgfT4gPSBbXG4gICAgICB7IGF4OiAwLjA2LCBheTogMC4xOCwgc2NhbGU6IDAuNzgsIHNwZWVkOiAwLjE4LCBhbHBoYTogMC40OCB9LFxuICAgICAgeyBheDogMC4xNCwgYXk6IDAuMTEsIHNjYWxlOiAwLjQ0LCBzcGVlZDogLTAuMzIsIGFscGhhOiAwLjM2IH0sXG4gICAgICB7IGF4OiAwLjk0LCBheTogMC44NCwgc2NhbGU6IDAuODYsIHNwZWVkOiAtMC4xNiwgYWxwaGE6IDAuNDggfSxcbiAgICAgIHsgYXg6IDAuODUsIGF5OiAwLjkxLCBzY2FsZTogMC40OCwgc3BlZWQ6IDAuMjgsIGFscGhhOiAwLjM2IH0sXG4gICAgICB7IGF4OiAwLjA4LCBheTogMC44OCwgc2NhbGU6IDAuNTIsIHNwZWVkOiAwLjIyLCBhbHBoYTogMC4zMCB9LFxuICAgICAgeyBheDogMC45MiwgYXk6IDAuMTYsIHNjYWxlOiAwLjUyLCBzcGVlZDogLTAuMjIsIGFscGhhOiAwLjMwIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3Qgc3BlYyBvZiBnZWFyU3BlY3MpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnYnJhc3NfZ2VhcicpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRBbHBoYShzcGVjLmFscGhhKVxuICAgICAgICAuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLmdlYXJzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGJhc2VTcGVlZDogc3BlYy5zcGVlZCxcbiAgICAgICAgYW5jaG9yWDogc3BlYy5heCxcbiAgICAgICAgYW5jaG9yWTogc3BlYy5heSxcbiAgICAgICAgc2NhbGVGYWN0b3I6IHNwZWMuc2NhbGUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAzLiBTdWJ0bGUgYnJhc3MgYW1iaWVudCBsb2NrIGRpYWwgaW4gdGhlIGJhY2tncm91bmQgY2VudGVyLWxlZnRcbiAgICB0aGlzLmdsb3dSaW5nID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDE3MCwgMHhkNGE2NGEsIDAuMDUpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuZ2xvd1Jpbmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHhkNGE2NGEsIDAuMjgpO1xuXG4gICAgdGhpcy5sb2NrRGlhbCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2JyYXNzX2xvY2snKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjQ0KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgLy8gNC4gV2F4IHNlYWwgYWNjZW50IChib3R0b20tbGVmdCB3YXRlcm1hcmsgd2hlbiBwbGF5aW5nLCBzdWJ0bGUpXG4gICAgdGhpcy53YXhTZWFsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnd2F4X3NlYWwnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjE4KVxuICAgICAgLnNldERlcHRoKDMpO1xuXG4gICAgLy8gNS4gQ3JpbXNvbiBsb2NrZG93biBmbGFzaCBvdmVybGF5XG4gICAgdGhpcy5jcmltc29uT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCAweGU2Mzk0NiwgMClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCg1MCk7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB3aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGhlaWdodCAqIDAuNTtcbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLmRlc2tCZykge1xuICAgICAgdGhpcy5kZXNrQmcuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICAgIGNvbnN0IHRleFcgPSB0aGlzLmRlc2tCZy50ZXh0dXJlLmdldFNvdXJjZUltYWdlKCkud2lkdGggfHwgMjA0ODtcbiAgICAgIGNvbnN0IHRleEggPSB0aGlzLmRlc2tCZy50ZXh0dXJlLmdldFNvdXJjZUltYWdlKCkuaGVpZ2h0IHx8IDEwMjQ7XG4gICAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgod2lkdGggLyB0ZXhXLCBoZWlnaHQgLyB0ZXhIKTtcbiAgICAgIHRoaXMuZGVza0JnLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuICAgIH1cblxuICAgIGNvbnN0IGJhc2VHZWFyVW5pdCA9IE1hdGgubWF4KDAuNDUsIE1hdGgubWluKDEuMCwgbWluRGltIC8gNzIwKSk7XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2VhcnMpIHtcbiAgICAgIGcuc3ByaXRlLnNldFBvc2l0aW9uKHdpZHRoICogZy5hbmNob3JYLCBoZWlnaHQgKiBnLmFuY2hvclkpO1xuICAgICAgZy5zcHJpdGUuc2V0U2NhbGUoZy5zY2FsZUZhY3RvciAqIGJhc2VHZWFyVW5pdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubG9ja0RpYWwgJiYgdGhpcy5nbG93UmluZykge1xuICAgICAgY29uc3QgZGlhbFggPSB3aWR0aCAqIDAuMzQ7XG4gICAgICBjb25zdCBkaWFsWSA9IGhlaWdodCAqIDAuNTQ7XG4gICAgICBjb25zdCBkaWFsU2NhbGUgPSBNYXRoLm1heCgwLjQyLCBNYXRoLm1pbigwLjk1LCBtaW5EaW0gLyA2NDApKTtcbiAgICAgIHRoaXMubG9ja0RpYWwuc2V0UG9zaXRpb24oZGlhbFgsIGRpYWxZKS5zZXRTY2FsZShkaWFsU2NhbGUpO1xuICAgICAgdGhpcy5nbG93UmluZy5zZXRQb3NpdGlvbihkaWFsWCwgZGlhbFkpLnNldFNjYWxlKGRpYWxTY2FsZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud2F4U2VhbCkge1xuICAgICAgY29uc3Qgc2VhbFNjYWxlID0gTWF0aC5tYXgoMC4yOCwgTWF0aC5taW4oMC41NSwgbWluRGltIC8gOTUwKSk7XG4gICAgICB0aGlzLndheFNlYWwuc2V0UG9zaXRpb24od2lkdGggKiAwLjkyLCBoZWlnaHQgKiAwLjI4KS5zZXRTY2FsZShzZWFsU2NhbGUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmNyaW1zb25PdmVybGF5KSB7XG4gICAgICB0aGlzLmNyaW1zb25PdmVybGF5LnNldFNpemUod2lkdGgsIGhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlckRpYWxUdXJuKGRpcmVjdGlvbiA9IDEpOiB2b2lkIHtcbiAgICB0aGlzLmxvY2tUYXJnZXRBbmdsZSArPSBkaXJlY3Rpb24gKiAyODtcbiAgICB0aGlzLmdlYXJJbXB1bHNlID0gTWF0aC5taW4oNC41LCB0aGlzLmdlYXJJbXB1bHNlICsgMi4yKTtcbiAgfVxuXG4gIHRyaWdnZXJUdW1ibGVyU25hcCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvY2tUYXJnZXRBbmdsZSArPSA5MDtcbiAgICB0aGlzLmdlYXJJbXB1bHNlID0gNS41O1xuICAgIGlmICh0aGlzLmdsb3dSaW5nKSB7XG4gICAgICB0aGlzLmdsb3dSaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4MzhkOTk2LCAwLjg1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuZ2xvd1JpbmcsXG4gICAgICAgIHNjYWxlWDogdGhpcy5nbG93UmluZy5zY2FsZVggKiAxLjI4LFxuICAgICAgICBzY2FsZVk6IHRoaXMuZ2xvd1Jpbmcuc2NhbGVZICogMS4yOCxcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICB0aGlzLmdsb3dSaW5nPy5zZXRTdHJva2VTdHlsZSgyLCAweGQ0YTY0YSwgMC4yOCk7XG4gICAgICAgICAgdGhpcy5nbG93UmluZz8uc2V0QWxwaGEoMSk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB0cmlnZ2VyTG9ja2Rvd24oZHVyYXRpb25TZWNvbmRzID0gMy4wKTogdm9pZCB7XG4gICAgdGhpcy5sb2NrZG93blRpbWVyID0gZHVyYXRpb25TZWNvbmRzO1xuICAgIHRoaXMuZ2VhckltcHVsc2UgPSAtNC4wO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDMyMCwgMC4wMDgpO1xuXG4gICAgaWYgKHRoaXMubG9ja0RpYWwpIHtcbiAgICAgIHRoaXMubG9ja0RpYWwuc2V0VGludCgweGU2Mzk0Nikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICBnLnNwcml0ZS5zZXRUaW50KDB4ZTYzOTQ2KS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jcmltc29uT3ZlcmxheSkge1xuICAgICAgdGhpcy5jcmltc29uT3ZlcmxheS5zZXRBbHBoYSgwLjMyKTtcbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmNyaW1zb25PdmVybGF5KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuY3JpbXNvbk92ZXJsYXksXG4gICAgICAgIGFscGhhOiAwLjA2LFxuICAgICAgICBkdXJhdGlvbjogNDUwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDIsXG4gICAgICAgIGVhc2U6ICdTaW5lLkluT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuY3JpbXNvbk92ZXJsYXk/LnNldEFscGhhKDApO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgc3RlcFZpc3VhbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuICAgIHRoaXMuZ2VhckltcHVsc2UgKj0gTWF0aC5leHAoLWR0ICogMy4yKTtcblxuICAgIGlmICh0aGlzLmxvY2tkb3duVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmxvY2tkb3duVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmxvY2tkb3duVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5sb2NrRGlhbCkge1xuICAgICAgICB0aGlzLmxvY2tEaWFsLmFuZ2xlICs9IChNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDQyKSAqIDE0MCkgKiBkdDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmxvY2tkb3duVGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5sb2NrRGlhbD8uY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICAgICAgZy5zcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jcmltc29uT3ZlcmxheT8uc2V0QWxwaGEoMCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmxvY2tEaWFsKSB7XG4gICAgICBjb25zdCBkaWZmID0gdGhpcy5sb2NrVGFyZ2V0QW5nbGUgLSB0aGlzLmxvY2tEaWFsLmFuZ2xlO1xuICAgICAgdGhpcy5sb2NrRGlhbC5hbmdsZSArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiA4KTtcbiAgICB9XG5cbiAgICBjb25zdCBib29zdCA9IDEgKyBNYXRoLmFicyh0aGlzLmdlYXJJbXB1bHNlKSAqIDIuMjtcbiAgICBjb25zdCBkaXIgPSB0aGlzLmxvY2tkb3duVGltZXIgPiAwID8gTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiAyOCkgOiAxO1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICBnLnNwcml0ZS5hbmdsZSArPSBnLmJhc2VTcGVlZCAqIDI4ICogYm9vc3QgKiBkaXIgKiBkdDtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBWaXN1YWxzKGR0KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNTWixXQUFTLElBQUksR0FBVyxHQUFtQjtBQUNoRCxRQUFJLElBQUksS0FBSyxJQUFJLEVBQUcsUUFBTztBQUMzQixRQUFJLFNBQVM7QUFDYixhQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSyxXQUFVLElBQUk7QUFDMUMsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLElBQUksR0FBVyxHQUFtQjtBQUNoRCxRQUFJLElBQUksS0FBSyxJQUFJLEVBQUcsUUFBTztBQUMzQixVQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQzNCLFFBQUksTUFBTTtBQUNWLFFBQUksTUFBTTtBQUNWLGFBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQzNCLGFBQU8sSUFBSSxJQUFJO0FBQ2YsYUFBTztBQUFBLElBQ1Q7QUFDQSxXQUFPLEtBQUssTUFBTSxNQUFNLEdBQUc7QUFBQSxFQUM3QjtBQUVPLFdBQVMsSUFBSSxHQUFXLEdBQW1CO0FBQ2hELFFBQUksSUFBSSxLQUFLLElBQUksS0FBSyxNQUFNLENBQUMsQ0FBQztBQUM5QixRQUFJLElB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QUFvQixLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sb0JBQW9CLEVBQUU7QUFBQSxRQUM5RTtBQUNBLGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssR0FBRyxxQkFBcUIsS0FBSyxPQUFPLEVBQUU7QUFBQSxNQUM3QztBQUNBLFdBQUssUUFBUSxzQkFBc0IsQ0FBQyxXQUFXLEtBQUssS0FBSyxNQUFNLENBQUM7QUFBQSxJQUNsRTtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxRQUFJLHNCQUFzQjtBQUFBLEVBQzVCO0FBRUEsTUFBSSxTQUFTLGVBQWUsV0FBVztBQUNyQyxhQUFTLGlCQUFpQixvQkFBb0IsTUFBTSxLQUFLLEtBQUssQ0FBQztBQUFBLEVBQ2pFLE9BQU87QUFDTCxTQUFLLEtBQUs7QUFBQSxFQUNaOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
