(() => {
  // src/data/polygons.ts
  var TILE_EDGE_LENGTH = 78;
  var TILE_DEFS = {
    triangle: {
      id: "triangle",
      name: "Equilateral Triangle",
      shortName: "Triangle",
      sides: 3,
      isRegular: true,
      interiorAngles: [60],
      exteriorAngle: 120,
      interiorSum: 180,
      texture: "turquoise",
      accentColor: "#3fd2d6",
      unlockedByDefault: true,
      insight: "A triangle is the irreducible building block of all polygons: 1 triangle = 180\xB0 interior sum, so each corner is 60\xB0 (six meet cleanly at 360\xB0).",
      forgePrestige: 40
    },
    square: {
      id: "square",
      name: "Marble Square",
      shortName: "Square",
      sides: 4,
      isRegular: true,
      interiorAngles: [90],
      exteriorAngle: 90,
      interiorSum: 360,
      texture: "ivory",
      accentColor: "#f7f3e8",
      unlockedByDefault: true,
      insight: "One diagonal splits a square into 2 triangles: (4 \u2212 2) \xD7 180\xB0 = 360\xB0. Divided by 4 equal corners, each interior angle is 90\xB0.",
      forgePrestige: 50
    },
    hexagon: {
      id: "hexagon",
      name: "Regular Hexagon",
      shortName: "Hexagon",
      sides: 6,
      isRegular: true,
      interiorAngles: [120],
      exteriorAngle: 60,
      interiorSum: 720,
      texture: "cobalt",
      accentColor: "#5ea0ff",
      unlockedByDefault: false,
      insight: "Three diagonals divide a hexagon into 4 triangles: (6 \u2212 2) \xD7 180\xB0 = 720\xB0. Each interior angle is 120\xB0, so 3 hexagons seal a 360\xB0 hub!",
      forgePrestige: 80
    },
    octagon: {
      id: "octagon",
      name: "Regular Octagon",
      shortName: "Octagon",
      sides: 8,
      isRegular: true,
      interiorAngles: [135],
      exteriorAngle: 45,
      interiorSum: 1080,
      texture: "ivory",
      accentColor: "#e8dcc0",
      unlockedByDefault: false,
      insight: "Five diagonals form 6 triangles: (8 \u2212 2) \xD7 180\xB0 = 1080\xB0, giving 135\xB0 per corner. Two octagons (270\xB0) + one square (90\xB0) = 360\xB0!",
      forgePrestige: 100
    },
    pentagon: {
      id: "pentagon",
      name: "Regular Pentagon",
      shortName: "Pentagon",
      sides: 5,
      isRegular: true,
      interiorAngles: [108],
      exteriorAngle: 72,
      interiorSum: 540,
      texture: "cobalt",
      accentColor: "#7b8cff",
      unlockedByDefault: false,
      insight: "Two diagonals form 3 triangles: (5 \u2212 2) \xD7 180\xB0 = 540\xB0, so each corner is 108\xB0. Three pentagons make 324\xB0 \u2014 leaving a 36\xB0 gap!",
      forgePrestige: 90
    },
    rhombus36: {
      id: "rhombus36",
      name: "Palace Rhombus",
      shortName: "Rhombus",
      sides: 4,
      isRegular: false,
      interiorAngles: [36, 144],
      exteriorAngle: 90,
      interiorSum: 360,
      texture: "turquoise",
      accentColor: "#4be8dc",
      unlockedByDefault: false,
      insight: "An irregular 4-gon still sums to (4 \u2212 2) \xD7 180\xB0 = 360\xB0, with opposite pairs of 36\xB0 and 144\xB0. Its 36\xB0 tip seals the famous three-pentagon gap! Press Rotate to flip 36\xB0 / 144\xB0.",
      forgePrestige: 100
    },
    dodecagon: {
      id: "dodecagon",
      name: "Regular Dodecagon",
      shortName: "Dodecagon",
      sides: 12,
      isRegular: true,
      interiorAngles: [150],
      exteriorAngle: 30,
      interiorSum: 1800,
      texture: "ivory",
      accentColor: "#f5d061",
      unlockedByDefault: false,
      insight: "Nine diagonals form 10 triangles: (12 \u2212 2) \xD7 180\xB0 = 1800\xB0, giving 150\xB0 corners. Pairs famously with Triangles (150+150+60) or Hexagons & Squares (150+120+90)!",
      forgePrestige: 130
    }
  };
  var TILE_ORDER = [
    "triangle",
    "square",
    "hexagon",
    "octagon",
    "pentagon",
    "rhombus36",
    "dodecagon"
  ];
  var COMMISSIONS = [
    {
      id: "courtyard_of_sixes",
      index: 0,
      roman: "I",
      name: "Courtyard of Sixes",
      goalText: "Seal the central fountain hub to 360\xB0",
      description: "Begin your craft! Snap Triangles (60\xB0) and Squares (90\xB0) \u2014 or open the Angle Forge to unlock the 120\xB0 Hexagon \u2014 until the hub sums to 360\xB0.",
      recommendedPolygons: ["hexagon"],
      completionPrestige: 150,
      goldenReward: 2,
      hubs: [
        {
          id: "hub_c1_center",
          label: "Central Hub",
          x: 0,
          y: 0,
          baseAngleDeg: -90,
          hint: "Try 6\xD760\xB0, 4\xD790\xB0, or 3\xD7120\xB0"
        }
      ]
    },
    {
      id: "hall_of_stars",
      index: 1,
      roman: "II",
      name: "Hall of Stars",
      goalText: "Seal both royal hubs using mixed polygons",
      description: "Combine Hexagons (120\xB0), Squares (90\xB0), and Triangles (60\xB0) to craft classic semi-regular mosaics across two courtyard medallions.",
      recommendedPolygons: ["hexagon"],
      completionPrestige: 220,
      goldenReward: 2,
      hubs: [
        {
          id: "hub_c2_left",
          label: "West Star",
          x: -195,
          y: 0,
          baseAngleDeg: -90,
          hint: "Starter 120\xB0 Hexagon placed",
          starterTiles: [{ type: "hexagon" }]
        },
        {
          id: "hub_c2_right",
          label: "East Star",
          x: 195,
          y: 0,
          baseAngleDeg: -90,
          hint: "Try 90\xB0 + 90\xB0 + 60\xB0 + 60\xB0 + 60\xB0",
          starterTiles: [{ type: "square" }]
        }
      ]
    },
    {
      id: "octagonal_fountain",
      index: 2,
      roman: "III",
      name: "Octagonal Fountain",
      goalText: "Forge the 135\xB0 Octagon & seal both fountain basins",
      description: "Two 135\xB0 Octagons leave a crisp 90\xB0 gap. Forge the Octagon in the Angle Forge and lock it with a Marble Square (4.8.8 tessellation)!",
      recommendedPolygons: ["octagon"],
      completionPrestige: 280,
      goldenReward: 2,
      hubs: [
        {
          id: "hub_c3_left",
          label: "North Basin",
          x: -205,
          y: 0,
          baseAngleDeg: -135,
          hint: "135\xB0 + 135\xB0 + 90\xB0 = 360\xB0"
        },
        {
          id: "hub_c3_right",
          label: "South Basin",
          x: 205,
          y: 0,
          baseAngleDeg: -90,
          hint: "Mix Octagons, Squares, or Triangles",
          starterTiles: [{ type: "square" }]
        }
      ]
    },
    {
      id: "pentagons_riddle",
      index: 3,
      roman: "IV",
      name: "Pentagon's Riddle",
      goalText: "Forge Pentagon (108\xB0) & Palace Rhombus (36\xB0/144\xB0)",
      description: "Three Pentagons total 324\xB0 \u2014 leaving a glowing 36\xB0 crack! Forge the irregular Palace Rhombus to bridge the 36\xB0 gap and create an Islamic star mosaic.",
      recommendedPolygons: ["pentagon", "rhombus36"],
      completionPrestige: 340,
      goldenReward: 3,
      hubs: [
        {
          id: "hub_c4_left",
          label: "Pentagon Seal",
          x: -205,
          y: 0,
          baseAngleDeg: -90,
          hint: "3\xD7108\xB0 + 36\xB0 Rhombus = 360\xB0",
          starterTiles: [{ type: "pentagon" }, { type: "pentagon" }]
        },
        {
          id: "hub_c4_right",
          label: "Star Rosette",
          x: 205,
          y: 0,
          baseAngleDeg: -90,
          hint: "Rotate Rhombus for 144\xB0 or 36\xB0!"
        }
      ]
    },
    {
      id: "archimedean_hall",
      index: 4,
      roman: "V",
      name: "Archimedean Hall",
      goalText: "Forge the 150\xB0 Dodecagon & seal all 3 hubs",
      description: "The crown jewel of Renaissance geometry: pair the 150\xB0 Dodecagon with Triangles (3.12.12) and with Hexagons + Squares (4.6.12).",
      recommendedPolygons: ["dodecagon"],
      completionPrestige: 420,
      goldenReward: 3,
      hubs: [
        {
          id: "hub_c5_left",
          label: "Dodecagon West",
          x: -260,
          y: 35,
          baseAngleDeg: -90,
          hint: "150\xB0 + 150\xB0 + 60\xB0 = 360\xB0"
        },
        {
          id: "hub_c5_center",
          label: "Grand Axis",
          x: 0,
          y: -75,
          baseAngleDeg: -90,
          hint: "150\xB0 + 120\xB0 + 90\xB0 = 360\xB0"
        },
        {
          id: "hub_c5_right",
          label: "Dodecagon East",
          x: 260,
          y: 35,
          baseAngleDeg: -90,
          hint: "Any 360\xB0 combination!"
        }
      ]
    },
    {
      id: "imperial_sanctuary",
      index: 5,
      roman: "VI",
      name: "Imperial Sanctuary",
      goalText: "Seal 3 master hubs (each using 3+ tile types)",
      description: "Your magnum opus! Use at least three different polygon types around each hub, and weave in Golden Marble Tiles for double Prestige.",
      recommendedPolygons: ["hexagon", "octagon", "dodecagon", "rhombus36"],
      completionPrestige: 550,
      goldenReward: 4,
      hubs: [
        {
          id: "hub_c6_left",
          label: "Cobalt Pavilion",
          x: -260,
          y: 45,
          baseAngleDeg: -90,
          minDistinctTypes: 3,
          hint: "Use 3+ distinct shapes (e.g. 150+120+90)"
        },
        {
          id: "hub_c6_top",
          label: "Sun Dome",
          x: 0,
          y: -85,
          baseAngleDeg: -90,
          minDistinctTypes: 3,
          hint: "Use 3+ distinct shapes (e.g. 120+90+90+60)"
        },
        {
          id: "hub_c6_right",
          label: "Ivory Pavilion",
          x: 260,
          y: 45,
          baseAngleDeg: -90,
          minDistinctTypes: 3,
          hint: "Use 3+ distinct shapes"
        }
      ]
    }
  ];
  function getRankTitle(prestige) {
    if (prestige >= 1800) return "Grand Tilewright";
    if (prestige >= 1100) return "Archimedean Master";
    if (prestige >= 600) return "Royal Artisan";
    if (prestige >= 200) return "Guild Mason";
    return "Apprentice";
  }
  function computeTileVertices(hx, hy, type, startAngleDeg, cornerIndex, edgeLen = TILE_EDGE_LENGTH) {
    const def = TILE_DEFS[type];
    const startRad = startAngleDeg * Math.PI / 180;
    if (!def.isRegular && type === "rhombus36") {
      const thetaDeg = cornerIndex % 2 === 0 ? 36 : 144;
      const thetaRad = thetaDeg * Math.PI / 180;
      const p0 = { x: hx, y: hy };
      const p1 = { x: hx + Math.cos(startRad) * edgeLen, y: hy + Math.sin(startRad) * edgeLen };
      const p3 = {
        x: hx + Math.cos(startRad + thetaRad) * edgeLen,
        y: hy + Math.sin(startRad + thetaRad) * edgeLen
      };
      const p2 = { x: p1.x + (p3.x - hx), y: p1.y + (p3.y - hy) };
      return [p0, p1, p2, p3];
    }
    const n = def.sides;
    const extRad = 2 * Math.PI / n;
    const len = n >= 12 ? edgeLen * 0.62 : n >= 8 ? edgeLen * 0.78 : edgeLen;
    const pts = [{ x: hx, y: hy }];
    let cx = hx;
    let cy = hy;
    let dir = startRad;
    for (let i = 0; i < n - 1; i++) {
      cx += Math.cos(dir) * len;
      cy += Math.sin(dir) * len;
      pts.push({ x: cx, y: cy });
      dir += extRad;
    }
    return pts;
  }
  function computeCentroid(pts) {
    let x = 0;
    let y = 0;
    for (const p of pts) {
      x += p.x;
      y += p.y;
    }
    return { x: x / pts.length, y: y / pts.length };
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

  // src/systems/audio.ts
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "tilewright_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/palace_theme.mp3",
        snap: "assets/audio/snap.wav",
        triangulate: "assets/audio/triangulate.wav",
        lock360: "assets/audio/lock360.wav",
        warn_crack: "assets/audio/warn_crack.wav",
        warn_overlap: "assets/audio/warn_overlap.wav",
        gold_fanfare: "assets/audio/gold_fanfare.wav",
        rotate: "assets/audio/rotate.wav",
        click: "assets/audio/click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(sfx, opts) {
      this.manager.unlock();
      this.manager.playSfx(sfx, {
        volume: opts?.volume ?? 0.85,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.03
      });
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/systems/forgeRenderer.ts
  var AngleForgeRenderer = class {
    canvas;
    ctx;
    currentTile = "hexagon";
    vertices = [];
    connectedTargets = /* @__PURE__ */ new Set();
    hoverVertexIdx = null;
    completed = false;
    pulseTime = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize Angle Forge 2D context");
      this.ctx = ctx;
      this.setPolygon("hexagon", false);
    }
    setPolygon(tileId, alreadyForged) {
      this.currentTile = tileId;
      this.connectedTargets.clear();
      this.hoverVertexIdx = null;
      this.completed = alreadyForged;
      const def = TILE_DEFS[tileId];
      const w = this.canvas.width;
      const h = this.canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const radius = Math.min(w, h) * 0.35;
      this.vertices = [];
      if (tileId === "rhombus36") {
        const halfAngle = 18 * Math.PI / 180;
        const side = radius * 1.15;
        const dx = Math.cos(halfAngle) * side;
        const dy = Math.sin(halfAngle) * side;
        const rawPts = [
          { x: cx - dx, y: cy },
          // 0: anchor (36° acute)
          { x: cx, y: cy - dy },
          // 1: top (144° obtuse)
          { x: cx + dx, y: cy },
          // 2: right (36° acute, target!)
          { x: cx, y: cy + dy }
          // 3: bottom (144° obtuse)
        ];
        for (let i = 0; i < 4; i++) {
          const isTarget = i === 2;
          if (alreadyForged && isTarget) this.connectedTargets.add(i);
          this.vertices.push({
            index: i,
            x: rawPts[i].x,
            y: rawPts[i].y,
            isAnchor: i === 0,
            isTarget,
            connected: alreadyForged && isTarget
          });
        }
        return;
      }
      const n = def.sides;
      const startAngle = -Math.PI * 0.5 - Math.PI / n;
      for (let i = 0; i < n; i++) {
        const a = startAngle + i * Math.PI * 2 / n;
        const isTarget = i >= 2 && i <= n - 2;
        if (alreadyForged && isTarget) {
          this.connectedTargets.add(i);
        }
        this.vertices.push({
          index: i,
          x: cx + Math.cos(a) * radius,
          y: cy + Math.sin(a) * radius,
          isAnchor: i === 0,
          isTarget,
          connected: alreadyForged && isTarget
        });
      }
      if (n === 3) {
        this.completed = true;
      }
    }
    getTileId() {
      return this.currentTile;
    }
    getRequiredDiagonals() {
      return Math.max(0, TILE_DEFS[this.currentTile].sides - 3);
    }
    getConnectedCount() {
      return this.connectedTargets.size;
    }
    getTrianglesFormed() {
      const req = this.getRequiredDiagonals();
      if (req === 0) return 1;
      return 1 + this.connectedTargets.size;
    }
    isComplete() {
      return this.completed || this.connectedTargets.size >= this.getRequiredDiagonals();
    }
    resetDiagonals() {
      this.connectedTargets.clear();
      for (const v of this.vertices) v.connected = false;
      this.completed = TILE_DEFS[this.currentTile].sides === 3;
    }
    toCanvasCoords(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) / rect.width * this.canvas.width,
        y: (clientY - rect.top) / rect.height * this.canvas.height
      };
    }
    handlePointerMove(clientX, clientY) {
      const pt = this.toCanvasCoords(clientX, clientY);
      this.hoverVertexIdx = null;
      for (const v of this.vertices) {
        if (!v.isTarget || v.connected) continue;
        if (Math.hypot(pt.x - v.x, pt.y - v.y) <= 26) {
          this.hoverVertexIdx = v.index;
          break;
        }
      }
    }
    /**
     * Attempts to draw a diagonal from the anchor vertex to a clicked target vertex.
     * Returns { added: boolean, justCompleted: boolean }.
     */
    handlePointerDown(clientX, clientY) {
      const pt = this.toCanvasCoords(clientX, clientY);
      for (const v of this.vertices) {
        if (!v.isTarget || v.connected) continue;
        if (Math.hypot(pt.x - v.x, pt.y - v.y) <= 28) {
          v.connected = true;
          this.connectedTargets.add(v.index);
          const nowDone = this.connectedTargets.size >= this.getRequiredDiagonals();
          const justCompleted = nowDone && !this.completed;
          if (nowDone) this.completed = true;
          return { added: true, justCompleted };
        }
      }
      return { added: false, justCompleted: false };
    }
    render(dt) {
      this.pulseTime += dt;
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const def = TILE_DEFS[this.currentTile];
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.52;
      ctx.save();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (this.vertices.length < 3) return;
      const anchor = this.vertices[0];
      const sortedTargets = [1, ...Array.from(this.connectedTargets).sort((a, b) => a - b), this.vertices.length - 1];
      for (let i = 0; i < sortedTargets.length - 1; i++) {
        const vA = this.vertices[sortedTargets[i]];
        const vB = this.vertices[sortedTargets[i + 1]];
        const isCompleteTri = sortedTargets[i + 1] - sortedTargets[i] === 1;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y);
        ctx.lineTo(vA.x, vA.y);
        ctx.lineTo(vB.x, vB.y);
        ctx.closePath();
        ctx.fillStyle = isCompleteTri ? i % 2 === 0 ? "rgba(212, 175, 55, 0.22)" : "rgba(63, 210, 214, 0.2)" : "rgba(22, 50, 102, 0.38)";
        ctx.fill();
        if (isCompleteTri) {
          const tx = (anchor.x + vA.x + vB.x) / 3;
          const ty = (anchor.y + vA.y + vB.y) / 3;
          ctx.font = "700 13px Spectral, Georgia, serif";
          ctx.fillStyle = "#ffe58f";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("180\xB0", tx, ty);
        }
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.vertices[0].x, this.vertices[0].y);
      for (let i = 1; i < this.vertices.length; i++) {
        ctx.lineTo(this.vertices[i].x, this.vertices[i].y);
      }
      ctx.closePath();
      ctx.strokeStyle = this.isComplete() ? "#ffe58f" : "#d4af37";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
      if (this.isComplete() && def.isRegular && this.vertices.length >= 3) {
        const v0 = this.vertices[0];
        const v1 = this.vertices[1];
        const v2 = this.vertices[2];
        const extDir = Math.atan2(v1.y - v0.y, v1.x - v0.x);
        const nextDir = Math.atan2(v2.y - v1.y, v2.x - v1.x);
        ctx.save();
        ctx.strokeStyle = "rgba(63, 210, 214, 0.7)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(v1.x, v1.y);
        ctx.lineTo(v1.x + Math.cos(extDir) * 44, v1.y + Math.sin(extDir) * 44);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(v1.x, v1.y, 22, extDir, nextDir);
        ctx.strokeStyle = "#3fd2d6";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        const midExt = (extDir + nextDir) * 0.5;
        ctx.font = "700 11px Spectral, Georgia, serif";
        ctx.fillStyle = "#3fd2d6";
        ctx.textAlign = "center";
        ctx.fillText(
          `ext ${def.exteriorAngle}\xB0`,
          v1.x + Math.cos(midExt) * 42,
          v1.y + Math.sin(midExt) * 42
        );
        ctx.restore();
      }
      ctx.save();
      for (const targetIdx of this.connectedTargets) {
        const tv = this.vertices[targetIdx];
        ctx.strokeStyle = "#f5d061";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y);
        ctx.lineTo(tv.x, tv.y);
        ctx.stroke();
      }
      ctx.restore();
      if (this.hoverVertexIdx !== null) {
        const hv = this.vertices[this.hoverVertexIdx];
        ctx.save();
        ctx.strokeStyle = "rgba(255, 229, 143, 0.75)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y);
        ctx.lineTo(hv.x, hv.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 4.5);
      for (const v of this.vertices) {
        ctx.save();
        if (v.isAnchor) {
          ctx.beginPath();
          ctx.arc(v.x, v.y, 11, 0, Math.PI * 2);
          ctx.fillStyle = "#f5d061";
          ctx.fill();
          ctx.strokeStyle = "#fff6cc";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = "#0b1830";
          ctx.font = "700 11px Spectral, Georgia, serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("A", v.x, v.y + 0.5);
        } else if (v.isTarget && !v.connected) {
          const ringR = 13 + pulse * 4;
          ctx.beginPath();
          ctx.arc(v.x, v.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = this.hoverVertexIdx === v.index ? "#ffe58f" : `rgba(63, 210, 214, ${(0.45 + pulse * 0.45).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(v.x, v.y, 8, 0, Math.PI * 2);
          ctx.fillStyle = this.hoverVertexIdx === v.index ? "#f5d061" : "#3fd2d6";
          ctx.fill();
          ctx.strokeStyle = "#0b1830";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(v.x, v.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = v.connected ? "#f5d061" : "#d4af37";
          ctx.fill();
          ctx.strokeStyle = "#0b1830";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  // src/systems/renderer.ts
  var MosaicRenderer = class {
    canvas;
    ctx;
    dpr = 1;
    width = 1280;
    height = 720;
    textures = {
      floor: null,
      marble: { ivory: null, cobalt: null, turquoise: null, gold: null },
      patterns: {
        floor: null,
        marble: { ivory: null, cobalt: null, turquoise: null, gold: null }
      }
    };
    dustMotes = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D canvas context");
      this.ctx = ctx;
      for (let i = 0; i < 42; i++) {
        this.dustMotes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1 + Math.random() * 2.1,
          speed: 8e-3 + Math.random() * 0.015,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.resize();
      this.loadTextures();
    }
    loadImage(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }
    async loadTextures() {
      const [floor, ivory, cobalt, turquoise, gold] = await Promise.all([
        this.loadImage("assets/textures/palace_floor.png"),
        this.loadImage("assets/textures/marble_ivory.png"),
        this.loadImage("assets/textures/marble_cobalt.png"),
        this.loadImage("assets/textures/marble_turquoise.png"),
        this.loadImage("assets/textures/marble_gold.png")
      ]);
      this.textures.floor = floor;
      this.textures.marble = { ivory, cobalt, turquoise, gold };
      if (floor) this.textures.patterns.floor = this.ctx.createPattern(floor, "repeat");
      if (ivory) this.textures.patterns.marble.ivory = this.ctx.createPattern(ivory, "repeat");
      if (cobalt) this.textures.patterns.marble.cobalt = this.ctx.createPattern(cobalt, "repeat");
      if (turquoise) this.textures.patterns.marble.turquoise = this.ctx.createPattern(turquoise, "repeat");
      if (gold) this.textures.patterns.marble.gold = this.ctx.createPattern(gold, "repeat");
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    getSize() {
      return { width: this.width, height: this.height };
    }
    screenToWorld(sx, sy, cam) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.42;
      return {
        x: (sx - cx) / cam.zoom + cam.x,
        y: (sy - cy) / cam.zoom + cam.y
      };
    }
    worldToScreen(wx, wy, cam) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.42;
      return {
        x: (wx - cam.x) * cam.zoom + cx,
        y: (wy - cam.y) * cam.zoom + cy
      };
    }
    render(time, cam, hubs, activeHubId, hoverPreview, particles, shockwaves, isTitleBackdrop) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.fillStyle = "#0b1a36";
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.42;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);
      this.drawFloorPattern(ctx, cam, w, h);
      this.drawArchitecturalGuides(ctx, hubs, time);
      if (isTitleBackdrop) {
        this.drawTitleShowcaseMosaic(ctx, time);
      } else {
        for (const hub of hubs) {
          this.drawHubFloorMedallion(ctx, hub, hub.id === activeHubId, time);
        }
        for (const hub of hubs) {
          for (const tile of hub.tiles) {
            this.drawPlacedTile(ctx, hub, tile, time);
          }
        }
        if (hoverPreview) {
          const hub = hubs.find((item) => item.id === hoverPreview.hubId);
          if (hub) {
            this.drawHoverPreview(ctx, hub, hoverPreview, time);
          }
        }
        for (const hub of hubs) {
          this.drawHubValidationOverlay(ctx, hub, hub.id === activeHubId, time);
        }
      }
      this.drawShockwaves(ctx, shockwaves);
      this.drawParticles(ctx, particles);
      ctx.restore();
      this.drawScreenAtmosphere(ctx, w, h, time);
      ctx.restore();
    }
    drawFloorPattern(ctx, cam, w, h) {
      const halfW = w / cam.zoom * 0.7 + 400;
      const halfH = h / cam.zoom * 0.7 + 400;
      const left = cam.x - halfW;
      const top = cam.y - halfH;
      if (this.textures.patterns.floor) {
        ctx.save();
        ctx.scale(0.5, 0.5);
        ctx.fillStyle = this.textures.patterns.floor;
        ctx.globalAlpha = 0.52;
        ctx.fillRect(left * 2, top * 2, halfW * 4, halfH * 4);
        ctx.restore();
      }
      const grad = ctx.createRadialGradient(0, 0, 40, 0, 0, 680);
      grad.addColorStop(0, "rgba(38, 82, 158, 0.24)");
      grad.addColorStop(0.55, "rgba(15, 35, 71, 0.08)");
      grad.addColorStop(1, "rgba(5, 12, 26, 0.52)");
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, halfW * 2, halfH * 2);
    }
    drawArchitecturalGuides(ctx, hubs, time) {
      ctx.save();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.14)";
      ctx.lineWidth = 1.2;
      if (hubs.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < hubs.length; i++) {
          for (let j = i + 1; j < hubs.length; j++) {
            ctx.moveTo(hubs[i].x, hubs[i].y);
            ctx.lineTo(hubs[j].x, hubs[j].y);
          }
        }
        ctx.setLineDash([6, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const pulse = 0.12 + 0.04 * Math.sin(time * 1.1);
      ctx.strokeStyle = `rgba(212, 175, 55, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 380, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 392, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawHubFloorMedallion(ctx, hub, isActive, time) {
      ctx.save();
      ctx.translate(hub.x, hub.y);
      const r = 112;
      ctx.strokeStyle = isActive ? "rgba(245, 208, 97, 0.32)" : "rgba(212, 175, 55, 0.18)";
      ctx.lineWidth = isActive ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        const inner = i % 3 === 0 ? r - 10 : r - 5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      if (isActive && hub.status !== "locked") {
        const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 68);
        const a = 0.16 + 0.06 * Math.sin(time * 3);
        g.addColorStop(0, `rgba(245, 208, 97, ${a.toFixed(3)})`);
        g.addColorStop(1, "rgba(245, 208, 97, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawPlacedTile(ctx, hub, tile, time, showLabel = true) {
      const def = TILE_DEFS[tile.type];
      const pts = computeTileVertices(hub.x, hub.y, tile.type, tile.startAngleDeg, tile.cornerIndex);
      const age = Math.max(0, time - tile.placedAt);
      const settle = age < 0.22 ? 0.88 + 0.12 * (1 - Math.pow(1 - age / 0.22, 3)) : 1;
      ctx.save();
      if (settle < 1) {
        ctx.translate(hub.x, hub.y);
        ctx.scale(settle, settle);
        ctx.translate(-hub.x, -hub.y);
      }
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
      ctx.save();
      ctx.shadowColor = "rgba(4, 10, 24, 0.55)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      const texKey = tile.isGolden ? "gold" : def.texture;
      const pattern = this.textures.patterns.marble[texKey];
      if (pattern) {
        ctx.save();
        ctx.clip();
        ctx.scale(0.32, 0.32);
        ctx.fillStyle = pattern;
        ctx.fillRect(-4e3, -4e3, 8e3, 8e3);
        ctx.restore();
      } else {
        ctx.fillStyle = tile.isGolden ? "#e5bf4b" : def.accentColor;
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.clip();
      if (tile.isGolden) {
        const shimmer = 0.14 + 0.08 * Math.sin(time * 2.8 + tile.startAngleDeg * 0.05);
        ctx.fillStyle = `rgba(245, 208, 97, ${shimmer.toFixed(3)})`;
        ctx.fill();
      } else if (def.texture === "cobalt") {
        ctx.fillStyle = "rgba(18, 44, 96, 0.22)";
        ctx.fill();
      } else if (def.texture === "turquoise") {
        ctx.fillStyle = "rgba(20, 118, 134, 0.18)";
        ctx.fill();
      }
      const centroid = computeCentroid(pts);
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const ix = centroid.x + (pts[i].x - centroid.x) * 0.82;
        const iy = centroid.y + (pts[i].y - centroid.y) * 0.82;
        if (i === 0) ctx.moveTo(ix, iy);
        else ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.strokeStyle = tile.isGolden ? "rgba(255, 244, 190, 0.72)" : "rgba(212, 175, 55, 0.42)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      const startRad = tile.startAngleDeg * Math.PI / 180;
      const endRad = (tile.startAngleDeg + tile.angleDeg) * Math.PI / 180;
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.arc(hub.x, hub.y, 32, startRad, endRad);
      ctx.closePath();
      ctx.fillStyle = tile.isGolden ? "rgba(245, 208, 97, 0.34)" : "rgba(212, 175, 55, 0.24)";
      ctx.fill();
      ctx.strokeStyle = tile.isGolden ? "#fff2b2" : "#f5d061";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, 32, startRad, endRad);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
      ctx.strokeStyle = tile.isGolden ? "#ffe994" : "#d4af37";
      ctx.lineWidth = tile.isGolden ? 2.6 : 2;
      ctx.stroke();
      if (showLabel) {
        const midRad = (tile.startAngleDeg + tile.angleDeg * 0.5) * Math.PI / 180;
        const labelDist = tile.angleDeg <= 45 ? 54 : 44;
        const lx = hub.x + Math.cos(midRad) * labelDist;
        const ly = hub.y + Math.sin(midRad) * labelDist;
        ctx.save();
        ctx.font = "700 13px Spectral, Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const text = tile.isGolden ? `${tile.angleDeg}\xB0 \u2726` : `${tile.angleDeg}\xB0`;
        const metrics = ctx.measureText(text);
        const padW = metrics.width + 10;
        ctx.fillStyle = "rgba(11, 24, 48, 0.78)";
        this.roundRect(ctx, lx - padW / 2, ly - 10, padW, 20, 6);
        ctx.fill();
        ctx.fillStyle = tile.isGolden ? "#ffe58f" : "#f7f3e8";
        ctx.fillText(text, lx, ly + 0.5);
        ctx.restore();
      }
      ctx.restore();
    }
    drawHoverPreview(ctx, hub, preview, time) {
      const pts = computeTileVertices(
        hub.x,
        hub.y,
        preview.type,
        preview.startAngleDeg,
        preview.cornerIndex
      );
      const willLock = Math.abs(preview.projectedSum - 360) < 0.01;
      const willOverlap = preview.projectedSum > 360.01;
      const pulse = 0.45 + 0.2 * Math.sin(time * 5);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
      if (willLock) {
        ctx.fillStyle = `rgba(245, 208, 97, ${(0.28 + pulse * 0.15).toFixed(3)})`;
        ctx.strokeStyle = "#ffe58f";
      } else if (willOverlap) {
        ctx.fillStyle = `rgba(255, 92, 108, ${(0.22 + pulse * 0.12).toFixed(3)})`;
        ctx.strokeStyle = "#ff6b7a";
      } else {
        ctx.fillStyle = preview.isGolden ? "rgba(245, 208, 97, 0.24)" : "rgba(63, 210, 214, 0.22)";
        ctx.strokeStyle = preview.isGolden ? "#f5d061" : "#5ce1e6";
      }
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      const c = computeCentroid(pts);
      ctx.font = "700 13px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const msg = willLock ? `+${preview.angleDeg}\xB0 \u2192 360\xB0 \u2713` : willOverlap ? `+${preview.angleDeg}\xB0 \u2192 ${preview.projectedSum}\xB0!` : `+${preview.angleDeg}\xB0 (${360 - preview.projectedSum}\xB0 left)`;
      const tw = ctx.measureText(msg).width + 14;
      ctx.fillStyle = "rgba(10, 22, 46, 0.9)";
      this.roundRect(ctx, c.x - tw / 2, c.y - 11, tw, 22, 6);
      ctx.fill();
      ctx.strokeStyle = willLock ? "#f5d061" : willOverlap ? "#ff5c6c" : "#3fd2d6";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = willLock ? "#ffe58f" : willOverlap ? "#ff8e99" : "#f7f3e8";
      ctx.fillText(msg, c.x, c.y + 0.5);
      ctx.restore();
    }
    drawHubValidationOverlay(ctx, hub, isActive, time) {
      ctx.save();
      const warnAge = time - hub.warnAt;
      let shakeX = 0;
      if (hub.status === "overlap" && warnAge >= 0 && warnAge < 0.35) {
        shakeX = Math.sin(warnAge * 55) * 4 * (1 - warnAge / 0.35);
      }
      ctx.translate(hub.x + shakeX, hub.y);
      if (hub.status === "gap" && hub.tiles.length > 0) {
        const last = hub.tiles[hub.tiles.length - 1];
        const gapStartDeg = last.startAngleDeg + last.angleDeg;
        const gapDeg = 360 - hub.sumDeg;
        const a0 = gapStartDeg * Math.PI / 180;
        const a1 = (gapStartDeg + gapDeg) * Math.PI / 180;
        const mid = (a0 + a1) * 0.5;
        const pulse = 0.55 + 0.35 * Math.sin(time * 4.2);
        const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 86);
        grad.addColorStop(0, `rgba(255, 190, 85, ${(0.55 * pulse).toFixed(3)})`);
        grad.addColorStop(0.6, `rgba(63, 210, 214, ${(0.28 * pulse).toFixed(3)})`);
        grad.addColorStop(1, "rgba(63, 210, 214, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 86, a0, a1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 208, 110, ${(0.75 * pulse).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(mid) * 16, Math.sin(mid) * 16);
        ctx.lineTo(Math.cos(mid) * 76, Math.sin(mid) * 76);
        ctx.stroke();
        ctx.strokeStyle = "#ffbe55";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 44, a0, a1);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (hub.status === "overlap") {
        const overDeg = hub.sumDeg - 360;
        const base = hub.baseAngleDeg * Math.PI / 180;
        const end = (hub.baseAngleDeg + Math.min(360, overDeg)) * Math.PI / 180;
        const pulse = 0.6 + 0.35 * Math.sin(time * 7);
        ctx.fillStyle = `rgba(255, 72, 92, ${(0.42 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 74, base, end);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ff5c6c";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, 46, base, end);
        ctx.stroke();
      }
      const hubRadius = hub.status === "locked" ? 18 : 15;
      if (hub.status === "locked") {
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 42);
        glow.addColorStop(0, "rgba(255, 232, 138, 0.85)");
        glow.addColorStop(0.5, "rgba(212, 175, 55, 0.32)");
        glow.addColorStop(1, "rgba(212, 175, 55, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
      ctx.fillStyle = hub.status === "locked" ? "#f5d061" : hub.status === "overlap" ? "#8c1d2c" : "#10244a";
      ctx.fill();
      ctx.lineWidth = isActive || hub.status === "locked" ? 2.6 : 1.8;
      ctx.strokeStyle = hub.status === "overlap" ? "#ff5c6c" : hub.status === "locked" ? "#fff6cc" : "#f5d061";
      ctx.stroke();
      ctx.fillStyle = hub.status === "locked" ? "#0b1830" : "#f5d061";
      ctx.font = "700 13px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(hub.status === "locked" ? "\u2713" : "\u2726", 0, 0.5);
      const pillY = 128;
      let statusText = `${hub.label} \xB7 0\xB0 / 360\xB0`;
      let borderColor = "rgba(212, 175, 55, 0.65)";
      let textColor = "#f7f3e8";
      if (hub.status === "locked") {
        const hasGold = hub.tiles.some((t) => t.isGolden);
        statusText = hasGold ? `360\xB0 SEALED \xB7 2\xD7 GOLD` : `360\xB0 SEALED \u2713`;
        borderColor = "#ffe58f";
        textColor = "#ffe58f";
      } else if (hub.status === "gap") {
        const rem = Math.round((360 - hub.sumDeg) * 10) / 10;
        statusText = `${Math.round(hub.sumDeg)}\xB0 / 360\xB0 \xB7 ${rem}\xB0 gap`;
        borderColor = "#ffbe55";
        textColor = "#ffd27d";
      } else if (hub.status === "overlap") {
        const over = Math.round((hub.sumDeg - 360) * 10) / 10;
        statusText = `${Math.round(hub.sumDeg)}\xB0 / 360\xB0 \xB7 ${over}\xB0 overlap!`;
        borderColor = "#ff5c6c";
        textColor = "#ff949f";
      }
      ctx.font = "700 13px Spectral, Georgia, serif";
      const pillW = Math.max(128, ctx.measureText(statusText).width + 20);
      ctx.fillStyle = "rgba(10, 22, 46, 0.9)";
      this.roundRect(ctx, -pillW / 2, pillY - 13, pillW, 26, 8);
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.fillText(statusText, 0, pillY + 0.5);
      if (hub.hint && hub.status !== "locked") {
        ctx.font = "400 12px Spectral, Georgia, serif";
        ctx.fillStyle = "rgba(214, 206, 184, 0.85)";
        ctx.fillText(hub.hint, 0, pillY + 23);
      }
      ctx.restore();
    }
    drawTitleShowcaseMosaic(ctx, time) {
      ctx.save();
      ctx.rotate(time * 0.045);
      const showcaseHub = {
        id: "showcase",
        label: "",
        x: 0,
        y: 0,
        baseAngleDeg: 0,
        tiles: [],
        sumDeg: 360,
        status: "locked",
        scored: true,
        lockedAt: 0,
        warnAt: -10
      };
      const ringSpecs = [
        { type: "hexagon", angle: 120, isGold: false },
        { type: "square", angle: 90, isGold: true },
        { type: "triangle", angle: 60, isGold: false },
        { type: "square", angle: 90, isGold: false }
      ];
      let curAngle = 0;
      for (let i = 0; i < ringSpecs.length; i++) {
        const s = ringSpecs[i];
        const tile = {
          id: `show_${i}`,
          type: s.type,
          cornerIndex: 0,
          startAngleDeg: curAngle,
          angleDeg: s.angle,
          isGolden: s.isGold,
          placedAt: -10
        };
        this.drawPlacedTile(ctx, showcaseHub, tile, time, false);
        curAngle += s.angle;
      }
      const satellites = [
        { x: -240, y: -120 },
        { x: 240, y: -120 },
        { x: -240, y: 140 },
        { x: 240, y: 140 }
      ];
      for (let sIdx = 0; sIdx < satellites.length; sIdx++) {
        const sat = satellites[sIdx];
        const satHub = { ...showcaseHub, x: sat.x, y: sat.y };
        for (let k = 0; k < 6; k++) {
          this.drawPlacedTile(
            ctx,
            satHub,
            {
              id: `sat_${sIdx}_${k}`,
              type: "triangle",
              cornerIndex: 0,
              startAngleDeg: k * 60 + sIdx * 15,
              angleDeg: 60,
              isGolden: k % 2 === 0,
              placedAt: -10
            },
            time,
            false
          );
        }
      }
      ctx.restore();
    }
    drawShockwaves(ctx, shockwaves) {
      for (const sw of shockwaves) {
        const t = 1 - sw.life / sw.maxLife;
        const r = sw.radius + (sw.maxRadius - sw.radius) * (1 - Math.pow(1 - t, 3));
        const alpha = Math.max(0, (1 - t) * 0.85);
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 3.5 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawParticles(ctx, particles) {
      for (const p of particles) {
        const alpha = Math.max(0, p.life / p.maxLife * p.alpha);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawScreenAtmosphere(ctx, w, h, time) {
      ctx.save();
      for (const m of this.dustMotes) {
        const x = (m.x + time * m.speed * 0.3) % 1 * w;
        const y = (m.y - time * m.speed + 10) % 1 * h;
        const alpha = 0.14 + 0.14 * Math.sin(time * 1.6 + m.phase);
        ctx.fillStyle = `rgba(245, 208, 97, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "tilewright_save_v1";
  var HIGH_SCORE_KEY = "high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    prestige: 0,
    unlockedPolygons: ["triangle", "square"],
    forgedPolygons: ["triangle"],
    completedCommissions: [],
    currentCommissionIndex: 0,
    goldenMarbleUnlocked: false,
    goldenMarbleCharges: 0
  };
  function sanitizeTileArray(arr, fallback) {
    if (!Array.isArray(arr)) return [...fallback];
    const valid = new Set(TILE_ORDER);
    const out = [];
    for (const item of arr) {
      if (typeof item === "string" && valid.has(item) && !out.includes(item)) {
        out.push(item);
      }
    }
    return out.length > 0 ? out : [...fallback];
  }
  async function loadGameSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const idx = Number.isFinite(raw.currentCommissionIndex) ? Math.max(0, Math.min(COMMISSIONS.length - 1, Math.floor(raw.currentCommissionIndex))) : 0;
    return {
      schemaVersion: 1,
      prestige: Number.isFinite(raw.prestige) && raw.prestige >= 0 ? Math.floor(raw.prestige) : 0,
      unlockedPolygons: sanitizeTileArray(raw.unlockedPolygons, DEFAULT_SAVE.unlockedPolygons),
      forgedPolygons: sanitizeTileArray(raw.forgedPolygons, DEFAULT_SAVE.forgedPolygons),
      completedCommissions: Array.isArray(raw.completedCommissions) ? raw.completedCommissions.filter((x) => typeof x === "string") : [],
      currentCommissionIndex: idx,
      goldenMarbleUnlocked: Boolean(raw.goldenMarbleUnlocked),
      goldenMarbleCharges: Number.isFinite(raw.goldenMarbleCharges) && raw.goldenMarbleCharges >= 0 ? Math.floor(raw.goldenMarbleCharges) : 0
    };
  }
  async function saveGameProgress(data) {
    await Promise.all([
      saveState(SAVE_KEY, data),
      saveState(HIGH_SCORE_KEY, data.prestige)
    ]);
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: snap.prestige
        };
      },
      { intervalMs: 12e3 }
    );
  }

  // src/main.ts
  var TilewrightGame = class {
    canvas;
    renderer;
    forgeCanvas;
    forgeRenderer;
    audio;
    save = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    screen = "title";
    paused = false;
    simTime = 0;
    lastRafMs = 0;
    rafId = 0;
    // Active commission & hubs
    currentCommission = COMMISSIONS[0];
    hubs = [];
    activeHubId = null;
    commissionCompletedThisVisit = false;
    // Tool & selection state
    selectedTile = "triangle";
    selectedCornerIndex = 0;
    rotationOffsetDeg = 0;
    goldMode = false;
    forgeOpen = false;
    commissionsOpen = false;
    victoryOpen = false;
    // Camera & pointer interaction
    camera = {
      x: 0,
      y: 0,
      zoom: 1,
      targetX: 0,
      targetY: 0,
      targetZoom: 1
    };
    pointerScreen = { x: -9999, y: -9999 };
    isDraggingPan = false;
    dragStart = { x: 0, y: 0, camX: 0, camY: 0, moved: false };
    hoveredHubId = null;
    // Visual effects
    particles = [];
    shockwaves = [];
    toastTimeout = null;
    // DOM elements
    elTitleOverlay;
    elHud;
    elCommissionIndex;
    elCommissionName;
    elCommissionGoal;
    elPrestigeValue;
    elHubsProgress;
    elRankValue;
    elTilePalette;
    elBtnGoldMode;
    elGoldCount;
    elForgeBadge;
    elToast;
    elControlHint;
    elBtnMute;
    elBtnTitleMute;
    // Modals
    elForgeModal;
    elForgeSelector;
    elForgePrompt;
    elForgePolyName;
    elForgePolyN;
    elMathTriangles;
    elMathSum;
    elMathInterior;
    elMathExterior;
    elForgeInsight;
    elBtnForgeComplete;
    elCommissionsModal;
    elCommissionsList;
    elVictoryModal;
    elVictoryTitle;
    elVictoryDesc;
    elVictoryPrestige;
    elVictoryReward;
    elBtnVictoryNext;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.forgeCanvas = document.getElementById("forge-canvas");
      this.renderer = new MosaicRenderer(this.canvas);
      this.forgeRenderer = new AngleForgeRenderer(this.forgeCanvas);
      this.audio = new GameAudio();
      this.bindDom();
      this.bindEvents();
      this.registerWindowHandle();
      this.init();
    }
    bindDom() {
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elHud = document.getElementById("hud");
      this.elCommissionIndex = document.getElementById("commission-index");
      this.elCommissionName = document.getElementById("commission-name");
      this.elCommissionGoal = document.getElementById("commission-goal");
      this.elPrestigeValue = document.getElementById("prestige-value");
      this.elHubsProgress = document.getElementById("hubs-progress");
      this.elRankValue = document.getElementById("rank-value");
      this.elTilePalette = document.getElementById("tile-palette");
      this.elBtnGoldMode = document.getElementById("btn-gold-mode");
      this.elGoldCount = document.getElementById("gold-count");
      this.elForgeBadge = document.getElementById("forge-badge");
      this.elToast = document.getElementById("toast-banner");
      this.elControlHint = document.getElementById("control-hint");
      this.elBtnMute = document.getElementById("btn-mute");
      this.elBtnTitleMute = document.getElementById("btn-title-mute");
      this.elForgeModal = document.getElementById("forge-modal");
      this.elForgeSelector = document.getElementById("forge-selector");
      this.elForgePrompt = document.getElementById("forge-prompt");
      this.elForgePolyName = document.getElementById("forge-poly-name");
      this.elForgePolyN = document.getElementById("forge-poly-n");
      this.elMathTriangles = document.getElementById("math-triangles");
      this.elMathSum = document.getElementById("math-sum");
      this.elMathInterior = document.getElementById("math-interior");
      this.elMathExterior = document.getElementById("math-exterior");
      this.elForgeInsight = document.getElementById("forge-insight");
      this.elBtnForgeComplete = document.getElementById("btn-forge-complete");
      this.elCommissionsModal = document.getElementById("commissions-modal");
      this.elCommissionsList = document.getElementById("commissions-list");
      this.elVictoryModal = document.getElementById("victory-modal");
      this.elVictoryTitle = document.getElementById("victory-title");
      this.elVictoryDesc = document.getElementById("victory-desc");
      this.elVictoryPrestige = document.getElementById("victory-prestige");
      this.elVictoryReward = document.getElementById("victory-reward");
      this.elBtnVictoryNext = document.getElementById("btn-victory-next");
      if (window.matchMedia("(pointer: coarse)").matches) {
        this.elControlHint.textContent = "Tap a golden hub to snap tile \xB7 Drag floor to pan";
      }
    }
    async init() {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {
        });
      }
      this.save = await loadGameSave();
      this.audio.preload().catch(() => {
      });
      this.unsubscribeAutoSave = attachAutoSave(() => this.save);
      this.loadCommission(this.save.currentCommissionIndex, false);
      this.updateMuteButtons();
      this.refreshHud();
      this.lastRafMs = performance.now();
      this.rafId = requestAnimationFrame((now) => this.loop(now));
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.fitCameraToCommission(false);
      });
      document.getElementById("btn-play")?.addEventListener("click", () => {
        this.startPlaying();
      });
      this.elBtnTitleMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButtons();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButtons();
      });
      document.getElementById("btn-forge")?.addEventListener("click", () => {
        this.audio.play("click");
        const nextLocked = this.currentCommission.recommendedPolygons.find(
          (id) => !this.save.unlockedPolygons.includes(id)
        );
        this.openForge(nextLocked ?? this.selectedTile);
      });
      document.getElementById("btn-commissions")?.addEventListener("click", () => {
        this.audio.play("click");
        this.openCommissions();
      });
      this.elBtnGoldMode.addEventListener("click", () => {
        this.toggleGoldMode();
      });
      document.getElementById("btn-rotate")?.addEventListener("click", () => {
        this.rotateSelection();
      });
      document.getElementById("btn-undo")?.addEventListener("click", () => {
        this.undoLastTile();
      });
      document.getElementById("btn-clear")?.addEventListener("click", () => {
        this.clearActiveHub();
      });
      document.getElementById("btn-recenter")?.addEventListener("click", () => {
        this.audio.play("click");
        this.fitCameraToCommission(true);
      });
      document.getElementById("btn-close-forge")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeForge();
      });
      document.getElementById("btn-forge-reset")?.addEventListener("click", () => {
        this.audio.play("click");
        this.forgeRenderer.resetDiagonals();
        this.refreshForgeMathUi();
      });
      this.elBtnForgeComplete.addEventListener("click", () => {
        this.audio.play("click");
        const tileId = this.forgeRenderer.getTileId();
        if (this.save.unlockedPolygons.includes(tileId)) {
          this.selectedTile = tileId;
          this.selectedCornerIndex = 0;
        }
        this.closeForge();
        this.refreshHud();
      });
      this.forgeCanvas.addEventListener("pointermove", (e) => {
        if (!this.forgeOpen) return;
        this.forgeRenderer.handlePointerMove(e.clientX, e.clientY);
      });
      this.forgeCanvas.addEventListener("pointerdown", (e) => {
        if (!this.forgeOpen) return;
        this.audio.unlockAndStartBgm();
        const res = this.forgeRenderer.handlePointerDown(e.clientX, e.clientY);
        if (res.added) {
          const pitch = 0.92 + this.forgeRenderer.getConnectedCount() * 0.08;
          this.audio.play("triangulate", { rate: Math.min(1.5, pitch) });
          if (res.justCompleted) {
            this.onPolygonForged(this.forgeRenderer.getTileId());
          }
          this.refreshForgeMathUi();
        }
      });
      document.getElementById("btn-close-commissions")?.addEventListener("click", () => {
        this.audio.play("click");
        this.closeCommissions();
      });
      document.getElementById("btn-victory-stay")?.addEventListener("click", () => {
        this.audio.play("click");
        this.victoryOpen = false;
        this.elVictoryModal.classList.add("hidden");
      });
      this.elBtnVictoryNext.addEventListener("click", () => {
        this.audio.play("click");
        this.victoryOpen = false;
        this.elVictoryModal.classList.add("hidden");
        const nextIdx = (this.currentCommission.index + 1) % COMMISSIONS.length;
        this.loadCommission(nextIdx, true);
      });
      this.canvas.addEventListener("pointerdown", (e) => this.onCanvasPointerDown(e));
      window.addEventListener("pointermove", (e) => this.onCanvasPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onCanvasPointerUp(e));
      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (this.screen === "playing" && !this.isModalOpen()) {
          this.rotateSelection();
        }
      });
      this.canvas.addEventListener(
        "wheel",
        (e) => {
          if (this.screen !== "playing" || this.isModalOpen()) return;
          e.preventDefault();
          const factor = e.deltaY > 0 ? 0.9 : 1.11;
          this.camera.targetZoom = Math.max(0.55, Math.min(1.85, this.camera.targetZoom * factor));
        },
        { passive: false }
      );
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startPlaying();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "Escape") {
          if (this.forgeOpen) this.closeForge();
          if (this.commissionsOpen) this.closeCommissions();
          return;
        }
        if (this.isModalOpen()) return;
        const key = e.key.toLowerCase();
        if (key === "r") {
          this.rotateSelection();
        } else if (key === "z") {
          this.undoLastTile();
        } else if (key === "c") {
          this.clearActiveHub();
        } else if (key === "f") {
          this.openForge(this.selectedTile);
        } else if (key === "g") {
          this.toggleGoldMode();
        } else if (key === "m") {
          this.audio.toggleMute();
          this.updateMuteButtons();
        } else if (key >= "1" && key <= "7") {
          const idx = parseInt(key, 10) - 1;
          const tileId = TILE_ORDER[idx];
          if (tileId) {
            this.handleTileCardSelect(tileId);
          }
        }
      });
    }
    isModalOpen() {
      return this.forgeOpen || this.commissionsOpen || this.victoryOpen;
    }
    startPlaying() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.screen = "playing";
      this.elTitleOverlay.classList.add("hidden");
      this.elHud.classList.remove("hidden");
      this.fitCameraToCommission(true);
      this.refreshHud();
    }
    loadCommission(index, persist) {
      const safeIdx = Math.max(0, Math.min(COMMISSIONS.length - 1, index));
      this.currentCommission = COMMISSIONS[safeIdx];
      this.save.currentCommissionIndex = safeIdx;
      this.commissionCompletedThisVisit = false;
      this.hubs = this.currentCommission.hubs.map((h) => {
        const hub = {
          id: h.id,
          label: h.label,
          x: h.x,
          y: h.y,
          baseAngleDeg: h.baseAngleDeg ?? -90,
          hint: h.hint,
          minDistinctTypes: h.minDistinctTypes,
          tiles: [],
          sumDeg: 0,
          status: "empty",
          scored: false,
          lockedAt: -10,
          warnAt: -10
        };
        if (h.starterTiles) {
          for (const st of h.starterTiles) {
            const def = TILE_DEFS[st.type];
            const corner = st.cornerIndex ?? 0;
            const angleDeg = def.interiorAngles[corner % def.interiorAngles.length];
            const startAngleDeg = this.getNextStartAngle(hub);
            hub.tiles.push({
              id: `starter_${hub.id}_${hub.tiles.length}`,
              type: st.type,
              cornerIndex: corner,
              startAngleDeg,
              angleDeg,
              isGolden: Boolean(st.isGolden),
              placedAt: -10
            });
            this.recomputeHub(hub, false);
          }
        }
        return hub;
      });
      this.activeHubId = this.hubs[0]?.id ?? null;
      this.fitCameraToCommission(false);
      this.refreshHud();
      if (persist) {
        saveGameProgress(this.save).catch(() => {
        });
      }
    }
    fitCameraToCommission(smooth) {
      const { width, height } = this.renderer.getSize();
      let minX = -160;
      let maxX = 160;
      let minY = -140;
      let maxY = 160;
      for (const h of this.hubs) {
        minX = Math.min(minX, h.x - 165);
        maxX = Math.max(maxX, h.x + 165);
        minY = Math.min(minY, h.y - 165);
        maxY = Math.max(maxY, h.y + 185);
      }
      const spanW = maxX - minX;
      const spanH = maxY - minY;
      const usableW = Math.max(320, width - 80);
      const usableH = Math.max(240, height - 240);
      const zoom = Math.max(0.58, Math.min(1.18, Math.min(usableW / spanW, usableH / spanH)));
      const cx = (minX + maxX) * 0.5;
      const cy = (minY + maxY) * 0.5;
      this.camera.targetX = cx;
      this.camera.targetY = cy;
      this.camera.targetZoom = zoom;
      if (!smooth) {
        this.camera.x = cx;
        this.camera.y = cy;
        this.camera.zoom = zoom;
      }
    }
    getNextStartAngle(hub) {
      if (hub.tiles.length === 0) {
        return hub.baseAngleDeg + this.rotationOffsetDeg;
      }
      const last = hub.tiles[hub.tiles.length - 1];
      return last.startAngleDeg + last.angleDeg;
    }
    findNearestHub(wx, wy, maxDist) {
      let best = null;
      let bestDist = maxDist;
      for (const h of this.hubs) {
        const d = Math.hypot(wx - h.x, wy - h.y);
        if (d < bestDist) {
          bestDist = d;
          best = h;
        }
      }
      return best;
    }
    onCanvasPointerDown(e) {
      if (this.screen !== "playing" || this.isModalOpen()) return;
      if (e.button === 2) return;
      this.audio.unlockAndStartBgm();
      this.pointerScreen = { x: e.clientX, y: e.clientY };
      this.isDraggingPan = true;
      this.dragStart = {
        x: e.clientX,
        y: e.clientY,
        camX: this.camera.targetX,
        camY: this.camera.targetY,
        moved: false
      };
    }
    onCanvasPointerMove(e) {
      this.pointerScreen = { x: e.clientX, y: e.clientY };
      if (this.screen !== "playing" || this.isModalOpen()) return;
      if (this.isDraggingPan) {
        const dx = e.clientX - this.dragStart.x;
        const dy = e.clientY - this.dragStart.y;
        if (Math.hypot(dx, dy) > 8) {
          this.dragStart.moved = true;
          this.camera.targetX = this.dragStart.camX - dx / this.camera.zoom;
          this.camera.targetY = this.dragStart.camY - dy / this.camera.zoom;
        }
      }
      const world = this.renderer.screenToWorld(e.clientX, e.clientY, this.camera);
      const near = this.findNearestHub(world.x, world.y, 138);
      this.hoveredHubId = near?.id ?? null;
    }
    onCanvasPointerUp(e) {
      if (!this.isDraggingPan) return;
      const wasMoved = this.dragStart.moved;
      this.isDraggingPan = false;
      if (wasMoved || this.screen !== "playing" || this.isModalOpen()) return;
      const world = this.renderer.screenToWorld(e.clientX, e.clientY, this.camera);
      const hub = this.findNearestHub(world.x, world.y, 142);
      if (hub) {
        this.activeHubId = hub.id;
        this.placeTileOnHub(hub);
      }
    }
    placeTileOnHub(hub) {
      if (hub.status === "locked") {
        this.showToast("This hub is already sealed at 360\xB0! Clear or select another hub.");
        this.audio.play("click");
        return;
      }
      if (!this.save.unlockedPolygons.includes(this.selectedTile)) {
        this.openForge(this.selectedTile);
        return;
      }
      const def = TILE_DEFS[this.selectedTile];
      const cornerIndex = this.selectedCornerIndex % def.interiorAngles.length;
      const angleDeg = def.interiorAngles[cornerIndex];
      const startAngleDeg = this.getNextStartAngle(hub);
      const useGold = this.goldMode && this.save.goldenMarbleCharges > 0;
      if (useGold) {
        this.save.goldenMarbleCharges -= 1;
        if (this.save.goldenMarbleCharges <= 0) {
          this.goldMode = false;
        }
      }
      const tile = {
        id: `tile_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: this.selectedTile,
        cornerIndex,
        startAngleDeg,
        angleDeg,
        isGolden: useGold,
        placedAt: this.simTime
      };
      hub.tiles.push(tile);
      this.audio.play("snap", { rate: useGold ? 1.12 : 1 });
      this.spawnSnapParticles(hub.x, hub.y, useGold ? "#ffe58f" : "#f7f3e8", 10);
      this.recomputeHub(hub, true);
      this.refreshHud();
    }
    recomputeHub(hub, triggerFeedback) {
      const sum = hub.tiles.reduce((acc, t) => acc + t.angleDeg, 0);
      hub.sumDeg = Math.round(sum * 10) / 10;
      if (hub.tiles.length === 0) {
        hub.status = "empty";
        return;
      }
      if (Math.abs(hub.sumDeg - 360) < 0.05) {
        const distinctTypes = new Set(hub.tiles.map((t) => t.type)).size;
        if (hub.minDistinctTypes && distinctTypes < hub.minDistinctTypes) {
          hub.status = "overlap";
          hub.warnAt = this.simTime;
          if (triggerFeedback) {
            this.audio.play("warn_crack");
            this.showToast(
              `360\xB0 reached, but ${hub.label} requires ${hub.minDistinctTypes}+ distinct polygon types!`
            );
          }
          return;
        }
        hub.status = "locked";
        hub.lockedAt = this.simTime;
        if (triggerFeedback) {
          this.audio.play("lock360");
          this.shockwaves.push({
            x: hub.x,
            y: hub.y,
            radius: 18,
            maxRadius: 155,
            life: 0.75,
            maxLife: 0.75,
            color: "#ffe58f"
          });
          this.spawnSnapParticles(hub.x, hub.y, "#f5d061", 28);
          if (!hub.scored) {
            hub.scored = true;
            const hasGold = hub.tiles.some((t) => t.isGolden);
            const basePts = 100 + distinctTypes * 20;
            const pts = hasGold ? basePts * 2 : basePts;
            this.save.prestige += pts;
            this.showToast(
              hasGold ? `\u2726 360\xB0 Vertex Sealed! +${pts} Prestige (2\xD7 Golden Marble Bonus!)` : `\u2726 360\xB0 Vertex Sealed! +${pts} Prestige`
            );
            saveGameProgress(this.save).catch(() => {
            });
          }
          this.checkCommissionCompletion();
        }
      } else if (hub.sumDeg > 360.05) {
        hub.status = "overlap";
        hub.warnAt = this.simTime;
        if (triggerFeedback) {
          this.audio.play("warn_overlap");
          const over = Math.round((hub.sumDeg - 360) * 10) / 10;
          this.showToast(`Overlap! ${hub.sumDeg}\xB0 exceeds 360\xB0 by ${over}\xB0. Press Undo to adjust.`);
        }
      } else {
        hub.status = "gap";
        if (triggerFeedback) {
          this.audio.play("warn_crack", { volume: 0.45 });
        }
      }
    }
    checkCommissionCompletion() {
      if (this.commissionCompletedThisVisit) return;
      const allLocked = this.hubs.every((h) => h.status === "locked");
      if (!allLocked) return;
      this.commissionCompletedThisVisit = true;
      const firstTime = !this.save.completedCommissions.includes(this.currentCommission.id);
      const bonusPrestige = firstTime ? this.currentCommission.completionPrestige : Math.floor(this.currentCommission.completionPrestige * 0.4);
      const goldAward = firstTime ? this.currentCommission.goldenReward : 1;
      this.save.prestige += bonusPrestige;
      if (firstTime) {
        this.save.completedCommissions.push(this.currentCommission.id);
      }
      const unlockedGoldJustNow = !this.save.goldenMarbleUnlocked;
      this.save.goldenMarbleUnlocked = true;
      this.save.goldenMarbleCharges += goldAward;
      saveGameProgress(this.save).catch(() => {
      });
      this.audio.play("gold_fanfare");
      this.elVictoryTitle.textContent = `${this.currentCommission.name} Complete`;
      this.elVictoryDesc.textContent = unlockedGoldJustNow ? "Royal Award Unlocked! You can now toggle Golden Marble Tiles to double Prestige for every 360\xB0 vertex they touch." : "Every marble vertex meets in flawless 360\xB0 harmony across the palace floor.";
      this.elVictoryPrestige.textContent = `+${bonusPrestige}`;
      this.elVictoryReward.textContent = `+${goldAward} Golden Marble`;
      this.elBtnVictoryNext.textContent = this.currentCommission.index < COMMISSIONS.length - 1 ? "Next Commission \u2192" : "Replay From Start \u2192";
      this.victoryOpen = true;
      this.elVictoryModal.classList.remove("hidden");
      this.refreshHud();
    }
    rotateSelection() {
      const def = TILE_DEFS[this.selectedTile];
      if (def.interiorAngles.length > 1) {
        this.selectedCornerIndex = (this.selectedCornerIndex + 1) % def.interiorAngles.length;
        const deg = def.interiorAngles[this.selectedCornerIndex];
        this.showToast(`${def.shortName} corner rotated to ${deg}\xB0`);
      } else {
        this.rotationOffsetDeg = (this.rotationOffsetDeg + 15) % 360;
      }
      this.audio.play("rotate");
      this.refreshHud();
    }
    undoLastTile() {
      const hub = this.hubs.find((h) => h.id === this.activeHubId) ?? this.hubs[0];
      if (!hub || hub.tiles.length === 0) return;
      const removed = hub.tiles.pop();
      if (removed?.isGolden) {
        this.save.goldenMarbleCharges += 1;
      }
      this.audio.play("click", { rate: 0.85 });
      this.recomputeHub(hub, false);
      this.refreshHud();
    }
    clearActiveHub() {
      const hub = this.hubs.find((h) => h.id === this.activeHubId) ?? this.hubs[0];
      if (!hub || hub.tiles.length === 0) return;
      for (const t of hub.tiles) {
        if (t.isGolden) this.save.goldenMarbleCharges += 1;
      }
      hub.tiles = [];
      this.audio.play("click", { rate: 0.75 });
      this.recomputeHub(hub, false);
      this.refreshHud();
    }
    toggleGoldMode() {
      if (!this.save.goldenMarbleUnlocked) {
        this.audio.play("warn_crack", { volume: 0.5 });
        this.showToast("Complete Commission I to unlock prestigious Golden Marble Tiles!");
        return;
      }
      if (this.save.goldenMarbleCharges <= 0) {
        this.audio.play("warn_crack", { volume: 0.5 });
        this.showToast("No Golden Marble charges left \u2014 complete a Commission to earn more!");
        return;
      }
      this.goldMode = !this.goldMode;
      this.audio.play("click", { rate: this.goldMode ? 1.2 : 0.95 });
      this.refreshHud();
    }
    handleTileCardSelect(tileId) {
      this.audio.play("click");
      if (!this.save.unlockedPolygons.includes(tileId)) {
        this.openForge(tileId);
        return;
      }
      this.selectedTile = tileId;
      this.selectedCornerIndex = 0;
      this.refreshHud();
    }
    // --- ANGLE FORGE ---
    openForge(tileId) {
      const target = tileId ?? this.selectedTile;
      this.forgeOpen = true;
      this.elForgeModal.classList.remove("hidden");
      this.selectForgePolygon(target);
    }
    closeForge() {
      this.forgeOpen = false;
      this.elForgeModal.classList.add("hidden");
    }
    selectForgePolygon(tileId) {
      const alreadyForged = this.save.forgedPolygons.includes(tileId);
      this.forgeRenderer.setPolygon(tileId, alreadyForged);
      this.renderForgeSelector(tileId);
      this.refreshForgeMathUi();
    }
    renderForgeSelector(activeId) {
      this.elForgeSelector.innerHTML = "";
      for (const id of TILE_ORDER) {
        const def = TILE_DEFS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "forge-tab";
        if (id === activeId) btn.classList.add("active");
        if (this.save.forgedPolygons.includes(id)) btn.classList.add("forged");
        btn.textContent = `${def.shortName} (${def.sides})`;
        btn.addEventListener("click", () => {
          this.audio.play("click");
          this.selectForgePolygon(id);
        });
        this.elForgeSelector.appendChild(btn);
      }
    }
    refreshForgeMathUi() {
      const tileId = this.forgeRenderer.getTileId();
      const def = TILE_DEFS[tileId];
      const reqDiags = this.forgeRenderer.getRequiredDiagonals();
      const formed = this.forgeRenderer.getTrianglesFormed();
      const targetTris = Math.max(1, def.sides - 2);
      const done = this.forgeRenderer.isComplete();
      this.elForgePolyName.textContent = def.name;
      this.elForgePolyN.textContent = `n = ${def.sides}`;
      this.elMathTriangles.textContent = `${formed} / ${targetTris}`;
      if (done) {
        this.elMathSum.textContent = `${def.interiorSum}\xB0`;
        this.elMathInterior.textContent = def.isRegular ? `${def.interiorAngles[0]}\xB0` : `${def.interiorAngles.join("\xB0 / ")}\xB0`;
        this.elMathExterior.textContent = def.isRegular ? `${def.exteriorAngle}\xB0 (${def.sides}\xD7 = 360\xB0)` : "Sum = 360\xB0";
        this.elForgePrompt.textContent = `\u2726 Forged! (${def.sides} \u2212 2) \xD7 180\xB0 = ${def.interiorSum}\xB0`;
        this.elBtnForgeComplete.classList.remove("hidden");
      } else {
        const remaining = reqDiags - this.forgeRenderer.getConnectedCount();
        this.elMathSum.textContent = `${formed} \xD7 180\xB0 = ${formed * 180}\xB0\u2026`;
        this.elMathInterior.textContent = "Triangulate to derive";
        this.elMathExterior.textContent = def.isRegular ? `360\xB0 \xF7 ${def.sides} = ${def.exteriorAngle}\xB0` : "Sum = 360\xB0";
        this.elForgePrompt.textContent = `Click ${remaining} glowing cyan ${remaining === 1 ? "vertex" : "vertices"} to draw diagonals from Anchor A`;
        this.elBtnForgeComplete.classList.add("hidden");
      }
      this.elForgeInsight.textContent = def.insight;
    }
    onPolygonForged(tileId) {
      const def = TILE_DEFS[tileId];
      const newlyForged = !this.save.forgedPolygons.includes(tileId);
      if (newlyForged) {
        this.save.forgedPolygons.push(tileId);
        this.save.prestige += def.forgePrestige;
      }
      if (!this.save.unlockedPolygons.includes(tileId)) {
        this.save.unlockedPolygons.push(tileId);
      }
      this.selectedTile = tileId;
      this.selectedCornerIndex = 0;
      this.audio.play("gold_fanfare");
      this.showToast(
        newlyForged ? `\u2726 ${def.name} Forged & Unlocked! +${def.forgePrestige} Prestige` : `\u2726 ${def.name} Verified: ${def.interiorSum}\xB0 interior sum!`
      );
      saveGameProgress(this.save).catch(() => {
      });
      this.renderForgeSelector(tileId);
      this.refreshHud();
    }
    // --- COMMISSIONS MODAL ---
    openCommissions() {
      this.commissionsOpen = true;
      this.elCommissionsList.innerHTML = "";
      for (const comm of COMMISSIONS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "commission-item";
        if (comm.index === this.currentCommission.index) btn.classList.add("current");
        const done = this.save.completedCommissions.includes(comm.id);
        if (done) btn.classList.add("completed");
        btn.innerHTML = `
        <div>
          <div class="commission-item-title">${comm.roman}. ${comm.name}</div>
          <div class="commission-item-desc">${comm.goalText}</div>
        </div>
        <span class="commission-item-status">${done ? "360\xB0 Sealed \u2713" : `${comm.hubs.length} Hub${comm.hubs.length > 1 ? "s" : ""}`}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.play("click");
          this.closeCommissions();
          this.loadCommission(comm.index, true);
        });
        this.elCommissionsList.appendChild(btn);
      }
      this.elCommissionsModal.classList.remove("hidden");
    }
    closeCommissions() {
      this.commissionsOpen = false;
      this.elCommissionsModal.classList.add("hidden");
    }
    // --- HUD & PALETTE ---
    refreshHud() {
      const lockedCount = this.hubs.filter((h) => h.status === "locked").length;
      this.elCommissionIndex.textContent = `COMMISSION ${this.currentCommission.roman} / VI`;
      this.elCommissionName.textContent = this.currentCommission.name;
      this.elCommissionGoal.textContent = this.currentCommission.goalText;
      this.elPrestigeValue.textContent = String(this.save.prestige);
      this.elHubsProgress.textContent = `${lockedCount} / ${this.hubs.length}`;
      this.elRankValue.textContent = getRankTitle(this.save.prestige);
      this.elGoldCount.textContent = String(this.save.goldenMarbleCharges);
      this.elBtnGoldMode.classList.toggle("locked", !this.save.goldenMarbleUnlocked);
      this.elBtnGoldMode.classList.toggle("active", this.goldMode && this.save.goldenMarbleCharges > 0);
      const hasLockedRec = this.currentCommission.recommendedPolygons.some(
        (id) => !this.save.unlockedPolygons.includes(id)
      );
      this.elForgeBadge.classList.toggle("hidden", !hasLockedRec);
      this.renderPalette();
    }
    renderPalette() {
      this.elTilePalette.innerHTML = "";
      for (const id of TILE_ORDER) {
        const def = TILE_DEFS[id];
        const unlocked = this.save.unlockedPolygons.includes(id);
        const isSelected = unlocked && this.selectedTile === id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tile-card";
        if (isSelected) btn.classList.add("selected");
        if (!unlocked) btn.classList.add("locked");
        if (isSelected && this.goldMode) btn.classList.add("gold-active");
        const angleText = !unlocked ? "Forge \u25B3" : def.interiorAngles.length > 1 ? `${def.interiorAngles[isSelected ? this.selectedCornerIndex % def.interiorAngles.length : 0]}\xB0` : `${def.interiorAngles[0]}\xB0`;
        btn.innerHTML = `
        ${this.buildPolygonSvg(id, unlocked, isSelected && this.goldMode)}
        <span class="tile-card-name">${def.shortName}</span>
        <span class="tile-card-angle">${angleText}</span>
      `;
        btn.addEventListener("click", () => this.handleTileCardSelect(id));
        this.elTilePalette.appendChild(btn);
      }
    }
    buildPolygonSvg(id, unlocked, isGold) {
      const def = TILE_DEFS[id];
      const cx = 18;
      const cy = 18;
      const r = 13;
      let pts = "";
      if (id === "rhombus36") {
        pts = `${cx},${cy - 14} ${cx + 7},${cy} ${cx},${cy + 14} ${cx - 7},${cy}`;
      } else {
        const arr = [];
        for (let i = 0; i < def.sides; i++) {
          const a = -Math.PI / 2 + i * Math.PI * 2 / def.sides;
          arr.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
        }
        pts = arr.join(" ");
      }
      const fill = !unlocked ? "rgba(22, 50, 102, 0.4)" : isGold ? "#f5d061" : def.accentColor;
      const stroke = !unlocked ? "#7a8fb8" : isGold ? "#fff4bd" : "#d4af37";
      return `<svg class="tile-svg" viewBox="0 0 36 36" aria-hidden="true">
      <polygon points="${pts}" fill="${fill}" fill-opacity="${unlocked ? "0.88" : "0.45"}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round" />
    </svg>`;
    }
    updateMuteButtons() {
      const muted = this.audio.isMuted();
      this.elBtnMute.textContent = muted ? "\u266A Off" : "\u266A On";
      this.elBtnTitleMute.textContent = muted ? "\u266A Music: Off" : "\u266A Music: On";
    }
    showToast(message) {
      this.elToast.textContent = message;
      this.elToast.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.elToast.classList.add("hidden");
        this.toastTimeout = null;
      }, 3200);
    }
    spawnSnapParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 35 + Math.random() * 110;
        const maxLife = 0.45 + Math.random() * 0.45;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 1.8 + Math.random() * 2.8,
          alpha: 0.95,
          life: maxLife,
          maxLife,
          color
        });
      }
    }
    buildHoverPreview() {
      if (this.screen !== "playing" || this.isModalOpen() || !this.hoveredHubId) return null;
      const hub = this.hubs.find((h) => h.id === this.hoveredHubId);
      if (!hub || hub.status === "locked") return null;
      if (!this.save.unlockedPolygons.includes(this.selectedTile)) return null;
      const def = TILE_DEFS[this.selectedTile];
      const cornerIndex = this.selectedCornerIndex % def.interiorAngles.length;
      const angleDeg = def.interiorAngles[cornerIndex];
      const startAngleDeg = this.getNextStartAngle(hub);
      return {
        hubId: hub.id,
        type: this.selectedTile,
        cornerIndex,
        startAngleDeg,
        angleDeg,
        isGolden: this.goldMode && this.save.goldenMarbleCharges > 0,
        projectedSum: Math.round((hub.sumDeg + angleDeg) * 10) / 10
      };
    }
    step(dt) {
      this.simTime += dt;
      const lerp = Math.min(1, dt * 10);
      this.camera.x += (this.camera.targetX - this.camera.x) * lerp;
      this.camera.y += (this.camera.targetY - this.camera.y) * lerp;
      this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * lerp;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        if (sw.life <= 0) {
          this.shockwaves.splice(i, 1);
        }
      }
      this.renderer.render(
        this.simTime,
        this.camera,
        this.hubs,
        this.activeHubId,
        this.buildHoverPreview(),
        this.particles,
        this.shockwaves,
        this.screen === "title"
      );
      if (this.forgeOpen) {
        this.forgeRenderer.render(dt);
      }
    }
    loop(nowMs) {
      const dt = Math.min(0.05, Math.max(1e-3, (nowMs - this.lastRafMs) / 1e3));
      this.lastRafMs = nowMs;
      if (!this.paused) {
        this.step(dt);
      }
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
    getStateSnapshot() {
      const lockedHubs = this.hubs.filter((h) => h.status === "locked").length;
      return {
        screen: this.screen,
        score: this.save.prestige,
        prestige: this.save.prestige,
        lives: 3,
        commissionIndex: this.currentCommission.index,
        commissionName: this.currentCommission.name,
        lockedHubs,
        totalHubs: this.hubs.length,
        selectedTile: this.selectedTile,
        goldMode: this.goldMode,
        goldenCharges: this.save.goldenMarbleCharges,
        forgeOpen: this.forgeOpen,
        unlockedCount: this.save.unlockedPolygons.length,
        player: {
          x: Math.round(this.camera.x),
          y: Math.round(this.camera.y),
          rank: getRankTitle(this.save.prestige)
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getStateSnapshot();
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
          self.lastRafMs = performance.now();
        },
        openForge(tileId) {
          self.openForge(tileId);
        },
        selectCommission(index) {
          self.loadCommission(index, false);
        }
      };
      window.game = handle;
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.audio.dispose();
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new TilewrightGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RhdGEvcG9seWdvbnMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2ZvcmdlUmVuZGVyZXIudHMiLCAiLi4vc3JjL3N5c3RlbXMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL3N5c3RlbXMvc3RvcmFnZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0IHR5cGUgeyBDb21taXNzaW9uRGVmLCBUaWxlRGVmaW5pdGlvbiwgVGlsZVR5cGVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRJTEVfRURHRV9MRU5HVEggPSA3ODtcblxuZXhwb3J0IGNvbnN0IFRJTEVfREVGUzogUmVjb3JkPFRpbGVUeXBlSWQsIFRpbGVEZWZpbml0aW9uPiA9IHtcbiAgdHJpYW5nbGU6IHtcbiAgICBpZDogJ3RyaWFuZ2xlJyxcbiAgICBuYW1lOiAnRXF1aWxhdGVyYWwgVHJpYW5nbGUnLFxuICAgIHNob3J0TmFtZTogJ1RyaWFuZ2xlJyxcbiAgICBzaWRlczogMyxcbiAgICBpc1JlZ3VsYXI6IHRydWUsXG4gICAgaW50ZXJpb3JBbmdsZXM6IFs2MF0sXG4gICAgZXh0ZXJpb3JBbmdsZTogMTIwLFxuICAgIGludGVyaW9yU3VtOiAxODAsXG4gICAgdGV4dHVyZTogJ3R1cnF1b2lzZScsXG4gICAgYWNjZW50Q29sb3I6ICcjM2ZkMmQ2JyxcbiAgICB1bmxvY2tlZEJ5RGVmYXVsdDogdHJ1ZSxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ0EgdHJpYW5nbGUgaXMgdGhlIGlycmVkdWNpYmxlIGJ1aWxkaW5nIGJsb2NrIG9mIGFsbCBwb2x5Z29uczogMSB0cmlhbmdsZSA9IDE4MFx1MDBCMCBpbnRlcmlvciBzdW0sIHNvIGVhY2ggY29ybmVyIGlzIDYwXHUwMEIwIChzaXggbWVldCBjbGVhbmx5IGF0IDM2MFx1MDBCMCkuJyxcbiAgICBmb3JnZVByZXN0aWdlOiA0MCxcbiAgfSxcbiAgc3F1YXJlOiB7XG4gICAgaWQ6ICdzcXVhcmUnLFxuICAgIG5hbWU6ICdNYXJibGUgU3F1YXJlJyxcbiAgICBzaG9ydE5hbWU6ICdTcXVhcmUnLFxuICAgIHNpZGVzOiA0LFxuICAgIGlzUmVndWxhcjogdHJ1ZSxcbiAgICBpbnRlcmlvckFuZ2xlczogWzkwXSxcbiAgICBleHRlcmlvckFuZ2xlOiA5MCxcbiAgICBpbnRlcmlvclN1bTogMzYwLFxuICAgIHRleHR1cmU6ICdpdm9yeScsXG4gICAgYWNjZW50Q29sb3I6ICcjZjdmM2U4JyxcbiAgICB1bmxvY2tlZEJ5RGVmYXVsdDogdHJ1ZSxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ09uZSBkaWFnb25hbCBzcGxpdHMgYSBzcXVhcmUgaW50byAyIHRyaWFuZ2xlczogKDQgXHUyMjEyIDIpIFx1MDBENyAxODBcdTAwQjAgPSAzNjBcdTAwQjAuIERpdmlkZWQgYnkgNCBlcXVhbCBjb3JuZXJzLCBlYWNoIGludGVyaW9yIGFuZ2xlIGlzIDkwXHUwMEIwLicsXG4gICAgZm9yZ2VQcmVzdGlnZTogNTAsXG4gIH0sXG4gIGhleGFnb246IHtcbiAgICBpZDogJ2hleGFnb24nLFxuICAgIG5hbWU6ICdSZWd1bGFyIEhleGFnb24nLFxuICAgIHNob3J0TmFtZTogJ0hleGFnb24nLFxuICAgIHNpZGVzOiA2LFxuICAgIGlzUmVndWxhcjogdHJ1ZSxcbiAgICBpbnRlcmlvckFuZ2xlczogWzEyMF0sXG4gICAgZXh0ZXJpb3JBbmdsZTogNjAsXG4gICAgaW50ZXJpb3JTdW06IDcyMCxcbiAgICB0ZXh0dXJlOiAnY29iYWx0JyxcbiAgICBhY2NlbnRDb2xvcjogJyM1ZWEwZmYnLFxuICAgIHVubG9ja2VkQnlEZWZhdWx0OiBmYWxzZSxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ1RocmVlIGRpYWdvbmFscyBkaXZpZGUgYSBoZXhhZ29uIGludG8gNCB0cmlhbmdsZXM6ICg2IFx1MjIxMiAyKSBcdTAwRDcgMTgwXHUwMEIwID0gNzIwXHUwMEIwLiBFYWNoIGludGVyaW9yIGFuZ2xlIGlzIDEyMFx1MDBCMCwgc28gMyBoZXhhZ29ucyBzZWFsIGEgMzYwXHUwMEIwIGh1YiEnLFxuICAgIGZvcmdlUHJlc3RpZ2U6IDgwLFxuICB9LFxuICBvY3RhZ29uOiB7XG4gICAgaWQ6ICdvY3RhZ29uJyxcbiAgICBuYW1lOiAnUmVndWxhciBPY3RhZ29uJyxcbiAgICBzaG9ydE5hbWU6ICdPY3RhZ29uJyxcbiAgICBzaWRlczogOCxcbiAgICBpc1JlZ3VsYXI6IHRydWUsXG4gICAgaW50ZXJpb3JBbmdsZXM6IFsxMzVdLFxuICAgIGV4dGVyaW9yQW5nbGU6IDQ1LFxuICAgIGludGVyaW9yU3VtOiAxMDgwLFxuICAgIHRleHR1cmU6ICdpdm9yeScsXG4gICAgYWNjZW50Q29sb3I6ICcjZThkY2MwJyxcbiAgICB1bmxvY2tlZEJ5RGVmYXVsdDogZmFsc2UsXG4gICAgaW5zaWdodDpcbiAgICAgICdGaXZlIGRpYWdvbmFscyBmb3JtIDYgdHJpYW5nbGVzOiAoOCBcdTIyMTIgMikgXHUwMEQ3IDE4MFx1MDBCMCA9IDEwODBcdTAwQjAsIGdpdmluZyAxMzVcdTAwQjAgcGVyIGNvcm5lci4gVHdvIG9jdGFnb25zICgyNzBcdTAwQjApICsgb25lIHNxdWFyZSAoOTBcdTAwQjApID0gMzYwXHUwMEIwIScsXG4gICAgZm9yZ2VQcmVzdGlnZTogMTAwLFxuICB9LFxuICBwZW50YWdvbjoge1xuICAgIGlkOiAncGVudGFnb24nLFxuICAgIG5hbWU6ICdSZWd1bGFyIFBlbnRhZ29uJyxcbiAgICBzaG9ydE5hbWU6ICdQZW50YWdvbicsXG4gICAgc2lkZXM6IDUsXG4gICAgaXNSZWd1bGFyOiB0cnVlLFxuICAgIGludGVyaW9yQW5nbGVzOiBbMTA4XSxcbiAgICBleHRlcmlvckFuZ2xlOiA3MixcbiAgICBpbnRlcmlvclN1bTogNTQwLFxuICAgIHRleHR1cmU6ICdjb2JhbHQnLFxuICAgIGFjY2VudENvbG9yOiAnIzdiOGNmZicsXG4gICAgdW5sb2NrZWRCeURlZmF1bHQ6IGZhbHNlLFxuICAgIGluc2lnaHQ6XG4gICAgICAnVHdvIGRpYWdvbmFscyBmb3JtIDMgdHJpYW5nbGVzOiAoNSBcdTIyMTIgMikgXHUwMEQ3IDE4MFx1MDBCMCA9IDU0MFx1MDBCMCwgc28gZWFjaCBjb3JuZXIgaXMgMTA4XHUwMEIwLiBUaHJlZSBwZW50YWdvbnMgbWFrZSAzMjRcdTAwQjAgXHUyMDE0IGxlYXZpbmcgYSAzNlx1MDBCMCBnYXAhJyxcbiAgICBmb3JnZVByZXN0aWdlOiA5MCxcbiAgfSxcbiAgcmhvbWJ1czM2OiB7XG4gICAgaWQ6ICdyaG9tYnVzMzYnLFxuICAgIG5hbWU6ICdQYWxhY2UgUmhvbWJ1cycsXG4gICAgc2hvcnROYW1lOiAnUmhvbWJ1cycsXG4gICAgc2lkZXM6IDQsXG4gICAgaXNSZWd1bGFyOiBmYWxzZSxcbiAgICBpbnRlcmlvckFuZ2xlczogWzM2LCAxNDRdLFxuICAgIGV4dGVyaW9yQW5nbGU6IDkwLFxuICAgIGludGVyaW9yU3VtOiAzNjAsXG4gICAgdGV4dHVyZTogJ3R1cnF1b2lzZScsXG4gICAgYWNjZW50Q29sb3I6ICcjNGJlOGRjJyxcbiAgICB1bmxvY2tlZEJ5RGVmYXVsdDogZmFsc2UsXG4gICAgaW5zaWdodDpcbiAgICAgICdBbiBpcnJlZ3VsYXIgNC1nb24gc3RpbGwgc3VtcyB0byAoNCBcdTIyMTIgMikgXHUwMEQ3IDE4MFx1MDBCMCA9IDM2MFx1MDBCMCwgd2l0aCBvcHBvc2l0ZSBwYWlycyBvZiAzNlx1MDBCMCBhbmQgMTQ0XHUwMEIwLiBJdHMgMzZcdTAwQjAgdGlwIHNlYWxzIHRoZSBmYW1vdXMgdGhyZWUtcGVudGFnb24gZ2FwISBQcmVzcyBSb3RhdGUgdG8gZmxpcCAzNlx1MDBCMCAvIDE0NFx1MDBCMC4nLFxuICAgIGZvcmdlUHJlc3RpZ2U6IDEwMCxcbiAgfSxcbiAgZG9kZWNhZ29uOiB7XG4gICAgaWQ6ICdkb2RlY2Fnb24nLFxuICAgIG5hbWU6ICdSZWd1bGFyIERvZGVjYWdvbicsXG4gICAgc2hvcnROYW1lOiAnRG9kZWNhZ29uJyxcbiAgICBzaWRlczogMTIsXG4gICAgaXNSZWd1bGFyOiB0cnVlLFxuICAgIGludGVyaW9yQW5nbGVzOiBbMTUwXSxcbiAgICBleHRlcmlvckFuZ2xlOiAzMCxcbiAgICBpbnRlcmlvclN1bTogMTgwMCxcbiAgICB0ZXh0dXJlOiAnaXZvcnknLFxuICAgIGFjY2VudENvbG9yOiAnI2Y1ZDA2MScsXG4gICAgdW5sb2NrZWRCeURlZmF1bHQ6IGZhbHNlLFxuICAgIGluc2lnaHQ6XG4gICAgICAnTmluZSBkaWFnb25hbHMgZm9ybSAxMCB0cmlhbmdsZXM6ICgxMiBcdTIyMTIgMikgXHUwMEQ3IDE4MFx1MDBCMCA9IDE4MDBcdTAwQjAsIGdpdmluZyAxNTBcdTAwQjAgY29ybmVycy4gUGFpcnMgZmFtb3VzbHkgd2l0aCBUcmlhbmdsZXMgKDE1MCsxNTArNjApIG9yIEhleGFnb25zICYgU3F1YXJlcyAoMTUwKzEyMCs5MCkhJyxcbiAgICBmb3JnZVByZXN0aWdlOiAxMzAsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVElMRV9PUkRFUjogVGlsZVR5cGVJZFtdID0gW1xuICAndHJpYW5nbGUnLFxuICAnc3F1YXJlJyxcbiAgJ2hleGFnb24nLFxuICAnb2N0YWdvbicsXG4gICdwZW50YWdvbicsXG4gICdyaG9tYnVzMzYnLFxuICAnZG9kZWNhZ29uJyxcbl07XG5cbmV4cG9ydCBjb25zdCBDT01NSVNTSU9OUzogQ29tbWlzc2lvbkRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdjb3VydHlhcmRfb2Zfc2l4ZXMnLFxuICAgIGluZGV4OiAwLFxuICAgIHJvbWFuOiAnSScsXG4gICAgbmFtZTogJ0NvdXJ0eWFyZCBvZiBTaXhlcycsXG4gICAgZ29hbFRleHQ6ICdTZWFsIHRoZSBjZW50cmFsIGZvdW50YWluIGh1YiB0byAzNjBcdTAwQjAnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0JlZ2luIHlvdXIgY3JhZnQhIFNuYXAgVHJpYW5nbGVzICg2MFx1MDBCMCkgYW5kIFNxdWFyZXMgKDkwXHUwMEIwKSBcdTIwMTQgb3Igb3BlbiB0aGUgQW5nbGUgRm9yZ2UgdG8gdW5sb2NrIHRoZSAxMjBcdTAwQjAgSGV4YWdvbiBcdTIwMTQgdW50aWwgdGhlIGh1YiBzdW1zIHRvIDM2MFx1MDBCMC4nLFxuICAgIHJlY29tbWVuZGVkUG9seWdvbnM6IFsnaGV4YWdvbiddLFxuICAgIGNvbXBsZXRpb25QcmVzdGlnZTogMTUwLFxuICAgIGdvbGRlblJld2FyZDogMixcbiAgICBodWJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHViX2MxX2NlbnRlcicsXG4gICAgICAgIGxhYmVsOiAnQ2VudHJhbCBIdWInLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICBiYXNlQW5nbGVEZWc6IC05MCxcbiAgICAgICAgaGludDogJ1RyeSA2XHUwMEQ3NjBcdTAwQjAsIDRcdTAwRDc5MFx1MDBCMCwgb3IgM1x1MDBENzEyMFx1MDBCMCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hhbGxfb2Zfc3RhcnMnLFxuICAgIGluZGV4OiAxLFxuICAgIHJvbWFuOiAnSUknLFxuICAgIG5hbWU6ICdIYWxsIG9mIFN0YXJzJyxcbiAgICBnb2FsVGV4dDogJ1NlYWwgYm90aCByb3lhbCBodWJzIHVzaW5nIG1peGVkIHBvbHlnb25zJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdDb21iaW5lIEhleGFnb25zICgxMjBcdTAwQjApLCBTcXVhcmVzICg5MFx1MDBCMCksIGFuZCBUcmlhbmdsZXMgKDYwXHUwMEIwKSB0byBjcmFmdCBjbGFzc2ljIHNlbWktcmVndWxhciBtb3NhaWNzIGFjcm9zcyB0d28gY291cnR5YXJkIG1lZGFsbGlvbnMuJyxcbiAgICByZWNvbW1lbmRlZFBvbHlnb25zOiBbJ2hleGFnb24nXSxcbiAgICBjb21wbGV0aW9uUHJlc3RpZ2U6IDIyMCxcbiAgICBnb2xkZW5SZXdhcmQ6IDIsXG4gICAgaHViczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2h1Yl9jMl9sZWZ0JyxcbiAgICAgICAgbGFiZWw6ICdXZXN0IFN0YXInLFxuICAgICAgICB4OiAtMTk1LFxuICAgICAgICB5OiAwLFxuICAgICAgICBiYXNlQW5nbGVEZWc6IC05MCxcbiAgICAgICAgaGludDogJ1N0YXJ0ZXIgMTIwXHUwMEIwIEhleGFnb24gcGxhY2VkJyxcbiAgICAgICAgc3RhcnRlclRpbGVzOiBbeyB0eXBlOiAnaGV4YWdvbicgfV0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2h1Yl9jMl9yaWdodCcsXG4gICAgICAgIGxhYmVsOiAnRWFzdCBTdGFyJyxcbiAgICAgICAgeDogMTk1LFxuICAgICAgICB5OiAwLFxuICAgICAgICBiYXNlQW5nbGVEZWc6IC05MCxcbiAgICAgICAgaGludDogJ1RyeSA5MFx1MDBCMCArIDkwXHUwMEIwICsgNjBcdTAwQjAgKyA2MFx1MDBCMCArIDYwXHUwMEIwJyxcbiAgICAgICAgc3RhcnRlclRpbGVzOiBbeyB0eXBlOiAnc3F1YXJlJyB9XSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnb2N0YWdvbmFsX2ZvdW50YWluJyxcbiAgICBpbmRleDogMixcbiAgICByb21hbjogJ0lJSScsXG4gICAgbmFtZTogJ09jdGFnb25hbCBGb3VudGFpbicsXG4gICAgZ29hbFRleHQ6ICdGb3JnZSB0aGUgMTM1XHUwMEIwIE9jdGFnb24gJiBzZWFsIGJvdGggZm91bnRhaW4gYmFzaW5zJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdUd28gMTM1XHUwMEIwIE9jdGFnb25zIGxlYXZlIGEgY3Jpc3AgOTBcdTAwQjAgZ2FwLiBGb3JnZSB0aGUgT2N0YWdvbiBpbiB0aGUgQW5nbGUgRm9yZ2UgYW5kIGxvY2sgaXQgd2l0aCBhIE1hcmJsZSBTcXVhcmUgKDQuOC44IHRlc3NlbGxhdGlvbikhJyxcbiAgICByZWNvbW1lbmRlZFBvbHlnb25zOiBbJ29jdGFnb24nXSxcbiAgICBjb21wbGV0aW9uUHJlc3RpZ2U6IDI4MCxcbiAgICBnb2xkZW5SZXdhcmQ6IDIsXG4gICAgaHViczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2h1Yl9jM19sZWZ0JyxcbiAgICAgICAgbGFiZWw6ICdOb3J0aCBCYXNpbicsXG4gICAgICAgIHg6IC0yMDUsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIGJhc2VBbmdsZURlZzogLTEzNSxcbiAgICAgICAgaGludDogJzEzNVx1MDBCMCArIDEzNVx1MDBCMCArIDkwXHUwMEIwID0gMzYwXHUwMEIwJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHViX2MzX3JpZ2h0JyxcbiAgICAgICAgbGFiZWw6ICdTb3V0aCBCYXNpbicsXG4gICAgICAgIHg6IDIwNSxcbiAgICAgICAgeTogMCxcbiAgICAgICAgYmFzZUFuZ2xlRGVnOiAtOTAsXG4gICAgICAgIGhpbnQ6ICdNaXggT2N0YWdvbnMsIFNxdWFyZXMsIG9yIFRyaWFuZ2xlcycsXG4gICAgICAgIHN0YXJ0ZXJUaWxlczogW3sgdHlwZTogJ3NxdWFyZScgfV0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BlbnRhZ29uc19yaWRkbGUnLFxuICAgIGluZGV4OiAzLFxuICAgIHJvbWFuOiAnSVYnLFxuICAgIG5hbWU6IFwiUGVudGFnb24ncyBSaWRkbGVcIixcbiAgICBnb2FsVGV4dDogJ0ZvcmdlIFBlbnRhZ29uICgxMDhcdTAwQjApICYgUGFsYWNlIFJob21idXMgKDM2XHUwMEIwLzE0NFx1MDBCMCknLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1RocmVlIFBlbnRhZ29ucyB0b3RhbCAzMjRcdTAwQjAgXHUyMDE0IGxlYXZpbmcgYSBnbG93aW5nIDM2XHUwMEIwIGNyYWNrISBGb3JnZSB0aGUgaXJyZWd1bGFyIFBhbGFjZSBSaG9tYnVzIHRvIGJyaWRnZSB0aGUgMzZcdTAwQjAgZ2FwIGFuZCBjcmVhdGUgYW4gSXNsYW1pYyBzdGFyIG1vc2FpYy4nLFxuICAgIHJlY29tbWVuZGVkUG9seWdvbnM6IFsncGVudGFnb24nLCAncmhvbWJ1czM2J10sXG4gICAgY29tcGxldGlvblByZXN0aWdlOiAzNDAsXG4gICAgZ29sZGVuUmV3YXJkOiAzLFxuICAgIGh1YnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdodWJfYzRfbGVmdCcsXG4gICAgICAgIGxhYmVsOiAnUGVudGFnb24gU2VhbCcsXG4gICAgICAgIHg6IC0yMDUsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIGJhc2VBbmdsZURlZzogLTkwLFxuICAgICAgICBoaW50OiAnM1x1MDBENzEwOFx1MDBCMCArIDM2XHUwMEIwIFJob21idXMgPSAzNjBcdTAwQjAnLFxuICAgICAgICBzdGFydGVyVGlsZXM6IFt7IHR5cGU6ICdwZW50YWdvbicgfSwgeyB0eXBlOiAncGVudGFnb24nIH1dLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdodWJfYzRfcmlnaHQnLFxuICAgICAgICBsYWJlbDogJ1N0YXIgUm9zZXR0ZScsXG4gICAgICAgIHg6IDIwNSxcbiAgICAgICAgeTogMCxcbiAgICAgICAgYmFzZUFuZ2xlRGVnOiAtOTAsXG4gICAgICAgIGhpbnQ6ICdSb3RhdGUgUmhvbWJ1cyBmb3IgMTQ0XHUwMEIwIG9yIDM2XHUwMEIwIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FyY2hpbWVkZWFuX2hhbGwnLFxuICAgIGluZGV4OiA0LFxuICAgIHJvbWFuOiAnVicsXG4gICAgbmFtZTogJ0FyY2hpbWVkZWFuIEhhbGwnLFxuICAgIGdvYWxUZXh0OiAnRm9yZ2UgdGhlIDE1MFx1MDBCMCBEb2RlY2Fnb24gJiBzZWFsIGFsbCAzIGh1YnMnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1RoZSBjcm93biBqZXdlbCBvZiBSZW5haXNzYW5jZSBnZW9tZXRyeTogcGFpciB0aGUgMTUwXHUwMEIwIERvZGVjYWdvbiB3aXRoIFRyaWFuZ2xlcyAoMy4xMi4xMikgYW5kIHdpdGggSGV4YWdvbnMgKyBTcXVhcmVzICg0LjYuMTIpLicsXG4gICAgcmVjb21tZW5kZWRQb2x5Z29uczogWydkb2RlY2Fnb24nXSxcbiAgICBjb21wbGV0aW9uUHJlc3RpZ2U6IDQyMCxcbiAgICBnb2xkZW5SZXdhcmQ6IDMsXG4gICAgaHViczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2h1Yl9jNV9sZWZ0JyxcbiAgICAgICAgbGFiZWw6ICdEb2RlY2Fnb24gV2VzdCcsXG4gICAgICAgIHg6IC0yNjAsXG4gICAgICAgIHk6IDM1LFxuICAgICAgICBiYXNlQW5nbGVEZWc6IC05MCxcbiAgICAgICAgaGludDogJzE1MFx1MDBCMCArIDE1MFx1MDBCMCArIDYwXHUwMEIwID0gMzYwXHUwMEIwJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHViX2M1X2NlbnRlcicsXG4gICAgICAgIGxhYmVsOiAnR3JhbmQgQXhpcycsXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IC03NSxcbiAgICAgICAgYmFzZUFuZ2xlRGVnOiAtOTAsXG4gICAgICAgIGhpbnQ6ICcxNTBcdTAwQjAgKyAxMjBcdTAwQjAgKyA5MFx1MDBCMCA9IDM2MFx1MDBCMCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2h1Yl9jNV9yaWdodCcsXG4gICAgICAgIGxhYmVsOiAnRG9kZWNhZ29uIEVhc3QnLFxuICAgICAgICB4OiAyNjAsXG4gICAgICAgIHk6IDM1LFxuICAgICAgICBiYXNlQW5nbGVEZWc6IC05MCxcbiAgICAgICAgaGludDogJ0FueSAzNjBcdTAwQjAgY29tYmluYXRpb24hJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW1wZXJpYWxfc2FuY3R1YXJ5JyxcbiAgICBpbmRleDogNSxcbiAgICByb21hbjogJ1ZJJyxcbiAgICBuYW1lOiAnSW1wZXJpYWwgU2FuY3R1YXJ5JyxcbiAgICBnb2FsVGV4dDogJ1NlYWwgMyBtYXN0ZXIgaHVicyAoZWFjaCB1c2luZyAzKyB0aWxlIHR5cGVzKScsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnWW91ciBtYWdudW0gb3B1cyEgVXNlIGF0IGxlYXN0IHRocmVlIGRpZmZlcmVudCBwb2x5Z29uIHR5cGVzIGFyb3VuZCBlYWNoIGh1YiwgYW5kIHdlYXZlIGluIEdvbGRlbiBNYXJibGUgVGlsZXMgZm9yIGRvdWJsZSBQcmVzdGlnZS4nLFxuICAgIHJlY29tbWVuZGVkUG9seWdvbnM6IFsnaGV4YWdvbicsICdvY3RhZ29uJywgJ2RvZGVjYWdvbicsICdyaG9tYnVzMzYnXSxcbiAgICBjb21wbGV0aW9uUHJlc3RpZ2U6IDU1MCxcbiAgICBnb2xkZW5SZXdhcmQ6IDQsXG4gICAgaHViczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2h1Yl9jNl9sZWZ0JyxcbiAgICAgICAgbGFiZWw6ICdDb2JhbHQgUGF2aWxpb24nLFxuICAgICAgICB4OiAtMjYwLFxuICAgICAgICB5OiA0NSxcbiAgICAgICAgYmFzZUFuZ2xlRGVnOiAtOTAsXG4gICAgICAgIG1pbkRpc3RpbmN0VHlwZXM6IDMsXG4gICAgICAgIGhpbnQ6ICdVc2UgMysgZGlzdGluY3Qgc2hhcGVzIChlLmcuIDE1MCsxMjArOTApJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHViX2M2X3RvcCcsXG4gICAgICAgIGxhYmVsOiAnU3VuIERvbWUnLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAtODUsXG4gICAgICAgIGJhc2VBbmdsZURlZzogLTkwLFxuICAgICAgICBtaW5EaXN0aW5jdFR5cGVzOiAzLFxuICAgICAgICBoaW50OiAnVXNlIDMrIGRpc3RpbmN0IHNoYXBlcyAoZS5nLiAxMjArOTArOTArNjApJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHViX2M2X3JpZ2h0JyxcbiAgICAgICAgbGFiZWw6ICdJdm9yeSBQYXZpbGlvbicsXG4gICAgICAgIHg6IDI2MCxcbiAgICAgICAgeTogNDUsXG4gICAgICAgIGJhc2VBbmdsZURlZzogLTkwLFxuICAgICAgICBtaW5EaXN0aW5jdFR5cGVzOiAzLFxuICAgICAgICBoaW50OiAnVXNlIDMrIGRpc3RpbmN0IHNoYXBlcycsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmFua1RpdGxlKHByZXN0aWdlOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAocHJlc3RpZ2UgPj0gMTgwMCkgcmV0dXJuICdHcmFuZCBUaWxld3JpZ2h0JztcbiAgaWYgKHByZXN0aWdlID49IDExMDApIHJldHVybiAnQXJjaGltZWRlYW4gTWFzdGVyJztcbiAgaWYgKHByZXN0aWdlID49IDYwMCkgcmV0dXJuICdSb3lhbCBBcnRpc2FuJztcbiAgaWYgKHByZXN0aWdlID49IDIwMCkgcmV0dXJuICdHdWlsZCBNYXNvbic7XG4gIHJldHVybiAnQXBwcmVudGljZSc7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgdGhlIGV4YWN0IDJEIHBvbHlnb24gdmVydGljZXMgaW4gd29ybGQgY29vcmRpbmF0ZXMgZm9yIGEgdGlsZVxuICogYW5jaG9yZWQgYXQgYSB2ZXJ0ZXggaHViIChoeCwgaHkpIHdpdGggaXRzIGZpcnN0IGVkZ2UgYWxvbmcgYHN0YXJ0QW5nbGVEZWdgLlxuICpcbiAqIEV2ZXJ5IGVkZ2UgaGFzIGxlbmd0aCBgZWRnZUxlbmAsIGFuZCB0aGUgaW50ZXJpb3IgYW5nbGUgYXQgdGhlIGh1YiB2ZXJ0ZXggaXMgZXhhY3QuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlVGlsZVZlcnRpY2VzKFxuICBoeDogbnVtYmVyLFxuICBoeTogbnVtYmVyLFxuICB0eXBlOiBUaWxlVHlwZUlkLFxuICBzdGFydEFuZ2xlRGVnOiBudW1iZXIsXG4gIGNvcm5lckluZGV4OiBudW1iZXIsXG4gIGVkZ2VMZW46IG51bWJlciA9IFRJTEVfRURHRV9MRU5HVEhcbik6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4ge1xuICBjb25zdCBkZWYgPSBUSUxFX0RFRlNbdHlwZV07XG4gIGNvbnN0IHN0YXJ0UmFkID0gKHN0YXJ0QW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcblxuICBpZiAoIWRlZi5pc1JlZ3VsYXIgJiYgdHlwZSA9PT0gJ3Job21idXMzNicpIHtcbiAgICBjb25zdCB0aGV0YURlZyA9IGNvcm5lckluZGV4ICUgMiA9PT0gMCA/IDM2IDogMTQ0O1xuICAgIGNvbnN0IHRoZXRhUmFkID0gKHRoZXRhRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgY29uc3QgcDAgPSB7IHg6IGh4LCB5OiBoeSB9O1xuICAgIGNvbnN0IHAxID0geyB4OiBoeCArIE1hdGguY29zKHN0YXJ0UmFkKSAqIGVkZ2VMZW4sIHk6IGh5ICsgTWF0aC5zaW4oc3RhcnRSYWQpICogZWRnZUxlbiB9O1xuICAgIGNvbnN0IHAzID0ge1xuICAgICAgeDogaHggKyBNYXRoLmNvcyhzdGFydFJhZCArIHRoZXRhUmFkKSAqIGVkZ2VMZW4sXG4gICAgICB5OiBoeSArIE1hdGguc2luKHN0YXJ0UmFkICsgdGhldGFSYWQpICogZWRnZUxlbixcbiAgICB9O1xuICAgIGNvbnN0IHAyID0geyB4OiBwMS54ICsgKHAzLnggLSBoeCksIHk6IHAxLnkgKyAocDMueSAtIGh5KSB9O1xuICAgIHJldHVybiBbcDAsIHAxLCBwMiwgcDNdO1xuICB9XG5cbiAgLy8gUmVndWxhciBuLWdvbjogd2FsayBuIGVkZ2VzIG9mIGxlbmd0aCBgZWRnZUxlbmAsIHR1cm5pbmcgaW53YXJkIGJ5IGV4dGVyaW9yQW5nbGUgPSAyXHUwM0MwL25cbiAgLy8gV2FpdDogYXQgdmVydGV4IDAgKGh1YiksIGVkZ2UgMCBnb2VzIGFsb25nIGBzdGFydFJhZGAsIGFuZCB0aGUgbGFzdCBlZGdlIGVudGVycyBmcm9tIGBzdGFydFJhZCArIGludGVyaW9yUmFkYC5cbiAgLy8gV2Fsa2luZyBjb3VudGVyLWNsb2Nrd2lzZSBpbiBzY3JlZW4gY29vcmRpbmF0ZXMgKCthbmdsZSk6XG4gIC8vIEVkZ2UgMDogZGlyID0gc3RhcnRSYWRcbiAgLy8gQXQgdmVydGV4IDEsIHR1cm4gbGVmdCBieSBleHRlcmlvciBhbmdsZSBgMlx1MDNDMCAvIG5gIGluICthbmdsZSBkaXJlY3Rpb246XG4gIGNvbnN0IG4gPSBkZWYuc2lkZXM7XG4gIGNvbnN0IGV4dFJhZCA9ICgyICogTWF0aC5QSSkgLyBuO1xuICAvLyBTY2FsZSBsYXJnZSBuLWdvbnMgc2xpZ2h0bHkgY29tcGFjdGx5IE9OTFk/IE5vISBLZWVwaW5nIHVuaWZvcm0gZWRnZUxlbiBlbnN1cmVzIGVkZ2VzIGJldHdlZW5cbiAgLy8gc3F1YXJlcywgdHJpYW5nbGVzLCBoZXhhZ29ucywgb2N0YWdvbnMsIGFuZCBkb2RlY2Fnb25zIGFsaWduIHNlYW1sZXNzbHkhXG4gIC8vIEZvciBkb2RlY2Fnb24gKG49MTIpLCBlZGdlTGVuICogMC43MiBrZWVwcyBpdCBuaWNlbHkgZnJhbWVkIHdoaWxlIHN0aWxsIGNyaXNwIGF0IHRoZSBodWIuXG4gIGNvbnN0IGxlbiA9IG4gPj0gMTIgPyBlZGdlTGVuICogMC42MiA6IG4gPj0gOCA/IGVkZ2VMZW4gKiAwLjc4IDogZWRnZUxlbjtcblxuICBjb25zdCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbeyB4OiBoeCwgeTogaHkgfV07XG4gIGxldCBjeCA9IGh4O1xuICBsZXQgY3kgPSBoeTtcbiAgbGV0IGRpciA9IHN0YXJ0UmFkO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG4gLSAxOyBpKyspIHtcbiAgICBjeCArPSBNYXRoLmNvcyhkaXIpICogbGVuO1xuICAgIGN5ICs9IE1hdGguc2luKGRpcikgKiBsZW47XG4gICAgcHRzLnB1c2goeyB4OiBjeCwgeTogY3kgfSk7XG4gICAgZGlyICs9IGV4dFJhZDtcbiAgfVxuICByZXR1cm4gcHRzO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIGNlbnRyb2lkIG9mIGEgcG9seWdvbiBnaXZlbiBpdHMgdmVydGljZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQ2VudHJvaWQocHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+KTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgbGV0IHggPSAwO1xuICBsZXQgeSA9IDA7XG4gIGZvciAoY29uc3QgcCBvZiBwdHMpIHtcbiAgICB4ICs9IHAueDtcbiAgICB5ICs9IHAueTtcbiAgfVxuICByZXR1cm4geyB4OiB4IC8gcHRzLmxlbmd0aCwgeTogeSAvIHB0cy5sZW5ndGggfTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdzbmFwJ1xuICB8ICd0cmlhbmd1bGF0ZSdcbiAgfCAnbG9jazM2MCdcbiAgfCAnd2Fybl9jcmFjaydcbiAgfCAnd2Fybl9vdmVybGFwJ1xuICB8ICdnb2xkX2ZhbmZhcmUnXG4gIHwgJ3JvdGF0ZSdcbiAgfCAnY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndGlsZXdyaWdodF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3BhbGFjZV90aGVtZS5tcDMnLFxuICAgICAgc25hcDogJ2Fzc2V0cy9hdWRpby9zbmFwLndhdicsXG4gICAgICB0cmlhbmd1bGF0ZTogJ2Fzc2V0cy9hdWRpby90cmlhbmd1bGF0ZS53YXYnLFxuICAgICAgbG9jazM2MDogJ2Fzc2V0cy9hdWRpby9sb2NrMzYwLndhdicsXG4gICAgICB3YXJuX2NyYWNrOiAnYXNzZXRzL2F1ZGlvL3dhcm5fY3JhY2sud2F2JyxcbiAgICAgIHdhcm5fb3ZlcmxhcDogJ2Fzc2V0cy9hdWRpby93YXJuX292ZXJsYXAud2F2JyxcbiAgICAgIGdvbGRfZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9nb2xkX2ZhbmZhcmUud2F2JyxcbiAgICAgIHJvdGF0ZTogJ2Fzc2V0cy9hdWRpby9yb3RhdGUud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoc2Z4OiBTZnhOYW1lLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KHNmeCwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC44NSxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDMsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFRJTEVfREVGUyB9IGZyb20gJy4uL2RhdGEvcG9seWdvbnMnO1xuaW1wb3J0IHR5cGUgeyBUaWxlVHlwZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEZvcmdlVmVydGV4IHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGlzQW5jaG9yOiBib29sZWFuO1xuICBpc1RhcmdldDogYm9vbGVhbjtcbiAgY29ubmVjdGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgQW5nbGVGb3JnZVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGN1cnJlbnRUaWxlOiBUaWxlVHlwZUlkID0gJ2hleGFnb24nO1xuICBwcml2YXRlIHZlcnRpY2VzOiBGb3JnZVZlcnRleFtdID0gW107XG4gIHByaXZhdGUgY29ubmVjdGVkVGFyZ2V0cyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBwcml2YXRlIGhvdmVyVmVydGV4SWR4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSBBbmdsZSBGb3JnZSAyRCBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5zZXRQb2x5Z29uKCdoZXhhZ29uJywgZmFsc2UpO1xuICB9XG5cbiAgc2V0UG9seWdvbih0aWxlSWQ6IFRpbGVUeXBlSWQsIGFscmVhZHlGb3JnZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRUaWxlID0gdGlsZUlkO1xuICAgIHRoaXMuY29ubmVjdGVkVGFyZ2V0cy5jbGVhcigpO1xuICAgIHRoaXMuaG92ZXJWZXJ0ZXhJZHggPSBudWxsO1xuICAgIHRoaXMuY29tcGxldGVkID0gYWxyZWFkeUZvcmdlZDtcblxuICAgIGNvbnN0IGRlZiA9IFRJTEVfREVGU1t0aWxlSWRdO1xuICAgIGNvbnN0IHcgPSB0aGlzLmNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5jYW52YXMuaGVpZ2h0O1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjUyO1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWluKHcsIGgpICogMC4zNTtcblxuICAgIHRoaXMudmVydGljZXMgPSBbXTtcblxuICAgIGlmICh0aWxlSWQgPT09ICdyaG9tYnVzMzYnKSB7XG4gICAgICAvLyBJcnJlZ3VsYXIgMzZcdTAwQjAgLyAxNDRcdTAwQjAgcmhvbWJ1cyBjZW50ZXJlZCBuZWF0bHlcbiAgICAgIGNvbnN0IGhhbGZBbmdsZSA9ICgxOCAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3Qgc2lkZSA9IHJhZGl1cyAqIDEuMTU7XG4gICAgICBjb25zdCBkeCA9IE1hdGguY29zKGhhbGZBbmdsZSkgKiBzaWRlO1xuICAgICAgY29uc3QgZHkgPSBNYXRoLnNpbihoYWxmQW5nbGUpICogc2lkZTtcbiAgICAgIGNvbnN0IHJhd1B0cyA9IFtcbiAgICAgICAgeyB4OiBjeCAtIGR4LCB5OiBjeSB9LCAvLyAwOiBhbmNob3IgKDM2XHUwMEIwIGFjdXRlKVxuICAgICAgICB7IHg6IGN4LCB5OiBjeSAtIGR5IH0sIC8vIDE6IHRvcCAoMTQ0XHUwMEIwIG9idHVzZSlcbiAgICAgICAgeyB4OiBjeCArIGR4LCB5OiBjeSB9LCAvLyAyOiByaWdodCAoMzZcdTAwQjAgYWN1dGUsIHRhcmdldCEpXG4gICAgICAgIHsgeDogY3gsIHk6IGN5ICsgZHkgfSwgLy8gMzogYm90dG9tICgxNDRcdTAwQjAgb2J0dXNlKVxuICAgICAgXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGlzVGFyZ2V0ID0gaSA9PT0gMjtcbiAgICAgICAgaWYgKGFscmVhZHlGb3JnZWQgJiYgaXNUYXJnZXQpIHRoaXMuY29ubmVjdGVkVGFyZ2V0cy5hZGQoaSk7XG4gICAgICAgIHRoaXMudmVydGljZXMucHVzaCh7XG4gICAgICAgICAgaW5kZXg6IGksXG4gICAgICAgICAgeDogcmF3UHRzW2ldLngsXG4gICAgICAgICAgeTogcmF3UHRzW2ldLnksXG4gICAgICAgICAgaXNBbmNob3I6IGkgPT09IDAsXG4gICAgICAgICAgaXNUYXJnZXQsXG4gICAgICAgICAgY29ubmVjdGVkOiBhbHJlYWR5Rm9yZ2VkICYmIGlzVGFyZ2V0LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBuID0gZGVmLnNpZGVzO1xuICAgIC8vIFBsYWNlIHZlcnRleCAwIChhbmNob3IpIGF0IHRvcC1sZWZ0L2JvdHRvbS1sZWZ0IGZvciBjbGVhciBkaWFnb25hbCBmYW5cbiAgICBjb25zdCBzdGFydEFuZ2xlID0gLU1hdGguUEkgKiAwLjUgLSBNYXRoLlBJIC8gbjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgYSA9IHN0YXJ0QW5nbGUgKyAoaSAqIE1hdGguUEkgKiAyKSAvIG47XG4gICAgICBjb25zdCBpc1RhcmdldCA9IGkgPj0gMiAmJiBpIDw9IG4gLSAyO1xuICAgICAgaWYgKGFscmVhZHlGb3JnZWQgJiYgaXNUYXJnZXQpIHtcbiAgICAgICAgdGhpcy5jb25uZWN0ZWRUYXJnZXRzLmFkZChpKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudmVydGljZXMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGEpICogcmFkaXVzLFxuICAgICAgICB5OiBjeSArIE1hdGguc2luKGEpICogcmFkaXVzLFxuICAgICAgICBpc0FuY2hvcjogaSA9PT0gMCxcbiAgICAgICAgaXNUYXJnZXQsXG4gICAgICAgIGNvbm5lY3RlZDogYWxyZWFkeUZvcmdlZCAmJiBpc1RhcmdldCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChuID09PSAzKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgZ2V0VGlsZUlkKCk6IFRpbGVUeXBlSWQge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnRUaWxlO1xuICB9XG5cbiAgZ2V0UmVxdWlyZWREaWFnb25hbHMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgVElMRV9ERUZTW3RoaXMuY3VycmVudFRpbGVdLnNpZGVzIC0gMyk7XG4gIH1cblxuICBnZXRDb25uZWN0ZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmNvbm5lY3RlZFRhcmdldHMuc2l6ZTtcbiAgfVxuXG4gIGdldFRyaWFuZ2xlc0Zvcm1lZCgpOiBudW1iZXIge1xuICAgIGNvbnN0IHJlcSA9IHRoaXMuZ2V0UmVxdWlyZWREaWFnb25hbHMoKTtcbiAgICBpZiAocmVxID09PSAwKSByZXR1cm4gMTtcbiAgICAvLyBFYWNoIGRpYWdvbmFsIGZyb20gdmVydGV4IDAgc3BsaXRzIHRoZSBwb2x5Z29uIGludG8gb25lIG1vcmUgdHJpYW5nbGUgKHN0YXJ0cyBhdCAxKVxuICAgIHJldHVybiAxICsgdGhpcy5jb25uZWN0ZWRUYXJnZXRzLnNpemU7XG4gIH1cblxuICBpc0NvbXBsZXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNvbXBsZXRlZCB8fCB0aGlzLmNvbm5lY3RlZFRhcmdldHMuc2l6ZSA+PSB0aGlzLmdldFJlcXVpcmVkRGlhZ29uYWxzKCk7XG4gIH1cblxuICByZXNldERpYWdvbmFscygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbm5lY3RlZFRhcmdldHMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52ZXJ0aWNlcykgdi5jb25uZWN0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvbXBsZXRlZCA9IFRJTEVfREVGU1t0aGlzLmN1cnJlbnRUaWxlXS5zaWRlcyA9PT0gMztcbiAgfVxuXG4gIHByaXZhdGUgdG9DYW52YXNDb29yZHMoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKChjbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogdGhpcy5jYW52YXMud2lkdGgsXG4gICAgICB5OiAoKGNsaWVudFkgLSByZWN0LnRvcCkgLyByZWN0LmhlaWdodCkgKiB0aGlzLmNhbnZhcy5oZWlnaHQsXG4gICAgfTtcbiAgfVxuXG4gIGhhbmRsZVBvaW50ZXJNb3ZlKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHQgPSB0aGlzLnRvQ2FudmFzQ29vcmRzKGNsaWVudFgsIGNsaWVudFkpO1xuICAgIHRoaXMuaG92ZXJWZXJ0ZXhJZHggPSBudWxsO1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZlcnRpY2VzKSB7XG4gICAgICBpZiAoIXYuaXNUYXJnZXQgfHwgdi5jb25uZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguaHlwb3QocHQueCAtIHYueCwgcHQueSAtIHYueSkgPD0gMjYpIHtcbiAgICAgICAgdGhpcy5ob3ZlclZlcnRleElkeCA9IHYuaW5kZXg7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBBdHRlbXB0cyB0byBkcmF3IGEgZGlhZ29uYWwgZnJvbSB0aGUgYW5jaG9yIHZlcnRleCB0byBhIGNsaWNrZWQgdGFyZ2V0IHZlcnRleC5cbiAgICogUmV0dXJucyB7IGFkZGVkOiBib29sZWFuLCBqdXN0Q29tcGxldGVkOiBib29sZWFuIH0uXG4gICAqL1xuICBoYW5kbGVQb2ludGVyRG93bihjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHsgYWRkZWQ6IGJvb2xlYW47IGp1c3RDb21wbGV0ZWQ6IGJvb2xlYW4gfSB7XG4gICAgY29uc3QgcHQgPSB0aGlzLnRvQ2FudmFzQ29vcmRzKGNsaWVudFgsIGNsaWVudFkpO1xuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZlcnRpY2VzKSB7XG4gICAgICBpZiAoIXYuaXNUYXJnZXQgfHwgdi5jb25uZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguaHlwb3QocHQueCAtIHYueCwgcHQueSAtIHYueSkgPD0gMjgpIHtcbiAgICAgICAgdi5jb25uZWN0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmNvbm5lY3RlZFRhcmdldHMuYWRkKHYuaW5kZXgpO1xuICAgICAgICBjb25zdCBub3dEb25lID0gdGhpcy5jb25uZWN0ZWRUYXJnZXRzLnNpemUgPj0gdGhpcy5nZXRSZXF1aXJlZERpYWdvbmFscygpO1xuICAgICAgICBjb25zdCBqdXN0Q29tcGxldGVkID0gbm93RG9uZSAmJiAhdGhpcy5jb21wbGV0ZWQ7XG4gICAgICAgIGlmIChub3dEb25lKSB0aGlzLmNvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgIHJldHVybiB7IGFkZGVkOiB0cnVlLCBqdXN0Q29tcGxldGVkIH07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB7IGFkZGVkOiBmYWxzZSwganVzdENvbXBsZXRlZDogZmFsc2UgfTtcbiAgfVxuXG4gIHJlbmRlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMuY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmNhbnZhcy5oZWlnaHQ7XG4gICAgY29uc3QgZGVmID0gVElMRV9ERUZTW3RoaXMuY3VycmVudFRpbGVdO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBkcmFmdGluZyBjb21wYXNzIHJpbmdzXG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTI7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMTIsIDE3NSwgNTUsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIE1hdGgubWluKHcsIGgpICogMC4zNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIE1hdGgubWluKHcsIGgpICogMC40MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgaWYgKHRoaXMudmVydGljZXMubGVuZ3RoIDwgMykgcmV0dXJuO1xuICAgIGNvbnN0IGFuY2hvciA9IHRoaXMudmVydGljZXNbMF07XG5cbiAgICAvLyBTaGFkZSBmb3JtZWQgdHJpYW5nbGVzIHdoZW4gZGlhZ29uYWxzIGFyZSBjb25uZWN0ZWQgKG9yIGZvciBuPTMpXG4gICAgY29uc3Qgc29ydGVkVGFyZ2V0cyA9IFsxLCAuLi5BcnJheS5mcm9tKHRoaXMuY29ubmVjdGVkVGFyZ2V0cykuc29ydCgoYSwgYikgPT4gYSAtIGIpLCB0aGlzLnZlcnRpY2VzLmxlbmd0aCAtIDFdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc29ydGVkVGFyZ2V0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IHZBID0gdGhpcy52ZXJ0aWNlc1tzb3J0ZWRUYXJnZXRzW2ldXTtcbiAgICAgIGNvbnN0IHZCID0gdGhpcy52ZXJ0aWNlc1tzb3J0ZWRUYXJnZXRzW2kgKyAxXV07XG4gICAgICBjb25zdCBpc0NvbXBsZXRlVHJpID0gc29ydGVkVGFyZ2V0c1tpICsgMV0gLSBzb3J0ZWRUYXJnZXRzW2ldID09PSAxO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhbmNob3IueCwgYW5jaG9yLnkpO1xuICAgICAgY3R4LmxpbmVUbyh2QS54LCB2QS55KTtcbiAgICAgIGN0eC5saW5lVG8odkIueCwgdkIueSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNDb21wbGV0ZVRyaVxuICAgICAgICA/IGkgJSAyID09PSAwXG4gICAgICAgICAgPyAncmdiYSgyMTIsIDE3NSwgNTUsIDAuMjIpJ1xuICAgICAgICAgIDogJ3JnYmEoNjMsIDIxMCwgMjE0LCAwLjIpJ1xuICAgICAgICA6ICdyZ2JhKDIyLCA1MCwgMTAyLCAwLjM4KSc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBpZiAoaXNDb21wbGV0ZVRyaSkge1xuICAgICAgICAvLyBEcmF3IFwiMTgwXHUwMEIwXCIgaW5zaWRlIGVhY2ggY29tcGxldGVkIHRyaWFuZ2xlXG4gICAgICAgIGNvbnN0IHR4ID0gKGFuY2hvci54ICsgdkEueCArIHZCLngpIC8gMztcbiAgICAgICAgY29uc3QgdHkgPSAoYW5jaG9yLnkgKyB2QS55ICsgdkIueSkgLyAzO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmU1OGYnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCcxODBcdTAwQjAnLCB0eCwgdHkpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBQb2x5Z29uIG91dGVyIGJvcmRlclxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy52ZXJ0aWNlc1swXS54LCB0aGlzLnZlcnRpY2VzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy52ZXJ0aWNlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLnZlcnRpY2VzW2ldLngsIHRoaXMudmVydGljZXNbaV0ueSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGlzLmlzQ29tcGxldGUoKSA/ICcjZmZlNThmJyA6ICcjZDRhZjM3JztcbiAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRXh0ZXJpb3IgYW5nbGUgdmlzdWFsIGluZGljYXRvciBhdCB2ZXJ0ZXggMSB3aGVuIGNvbXBsZXRlIChzaG93aW5nIDM2MFx1MDBCMCAvIG4pXG4gICAgaWYgKHRoaXMuaXNDb21wbGV0ZSgpICYmIGRlZi5pc1JlZ3VsYXIgJiYgdGhpcy52ZXJ0aWNlcy5sZW5ndGggPj0gMykge1xuICAgICAgY29uc3QgdjAgPSB0aGlzLnZlcnRpY2VzWzBdO1xuICAgICAgY29uc3QgdjEgPSB0aGlzLnZlcnRpY2VzWzFdO1xuICAgICAgY29uc3QgdjIgPSB0aGlzLnZlcnRpY2VzWzJdO1xuICAgICAgY29uc3QgZXh0RGlyID0gTWF0aC5hdGFuMih2MS55IC0gdjAueSwgdjEueCAtIHYwLngpO1xuICAgICAgY29uc3QgbmV4dERpciA9IE1hdGguYXRhbjIodjIueSAtIHYxLnksIHYyLnggLSB2MS54KTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDYzLCAyMTAsIDIxNCwgMC43KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHYxLngsIHYxLnkpO1xuICAgICAgY3R4LmxpbmVUbyh2MS54ICsgTWF0aC5jb3MoZXh0RGlyKSAqIDQ0LCB2MS55ICsgTWF0aC5zaW4oZXh0RGlyKSAqIDQ0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModjEueCwgdjEueSwgMjIsIGV4dERpciwgbmV4dERpcik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzNmZDJkNic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCBtaWRFeHQgPSAoZXh0RGlyICsgbmV4dERpcikgKiAwLjU7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2ZkMmQ2JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChcbiAgICAgICAgYGV4dCAke2RlZi5leHRlcmlvckFuZ2xlfVx1MDBCMGAsXG4gICAgICAgIHYxLnggKyBNYXRoLmNvcyhtaWRFeHQpICogNDIsXG4gICAgICAgIHYxLnkgKyBNYXRoLnNpbihtaWRFeHQpICogNDJcbiAgICAgICk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIENvbm5lY3RlZCBnb2xkZW4gZGlhZ29uYWxzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHRhcmdldElkeCBvZiB0aGlzLmNvbm5lY3RlZFRhcmdldHMpIHtcbiAgICAgIGNvbnN0IHR2ID0gdGhpcy52ZXJ0aWNlc1t0YXJnZXRJZHhdO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmNWQwNjEnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYW5jaG9yLngsIGFuY2hvci55KTtcbiAgICAgIGN0eC5saW5lVG8odHYueCwgdHYueSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBIb3ZlciBwcmV2aWV3IGRpYWdvbmFsXG4gICAgaWYgKHRoaXMuaG92ZXJWZXJ0ZXhJZHggIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGh2ID0gdGhpcy52ZXJ0aWNlc1t0aGlzLmhvdmVyVmVydGV4SWR4XTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyOSwgMTQzLCAwLjc1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhbmNob3IueCwgYW5jaG9yLnkpO1xuICAgICAgY3R4LmxpbmVUbyhodi54LCBodi55KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFZlcnRpY2VzXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDQuNSk7XG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmVydGljZXMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBpZiAodi5pc0FuY2hvcikge1xuICAgICAgICAvLyBHb2xkZW4gYW5jaG9yIHZlcnRleFxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmModi54LCB2LnksIDExLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZDA2MSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmNmNjJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMwYjE4MzAnO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdBJywgdi54LCB2LnkgKyAwLjUpO1xuICAgICAgfSBlbHNlIGlmICh2LmlzVGFyZ2V0ICYmICF2LmNvbm5lY3RlZCkge1xuICAgICAgICAvLyBQdWxzaW5nIGNsaWNrYWJsZSB0YXJnZXQgdmVydGV4XG4gICAgICAgIGNvbnN0IHJpbmdSID0gMTMgKyBwdWxzZSAqIDQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh2LngsIHYueSwgcmluZ1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgICB0aGlzLmhvdmVyVmVydGV4SWR4ID09PSB2LmluZGV4XG4gICAgICAgICAgICA/ICcjZmZlNThmJ1xuICAgICAgICAgICAgOiBgcmdiYSg2MywgMjEwLCAyMTQsICR7KDAuNDUgKyBwdWxzZSAqIDAuNDUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHYueCwgdi55LCA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB0aGlzLmhvdmVyVmVydGV4SWR4ID09PSB2LmluZGV4ID8gJyNmNWQwNjEnIDogJyMzZmQyZDYnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBiMTgzMCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJlZ3VsYXIgLyBjb25uZWN0ZWQgdmVydGV4XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh2LngsIHYueSwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gdi5jb25uZWN0ZWQgPyAnI2Y1ZDA2MScgOiAnI2Q0YWYzNyc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMGIxODMwJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBjb21wdXRlQ2VudHJvaWQsIGNvbXB1dGVUaWxlVmVydGljZXMsIFRJTEVfREVGUyB9IGZyb20gJy4uL2RhdGEvcG9seWdvbnMnO1xuaW1wb3J0IHR5cGUge1xuICBNYXJibGVUZXh0dXJlSWQsXG4gIFBhcnRpY2xlLFxuICBQbGFjZWRUaWxlLFxuICBTaG9ja3dhdmUsXG4gIFRpbGVUeXBlSWQsXG4gIFZlcnRleEh1Yixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENhbWVyYVN0YXRlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHpvb206IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHRhcmdldFpvb206IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBIb3ZlclByZXZpZXcge1xuICBodWJJZDogc3RyaW5nO1xuICB0eXBlOiBUaWxlVHlwZUlkO1xuICBjb3JuZXJJbmRleDogbnVtYmVyO1xuICBzdGFydEFuZ2xlRGVnOiBudW1iZXI7XG4gIGFuZ2xlRGVnOiBudW1iZXI7XG4gIGlzR29sZGVuOiBib29sZWFuO1xuICBwcm9qZWN0ZWRTdW06IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFRleHR1cmVTZXQge1xuICBmbG9vcjogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG4gIG1hcmJsZTogUmVjb3JkPE1hcmJsZVRleHR1cmVJZCwgSFRNTEltYWdlRWxlbWVudCB8IG51bGw+O1xuICBwYXR0ZXJuczoge1xuICAgIGZsb29yOiBDYW52YXNQYXR0ZXJuIHwgbnVsbDtcbiAgICBtYXJibGU6IFJlY29yZDxNYXJibGVUZXh0dXJlSWQsIENhbnZhc1BhdHRlcm4gfCBudWxsPjtcbiAgfTtcbn1cblxuZXhwb3J0IGNsYXNzIE1vc2FpY1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcblxuICBwcml2YXRlIHRleHR1cmVzOiBUZXh0dXJlU2V0ID0ge1xuICAgIGZsb29yOiBudWxsLFxuICAgIG1hcmJsZTogeyBpdm9yeTogbnVsbCwgY29iYWx0OiBudWxsLCB0dXJxdW9pc2U6IG51bGwsIGdvbGQ6IG51bGwgfSxcbiAgICBwYXR0ZXJuczoge1xuICAgICAgZmxvb3I6IG51bGwsXG4gICAgICBtYXJibGU6IHsgaXZvcnk6IG51bGwsIGNvYmFsdDogbnVsbCwgdHVycXVvaXNlOiBudWxsLCBnb2xkOiBudWxsIH0sXG4gICAgfSxcbiAgfTtcblxuICBwcml2YXRlIGR1c3RNb3RlczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyOyBzcGVlZDogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxICsgTWF0aC5yYW5kb20oKSAqIDIuMSxcbiAgICAgICAgc3BlZWQ6IDAuMDA4ICsgTWF0aC5yYW5kb20oKSAqIDAuMDE1LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB0aGlzLmxvYWRUZXh0dXJlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2Uoc3JjOiBzdHJpbmcpOiBQcm9taXNlPEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsPiB7XG4gICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiByZXNvbHZlKGltZyk7XG4gICAgICBpbWcub25lcnJvciA9ICgpID0+IHJlc29sdmUobnVsbCk7XG4gICAgICBpbWcuc3JjID0gc3JjO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBsb2FkVGV4dHVyZXMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgW2Zsb29yLCBpdm9yeSwgY29iYWx0LCB0dXJxdW9pc2UsIGdvbGRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgdGhpcy5sb2FkSW1hZ2UoJ2Fzc2V0cy90ZXh0dXJlcy9wYWxhY2VfZmxvb3IucG5nJyksXG4gICAgICB0aGlzLmxvYWRJbWFnZSgnYXNzZXRzL3RleHR1cmVzL21hcmJsZV9pdm9yeS5wbmcnKSxcbiAgICAgIHRoaXMubG9hZEltYWdlKCdhc3NldHMvdGV4dHVyZXMvbWFyYmxlX2NvYmFsdC5wbmcnKSxcbiAgICAgIHRoaXMubG9hZEltYWdlKCdhc3NldHMvdGV4dHVyZXMvbWFyYmxlX3R1cnF1b2lzZS5wbmcnKSxcbiAgICAgIHRoaXMubG9hZEltYWdlKCdhc3NldHMvdGV4dHVyZXMvbWFyYmxlX2dvbGQucG5nJyksXG4gICAgXSk7XG5cbiAgICB0aGlzLnRleHR1cmVzLmZsb29yID0gZmxvb3I7XG4gICAgdGhpcy50ZXh0dXJlcy5tYXJibGUgPSB7IGl2b3J5LCBjb2JhbHQsIHR1cnF1b2lzZSwgZ29sZCB9O1xuXG4gICAgaWYgKGZsb29yKSB0aGlzLnRleHR1cmVzLnBhdHRlcm5zLmZsb29yID0gdGhpcy5jdHguY3JlYXRlUGF0dGVybihmbG9vciwgJ3JlcGVhdCcpO1xuICAgIGlmIChpdm9yeSkgdGhpcy50ZXh0dXJlcy5wYXR0ZXJucy5tYXJibGUuaXZvcnkgPSB0aGlzLmN0eC5jcmVhdGVQYXR0ZXJuKGl2b3J5LCAncmVwZWF0Jyk7XG4gICAgaWYgKGNvYmFsdCkgdGhpcy50ZXh0dXJlcy5wYXR0ZXJucy5tYXJibGUuY29iYWx0ID0gdGhpcy5jdHguY3JlYXRlUGF0dGVybihjb2JhbHQsICdyZXBlYXQnKTtcbiAgICBpZiAodHVycXVvaXNlKSB0aGlzLnRleHR1cmVzLnBhdHRlcm5zLm1hcmJsZS50dXJxdW9pc2UgPSB0aGlzLmN0eC5jcmVhdGVQYXR0ZXJuKHR1cnF1b2lzZSwgJ3JlcGVhdCcpO1xuICAgIGlmIChnb2xkKSB0aGlzLnRleHR1cmVzLnBhdHRlcm5zLm1hcmJsZS5nb2xkID0gdGhpcy5jdHguY3JlYXRlUGF0dGVybihnb2xkLCAncmVwZWF0Jyk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcikpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgZ2V0U2l6ZSgpOiB7IHdpZHRoOiBudW1iZXI7IGhlaWdodDogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IHdpZHRoOiB0aGlzLndpZHRoLCBoZWlnaHQ6IHRoaXMuaGVpZ2h0IH07XG4gIH1cblxuICBzY3JlZW5Ub1dvcmxkKHN4OiBudW1iZXIsIHN5OiBudW1iZXIsIGNhbTogQ2FtZXJhU3RhdGUpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuaGVpZ2h0ICogMC40MjtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHN4IC0gY3gpIC8gY2FtLnpvb20gKyBjYW0ueCxcbiAgICAgIHk6IChzeSAtIGN5KSAvIGNhbS56b29tICsgY2FtLnksXG4gICAgfTtcbiAgfVxuXG4gIHdvcmxkVG9TY3JlZW4od3g6IG51bWJlciwgd3k6IG51bWJlciwgY2FtOiBDYW1lcmFTdGF0ZSk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjQyO1xuICAgIHJldHVybiB7XG4gICAgICB4OiAod3ggLSBjYW0ueCkgKiBjYW0uem9vbSArIGN4LFxuICAgICAgeTogKHd5IC0gY2FtLnkpICogY2FtLnpvb20gKyBjeSxcbiAgICB9O1xuICB9XG5cbiAgcmVuZGVyKFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBjYW06IENhbWVyYVN0YXRlLFxuICAgIGh1YnM6IFZlcnRleEh1YltdLFxuICAgIGFjdGl2ZUh1YklkOiBzdHJpbmcgfCBudWxsLFxuICAgIGhvdmVyUHJldmlldzogSG92ZXJQcmV2aWV3IHwgbnVsbCxcbiAgICBwYXJ0aWNsZXM6IFBhcnRpY2xlW10sXG4gICAgc2hvY2t3YXZlczogU2hvY2t3YXZlW10sXG4gICAgaXNUaXRsZUJhY2tkcm9wOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuXG4gICAgLy8gMS4gRGVlcCBDb2JhbHQgUGFsYWNlIEZsb29yIEJhY2tkcm9wXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGIxYTM2JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC40MjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5zY2FsZShjYW0uem9vbSwgY2FtLnpvb20pO1xuICAgIGN0eC50cmFuc2xhdGUoLWNhbS54LCAtY2FtLnkpO1xuXG4gICAgdGhpcy5kcmF3Rmxvb3JQYXR0ZXJuKGN0eCwgY2FtLCB3LCBoKTtcbiAgICB0aGlzLmRyYXdBcmNoaXRlY3R1cmFsR3VpZGVzKGN0eCwgaHVicywgdGltZSk7XG5cbiAgICBpZiAoaXNUaXRsZUJhY2tkcm9wKSB7XG4gICAgICB0aGlzLmRyYXdUaXRsZVNob3djYXNlTW9zYWljKGN0eCwgdGltZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERyYXcgcGxhY2VkIHRpbGVzIGZvciBlYWNoIGh1YlxuICAgICAgZm9yIChjb25zdCBodWIgb2YgaHVicykge1xuICAgICAgICB0aGlzLmRyYXdIdWJGbG9vck1lZGFsbGlvbihjdHgsIGh1YiwgaHViLmlkID09PSBhY3RpdmVIdWJJZCwgdGltZSk7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgaHViIG9mIGh1YnMpIHtcbiAgICAgICAgZm9yIChjb25zdCB0aWxlIG9mIGh1Yi50aWxlcykge1xuICAgICAgICAgIHRoaXMuZHJhd1BsYWNlZFRpbGUoY3R4LCBodWIsIHRpbGUsIHRpbWUpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgaG92ZXIgZ2hvc3QgcHJldmlld1xuICAgICAgaWYgKGhvdmVyUHJldmlldykge1xuICAgICAgICBjb25zdCBodWIgPSBodWJzLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IGhvdmVyUHJldmlldy5odWJJZCk7XG4gICAgICAgIGlmIChodWIpIHtcbiAgICAgICAgICB0aGlzLmRyYXdIb3ZlclByZXZpZXcoY3R4LCBodWIsIGhvdmVyUHJldmlldywgdGltZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRHJhdyAzNjBcdTAwQjAgYW5ndWxhciByaW5ncywgY3JhY2tzLCBvdmVybGFwcywgYW5kIGh1YiBjZW50ZXIgY3Jlc3RzXG4gICAgICBmb3IgKGNvbnN0IGh1YiBvZiBodWJzKSB7XG4gICAgICAgIHRoaXMuZHJhd0h1YlZhbGlkYXRpb25PdmVybGF5KGN0eCwgaHViLCBodWIuaWQgPT09IGFjdGl2ZUh1YklkLCB0aW1lKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaG9ja3dhdmVzICYgUGFydGljbGVzIGluIHdvcmxkIHNwYWNlXG4gICAgdGhpcy5kcmF3U2hvY2t3YXZlcyhjdHgsIHNob2Nrd2F2ZXMpO1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcyhjdHgsIHBhcnRpY2xlcyk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU29mdCB2aWduZXR0ZSAmIGZsb2F0aW5nIGdvbGRlbiBkdXN0IG1vdGVzIGluIHNjcmVlbiBzcGFjZVxuICAgIHRoaXMuZHJhd1NjcmVlbkF0bW9zcGhlcmUoY3R4LCB3LCBoLCB0aW1lKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGbG9vclBhdHRlcm4oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY2FtOiBDYW1lcmFTdGF0ZSxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGhhbGZXID0gKHcgLyBjYW0uem9vbSkgKiAwLjcgKyA0MDA7XG4gICAgY29uc3QgaGFsZkggPSAoaCAvIGNhbS56b29tKSAqIDAuNyArIDQwMDtcbiAgICBjb25zdCBsZWZ0ID0gY2FtLnggLSBoYWxmVztcbiAgICBjb25zdCB0b3AgPSBjYW0ueSAtIGhhbGZIO1xuXG4gICAgaWYgKHRoaXMudGV4dHVyZXMucGF0dGVybnMuZmxvb3IpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2NhbGUoMC41LCAwLjUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMudGV4dHVyZXMucGF0dGVybnMuZmxvb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjUyO1xuICAgICAgY3R4LmZpbGxSZWN0KGxlZnQgKiAyLCB0b3AgKiAyLCBoYWxmVyAqIDQsIGhhbGZIICogNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSByYWRpYWwgcGFsYWNlIHNwb3RsaWdodCBvdmVyIGNvdXJ0eWFyZCBjZW50ZXJcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIDQwLCAwLCAwLCA2ODApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDM4LCA4MiwgMTU4LCAwLjI0KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDE1LCAzNSwgNzEsIDAuMDgpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNSwgMTIsIDI2LCAwLjUyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdChsZWZ0LCB0b3AsIGhhbGZXICogMiwgaGFsZkggKiAyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FyY2hpdGVjdHVyYWxHdWlkZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgaHViczogVmVydGV4SHViW10sXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjEyLCAxNzUsIDU1LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcblxuICAgIC8vIENvbm5lY3RpbmcgZ29sZGVuIGFyY2hpdGVjdHVyYWwgbGluZXMgYmV0d2VlbiBodWJzXG4gICAgaWYgKGh1YnMubGVuZ3RoID4gMSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBodWJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IGh1YnMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICBjdHgubW92ZVRvKGh1YnNbaV0ueCwgaHVic1tpXS55KTtcbiAgICAgICAgICBjdHgubGluZVRvKGh1YnNbal0ueCwgaHVic1tqXS55KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA4XSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIE91dGVyIGNvdXJ0eWFyZCBvcm5hbWVudGFsIHJpbmdcbiAgICBjb25zdCBwdWxzZSA9IDAuMTIgKyAwLjA0ICogTWF0aC5zaW4odGltZSAqIDEuMSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjEyLCAxNzUsIDU1LCAke3B1bHNlLnRvRml4ZWQoMyl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCAzODAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgMzkyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0h1YkZsb29yTWVkYWxsaW9uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGh1YjogVmVydGV4SHViLFxuICAgIGlzQWN0aXZlOiBib29sZWFuLFxuICAgIHRpbWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoaHViLngsIGh1Yi55KTtcblxuICAgIC8vIFN1YnRsZSByZWNlc3NlZCBmbG9vciBjb21wYXNzIGJlbmVhdGggdGhlIGh1YlxuICAgIGNvbnN0IHIgPSAxMTI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNBY3RpdmVcbiAgICAgID8gJ3JnYmEoMjQ1LCAyMDgsIDk3LCAwLjMyKSdcbiAgICAgIDogJ3JnYmEoMjEyLCAxNzUsIDU1LCAwLjE4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzQWN0aXZlID8gMS44IDogMS4xO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyAxMiBjb21wYXNzIHRpY2sgbWFya3MgKGV2ZXJ5IDMwXHUwMEIwKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA2O1xuICAgICAgY29uc3QgaW5uZXIgPSBpICUgMyA9PT0gMCA/IHIgLSAxMCA6IHIgLSA1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhNYXRoLmNvcyhhKSAqIGlubmVyLCBNYXRoLnNpbihhKSAqIGlubmVyKTtcbiAgICAgIGN0eC5saW5lVG8oTWF0aC5jb3MoYSkgKiByLCBNYXRoLnNpbihhKSAqIHIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFNvZnQgZ2xvdyB3aGVuIGFjdGl2ZVxuICAgIGlmIChpc0FjdGl2ZSAmJiBodWIuc3RhdHVzICE9PSAnbG9ja2VkJykge1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCA4LCAwLCAwLCA2OCk7XG4gICAgICBjb25zdCBhID0gMC4xNiArIDAuMDYgKiBNYXRoLnNpbih0aW1lICogMyk7XG4gICAgICBnLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNDUsIDIwOCwgOTcsICR7YS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0NSwgMjA4LCA5NywgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCA2OCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhY2VkVGlsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBodWI6IFZlcnRleEh1YixcbiAgICB0aWxlOiBQbGFjZWRUaWxlLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBzaG93TGFiZWw6IGJvb2xlYW4gPSB0cnVlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IFRJTEVfREVGU1t0aWxlLnR5cGVdO1xuICAgIGNvbnN0IHB0cyA9IGNvbXB1dGVUaWxlVmVydGljZXMoaHViLngsIGh1Yi55LCB0aWxlLnR5cGUsIHRpbGUuc3RhcnRBbmdsZURlZywgdGlsZS5jb3JuZXJJbmRleCk7XG5cbiAgICAvLyBTdWJ0bGUgcG9wLWluIHNjYWxlIGFyb3VuZCBodWIgdmVydGV4XG4gICAgY29uc3QgYWdlID0gTWF0aC5tYXgoMCwgdGltZSAtIHRpbGUucGxhY2VkQXQpO1xuICAgIGNvbnN0IHNldHRsZSA9IGFnZSA8IDAuMjIgPyAwLjg4ICsgMC4xMiAqICgxIC0gTWF0aC5wb3coMSAtIGFnZSAvIDAuMjIsIDMpKSA6IDE7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGlmIChzZXR0bGUgPCAxKSB7XG4gICAgICBjdHgudHJhbnNsYXRlKGh1Yi54LCBodWIueSk7XG4gICAgICBjdHguc2NhbGUoc2V0dGxlLCBzZXR0bGUpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSgtaHViLngsIC1odWIueSk7XG4gICAgfVxuXG4gICAgLy8gUG9seWdvbiBwYXRoXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY3R4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAvLyBEcm9wIHNoYWRvdyBmb3IgcmFpc2VkIG1hcmJsZSBpbmxheSBmZWVsXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSg0LCAxMCwgMjQsIDAuNTUpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMztcblxuICAgIC8vIFRleHR1cmUgZmlsbFxuICAgIGNvbnN0IHRleEtleTogTWFyYmxlVGV4dHVyZUlkID0gdGlsZS5pc0dvbGRlbiA/ICdnb2xkJyA6IGRlZi50ZXh0dXJlO1xuICAgIGNvbnN0IHBhdHRlcm4gPSB0aGlzLnRleHR1cmVzLnBhdHRlcm5zLm1hcmJsZVt0ZXhLZXldO1xuICAgIGlmIChwYXR0ZXJuKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmNsaXAoKTtcbiAgICAgIGN0eC5zY2FsZSgwLjMyLCAwLjMyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYXR0ZXJuO1xuICAgICAgY3R4LmZpbGxSZWN0KC00MDAwLCAtNDAwMCwgODAwMCwgODAwMCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGlsZS5pc0dvbGRlbiA/ICcjZTViZjRiJyA6IGRlZi5hY2NlbnRDb2xvcjtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBTdWJ0bGUgY29sb3Igd2FzaCBmb3IgcmVhZGFiaWxpdHkgYW5kIGNvaGVzaW9uXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguY2xpcCgpO1xuICAgIGlmICh0aWxlLmlzR29sZGVuKSB7XG4gICAgICBjb25zdCBzaGltbWVyID0gMC4xNCArIDAuMDggKiBNYXRoLnNpbih0aW1lICogMi44ICsgdGlsZS5zdGFydEFuZ2xlRGVnICogMC4wNSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQ1LCAyMDgsIDk3LCAke3NoaW1tZXIudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfSBlbHNlIGlmIChkZWYudGV4dHVyZSA9PT0gJ2NvYmFsdCcpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOCwgNDQsIDk2LCAwLjIyKSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH0gZWxzZSBpZiAoZGVmLnRleHR1cmUgPT09ICd0dXJxdW9pc2UnKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjAsIDExOCwgMTM0LCAwLjE4KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIElubmVyIGZpbGlncmVlIGluc2V0IGJvcmRlclxuICAgIGNvbnN0IGNlbnRyb2lkID0gY29tcHV0ZUNlbnRyb2lkKHB0cyk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBpeCA9IGNlbnRyb2lkLnggKyAocHRzW2ldLnggLSBjZW50cm9pZC54KSAqIDAuODI7XG4gICAgICBjb25zdCBpeSA9IGNlbnRyb2lkLnkgKyAocHRzW2ldLnkgLSBjZW50cm9pZC55KSAqIDAuODI7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhpeCwgaXkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKGl4LCBpeSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aWxlLmlzR29sZGVuXG4gICAgICA/ICdyZ2JhKDI1NSwgMjQ0LCAxOTAsIDAuNzIpJ1xuICAgICAgOiAncmdiYSgyMTIsIDE3NSwgNTUsIDAuNDIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEludGVyaW9yIGFuZ2xlIGFyYyB3ZWRnZSBhdCB0aGUgaHViIHZlcnRleFxuICAgIGNvbnN0IHN0YXJ0UmFkID0gKHRpbGUuc3RhcnRBbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgIGNvbnN0IGVuZFJhZCA9ICgodGlsZS5zdGFydEFuZ2xlRGVnICsgdGlsZS5hbmdsZURlZykgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhodWIueCwgaHViLnkpO1xuICAgIGN0eC5hcmMoaHViLngsIGh1Yi55LCAzMiwgc3RhcnRSYWQsIGVuZFJhZCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB0aWxlLmlzR29sZGVuXG4gICAgICA/ICdyZ2JhKDI0NSwgMjA4LCA5NywgMC4zNCknXG4gICAgICA6ICdyZ2JhKDIxMiwgMTc1LCA1NSwgMC4yNCknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGlsZS5pc0dvbGRlbiA/ICcjZmZmMmIyJyA6ICcjZjVkMDYxJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGh1Yi54LCBodWIueSwgMzIsIHN0YXJ0UmFkLCBlbmRSYWQpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQnVybmlzaGVkIGdvbGQgbW9ydGFyIG91dGVyIGJvcmRlclxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRpbGUuaXNHb2xkZW4gPyAnI2ZmZTk5NCcgOiAnI2Q0YWYzNyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHRpbGUuaXNHb2xkZW4gPyAyLjYgOiAyLjA7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ3Jpc3AgZGVncmVlIGxhYmVsIGluc2lkZSB0aWxlIG5lYXIgY2VudHJvaWRcbiAgICBpZiAoc2hvd0xhYmVsKSB7XG4gICAgICBjb25zdCBtaWRSYWQgPSAoKHRpbGUuc3RhcnRBbmdsZURlZyArIHRpbGUuYW5nbGVEZWcgKiAwLjUpICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBsYWJlbERpc3QgPSB0aWxlLmFuZ2xlRGVnIDw9IDQ1ID8gNTQgOiA0NDtcbiAgICAgIGNvbnN0IGx4ID0gaHViLnggKyBNYXRoLmNvcyhtaWRSYWQpICogbGFiZWxEaXN0O1xuICAgICAgY29uc3QgbHkgPSBodWIueSArIE1hdGguc2luKG1pZFJhZCkgKiBsYWJlbERpc3Q7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY29uc3QgdGV4dCA9IHRpbGUuaXNHb2xkZW4gPyBgJHt0aWxlLmFuZ2xlRGVnfVx1MDBCMCBcdTI3MjZgIDogYCR7dGlsZS5hbmdsZURlZ31cdTAwQjBgO1xuICAgICAgY29uc3QgbWV0cmljcyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KTtcbiAgICAgIGNvbnN0IHBhZFcgPSBtZXRyaWNzLndpZHRoICsgMTA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEsIDI0LCA0OCwgMC43OCknO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBseCAtIHBhZFcgLyAyLCBseSAtIDEwLCBwYWRXLCAyMCwgNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRpbGUuaXNHb2xkZW4gPyAnI2ZmZTU4ZicgOiAnI2Y3ZjNlOCc7XG4gICAgICBjdHguZmlsbFRleHQodGV4dCwgbHgsIGx5ICsgMC41KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hvdmVyUHJldmlldyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBodWI6IFZlcnRleEh1YixcbiAgICBwcmV2aWV3OiBIb3ZlclByZXZpZXcsXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHB0cyA9IGNvbXB1dGVUaWxlVmVydGljZXMoXG4gICAgICBodWIueCxcbiAgICAgIGh1Yi55LFxuICAgICAgcHJldmlldy50eXBlLFxuICAgICAgcHJldmlldy5zdGFydEFuZ2xlRGVnLFxuICAgICAgcHJldmlldy5jb3JuZXJJbmRleFxuICAgICk7XG5cbiAgICBjb25zdCB3aWxsTG9jayA9IE1hdGguYWJzKHByZXZpZXcucHJvamVjdGVkU3VtIC0gMzYwKSA8IDAuMDE7XG4gICAgY29uc3Qgd2lsbE92ZXJsYXAgPSBwcmV2aWV3LnByb2plY3RlZFN1bSA+IDM2MC4wMTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjIgKiBNYXRoLnNpbih0aW1lICogNSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgaWYgKHdpbGxMb2NrKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQ1LCAyMDgsIDk3LCAkeygwLjI4ICsgcHVsc2UgKiAwLjE1KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmU1OGYnO1xuICAgIH0gZWxzZSBpZiAod2lsbE92ZXJsYXApIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDkyLCAxMDgsICR7KDAuMjIgKyBwdWxzZSAqIDAuMTIpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmNmI3YSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwcmV2aWV3LmlzR29sZGVuXG4gICAgICAgID8gJ3JnYmEoMjQ1LCAyMDgsIDk3LCAwLjI0KSdcbiAgICAgICAgOiAncmdiYSg2MywgMjEwLCAyMTQsIDAuMjIpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHByZXZpZXcuaXNHb2xkZW4gPyAnI2Y1ZDA2MScgOiAnIzVjZTFlNic7XG4gICAgfVxuXG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNV0pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gUHJldmlldyBsYWJlbFxuICAgIGNvbnN0IGMgPSBjb21wdXRlQ2VudHJvaWQocHRzKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTNweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY29uc3QgbXNnID0gd2lsbExvY2tcbiAgICAgID8gYCske3ByZXZpZXcuYW5nbGVEZWd9XHUwMEIwIFx1MjE5MiAzNjBcdTAwQjAgXHUyNzEzYFxuICAgICAgOiB3aWxsT3ZlcmxhcFxuICAgICAgICA/IGArJHtwcmV2aWV3LmFuZ2xlRGVnfVx1MDBCMCBcdTIxOTIgJHtwcmV2aWV3LnByb2plY3RlZFN1bX1cdTAwQjAhYFxuICAgICAgICA6IGArJHtwcmV2aWV3LmFuZ2xlRGVnfVx1MDBCMCAoJHszNjAgLSBwcmV2aWV3LnByb2plY3RlZFN1bX1cdTAwQjAgbGVmdClgO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KG1zZykud2lkdGggKyAxNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDIyLCA0NiwgMC45KSc7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBjLnggLSB0dyAvIDIsIGMueSAtIDExLCB0dywgMjIsIDYpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gd2lsbExvY2sgPyAnI2Y1ZDA2MScgOiB3aWxsT3ZlcmxhcCA/ICcjZmY1YzZjJyA6ICcjM2ZkMmQ2JztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gd2lsbExvY2sgPyAnI2ZmZTU4ZicgOiB3aWxsT3ZlcmxhcCA/ICcjZmY4ZTk5JyA6ICcjZjdmM2U4JztcbiAgICBjdHguZmlsbFRleHQobXNnLCBjLngsIGMueSArIDAuNSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SHViVmFsaWRhdGlvbk92ZXJsYXkoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgaHViOiBWZXJ0ZXhIdWIsXG4gICAgaXNBY3RpdmU6IGJvb2xlYW4sXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBTdWJ0bGUgdHJlbWJsZSBvbiBvdmVybGFwIHdhcm5pbmdcbiAgICBjb25zdCB3YXJuQWdlID0gdGltZSAtIGh1Yi53YXJuQXQ7XG4gICAgbGV0IHNoYWtlWCA9IDA7XG4gICAgaWYgKGh1Yi5zdGF0dXMgPT09ICdvdmVybGFwJyAmJiB3YXJuQWdlID49IDAgJiYgd2FybkFnZSA8IDAuMzUpIHtcbiAgICAgIHNoYWtlWCA9IE1hdGguc2luKHdhcm5BZ2UgKiA1NSkgKiA0ICogKDEgLSB3YXJuQWdlIC8gMC4zNSk7XG4gICAgfVxuXG4gICAgY3R4LnRyYW5zbGF0ZShodWIueCArIHNoYWtlWCwgaHViLnkpO1xuXG4gICAgLy8gSWYgZ2FwICg8MzYwIGFuZCA+MCksIGRyYXcgZ2xvd2luZyBhbWJlci9jeWFuIGNyYWNrIHdlZGdlXG4gICAgaWYgKGh1Yi5zdGF0dXMgPT09ICdnYXAnICYmIGh1Yi50aWxlcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBsYXN0ID0gaHViLnRpbGVzW2h1Yi50aWxlcy5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IGdhcFN0YXJ0RGVnID0gbGFzdC5zdGFydEFuZ2xlRGVnICsgbGFzdC5hbmdsZURlZztcbiAgICAgIGNvbnN0IGdhcERlZyA9IDM2MCAtIGh1Yi5zdW1EZWc7XG4gICAgICBjb25zdCBhMCA9IChnYXBTdGFydERlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgYTEgPSAoKGdhcFN0YXJ0RGVnICsgZ2FwRGVnKSAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgbWlkID0gKGEwICsgYTEpICogMC41O1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRpbWUgKiA0LjIpO1xuXG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIDgsIDAsIDAsIDg2KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMTkwLCA4NSwgJHsoMC41NSAqIHB1bHNlKS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNiwgYHJnYmEoNjMsIDIxMCwgMjE0LCAkeygwLjI4ICogcHVsc2UpLnRvRml4ZWQoMyl9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNjMsIDIxMCwgMjE0LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgY3R4LmFyYygwLCAwLCA4NiwgYTAsIGExKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEdsb3dpbmcgY3JhY2sgcmF5IGRvd24gdGhlIGNlbnRlciBvZiB0aGUgZ2FwXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDIwOCwgMTEwLCAkeygwLjc1ICogcHVsc2UpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhNYXRoLmNvcyhtaWQpICogMTYsIE1hdGguc2luKG1pZCkgKiAxNik7XG4gICAgICBjdHgubGluZVRvKE1hdGguY29zKG1pZCkgKiA3NiwgTWF0aC5zaW4obWlkKSAqIDc2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gR2FwIGFyYyBib3JkZXJcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZiZTU1JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgNDQsIGEwLCBhMSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIElmIG92ZXJsYXAgKD4zNjApLCBkcmF3IGdsb3dpbmcgY3JpbXNvbiB3YXJuaW5nIGFyY1xuICAgIGlmIChodWIuc3RhdHVzID09PSAnb3ZlcmxhcCcpIHtcbiAgICAgIGNvbnN0IG92ZXJEZWcgPSBodWIuc3VtRGVnIC0gMzYwO1xuICAgICAgY29uc3QgYmFzZSA9IChodWIuYmFzZUFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBlbmQgPSAoKGh1Yi5iYXNlQW5nbGVEZWcgKyBNYXRoLm1pbigzNjAsIG92ZXJEZWcpKSAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjYgKyAwLjM1ICogTWF0aC5zaW4odGltZSAqIDcpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCA3MiwgOTIsICR7KDAuNDIgKiBwdWxzZSkudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgMCk7XG4gICAgICBjdHguYXJjKDAsIDAsIDc0LCBiYXNlLCBlbmQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjVjNmMnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgNDYsIGJhc2UsIGVuZCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gSHViIGNlbnRlciBnb2xkZW4gbWVkYWxsaW9uXG4gICAgY29uc3QgaHViUmFkaXVzID0gaHViLnN0YXR1cyA9PT0gJ2xvY2tlZCcgPyAxOCA6IDE1O1xuICAgIGlmIChodWIuc3RhdHVzID09PSAnbG9ja2VkJykge1xuICAgICAgLy8gUmFkaWFudCBnb2xkZW4gYXVyYVxuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCA2LCAwLCAwLCA0Mik7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIzMiwgMTM4LCAwLjg1KScpO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgyMTIsIDE3NSwgNTUsIDAuMzIpJyk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMTIsIDE3NSwgNTUsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgNDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgaHViUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICBodWIuc3RhdHVzID09PSAnbG9ja2VkJ1xuICAgICAgICA/ICcjZjVkMDYxJ1xuICAgICAgICA6IGh1Yi5zdGF0dXMgPT09ICdvdmVybGFwJ1xuICAgICAgICAgID8gJyM4YzFkMmMnXG4gICAgICAgICAgOiAnIzEwMjQ0YSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gaXNBY3RpdmUgfHwgaHViLnN0YXR1cyA9PT0gJ2xvY2tlZCcgPyAyLjYgOiAxLjg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIGh1Yi5zdGF0dXMgPT09ICdvdmVybGFwJ1xuICAgICAgICA/ICcjZmY1YzZjJ1xuICAgICAgICA6IGh1Yi5zdGF0dXMgPT09ICdsb2NrZWQnXG4gICAgICAgICAgPyAnI2ZmZjZjYydcbiAgICAgICAgICA6ICcjZjVkMDYxJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBzdGFyIG9yIGNoZWNrbWFyayBpY29uXG4gICAgY3R4LmZpbGxTdHlsZSA9IGh1Yi5zdGF0dXMgPT09ICdsb2NrZWQnID8gJyMwYjE4MzAnIDogJyNmNWQwNjEnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoaHViLnN0YXR1cyA9PT0gJ2xvY2tlZCcgPyAnXHUyNzEzJyA6ICdcdTI3MjYnLCAwLCAwLjUpO1xuXG4gICAgLy8gU3RhdHVzIHBpbGwgY2xlYW5seSBwb3NpdGlvbmVkIGJlbG93IHRoZSBodWJcbiAgICBjb25zdCBwaWxsWSA9IDEyODtcbiAgICBsZXQgc3RhdHVzVGV4dCA9IGAke2h1Yi5sYWJlbH0gXHUwMEI3IDBcdTAwQjAgLyAzNjBcdTAwQjBgO1xuICAgIGxldCBib3JkZXJDb2xvciA9ICdyZ2JhKDIxMiwgMTc1LCA1NSwgMC42NSknO1xuICAgIGxldCB0ZXh0Q29sb3IgPSAnI2Y3ZjNlOCc7XG5cbiAgICBpZiAoaHViLnN0YXR1cyA9PT0gJ2xvY2tlZCcpIHtcbiAgICAgIGNvbnN0IGhhc0dvbGQgPSBodWIudGlsZXMuc29tZSgodCkgPT4gdC5pc0dvbGRlbik7XG4gICAgICBzdGF0dXNUZXh0ID0gaGFzR29sZCA/IGAzNjBcdTAwQjAgU0VBTEVEIFx1MDBCNyAyXHUwMEQ3IEdPTERgIDogYDM2MFx1MDBCMCBTRUFMRUQgXHUyNzEzYDtcbiAgICAgIGJvcmRlckNvbG9yID0gJyNmZmU1OGYnO1xuICAgICAgdGV4dENvbG9yID0gJyNmZmU1OGYnO1xuICAgIH0gZWxzZSBpZiAoaHViLnN0YXR1cyA9PT0gJ2dhcCcpIHtcbiAgICAgIGNvbnN0IHJlbSA9IE1hdGgucm91bmQoKDM2MCAtIGh1Yi5zdW1EZWcpICogMTApIC8gMTA7XG4gICAgICBzdGF0dXNUZXh0ID0gYCR7TWF0aC5yb3VuZChodWIuc3VtRGVnKX1cdTAwQjAgLyAzNjBcdTAwQjAgXHUwMEI3ICR7cmVtfVx1MDBCMCBnYXBgO1xuICAgICAgYm9yZGVyQ29sb3IgPSAnI2ZmYmU1NSc7XG4gICAgICB0ZXh0Q29sb3IgPSAnI2ZmZDI3ZCc7XG4gICAgfSBlbHNlIGlmIChodWIuc3RhdHVzID09PSAnb3ZlcmxhcCcpIHtcbiAgICAgIGNvbnN0IG92ZXIgPSBNYXRoLnJvdW5kKChodWIuc3VtRGVnIC0gMzYwKSAqIDEwKSAvIDEwO1xuICAgICAgc3RhdHVzVGV4dCA9IGAke01hdGgucm91bmQoaHViLnN1bURlZyl9XHUwMEIwIC8gMzYwXHUwMEIwIFx1MDBCNyAke292ZXJ9XHUwMEIwIG92ZXJsYXAhYDtcbiAgICAgIGJvcmRlckNvbG9yID0gJyNmZjVjNmMnO1xuICAgICAgdGV4dENvbG9yID0gJyNmZjk0OWYnO1xuICAgIH1cblxuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY29uc3QgcGlsbFcgPSBNYXRoLm1heCgxMjgsIGN0eC5tZWFzdXJlVGV4dChzdGF0dXNUZXh0KS53aWR0aCArIDIwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDIyLCA0NiwgMC45KSc7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtcGlsbFcgLyAyLCBwaWxsWSAtIDEzLCBwaWxsVywgMjYsIDgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm9yZGVyQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHRleHRDb2xvcjtcbiAgICBjdHguZmlsbFRleHQoc3RhdHVzVGV4dCwgMCwgcGlsbFkgKyAwLjUpO1xuXG4gICAgLy8gT3B0aW9uYWwgc3VidGxlIGhpbnQgbGluZSBiZWxvdyBwaWxsIHdoZW4gZW1wdHkgb3IgaW5jb21wbGV0ZVxuICAgIGlmIChodWIuaGludCAmJiBodWIuc3RhdHVzICE9PSAnbG9ja2VkJykge1xuICAgICAgY3R4LmZvbnQgPSAnNDAwIDEycHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMTQsIDIwNiwgMTg0LCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFRleHQoaHViLmhpbnQsIDAsIHBpbGxZICsgMjMpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaXRsZVNob3djYXNlTW9zYWljKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBMaXZlIHNsb3dseSByb3RhdGluZyBBcmNoaW1lZGVhbiA0LjYuMTIgKyAzLjYuMy42IHBhbGFjZSBtb3NhaWMgYmVoaW5kIHRoZSB0aXRsZSBjYXJkXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgucm90YXRlKHRpbWUgKiAwLjA0NSk7XG5cbiAgICBjb25zdCBzaG93Y2FzZUh1YjogVmVydGV4SHViID0ge1xuICAgICAgaWQ6ICdzaG93Y2FzZScsXG4gICAgICBsYWJlbDogJycsXG4gICAgICB4OiAwLFxuICAgICAgeTogMCxcbiAgICAgIGJhc2VBbmdsZURlZzogMCxcbiAgICAgIHRpbGVzOiBbXSxcbiAgICAgIHN1bURlZzogMzYwLFxuICAgICAgc3RhdHVzOiAnbG9ja2VkJyxcbiAgICAgIHNjb3JlZDogdHJ1ZSxcbiAgICAgIGxvY2tlZEF0OiAwLFxuICAgICAgd2FybkF0OiAtMTAsXG4gICAgfTtcblxuICAgIGNvbnN0IHJpbmdTcGVjczogQXJyYXk8eyB0eXBlOiBUaWxlVHlwZUlkOyBhbmdsZTogbnVtYmVyOyBpc0dvbGQ6IGJvb2xlYW4gfT4gPSBbXG4gICAgICB7IHR5cGU6ICdoZXhhZ29uJywgYW5nbGU6IDEyMCwgaXNHb2xkOiBmYWxzZSB9LFxuICAgICAgeyB0eXBlOiAnc3F1YXJlJywgYW5nbGU6IDkwLCBpc0dvbGQ6IHRydWUgfSxcbiAgICAgIHsgdHlwZTogJ3RyaWFuZ2xlJywgYW5nbGU6IDYwLCBpc0dvbGQ6IGZhbHNlIH0sXG4gICAgICB7IHR5cGU6ICdzcXVhcmUnLCBhbmdsZTogOTAsIGlzR29sZDogZmFsc2UgfSxcbiAgICBdO1xuXG4gICAgbGV0IGN1ckFuZ2xlID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJpbmdTcGVjcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcyA9IHJpbmdTcGVjc1tpXTtcbiAgICAgIGNvbnN0IHRpbGU6IFBsYWNlZFRpbGUgPSB7XG4gICAgICAgIGlkOiBgc2hvd18ke2l9YCxcbiAgICAgICAgdHlwZTogcy50eXBlLFxuICAgICAgICBjb3JuZXJJbmRleDogMCxcbiAgICAgICAgc3RhcnRBbmdsZURlZzogY3VyQW5nbGUsXG4gICAgICAgIGFuZ2xlRGVnOiBzLmFuZ2xlLFxuICAgICAgICBpc0dvbGRlbjogcy5pc0dvbGQsXG4gICAgICAgIHBsYWNlZEF0OiAtMTAsXG4gICAgICB9O1xuICAgICAgdGhpcy5kcmF3UGxhY2VkVGlsZShjdHgsIHNob3djYXNlSHViLCB0aWxlLCB0aW1lLCBmYWxzZSk7XG4gICAgICBjdXJBbmdsZSArPSBzLmFuZ2xlO1xuICAgIH1cblxuICAgIC8vIFN1cnJvdW5kaW5nIHNhdGVsbGl0ZSByb3NldHRlc1xuICAgIGNvbnN0IHNhdGVsbGl0ZXMgPSBbXG4gICAgICB7IHg6IC0yNDAsIHk6IC0xMjAgfSxcbiAgICAgIHsgeDogMjQwLCB5OiAtMTIwIH0sXG4gICAgICB7IHg6IC0yNDAsIHk6IDE0MCB9LFxuICAgICAgeyB4OiAyNDAsIHk6IDE0MCB9LFxuICAgIF07XG4gICAgZm9yIChsZXQgc0lkeCA9IDA7IHNJZHggPCBzYXRlbGxpdGVzLmxlbmd0aDsgc0lkeCsrKSB7XG4gICAgICBjb25zdCBzYXQgPSBzYXRlbGxpdGVzW3NJZHhdO1xuICAgICAgY29uc3Qgc2F0SHViOiBWZXJ0ZXhIdWIgPSB7IC4uLnNob3djYXNlSHViLCB4OiBzYXQueCwgeTogc2F0LnkgfTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNjsgaysrKSB7XG4gICAgICAgIHRoaXMuZHJhd1BsYWNlZFRpbGUoXG4gICAgICAgICAgY3R4LFxuICAgICAgICAgIHNhdEh1YixcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogYHNhdF8ke3NJZHh9XyR7a31gLFxuICAgICAgICAgICAgdHlwZTogJ3RyaWFuZ2xlJyxcbiAgICAgICAgICAgIGNvcm5lckluZGV4OiAwLFxuICAgICAgICAgICAgc3RhcnRBbmdsZURlZzogayAqIDYwICsgc0lkeCAqIDE1LFxuICAgICAgICAgICAgYW5nbGVEZWc6IDYwLFxuICAgICAgICAgICAgaXNHb2xkZW46IGsgJSAyID09PSAwLFxuICAgICAgICAgICAgcGxhY2VkQXQ6IC0xMCxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHRpbWUsXG4gICAgICAgICAgZmFsc2VcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hvY2t3YXZlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2hvY2t3YXZlczogU2hvY2t3YXZlW10pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHN3IG9mIHNob2Nrd2F2ZXMpIHtcbiAgICAgIGNvbnN0IHQgPSAxIC0gc3cubGlmZSAvIHN3Lm1heExpZmU7XG4gICAgICBjb25zdCByID0gc3cucmFkaXVzICsgKHN3Lm1heFJhZGl1cyAtIHN3LnJhZGl1cykgKiAoMSAtIE1hdGgucG93KDEgLSB0LCAzKSk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsICgxIC0gdCkgKiAwLjg1KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdy5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNSAqICgxIC0gdCkgKyAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzdy54LCBzdy55LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcGFydGljbGVzOiBQYXJ0aWNsZVtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAocC5saWZlIC8gcC5tYXhMaWZlKSAqIHAuYWxwaGEpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjcmVlbkF0bW9zcGhlcmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gRmxvYXRpbmcgYW1iaWVudCBnb2xkIGR1c3QgbW90ZXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgY29uc3QgeCA9ICgobS54ICsgdGltZSAqIG0uc3BlZWQgKiAwLjMpICUgMSkgKiB3O1xuICAgICAgY29uc3QgeSA9ICgobS55IC0gdGltZSAqIG0uc3BlZWQgKyAxMCkgJSAxKSAqIGg7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMTQgKyAwLjE0ICogTWF0aC5zaW4odGltZSAqIDEuNiArIG0ucGhhc2UpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0NSwgMjA4LCA5NywgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcik7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHIpO1xuICAgIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ09NTUlTU0lPTlMsIFRJTEVfT1JERVIgfSBmcm9tICcuLi9kYXRhL3BvbHlnb25zJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEsIFRpbGVUeXBlSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3RpbGV3cmlnaHRfc2F2ZV92MSc7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdoaWdoX3Njb3JlJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHByZXN0aWdlOiAwLFxuICB1bmxvY2tlZFBvbHlnb25zOiBbJ3RyaWFuZ2xlJywgJ3NxdWFyZSddLFxuICBmb3JnZWRQb2x5Z29uczogWyd0cmlhbmdsZSddLFxuICBjb21wbGV0ZWRDb21taXNzaW9uczogW10sXG4gIGN1cnJlbnRDb21taXNzaW9uSW5kZXg6IDAsXG4gIGdvbGRlbk1hcmJsZVVubG9ja2VkOiBmYWxzZSxcbiAgZ29sZGVuTWFyYmxlQ2hhcmdlczogMCxcbn07XG5cbmZ1bmN0aW9uIHNhbml0aXplVGlsZUFycmF5KGFycjogdW5rbm93biwgZmFsbGJhY2s6IFRpbGVUeXBlSWRbXSk6IFRpbGVUeXBlSWRbXSB7XG4gIGlmICghQXJyYXkuaXNBcnJheShhcnIpKSByZXR1cm4gWy4uLmZhbGxiYWNrXTtcbiAgY29uc3QgdmFsaWQgPSBuZXcgU2V0PHN0cmluZz4oVElMRV9PUkRFUik7XG4gIGNvbnN0IG91dDogVGlsZVR5cGVJZFtdID0gW107XG4gIGZvciAoY29uc3QgaXRlbSBvZiBhcnIpIHtcbiAgICBpZiAodHlwZW9mIGl0ZW0gPT09ICdzdHJpbmcnICYmIHZhbGlkLmhhcyhpdGVtKSAmJiAhb3V0LmluY2x1ZGVzKGl0ZW0gYXMgVGlsZVR5cGVJZCkpIHtcbiAgICAgIG91dC5wdXNoKGl0ZW0gYXMgVGlsZVR5cGVJZCk7XG4gICAgfVxuICB9XG4gIHJldHVybiBvdXQubGVuZ3RoID4gMCA/IG91dCA6IFsuLi5mYWxsYmFja107XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkR2FtZVNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IGlkeCA9IE51bWJlci5pc0Zpbml0ZShyYXcuY3VycmVudENvbW1pc3Npb25JbmRleClcbiAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKENPTU1JU1NJT05TLmxlbmd0aCAtIDEsIE1hdGguZmxvb3IocmF3LmN1cnJlbnRDb21taXNzaW9uSW5kZXghKSkpXG4gICAgOiAwO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgcHJlc3RpZ2U6IE51bWJlci5pc0Zpbml0ZShyYXcucHJlc3RpZ2UpICYmIHJhdy5wcmVzdGlnZSEgPj0gMCA/IE1hdGguZmxvb3IocmF3LnByZXN0aWdlISkgOiAwLFxuICAgIHVubG9ja2VkUG9seWdvbnM6IHNhbml0aXplVGlsZUFycmF5KHJhdy51bmxvY2tlZFBvbHlnb25zLCBERUZBVUxUX1NBVkUudW5sb2NrZWRQb2x5Z29ucyksXG4gICAgZm9yZ2VkUG9seWdvbnM6IHNhbml0aXplVGlsZUFycmF5KHJhdy5mb3JnZWRQb2x5Z29ucywgREVGQVVMVF9TQVZFLmZvcmdlZFBvbHlnb25zKSxcbiAgICBjb21wbGV0ZWRDb21taXNzaW9uczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkQ29tbWlzc2lvbnMpXG4gICAgICA/IHJhdy5jb21wbGV0ZWRDb21taXNzaW9ucy5maWx0ZXIoKHgpOiB4IGlzIHN0cmluZyA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpXG4gICAgICA6IFtdLFxuICAgIGN1cnJlbnRDb21taXNzaW9uSW5kZXg6IGlkeCxcbiAgICBnb2xkZW5NYXJibGVVbmxvY2tlZDogQm9vbGVhbihyYXcuZ29sZGVuTWFyYmxlVW5sb2NrZWQpLFxuICAgIGdvbGRlbk1hcmJsZUNoYXJnZXM6XG4gICAgICBOdW1iZXIuaXNGaW5pdGUocmF3LmdvbGRlbk1hcmJsZUNoYXJnZXMpICYmIHJhdy5nb2xkZW5NYXJibGVDaGFyZ2VzISA+PSAwXG4gICAgICAgID8gTWF0aC5mbG9vcihyYXcuZ29sZGVuTWFyYmxlQ2hhcmdlcyEpXG4gICAgICAgIDogMCxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVHYW1lUHJvZ3Jlc3MoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSksXG4gICAgc2F2ZVN0YXRlKEhJR0hfU0NPUkVfS0VZLCBkYXRhLnByZXN0aWdlKSxcbiAgXSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhdHRhY2hBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBbU0FWRV9LRVldOiBzbmFwLFxuICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBzbmFwLnByZXN0aWdlLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICApO1xufVxuIiwgImltcG9ydCB7IENPTU1JU1NJT05TLCBnZXRSYW5rVGl0bGUsIFRJTEVfREVGUywgVElMRV9PUkRFUiB9IGZyb20gJy4vZGF0YS9wb2x5Z29ucyc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgQW5nbGVGb3JnZVJlbmRlcmVyIH0gZnJvbSAnLi9zeXN0ZW1zL2ZvcmdlUmVuZGVyZXInO1xuaW1wb3J0IHsgdHlwZSBDYW1lcmFTdGF0ZSwgdHlwZSBIb3ZlclByZXZpZXcsIE1vc2FpY1JlbmRlcmVyIH0gZnJvbSAnLi9zeXN0ZW1zL3JlbmRlcmVyJztcbmltcG9ydCB7IGF0dGFjaEF1dG9TYXZlLCBERUZBVUxUX1NBVkUsIGxvYWRHYW1lU2F2ZSwgc2F2ZUdhbWVQcm9ncmVzcyB9IGZyb20gJy4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHtcbiAgQ29tbWlzc2lvbkRlZixcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBhcnRpY2xlLFxuICBQbGFjZWRUaWxlLFxuICBTYXZlRGF0YSxcbiAgU2hvY2t3YXZlLFxuICBUaWxlVHlwZUlkLFxuICBWZXJ0ZXhIdWIsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jbGFzcyBUaWxld3JpZ2h0R2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZW5kZXJlcjogTW9zYWljUmVuZGVyZXI7XG4gIHByaXZhdGUgZm9yZ2VDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGZvcmdlUmVuZGVyZXI6IEFuZ2xlRm9yZ2VSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuXG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RSYWZNcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuXG4gIC8vIEFjdGl2ZSBjb21taXNzaW9uICYgaHVic1xuICBwcml2YXRlIGN1cnJlbnRDb21taXNzaW9uOiBDb21taXNzaW9uRGVmID0gQ09NTUlTU0lPTlNbMF07XG4gIHByaXZhdGUgaHViczogVmVydGV4SHViW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVIdWJJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29tbWlzc2lvbkNvbXBsZXRlZFRoaXNWaXNpdCA9IGZhbHNlO1xuXG4gIC8vIFRvb2wgJiBzZWxlY3Rpb24gc3RhdGVcbiAgcHJpdmF0ZSBzZWxlY3RlZFRpbGU6IFRpbGVUeXBlSWQgPSAndHJpYW5nbGUnO1xuICBwcml2YXRlIHNlbGVjdGVkQ29ybmVySW5kZXggPSAwO1xuICBwcml2YXRlIHJvdGF0aW9uT2Zmc2V0RGVnID0gMDtcbiAgcHJpdmF0ZSBnb2xkTW9kZSA9IGZhbHNlO1xuICBwcml2YXRlIGZvcmdlT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGNvbW1pc3Npb25zT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHZpY3RvcnlPcGVuID0gZmFsc2U7XG5cbiAgLy8gQ2FtZXJhICYgcG9pbnRlciBpbnRlcmFjdGlvblxuICBwcml2YXRlIGNhbWVyYTogQ2FtZXJhU3RhdGUgPSB7XG4gICAgeDogMCxcbiAgICB5OiAwLFxuICAgIHpvb206IDEsXG4gICAgdGFyZ2V0WDogMCxcbiAgICB0YXJnZXRZOiAwLFxuICAgIHRhcmdldFpvb206IDEsXG4gIH07XG4gIHByaXZhdGUgcG9pbnRlclNjcmVlbiA9IHsgeDogLTk5OTksIHk6IC05OTk5IH07XG4gIHByaXZhdGUgaXNEcmFnZ2luZ1BhbiA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydCA9IHsgeDogMCwgeTogMCwgY2FtWDogMCwgY2FtWTogMCwgbW92ZWQ6IGZhbHNlIH07XG4gIHByaXZhdGUgaG92ZXJlZEh1YklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICAvLyBWaXN1YWwgZWZmZWN0c1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHNob2Nrd2F2ZXM6IFNob2Nrd2F2ZVtdID0gW107XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb21taXNzaW9uSW5kZXghOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbW1pc3Npb25OYW1lITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb21taXNzaW9uR29hbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUHJlc3RpZ2VWYWx1ZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVic1Byb2dyZXNzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSYW5rVmFsdWUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpbGVQYWxldHRlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5Hb2xkTW9kZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsR29sZENvdW50ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGb3JnZUJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUb2FzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29udHJvbEhpbnQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk11dGUhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blRpdGxlTXV0ZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIE1vZGFsc1xuICBwcml2YXRlIGVsRm9yZ2VNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRm9yZ2VTZWxlY3RvciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRm9yZ2VQcm9tcHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZvcmdlUG9seU5hbWUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZvcmdlUG9seU4hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1hdGhUcmlhbmdsZXMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1hdGhTdW0hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1hdGhJbnRlcmlvciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTWF0aEV4dGVyaW9yITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGb3JnZUluc2lnaHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkZvcmdlQ29tcGxldGUhOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsQ29tbWlzc2lvbnNNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29tbWlzc2lvbnNMaXN0ITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFZpY3RvcnlNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVmljdG9yeVRpdGxlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxWaWN0b3J5RGVzYyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVmljdG9yeVByZXN0aWdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxWaWN0b3J5UmV3YXJkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5WaWN0b3J5TmV4dCE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5mb3JnZUNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb3JnZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IE1vc2FpY1JlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmZvcmdlUmVuZGVyZXIgPSBuZXcgQW5nbGVGb3JnZVJlbmRlcmVyKHRoaXMuZm9yZ2VDYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG5cbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5pbml0KCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb20oKTogdm9pZCB7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuZWxIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkJykhO1xuICAgIHRoaXMuZWxDb21taXNzaW9uSW5kZXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tbWlzc2lvbi1pbmRleCcpITtcbiAgICB0aGlzLmVsQ29tbWlzc2lvbk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tbWlzc2lvbi1uYW1lJykhO1xuICAgIHRoaXMuZWxDb21taXNzaW9uR29hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21taXNzaW9uLWdvYWwnKSE7XG4gICAgdGhpcy5lbFByZXN0aWdlVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJlc3RpZ2UtdmFsdWUnKSE7XG4gICAgdGhpcy5lbEh1YnNQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWJzLXByb2dyZXNzJykhO1xuICAgIHRoaXMuZWxSYW5rVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFuay12YWx1ZScpITtcbiAgICB0aGlzLmVsVGlsZVBhbGV0dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGlsZS1wYWxldHRlJykhO1xuICAgIHRoaXMuZWxCdG5Hb2xkTW9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ29sZC1tb2RlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEdvbGRDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb2xkLWNvdW50JykhO1xuICAgIHRoaXMuZWxGb3JnZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvcmdlLWJhZGdlJykhO1xuICAgIHRoaXMuZWxUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG4gICAgdGhpcy5lbENvbnRyb2xIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtaGludCcpITtcbiAgICB0aGlzLmVsQnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5UaXRsZU11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZWxGb3JnZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvcmdlLW1vZGFsJykhO1xuICAgIHRoaXMuZWxGb3JnZVNlbGVjdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvcmdlLXNlbGVjdG9yJykhO1xuICAgIHRoaXMuZWxGb3JnZVByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb3JnZS1wcm9tcHQnKSE7XG4gICAgdGhpcy5lbEZvcmdlUG9seU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9yZ2UtcG9seS1uYW1lJykhO1xuICAgIHRoaXMuZWxGb3JnZVBvbHlOID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvcmdlLXBvbHktbicpITtcbiAgICB0aGlzLmVsTWF0aFRyaWFuZ2xlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXRoLXRyaWFuZ2xlcycpITtcbiAgICB0aGlzLmVsTWF0aFN1bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXRoLXN1bScpITtcbiAgICB0aGlzLmVsTWF0aEludGVyaW9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGgtaW50ZXJpb3InKSE7XG4gICAgdGhpcy5lbE1hdGhFeHRlcmlvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXRoLWV4dGVyaW9yJykhO1xuICAgIHRoaXMuZWxGb3JnZUluc2lnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9yZ2UtaW5zaWdodCcpITtcbiAgICB0aGlzLmVsQnRuRm9yZ2VDb21wbGV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZm9yZ2UtY29tcGxldGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZWxDb21taXNzaW9uc01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbW1pc3Npb25zLW1vZGFsJykhO1xuICAgIHRoaXMuZWxDb21taXNzaW9uc0xpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tbWlzc2lvbnMtbGlzdCcpITtcblxuICAgIHRoaXMuZWxWaWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgICB0aGlzLmVsVmljdG9yeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktdGl0bGUnKSE7XG4gICAgdGhpcy5lbFZpY3RvcnlEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktZGVzYycpITtcbiAgICB0aGlzLmVsVmljdG9yeVByZXN0aWdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktcHJlc3RpZ2UnKSE7XG4gICAgdGhpcy5lbFZpY3RvcnlSZXdhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1yZXdhcmQnKSE7XG4gICAgdGhpcy5lbEJ0blZpY3RvcnlOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIC8vIERldmljZS1hd2FyZSBoaW50XG4gICAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpIHtcbiAgICAgIHRoaXMuZWxDb250cm9sSGludC50ZXh0Q29udGVudCA9ICdUYXAgYSBnb2xkZW4gaHViIHRvIHNuYXAgdGlsZSBcdTAwQjcgRHJhZyBmbG9vciB0byBwYW4nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlID0gYXdhaXQgbG9hZEdhbWVTYXZlKCk7XG4gICAgdGhpcy5hdWRpby5wcmVsb2FkKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IGF0dGFjaEF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLmxvYWRDb21taXNzaW9uKHRoaXMuc2F2ZS5jdXJyZW50Q29tbWlzc2lvbkluZGV4LCBmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9ucygpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgdGhpcy5sYXN0UmFmTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChub3cpID0+IHRoaXMubG9vcChub3cpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICAgIHRoaXMuZml0Q2FtZXJhVG9Db21taXNzaW9uKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFRpdGxlIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0UGxheWluZygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blRpdGxlTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9ucygpO1xuICAgIH0pO1xuXG4gICAgLy8gVG9wIEhVRCBidXR0b25zXG4gICAgdGhpcy5lbEJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbnMoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZm9yZ2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBjb25zdCBuZXh0TG9ja2VkID0gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5yZWNvbW1lbmRlZFBvbHlnb25zLmZpbmQoXG4gICAgICAgIChpZCkgPT4gIXRoaXMuc2F2ZS51bmxvY2tlZFBvbHlnb25zLmluY2x1ZGVzKGlkKVxuICAgICAgKTtcbiAgICAgIHRoaXMub3BlbkZvcmdlKG5leHRMb2NrZWQgPz8gdGhpcy5zZWxlY3RlZFRpbGUpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb21taXNzaW9ucycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkNvbW1pc3Npb25zKCk7XG4gICAgfSk7XG5cbiAgICAvLyBCb3R0b20gdG9vbCBzdHJpcFxuICAgIHRoaXMuZWxCdG5Hb2xkTW9kZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudG9nZ2xlR29sZE1vZGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcm90YXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yb3RhdGVTZWxlY3Rpb24oKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdW5kbycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudW5kb0xhc3RUaWxlKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsZWFyJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbGVhckFjdGl2ZUh1YigpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWNlbnRlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZml0Q2FtZXJhVG9Db21taXNzaW9uKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gQW5nbGUgRm9yZ2UgbW9kYWwgYnV0dG9ucyAmIGNhbnZhc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZm9yZ2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlRm9yZ2UoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZm9yZ2UtcmVzZXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmZvcmdlUmVuZGVyZXIucmVzZXREaWFnb25hbHMoKTtcbiAgICAgIHRoaXMucmVmcmVzaEZvcmdlTWF0aFVpKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuRm9yZ2VDb21wbGV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGNvbnN0IHRpbGVJZCA9IHRoaXMuZm9yZ2VSZW5kZXJlci5nZXRUaWxlSWQoKTtcbiAgICAgIGlmICh0aGlzLnNhdmUudW5sb2NrZWRQb2x5Z29ucy5pbmNsdWRlcyh0aWxlSWQpKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gdGlsZUlkO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ29ybmVySW5kZXggPSAwO1xuICAgICAgfVxuICAgICAgdGhpcy5jbG9zZUZvcmdlKCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZm9yZ2VDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmZvcmdlT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5mb3JnZVJlbmRlcmVyLmhhbmRsZVBvaW50ZXJNb3ZlKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZm9yZ2VDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmZvcmdlT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgcmVzID0gdGhpcy5mb3JnZVJlbmRlcmVyLmhhbmRsZVBvaW50ZXJEb3duKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGlmIChyZXMuYWRkZWQpIHtcbiAgICAgICAgY29uc3QgcGl0Y2ggPSAwLjkyICsgdGhpcy5mb3JnZVJlbmRlcmVyLmdldENvbm5lY3RlZENvdW50KCkgKiAwLjA4O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RyaWFuZ3VsYXRlJywgeyByYXRlOiBNYXRoLm1pbigxLjUsIHBpdGNoKSB9KTtcbiAgICAgICAgaWYgKHJlcy5qdXN0Q29tcGxldGVkKSB7XG4gICAgICAgICAgdGhpcy5vblBvbHlnb25Gb3JnZWQodGhpcy5mb3JnZVJlbmRlcmVyLmdldFRpbGVJZCgpKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlZnJlc2hGb3JnZU1hdGhVaSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ29tbWlzc2lvbnMgbW9kYWxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWNvbW1pc3Npb25zJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZUNvbW1pc3Npb25zKCk7XG4gICAgfSk7XG5cbiAgICAvLyBWaWN0b3J5IG1vZGFsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LXN0YXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnZpY3RvcnlPcGVuID0gZmFsc2U7XG4gICAgICB0aGlzLmVsVmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blZpY3RvcnlOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy52aWN0b3J5T3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5lbFZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5jdXJyZW50Q29tbWlzc2lvbi5pbmRleCArIDEpICUgQ09NTUlTU0lPTlMubGVuZ3RoO1xuICAgICAgdGhpcy5sb2FkQ29tbWlzc2lvbihuZXh0SWR4LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIE1haW4gY2FudmFzIHBvaW50ZXIgY29udHJvbHNcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB0aGlzLm9uQ2FudmFzUG9pbnRlckRvd24oZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB0aGlzLm9uQ2FudmFzUG9pbnRlck1vdmUoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4gdGhpcy5vbkNhbnZhc1BvaW50ZXJVcChlKSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdjb250ZXh0bWVudScsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgIHRoaXMucm90YXRlU2VsZWN0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgJ3doZWVsJyxcbiAgICAgIChlKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNvbnN0IGZhY3RvciA9IGUuZGVsdGFZID4gMCA/IDAuOSA6IDEuMTE7XG4gICAgICAgIHRoaXMuY2FtZXJhLnRhcmdldFpvb20gPSBNYXRoLm1heCgwLjU1LCBNYXRoLm1pbigxLjg1LCB0aGlzLmNhbWVyYS50YXJnZXRab29tICogZmFjdG9yKSk7XG4gICAgICB9LFxuICAgICAgeyBwYXNzaXZlOiBmYWxzZSB9XG4gICAgKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0UGxheWluZygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICh0aGlzLmZvcmdlT3BlbikgdGhpcy5jbG9zZUZvcmdlKCk7XG4gICAgICAgIGlmICh0aGlzLmNvbW1pc3Npb25zT3BlbikgdGhpcy5jbG9zZUNvbW1pc3Npb25zKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBrZXkgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgICAgaWYgKGtleSA9PT0gJ3InKSB7XG4gICAgICAgIHRoaXMucm90YXRlU2VsZWN0aW9uKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ3onKSB7XG4gICAgICAgIHRoaXMudW5kb0xhc3RUaWxlKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2MnKSB7XG4gICAgICAgIHRoaXMuY2xlYXJBY3RpdmVIdWIoKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnZicpIHtcbiAgICAgICAgdGhpcy5vcGVuRm9yZ2UodGhpcy5zZWxlY3RlZFRpbGUpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdnJykge1xuICAgICAgICB0aGlzLnRvZ2dsZUdvbGRNb2RlKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b25zKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA+PSAnMScgJiYga2V5IDw9ICc3Jykge1xuICAgICAgICBjb25zdCBpZHggPSBwYXJzZUludChrZXksIDEwKSAtIDE7XG4gICAgICAgIGNvbnN0IHRpbGVJZCA9IFRJTEVfT1JERVJbaWR4XTtcbiAgICAgICAgaWYgKHRpbGVJZCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlVGlsZUNhcmRTZWxlY3QodGlsZUlkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5mb3JnZU9wZW4gfHwgdGhpcy5jb21taXNzaW9uc09wZW4gfHwgdGhpcy52aWN0b3J5T3BlbjtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZml0Q2FtZXJhVG9Db21taXNzaW9uKHRydWUpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ29tbWlzc2lvbihpbmRleDogbnVtYmVyLCBwZXJzaXN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKENPTU1JU1NJT05TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5jdXJyZW50Q29tbWlzc2lvbiA9IENPTU1JU1NJT05TW3NhZmVJZHhdO1xuICAgIHRoaXMuc2F2ZS5jdXJyZW50Q29tbWlzc2lvbkluZGV4ID0gc2FmZUlkeDtcbiAgICB0aGlzLmNvbW1pc3Npb25Db21wbGV0ZWRUaGlzVmlzaXQgPSBmYWxzZTtcblxuICAgIC8vIEJ1aWxkIGh1YnNcbiAgICB0aGlzLmh1YnMgPSB0aGlzLmN1cnJlbnRDb21taXNzaW9uLmh1YnMubWFwKChoKSA9PiB7XG4gICAgICBjb25zdCBodWI6IFZlcnRleEh1YiA9IHtcbiAgICAgICAgaWQ6IGguaWQsXG4gICAgICAgIGxhYmVsOiBoLmxhYmVsLFxuICAgICAgICB4OiBoLngsXG4gICAgICAgIHk6IGgueSxcbiAgICAgICAgYmFzZUFuZ2xlRGVnOiBoLmJhc2VBbmdsZURlZyA/PyAtOTAsXG4gICAgICAgIGhpbnQ6IGguaGludCxcbiAgICAgICAgbWluRGlzdGluY3RUeXBlczogaC5taW5EaXN0aW5jdFR5cGVzLFxuICAgICAgICB0aWxlczogW10sXG4gICAgICAgIHN1bURlZzogMCxcbiAgICAgICAgc3RhdHVzOiAnZW1wdHknLFxuICAgICAgICBzY29yZWQ6IGZhbHNlLFxuICAgICAgICBsb2NrZWRBdDogLTEwLFxuICAgICAgICB3YXJuQXQ6IC0xMCxcbiAgICAgIH07XG5cbiAgICAgIGlmIChoLnN0YXJ0ZXJUaWxlcykge1xuICAgICAgICBmb3IgKGNvbnN0IHN0IG9mIGguc3RhcnRlclRpbGVzKSB7XG4gICAgICAgICAgY29uc3QgZGVmID0gVElMRV9ERUZTW3N0LnR5cGVdO1xuICAgICAgICAgIGNvbnN0IGNvcm5lciA9IHN0LmNvcm5lckluZGV4ID8/IDA7XG4gICAgICAgICAgY29uc3QgYW5nbGVEZWcgPSBkZWYuaW50ZXJpb3JBbmdsZXNbY29ybmVyICUgZGVmLmludGVyaW9yQW5nbGVzLmxlbmd0aF07XG4gICAgICAgICAgY29uc3Qgc3RhcnRBbmdsZURlZyA9IHRoaXMuZ2V0TmV4dFN0YXJ0QW5nbGUoaHViKTtcbiAgICAgICAgICBodWIudGlsZXMucHVzaCh7XG4gICAgICAgICAgICBpZDogYHN0YXJ0ZXJfJHtodWIuaWR9XyR7aHViLnRpbGVzLmxlbmd0aH1gLFxuICAgICAgICAgICAgdHlwZTogc3QudHlwZSxcbiAgICAgICAgICAgIGNvcm5lckluZGV4OiBjb3JuZXIsXG4gICAgICAgICAgICBzdGFydEFuZ2xlRGVnLFxuICAgICAgICAgICAgYW5nbGVEZWcsXG4gICAgICAgICAgICBpc0dvbGRlbjogQm9vbGVhbihzdC5pc0dvbGRlbiksXG4gICAgICAgICAgICBwbGFjZWRBdDogLTEwLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMucmVjb21wdXRlSHViKGh1YiwgZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBodWI7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFjdGl2ZUh1YklkID0gdGhpcy5odWJzWzBdPy5pZCA/PyBudWxsO1xuICAgIHRoaXMuZml0Q2FtZXJhVG9Db21taXNzaW9uKGZhbHNlKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIGlmIChwZXJzaXN0KSB7XG4gICAgICBzYXZlR2FtZVByb2dyZXNzKHRoaXMuc2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZml0Q2FtZXJhVG9Db21taXNzaW9uKHNtb290aDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5yZW5kZXJlci5nZXRTaXplKCk7XG4gICAgbGV0IG1pblggPSAtMTYwO1xuICAgIGxldCBtYXhYID0gMTYwO1xuICAgIGxldCBtaW5ZID0gLTE0MDtcbiAgICBsZXQgbWF4WSA9IDE2MDtcblxuICAgIGZvciAoY29uc3QgaCBvZiB0aGlzLmh1YnMpIHtcbiAgICAgIG1pblggPSBNYXRoLm1pbihtaW5YLCBoLnggLSAxNjUpO1xuICAgICAgbWF4WCA9IE1hdGgubWF4KG1heFgsIGgueCArIDE2NSk7XG4gICAgICBtaW5ZID0gTWF0aC5taW4obWluWSwgaC55IC0gMTY1KTtcbiAgICAgIG1heFkgPSBNYXRoLm1heChtYXhZLCBoLnkgKyAxODUpO1xuICAgIH1cblxuICAgIGNvbnN0IHNwYW5XID0gbWF4WCAtIG1pblg7XG4gICAgY29uc3Qgc3BhbkggPSBtYXhZIC0gbWluWTtcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCAtIDgwKTtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjQwLCBoZWlnaHQgLSAyNDApO1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heCgwLjU4LCBNYXRoLm1pbigxLjE4LCBNYXRoLm1pbih1c2FibGVXIC8gc3BhblcsIHVzYWJsZUggLyBzcGFuSCkpKTtcblxuICAgIGNvbnN0IGN4ID0gKG1pblggKyBtYXhYKSAqIDAuNTtcbiAgICBjb25zdCBjeSA9IChtaW5ZICsgbWF4WSkgKiAwLjU7XG5cbiAgICB0aGlzLmNhbWVyYS50YXJnZXRYID0gY3g7XG4gICAgdGhpcy5jYW1lcmEudGFyZ2V0WSA9IGN5O1xuICAgIHRoaXMuY2FtZXJhLnRhcmdldFpvb20gPSB6b29tO1xuICAgIGlmICghc21vb3RoKSB7XG4gICAgICB0aGlzLmNhbWVyYS54ID0gY3g7XG4gICAgICB0aGlzLmNhbWVyYS55ID0gY3k7XG4gICAgICB0aGlzLmNhbWVyYS56b29tID0gem9vbTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldE5leHRTdGFydEFuZ2xlKGh1YjogVmVydGV4SHViKTogbnVtYmVyIHtcbiAgICBpZiAoaHViLnRpbGVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgcmV0dXJuIGh1Yi5iYXNlQW5nbGVEZWcgKyB0aGlzLnJvdGF0aW9uT2Zmc2V0RGVnO1xuICAgIH1cbiAgICBjb25zdCBsYXN0ID0gaHViLnRpbGVzW2h1Yi50aWxlcy5sZW5ndGggLSAxXTtcbiAgICByZXR1cm4gbGFzdC5zdGFydEFuZ2xlRGVnICsgbGFzdC5hbmdsZURlZztcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RIdWIod3g6IG51bWJlciwgd3k6IG51bWJlciwgbWF4RGlzdDogbnVtYmVyKTogVmVydGV4SHViIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFZlcnRleEh1YiB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IG1heERpc3Q7XG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuaHVicykge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3Qod3ggLSBoLngsIHd5IC0gaC55KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gaDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIG9uQ2FudmFzUG9pbnRlckRvd24oZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgaWYgKGUuYnV0dG9uID09PSAyKSByZXR1cm47IC8vIGhhbmRsZWQgYnkgY29udGV4dG1lbnUgKHJvdGF0ZSlcblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnBvaW50ZXJTY3JlZW4gPSB7IHg6IGUuY2xpZW50WCwgeTogZS5jbGllbnRZIH07XG4gICAgdGhpcy5pc0RyYWdnaW5nUGFuID0gdHJ1ZTtcbiAgICB0aGlzLmRyYWdTdGFydCA9IHtcbiAgICAgIHg6IGUuY2xpZW50WCxcbiAgICAgIHk6IGUuY2xpZW50WSxcbiAgICAgIGNhbVg6IHRoaXMuY2FtZXJhLnRhcmdldFgsXG4gICAgICBjYW1ZOiB0aGlzLmNhbWVyYS50YXJnZXRZLFxuICAgICAgbW92ZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIG9uQ2FudmFzUG9pbnRlck1vdmUoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgdGhpcy5wb2ludGVyU2NyZWVuID0geyB4OiBlLmNsaWVudFgsIHk6IGUuY2xpZW50WSB9O1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuaXNEcmFnZ2luZ1Bhbikge1xuICAgICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydC54O1xuICAgICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydC55O1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnQubW92ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmNhbWVyYS50YXJnZXRYID0gdGhpcy5kcmFnU3RhcnQuY2FtWCAtIGR4IC8gdGhpcy5jYW1lcmEuem9vbTtcbiAgICAgICAgdGhpcy5jYW1lcmEudGFyZ2V0WSA9IHRoaXMuZHJhZ1N0YXJ0LmNhbVkgLSBkeSAvIHRoaXMuY2FtZXJhLnpvb207XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgd29ybGQgPSB0aGlzLnJlbmRlcmVyLnNjcmVlblRvV29ybGQoZS5jbGllbnRYLCBlLmNsaWVudFksIHRoaXMuY2FtZXJhKTtcbiAgICBjb25zdCBuZWFyID0gdGhpcy5maW5kTmVhcmVzdEh1Yih3b3JsZC54LCB3b3JsZC55LCAxMzgpO1xuICAgIHRoaXMuaG92ZXJlZEh1YklkID0gbmVhcj8uaWQgPz8gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgb25DYW52YXNQb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdQYW4pIHJldHVybjtcbiAgICBjb25zdCB3YXNNb3ZlZCA9IHRoaXMuZHJhZ1N0YXJ0Lm1vdmVkO1xuICAgIHRoaXMuaXNEcmFnZ2luZ1BhbiA9IGZhbHNlO1xuXG4gICAgaWYgKHdhc01vdmVkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc01vZGFsT3BlbigpKSByZXR1cm47XG5cbiAgICBjb25zdCB3b3JsZCA9IHRoaXMucmVuZGVyZXIuc2NyZWVuVG9Xb3JsZChlLmNsaWVudFgsIGUuY2xpZW50WSwgdGhpcy5jYW1lcmEpO1xuICAgIGNvbnN0IGh1YiA9IHRoaXMuZmluZE5lYXJlc3RIdWIod29ybGQueCwgd29ybGQueSwgMTQyKTtcbiAgICBpZiAoaHViKSB7XG4gICAgICB0aGlzLmFjdGl2ZUh1YklkID0gaHViLmlkO1xuICAgICAgdGhpcy5wbGFjZVRpbGVPbkh1YihodWIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VUaWxlT25IdWIoaHViOiBWZXJ0ZXhIdWIpOiB2b2lkIHtcbiAgICBpZiAoaHViLnN0YXR1cyA9PT0gJ2xvY2tlZCcpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdUaGlzIGh1YiBpcyBhbHJlYWR5IHNlYWxlZCBhdCAzNjBcdTAwQjAhIENsZWFyIG9yIHNlbGVjdCBhbm90aGVyIGh1Yi4nKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFBvbHlnb25zLmluY2x1ZGVzKHRoaXMuc2VsZWN0ZWRUaWxlKSkge1xuICAgICAgdGhpcy5vcGVuRm9yZ2UodGhpcy5zZWxlY3RlZFRpbGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGRlZiA9IFRJTEVfREVGU1t0aGlzLnNlbGVjdGVkVGlsZV07XG4gICAgY29uc3QgY29ybmVySW5kZXggPSB0aGlzLnNlbGVjdGVkQ29ybmVySW5kZXggJSBkZWYuaW50ZXJpb3JBbmdsZXMubGVuZ3RoO1xuICAgIGNvbnN0IGFuZ2xlRGVnID0gZGVmLmludGVyaW9yQW5nbGVzW2Nvcm5lckluZGV4XTtcbiAgICBjb25zdCBzdGFydEFuZ2xlRGVnID0gdGhpcy5nZXROZXh0U3RhcnRBbmdsZShodWIpO1xuICAgIGNvbnN0IHVzZUdvbGQgPSB0aGlzLmdvbGRNb2RlICYmIHRoaXMuc2F2ZS5nb2xkZW5NYXJibGVDaGFyZ2VzID4gMDtcblxuICAgIGlmICh1c2VHb2xkKSB7XG4gICAgICB0aGlzLnNhdmUuZ29sZGVuTWFyYmxlQ2hhcmdlcyAtPSAxO1xuICAgICAgaWYgKHRoaXMuc2F2ZS5nb2xkZW5NYXJibGVDaGFyZ2VzIDw9IDApIHtcbiAgICAgICAgdGhpcy5nb2xkTW9kZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRpbGU6IFBsYWNlZFRpbGUgPSB7XG4gICAgICBpZDogYHRpbGVfJHtEYXRlLm5vdygpfV8ke01hdGgucmFuZG9tKCkudG9TdHJpbmcoMzYpLnNsaWNlKDIsIDYpfWAsXG4gICAgICB0eXBlOiB0aGlzLnNlbGVjdGVkVGlsZSxcbiAgICAgIGNvcm5lckluZGV4LFxuICAgICAgc3RhcnRBbmdsZURlZyxcbiAgICAgIGFuZ2xlRGVnLFxuICAgICAgaXNHb2xkZW46IHVzZUdvbGQsXG4gICAgICBwbGFjZWRBdDogdGhpcy5zaW1UaW1lLFxuICAgIH07XG5cbiAgICBodWIudGlsZXMucHVzaCh0aWxlKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NuYXAnLCB7IHJhdGU6IHVzZUdvbGQgPyAxLjEyIDogMS4wIH0pO1xuICAgIHRoaXMuc3Bhd25TbmFwUGFydGljbGVzKGh1Yi54LCBodWIueSwgdXNlR29sZCA/ICcjZmZlNThmJyA6ICcjZjdmM2U4JywgMTApO1xuICAgIHRoaXMucmVjb21wdXRlSHViKGh1YiwgdHJ1ZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUh1YihodWI6IFZlcnRleEh1YiwgdHJpZ2dlckZlZWRiYWNrOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc3VtID0gaHViLnRpbGVzLnJlZHVjZSgoYWNjLCB0KSA9PiBhY2MgKyB0LmFuZ2xlRGVnLCAwKTtcbiAgICBodWIuc3VtRGVnID0gTWF0aC5yb3VuZChzdW0gKiAxMCkgLyAxMDtcblxuICAgIGlmIChodWIudGlsZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICBodWIuc3RhdHVzID0gJ2VtcHR5JztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoTWF0aC5hYnMoaHViLnN1bURlZyAtIDM2MCkgPCAwLjA1KSB7XG4gICAgICAvLyBDaGVjayBvcHRpb25hbCBtYXN0ZXJ5IGNvbnN0cmFpbnQgKGUuZy4gbWluRGlzdGluY3RUeXBlcyBpbiBDb21taXNzaW9uIFZJKVxuICAgICAgY29uc3QgZGlzdGluY3RUeXBlcyA9IG5ldyBTZXQoaHViLnRpbGVzLm1hcCgodCkgPT4gdC50eXBlKSkuc2l6ZTtcbiAgICAgIGlmIChodWIubWluRGlzdGluY3RUeXBlcyAmJiBkaXN0aW5jdFR5cGVzIDwgaHViLm1pbkRpc3RpbmN0VHlwZXMpIHtcbiAgICAgICAgaHViLnN0YXR1cyA9ICdvdmVybGFwJztcbiAgICAgICAgaHViLndhcm5BdCA9IHRoaXMuc2ltVGltZTtcbiAgICAgICAgaWYgKHRyaWdnZXJGZWVkYmFjaykge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2Fybl9jcmFjaycpO1xuICAgICAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICAgICAgYDM2MFx1MDBCMCByZWFjaGVkLCBidXQgJHtodWIubGFiZWx9IHJlcXVpcmVzICR7aHViLm1pbkRpc3RpbmN0VHlwZXN9KyBkaXN0aW5jdCBwb2x5Z29uIHR5cGVzIWBcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaHViLnN0YXR1cyA9ICdsb2NrZWQnO1xuICAgICAgaHViLmxvY2tlZEF0ID0gdGhpcy5zaW1UaW1lO1xuXG4gICAgICBpZiAodHJpZ2dlckZlZWRiYWNrKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnbG9jazM2MCcpO1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICAgICAgeDogaHViLngsXG4gICAgICAgICAgeTogaHViLnksXG4gICAgICAgICAgcmFkaXVzOiAxOCxcbiAgICAgICAgICBtYXhSYWRpdXM6IDE1NSxcbiAgICAgICAgICBsaWZlOiAwLjc1LFxuICAgICAgICAgIG1heExpZmU6IDAuNzUsXG4gICAgICAgICAgY29sb3I6ICcjZmZlNThmJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc3Bhd25TbmFwUGFydGljbGVzKGh1Yi54LCBodWIueSwgJyNmNWQwNjEnLCAyOCk7XG5cbiAgICAgICAgaWYgKCFodWIuc2NvcmVkKSB7XG4gICAgICAgICAgaHViLnNjb3JlZCA9IHRydWU7XG4gICAgICAgICAgY29uc3QgaGFzR29sZCA9IGh1Yi50aWxlcy5zb21lKCh0KSA9PiB0LmlzR29sZGVuKTtcbiAgICAgICAgICBjb25zdCBiYXNlUHRzID0gMTAwICsgZGlzdGluY3RUeXBlcyAqIDIwO1xuICAgICAgICAgIGNvbnN0IHB0cyA9IGhhc0dvbGQgPyBiYXNlUHRzICogMiA6IGJhc2VQdHM7XG4gICAgICAgICAgdGhpcy5zYXZlLnByZXN0aWdlICs9IHB0cztcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgICAgICAgIGhhc0dvbGRcbiAgICAgICAgICAgICAgPyBgXHUyNzI2IDM2MFx1MDBCMCBWZXJ0ZXggU2VhbGVkISArJHtwdHN9IFByZXN0aWdlICgyXHUwMEQ3IEdvbGRlbiBNYXJibGUgQm9udXMhKWBcbiAgICAgICAgICAgICAgOiBgXHUyNzI2IDM2MFx1MDBCMCBWZXJ0ZXggU2VhbGVkISArJHtwdHN9IFByZXN0aWdlYFxuICAgICAgICAgICk7XG4gICAgICAgICAgc2F2ZUdhbWVQcm9ncmVzcyh0aGlzLnNhdmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuY2hlY2tDb21taXNzaW9uQ29tcGxldGlvbigpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaHViLnN1bURlZyA+IDM2MC4wNSkge1xuICAgICAgaHViLnN0YXR1cyA9ICdvdmVybGFwJztcbiAgICAgIGh1Yi53YXJuQXQgPSB0aGlzLnNpbVRpbWU7XG4gICAgICBpZiAodHJpZ2dlckZlZWRiYWNrKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2Fybl9vdmVybGFwJyk7XG4gICAgICAgIGNvbnN0IG92ZXIgPSBNYXRoLnJvdW5kKChodWIuc3VtRGVnIC0gMzYwKSAqIDEwKSAvIDEwO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgT3ZlcmxhcCEgJHtodWIuc3VtRGVnfVx1MDBCMCBleGNlZWRzIDM2MFx1MDBCMCBieSAke292ZXJ9XHUwMEIwLiBQcmVzcyBVbmRvIHRvIGFkanVzdC5gKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgaHViLnN0YXR1cyA9ICdnYXAnO1xuICAgICAgaWYgKHRyaWdnZXJGZWVkYmFjaykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dhcm5fY3JhY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ29tbWlzc2lvbkNvbXBsZXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29tbWlzc2lvbkNvbXBsZXRlZFRoaXNWaXNpdCkgcmV0dXJuO1xuICAgIGNvbnN0IGFsbExvY2tlZCA9IHRoaXMuaHVicy5ldmVyeSgoaCkgPT4gaC5zdGF0dXMgPT09ICdsb2NrZWQnKTtcbiAgICBpZiAoIWFsbExvY2tlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5jb21taXNzaW9uQ29tcGxldGVkVGhpc1Zpc2l0ID0gdHJ1ZTtcbiAgICBjb25zdCBmaXJzdFRpbWUgPSAhdGhpcy5zYXZlLmNvbXBsZXRlZENvbW1pc3Npb25zLmluY2x1ZGVzKHRoaXMuY3VycmVudENvbW1pc3Npb24uaWQpO1xuICAgIGNvbnN0IGJvbnVzUHJlc3RpZ2UgPSBmaXJzdFRpbWVcbiAgICAgID8gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5jb21wbGV0aW9uUHJlc3RpZ2VcbiAgICAgIDogTWF0aC5mbG9vcih0aGlzLmN1cnJlbnRDb21taXNzaW9uLmNvbXBsZXRpb25QcmVzdGlnZSAqIDAuNCk7XG4gICAgY29uc3QgZ29sZEF3YXJkID0gZmlyc3RUaW1lID8gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5nb2xkZW5SZXdhcmQgOiAxO1xuXG4gICAgdGhpcy5zYXZlLnByZXN0aWdlICs9IGJvbnVzUHJlc3RpZ2U7XG4gICAgaWYgKGZpcnN0VGltZSkge1xuICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZENvbW1pc3Npb25zLnB1c2godGhpcy5jdXJyZW50Q29tbWlzc2lvbi5pZCk7XG4gICAgfVxuICAgIGNvbnN0IHVubG9ja2VkR29sZEp1c3ROb3cgPSAhdGhpcy5zYXZlLmdvbGRlbk1hcmJsZVVubG9ja2VkO1xuICAgIHRoaXMuc2F2ZS5nb2xkZW5NYXJibGVVbmxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5zYXZlLmdvbGRlbk1hcmJsZUNoYXJnZXMgKz0gZ29sZEF3YXJkO1xuXG4gICAgc2F2ZUdhbWVQcm9ncmVzcyh0aGlzLnNhdmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dvbGRfZmFuZmFyZScpO1xuXG4gICAgLy8gU2hvdyBWaWN0b3J5IE1vZGFsXG4gICAgdGhpcy5lbFZpY3RvcnlUaXRsZS50ZXh0Q29udGVudCA9IGAke3RoaXMuY3VycmVudENvbW1pc3Npb24ubmFtZX0gQ29tcGxldGVgO1xuICAgIHRoaXMuZWxWaWN0b3J5RGVzYy50ZXh0Q29udGVudCA9IHVubG9ja2VkR29sZEp1c3ROb3dcbiAgICAgID8gJ1JveWFsIEF3YXJkIFVubG9ja2VkISBZb3UgY2FuIG5vdyB0b2dnbGUgR29sZGVuIE1hcmJsZSBUaWxlcyB0byBkb3VibGUgUHJlc3RpZ2UgZm9yIGV2ZXJ5IDM2MFx1MDBCMCB2ZXJ0ZXggdGhleSB0b3VjaC4nXG4gICAgICA6ICdFdmVyeSBtYXJibGUgdmVydGV4IG1lZXRzIGluIGZsYXdsZXNzIDM2MFx1MDBCMCBoYXJtb255IGFjcm9zcyB0aGUgcGFsYWNlIGZsb29yLic7XG4gICAgdGhpcy5lbFZpY3RvcnlQcmVzdGlnZS50ZXh0Q29udGVudCA9IGArJHtib251c1ByZXN0aWdlfWA7XG4gICAgdGhpcy5lbFZpY3RvcnlSZXdhcmQudGV4dENvbnRlbnQgPSBgKyR7Z29sZEF3YXJkfSBHb2xkZW4gTWFyYmxlYDtcbiAgICB0aGlzLmVsQnRuVmljdG9yeU5leHQudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5pbmRleCA8IENPTU1JU1NJT05TLmxlbmd0aCAtIDFcbiAgICAgICAgPyAnTmV4dCBDb21taXNzaW9uIFx1MjE5MidcbiAgICAgICAgOiAnUmVwbGF5IEZyb20gU3RhcnQgXHUyMTkyJztcblxuICAgIHRoaXMudmljdG9yeU9wZW4gPSB0cnVlO1xuICAgIHRoaXMuZWxWaWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdGF0ZVNlbGVjdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBUSUxFX0RFRlNbdGhpcy5zZWxlY3RlZFRpbGVdO1xuICAgIGlmIChkZWYuaW50ZXJpb3JBbmdsZXMubGVuZ3RoID4gMSkge1xuICAgICAgdGhpcy5zZWxlY3RlZENvcm5lckluZGV4ID0gKHRoaXMuc2VsZWN0ZWRDb3JuZXJJbmRleCArIDEpICUgZGVmLmludGVyaW9yQW5nbGVzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGRlZyA9IGRlZi5pbnRlcmlvckFuZ2xlc1t0aGlzLnNlbGVjdGVkQ29ybmVySW5kZXhdO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYCR7ZGVmLnNob3J0TmFtZX0gY29ybmVyIHJvdGF0ZWQgdG8gJHtkZWd9XHUwMEIwYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm90YXRpb25PZmZzZXREZWcgPSAodGhpcy5yb3RhdGlvbk9mZnNldERlZyArIDE1KSAlIDM2MDtcbiAgICB9XG4gICAgdGhpcy5hdWRpby5wbGF5KCdyb3RhdGUnKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5kb0xhc3RUaWxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGh1YiA9IHRoaXMuaHVicy5maW5kKChoKSA9PiBoLmlkID09PSB0aGlzLmFjdGl2ZUh1YklkKSA/PyB0aGlzLmh1YnNbMF07XG4gICAgaWYgKCFodWIgfHwgaHViLnRpbGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcmVtb3ZlZCA9IGh1Yi50aWxlcy5wb3AoKTtcbiAgICBpZiAocmVtb3ZlZD8uaXNHb2xkZW4pIHtcbiAgICAgIHRoaXMuc2F2ZS5nb2xkZW5NYXJibGVDaGFyZ2VzICs9IDE7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCB7IHJhdGU6IDAuODUgfSk7XG4gICAgdGhpcy5yZWNvbXB1dGVIdWIoaHViLCBmYWxzZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWN0aXZlSHViKCk6IHZvaWQge1xuICAgIGNvbnN0IGh1YiA9IHRoaXMuaHVicy5maW5kKChoKSA9PiBoLmlkID09PSB0aGlzLmFjdGl2ZUh1YklkKSA/PyB0aGlzLmh1YnNbMF07XG4gICAgaWYgKCFodWIgfHwgaHViLnRpbGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCB0IG9mIGh1Yi50aWxlcykge1xuICAgICAgaWYgKHQuaXNHb2xkZW4pIHRoaXMuc2F2ZS5nb2xkZW5NYXJibGVDaGFyZ2VzICs9IDE7XG4gICAgfVxuICAgIGh1Yi50aWxlcyA9IFtdO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCB7IHJhdGU6IDAuNzUgfSk7XG4gICAgdGhpcy5yZWNvbXB1dGVIdWIoaHViLCBmYWxzZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUdvbGRNb2RlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlLmdvbGRlbk1hcmJsZVVubG9ja2VkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dhcm5fY3JhY2snLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ0NvbXBsZXRlIENvbW1pc3Npb24gSSB0byB1bmxvY2sgcHJlc3RpZ2lvdXMgR29sZGVuIE1hcmJsZSBUaWxlcyEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2F2ZS5nb2xkZW5NYXJibGVDaGFyZ2VzIDw9IDApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2Fybl9jcmFjaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTm8gR29sZGVuIE1hcmJsZSBjaGFyZ2VzIGxlZnQgXHUyMDE0IGNvbXBsZXRlIGEgQ29tbWlzc2lvbiB0byBlYXJuIG1vcmUhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZ29sZE1vZGUgPSAhdGhpcy5nb2xkTW9kZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgeyByYXRlOiB0aGlzLmdvbGRNb2RlID8gMS4yIDogMC45NSB9KTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGlsZUNhcmRTZWxlY3QodGlsZUlkOiBUaWxlVHlwZUlkKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkUG9seWdvbnMuaW5jbHVkZXModGlsZUlkKSkge1xuICAgICAgdGhpcy5vcGVuRm9yZ2UodGlsZUlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zZWxlY3RlZFRpbGUgPSB0aWxlSWQ7XG4gICAgdGhpcy5zZWxlY3RlZENvcm5lckluZGV4ID0gMDtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIC8vIC0tLSBBTkdMRSBGT1JHRSAtLS1cblxuICBwdWJsaWMgb3BlbkZvcmdlKHRpbGVJZD86IFRpbGVUeXBlSWQpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aWxlSWQgPz8gdGhpcy5zZWxlY3RlZFRpbGU7XG4gICAgdGhpcy5mb3JnZU9wZW4gPSB0cnVlO1xuICAgIHRoaXMuZWxGb3JnZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2VsZWN0Rm9yZ2VQb2x5Z29uKHRhcmdldCk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlRm9yZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5mb3JnZU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmVsRm9yZ2VNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0Rm9yZ2VQb2x5Z29uKHRpbGVJZDogVGlsZVR5cGVJZCk6IHZvaWQge1xuICAgIGNvbnN0IGFscmVhZHlGb3JnZWQgPSB0aGlzLnNhdmUuZm9yZ2VkUG9seWdvbnMuaW5jbHVkZXModGlsZUlkKTtcbiAgICB0aGlzLmZvcmdlUmVuZGVyZXIuc2V0UG9seWdvbih0aWxlSWQsIGFscmVhZHlGb3JnZWQpO1xuICAgIHRoaXMucmVuZGVyRm9yZ2VTZWxlY3Rvcih0aWxlSWQpO1xuICAgIHRoaXMucmVmcmVzaEZvcmdlTWF0aFVpKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZvcmdlU2VsZWN0b3IoYWN0aXZlSWQ6IFRpbGVUeXBlSWQpOiB2b2lkIHtcbiAgICB0aGlzLmVsRm9yZ2VTZWxlY3Rvci5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGlkIG9mIFRJTEVfT1JERVIpIHtcbiAgICAgIGNvbnN0IGRlZiA9IFRJTEVfREVGU1tpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2ZvcmdlLXRhYic7XG4gICAgICBpZiAoaWQgPT09IGFjdGl2ZUlkKSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAodGhpcy5zYXZlLmZvcmdlZFBvbHlnb25zLmluY2x1ZGVzKGlkKSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2ZvcmdlZCcpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYCR7ZGVmLnNob3J0TmFtZX0gKCR7ZGVmLnNpZGVzfSlgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2VsZWN0Rm9yZ2VQb2x5Z29uKGlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbEZvcmdlU2VsZWN0b3IuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hGb3JnZU1hdGhVaSgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWxlSWQgPSB0aGlzLmZvcmdlUmVuZGVyZXIuZ2V0VGlsZUlkKCk7XG4gICAgY29uc3QgZGVmID0gVElMRV9ERUZTW3RpbGVJZF07XG4gICAgY29uc3QgcmVxRGlhZ3MgPSB0aGlzLmZvcmdlUmVuZGVyZXIuZ2V0UmVxdWlyZWREaWFnb25hbHMoKTtcbiAgICBjb25zdCBmb3JtZWQgPSB0aGlzLmZvcmdlUmVuZGVyZXIuZ2V0VHJpYW5nbGVzRm9ybWVkKCk7XG4gICAgY29uc3QgdGFyZ2V0VHJpcyA9IE1hdGgubWF4KDEsIGRlZi5zaWRlcyAtIDIpO1xuICAgIGNvbnN0IGRvbmUgPSB0aGlzLmZvcmdlUmVuZGVyZXIuaXNDb21wbGV0ZSgpO1xuXG4gICAgdGhpcy5lbEZvcmdlUG9seU5hbWUudGV4dENvbnRlbnQgPSBkZWYubmFtZTtcbiAgICB0aGlzLmVsRm9yZ2VQb2x5Ti50ZXh0Q29udGVudCA9IGBuID0gJHtkZWYuc2lkZXN9YDtcbiAgICB0aGlzLmVsTWF0aFRyaWFuZ2xlcy50ZXh0Q29udGVudCA9IGAke2Zvcm1lZH0gLyAke3RhcmdldFRyaXN9YDtcblxuICAgIGlmIChkb25lKSB7XG4gICAgICB0aGlzLmVsTWF0aFN1bS50ZXh0Q29udGVudCA9IGAke2RlZi5pbnRlcmlvclN1bX1cdTAwQjBgO1xuICAgICAgdGhpcy5lbE1hdGhJbnRlcmlvci50ZXh0Q29udGVudCA9IGRlZi5pc1JlZ3VsYXJcbiAgICAgICAgPyBgJHtkZWYuaW50ZXJpb3JBbmdsZXNbMF19XHUwMEIwYFxuICAgICAgICA6IGAke2RlZi5pbnRlcmlvckFuZ2xlcy5qb2luKCdcdTAwQjAgLyAnKX1cdTAwQjBgO1xuICAgICAgdGhpcy5lbE1hdGhFeHRlcmlvci50ZXh0Q29udGVudCA9IGRlZi5pc1JlZ3VsYXJcbiAgICAgICAgPyBgJHtkZWYuZXh0ZXJpb3JBbmdsZX1cdTAwQjAgKCR7ZGVmLnNpZGVzfVx1MDBENyA9IDM2MFx1MDBCMClgXG4gICAgICAgIDogJ1N1bSA9IDM2MFx1MDBCMCc7XG4gICAgICB0aGlzLmVsRm9yZ2VQcm9tcHQudGV4dENvbnRlbnQgPSBgXHUyNzI2IEZvcmdlZCEgKCR7ZGVmLnNpZGVzfSBcdTIyMTIgMikgXHUwMEQ3IDE4MFx1MDBCMCA9ICR7ZGVmLmludGVyaW9yU3VtfVx1MDBCMGA7XG4gICAgICB0aGlzLmVsQnRuRm9yZ2VDb21wbGV0ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcmVtYWluaW5nID0gcmVxRGlhZ3MgLSB0aGlzLmZvcmdlUmVuZGVyZXIuZ2V0Q29ubmVjdGVkQ291bnQoKTtcbiAgICAgIHRoaXMuZWxNYXRoU3VtLnRleHRDb250ZW50ID0gYCR7Zm9ybWVkfSBcdTAwRDcgMTgwXHUwMEIwID0gJHtmb3JtZWQgKiAxODB9XHUwMEIwXHUyMDI2YDtcbiAgICAgIHRoaXMuZWxNYXRoSW50ZXJpb3IudGV4dENvbnRlbnQgPSAnVHJpYW5ndWxhdGUgdG8gZGVyaXZlJztcbiAgICAgIHRoaXMuZWxNYXRoRXh0ZXJpb3IudGV4dENvbnRlbnQgPSBkZWYuaXNSZWd1bGFyID8gYDM2MFx1MDBCMCBcdTAwRjcgJHtkZWYuc2lkZXN9ID0gJHtkZWYuZXh0ZXJpb3JBbmdsZX1cdTAwQjBgIDogJ1N1bSA9IDM2MFx1MDBCMCc7XG4gICAgICB0aGlzLmVsRm9yZ2VQcm9tcHQudGV4dENvbnRlbnQgPSBgQ2xpY2sgJHtyZW1haW5pbmd9IGdsb3dpbmcgY3lhbiAke3JlbWFpbmluZyA9PT0gMSA/ICd2ZXJ0ZXgnIDogJ3ZlcnRpY2VzJ30gdG8gZHJhdyBkaWFnb25hbHMgZnJvbSBBbmNob3IgQWA7XG4gICAgICB0aGlzLmVsQnRuRm9yZ2VDb21wbGV0ZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmVsRm9yZ2VJbnNpZ2h0LnRleHRDb250ZW50ID0gZGVmLmluc2lnaHQ7XG4gIH1cblxuICBwcml2YXRlIG9uUG9seWdvbkZvcmdlZCh0aWxlSWQ6IFRpbGVUeXBlSWQpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBUSUxFX0RFRlNbdGlsZUlkXTtcbiAgICBjb25zdCBuZXdseUZvcmdlZCA9ICF0aGlzLnNhdmUuZm9yZ2VkUG9seWdvbnMuaW5jbHVkZXModGlsZUlkKTtcbiAgICBpZiAobmV3bHlGb3JnZWQpIHtcbiAgICAgIHRoaXMuc2F2ZS5mb3JnZWRQb2x5Z29ucy5wdXNoKHRpbGVJZCk7XG4gICAgICB0aGlzLnNhdmUucHJlc3RpZ2UgKz0gZGVmLmZvcmdlUHJlc3RpZ2U7XG4gICAgfVxuICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkUG9seWdvbnMuaW5jbHVkZXModGlsZUlkKSkge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkUG9seWdvbnMucHVzaCh0aWxlSWQpO1xuICAgIH1cbiAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IHRpbGVJZDtcbiAgICB0aGlzLnNlbGVjdGVkQ29ybmVySW5kZXggPSAwO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdnb2xkX2ZhbmZhcmUnKTtcbiAgICB0aGlzLnNob3dUb2FzdChcbiAgICAgIG5ld2x5Rm9yZ2VkXG4gICAgICAgID8gYFx1MjcyNiAke2RlZi5uYW1lfSBGb3JnZWQgJiBVbmxvY2tlZCEgKyR7ZGVmLmZvcmdlUHJlc3RpZ2V9IFByZXN0aWdlYFxuICAgICAgICA6IGBcdTI3MjYgJHtkZWYubmFtZX0gVmVyaWZpZWQ6ICR7ZGVmLmludGVyaW9yU3VtfVx1MDBCMCBpbnRlcmlvciBzdW0hYFxuICAgICk7XG5cbiAgICBzYXZlR2FtZVByb2dyZXNzKHRoaXMuc2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHRoaXMucmVuZGVyRm9yZ2VTZWxlY3Rvcih0aWxlSWQpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgLy8gLS0tIENPTU1JU1NJT05TIE1PREFMIC0tLVxuXG4gIHByaXZhdGUgb3BlbkNvbW1pc3Npb25zKCk6IHZvaWQge1xuICAgIHRoaXMuY29tbWlzc2lvbnNPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmVsQ29tbWlzc2lvbnNMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBjb21tIG9mIENPTU1JU1NJT05TKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2NvbW1pc3Npb24taXRlbSc7XG4gICAgICBpZiAoY29tbS5pbmRleCA9PT0gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5pbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2N1cnJlbnQnKTtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNhdmUuY29tcGxldGVkQ29tbWlzc2lvbnMuaW5jbHVkZXMoY29tbS5pZCk7XG4gICAgICBpZiAoZG9uZSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvbXBsZXRlZCcpO1xuXG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb21taXNzaW9uLWl0ZW0tdGl0bGVcIj4ke2NvbW0ucm9tYW59LiAke2NvbW0ubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tbWlzc2lvbi1pdGVtLWRlc2NcIj4ke2NvbW0uZ29hbFRleHR9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cImNvbW1pc3Npb24taXRlbS1zdGF0dXNcIj4ke2RvbmUgPyAnMzYwXHUwMEIwIFNlYWxlZCBcdTI3MTMnIDogYCR7Y29tbS5odWJzLmxlbmd0aH0gSHViJHtjb21tLmh1YnMubGVuZ3RoID4gMSA/ICdzJyA6ICcnfWB9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLmNsb3NlQ29tbWlzc2lvbnMoKTtcbiAgICAgICAgdGhpcy5sb2FkQ29tbWlzc2lvbihjb21tLmluZGV4LCB0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5lbENvbW1pc3Npb25zTGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIHRoaXMuZWxDb21taXNzaW9uc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUNvbW1pc3Npb25zKCk6IHZvaWQge1xuICAgIHRoaXMuY29tbWlzc2lvbnNPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5lbENvbW1pc3Npb25zTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICAvLyAtLS0gSFVEICYgUEFMRVRURSAtLS1cblxuICBwcml2YXRlIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgbG9ja2VkQ291bnQgPSB0aGlzLmh1YnMuZmlsdGVyKChoKSA9PiBoLnN0YXR1cyA9PT0gJ2xvY2tlZCcpLmxlbmd0aDtcbiAgICB0aGlzLmVsQ29tbWlzc2lvbkluZGV4LnRleHRDb250ZW50ID0gYENPTU1JU1NJT04gJHt0aGlzLmN1cnJlbnRDb21taXNzaW9uLnJvbWFufSAvIFZJYDtcbiAgICB0aGlzLmVsQ29tbWlzc2lvbk5hbWUudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRDb21taXNzaW9uLm5hbWU7XG4gICAgdGhpcy5lbENvbW1pc3Npb25Hb2FsLnRleHRDb250ZW50ID0gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5nb2FsVGV4dDtcbiAgICB0aGlzLmVsUHJlc3RpZ2VWYWx1ZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUucHJlc3RpZ2UpO1xuICAgIHRoaXMuZWxIdWJzUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgJHtsb2NrZWRDb3VudH0gLyAke3RoaXMuaHVicy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsUmFua1ZhbHVlLnRleHRDb250ZW50ID0gZ2V0UmFua1RpdGxlKHRoaXMuc2F2ZS5wcmVzdGlnZSk7XG5cbiAgICAvLyBHb2xkZW4gTWFyYmxlIHRvZ2dsZSBzdGF0ZVxuICAgIHRoaXMuZWxHb2xkQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLmdvbGRlbk1hcmJsZUNoYXJnZXMpO1xuICAgIHRoaXMuZWxCdG5Hb2xkTW9kZS5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhdGhpcy5zYXZlLmdvbGRlbk1hcmJsZVVubG9ja2VkKTtcbiAgICB0aGlzLmVsQnRuR29sZE1vZGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5nb2xkTW9kZSAmJiB0aGlzLnNhdmUuZ29sZGVuTWFyYmxlQ2hhcmdlcyA+IDApO1xuXG4gICAgLy8gQmFkZ2Ugb24gQW5nbGUgRm9yZ2UgaWYgYSByZWNvbW1lbmRlZCBwb2x5Z29uIGZvciB0aGlzIGNvbW1pc3Npb24gaXMgc3RpbGwgbG9ja2VkXG4gICAgY29uc3QgaGFzTG9ja2VkUmVjID0gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5yZWNvbW1lbmRlZFBvbHlnb25zLnNvbWUoXG4gICAgICAoaWQpID0+ICF0aGlzLnNhdmUudW5sb2NrZWRQb2x5Z29ucy5pbmNsdWRlcyhpZClcbiAgICApO1xuICAgIHRoaXMuZWxGb3JnZUJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFoYXNMb2NrZWRSZWMpO1xuXG4gICAgdGhpcy5yZW5kZXJQYWxldHRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBhbGV0dGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbFRpbGVQYWxldHRlLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBpZCBvZiBUSUxFX09SREVSKSB7XG4gICAgICBjb25zdCBkZWYgPSBUSUxFX0RFRlNbaWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRQb2x5Z29ucy5pbmNsdWRlcyhpZCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdW5sb2NrZWQgJiYgdGhpcy5zZWxlY3RlZFRpbGUgPT09IGlkO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3RpbGUtY2FyZCc7XG4gICAgICBpZiAoaXNTZWxlY3RlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICBpZiAoIXVubG9ja2VkKSBidG4uY2xhc3NMaXN0LmFkZCgnbG9ja2VkJyk7XG4gICAgICBpZiAoaXNTZWxlY3RlZCAmJiB0aGlzLmdvbGRNb2RlKSBidG4uY2xhc3NMaXN0LmFkZCgnZ29sZC1hY3RpdmUnKTtcblxuICAgICAgY29uc3QgYW5nbGVUZXh0ID0gIXVubG9ja2VkXG4gICAgICAgID8gJ0ZvcmdlIFx1MjVCMydcbiAgICAgICAgOiBkZWYuaW50ZXJpb3JBbmdsZXMubGVuZ3RoID4gMVxuICAgICAgICAgID8gYCR7ZGVmLmludGVyaW9yQW5nbGVzW2lzU2VsZWN0ZWQgPyB0aGlzLnNlbGVjdGVkQ29ybmVySW5kZXggJSBkZWYuaW50ZXJpb3JBbmdsZXMubGVuZ3RoIDogMF19XHUwMEIwYFxuICAgICAgICAgIDogYCR7ZGVmLmludGVyaW9yQW5nbGVzWzBdfVx1MDBCMGA7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgICR7dGhpcy5idWlsZFBvbHlnb25TdmcoaWQsIHVubG9ja2VkLCBpc1NlbGVjdGVkICYmIHRoaXMuZ29sZE1vZGUpfVxuICAgICAgICA8c3BhbiBjbGFzcz1cInRpbGUtY2FyZC1uYW1lXCI+JHtkZWYuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aWxlLWNhcmQtYW5nbGVcIj4ke2FuZ2xlVGV4dH08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVUaWxlQ2FyZFNlbGVjdChpZCkpO1xuICAgICAgdGhpcy5lbFRpbGVQYWxldHRlLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBvbHlnb25TdmcoaWQ6IFRpbGVUeXBlSWQsIHVubG9ja2VkOiBib29sZWFuLCBpc0dvbGQ6IGJvb2xlYW4pOiBzdHJpbmcge1xuICAgIGNvbnN0IGRlZiA9IFRJTEVfREVGU1tpZF07XG4gICAgY29uc3QgY3ggPSAxODtcbiAgICBjb25zdCBjeSA9IDE4O1xuICAgIGNvbnN0IHIgPSAxMztcbiAgICBsZXQgcHRzID0gJyc7XG5cbiAgICBpZiAoaWQgPT09ICdyaG9tYnVzMzYnKSB7XG4gICAgICBwdHMgPSBgJHtjeH0sJHtjeSAtIDE0fSAke2N4ICsgN30sJHtjeX0gJHtjeH0sJHtjeSArIDE0fSAke2N4IC0gN30sJHtjeX1gO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBhcnI6IHN0cmluZ1tdID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRlZi5zaWRlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAtTWF0aC5QSSAvIDIgKyAoaSAqIE1hdGguUEkgKiAyKSAvIGRlZi5zaWRlcztcbiAgICAgICAgYXJyLnB1c2goYCR7KGN4ICsgTWF0aC5jb3MoYSkgKiByKS50b0ZpeGVkKDEpfSwkeyhjeSArIE1hdGguc2luKGEpICogcikudG9GaXhlZCgxKX1gKTtcbiAgICAgIH1cbiAgICAgIHB0cyA9IGFyci5qb2luKCcgJyk7XG4gICAgfVxuXG4gICAgY29uc3QgZmlsbCA9ICF1bmxvY2tlZFxuICAgICAgPyAncmdiYSgyMiwgNTAsIDEwMiwgMC40KSdcbiAgICAgIDogaXNHb2xkXG4gICAgICAgID8gJyNmNWQwNjEnXG4gICAgICAgIDogZGVmLmFjY2VudENvbG9yO1xuICAgIGNvbnN0IHN0cm9rZSA9ICF1bmxvY2tlZCA/ICcjN2E4ZmI4JyA6IGlzR29sZCA/ICcjZmZmNGJkJyA6ICcjZDRhZjM3JztcblxuICAgIHJldHVybiBgPHN2ZyBjbGFzcz1cInRpbGUtc3ZnXCIgdmlld0JveD1cIjAgMCAzNiAzNlwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgICAgPHBvbHlnb24gcG9pbnRzPVwiJHtwdHN9XCIgZmlsbD1cIiR7ZmlsbH1cIiBmaWxsLW9wYWNpdHk9XCIke3VubG9ja2VkID8gJzAuODgnIDogJzAuNDUnfVwiIHN0cm9rZT1cIiR7c3Ryb2tlfVwiIHN0cm9rZS13aWR0aD1cIjEuOFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIgLz5cbiAgICA8L3N2Zz5gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHUyNjZBIE9mZicgOiAnXHUyNjZBIE9uJztcbiAgICB0aGlzLmVsQnRuVGl0bGVNdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHUyNjZBIE11c2ljOiBPZmYnIDogJ1x1MjY2QSBNdXNpYzogT24nO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5lbFRvYXN0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZW91dCA9IG51bGw7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU25hcFBhcnRpY2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDM1ICsgTWF0aC5yYW5kb20oKSAqIDExMDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIHNpemU6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjgsXG4gICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICBsaWZlOiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgICBjb2xvcixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIb3ZlclByZXZpZXcoKTogSG92ZXJQcmV2aWV3IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc01vZGFsT3BlbigpIHx8ICF0aGlzLmhvdmVyZWRIdWJJZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgaHViID0gdGhpcy5odWJzLmZpbmQoKGgpID0+IGguaWQgPT09IHRoaXMuaG92ZXJlZEh1YklkKTtcbiAgICBpZiAoIWh1YiB8fCBodWIuc3RhdHVzID09PSAnbG9ja2VkJykgcmV0dXJuIG51bGw7XG4gICAgaWYgKCF0aGlzLnNhdmUudW5sb2NrZWRQb2x5Z29ucy5pbmNsdWRlcyh0aGlzLnNlbGVjdGVkVGlsZSkpIHJldHVybiBudWxsO1xuXG4gICAgY29uc3QgZGVmID0gVElMRV9ERUZTW3RoaXMuc2VsZWN0ZWRUaWxlXTtcbiAgICBjb25zdCBjb3JuZXJJbmRleCA9IHRoaXMuc2VsZWN0ZWRDb3JuZXJJbmRleCAlIGRlZi5pbnRlcmlvckFuZ2xlcy5sZW5ndGg7XG4gICAgY29uc3QgYW5nbGVEZWcgPSBkZWYuaW50ZXJpb3JBbmdsZXNbY29ybmVySW5kZXhdO1xuICAgIGNvbnN0IHN0YXJ0QW5nbGVEZWcgPSB0aGlzLmdldE5leHRTdGFydEFuZ2xlKGh1Yik7XG5cbiAgICByZXR1cm4ge1xuICAgICAgaHViSWQ6IGh1Yi5pZCxcbiAgICAgIHR5cGU6IHRoaXMuc2VsZWN0ZWRUaWxlLFxuICAgICAgY29ybmVySW5kZXgsXG4gICAgICBzdGFydEFuZ2xlRGVnLFxuICAgICAgYW5nbGVEZWcsXG4gICAgICBpc0dvbGRlbjogdGhpcy5nb2xkTW9kZSAmJiB0aGlzLnNhdmUuZ29sZGVuTWFyYmxlQ2hhcmdlcyA+IDAsXG4gICAgICBwcm9qZWN0ZWRTdW06IE1hdGgucm91bmQoKGh1Yi5zdW1EZWcgKyBhbmdsZURlZykgKiAxMCkgLyAxMCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGggY2FtZXJhIGludGVycG9sYXRpb25cbiAgICBjb25zdCBsZXJwID0gTWF0aC5taW4oMSwgZHQgKiAxMCk7XG4gICAgdGhpcy5jYW1lcmEueCArPSAodGhpcy5jYW1lcmEudGFyZ2V0WCAtIHRoaXMuY2FtZXJhLngpICogbGVycDtcbiAgICB0aGlzLmNhbWVyYS55ICs9ICh0aGlzLmNhbWVyYS50YXJnZXRZIC0gdGhpcy5jYW1lcmEueSkgKiBsZXJwO1xuICAgIHRoaXMuY2FtZXJhLnpvb20gKz0gKHRoaXMuY2FtZXJhLnRhcmdldFpvb20gLSB0aGlzLmNhbWVyYS56b29tKSAqIGxlcnA7XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk0O1xuICAgICAgcC52eSAqPSAwLjk0O1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzaG9ja3dhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3cgPSB0aGlzLnNob2Nrd2F2ZXNbaV07XG4gICAgICBzdy5saWZlIC09IGR0O1xuICAgICAgaWYgKHN3LmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbmRlciBtYWluIG1vc2FpYyBmbG9vclxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKFxuICAgICAgdGhpcy5zaW1UaW1lLFxuICAgICAgdGhpcy5jYW1lcmEsXG4gICAgICB0aGlzLmh1YnMsXG4gICAgICB0aGlzLmFjdGl2ZUh1YklkLFxuICAgICAgdGhpcy5idWlsZEhvdmVyUHJldmlldygpLFxuICAgICAgdGhpcy5wYXJ0aWNsZXMsXG4gICAgICB0aGlzLnNob2Nrd2F2ZXMsXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJ1xuICAgICk7XG5cbiAgICAvLyBSZW5kZXIgQW5nbGUgRm9yZ2UgY2FudmFzIHdoZW4gb3BlblxuICAgIGlmICh0aGlzLmZvcmdlT3Blbikge1xuICAgICAgdGhpcy5mb3JnZVJlbmRlcmVyLnJlbmRlcihkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wKG5vd01zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0UmFmTXMgPSBub3dNcztcblxuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbG9ja2VkSHVicyA9IHRoaXMuaHVicy5maWx0ZXIoKGgpID0+IGguc3RhdHVzID09PSAnbG9ja2VkJykubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2F2ZS5wcmVzdGlnZSxcbiAgICAgIHByZXN0aWdlOiB0aGlzLnNhdmUucHJlc3RpZ2UsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGNvbW1pc3Npb25JbmRleDogdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5pbmRleCxcbiAgICAgIGNvbW1pc3Npb25OYW1lOiB0aGlzLmN1cnJlbnRDb21taXNzaW9uLm5hbWUsXG4gICAgICBsb2NrZWRIdWJzLFxuICAgICAgdG90YWxIdWJzOiB0aGlzLmh1YnMubGVuZ3RoLFxuICAgICAgc2VsZWN0ZWRUaWxlOiB0aGlzLnNlbGVjdGVkVGlsZSxcbiAgICAgIGdvbGRNb2RlOiB0aGlzLmdvbGRNb2RlLFxuICAgICAgZ29sZGVuQ2hhcmdlczogdGhpcy5zYXZlLmdvbGRlbk1hcmJsZUNoYXJnZXMsXG4gICAgICBmb3JnZU9wZW46IHRoaXMuZm9yZ2VPcGVuLFxuICAgICAgdW5sb2NrZWRDb3VudDogdGhpcy5zYXZlLnVubG9ja2VkUG9seWdvbnMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jYW1lcmEueCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jYW1lcmEueSksXG4gICAgICAgIHJhbms6IGdldFJhbmtUaXRsZSh0aGlzLnNhdmUucHJlc3RpZ2UpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNlbGYubGFzdFJhZk1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgb3BlbkZvcmdlKHRpbGVJZD86IFRpbGVUeXBlSWQpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5vcGVuRm9yZ2UodGlsZUlkKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RDb21taXNzaW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5sb2FkQ29tbWlzc2lvbihpbmRleCwgZmFsc2UpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG5cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgVGlsZXdyaWdodEdhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFFTyxNQUFNLG1CQUFtQjtBQUV6QixNQUFNLFlBQWdEO0FBQUEsSUFDM0QsVUFBVTtBQUFBLE1BQ1IsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsZ0JBQWdCLENBQUMsRUFBRTtBQUFBLE1BQ25CLGVBQWU7QUFBQSxNQUNmLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLFNBQ0U7QUFBQSxNQUNGLGVBQWU7QUFBQSxJQUNqQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsZ0JBQWdCLENBQUMsRUFBRTtBQUFBLE1BQ25CLGVBQWU7QUFBQSxNQUNmLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLFNBQ0U7QUFBQSxNQUNGLGVBQWU7QUFBQSxJQUNqQjtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsZ0JBQWdCLENBQUMsR0FBRztBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLFNBQ0U7QUFBQSxNQUNGLGVBQWU7QUFBQSxJQUNqQjtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsSUFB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
