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

  // ../tmp/pf-build-phaser-shim-VU2ael/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VU2ael/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/RadarScene.ts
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

  // src/math/triangulation.ts
  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;
  var FLIGHT_LEVELS = {
    low: {
      id: "low",
      label: "LOW",
      altitudeLabel: "FL100",
      fuelMultiplier: 0.85,
      speedMultiplier: 0.82,
      windResistance: 0.75
    },
    mid: {
      id: "mid",
      label: "MID",
      altitudeLabel: "FL240",
      fuelMultiplier: 1,
      speedMultiplier: 1,
      windResistance: 1
    },
    high: {
      id: "high",
      label: "HIGH",
      altitudeLabel: "FL380",
      fuelMultiplier: 1.35,
      speedMultiplier: 1.32,
      windResistance: 1.25
    }
  };
  function round1(n) {
    return Math.round(n * 10) / 10;
  }
  function buildSolutionFromSidesAndA(sideA, sideB, sideC, angleADeg) {
    const radA = angleADeg * DEG2RAD;
    const bx = sideB * Math.cos(radA);
    const by = -sideB * Math.sin(radA);
    const cosB = Math.max(-1, Math.min(1, (sideA * sideA + sideC * sideC - sideB * sideB) / (2 * sideA * sideC)));
    const angleB = Math.acos(cosB) * RAD2DEG;
    const angleC = 180 - angleADeg - angleB;
    return {
      beaconLocal: { x: bx, y: by },
      sideA: round1(sideA),
      sideB: round1(sideB),
      sideC: round1(sideC),
      angleA: round1(angleADeg),
      angleB: round1(angleB),
      angleC: round1(angleC)
    };
  }
  function makeWind(missionId, rng) {
    const baseSpeed = missionId <= 2 ? 10 : Math.min(42, 12 + missionId * 3);
    const speedKt = Math.round(baseSpeed + rng() * 10);
    const headingDeg = Math.round(rng() * 360 / 15) * 15 % 360;
    return {
      speedKt,
      headingDeg,
      rad: (headingDeg - 90) * DEG2RAD
    };
  }
  var SECTOR_NAMES = [
    "COASTAL DELTA",
    "EMERALD SHOALS",
    "NORTHERN STRAIT",
    "STORM CORRIDOR",
    "OUTER ATOLL",
    "IRON RIDGE",
    "PELAGIC BASIN",
    "SABLE PASSAGE",
    "CRESTLINE BAY",
    "ECHO ARCHIPELAGO"
  ];
  function createSeededRng(seed) {
    let s = seed * 1664525 + 1013904223 >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function generateMission(missionId, runSeed = 1337) {
    const rng = createSeededRng(runSeed + missionId * 7919);
    const sectorName = `SECTOR ${String(missionId).padStart(2, "0")} \xB7 ${SECTOR_NAMES[(missionId - 1) % SECTOR_NAMES.length]}`;
    const wind = makeWind(missionId, rng);
    const baselineTiltDeg = missionId === 1 ? 0 : Math.round(rng() * 20 - 10);
    let mode;
    if (missionId === 1) mode = "SAS";
    else if (missionId === 2) mode = "ASA";
    else if (missionId === 3) mode = "SSA2";
    else if (missionId === 4) mode = "SSS";
    else if (missionId === 5) mode = "AAS";
    else if (missionId === 6) mode = "SSA1";
    else {
      const pool = [
        "SSA2",
        "SAS",
        "ASA",
        "SSS",
        "SSA2",
        "AAS",
        "SSA1"
      ];
      mode = pool[Math.floor(rng() * pool.length)];
    }
    if (mode === "SAS") {
      const c2 = missionId === 1 ? 80 : Math.round(68 + rng() * 34);
      const b = missionId === 1 ? 60 : Math.round(52 + rng() * 34);
      const A2 = missionId === 1 ? 52 : Math.round(38 + rng() * 54);
      const aExact = Math.sqrt(b * b + c2 * c2 - 2 * b * c2 * Math.cos(A2 * DEG2RAD));
      const aRounded = round1(aExact);
      const primary2 = buildSolutionFromSidesAndA(aExact, b, c2, A2);
      return {
        id: missionId,
        sectorName,
        caseType: "SAS",
        requiredLaw: "cosines",
        isAmbiguousSSA: false,
        requiredPlanes: 1,
        baselineTiltDeg,
        knowns: [
          { symbol: "b", label: "Alpha\u2192Beacon", value: b, unit: "NM" },
          { symbol: "c", label: "Alpha\u2194Bravo", value: c2, unit: "NM" },
          { symbol: "A", label: "Alpha Bearing", value: A2, unit: "\xB0" }
        ],
        targetSymbol: "a",
        targetDescription: "Find side a (Bravo\u2192Beacon)",
        targetUnit: "NM",
        expectedValue: aRounded,
        primary: primary2,
        trueSiteIndex: 0,
        formulaText: "a = \u221A(b\xB2 + c\xB2 \u2212 2bc\xB7cos A)",
        substitutedText: `a = \u221A(${b}\xB2 + ${c2}\xB2 \u2212 2(${b})(${c2})\xB7cos ${A2}\xB0)`,
        stepHintText: `a\xB2 \u2248 ${round1(aExact * aExact)} \u2192 a \u2248 ${aRounded} NM`,
        wind,
        guideTitle: missionId === 1 ? "MISSION 01 \xB7 SAS TRIANGULATION" : void 0,
        guideText: missionId === 1 ? "Two sides (b, c) and their included angle A are known (SAS). Select Law of Cosines, enter side a (use Trig Helper if needed), and click Dispatch!" : void 0
      };
    }
    if (mode === "SSS") {
      const c2 = Math.round(74 + rng() * 28);
      const b = Math.round(54 + rng() * 28);
      const targetA = Math.round(42 + rng() * 56);
      const a2 = Math.round(Math.sqrt(b * b + c2 * c2 - 2 * b * c2 * Math.cos(targetA * DEG2RAD)));
      const cosA = (b * b + c2 * c2 - a2 * a2) / (2 * b * c2);
      const exactA = Math.acos(Math.max(-1, Math.min(1, cosA))) * RAD2DEG;
      const roundedA = round1(exactA);
      const primary2 = buildSolutionFromSidesAndA(a2, b, c2, exactA);
      return {
        id: missionId,
        sectorName,
        caseType: "SSS",
        requiredLaw: "cosines",
        isAmbiguousSSA: false,
        requiredPlanes: 1,
        baselineTiltDeg,
        knowns: [
          { symbol: "a", label: "Bravo\u2192Beacon", value: a2, unit: "NM" },
          { symbol: "b", label: "Alpha\u2192Beacon", value: b, unit: "NM" },
          { symbol: "c", label: "Alpha\u2194Bravo", value: c2, unit: "NM" }
        ],
        targetSymbol: "A",
        targetDescription: "Find angle A (Alpha Bearing)",
        targetUnit: "\xB0",
        expectedValue: roundedA,
        primary: primary2,
        trueSiteIndex: 0,
        formulaText: "A = arccos((b\xB2 + c\xB2 \u2212 a\xB2) / (2bc))",
        substitutedText: `cos A = (${b}\xB2 + ${c2}\xB2 \u2212 ${a2}\xB2) / (2\xB7${b}\xB7${c2})`,
        stepHintText: `cos A \u2248 ${cosA.toFixed(3)} \u2192 A \u2248 ${roundedA}\xB0`,
        wind
      };
    }
    if (mode === "ASA") {
      const c2 = missionId === 2 ? 90 : Math.round(72 + rng() * 32);
      const A2 = missionId === 2 ? 48 : Math.round(36 + rng() * 32);
      const B = missionId === 2 ? 62 : Math.round(42 + rng() * 32);
      const C = 180 - A2 - B;
      const bExact = c2 * Math.sin(B * DEG2RAD) / Math.sin(C * DEG2RAD);
      const aExact = c2 * Math.sin(A2 * DEG2RAD) / Math.sin(C * DEG2RAD);
      const bRounded = round1(bExact);
      const primary2 = buildSolutionFromSidesAndA(aExact, bExact, c2, A2);
      return {
        id: missionId,
        sectorName,
        caseType: "ASA",
        requiredLaw: "sines",
        isAmbiguousSSA: false,
        requiredPlanes: 1,
        baselineTiltDeg,
        knowns: [
          { symbol: "A", label: "Alpha Bearing", value: A2, unit: "\xB0" },
          { symbol: "c", label: "Alpha\u2194Bravo", value: c2, unit: "NM" },
          { symbol: "B", label: "Bravo Bearing", value: B, unit: "\xB0" }
        ],
        targetSymbol: "b",
        targetDescription: "Find side b (Alpha\u2192Beacon)",
        targetUnit: "NM",
        expectedValue: bRounded,
        primary: primary2,
        trueSiteIndex: 0,
        formulaText: "C = 180\xB0 \u2212 A \u2212 B;  b = c\xB7sin(B) / sin(C)",
        substitutedText: `C = ${C}\xB0;  b = ${c2}\xB7sin(${B}\xB0) / sin(${C}\xB0)`,
        stepHintText: `b \u2248 ${bRounded} NM`,
        wind,
        guideTitle: missionId === 2 ? "MISSION 02 \xB7 ASA LAW OF SINES" : void 0,
        guideText: missionId === 2 ? "Two angles (A, B) and the included baseline c are known (ASA). First find C = 180\xB0 \u2212 A \u2212 B, then apply Law of Sines!" : void 0
      };
    }
    if (mode === "AAS") {
      const A2 = Math.round(36 + rng() * 32);
      const B = Math.round(42 + rng() * 34);
      const C = 180 - A2 - B;
      const a2 = Math.round(58 + rng() * 26);
      const bExact = a2 * Math.sin(B * DEG2RAD) / Math.sin(A2 * DEG2RAD);
      const cExact = a2 * Math.sin(C * DEG2RAD) / Math.sin(A2 * DEG2RAD);
      const bRounded = round1(bExact);
      const primary2 = buildSolutionFromSidesAndA(a2, bExact, cExact, A2);
      return {
        id: missionId,
        sectorName,
        caseType: "AAS",
        requiredLaw: "sines",
        isAmbiguousSSA: false,
        requiredPlanes: 1,
        baselineTiltDeg,
        knowns: [
          { symbol: "A", label: "Alpha Bearing", value: A2, unit: "\xB0" },
          { symbol: "B", label: "Bravo Bearing", value: B, unit: "\xB0" },
          { symbol: "a", label: "Bravo\u2192Beacon", value: a2, unit: "NM" }
        ],
        targetSymbol: "b",
        targetDescription: "Find side b (Alpha\u2192Beacon)",
        targetUnit: "NM",
        expectedValue: bRounded,
        primary: primary2,
        trueSiteIndex: 0,
        formulaText: "b / sin(B) = a / sin(A)  \u21D2  b = a\xB7sin(B) / sin(A)",
        substitutedText: `b = ${a2}\xB7sin(${B}\xB0) / sin(${A2}\xB0)`,
        stepHintText: `b \u2248 ${bRounded} NM`,
        wind
      };
    }
    if (mode === "SSA2") {
      const A2 = missionId === 3 ? 34 : Math.round(28 + rng() * 18);
      const c2 = missionId === 3 ? 96 : Math.round(84 + rng() * 24);
      const h2 = c2 * Math.sin(A2 * DEG2RAD);
      const minA = h2 + Math.max(8, (c2 - h2) * 0.28);
      const maxA = c2 - Math.max(8, (c2 - h2) * 0.25);
      const a2 = missionId === 3 ? 72 : Math.round(minA + rng() * Math.max(4, maxA - minA));
      const sinC2 = c2 * Math.sin(A2 * DEG2RAD) / a2;
      const C12 = Math.asin(Math.max(-1, Math.min(1, sinC2))) * RAD2DEG;
      const C2 = 180 - C12;
      const B12 = 180 - A2 - C12;
      const B2 = 180 - A2 - C2;
      const b12 = a2 * Math.sin(B12 * DEG2RAD) / Math.sin(A2 * DEG2RAD);
      const b2 = a2 * Math.sin(B2 * DEG2RAD) / Math.sin(A2 * DEG2RAD);
      const primary2 = buildSolutionFromSidesAndA(a2, b12, c2, A2);
      const secondary = buildSolutionFromSidesAndA(a2, b2, c2, A2);
      const c1Rounded2 = round1(C12);
      const c2Rounded = round1(C2);
      return {
        id: missionId,
        sectorName,
        caseType: "SSA",
        requiredLaw: "sines",
        isAmbiguousSSA: true,
        requiredPlanes: 2,
        baselineTiltDeg,
        knowns: [
          { symbol: "A", label: "Alpha Bearing", value: A2, unit: "\xB0" },
          { symbol: "c", label: "Alpha\u2194Bravo", value: c2, unit: "NM" },
          { symbol: "a", label: "Bravo Range", value: a2, unit: "NM" }
        ],
        targetSymbol: "C\u2081",
        targetDescription: "Find acute angle C\u2081 (at Beacon)",
        targetUnit: "\xB0",
        expectedValue: c1Rounded2,
        alternateExpectedValue: c2Rounded,
        primary: primary2,
        secondary,
        trueSiteIndex: rng() < 0.5 ? 0 : 1,
        ssaAltitudeH: round1(h2),
        formulaText: "sin(C) = c\xB7sin(A) / a  |  Check h = c\xB7sin(A) < a < c",
        substitutedText: `sin(C) = ${c2}\xB7sin(${A2}\xB0) / ${a2} \u2248 ${sinC2.toFixed(3)} (h \u2248 ${round1(h2)} NM)`,
        stepHintText: `C\u2081 \u2248 ${c1Rounded2}\xB0 & C\u2082 \u2248 ${c2Rounded}\xB0 \u2192 2 VALID SITES!`,
        wind,
        guideTitle: missionId === 3 ? "ALERT \xB7 AMBIGUOUS SSA CASE!" : void 0,
        guideText: missionId === 3 ? `Bravo's ${a2} NM range arc cuts Alpha's bearing ray TWICE (h=${round1(h2)} < a=${a2} < c=${c2}). Solve C\u2081 with Law of Sines AND toggle DUAL DISPATCH to search both C\u2081 and C\u2082!` : void 0
      };
    }
    const A = Math.round(32 + rng() * 24);
    const c = Math.round(68 + rng() * 18);
    const a = Math.round(c + 12 + rng() * 18);
    const h = c * Math.sin(A * DEG2RAD);
    const sinC = c * Math.sin(A * DEG2RAD) / a;
    const C1 = Math.asin(Math.max(-1, Math.min(1, sinC))) * RAD2DEG;
    const B1 = 180 - A - C1;
    const b1 = a * Math.sin(B1 * DEG2RAD) / Math.sin(A * DEG2RAD);
    const primary = buildSolutionFromSidesAndA(a, b1, c, A);
    const c1Rounded = round1(C1);
    return {
      id: missionId,
      sectorName,
      caseType: "SSA",
      requiredLaw: "sines",
      isAmbiguousSSA: false,
      requiredPlanes: 1,
      baselineTiltDeg,
      knowns: [
        { symbol: "A", label: "Alpha Bearing", value: A, unit: "\xB0" },
        { symbol: "c", label: "Alpha\u2194Bravo", value: c, unit: "NM" },
        { symbol: "a", label: "Bravo Range", value: a, unit: "NM" }
      ],
      targetSymbol: "C",
      targetDescription: "Find angle C (at Beacon)",
      targetUnit: "\xB0",
      expectedValue: c1Rounded,
      primary,
      trueSiteIndex: 0,
      ssaAltitudeH: round1(h),
      formulaText: "sin(C) = c\xB7sin(A) / a  |  Check if a \u2265 c (1 site)",
      substitutedText: `sin(C) = ${c}\xB7sin(${A}\xB0) / ${a} \u2248 ${sinC.toFixed(3)} (a \u2265 c \u2192 1 site)`,
      stepHintText: `C \u2248 ${c1Rounded}\xB0 (a \u2265 c \u21D2 1 Valid Site)`,
      wind,
      guideTitle: missionId === 6 ? "MISSION 06 \xB7 CHECK SSA GEOMETRY" : void 0,
      guideText: missionId === 6 ? `Not every SSA case has two triangles! Here a (${a}) \u2265 c (${c}), so Bravo's range ring only hits Alpha's ray once. Keep Single Plane dispatch!` : void 0
    };
  }
  function evaluateDispatch(mission, selectedLaw, enteredValue, dispatchPlanes, flightLevel, streak) {
    const fl = FLIGHT_LEVELS[flightLevel];
    const lawCorrect = selectedLaw === mission.requiredLaw;
    const tol = 0.55;
    const diffPrimary = Math.abs(enteredValue - mission.expectedValue);
    const diffAlt = mission.alternateExpectedValue !== void 0 ? Math.abs(enteredValue - mission.alternateExpectedValue) : Infinity;
    const valueCorrect = Number.isFinite(enteredValue) && (diffPrimary <= tol || diffAlt <= tol);
    const dispatchCountCorrect = dispatchPlanes === mission.requiredPlanes;
    if (lawCorrect && valueCorrect && dispatchCountCorrect) {
      const baseScore = mission.isAmbiguousSSA ? 250 : 150;
      const streakBonus = Math.min(150, streak * 25);
      const flBonus = flightLevel === "low" ? 20 : flightLevel === "high" ? 35 : 0;
      const fuelRecovery = Math.round(12 / fl.fuelMultiplier);
      return {
        success: true,
        lawCorrect,
        valueCorrect,
        dispatchCountCorrect,
        fuelDelta: fuelRecovery,
        scoreDelta: baseScore + streakBonus + flBonus,
        headline: mission.isAmbiguousSSA ? "DUAL RELAY LOCKED \xB7 AMBIGUITY CLEARED" : "BEACON RELAY ESTABLISHED",
        detail: mission.isAmbiguousSSA ? `Both SSA sites (C\u2081=${mission.expectedValue}\xB0, C\u2082=${mission.alternateExpectedValue}\xB0) swept! +${baseScore + streakBonus + flBonus} pts, +${fuelRecovery}% fuel.` : `Exact fix confirmed (${mission.targetSymbol} = ${mission.expectedValue}${mission.targetUnit}). +${baseScore + streakBonus + flBonus} pts, +${fuelRecovery}% fuel.`,
        enteredValue,
        expectedValue: mission.expectedValue,
        dispatchPlanes
      };
    }
    let basePenalty = 20;
    const reasons = [];
    if (!lawCorrect) {
      basePenalty += 6;
      reasons.push(
        mission.requiredLaw === "cosines" ? `${mission.caseType} requires Law of Cosines` : `${mission.caseType} requires Law of Sines`
      );
    }
    if (!valueCorrect) {
      basePenalty += 6;
      reasons.push(
        `fix off target (expected ${mission.expectedValue}${mission.targetUnit})`
      );
    }
    if (!dispatchCountCorrect) {
      basePenalty += 8;
      if (mission.requiredPlanes === 2) {
        reasons.push("missed 2nd SSA triangle site \u2014 enable Dual Dispatch");
      } else {
        reasons.push("unnecessary 2nd plane wasted fuel (only 1 valid site)");
      }
    }
    const fuelLoss = -Math.round(basePenalty * fl.fuelMultiplier);
    return {
      success: false,
      lawCorrect,
      valueCorrect,
      dispatchCountCorrect,
      fuelDelta: fuelLoss,
      scoreDelta: 0,
      headline: "SEARCH VECTOR MISSED \xB7 FUEL DRAIN",
      detail: `${reasons.join("; ")}. (${fuelLoss}% fuel at ${fl.altitudeLabel})`,
      enteredValue,
      expectedValue: mission.expectedValue,
      dispatchPlanes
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

  // src/audio/radarAudio.ts
  var RadarAudio = class {
    audio;
    bgmStarted = false;
    bgmLoaded = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "bvr_muted",
        defaultSfxMinGapMs: 40
      });
      void this.preload();
    }
    async preload() {
      try {
        const res = await this.audio.load({ bgm: "assets/audio/radar_bgm.mp3" });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      } else if (!this.bgmStarted) {
        window.setTimeout(() => {
          if (!this.bgmStarted && this.bgmLoaded) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
          }
        }, 600);
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    withCtx(fn) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      fn(ctx, dest, ctx.currentTime);
    }
    playClick() {
      this.withCtx((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
        osc.connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + 0.055);
      });
    }
    playRadarPing() {
      this.withCtx((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1320, now);
        osc.frequency.exponentialRampToValueAtTime(1280, now + 0.28);
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.32);
        osc.connect(gain).connect(dest);
        osc.start(now);
        osc.stop(now + 0.34);
      });
    }
    playLockIn() {
      this.withCtx((ctx, dest, now) => {
        [660, 880].forEach((freq, idx) => {
          const t = now + idx * 0.055;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.14, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.11);
          osc.connect(gain).connect(dest);
          osc.start(t);
          osc.stop(t + 0.12);
        });
      });
    }
    playDispatchWhoosh() {
      this.withCtx((ctx, dest, now) => {
        const bufferSize = Math.floor(ctx.sampleRate * 0.42);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.sin(i / bufferSize * Math.PI);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(1650, now + 0.22);
        filter.frequency.exponentialRampToValueAtTime(600, now + 0.42);
        filter.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.42);
        noise.connect(filter).connect(gain).connect(dest);
        noise.start(now);
        noise.stop(now + 0.43);
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.35);
        og.gain.setValueAtTime(0.05, now);
        og.gain.exponentialRampToValueAtTime(1e-3, now + 0.36);
        osc.connect(og).connect(dest);
        osc.start(now);
        osc.stop(now + 0.38);
      });
    }
    playRelayChime() {
      this.withCtx((ctx, dest, now) => {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const t = now + i * 0.085;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.35);
          osc.connect(gain).connect(dest);
          osc.start(t);
          osc.stop(t + 0.36);
        });
      });
    }
    playFuelWarn() {
      this.withCtx((ctx, dest, now) => {
        [0, 0.16].forEach((offset) => {
          const t = now + offset;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(310, t);
          osc.frequency.setValueAtTime(240, t + 0.06);
          gain.gain.setValueAtTime(0.12, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.13);
          osc.connect(gain).connect(dest);
          osc.start(t);
          osc.stop(t + 0.14);
        });
      });
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    callbacks;
    selectedLaw = null;
    dispatchPlanes = 1;
    currentMission = null;
    toastTimer = null;
    // Cached DOM references
    hudTop = document.getElementById("hud-top");
    hudWorkspace = document.getElementById("hud-workspace");
    titleModal = document.getElementById("title-modal");
    helpModal = document.getElementById("help-modal");
    gameoverModal = document.getElementById("gameover-modal");
    elMission = document.getElementById("hud-mission");
    elScore = document.getElementById("hud-score");
    elFuelPct = document.getElementById("hud-fuel-pct");
    elFuelFill = document.getElementById("hud-fuel-fill");
    elWind = document.getElementById("hud-wind");
    btnMute = document.getElementById("btn-mute");
    elSectorName = document.getElementById("sector-name");
    elCaseBadge = document.getElementById("case-badge");
    elKnownsGrid = document.getElementById("knowns-grid");
    elTargetDesc = document.getElementById("target-desc");
    elTargetSymbol = document.getElementById("target-symbol");
    elAnswerUnit = document.getElementById("answer-unit");
    elAnswerInput = document.getElementById("answer-input");
    elSsaHint = document.getElementById("ssa-check-hint");
    btnLawCosines = document.getElementById("btn-law-cosines");
    btnLawSines = document.getElementById("btn-law-sines");
    btnDispSingle = document.getElementById("btn-disp-single");
    btnDispDual = document.getElementById("btn-disp-dual");
    btnDispatch = document.getElementById("btn-dispatch");
    elTrigHelper = document.getElementById("trig-helper");
    elHelperFormula = document.getElementById("helper-formula");
    elHelperSub = document.getElementById("helper-substituted");
    elHelperResult = document.getElementById("helper-result");
    elGuideBanner = document.getElementById("guide-banner");
    elGuideTitle = document.getElementById("guide-title");
    elGuideText = document.getElementById("guide-text");
    elToast = document.getElementById("feedback-toast");
    elToastTitle = document.getElementById("toast-title");
    elToastBody = document.getElementById("toast-body");
    elGoScore = document.getElementById("go-score");
    elGoRelays = document.getElementById("go-relays");
    elGoBest = document.getElementById("go-best");
    elGoSummary = document.getElementById("gameover-summary");
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.callbacks.onStartGame();
      });
      document.getElementById("btn-restart-game")?.addEventListener("click", () => {
        this.callbacks.onRestartGame();
      });
      document.getElementById("btn-help")?.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.helpModal.classList.remove("hidden");
      });
      document.getElementById("btn-close-help")?.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.helpModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.updateMuteLabel(muted);
      });
      document.getElementById("guide-close")?.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.elGuideBanner.classList.add("hidden");
      });
      document.querySelectorAll(".fl-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const fl = btn.dataset.fl;
          if (!fl) return;
          this.callbacks.onUiClick();
          this.setFlightLevelUi(fl);
          this.callbacks.onFlightLevelChange(fl);
        });
      });
      this.btnLawCosines.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.selectLaw("cosines");
      });
      this.btnLawSines.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.selectLaw("sines");
      });
      this.btnDispSingle.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.selectDispatch(1);
      });
      this.btnDispDual.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.selectDispatch(2);
      });
      document.getElementById("btn-step-minus")?.addEventListener("click", () => {
        this.callbacks.onUiClick();
        const cur = parseFloat(this.elAnswerInput.value);
        const next = Number.isFinite(cur) ? Math.max(0, Math.round((cur - 1) * 10) / 10) : 0;
        this.elAnswerInput.value = String(next);
      });
      document.getElementById("btn-step-plus")?.addEventListener("click", () => {
        this.callbacks.onUiClick();
        const cur = parseFloat(this.elAnswerInput.value);
        const next = Number.isFinite(cur) ? Math.round((cur + 1) * 10) / 10 : 1;
        this.elAnswerInput.value = String(next);
      });
      document.getElementById("btn-toggle-helper")?.addEventListener("click", () => {
        this.callbacks.onUiClick();
        this.elTrigHelper.classList.toggle("hidden");
      });
      document.getElementById("btn-calc-hint")?.addEventListener("click", () => {
        this.callbacks.onUiClick();
        if (!this.currentMission) return;
        this.elHelperResult.textContent = this.currentMission.stepHintText;
      });
      this.elAnswerInput.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" && !this.btnDispatch.disabled) {
          ev.preventDefault();
          this.triggerDispatch();
        }
      });
      this.btnDispatch.addEventListener("click", () => {
        this.triggerDispatch();
      });
    }
    triggerDispatch() {
      if (this.btnDispatch.disabled) return;
      const raw = parseFloat(this.elAnswerInput.value);
      this.callbacks.onDispatch(this.selectedLaw, raw, this.dispatchPlanes);
    }
    selectLaw(law) {
      this.selectedLaw = law;
      this.btnLawCosines.classList.toggle("selected", law === "cosines");
      this.btnLawSines.classList.toggle("selected", law === "sines");
    }
    selectDispatch(planes) {
      this.dispatchPlanes = planes;
      this.btnDispSingle.classList.toggle("selected", planes === 1);
      this.btnDispDual.classList.toggle("selected-amber", planes === 2);
      this.btnDispatch.textContent = planes === 2 ? "DISPATCH 2 PLANES (DUAL)" : "DISPATCH SEARCH PLANE";
    }
    setFlightLevelUi(fl) {
      document.querySelectorAll(".fl-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.fl === fl);
      });
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.style.borderColor = muted ? "rgba(255,77,90,0.6)" : "";
    }
    setScreen(screen) {
      this.titleModal.classList.toggle("hidden", screen !== "title");
      this.gameoverModal.classList.toggle("hidden", screen !== "gameover");
      const playing = screen === "playing";
      this.hudTop.classList.toggle("hidden", !playing);
      this.hudWorkspace.classList.toggle("hidden", !playing);
      if (!playing) {
        this.helpModal.classList.add("hidden");
        this.elToast.classList.add("hidden");
      }
    }
    updateStats(missionNum, score, fuel, windLabel) {
      this.elMission.textContent = String(missionNum).padStart(2, "0");
      this.elScore.textContent = String(score);
      const clampedFuel = Math.max(0, Math.min(100, Math.round(fuel)));
      this.elFuelPct.textContent = `${clampedFuel}%`;
      this.elFuelFill.style.width = `${clampedFuel}%`;
      this.elFuelFill.classList.remove("warn", "crit");
      if (clampedFuel <= 25) {
        this.elFuelFill.classList.add("crit");
        this.elFuelPct.style.color = "#ff4d5a";
      } else if (clampedFuel <= 50) {
        this.elFuelFill.classList.add("warn");
        this.elFuelPct.style.color = "#ffb830";
      } else {
        this.elFuelPct.style.color = "#34f5b2";
      }
      this.elWind.textContent = windLabel;
    }
    loadMission(mission) {
      this.currentMission = mission;
      this.elSectorName.textContent = mission.sectorName;
      this.elCaseBadge.textContent = mission.caseType;
      this.elCaseBadge.classList.toggle("ssa", mission.caseType === "SSA");
      this.elKnownsGrid.innerHTML = mission.knowns.map(
        (k) => `
        <div class="known-chip">
          <span class="k-lbl">${k.label}</span>
          <span class="k-val">${k.symbol}=${k.value}${k.unit}</span>
        </div>`
      ).join("");
      this.elTargetDesc.textContent = mission.targetDescription;
      this.elTargetSymbol.textContent = `${mission.targetSymbol} = ?`;
      this.elAnswerUnit.textContent = mission.targetUnit;
      this.elAnswerInput.value = "";
      this.elAnswerInput.placeholder = mission.targetUnit === "\xB0" ? "deg" : "NM";
      this.selectLaw(null);
      this.selectDispatch(1);
      this.setDispatchEnabled(true);
      if (mission.caseType === "SSA" && mission.ssaAltitudeH !== void 0) {
        this.elSsaHint.textContent = `h = c\xB7sinA \u2248 ${mission.ssaAltitudeH} NM`;
      } else {
        this.elSsaHint.textContent = "";
      }
      this.elTrigHelper.classList.add("hidden");
      this.elHelperFormula.textContent = mission.formulaText;
      this.elHelperSub.textContent = mission.substitutedText;
      this.elHelperResult.textContent = "";
      if (mission.guideTitle && mission.guideText) {
        this.elGuideTitle.textContent = mission.guideTitle;
        this.elGuideText.textContent = mission.guideText;
        this.elGuideBanner.classList.remove("hidden");
      } else {
        this.elGuideBanner.classList.add("hidden");
      }
    }
    setDispatchEnabled(enabled) {
      this.btnDispatch.disabled = !enabled;
    }
    showEvaluationToast(evalRes) {
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.elToast.classList.remove("hidden", "error", "warn");
      if (!evalRes.success) {
        this.elToast.classList.add("error");
      }
      this.elToastTitle.textContent = evalRes.headline;
      this.elToastBody.textContent = evalRes.detail;
      this.toastTimer = window.setTimeout(() => {
        this.elToast.classList.add("hidden");
        this.toastTimer = null;
      }, 4500);
    }
    showGameOver(score, relays, highScore, flightLevel) {
      this.elGoScore.textContent = String(score);
      this.elGoRelays.textContent = String(relays);
      this.elGoBest.textContent = String(highScore);
      const fl = FLIGHT_LEVELS[flightLevel];
      this.elGoSummary.textContent = `Established ${relays} secure distress ${relays === 1 ? "relay" : "relays"} operating at ${fl.altitudeLabel}.`;
      this.setScreen("gameover");
    }
    getSolverPanelWidth() {
      const panel = document.getElementById("solver-panel");
      if (!panel || this.hudWorkspace.classList.contains("hidden")) return 0;
      return panel.getBoundingClientRect().width;
    }
  };

  // src/scenes/RadarScene.ts
  var RadarScene = class extends import_phaser.default.Scene {
    audio;
    hud;
    // Game state
    screen = "title";
    phase = "solving";
    missionNumber = 1;
    relaysEstablished = 0;
    score = 0;
    highScore = 0;
    fuel = 100;
    streak = 0;
    flightLevel = "mid";
    runSeed = 2026;
    mission = generateMission(1, 2026);
    pendingEval = null;
    nextMissionTimer = 0;
    // Visual layers
    bgImage;
    gridGfx;
    sweepGfx;
    vectorGfx;
    fxGfx;
    stationAlphaSprite;
    stationBravoSprite;
    beaconPrimarySprite;
    beaconSecondarySprite;
    radarLabels = [];
    activePlanes = [];
    windStreaks = [];
    // Radar projection & animation state
    sweepAngle = 0;
    pulseTime = 0;
    pingCooldown = 0;
    scopeCenter = { x: 400, y: 360 };
    scopeRadius = 240;
    alphaScreen = { x: 260, y: 420 };
    bravoScreen = { x: 540, y: 420 };
    c1Screen = { x: 420, y: 220 };
    c2Screen = null;
    pxPerNm = 2.6;
    revealTrueBeacon = false;
    relayLocked = false;
    relayFlashAlpha = 0;
    resizeHandler;
    constructor() {
      super({ key: "RadarScene" });
    }
    preload() {
      this.load.image("radar_terrain", "assets/backgrounds/radar_terrain.png");
      this.load.image("rescue_plane", "assets/sprites/rescue_plane.png");
      this.load.image("radar_station", "assets/sprites/radar_station.png");
      this.load.image("distress_beacon", "assets/sprites/distress_beacon.png");
    }
    create() {
      this.screen = "title";
      this.phase = "solving";
      this.activePlanes = [];
      this.radarLabels = [];
      this.sweepAngle = -Math.PI * 0.4;
      this.pulseTime = 0;
      this.pingCooldown = 2.2;
      this.revealTrueBeacon = false;
      this.relayLocked = false;
      this.relayFlashAlpha = 0;
      this.pendingEval = null;
      this.nextMissionTimer = 0;
      if (!this.audio) {
        this.audio = new RadarAudio();
      }
      if (!this.hud) {
        this.hud = new HudController({
          onStartGame: () => this.startGame(),
          onRestartGame: () => this.restartGame(),
          onFlightLevelChange: (fl) => {
            this.flightLevel = fl;
            this.syncWindowState();
          },
          onToggleMute: () => this.audio.toggleMute(),
          onDispatch: (law, val, planes) => this.handleDispatch(law, val, planes),
          onUiClick: () => this.audio.playClick()
        });
        this.hud.updateMuteLabel(this.audio.isMuted());
      }
      void loadState("high_score", 0).then((val) => {
        if (Number.isFinite(val) && val > this.highScore) {
          this.highScore = val;
          this.syncWindowState();
        }
      });
      this.bgImage = this.add.image(0, 0, "radar_terrain").setOrigin(0.5, 0.5).setDepth(0);
      this.bgImage.setTint(11135188);
      this.bgImage.setAlpha(0.72);
      this.gridGfx = this.add.graphics().setDepth(1);
      this.sweepGfx = this.add.graphics().setDepth(2);
      this.vectorGfx = this.add.graphics().setDepth(3);
      this.fxGfx = this.add.graphics().setDepth(5);
      this.stationAlphaSprite = this.add.image(0, 0, "radar_station").setDepth(4).setScale(0.18);
      this.stationBravoSprite = this.add.image(0, 0, "radar_station").setDepth(4).setScale(0.18);
      this.beaconPrimarySprite = this.add.image(0, 0, "distress_beacon").setDepth(4).setScale(0.14);
      this.beaconSecondarySprite = this.add.image(0, 0, "distress_beacon").setDepth(4).setScale(0.14);
      this.initWindStreaks();
      this.mission = generateMission(1, this.runSeed);
      this.hud.setScreen("title");
      this.layoutScene(this.scale.width, this.scale.height);
      this.rebuildMissionLabels();
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
        this.rebuildMissionLabels();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.registerWindowHandle();
      this.syncWindowState();
    }
    initWindStreaks() {
      this.windStreaks = [];
      for (let i = 0; i < 28; i++) {
        this.windStreaks.push({
          x: Math.random(),
          y: Math.random(),
          len: 16 + Math.random() * 24,
          speed: 0.55 + Math.random() * 0.75,
          alpha: 0.14 + Math.random() * 0.22
        });
      }
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playLockIn();
      this.screen = "playing";
      this.missionNumber = 1;
      this.relaysEstablished = 0;
      this.score = 0;
      this.fuel = 100;
      this.streak = 0;
      this.flightLevel = "mid";
      this.hud.setFlightLevelUi("mid");
      this.hud.setScreen("playing");
      this.loadMission(1);
      this.layoutScene(this.scale.width, this.scale.height);
      this.rebuildMissionLabels();
      this.syncWindowState();
    }
    restartGame() {
      this.runSeed = (this.runSeed + 37) % 99991;
      this.startGame();
    }
    loadMission(num) {
      this.clearActivePlanes();
      this.missionNumber = num;
      this.mission = generateMission(num, this.runSeed);
      this.phase = "solving";
      this.pendingEval = null;
      this.nextMissionTimer = 0;
      this.revealTrueBeacon = false;
      this.relayLocked = false;
      this.relayFlashAlpha = 0;
      this.hud.loadMission(this.mission);
      this.updateHudStats();
      this.projectMissionGeometry();
      this.rebuildMissionLabels();
      this.syncWindowState();
    }
    updateHudStats() {
      const w = this.mission.wind;
      const windLabel = `${w.speedKt}kt ${String(w.headingDeg).padStart(3, "0")}\xB0`;
      this.hud.updateStats(this.missionNumber, this.score, this.fuel, windLabel);
    }
    clearActivePlanes() {
      for (const p of this.activePlanes) {
        p.sprite.destroy();
      }
      this.activePlanes = [];
    }
    handleDispatch(law, enteredValue, planes) {
      if (this.screen !== "playing" || this.phase !== "solving") return;
      this.audio.unlockAndStartBgm();
      if (!law) {
        this.audio.playFuelWarn();
        this.hud.showEvaluationToast({
          success: false,
          lawCorrect: false,
          valueCorrect: false,
          dispatchCountCorrect: true,
          fuelDelta: 0,
          scoreDelta: 0,
          headline: "SELECT RADAR LAW FIRST",
          detail: "Choose Law of Cosines (SAS/SSS) or Law of Sines (AAS/ASA/SSA) before dispatching.",
          enteredValue: 0,
          expectedValue: this.mission.expectedValue,
          dispatchPlanes: planes
        });
        return;
      }
      if (!Number.isFinite(enteredValue)) {
        this.audio.playFuelWarn();
        this.hud.showEvaluationToast({
          success: false,
          lawCorrect: true,
          valueCorrect: false,
          dispatchCountCorrect: true,
          fuelDelta: 0,
          scoreDelta: 0,
          headline: "ENTER COMPUTED VALUE",
          detail: `Enter your computed ${this.mission.targetSymbol} value (or open Trig Helper) before dispatching.`,
          enteredValue: 0,
          expectedValue: this.mission.expectedValue,
          dispatchPlanes: planes
        });
        return;
      }
      const evalRes = evaluateDispatch(
        this.mission,
        law,
        enteredValue,
        planes,
        this.flightLevel,
        this.streak
      );
      this.pendingEval = evalRes;
      this.phase = "flying";
      this.hud.setDispatchEnabled(false);
      this.audio.playDispatchWhoosh();
      this.spawnDispatchPlanes(evalRes);
      this.syncWindowState();
    }
    spawnDispatchPlanes(evalRes) {
      this.clearActivePlanes();
      const fl = FLIGHT_LEVELS[this.flightLevel];
      const windFactor = 1 + this.mission.wind.speedKt / 140 * (1 / fl.windResistance) * 0.25;
      const baseDur = 1.35 / fl.speedMultiplier * windFactor;
      const addPlane = (start, target, siteIndex) => {
        const sprite = this.add.image(start.x, start.y, "rescue_plane").setDepth(6).setScale(0.16);
        const angle = Math.atan2(target.y - start.y, target.x - start.x);
        sprite.setRotation(angle);
        this.activePlanes.push({
          sprite,
          start: { ...start },
          target: { ...target },
          progress: 0,
          durationSec: baseDur,
          trail: [{ ...start }],
          siteIndex
        });
      };
      if (evalRes.success) {
        if (evalRes.dispatchPlanes === 2 && this.c2Screen) {
          addPlane(this.alphaScreen, this.c1Screen, 0);
          addPlane(this.bravoScreen, this.c2Screen, 1);
        } else {
          const dest = this.mission.trueSiteIndex === 1 && this.c2Screen ? this.c2Screen : this.c1Screen;
          addPlane(this.alphaScreen, dest, this.mission.trueSiteIndex);
        }
      } else {
        if (this.mission.isAmbiguousSSA && evalRes.dispatchPlanes === 1 && this.c2Screen) {
          const wrongSiteIndex = this.mission.trueSiteIndex === 0 ? 1 : 0;
          const wrongPos = wrongSiteIndex === 0 ? this.c1Screen : this.c2Screen;
          addPlane(this.alphaScreen, wrongPos, wrongSiteIndex);
        } else {
          const missOffset = {
            x: this.c1Screen.x + 48,
            y: this.c1Screen.y - 26
          };
          addPlane(this.alphaScreen, missOffset, 0);
          if (evalRes.dispatchPlanes === 2 && this.c2Screen) {
            addPlane(this.bravoScreen, { x: this.c2Screen.x - 36, y: this.c2Screen.y - 22 }, 1);
          }
        }
      }
    }
    resolveFlight() {
      const evalRes = this.pendingEval;
      if (!evalRes) return;
      this.fuel = Math.max(0, Math.min(100, this.fuel + evalRes.fuelDelta));
      this.hud.showEvaluationToast(evalRes);
      if (evalRes.success) {
        this.phase = "resolved";
        this.streak += 1;
        this.relaysEstablished += 1;
        this.score += evalRes.scoreDelta;
        this.revealTrueBeacon = true;
        this.relayLocked = true;
        this.relayFlashAlpha = 1;
        this.audio.playRelayChime();
        if (this.score > this.highScore) {
          this.highScore = this.score;
          void saveState("high_score", this.highScore);
        }
        this.updateHudStats();
        this.nextMissionTimer = 1.75;
      } else {
        this.streak = 0;
        this.revealTrueBeacon = true;
        this.audio.playFuelWarn();
        this.updateHudStats();
        if (this.fuel <= 0) {
          this.screen = "gameover";
          this.phase = "resolved";
          if (this.score > this.highScore) {
            this.highScore = this.score;
            void saveState("high_score", this.highScore);
          }
          this.hud.showGameOver(this.score, this.relaysEstablished, this.highScore, this.flightLevel);
        } else {
          this.phase = "solving";
          this.hud.setDispatchEnabled(true);
        }
      }
      this.syncWindowState();
    }
    layoutScene(width, height) {
      if (!this.bgImage) return;
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(width / 2, height / 2).setScale(coverScale);
      const rightReserve = this.screen === "playing" ? Math.max(274, this.hud?.getSolverPanelWidth() || 318) + 22 : 0;
      const topReserve = this.screen === "playing" ? 68 : 24;
      const bottomReserve = 24;
      const leftReserve = 20;
      const availW = Math.max(220, width - leftReserve - rightReserve);
      const availH = Math.max(180, height - topReserve - bottomReserve);
      this.scopeCenter = {
        x: leftReserve + availW / 2,
        y: topReserve + availH / 2
      };
      this.scopeRadius = Math.max(95, Math.min(availW, availH) * 0.45);
      this.projectMissionGeometry();
    }
    projectMissionGeometry() {
      const m = this.mission;
      const tiltRad = m.baselineTiltDeg * DEG2RAD;
      const cosT = Math.cos(tiltRad);
      const sinT = Math.sin(tiltRad);
      const rot = (p) => ({
        x: p.x * cosT - p.y * sinT,
        y: p.x * sinT + p.y * cosT
      });
      const pA = rot({ x: 0, y: 0 });
      const pB = rot({ x: m.primary.sideC, y: 0 });
      const pC1 = rot(m.primary.beaconLocal);
      const pts = [pA, pB, pC1];
      let pC2 = null;
      if (m.secondary) {
        pC2 = rot(m.secondary.beaconLocal);
        pts.push(pC2);
      }
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const pt of pts) {
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }
      const spanX = Math.max(25, maxX - minX);
      const spanY = Math.max(25, maxY - minY);
      const fitDia = this.scopeRadius * 1.32;
      this.pxPerNm = Math.min(fitDia / spanX, fitDia / spanY);
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      const toScreen = (p) => ({
        x: this.scopeCenter.x + (p.x - midX) * this.pxPerNm,
        y: this.scopeCenter.y + (p.y - midY) * this.pxPerNm
      });
      this.alphaScreen = toScreen(pA);
      this.bravoScreen = toScreen(pB);
      this.c1Screen = toScreen(pC1);
      this.c2Screen = pC2 ? toScreen(pC2) : null;
      const stationScale = Math.max(0.11, Math.min(0.19, this.scopeRadius / 1350));
      const beaconScale = Math.max(0.1, Math.min(0.15, this.scopeRadius / 1650));
      this.stationAlphaSprite.setPosition(this.alphaScreen.x, this.alphaScreen.y).setScale(stationScale);
      this.stationBravoSprite.setPosition(this.bravoScreen.x, this.bravoScreen.y).setScale(stationScale);
      this.beaconPrimarySprite.setPosition(this.c1Screen.x, this.c1Screen.y).setScale(beaconScale);
      if (this.c2Screen) {
        this.beaconSecondarySprite.setPosition(this.c2Screen.x, this.c2Screen.y).setScale(beaconScale).setVisible(true);
      } else {
        this.beaconSecondarySprite.setVisible(false);
      }
    }
    rebuildMissionLabels() {
      for (const t of this.radarLabels) {
        t.destroy();
      }
      this.radarLabels = [];
      const m = this.mission;
      const addLbl = (x, y, text, color = "#e2fff5", size = 13, bg = "rgba(4,18,14,0.82)") => {
        const txt = this.add.text(x, y, text, {
          fontFamily: '"Space Mono", monospace',
          fontSize: `${size}px`,
          fontStyle: "bold",
          color,
          backgroundColor: bg,
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5, 0.5).setDepth(7);
        this.radarLabels.push(txt);
      };
      const isKnown = (sym) => m.knowns.some((k) => k.symbol === sym);
      const midPt = (p1, p2, normalOffset = 0) => {
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        if (normalOffset === 0) return { x: mx, y: my };
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        return { x: mx - dy / len * normalOffset, y: my + dx / len * normalOffset };
      };
      addLbl(this.alphaScreen.x, this.alphaScreen.y + 28, "ALPHA (A)", "#34f5b2", 12);
      addLbl(this.bravoScreen.x, this.bravoScreen.y + 28, "BRAVO (B)", "#34f5b2", 12);
      if (m.isAmbiguousSSA && this.c2Screen) {
        addLbl(this.c1Screen.x, this.c1Screen.y - 24, "SITE C\u2081", "#38e8ff", 12);
        addLbl(this.c2Screen.x, this.c2Screen.y - 24, "SITE C\u2082", "#ffb830", 12);
      } else {
        addLbl(this.c1Screen.x, this.c1Screen.y - 24, "BEACON (C)", "#ffb830", 12);
      }
      const midC = midPt(this.alphaScreen, this.bravoScreen, 16);
      if (isKnown("c")) {
        addLbl(midC.x, midC.y, `c = ${m.primary.sideC} NM`, "#e2fff5", 11);
      } else if (m.targetSymbol === "c") {
        addLbl(midC.x, midC.y, "c = ?", "#38e8ff", 12);
      }
      const midB = midPt(this.alphaScreen, this.c1Screen, -16);
      if (isKnown("b")) {
        addLbl(midB.x, midB.y, `b = ${m.primary.sideB} NM`, "#e2fff5", 11);
      } else if (m.targetSymbol === "b") {
        addLbl(midB.x, midB.y, "b = ?", "#38e8ff", 12);
      }
      const midA = midPt(this.bravoScreen, this.c1Screen, 18);
      if (isKnown("a")) {
        addLbl(midA.x, midA.y, `a = ${m.primary.sideA} NM`, m.caseType === "SSA" ? "#ffb830" : "#e2fff5", 11);
      } else if (m.targetSymbol === "a") {
        addLbl(midA.x, midA.y, "a = ?", "#38e8ff", 12);
      }
      if (isKnown("A") || m.targetSymbol === "A") {
        const lbl = isKnown("A") ? `A=${m.primary.angleA}\xB0` : "A=?";
        addLbl(
          this.alphaScreen.x + 34,
          this.alphaScreen.y - 14,
          lbl,
          m.targetSymbol === "A" ? "#38e8ff" : "#34f5b2",
          11
        );
      }
      if (isKnown("B") || m.targetSymbol === "B") {
        const lbl = isKnown("B") ? `B=${m.primary.angleB}\xB0` : "B=?";
        addLbl(
          this.bravoScreen.x - 34,
          this.bravoScreen.y - 14,
          lbl,
          m.targetSymbol === "B" ? "#38e8ff" : "#34f5b2",
          11
        );
      }
      if (m.targetSymbol === "C\u2081" || m.targetSymbol === "C") {
        addLbl(this.c1Screen.x + 30, this.c1Screen.y + 14, `${m.targetSymbol}=?`, "#38e8ff", 11);
      }
    }
    stepSimulation(dtSec) {
      const dt = Math.min(0.1, Math.max(0, dtSec));
      this.pulseTime += dt;
      this.sweepAngle = (this.sweepAngle + dt * 0.92) % (Math.PI * 2);
      if (this.screen === "playing") {
        this.pingCooldown -= dt;
        if (this.pingCooldown <= 0) {
          this.pingCooldown = 6.8;
          this.audio.playRadarPing();
        }
      }
      if (this.relayFlashAlpha > 0) {
        this.relayFlashAlpha = Math.max(0, this.relayFlashAlpha - dt * 1.1);
      }
      const windSpeedNorm = (0.06 + this.mission.wind.speedKt * 35e-4) * dt;
      const wx = Math.cos(this.mission.wind.rad) * windSpeedNorm;
      const wy = Math.sin(this.mission.wind.rad) * windSpeedNorm;
      for (const s of this.windStreaks) {
        s.x = (s.x + wx * s.speed + 1) % 1;
        s.y = (s.y + wy * s.speed + 1) % 1;
      }
      if (this.phase === "flying" && this.activePlanes.length > 0) {
        let allDone = true;
        const fl = FLIGHT_LEVELS[this.flightLevel];
        for (const p of this.activePlanes) {
          p.progress = Math.min(1, p.progress + dt / p.durationSec);
          if (p.progress < 1) allDone = false;
          const t = p.progress;
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const bow = Math.sin(t * Math.PI) * (this.mission.wind.speedKt * 0.25) / fl.windResistance;
          const x = import_phaser.default.Math.Linear(p.start.x, p.target.x, ease) + Math.cos(this.mission.wind.rad) * bow;
          const y = import_phaser.default.Math.Linear(p.start.y, p.target.y, ease) + Math.sin(this.mission.wind.rad) * bow;
          const prevX = p.sprite.x;
          const prevY = p.sprite.y;
          p.sprite.setPosition(x, y);
          if (Math.hypot(x - prevX, y - prevY) > 0.2) {
            p.sprite.setRotation(Math.atan2(y - prevY, x - prevX));
          }
          const last = p.trail[p.trail.length - 1];
          if (!last || Math.hypot(x - last.x, y - last.y) > 5) {
            p.trail.push({ x, y });
          }
        }
        if (allDone) {
          this.resolveFlight();
        }
      }
      if (this.phase === "resolved" && this.nextMissionTimer > 0 && this.screen === "playing") {
        this.nextMissionTimer -= dt;
        if (this.nextMissionTimer <= 0) {
          this.loadMission(this.missionNumber + 1);
        }
      }
      this.drawRadarScope();
      this.drawMissionVectors();
      this.drawEffects();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    drawRadarScope() {
      const g = this.gridGfx;
      g.clear();
      const cx = this.scopeCenter.x;
      const cy = this.scopeCenter.y;
      const r = this.scopeRadius;
      g.fillStyle(201744, 0.56);
      g.fillCircle(cx, cy, r);
      g.lineStyle(1, 1993555, 0.22);
      const step = r / 4;
      for (let i = -3; i <= 3; i++) {
        const offset = i * step;
        const halfChord = Math.sqrt(Math.max(0, r * r - offset * offset));
        g.lineBetween(cx - halfChord, cy + offset, cx + halfChord, cy + offset);
        g.lineBetween(cx + offset, cy - halfChord, cx + offset, cy + halfChord);
      }
      for (let i = 1; i <= 4; i++) {
        const rr = r * i / 4;
        g.lineStyle(i === 4 ? 2 : 1, i === 4 ? 3470770 : 2399349, i === 4 ? 0.58 : 0.32);
        g.strokeCircle(cx, cy, rr);
      }
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = deg * DEG2RAD;
        const major = deg % 45 === 0;
        const inner = r - (major ? 10 : 5);
        g.lineStyle(major ? 2 : 1, 3470770, major ? 0.65 : 0.35);
        g.lineBetween(
          cx + Math.cos(rad) * inner,
          cy + Math.sin(rad) * inner,
          cx + Math.cos(rad) * r,
          cy + Math.sin(rad) * r
        );
      }
      const sw = this.sweepGfx;
      sw.clear();
      const wedgeSteps = 10;
      const wedgeArc = 0.42;
      for (let i = 0; i < wedgeSteps; i++) {
        const a0 = this.sweepAngle - wedgeArc * (i + 1) / wedgeSteps;
        const a1 = this.sweepAngle - wedgeArc * i / wedgeSteps;
        const alpha = (1 - i / wedgeSteps) * 0.14;
        sw.fillStyle(3470770, alpha);
        sw.beginPath();
        sw.moveTo(cx, cy);
        sw.arc(cx, cy, r - 1, a0, a1, false);
        sw.closePath();
        sw.fillPath();
      }
      sw.lineStyle(2, 7077834, 0.72);
      sw.lineBetween(cx, cy, cx + Math.cos(this.sweepAngle) * r, cy + Math.sin(this.sweepAngle) * r);
      sw.lineStyle(1.5, 16758832, 0.25);
      const cosW = Math.cos(this.mission.wind.rad);
      const sinW = Math.sin(this.mission.wind.rad);
      for (const s of this.windStreaks) {
        const sx = cx + (s.x - 0.5) * r * 1.85;
        const sy = cy + (s.y - 0.5) * r * 1.85;
        if (Math.hypot(sx - cx, sy - cy) > r - 14) continue;
        sw.lineStyle(1.5, 16758832, s.alpha);
        sw.lineBetween(sx, sy, sx + cosW * s.len, sy + sinW * s.len);
      }
    }
    drawDashedLine(g, p1, p2, color, alpha, dash = 8, gap = 6, width = 2) {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      const ux = dx / dist;
      const uy = dy / dist;
      g.lineStyle(width, color, alpha);
      for (let d = 0; d < dist; d += dash + gap) {
        const segEnd = Math.min(dist, d + dash);
        g.lineBetween(p1.x + ux * d, p1.y + uy * d, p1.x + ux * segEnd, p1.y + uy * segEnd);
      }
    }
    drawAngleArc(g, vertex, toP1, toP2, radius, color, alpha) {
      let a1 = Math.atan2(toP1.y - vertex.y, toP1.x - vertex.x);
      let a2 = Math.atan2(toP2.y - vertex.y, toP2.x - vertex.x);
      let diff = a2 - a1;
      while (diff <= -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      g.lineStyle(2, color, alpha);
      g.beginPath();
      g.arc(vertex.x, vertex.y, radius, a1, a1 + diff, diff < 0);
      g.strokePath();
    }
    drawMissionVectors() {
      const g = this.vectorGfx;
      g.clear();
      const m = this.mission;
      const A = this.alphaScreen;
      const B = this.bravoScreen;
      const C1 = this.c1Screen;
      const C2 = this.c2Screen;
      const pulse = 0.65 + 0.35 * Math.sin(this.pulseTime * 4.2);
      g.fillStyle(3470770, 0.06);
      g.beginPath();
      g.moveTo(A.x, A.y);
      g.lineTo(B.x, B.y);
      g.lineTo(C1.x, C1.y);
      g.closePath();
      g.fillPath();
      if (m.caseType === "SSA") {
        const radiusPx = m.primary.sideA * this.pxPerNm;
        const ringSteps = 72;
        g.lineStyle(2, 16758832, 0.42 + 0.16 * pulse);
        for (let i = 0; i < ringSteps; i += 2) {
          const t0 = i / ringSteps * Math.PI * 2;
          const t1 = (i + 1) / ringSteps * Math.PI * 2;
          g.beginPath();
          g.arc(B.x, B.y, radiusPx, t0, t1, false);
          g.strokePath();
        }
        const rayAngle = Math.atan2(C1.y - A.y, C1.x - A.x);
        const rayLen = Math.hypot(C1.x - A.x, C1.y - A.y) + 42;
        this.drawDashedLine(
          g,
          A,
          { x: A.x + Math.cos(rayAngle) * rayLen, y: A.y + Math.sin(rayAngle) * rayLen },
          3470770,
          0.55,
          6,
          5,
          1.5
        );
        if (m.isAmbiguousSSA && C2) {
          g.fillStyle(16758832, 0.09);
          g.beginPath();
          g.moveTo(A.x, A.y);
          g.lineTo(B.x, B.y);
          g.lineTo(C2.x, C2.y);
          g.closePath();
          g.fillPath();
          this.drawDashedLine(g, B, C2, 16758832, 0.9, 7, 5, 2.5);
          this.drawDashedLine(g, B, C1, 3729663, 0.9, 7, 5, 2.5);
          const proj = (B.x - A.x) * Math.cos(rayAngle) + (B.y - A.y) * Math.sin(rayAngle);
          const foot = {
            x: A.x + Math.cos(rayAngle) * proj,
            y: A.y + Math.sin(rayAngle) * proj
          };
          this.drawDashedLine(g, B, foot, 8961449, 0.45, 4, 4, 1.5);
        }
      }
      g.lineStyle(2.5, 3470770, 0.9);
      g.lineBetween(A.x, A.y, B.x, B.y);
      if (m.targetSymbol === "b") {
        this.drawDashedLine(g, A, C1, 3729663, 0.65 + 0.35 * pulse, 9, 6, 2.8);
      } else {
        g.lineStyle(2.2, 3470770, 0.82);
        g.lineBetween(A.x, A.y, C1.x, C1.y);
      }
      if (m.targetSymbol === "a") {
        this.drawDashedLine(g, B, C1, 3729663, 0.65 + 0.35 * pulse, 9, 6, 2.8);
      } else if (!m.isAmbiguousSSA) {
        g.lineStyle(2.2, m.caseType === "SSA" ? 16758832 : 3470770, 0.85);
        g.lineBetween(B.x, B.y, C1.x, C1.y);
      }
      this.drawAngleArc(
        g,
        A,
        B,
        C1,
        28,
        m.targetSymbol === "A" ? 3729663 : 3470770,
        m.targetSymbol === "A" ? 0.95 : 0.72
      );
      this.drawAngleArc(
        g,
        B,
        A,
        C1,
        26,
        m.targetSymbol === "B" ? 3729663 : 3470770,
        m.targetSymbol === "B" ? 0.95 : 0.55
      );
      if (m.targetSymbol === "C\u2081" || m.targetSymbol === "C") {
        this.drawAngleArc(g, C1, A, B, 24, 3729663, 0.92);
      }
      const ringR = 16 + Math.sin(this.pulseTime * 5) * 4;
      g.lineStyle(2, m.isAmbiguousSSA ? 3729663 : 16758832, 0.65);
      g.strokeCircle(C1.x, C1.y, ringR);
      if (m.isAmbiguousSSA && C2) {
        g.lineStyle(2, 16758832, 0.75);
        g.strokeCircle(C2.x, C2.y, 16 + Math.cos(this.pulseTime * 5) * 4);
      }
      if (this.revealTrueBeacon) {
        const truePos = m.trueSiteIndex === 1 && C2 ? C2 : C1;
        g.lineStyle(3, this.relayLocked ? 3470770 : 16731482, 0.95);
        g.strokeCircle(truePos.x, truePos.y, 24 + Math.sin(this.pulseTime * 8) * 5);
      }
    }
    drawEffects() {
      const g = this.fxGfx;
      g.clear();
      for (const p of this.activePlanes) {
        if (p.trail.length < 2) continue;
        for (let i = 1; i < p.trail.length; i++) {
          const a = i / p.trail.length * 0.85;
          g.lineStyle(2.5, p.siteIndex === 1 ? 16758832 : 3729663, a);
          g.lineBetween(p.trail[i - 1].x, p.trail[i - 1].y, p.trail[i].x, p.trail[i].y);
        }
      }
      if (this.relayFlashAlpha > 0) {
        const truePos = this.mission.trueSiteIndex === 1 && this.c2Screen ? this.c2Screen : this.c1Screen;
        const expandR = 20 + (1 - this.relayFlashAlpha) * 95;
        g.lineStyle(3, 3470770, this.relayFlashAlpha);
        g.strokeCircle(truePos.x, truePos.y, expandR);
      }
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.score,
          highScore: this.highScore,
          fuel: this.fuel,
          lives: Math.max(0, Math.ceil(this.fuel / 25)),
          missionNumber: this.missionNumber,
          relaysEstablished: this.relaysEstablished,
          streak: this.streak,
          flightLevel: this.flightLevel,
          phase: this.phase,
          currentMission: null,
          player: { x: this.alphaScreen.x, y: this.alphaScreen.y }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => {
          this.scene.pause();
        },
        resume: () => {
          this.scene.resume();
        },
        submitSolution: (law, value, planes) => {
          this.handleDispatch(law, value, planes);
        },
        startGame: () => this.startGame(),
        restartGame: () => this.restartGame()
      };
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.score;
      window.game.state.highScore = this.highScore;
      window.game.state.fuel = this.fuel;
      window.game.state.lives = Math.max(0, Math.ceil(this.fuel / 25));
      window.game.state.missionNumber = this.missionNumber;
      window.game.state.relaysEstablished = this.relaysEstablished;
      window.game.state.streak = this.streak;
      window.game.state.flightLevel = this.flightLevel;
      window.game.state.phase = this.phase;
      window.game.state.currentMission = {
        caseType: this.mission.caseType,
        requiredLaw: this.mission.requiredLaw,
        isAmbiguousSSA: this.mission.isAmbiguousSSA,
        expectedValue: this.mission.expectedValue,
        requiredPlanes: this.mission.requiredPlanes
      };
      window.game.state.player = {
        x: Math.round(this.activePlanes[0]?.sprite.x ?? this.alphaScreen.x),
        y: Math.round(this.activePlanes[0]?.sprite.y ?? this.alphaScreen.y)
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#04110e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [RadarScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZVMmFlbC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmFkYXJTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9tYXRoL3RyaWFuZ3VsYXRpb24udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vcmFkYXJBdWRpby50cyIsICIuLi9zcmMvdWkvaHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBSYWRhclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmFkYXJTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIENvbnRpbnVlIGlmIEZvbnQgTG9hZGluZyBBUEkgaXMgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MTEwZScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbUmFkYXJTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zcyBjbGVhbmx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHtcbiAgRGlzcGF0Y2hFdmFsdWF0aW9uLFxuICBGbGlnaHRMZXZlbElkLFxuICBHYW1lU2NyZWVuLFxuICBQb2ludDJELFxuICBSZXNjdWVNaXNzaW9uLFxuICBUcmlnTGF3LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBERUcyUkFELFxuICBGTElHSFRfTEVWRUxTLFxuICBldmFsdWF0ZURpc3BhdGNoLFxuICBnZW5lcmF0ZU1pc3Npb24sXG59IGZyb20gJy4uL21hdGgvdHJpYW5ndWxhdGlvbic7XG5pbXBvcnQgeyBSYWRhckF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vcmFkYXJBdWRpbyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vdWkvaHVkQ29udHJvbGxlcic7XG5cbmludGVyZmFjZSBBY3RpdmVQbGFuZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzdGFydDogUG9pbnQyRDtcbiAgdGFyZ2V0OiBQb2ludDJEO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBkdXJhdGlvblNlYzogbnVtYmVyO1xuICB0cmFpbDogUG9pbnQyRFtdO1xuICBzaXRlSW5kZXg6IDAgfCAxO1xufVxuXG5pbnRlcmZhY2UgV2luZFN0cmVhayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJhZGFyU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogUmFkYXJBdWRpbztcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiAnc29sdmluZycgfCAnZmx5aW5nJyB8ICdyZXNvbHZlZCcgPSAnc29sdmluZyc7XG4gIHByaXZhdGUgbWlzc2lvbk51bWJlciA9IDE7XG4gIHByaXZhdGUgcmVsYXlzRXN0YWJsaXNoZWQgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGZ1ZWwgPSAxMDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBmbGlnaHRMZXZlbDogRmxpZ2h0TGV2ZWxJZCA9ICdtaWQnO1xuICBwcml2YXRlIHJ1blNlZWQgPSAyMDI2O1xuICBwcml2YXRlIG1pc3Npb246IFJlc2N1ZU1pc3Npb24gPSBnZW5lcmF0ZU1pc3Npb24oMSwgMjAyNik7XG4gIHByaXZhdGUgcGVuZGluZ0V2YWw6IERpc3BhdGNoRXZhbHVhdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG5leHRNaXNzaW9uVGltZXIgPSAwO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdyaWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3dlZXBHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdmVjdG9yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc3RhdGlvbkFscGhhU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXRpb25CcmF2b1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWFjb25QcmltYXJ5U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJlYWNvblNlY29uZGFyeVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByYWRhckxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUgYWN0aXZlUGxhbmVzOiBBY3RpdmVQbGFuZVtdID0gW107XG4gIHByaXZhdGUgd2luZFN0cmVha3M6IFdpbmRTdHJlYWtbXSA9IFtdO1xuXG4gIC8vIFJhZGFyIHByb2plY3Rpb24gJiBhbmltYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzd2VlcEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuICBwcml2YXRlIHBpbmdDb29sZG93biA9IDA7XG4gIHByaXZhdGUgc2NvcGVDZW50ZXI6IFBvaW50MkQgPSB7IHg6IDQwMCwgeTogMzYwIH07XG4gIHByaXZhdGUgc2NvcGVSYWRpdXMgPSAyNDA7XG4gIHByaXZhdGUgYWxwaGFTY3JlZW46IFBvaW50MkQgPSB7IHg6IDI2MCwgeTogNDIwIH07XG4gIHByaXZhdGUgYnJhdm9TY3JlZW46IFBvaW50MkQgPSB7IHg6IDU0MCwgeTogNDIwIH07XG4gIHByaXZhdGUgYzFTY3JlZW46IFBvaW50MkQgPSB7IHg6IDQyMCwgeTogMjIwIH07XG4gIHByaXZhdGUgYzJTY3JlZW46IFBvaW50MkQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBweFBlck5tID0gMi42O1xuICBwcml2YXRlIHJldmVhbFRydWVCZWFjb24gPSBmYWxzZTtcbiAgcHJpdmF0ZSByZWxheUxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlbGF5Rmxhc2hBbHBoYSA9IDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1JhZGFyU2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhZGFyX3RlcnJhaW4nLCAnYXNzZXRzL2JhY2tncm91bmRzL3JhZGFyX3RlcnJhaW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZXNjdWVfcGxhbmUnLCAnYXNzZXRzL3Nwcml0ZXMvcmVzY3VlX3BsYW5lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmFkYXJfc3RhdGlvbicsICdhc3NldHMvc3ByaXRlcy9yYWRhcl9zdGF0aW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGlzdHJlc3NfYmVhY29uJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc3RyZXNzX2JlYWNvbi5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHkgb24gc2NlbmUgY3JlYXRlL3Jlc3RhcnRcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5waGFzZSA9ICdzb2x2aW5nJztcbiAgICB0aGlzLmFjdGl2ZVBsYW5lcyA9IFtdO1xuICAgIHRoaXMucmFkYXJMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnN3ZWVwQW5nbGUgPSAtTWF0aC5QSSAqIDAuNDtcbiAgICB0aGlzLnB1bHNlVGltZSA9IDA7XG4gICAgdGhpcy5waW5nQ29vbGRvd24gPSAyLjI7XG4gICAgdGhpcy5yZXZlYWxUcnVlQmVhY29uID0gZmFsc2U7XG4gICAgdGhpcy5yZWxheUxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVsYXlGbGFzaEFscGhhID0gMDtcbiAgICB0aGlzLnBlbmRpbmdFdmFsID0gbnVsbDtcbiAgICB0aGlzLm5leHRNaXNzaW9uVGltZXIgPSAwO1xuXG4gICAgaWYgKCF0aGlzLmF1ZGlvKSB7XG4gICAgICB0aGlzLmF1ZGlvID0gbmV3IFJhZGFyQXVkaW8oKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuaHVkKSB7XG4gICAgICB0aGlzLmh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICAgIG9uUmVzdGFydEdhbWU6ICgpID0+IHRoaXMucmVzdGFydEdhbWUoKSxcbiAgICAgICAgb25GbGlnaHRMZXZlbENoYW5nZTogKGZsKSA9PiB7XG4gICAgICAgICAgdGhpcy5mbGlnaHRMZXZlbCA9IGZsO1xuICAgICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCksXG4gICAgICAgIG9uRGlzcGF0Y2g6IChsYXcsIHZhbCwgcGxhbmVzKSA9PiB0aGlzLmhhbmRsZURpc3BhdGNoKGxhdywgdmFsLCBwbGFuZXMpLFxuICAgICAgICBvblVpQ2xpY2s6ICgpID0+IHRoaXMuYXVkaW8ucGxheUNsaWNrKCksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZU11dGVMYWJlbCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgfVxuXG4gICAgdm9pZCBsb2FkU3RhdGUoJ2hpZ2hfc2NvcmUnLCAwKS50aGVuKCh2YWwpID0+IHtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUodmFsKSAmJiB2YWwgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IHZhbDtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmQgaW1hZ2VcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmFkYXJfdGVycmFpbicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFRpbnQoMHhhOWU4ZDQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRBbHBoYSgwLjcyKTtcblxuICAgIC8vIExheWVyZWQgZ3JhcGhpY3NcbiAgICB0aGlzLmdyaWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuc3dlZXBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMudmVjdG9yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIFN0YXRpb25zICYgQmVhY29ucyAoc2NhbGVkIHNtb290aGx5IHdpdGggbWlwbWFwcylcbiAgICB0aGlzLnN0YXRpb25BbHBoYVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyYWRhcl9zdGF0aW9uJykuc2V0RGVwdGgoNCkuc2V0U2NhbGUoMC4xOCk7XG4gICAgdGhpcy5zdGF0aW9uQnJhdm9TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmFkYXJfc3RhdGlvbicpLnNldERlcHRoKDQpLnNldFNjYWxlKDAuMTgpO1xuXG4gICAgdGhpcy5iZWFjb25QcmltYXJ5U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Rpc3RyZXNzX2JlYWNvbicpLnNldERlcHRoKDQpLnNldFNjYWxlKDAuMTQpO1xuICAgIHRoaXMuYmVhY29uU2Vjb25kYXJ5U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Rpc3RyZXNzX2JlYWNvbicpLnNldERlcHRoKDQpLnNldFNjYWxlKDAuMTQpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSB3aW5kIHN0cmVha3NcbiAgICB0aGlzLmluaXRXaW5kU3RyZWFrcygpO1xuXG4gICAgLy8gTG9hZCBpbml0aWFsIHByZXZpZXcgbWlzc2lvbiBmb3IgbGl2ZSBiYWNrZ3JvdW5kXG4gICAgdGhpcy5taXNzaW9uID0gZ2VuZXJhdGVNaXNzaW9uKDEsIHRoaXMucnVuU2VlZCk7XG4gICAgdGhpcy5odWQuc2V0U2NyZWVuKCd0aXRsZScpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZWJ1aWxkTWlzc2lvbkxhYmVscygpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5yZWJ1aWxkTWlzc2lvbkxhYmVscygpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFdpbmRTdHJlYWtzKCk6IHZvaWQge1xuICAgIHRoaXMud2luZFN0cmVha3MgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMud2luZFN0cmVha3MucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIGxlbjogMTYgKyBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICAgIHNwZWVkOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNzUsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlMb2NrSW4oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1pc3Npb25OdW1iZXIgPSAxO1xuICAgIHRoaXMucmVsYXlzRXN0YWJsaXNoZWQgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZnVlbCA9IDEwMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5mbGlnaHRMZXZlbCA9ICdtaWQnO1xuICAgIHRoaXMuaHVkLnNldEZsaWdodExldmVsVWkoJ21pZCcpO1xuICAgIHRoaXMuaHVkLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMubG9hZE1pc3Npb24oMSk7XG4gICAgLy8gUmUtbGF5b3V0IG5vdyB0aGF0IEhVRCAmIHNvbHZlciBwYW5lbCBhcmUgdmlzaWJsZVxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVidWlsZE1pc3Npb25MYWJlbHMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucnVuU2VlZCA9ICh0aGlzLnJ1blNlZWQgKyAzNykgJSA5OTk5MTtcbiAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTWlzc2lvbihudW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJBY3RpdmVQbGFuZXMoKTtcbiAgICB0aGlzLm1pc3Npb25OdW1iZXIgPSBudW07XG4gICAgdGhpcy5taXNzaW9uID0gZ2VuZXJhdGVNaXNzaW9uKG51bSwgdGhpcy5ydW5TZWVkKTtcbiAgICB0aGlzLnBoYXNlID0gJ3NvbHZpbmcnO1xuICAgIHRoaXMucGVuZGluZ0V2YWwgPSBudWxsO1xuICAgIHRoaXMubmV4dE1pc3Npb25UaW1lciA9IDA7XG4gICAgdGhpcy5yZXZlYWxUcnVlQmVhY29uID0gZmFsc2U7XG4gICAgdGhpcy5yZWxheUxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVsYXlGbGFzaEFscGhhID0gMDtcblxuICAgIHRoaXMuaHVkLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbik7XG4gICAgdGhpcy51cGRhdGVIdWRTdGF0cygpO1xuICAgIHRoaXMucHJvamVjdE1pc3Npb25HZW9tZXRyeSgpO1xuICAgIHRoaXMucmVidWlsZE1pc3Npb25MYWJlbHMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRTdGF0cygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5taXNzaW9uLndpbmQ7XG4gICAgY29uc3Qgd2luZExhYmVsID0gYCR7dy5zcGVlZEt0fWt0ICR7U3RyaW5nKHcuaGVhZGluZ0RlZykucGFkU3RhcnQoMywgJzAnKX1cdTAwQjBgO1xuICAgIHRoaXMuaHVkLnVwZGF0ZVN0YXRzKHRoaXMubWlzc2lvbk51bWJlciwgdGhpcy5zY29yZSwgdGhpcy5mdWVsLCB3aW5kTGFiZWwpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFjdGl2ZVBsYW5lcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5hY3RpdmVQbGFuZXMpIHtcbiAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5hY3RpdmVQbGFuZXMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVEaXNwYXRjaChsYXc6IFRyaWdMYXcgfCBudWxsLCBlbnRlcmVkVmFsdWU6IG51bWJlciwgcGxhbmVzOiAxIHwgMik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdzb2x2aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGlmICghbGF3KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlGdWVsV2FybigpO1xuICAgICAgdGhpcy5odWQuc2hvd0V2YWx1YXRpb25Ub2FzdCh7XG4gICAgICAgIHN1Y2Nlc3M6IGZhbHNlLFxuICAgICAgICBsYXdDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdmFsdWVDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZGlzcGF0Y2hDb3VudENvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZ1ZWxEZWx0YTogMCxcbiAgICAgICAgc2NvcmVEZWx0YTogMCxcbiAgICAgICAgaGVhZGxpbmU6ICdTRUxFQ1QgUkFEQVIgTEFXIEZJUlNUJyxcbiAgICAgICAgZGV0YWlsOiAnQ2hvb3NlIExhdyBvZiBDb3NpbmVzIChTQVMvU1NTKSBvciBMYXcgb2YgU2luZXMgKEFBUy9BU0EvU1NBKSBiZWZvcmUgZGlzcGF0Y2hpbmcuJyxcbiAgICAgICAgZW50ZXJlZFZhbHVlOiAwLFxuICAgICAgICBleHBlY3RlZFZhbHVlOiB0aGlzLm1pc3Npb24uZXhwZWN0ZWRWYWx1ZSxcbiAgICAgICAgZGlzcGF0Y2hQbGFuZXM6IHBsYW5lcyxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghTnVtYmVyLmlzRmluaXRlKGVudGVyZWRWYWx1ZSkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZ1ZWxXYXJuKCk7XG4gICAgICB0aGlzLmh1ZC5zaG93RXZhbHVhdGlvblRvYXN0KHtcbiAgICAgICAgc3VjY2VzczogZmFsc2UsXG4gICAgICAgIGxhd0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIHZhbHVlQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGRpc3BhdGNoQ291bnRDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmdWVsRGVsdGE6IDAsXG4gICAgICAgIHNjb3JlRGVsdGE6IDAsXG4gICAgICAgIGhlYWRsaW5lOiAnRU5URVIgQ09NUFVURUQgVkFMVUUnLFxuICAgICAgICBkZXRhaWw6IGBFbnRlciB5b3VyIGNvbXB1dGVkICR7dGhpcy5taXNzaW9uLnRhcmdldFN5bWJvbH0gdmFsdWUgKG9yIG9wZW4gVHJpZyBIZWxwZXIpIGJlZm9yZSBkaXNwYXRjaGluZy5gLFxuICAgICAgICBlbnRlcmVkVmFsdWU6IDAsXG4gICAgICAgIGV4cGVjdGVkVmFsdWU6IHRoaXMubWlzc2lvbi5leHBlY3RlZFZhbHVlLFxuICAgICAgICBkaXNwYXRjaFBsYW5lczogcGxhbmVzLFxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZXZhbFJlcyA9IGV2YWx1YXRlRGlzcGF0Y2goXG4gICAgICB0aGlzLm1pc3Npb24sXG4gICAgICBsYXcsXG4gICAgICBlbnRlcmVkVmFsdWUsXG4gICAgICBwbGFuZXMsXG4gICAgICB0aGlzLmZsaWdodExldmVsLFxuICAgICAgdGhpcy5zdHJlYWtcbiAgICApO1xuXG4gICAgdGhpcy5wZW5kaW5nRXZhbCA9IGV2YWxSZXM7XG4gICAgdGhpcy5waGFzZSA9ICdmbHlpbmcnO1xuICAgIHRoaXMuaHVkLnNldERpc3BhdGNoRW5hYmxlZChmYWxzZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5RGlzcGF0Y2hXaG9vc2goKTtcblxuICAgIHRoaXMuc3Bhd25EaXNwYXRjaFBsYW5lcyhldmFsUmVzKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRpc3BhdGNoUGxhbmVzKGV2YWxSZXM6IERpc3BhdGNoRXZhbHVhdGlvbik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJBY3RpdmVQbGFuZXMoKTtcbiAgICBjb25zdCBmbCA9IEZMSUdIVF9MRVZFTFNbdGhpcy5mbGlnaHRMZXZlbF07XG4gICAgLy8gQ3Jvc3N3aW5kIG1vZGlmaWVzIGFycml2YWwgdGltZSBzbGlnaHRseVxuICAgIGNvbnN0IHdpbmRGYWN0b3IgPSAxICsgKHRoaXMubWlzc2lvbi53aW5kLnNwZWVkS3QgLyAxNDApICogKDEgLyBmbC53aW5kUmVzaXN0YW5jZSkgKiAwLjI1O1xuICAgIGNvbnN0IGJhc2VEdXIgPSAoMS4zNSAvIGZsLnNwZWVkTXVsdGlwbGllcikgKiB3aW5kRmFjdG9yO1xuXG4gICAgY29uc3QgYWRkUGxhbmUgPSAoc3RhcnQ6IFBvaW50MkQsIHRhcmdldDogUG9pbnQyRCwgc2l0ZUluZGV4OiAwIHwgMSkgPT4ge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHN0YXJ0LngsIHN0YXJ0LnksICdyZXNjdWVfcGxhbmUnKVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICAgICAgLnNldFNjYWxlKDAuMTYpO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHRhcmdldC55IC0gc3RhcnQueSwgdGFyZ2V0LnggLSBzdGFydC54KTtcbiAgICAgIHNwcml0ZS5zZXRSb3RhdGlvbihhbmdsZSk7XG4gICAgICB0aGlzLmFjdGl2ZVBsYW5lcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzdGFydDogeyAuLi5zdGFydCB9LFxuICAgICAgICB0YXJnZXQ6IHsgLi4udGFyZ2V0IH0sXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBkdXJhdGlvblNlYzogYmFzZUR1cixcbiAgICAgICAgdHJhaWw6IFt7IC4uLnN0YXJ0IH1dLFxuICAgICAgICBzaXRlSW5kZXgsXG4gICAgICB9KTtcbiAgICB9O1xuXG4gICAgaWYgKGV2YWxSZXMuc3VjY2Vzcykge1xuICAgICAgaWYgKGV2YWxSZXMuZGlzcGF0Y2hQbGFuZXMgPT09IDIgJiYgdGhpcy5jMlNjcmVlbikge1xuICAgICAgICBhZGRQbGFuZSh0aGlzLmFscGhhU2NyZWVuLCB0aGlzLmMxU2NyZWVuLCAwKTtcbiAgICAgICAgYWRkUGxhbmUodGhpcy5icmF2b1NjcmVlbiwgdGhpcy5jMlNjcmVlbiwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBkZXN0ID1cbiAgICAgICAgICB0aGlzLm1pc3Npb24udHJ1ZVNpdGVJbmRleCA9PT0gMSAmJiB0aGlzLmMyU2NyZWVuID8gdGhpcy5jMlNjcmVlbiA6IHRoaXMuYzFTY3JlZW47XG4gICAgICAgIGFkZFBsYW5lKHRoaXMuYWxwaGFTY3JlZW4sIGRlc3QsIHRoaXMubWlzc2lvbi50cnVlU2l0ZUluZGV4KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVmlzdWFsIGZlZWRiYWNrIG9uIG1pc3M6IGlmIHBsYXllciBtaXNzZWQgMm5kIFNTQSBzaXRlLCBmbHkgdG8gdGhlIFdST05HIGNhbmRpZGF0ZSBzaXRlIVxuICAgICAgaWYgKHRoaXMubWlzc2lvbi5pc0FtYmlndW91c1NTQSAmJiBldmFsUmVzLmRpc3BhdGNoUGxhbmVzID09PSAxICYmIHRoaXMuYzJTY3JlZW4pIHtcbiAgICAgICAgY29uc3Qgd3JvbmdTaXRlSW5kZXg6IDAgfCAxID0gdGhpcy5taXNzaW9uLnRydWVTaXRlSW5kZXggPT09IDAgPyAxIDogMDtcbiAgICAgICAgY29uc3Qgd3JvbmdQb3MgPSB3cm9uZ1NpdGVJbmRleCA9PT0gMCA/IHRoaXMuYzFTY3JlZW4gOiB0aGlzLmMyU2NyZWVuO1xuICAgICAgICBhZGRQbGFuZSh0aGlzLmFscGhhU2NyZWVuLCB3cm9uZ1Bvcywgd3JvbmdTaXRlSW5kZXgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gT2ZmLXZlY3RvciBtaXNzIG9mZnNldCBuZWFyIHByaW1hcnkgdGFyZ2V0XG4gICAgICAgIGNvbnN0IG1pc3NPZmZzZXQgPSB7XG4gICAgICAgICAgeDogdGhpcy5jMVNjcmVlbi54ICsgNDgsXG4gICAgICAgICAgeTogdGhpcy5jMVNjcmVlbi55IC0gMjYsXG4gICAgICAgIH07XG4gICAgICAgIGFkZFBsYW5lKHRoaXMuYWxwaGFTY3JlZW4sIG1pc3NPZmZzZXQsIDApO1xuICAgICAgICBpZiAoZXZhbFJlcy5kaXNwYXRjaFBsYW5lcyA9PT0gMiAmJiB0aGlzLmMyU2NyZWVuKSB7XG4gICAgICAgICAgYWRkUGxhbmUodGhpcy5icmF2b1NjcmVlbiwgeyB4OiB0aGlzLmMyU2NyZWVuLnggLSAzNiwgeTogdGhpcy5jMlNjcmVlbi55IC0gMjIgfSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVGbGlnaHQoKTogdm9pZCB7XG4gICAgY29uc3QgZXZhbFJlcyA9IHRoaXMucGVuZGluZ0V2YWw7XG4gICAgaWYgKCFldmFsUmVzKSByZXR1cm47XG5cbiAgICB0aGlzLmZ1ZWwgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMuZnVlbCArIGV2YWxSZXMuZnVlbERlbHRhKSk7XG4gICAgdGhpcy5odWQuc2hvd0V2YWx1YXRpb25Ub2FzdChldmFsUmVzKTtcblxuICAgIGlmIChldmFsUmVzLnN1Y2Nlc3MpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAncmVzb2x2ZWQnO1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMucmVsYXlzRXN0YWJsaXNoZWQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZXZhbFJlcy5zY29yZURlbHRhO1xuICAgICAgdGhpcy5yZXZlYWxUcnVlQmVhY29uID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVsYXlMb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5yZWxheUZsYXNoQWxwaGEgPSAxLjA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlSZWxheUNoaW1lKCk7XG5cbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgICAgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICB2b2lkIHNhdmVTdGF0ZSgnaGlnaF9zY29yZScsIHRoaXMuaGlnaFNjb3JlKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy51cGRhdGVIdWRTdGF0cygpO1xuICAgICAgdGhpcy5uZXh0TWlzc2lvblRpbWVyID0gMS43NTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5yZXZlYWxUcnVlQmVhY29uID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZ1ZWxXYXJuKCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFN0YXRzKCk7XG5cbiAgICAgIGlmICh0aGlzLmZ1ZWwgPD0gMCkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHRoaXMucGhhc2UgPSAncmVzb2x2ZWQnO1xuICAgICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgICAgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICAgIHZvaWQgc2F2ZVN0YXRlKCdoaWdoX3Njb3JlJywgdGhpcy5oaWdoU2NvcmUpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuaHVkLnNob3dHYW1lT3Zlcih0aGlzLnNjb3JlLCB0aGlzLnJlbGF5c0VzdGFibGlzaGVkLCB0aGlzLmhpZ2hTY29yZSwgdGhpcy5mbGlnaHRMZXZlbCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBBbGxvdyBpbW1lZGlhdGUgcmV0cnkgb24gc2FtZSBtaXNzaW9uIHdpdGggdXBkYXRlZCBrbm93bGVkZ2VcbiAgICAgICAgdGhpcy5waGFzZSA9ICdzb2x2aW5nJztcbiAgICAgICAgdGhpcy5odWQuc2V0RGlzcGF0Y2hFbmFibGVkKHRydWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UpIHJldHVybjtcblxuICAgIC8vIENvdmVyIHZpZXdwb3J0IHdpdGggcmFkYXIgdGVycmFpbiBiYWNrZ3JvdW5kXG4gICAgY29uc3Qgc2NhbGVYID0gd2lkdGggLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuXG4gICAgLy8gUmVzZXJ2ZSByaWdodCBwYW5lbCB3aWR0aCB3aGVuIHBsYXlpbmdcbiAgICBjb25zdCByaWdodFJlc2VydmUgPVxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJ1xuICAgICAgICA/IE1hdGgubWF4KDI3NCwgdGhpcy5odWQ/LmdldFNvbHZlclBhbmVsV2lkdGgoKSB8fCAzMTgpICsgMjJcbiAgICAgICAgOiAwO1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gNjggOiAyNDtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gMjQ7XG4gICAgY29uc3QgbGVmdFJlc2VydmUgPSAyMDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIyMCwgd2lkdGggLSBsZWZ0UmVzZXJ2ZSAtIHJpZ2h0UmVzZXJ2ZSk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoZWlnaHQgLSB0b3BSZXNlcnZlIC0gYm90dG9tUmVzZXJ2ZSk7XG5cbiAgICB0aGlzLnNjb3BlQ2VudGVyID0ge1xuICAgICAgeDogbGVmdFJlc2VydmUgKyBhdmFpbFcgLyAyLFxuICAgICAgeTogdG9wUmVzZXJ2ZSArIGF2YWlsSCAvIDIsXG4gICAgfTtcbiAgICB0aGlzLnNjb3BlUmFkaXVzID0gTWF0aC5tYXgoOTUsIE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAqIDAuNDUpO1xuXG4gICAgdGhpcy5wcm9qZWN0TWlzc2lvbkdlb21ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHByb2plY3RNaXNzaW9uR2VvbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubWlzc2lvbjtcbiAgICBjb25zdCB0aWx0UmFkID0gbS5iYXNlbGluZVRpbHREZWcgKiBERUcyUkFEO1xuICAgIGNvbnN0IGNvc1QgPSBNYXRoLmNvcyh0aWx0UmFkKTtcbiAgICBjb25zdCBzaW5UID0gTWF0aC5zaW4odGlsdFJhZCk7XG5cbiAgICBjb25zdCByb3QgPSAocDogUG9pbnQyRCk6IFBvaW50MkQgPT4gKHtcbiAgICAgIHg6IHAueCAqIGNvc1QgLSBwLnkgKiBzaW5ULFxuICAgICAgeTogcC54ICogc2luVCArIHAueSAqIGNvc1QsXG4gICAgfSk7XG5cbiAgICBjb25zdCBwQSA9IHJvdCh7IHg6IDAsIHk6IDAgfSk7XG4gICAgY29uc3QgcEIgPSByb3QoeyB4OiBtLnByaW1hcnkuc2lkZUMsIHk6IDAgfSk7XG4gICAgY29uc3QgcEMxID0gcm90KG0ucHJpbWFyeS5iZWFjb25Mb2NhbCk7XG4gICAgY29uc3QgcHRzOiBQb2ludDJEW10gPSBbcEEsIHBCLCBwQzFdO1xuICAgIGxldCBwQzI6IFBvaW50MkQgfCBudWxsID0gbnVsbDtcbiAgICBpZiAobS5zZWNvbmRhcnkpIHtcbiAgICAgIHBDMiA9IHJvdChtLnNlY29uZGFyeS5iZWFjb25Mb2NhbCk7XG4gICAgICBwdHMucHVzaChwQzIpO1xuICAgIH1cblxuICAgIGxldCBtaW5YID0gSW5maW5pdHk7XG4gICAgbGV0IG1heFggPSAtSW5maW5pdHk7XG4gICAgbGV0IG1pblkgPSBJbmZpbml0eTtcbiAgICBsZXQgbWF4WSA9IC1JbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IHB0IG9mIHB0cykge1xuICAgICAgaWYgKHB0LnggPCBtaW5YKSBtaW5YID0gcHQueDtcbiAgICAgIGlmIChwdC54ID4gbWF4WCkgbWF4WCA9IHB0Lng7XG4gICAgICBpZiAocHQueSA8IG1pblkpIG1pblkgPSBwdC55O1xuICAgICAgaWYgKHB0LnkgPiBtYXhZKSBtYXhZID0gcHQueTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGFuWCA9IE1hdGgubWF4KDI1LCBtYXhYIC0gbWluWCk7XG4gICAgY29uc3Qgc3BhblkgPSBNYXRoLm1heCgyNSwgbWF4WSAtIG1pblkpO1xuICAgIGNvbnN0IGZpdERpYSA9IHRoaXMuc2NvcGVSYWRpdXMgKiAxLjMyO1xuICAgIHRoaXMucHhQZXJObSA9IE1hdGgubWluKGZpdERpYSAvIHNwYW5YLCBmaXREaWEgLyBzcGFuWSk7XG5cbiAgICBjb25zdCBtaWRYID0gKG1pblggKyBtYXhYKSAvIDI7XG4gICAgY29uc3QgbWlkWSA9IChtaW5ZICsgbWF4WSkgLyAyO1xuXG4gICAgY29uc3QgdG9TY3JlZW4gPSAocDogUG9pbnQyRCk6IFBvaW50MkQgPT4gKHtcbiAgICAgIHg6IHRoaXMuc2NvcGVDZW50ZXIueCArIChwLnggLSBtaWRYKSAqIHRoaXMucHhQZXJObSxcbiAgICAgIHk6IHRoaXMuc2NvcGVDZW50ZXIueSArIChwLnkgLSBtaWRZKSAqIHRoaXMucHhQZXJObSxcbiAgICB9KTtcblxuICAgIHRoaXMuYWxwaGFTY3JlZW4gPSB0b1NjcmVlbihwQSk7XG4gICAgdGhpcy5icmF2b1NjcmVlbiA9IHRvU2NyZWVuKHBCKTtcbiAgICB0aGlzLmMxU2NyZWVuID0gdG9TY3JlZW4ocEMxKTtcbiAgICB0aGlzLmMyU2NyZWVuID0gcEMyID8gdG9TY3JlZW4ocEMyKSA6IG51bGw7XG5cbiAgICBjb25zdCBzdGF0aW9uU2NhbGUgPSBNYXRoLm1heCgwLjExLCBNYXRoLm1pbigwLjE5LCB0aGlzLnNjb3BlUmFkaXVzIC8gMTM1MCkpO1xuICAgIGNvbnN0IGJlYWNvblNjYWxlID0gTWF0aC5tYXgoMC4xLCBNYXRoLm1pbigwLjE1LCB0aGlzLnNjb3BlUmFkaXVzIC8gMTY1MCkpO1xuXG4gICAgdGhpcy5zdGF0aW9uQWxwaGFTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5hbHBoYVNjcmVlbi54LCB0aGlzLmFscGhhU2NyZWVuLnkpLnNldFNjYWxlKHN0YXRpb25TY2FsZSk7XG4gICAgdGhpcy5zdGF0aW9uQnJhdm9TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5icmF2b1NjcmVlbi54LCB0aGlzLmJyYXZvU2NyZWVuLnkpLnNldFNjYWxlKHN0YXRpb25TY2FsZSk7XG5cbiAgICB0aGlzLmJlYWNvblByaW1hcnlTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jMVNjcmVlbi54LCB0aGlzLmMxU2NyZWVuLnkpLnNldFNjYWxlKGJlYWNvblNjYWxlKTtcbiAgICBpZiAodGhpcy5jMlNjcmVlbikge1xuICAgICAgdGhpcy5iZWFjb25TZWNvbmRhcnlTcHJpdGVcbiAgICAgICAgLnNldFBvc2l0aW9uKHRoaXMuYzJTY3JlZW4ueCwgdGhpcy5jMlNjcmVlbi55KVxuICAgICAgICAuc2V0U2NhbGUoYmVhY29uU2NhbGUpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJlYWNvblNlY29uZGFyeVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRNaXNzaW9uTGFiZWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnJhZGFyTGFiZWxzKSB7XG4gICAgICB0LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5yYWRhckxhYmVscyA9IFtdO1xuXG4gICAgY29uc3QgbSA9IHRoaXMubWlzc2lvbjtcbiAgICBjb25zdCBhZGRMYmwgPSAoXG4gICAgICB4OiBudW1iZXIsXG4gICAgICB5OiBudW1iZXIsXG4gICAgICB0ZXh0OiBzdHJpbmcsXG4gICAgICBjb2xvciA9ICcjZTJmZmY1JyxcbiAgICAgIHNpemUgPSAxMyxcbiAgICAgIGJnID0gJ3JnYmEoNCwxOCwxNCwwLjgyKSdcbiAgICApID0+IHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGAke3NpemV9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogYmcsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMucmFkYXJMYWJlbHMucHVzaCh0eHQpO1xuICAgIH07XG5cbiAgICBjb25zdCBpc0tub3duID0gKHN5bTogc3RyaW5nKSA9PiBtLmtub3ducy5zb21lKChrKSA9PiBrLnN5bWJvbCA9PT0gc3ltKTtcbiAgICBjb25zdCBtaWRQdCA9IChwMTogUG9pbnQyRCwgcDI6IFBvaW50MkQsIG5vcm1hbE9mZnNldCA9IDApOiBQb2ludDJEID0+IHtcbiAgICAgIGNvbnN0IG14ID0gKHAxLnggKyBwMi54KSAvIDI7XG4gICAgICBjb25zdCBteSA9IChwMS55ICsgcDIueSkgLyAyO1xuICAgICAgaWYgKG5vcm1hbE9mZnNldCA9PT0gMCkgcmV0dXJuIHsgeDogbXgsIHk6IG15IH07XG4gICAgICBjb25zdCBkeCA9IHAyLnggLSBwMS54O1xuICAgICAgY29uc3QgZHkgPSBwMi55IC0gcDEueTtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgICAgcmV0dXJuIHsgeDogbXggLSAoZHkgLyBsZW4pICogbm9ybWFsT2Zmc2V0LCB5OiBteSArIChkeCAvIGxlbikgKiBub3JtYWxPZmZzZXQgfTtcbiAgICB9O1xuXG4gICAgLy8gU3RhdGlvbiBsYWJlbHNcbiAgICBhZGRMYmwodGhpcy5hbHBoYVNjcmVlbi54LCB0aGlzLmFscGhhU2NyZWVuLnkgKyAyOCwgJ0FMUEhBIChBKScsICcjMzRmNWIyJywgMTIpO1xuICAgIGFkZExibCh0aGlzLmJyYXZvU2NyZWVuLngsIHRoaXMuYnJhdm9TY3JlZW4ueSArIDI4LCAnQlJBVk8gKEIpJywgJyMzNGY1YjInLCAxMik7XG5cbiAgICAvLyBCZWFjb24gc2l0ZSBsYWJlbChzKVxuICAgIGlmIChtLmlzQW1iaWd1b3VzU1NBICYmIHRoaXMuYzJTY3JlZW4pIHtcbiAgICAgIGFkZExibCh0aGlzLmMxU2NyZWVuLngsIHRoaXMuYzFTY3JlZW4ueSAtIDI0LCAnU0lURSBDXHUyMDgxJywgJyMzOGU4ZmYnLCAxMik7XG4gICAgICBhZGRMYmwodGhpcy5jMlNjcmVlbi54LCB0aGlzLmMyU2NyZWVuLnkgLSAyNCwgJ1NJVEUgQ1x1MjA4MicsICcjZmZiODMwJywgMTIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhZGRMYmwodGhpcy5jMVNjcmVlbi54LCB0aGlzLmMxU2NyZWVuLnkgLSAyNCwgJ0JFQUNPTiAoQyknLCAnI2ZmYjgzMCcsIDEyKTtcbiAgICB9XG5cbiAgICAvLyBTaWRlIGMgbGFiZWwgKEFscGhhIDwtPiBCcmF2bylcbiAgICBjb25zdCBtaWRDID0gbWlkUHQodGhpcy5hbHBoYVNjcmVlbiwgdGhpcy5icmF2b1NjcmVlbiwgMTYpO1xuICAgIGlmIChpc0tub3duKCdjJykpIHtcbiAgICAgIGFkZExibChtaWRDLngsIG1pZEMueSwgYGMgPSAke20ucHJpbWFyeS5zaWRlQ30gTk1gLCAnI2UyZmZmNScsIDExKTtcbiAgICB9IGVsc2UgaWYgKG0udGFyZ2V0U3ltYm9sID09PSAnYycpIHtcbiAgICAgIGFkZExibChtaWRDLngsIG1pZEMueSwgJ2MgPSA/JywgJyMzOGU4ZmYnLCAxMik7XG4gICAgfVxuXG4gICAgLy8gU2lkZSBiIGxhYmVsIChBbHBoYSAtPiBDMSlcbiAgICBjb25zdCBtaWRCID0gbWlkUHQodGhpcy5hbHBoYVNjcmVlbiwgdGhpcy5jMVNjcmVlbiwgLTE2KTtcbiAgICBpZiAoaXNLbm93bignYicpKSB7XG4gICAgICBhZGRMYmwobWlkQi54LCBtaWRCLnksIGBiID0gJHttLnByaW1hcnkuc2lkZUJ9IE5NYCwgJyNlMmZmZjUnLCAxMSk7XG4gICAgfSBlbHNlIGlmIChtLnRhcmdldFN5bWJvbCA9PT0gJ2InKSB7XG4gICAgICBhZGRMYmwobWlkQi54LCBtaWRCLnksICdiID0gPycsICcjMzhlOGZmJywgMTIpO1xuICAgIH1cblxuICAgIC8vIFNpZGUgYSBsYWJlbCAoQnJhdm8gLT4gQzEpXG4gICAgY29uc3QgbWlkQSA9IG1pZFB0KHRoaXMuYnJhdm9TY3JlZW4sIHRoaXMuYzFTY3JlZW4sIDE4KTtcbiAgICBpZiAoaXNLbm93bignYScpKSB7XG4gICAgICBhZGRMYmwobWlkQS54LCBtaWRBLnksIGBhID0gJHttLnByaW1hcnkuc2lkZUF9IE5NYCwgbS5jYXNlVHlwZSA9PT0gJ1NTQScgPyAnI2ZmYjgzMCcgOiAnI2UyZmZmNScsIDExKTtcbiAgICB9IGVsc2UgaWYgKG0udGFyZ2V0U3ltYm9sID09PSAnYScpIHtcbiAgICAgIGFkZExibChtaWRBLngsIG1pZEEueSwgJ2EgPSA/JywgJyMzOGU4ZmYnLCAxMik7XG4gICAgfVxuXG4gICAgLy8gQW5nbGUgbGFiZWxzIG5lYXIgdmVydGljZXNcbiAgICBpZiAoaXNLbm93bignQScpIHx8IG0udGFyZ2V0U3ltYm9sID09PSAnQScpIHtcbiAgICAgIGNvbnN0IGxibCA9IGlzS25vd24oJ0EnKSA/IGBBPSR7bS5wcmltYXJ5LmFuZ2xlQX1cdTAwQjBgIDogJ0E9Pyc7XG4gICAgICBhZGRMYmwoXG4gICAgICAgIHRoaXMuYWxwaGFTY3JlZW4ueCArIDM0LFxuICAgICAgICB0aGlzLmFscGhhU2NyZWVuLnkgLSAxNCxcbiAgICAgICAgbGJsLFxuICAgICAgICBtLnRhcmdldFN5bWJvbCA9PT0gJ0EnID8gJyMzOGU4ZmYnIDogJyMzNGY1YjInLFxuICAgICAgICAxMVxuICAgICAgKTtcbiAgICB9XG4gICAgaWYgKGlzS25vd24oJ0InKSB8fCBtLnRhcmdldFN5bWJvbCA9PT0gJ0InKSB7XG4gICAgICBjb25zdCBsYmwgPSBpc0tub3duKCdCJykgPyBgQj0ke20ucHJpbWFyeS5hbmdsZUJ9XHUwMEIwYCA6ICdCPT8nO1xuICAgICAgYWRkTGJsKFxuICAgICAgICB0aGlzLmJyYXZvU2NyZWVuLnggLSAzNCxcbiAgICAgICAgdGhpcy5icmF2b1NjcmVlbi55IC0gMTQsXG4gICAgICAgIGxibCxcbiAgICAgICAgbS50YXJnZXRTeW1ib2wgPT09ICdCJyA/ICcjMzhlOGZmJyA6ICcjMzRmNWIyJyxcbiAgICAgICAgMTFcbiAgICAgICk7XG4gICAgfVxuICAgIGlmIChtLnRhcmdldFN5bWJvbCA9PT0gJ0NcdTIwODEnIHx8IG0udGFyZ2V0U3ltYm9sID09PSAnQycpIHtcbiAgICAgIGFkZExibCh0aGlzLmMxU2NyZWVuLnggKyAzMCwgdGhpcy5jMVNjcmVlbi55ICsgMTQsIGAke20udGFyZ2V0U3ltYm9sfT0/YCwgJyMzOGU4ZmYnLCAxMSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHRTZWMpKTtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcbiAgICB0aGlzLnN3ZWVwQW5nbGUgPSAodGhpcy5zd2VlcEFuZ2xlICsgZHQgKiAwLjkyKSAlIChNYXRoLlBJICogMik7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5waW5nQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5waW5nQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnBpbmdDb29sZG93biA9IDYuODtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UmFkYXJQaW5nKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucmVsYXlGbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5yZWxheUZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLnJlbGF5Rmxhc2hBbHBoYSAtIGR0ICogMS4xKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgd2luZCBzdHJlYWtzXG4gICAgY29uc3Qgd2luZFNwZWVkTm9ybSA9ICgwLjA2ICsgdGhpcy5taXNzaW9uLndpbmQuc3BlZWRLdCAqIDAuMDAzNSkgKiBkdDtcbiAgICBjb25zdCB3eCA9IE1hdGguY29zKHRoaXMubWlzc2lvbi53aW5kLnJhZCkgKiB3aW5kU3BlZWROb3JtO1xuICAgIGNvbnN0IHd5ID0gTWF0aC5zaW4odGhpcy5taXNzaW9uLndpbmQucmFkKSAqIHdpbmRTcGVlZE5vcm07XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgIHMueCA9IChzLnggKyB3eCAqIHMuc3BlZWQgKyAxKSAlIDE7XG4gICAgICBzLnkgPSAocy55ICsgd3kgKiBzLnNwZWVkICsgMSkgJSAxO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmbHlpbmcgc2VhcmNoIHBsYW5lc1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZmx5aW5nJyAmJiB0aGlzLmFjdGl2ZVBsYW5lcy5sZW5ndGggPiAwKSB7XG4gICAgICBsZXQgYWxsRG9uZSA9IHRydWU7XG4gICAgICBjb25zdCBmbCA9IEZMSUdIVF9MRVZFTFNbdGhpcy5mbGlnaHRMZXZlbF07XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5hY3RpdmVQbGFuZXMpIHtcbiAgICAgICAgcC5wcm9ncmVzcyA9IE1hdGgubWluKDEsIHAucHJvZ3Jlc3MgKyBkdCAvIHAuZHVyYXRpb25TZWMpO1xuICAgICAgICBpZiAocC5wcm9ncmVzcyA8IDEpIGFsbERvbmUgPSBmYWxzZTtcblxuICAgICAgICAvLyBTbW9vdGggZWFzZS1pbi1vdXQgd2l0aCBzdWJ0bGUgY3Jvc3N3aW5kIGJvdyBhcmNcbiAgICAgICAgY29uc3QgdCA9IHAucHJvZ3Jlc3M7XG4gICAgICAgIGNvbnN0IGVhc2UgPSB0IDwgMC41ID8gMiAqIHQgKiB0IDogMSAtIE1hdGgucG93KC0yICogdCArIDIsIDIpIC8gMjtcbiAgICAgICAgY29uc3QgYm93ID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogKHRoaXMubWlzc2lvbi53aW5kLnNwZWVkS3QgKiAwLjI1KSAvIGZsLndpbmRSZXNpc3RhbmNlO1xuICAgICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHAuc3RhcnQueCwgcC50YXJnZXQueCwgZWFzZSkgKyBNYXRoLmNvcyh0aGlzLm1pc3Npb24ud2luZC5yYWQpICogYm93O1xuICAgICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHAuc3RhcnQueSwgcC50YXJnZXQueSwgZWFzZSkgKyBNYXRoLnNpbih0aGlzLm1pc3Npb24ud2luZC5yYWQpICogYm93O1xuXG4gICAgICAgIGNvbnN0IHByZXZYID0gcC5zcHJpdGUueDtcbiAgICAgICAgY29uc3QgcHJldlkgPSBwLnNwcml0ZS55O1xuICAgICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIHByZXZYLCB5IC0gcHJldlkpID4gMC4yKSB7XG4gICAgICAgICAgcC5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5hdGFuMih5IC0gcHJldlksIHggLSBwcmV2WCkpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgbGFzdCA9IHAudHJhaWxbcC50cmFpbC5sZW5ndGggLSAxXTtcbiAgICAgICAgaWYgKCFsYXN0IHx8IE1hdGguaHlwb3QoeCAtIGxhc3QueCwgeSAtIGxhc3QueSkgPiA1KSB7XG4gICAgICAgICAgcC50cmFpbC5wdXNoKHsgeCwgeSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoYWxsRG9uZSkge1xuICAgICAgICB0aGlzLnJlc29sdmVGbGlnaHQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBdXRvLWFkdmFuY2UgYWZ0ZXIgc3VjY2Vzc2Z1bCByZWxheSBjZWxlYnJhdGlvblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncmVzb2x2ZWQnICYmIHRoaXMubmV4dE1pc3Npb25UaW1lciA+IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5uZXh0TWlzc2lvblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMubmV4dE1pc3Npb25UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uTnVtYmVyICsgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3UmFkYXJTY29wZSgpO1xuICAgIHRoaXMuZHJhd01pc3Npb25WZWN0b3JzKCk7XG4gICAgdGhpcy5kcmF3RWZmZWN0cygpO1xuICB9XG5cbiAgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYWRhclNjb3BlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyaWRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLnNjb3BlQ2VudGVyLng7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNjb3BlQ2VudGVyLnk7XG4gICAgY29uc3QgciA9IHRoaXMuc2NvcGVSYWRpdXM7XG5cbiAgICAvLyBEYXJrIGVtZXJhbGQgc2NvcGUgZmlsbCBkaXNjXG4gICAgZy5maWxsU3R5bGUoMHgwMzE0MTAsIDAuNTYpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHIpO1xuXG4gICAgLy8gU3VidGxlIENhcnRlc2lhbiBncmlkIGNsaXBwZWQgcm91Z2hseSBpbnNpZGUgc2NvcGVcbiAgICBnLmxpbmVTdHlsZSgxLCAweDFlNmI1MywgMC4yMik7XG4gICAgY29uc3Qgc3RlcCA9IHIgLyA0O1xuICAgIGZvciAobGV0IGkgPSAtMzsgaSA8PSAzOyBpKyspIHtcbiAgICAgIGNvbnN0IG9mZnNldCA9IGkgKiBzdGVwO1xuICAgICAgY29uc3QgaGFsZkNob3JkID0gTWF0aC5zcXJ0KE1hdGgubWF4KDAsIHIgKiByIC0gb2Zmc2V0ICogb2Zmc2V0KSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gaGFsZkNob3JkLCBjeSArIG9mZnNldCwgY3ggKyBoYWxmQ2hvcmQsIGN5ICsgb2Zmc2V0KTtcbiAgICAgIGcubGluZUJldHdlZW4oY3ggKyBvZmZzZXQsIGN5IC0gaGFsZkNob3JkLCBjeCArIG9mZnNldCwgY3kgKyBoYWxmQ2hvcmQpO1xuICAgIH1cblxuICAgIC8vIENvbmNlbnRyaWMgcG9sYXIgcmFuZ2UgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHJyID0gKHIgKiBpKSAvIDQ7XG4gICAgICBnLmxpbmVTdHlsZShpID09PSA0ID8gMiA6IDEsIGkgPT09IDQgPyAweDM0ZjViMiA6IDB4MjQ5Yzc1LCBpID09PSA0ID8gMC41OCA6IDAuMzIpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCBycik7XG4gICAgfVxuXG4gICAgLy8gQ29tcGFzcyB0aWNrIG1hcmtzIGFyb3VuZCBvdXRlciBiZXplbFxuICAgIGZvciAobGV0IGRlZyA9IDA7IGRlZyA8IDM2MDsgZGVnICs9IDE1KSB7XG4gICAgICBjb25zdCByYWQgPSBkZWcgKiBERUcyUkFEO1xuICAgICAgY29uc3QgbWFqb3IgPSBkZWcgJSA0NSA9PT0gMDtcbiAgICAgIGNvbnN0IGlubmVyID0gciAtIChtYWpvciA/IDEwIDogNSk7XG4gICAgICBnLmxpbmVTdHlsZShtYWpvciA/IDIgOiAxLCAweDM0ZjViMiwgbWFqb3IgPyAwLjY1IDogMC4zNSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgICBjeCArIE1hdGguY29zKHJhZCkgKiBpbm5lcixcbiAgICAgICAgY3kgKyBNYXRoLnNpbihyYWQpICogaW5uZXIsXG4gICAgICAgIGN4ICsgTWF0aC5jb3MocmFkKSAqIHIsXG4gICAgICAgIGN5ICsgTWF0aC5zaW4ocmFkKSAqIHJcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gU3dlZXBpbmcgcGhvc3Bob3Igc2NhbmxpbmUgd2VkZ2VcbiAgICBjb25zdCBzdyA9IHRoaXMuc3dlZXBHZng7XG4gICAgc3cuY2xlYXIoKTtcbiAgICBjb25zdCB3ZWRnZVN0ZXBzID0gMTA7XG4gICAgY29uc3Qgd2VkZ2VBcmMgPSAwLjQyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgd2VkZ2VTdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBhMCA9IHRoaXMuc3dlZXBBbmdsZSAtICh3ZWRnZUFyYyAqIChpICsgMSkpIC8gd2VkZ2VTdGVwcztcbiAgICAgIGNvbnN0IGExID0gdGhpcy5zd2VlcEFuZ2xlIC0gKHdlZGdlQXJjICogaSkgLyB3ZWRnZVN0ZXBzO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIGkgLyB3ZWRnZVN0ZXBzKSAqIDAuMTQ7XG4gICAgICBzdy5maWxsU3R5bGUoMHgzNGY1YjIsIGFscGhhKTtcbiAgICAgIHN3LmJlZ2luUGF0aCgpO1xuICAgICAgc3cubW92ZVRvKGN4LCBjeSk7XG4gICAgICBzdy5hcmMoY3gsIGN5LCByIC0gMSwgYTAsIGExLCBmYWxzZSk7XG4gICAgICBzdy5jbG9zZVBhdGgoKTtcbiAgICAgIHN3LmZpbGxQYXRoKCk7XG4gICAgfVxuICAgIHN3LmxpbmVTdHlsZSgyLCAweDZiZmZjYSwgMC43Mik7XG4gICAgc3cubGluZUJldHdlZW4oY3gsIGN5LCBjeCArIE1hdGguY29zKHRoaXMuc3dlZXBBbmdsZSkgKiByLCBjeSArIE1hdGguc2luKHRoaXMuc3dlZXBBbmdsZSkgKiByKTtcblxuICAgIC8vIENyb3Nzd2luZCBzdHJlYWtzIGluc2lkZSBzY29wZVxuICAgIHN3LmxpbmVTdHlsZSgxLjUsIDB4ZmZiODMwLCAwLjI1KTtcbiAgICBjb25zdCBjb3NXID0gTWF0aC5jb3ModGhpcy5taXNzaW9uLndpbmQucmFkKTtcbiAgICBjb25zdCBzaW5XID0gTWF0aC5zaW4odGhpcy5taXNzaW9uLndpbmQucmFkKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy53aW5kU3RyZWFrcykge1xuICAgICAgY29uc3Qgc3ggPSBjeCArIChzLnggLSAwLjUpICogciAqIDEuODU7XG4gICAgICBjb25zdCBzeSA9IGN5ICsgKHMueSAtIDAuNSkgKiByICogMS44NTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHN4IC0gY3gsIHN5IC0gY3kpID4gciAtIDE0KSBjb250aW51ZTtcbiAgICAgIHN3LmxpbmVTdHlsZSgxLjUsIDB4ZmZiODMwLCBzLmFscGhhKTtcbiAgICAgIHN3LmxpbmVCZXR3ZWVuKHN4LCBzeSwgc3ggKyBjb3NXICogcy5sZW4sIHN5ICsgc2luVyAqIHMubGVuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXNoZWRMaW5lKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBwMTogUG9pbnQyRCxcbiAgICBwMjogUG9pbnQyRCxcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgZGFzaCA9IDgsXG4gICAgZ2FwID0gNixcbiAgICB3aWR0aCA9IDJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSBwMi54IC0gcDEueDtcbiAgICBjb25zdCBkeSA9IHAyLnkgLSBwMS55O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGRpc3QgPCAxKSByZXR1cm47XG4gICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgY29uc3QgdXkgPSBkeSAvIGRpc3Q7XG4gICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgZm9yIChsZXQgZCA9IDA7IGQgPCBkaXN0OyBkICs9IGRhc2ggKyBnYXApIHtcbiAgICAgIGNvbnN0IHNlZ0VuZCA9IE1hdGgubWluKGRpc3QsIGQgKyBkYXNoKTtcbiAgICAgIGcubGluZUJldHdlZW4ocDEueCArIHV4ICogZCwgcDEueSArIHV5ICogZCwgcDEueCArIHV4ICogc2VnRW5kLCBwMS55ICsgdXkgKiBzZWdFbmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FuZ2xlQXJjKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB2ZXJ0ZXg6IFBvaW50MkQsXG4gICAgdG9QMTogUG9pbnQyRCxcbiAgICB0b1AyOiBQb2ludDJELFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBsZXQgYTEgPSBNYXRoLmF0YW4yKHRvUDEueSAtIHZlcnRleC55LCB0b1AxLnggLSB2ZXJ0ZXgueCk7XG4gICAgbGV0IGEyID0gTWF0aC5hdGFuMih0b1AyLnkgLSB2ZXJ0ZXgueSwgdG9QMi54IC0gdmVydGV4LngpO1xuICAgIGxldCBkaWZmID0gYTIgLSBhMTtcbiAgICB3aGlsZSAoZGlmZiA8PSAtTWF0aC5QSSkgZGlmZiArPSBNYXRoLlBJICogMjtcbiAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgZy5saW5lU3R5bGUoMiwgY29sb3IsIGFscGhhKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKHZlcnRleC54LCB2ZXJ0ZXgueSwgcmFkaXVzLCBhMSwgYTEgKyBkaWZmLCBkaWZmIDwgMCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaXNzaW9uVmVjdG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy52ZWN0b3JHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgbSA9IHRoaXMubWlzc2lvbjtcbiAgICBjb25zdCBBID0gdGhpcy5hbHBoYVNjcmVlbjtcbiAgICBjb25zdCBCID0gdGhpcy5icmF2b1NjcmVlbjtcbiAgICBjb25zdCBDMSA9IHRoaXMuYzFTY3JlZW47XG4gICAgY29uc3QgQzIgPSB0aGlzLmMyU2NyZWVuO1xuICAgIGNvbnN0IHB1bHNlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDQuMik7XG5cbiAgICAvLyBTdWJ0bGUgaW50ZXJpb3IgdHJpYW5nbGUgdGludFxuICAgIGcuZmlsbFN0eWxlKDB4MzRmNWIyLCAwLjA2KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKEEueCwgQS55KTtcbiAgICBnLmxpbmVUbyhCLngsIEIueSk7XG4gICAgZy5saW5lVG8oQzEueCwgQzEueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBTU0EgUmFuZ2UgQ2lyY2xlICYgVHdpbi1UcmlhbmdsZSBBbWJpZ3VpdHkgT3ZlcmxheSFcbiAgICBpZiAobS5jYXNlVHlwZSA9PT0gJ1NTQScpIHtcbiAgICAgIGNvbnN0IHJhZGl1c1B4ID0gbS5wcmltYXJ5LnNpZGVBICogdGhpcy5weFBlck5tO1xuICAgICAgLy8gR2xvd2luZyBkYXNoZWQgcmFuZ2UgcmluZyBjZW50ZXJlZCBhdCBCcmF2b1xuICAgICAgY29uc3QgcmluZ1N0ZXBzID0gNzI7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmYjgzMCwgMC40MiArIDAuMTYgKiBwdWxzZSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJpbmdTdGVwczsgaSArPSAyKSB7XG4gICAgICAgIGNvbnN0IHQwID0gKGkgLyByaW5nU3RlcHMpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHQxID0gKChpICsgMSkgLyByaW5nU3RlcHMpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKEIueCwgQi55LCByYWRpdXNQeCwgdDAsIHQxLCBmYWxzZSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBFeHRlbmRlZCBiZWFyaW5nIHJheSBmcm9tIEFscGhhIHRocm91Z2ggQzFcbiAgICAgIGNvbnN0IHJheUFuZ2xlID0gTWF0aC5hdGFuMihDMS55IC0gQS55LCBDMS54IC0gQS54KTtcbiAgICAgIGNvbnN0IHJheUxlbiA9IE1hdGguaHlwb3QoQzEueCAtIEEueCwgQzEueSAtIEEueSkgKyA0MjtcbiAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoXG4gICAgICAgIGcsXG4gICAgICAgIEEsXG4gICAgICAgIHsgeDogQS54ICsgTWF0aC5jb3MocmF5QW5nbGUpICogcmF5TGVuLCB5OiBBLnkgKyBNYXRoLnNpbihyYXlBbmdsZSkgKiByYXlMZW4gfSxcbiAgICAgICAgMHgzNGY1YjIsXG4gICAgICAgIDAuNTUsXG4gICAgICAgIDYsXG4gICAgICAgIDUsXG4gICAgICAgIDEuNVxuICAgICAgKTtcblxuICAgICAgaWYgKG0uaXNBbWJpZ3VvdXNTU0EgJiYgQzIpIHtcbiAgICAgICAgLy8gRmlsbCBzZWNvbmQgdHJpYW5nbGUgb3ZlcmxheSBpbiBzdWJ0bGUgYW1iZXJcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmI4MzAsIDAuMDkpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhBLngsIEEueSk7XG4gICAgICAgIGcubGluZVRvKEIueCwgQi55KTtcbiAgICAgICAgZy5saW5lVG8oQzIueCwgQzIueSk7XG4gICAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICAgIGcuZmlsbFBhdGgoKTtcblxuICAgICAgICAvLyBUd2luIHZlY3RvciBCcmF2byAtPiBDMlxuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIEIsIEMyLCAweGZmYjgzMCwgMC45LCA3LCA1LCAyLjUpO1xuICAgICAgICAvLyBUd2luIHZlY3RvciBCcmF2byAtPiBDMVxuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIEIsIEMxLCAweDM4ZThmZiwgMC45LCA3LCA1LCAyLjUpO1xuXG4gICAgICAgIC8vIEFsdGl0dWRlIGggZHJvcC1saW5lIGZyb20gQnJhdm8gcGVycGVuZGljdWxhciB0byBBbHBoYSdzIHJheVxuICAgICAgICBjb25zdCBwcm9qID1cbiAgICAgICAgICAoKEIueCAtIEEueCkgKiBNYXRoLmNvcyhyYXlBbmdsZSkgKyAoQi55IC0gQS55KSAqIE1hdGguc2luKHJheUFuZ2xlKSk7XG4gICAgICAgIGNvbnN0IGZvb3QgPSB7XG4gICAgICAgICAgeDogQS54ICsgTWF0aC5jb3MocmF5QW5nbGUpICogcHJvaixcbiAgICAgICAgICB5OiBBLnkgKyBNYXRoLnNpbihyYXlBbmdsZSkgKiBwcm9qLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIEIsIGZvb3QsIDB4ODhiZGE5LCAwLjQ1LCA0LCA0LCAxLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJhc2VsaW5lIGMgKEFscGhhIDwtPiBCcmF2bylcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MzRmNWIyLCAwLjkpO1xuICAgIGcubGluZUJldHdlZW4oQS54LCBBLnksIEIueCwgQi55KTtcblxuICAgIC8vIFNpZGUgYiAoQWxwaGEgLT4gQzEpXG4gICAgaWYgKG0udGFyZ2V0U3ltYm9sID09PSAnYicpIHtcbiAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgQSwgQzEsIDB4MzhlOGZmLCAwLjY1ICsgMC4zNSAqIHB1bHNlLCA5LCA2LCAyLjgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4MzRmNWIyLCAwLjgyKTtcbiAgICAgIGcubGluZUJldHdlZW4oQS54LCBBLnksIEMxLngsIEMxLnkpO1xuICAgIH1cblxuICAgIC8vIFNpZGUgYSAoQnJhdm8gLT4gQzEpXG4gICAgaWYgKG0udGFyZ2V0U3ltYm9sID09PSAnYScpIHtcbiAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgQiwgQzEsIDB4MzhlOGZmLCAwLjY1ICsgMC4zNSAqIHB1bHNlLCA5LCA2LCAyLjgpO1xuICAgIH0gZWxzZSBpZiAoIW0uaXNBbWJpZ3VvdXNTU0EpIHtcbiAgICAgIGcubGluZVN0eWxlKDIuMiwgbS5jYXNlVHlwZSA9PT0gJ1NTQScgPyAweGZmYjgzMCA6IDB4MzRmNWIyLCAwLjg1KTtcbiAgICAgIGcubGluZUJldHdlZW4oQi54LCBCLnksIEMxLngsIEMxLnkpO1xuICAgIH1cblxuICAgIC8vIEJlYXJpbmcgQW5nbGUgQXJjc1xuICAgIHRoaXMuZHJhd0FuZ2xlQXJjKFxuICAgICAgZyxcbiAgICAgIEEsXG4gICAgICBCLFxuICAgICAgQzEsXG4gICAgICAyOCxcbiAgICAgIG0udGFyZ2V0U3ltYm9sID09PSAnQScgPyAweDM4ZThmZiA6IDB4MzRmNWIyLFxuICAgICAgbS50YXJnZXRTeW1ib2wgPT09ICdBJyA/IDAuOTUgOiAwLjcyXG4gICAgKTtcbiAgICB0aGlzLmRyYXdBbmdsZUFyYyhcbiAgICAgIGcsXG4gICAgICBCLFxuICAgICAgQSxcbiAgICAgIEMxLFxuICAgICAgMjYsXG4gICAgICBtLnRhcmdldFN5bWJvbCA9PT0gJ0InID8gMHgzOGU4ZmYgOiAweDM0ZjViMixcbiAgICAgIG0udGFyZ2V0U3ltYm9sID09PSAnQicgPyAwLjk1IDogMC41NVxuICAgICk7XG4gICAgaWYgKG0udGFyZ2V0U3ltYm9sID09PSAnQ1x1MjA4MScgfHwgbS50YXJnZXRTeW1ib2wgPT09ICdDJykge1xuICAgICAgdGhpcy5kcmF3QW5nbGVBcmMoZywgQzEsIEEsIEIsIDI0LCAweDM4ZThmZiwgMC45Mik7XG4gICAgfVxuXG4gICAgLy8gUHVsc2luZyB0YXJnZXQgcmluZ3MgYXJvdW5kIGNhbmRpZGF0ZSBiZWFjb24gc2l0ZXNcbiAgICBjb25zdCByaW5nUiA9IDE2ICsgTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiA1KSAqIDQ7XG4gICAgZy5saW5lU3R5bGUoMiwgbS5pc0FtYmlndW91c1NTQSA/IDB4MzhlOGZmIDogMHhmZmI4MzAsIDAuNjUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKEMxLngsIEMxLnksIHJpbmdSKTtcbiAgICBpZiAobS5pc0FtYmlndW91c1NTQSAmJiBDMikge1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmI4MzAsIDAuNzUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoQzIueCwgQzIueSwgMTYgKyBNYXRoLmNvcyh0aGlzLnB1bHNlVGltZSAqIDUpICogNCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IHRydWUgYmVhY29uIG9uIHJldmVhbFxuICAgIGlmICh0aGlzLnJldmVhbFRydWVCZWFjb24pIHtcbiAgICAgIGNvbnN0IHRydWVQb3MgPSBtLnRydWVTaXRlSW5kZXggPT09IDEgJiYgQzIgPyBDMiA6IEMxO1xuICAgICAgZy5saW5lU3R5bGUoMywgdGhpcy5yZWxheUxvY2tlZCA/IDB4MzRmNWIyIDogMHhmZjRkNWEsIDAuOTUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodHJ1ZVBvcy54LCB0cnVlUG9zLnksIDI0ICsgTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiA4KSAqIDUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VmZmVjdHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gUGxhbmUgY29udHJhaWxzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuYWN0aXZlUGxhbmVzKSB7XG4gICAgICBpZiAocC50cmFpbC5sZW5ndGggPCAyKSBjb250aW51ZTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcC50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyBwLnRyYWlsLmxlbmd0aCkgKiAwLjg1O1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIHAuc2l0ZUluZGV4ID09PSAxID8gMHhmZmI4MzAgOiAweDM4ZThmZiwgYSk7XG4gICAgICAgIGcubGluZUJldHdlZW4ocC50cmFpbFtpIC0gMV0ueCwgcC50cmFpbFtpIC0gMV0ueSwgcC50cmFpbFtpXS54LCBwLnRyYWlsW2ldLnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbGF5IGVzdGFibGlzaGVkIGV4cGFuZGluZyByaW5nXG4gICAgaWYgKHRoaXMucmVsYXlGbGFzaEFscGhhID4gMCkge1xuICAgICAgY29uc3QgdHJ1ZVBvcyA9XG4gICAgICAgIHRoaXMubWlzc2lvbi50cnVlU2l0ZUluZGV4ID09PSAxICYmIHRoaXMuYzJTY3JlZW4gPyB0aGlzLmMyU2NyZWVuIDogdGhpcy5jMVNjcmVlbjtcbiAgICAgIGNvbnN0IGV4cGFuZFIgPSAyMCArICgxIC0gdGhpcy5yZWxheUZsYXNoQWxwaGEpICogOTU7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDM0ZjViMiwgdGhpcy5yZWxheUZsYXNoQWxwaGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodHJ1ZVBvcy54LCB0cnVlUG9zLnksIGV4cGFuZFIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgICAgZnVlbDogdGhpcy5mdWVsLFxuICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMuZnVlbCAvIDI1KSksXG4gICAgICAgIG1pc3Npb25OdW1iZXI6IHRoaXMubWlzc2lvbk51bWJlcixcbiAgICAgICAgcmVsYXlzRXN0YWJsaXNoZWQ6IHRoaXMucmVsYXlzRXN0YWJsaXNoZWQsXG4gICAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICAgIGZsaWdodExldmVsOiB0aGlzLmZsaWdodExldmVsLFxuICAgICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgICAgY3VycmVudE1pc3Npb246IG51bGwsXG4gICAgICAgIHBsYXllcjogeyB4OiB0aGlzLmFscGhhU2NyZWVuLngsIHk6IHRoaXMuYWxwaGFTY3JlZW4ueSB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyAzMCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfSxcbiAgICAgIHN1Ym1pdFNvbHV0aW9uOiAobGF3OiBUcmlnTGF3LCB2YWx1ZTogbnVtYmVyLCBwbGFuZXM6IDEgfCAyKSA9PiB7XG4gICAgICAgIHRoaXMuaGFuZGxlRGlzcGF0Y2gobGF3LCB2YWx1ZSwgcGxhbmVzKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICByZXN0YXJ0R2FtZTogKCkgPT4gdGhpcy5yZXN0YXJ0R2FtZSgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmhpZ2hTY29yZSA9IHRoaXMuaGlnaFNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmZ1ZWwgPSB0aGlzLmZ1ZWw7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy5mdWVsIC8gMjUpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5taXNzaW9uTnVtYmVyID0gdGhpcy5taXNzaW9uTnVtYmVyO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnJlbGF5c0VzdGFibGlzaGVkID0gdGhpcy5yZWxheXNFc3RhYmxpc2hlZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zdHJlYWsgPSB0aGlzLnN0cmVhaztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5mbGlnaHRMZXZlbCA9IHRoaXMuZmxpZ2h0TGV2ZWw7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGhhc2UgPSB0aGlzLnBoYXNlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmN1cnJlbnRNaXNzaW9uID0ge1xuICAgICAgY2FzZVR5cGU6IHRoaXMubWlzc2lvbi5jYXNlVHlwZSxcbiAgICAgIHJlcXVpcmVkTGF3OiB0aGlzLm1pc3Npb24ucmVxdWlyZWRMYXcsXG4gICAgICBpc0FtYmlndW91c1NTQTogdGhpcy5taXNzaW9uLmlzQW1iaWd1b3VzU1NBLFxuICAgICAgZXhwZWN0ZWRWYWx1ZTogdGhpcy5taXNzaW9uLmV4cGVjdGVkVmFsdWUsXG4gICAgICByZXF1aXJlZFBsYW5lczogdGhpcy5taXNzaW9uLnJlcXVpcmVkUGxhbmVzLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0ge1xuICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmFjdGl2ZVBsYW5lc1swXT8uc3ByaXRlLnggPz8gdGhpcy5hbHBoYVNjcmVlbi54KSxcbiAgICAgIHk6IE1hdGgucm91bmQodGhpcy5hY3RpdmVQbGFuZXNbMF0/LnNwcml0ZS55ID8/IHRoaXMuYWxwaGFTY3JlZW4ueSksXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ2FzZVR5cGUsXG4gIERpc3BhdGNoRXZhbHVhdGlvbixcbiAgRmxpZ2h0TGV2ZWxDb25maWcsXG4gIEZsaWdodExldmVsSWQsXG4gIFJlc2N1ZU1pc3Npb24sXG4gIFRyaWFuZ2xlU29sdXRpb24sXG4gIFRyaWdMYXcsXG4gIFdpbmRWZWN0b3IsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERFRzJSQUQgPSBNYXRoLlBJIC8gMTgwO1xuZXhwb3J0IGNvbnN0IFJBRDJERUcgPSAxODAgLyBNYXRoLlBJO1xuXG5leHBvcnQgY29uc3QgRkxJR0hUX0xFVkVMUzogUmVjb3JkPEZsaWdodExldmVsSWQsIEZsaWdodExldmVsQ29uZmlnPiA9IHtcbiAgbG93OiB7XG4gICAgaWQ6ICdsb3cnLFxuICAgIGxhYmVsOiAnTE9XJyxcbiAgICBhbHRpdHVkZUxhYmVsOiAnRkwxMDAnLFxuICAgIGZ1ZWxNdWx0aXBsaWVyOiAwLjg1LFxuICAgIHNwZWVkTXVsdGlwbGllcjogMC44MixcbiAgICB3aW5kUmVzaXN0YW5jZTogMC43NSxcbiAgfSxcbiAgbWlkOiB7XG4gICAgaWQ6ICdtaWQnLFxuICAgIGxhYmVsOiAnTUlEJyxcbiAgICBhbHRpdHVkZUxhYmVsOiAnRkwyNDAnLFxuICAgIGZ1ZWxNdWx0aXBsaWVyOiAxLjAsXG4gICAgc3BlZWRNdWx0aXBsaWVyOiAxLjAsXG4gICAgd2luZFJlc2lzdGFuY2U6IDEuMCxcbiAgfSxcbiAgaGlnaDoge1xuICAgIGlkOiAnaGlnaCcsXG4gICAgbGFiZWw6ICdISUdIJyxcbiAgICBhbHRpdHVkZUxhYmVsOiAnRkwzODAnLFxuICAgIGZ1ZWxNdWx0aXBsaWVyOiAxLjM1LFxuICAgIHNwZWVkTXVsdGlwbGllcjogMS4zMixcbiAgICB3aW5kUmVzaXN0YW5jZTogMS4yNSxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiByb3VuZDEobjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQobiAqIDEwKSAvIDEwO1xufVxuXG5mdW5jdGlvbiBidWlsZFNvbHV0aW9uRnJvbVNpZGVzQW5kQShcbiAgc2lkZUE6IG51bWJlcixcbiAgc2lkZUI6IG51bWJlcixcbiAgc2lkZUM6IG51bWJlcixcbiAgYW5nbGVBRGVnOiBudW1iZXJcbik6IFRyaWFuZ2xlU29sdXRpb24ge1xuICBjb25zdCByYWRBID0gYW5nbGVBRGVnICogREVHMlJBRDtcbiAgY29uc3QgYnggPSBzaWRlQiAqIE1hdGguY29zKHJhZEEpO1xuICBjb25zdCBieSA9IC1zaWRlQiAqIE1hdGguc2luKHJhZEEpOyAvLyBOZWdhdGl2ZSBZID0gTm9ydGggLyBVcCBvbiBzY3JlZW5cbiAgY29uc3QgY29zQiA9IE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCAoc2lkZUEgKiBzaWRlQSArIHNpZGVDICogc2lkZUMgLSBzaWRlQiAqIHNpZGVCKSAvICgyICogc2lkZUEgKiBzaWRlQykpKTtcbiAgY29uc3QgYW5nbGVCID0gTWF0aC5hY29zKGNvc0IpICogUkFEMkRFRztcbiAgY29uc3QgYW5nbGVDID0gMTgwIC0gYW5nbGVBRGVnIC0gYW5nbGVCO1xuICByZXR1cm4ge1xuICAgIGJlYWNvbkxvY2FsOiB7IHg6IGJ4LCB5OiBieSB9LFxuICAgIHNpZGVBOiByb3VuZDEoc2lkZUEpLFxuICAgIHNpZGVCOiByb3VuZDEoc2lkZUIpLFxuICAgIHNpZGVDOiByb3VuZDEoc2lkZUMpLFxuICAgIGFuZ2xlQTogcm91bmQxKGFuZ2xlQURlZyksXG4gICAgYW5nbGVCOiByb3VuZDEoYW5nbGVCKSxcbiAgICBhbmdsZUM6IHJvdW5kMShhbmdsZUMpLFxuICB9O1xufVxuXG5mdW5jdGlvbiBtYWtlV2luZChtaXNzaW9uSWQ6IG51bWJlciwgcm5nOiAoKSA9PiBudW1iZXIpOiBXaW5kVmVjdG9yIHtcbiAgY29uc3QgYmFzZVNwZWVkID0gbWlzc2lvbklkIDw9IDIgPyAxMCA6IE1hdGgubWluKDQyLCAxMiArIG1pc3Npb25JZCAqIDMpO1xuICBjb25zdCBzcGVlZEt0ID0gTWF0aC5yb3VuZChiYXNlU3BlZWQgKyBybmcoKSAqIDEwKTtcbiAgY29uc3QgaGVhZGluZ0RlZyA9IE1hdGgucm91bmQoKHJuZygpICogMzYwKSAvIDE1KSAqIDE1ICUgMzYwO1xuICByZXR1cm4ge1xuICAgIHNwZWVkS3QsXG4gICAgaGVhZGluZ0RlZyxcbiAgICByYWQ6IChoZWFkaW5nRGVnIC0gOTApICogREVHMlJBRCxcbiAgfTtcbn1cblxuY29uc3QgU0VDVE9SX05BTUVTID0gW1xuICAnQ09BU1RBTCBERUxUQScsXG4gICdFTUVSQUxEIFNIT0FMUycsXG4gICdOT1JUSEVSTiBTVFJBSVQnLFxuICAnU1RPUk0gQ09SUklET1InLFxuICAnT1VURVIgQVRPTEwnLFxuICAnSVJPTiBSSURHRScsXG4gICdQRUxBR0lDIEJBU0lOJyxcbiAgJ1NBQkxFIFBBU1NBR0UnLFxuICAnQ1JFU1RMSU5FIEJBWScsXG4gICdFQ0hPIEFSQ0hJUEVMQUdPJyxcbl07XG5cbmZ1bmN0aW9uIGNyZWF0ZVNlZWRlZFJuZyhzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgcyA9IChzZWVkICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gcyAvIDQyOTQ5NjcyOTY7XG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZU1pc3Npb24obWlzc2lvbklkOiBudW1iZXIsIHJ1blNlZWQgPSAxMzM3KTogUmVzY3VlTWlzc2lvbiB7XG4gIGNvbnN0IHJuZyA9IGNyZWF0ZVNlZWRlZFJuZyhydW5TZWVkICsgbWlzc2lvbklkICogNzkxOSk7XG4gIGNvbnN0IHNlY3Rvck5hbWUgPSBgU0VDVE9SICR7U3RyaW5nKG1pc3Npb25JZCkucGFkU3RhcnQoMiwgJzAnKX0gXHUwMEI3ICR7U0VDVE9SX05BTUVTWyhtaXNzaW9uSWQgLSAxKSAlIFNFQ1RPUl9OQU1FUy5sZW5ndGhdfWA7XG4gIGNvbnN0IHdpbmQgPSBtYWtlV2luZChtaXNzaW9uSWQsIHJuZyk7XG4gIGNvbnN0IGJhc2VsaW5lVGlsdERlZyA9IG1pc3Npb25JZCA9PT0gMSA/IDAgOiBNYXRoLnJvdW5kKChybmcoKSAqIDIwIC0gMTApKTtcblxuICAvLyBQcm9ncmVzc2l2ZSBkaWZmaWN1bHR5IGN1cnJpY3VsdW06XG4gIC8vIDE6IEd1aWRlZCBTQVMgKExhdyBvZiBDb3NpbmVzKVxuICAvLyAyOiBBU0EgKExhdyBvZiBTaW5lcylcbiAgLy8gMzogQW1iaWd1b3VzIFNTQSAoMi1zb2x1dGlvbiB0d2luLXRyaWFuZ2xlISlcbiAgLy8gNDogU1NTIChMYXcgb2YgQ29zaW5lcyBmb3IgYW5nbGUpXG4gIC8vIDU6IEFBUyAoTGF3IG9mIFNpbmVzKVxuICAvLyA2OiBTU0EtMSAoVW5hbWJpZ3VvdXMgMS1zb2x1dGlvbiBTU0Egd2hlcmUgYSA+PSBjISlcbiAgLy8gNys6IFByb2NlZHVyYWwgbWl4IGluY2x1ZGluZyBTU0EtMiBhbmQgU1NBLTFcbiAgbGV0IG1vZGU6ICdTQVMnIHwgJ1NTUycgfCAnQVNBJyB8ICdBQVMnIHwgJ1NTQTInIHwgJ1NTQTEnO1xuICBpZiAobWlzc2lvbklkID09PSAxKSBtb2RlID0gJ1NBUyc7XG4gIGVsc2UgaWYgKG1pc3Npb25JZCA9PT0gMikgbW9kZSA9ICdBU0EnO1xuICBlbHNlIGlmIChtaXNzaW9uSWQgPT09IDMpIG1vZGUgPSAnU1NBMic7XG4gIGVsc2UgaWYgKG1pc3Npb25JZCA9PT0gNCkgbW9kZSA9ICdTU1MnO1xuICBlbHNlIGlmIChtaXNzaW9uSWQgPT09IDUpIG1vZGUgPSAnQUFTJztcbiAgZWxzZSBpZiAobWlzc2lvbklkID09PSA2KSBtb2RlID0gJ1NTQTEnO1xuICBlbHNlIHtcbiAgICBjb25zdCBwb29sOiBBcnJheTwnU0FTJyB8ICdTU1MnIHwgJ0FTQScgfCAnQUFTJyB8ICdTU0EyJyB8ICdTU0ExJz4gPSBbXG4gICAgICAnU1NBMicsICdTQVMnLCAnQVNBJywgJ1NTUycsICdTU0EyJywgJ0FBUycsICdTU0ExJyxcbiAgICBdO1xuICAgIG1vZGUgPSBwb29sW01hdGguZmxvb3Iocm5nKCkgKiBwb29sLmxlbmd0aCldO1xuICB9XG5cbiAgaWYgKG1vZGUgPT09ICdTQVMnKSB7XG4gICAgY29uc3QgYyA9IG1pc3Npb25JZCA9PT0gMSA/IDgwIDogTWF0aC5yb3VuZCg2OCArIHJuZygpICogMzQpO1xuICAgIGNvbnN0IGIgPSBtaXNzaW9uSWQgPT09IDEgPyA2MCA6IE1hdGgucm91bmQoNTIgKyBybmcoKSAqIDM0KTtcbiAgICBjb25zdCBBID0gbWlzc2lvbklkID09PSAxID8gNTIgOiBNYXRoLnJvdW5kKDM4ICsgcm5nKCkgKiA1NCk7XG4gICAgY29uc3QgYUV4YWN0ID0gTWF0aC5zcXJ0KGIgKiBiICsgYyAqIGMgLSAyICogYiAqIGMgKiBNYXRoLmNvcyhBICogREVHMlJBRCkpO1xuICAgIGNvbnN0IGFSb3VuZGVkID0gcm91bmQxKGFFeGFjdCk7XG4gICAgY29uc3QgcHJpbWFyeSA9IGJ1aWxkU29sdXRpb25Gcm9tU2lkZXNBbmRBKGFFeGFjdCwgYiwgYywgQSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IG1pc3Npb25JZCxcbiAgICAgIHNlY3Rvck5hbWUsXG4gICAgICBjYXNlVHlwZTogJ1NBUycsXG4gICAgICByZXF1aXJlZExhdzogJ2Nvc2luZXMnLFxuICAgICAgaXNBbWJpZ3VvdXNTU0E6IGZhbHNlLFxuICAgICAgcmVxdWlyZWRQbGFuZXM6IDEsXG4gICAgICBiYXNlbGluZVRpbHREZWcsXG4gICAgICBrbm93bnM6IFtcbiAgICAgICAgeyBzeW1ib2w6ICdiJywgbGFiZWw6ICdBbHBoYVx1MjE5MkJlYWNvbicsIHZhbHVlOiBiLCB1bml0OiAnTk0nIH0sXG4gICAgICAgIHsgc3ltYm9sOiAnYycsIGxhYmVsOiAnQWxwaGFcdTIxOTRCcmF2bycsIHZhbHVlOiBjLCB1bml0OiAnTk0nIH0sXG4gICAgICAgIHsgc3ltYm9sOiAnQScsIGxhYmVsOiAnQWxwaGEgQmVhcmluZycsIHZhbHVlOiBBLCB1bml0OiAnXHUwMEIwJyB9LFxuICAgICAgXSxcbiAgICAgIHRhcmdldFN5bWJvbDogJ2EnLFxuICAgICAgdGFyZ2V0RGVzY3JpcHRpb246ICdGaW5kIHNpZGUgYSAoQnJhdm9cdTIxOTJCZWFjb24pJyxcbiAgICAgIHRhcmdldFVuaXQ6ICdOTScsXG4gICAgICBleHBlY3RlZFZhbHVlOiBhUm91bmRlZCxcbiAgICAgIHByaW1hcnksXG4gICAgICB0cnVlU2l0ZUluZGV4OiAwLFxuICAgICAgZm9ybXVsYVRleHQ6ICdhID0gXHUyMjFBKGJcdTAwQjIgKyBjXHUwMEIyIFx1MjIxMiAyYmNcdTAwQjdjb3MgQSknLFxuICAgICAgc3Vic3RpdHV0ZWRUZXh0OiBgYSA9IFx1MjIxQSgke2J9XHUwMEIyICsgJHtjfVx1MDBCMiBcdTIyMTIgMigke2J9KSgke2N9KVx1MDBCN2NvcyAke0F9XHUwMEIwKWAsXG4gICAgICBzdGVwSGludFRleHQ6IGBhXHUwMEIyIFx1MjI0OCAke3JvdW5kMShhRXhhY3QgKiBhRXhhY3QpfSBcdTIxOTIgYSBcdTIyNDggJHthUm91bmRlZH0gTk1gLFxuICAgICAgd2luZCxcbiAgICAgIGd1aWRlVGl0bGU6IG1pc3Npb25JZCA9PT0gMSA/ICdNSVNTSU9OIDAxIFx1MDBCNyBTQVMgVFJJQU5HVUxBVElPTicgOiB1bmRlZmluZWQsXG4gICAgICBndWlkZVRleHQ6XG4gICAgICAgIG1pc3Npb25JZCA9PT0gMVxuICAgICAgICAgID8gJ1R3byBzaWRlcyAoYiwgYykgYW5kIHRoZWlyIGluY2x1ZGVkIGFuZ2xlIEEgYXJlIGtub3duIChTQVMpLiBTZWxlY3QgTGF3IG9mIENvc2luZXMsIGVudGVyIHNpZGUgYSAodXNlIFRyaWcgSGVscGVyIGlmIG5lZWRlZCksIGFuZCBjbGljayBEaXNwYXRjaCEnXG4gICAgICAgICAgOiB1bmRlZmluZWQsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChtb2RlID09PSAnU1NTJykge1xuICAgIC8vIEdlbmVyYXRlIHZhbGlkIG9ibGlxdWUgdHJpYW5nbGUgd2l0aCBjb21mb3J0YWJsZSB2aXN1YWwgcHJvcG9ydGlvbnNcbiAgICBjb25zdCBjID0gTWF0aC5yb3VuZCg3NCArIHJuZygpICogMjgpO1xuICAgIGNvbnN0IGIgPSBNYXRoLnJvdW5kKDU0ICsgcm5nKCkgKiAyOCk7XG4gICAgY29uc3QgdGFyZ2V0QSA9IE1hdGgucm91bmQoNDIgKyBybmcoKSAqIDU2KTtcbiAgICBjb25zdCBhID0gTWF0aC5yb3VuZChNYXRoLnNxcnQoYiAqIGIgKyBjICogYyAtIDIgKiBiICogYyAqIE1hdGguY29zKHRhcmdldEEgKiBERUcyUkFEKSkpO1xuICAgIGNvbnN0IGNvc0EgPSAoYiAqIGIgKyBjICogYyAtIGEgKiBhKSAvICgyICogYiAqIGMpO1xuICAgIGNvbnN0IGV4YWN0QSA9IE1hdGguYWNvcyhNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgY29zQSkpKSAqIFJBRDJERUc7XG4gICAgY29uc3Qgcm91bmRlZEEgPSByb3VuZDEoZXhhY3RBKTtcbiAgICBjb25zdCBwcmltYXJ5ID0gYnVpbGRTb2x1dGlvbkZyb21TaWRlc0FuZEEoYSwgYiwgYywgZXhhY3RBKTtcblxuICAgIHJldHVybiB7XG4gICAgICBpZDogbWlzc2lvbklkLFxuICAgICAgc2VjdG9yTmFtZSxcbiAgICAgIGNhc2VUeXBlOiAnU1NTJyxcbiAgICAgIHJlcXVpcmVkTGF3OiAnY29zaW5lcycsXG4gICAgICBpc0FtYmlndW91c1NTQTogZmFsc2UsXG4gICAgICByZXF1aXJlZFBsYW5lczogMSxcbiAgICAgIGJhc2VsaW5lVGlsdERlZyxcbiAgICAgIGtub3duczogW1xuICAgICAgICB7IHN5bWJvbDogJ2EnLCBsYWJlbDogJ0JyYXZvXHUyMTkyQmVhY29uJywgdmFsdWU6IGEsIHVuaXQ6ICdOTScgfSxcbiAgICAgICAgeyBzeW1ib2w6ICdiJywgbGFiZWw6ICdBbHBoYVx1MjE5MkJlYWNvbicsIHZhbHVlOiBiLCB1bml0OiAnTk0nIH0sXG4gICAgICAgIHsgc3ltYm9sOiAnYycsIGxhYmVsOiAnQWxwaGFcdTIxOTRCcmF2bycsIHZhbHVlOiBjLCB1bml0OiAnTk0nIH0sXG4gICAgICBdLFxuICAgICAgdGFyZ2V0U3ltYm9sOiAnQScsXG4gICAgICB0YXJnZXREZXNjcmlwdGlvbjogJ0ZpbmQgYW5nbGUgQSAoQWxwaGEgQmVhcmluZyknLFxuICAgICAgdGFyZ2V0VW5pdDogJ1x1MDBCMCcsXG4gICAgICBleHBlY3RlZFZhbHVlOiByb3VuZGVkQSxcbiAgICAgIHByaW1hcnksXG4gICAgICB0cnVlU2l0ZUluZGV4OiAwLFxuICAgICAgZm9ybXVsYVRleHQ6ICdBID0gYXJjY29zKChiXHUwMEIyICsgY1x1MDBCMiBcdTIyMTIgYVx1MDBCMikgLyAoMmJjKSknLFxuICAgICAgc3Vic3RpdHV0ZWRUZXh0OiBgY29zIEEgPSAoJHtifVx1MDBCMiArICR7Y31cdTAwQjIgXHUyMjEyICR7YX1cdTAwQjIpIC8gKDJcdTAwQjcke2J9XHUwMEI3JHtjfSlgLFxuICAgICAgc3RlcEhpbnRUZXh0OiBgY29zIEEgXHUyMjQ4ICR7Y29zQS50b0ZpeGVkKDMpfSBcdTIxOTIgQSBcdTIyNDggJHtyb3VuZGVkQX1cdTAwQjBgLFxuICAgICAgd2luZCxcbiAgICB9O1xuICB9XG5cbiAgaWYgKG1vZGUgPT09ICdBU0EnKSB7XG4gICAgY29uc3QgYyA9IG1pc3Npb25JZCA9PT0gMiA/IDkwIDogTWF0aC5yb3VuZCg3MiArIHJuZygpICogMzIpO1xuICAgIGNvbnN0IEEgPSBtaXNzaW9uSWQgPT09IDIgPyA0OCA6IE1hdGgucm91bmQoMzYgKyBybmcoKSAqIDMyKTtcbiAgICBjb25zdCBCID0gbWlzc2lvbklkID09PSAyID8gNjIgOiBNYXRoLnJvdW5kKDQyICsgcm5nKCkgKiAzMik7XG4gICAgY29uc3QgQyA9IDE4MCAtIEEgLSBCO1xuICAgIGNvbnN0IGJFeGFjdCA9IChjICogTWF0aC5zaW4oQiAqIERFRzJSQUQpKSAvIE1hdGguc2luKEMgKiBERUcyUkFEKTtcbiAgICBjb25zdCBhRXhhY3QgPSAoYyAqIE1hdGguc2luKEEgKiBERUcyUkFEKSkgLyBNYXRoLnNpbihDICogREVHMlJBRCk7XG4gICAgY29uc3QgYlJvdW5kZWQgPSByb3VuZDEoYkV4YWN0KTtcbiAgICBjb25zdCBwcmltYXJ5ID0gYnVpbGRTb2x1dGlvbkZyb21TaWRlc0FuZEEoYUV4YWN0LCBiRXhhY3QsIGMsIEEpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBtaXNzaW9uSWQsXG4gICAgICBzZWN0b3JOYW1lLFxuICAgICAgY2FzZVR5cGU6ICdBU0EnLFxuICAgICAgcmVxdWlyZWRMYXc6ICdzaW5lcycsXG4gICAgICBpc0FtYmlndW91c1NTQTogZmFsc2UsXG4gICAgICByZXF1aXJlZFBsYW5lczogMSxcbiAgICAgIGJhc2VsaW5lVGlsdERlZyxcbiAgICAgIGtub3duczogW1xuICAgICAgICB7IHN5bWJvbDogJ0EnLCBsYWJlbDogJ0FscGhhIEJlYXJpbmcnLCB2YWx1ZTogQSwgdW5pdDogJ1x1MDBCMCcgfSxcbiAgICAgICAgeyBzeW1ib2w6ICdjJywgbGFiZWw6ICdBbHBoYVx1MjE5NEJyYXZvJywgdmFsdWU6IGMsIHVuaXQ6ICdOTScgfSxcbiAgICAgICAgeyBzeW1ib2w6ICdCJywgbGFiZWw6ICdCcmF2byBCZWFyaW5nJywgdmFsdWU6IEIsIHVuaXQ6ICdcdTAwQjAnIH0sXG4gICAgICBdLFxuICAgICAgdGFyZ2V0U3ltYm9sOiAnYicsXG4gICAgICB0YXJnZXREZXNjcmlwdGlvbjogJ0ZpbmQgc2lkZSBiIChBbHBoYVx1MjE5MkJlYWNvbiknLFxuICAgICAgdGFyZ2V0VW5pdDogJ05NJyxcbiAgICAgIGV4cGVjdGVkVmFsdWU6IGJSb3VuZGVkLFxuICAgICAgcHJpbWFyeSxcbiAgICAgIHRydWVTaXRlSW5kZXg6IDAsXG4gICAgICBmb3JtdWxhVGV4dDogJ0MgPSAxODBcdTAwQjAgXHUyMjEyIEEgXHUyMjEyIEI7ICBiID0gY1x1MDBCN3NpbihCKSAvIHNpbihDKScsXG4gICAgICBzdWJzdGl0dXRlZFRleHQ6IGBDID0gJHtDfVx1MDBCMDsgIGIgPSAke2N9XHUwMEI3c2luKCR7Qn1cdTAwQjApIC8gc2luKCR7Q31cdTAwQjApYCxcbiAgICAgIHN0ZXBIaW50VGV4dDogYGIgXHUyMjQ4ICR7YlJvdW5kZWR9IE5NYCxcbiAgICAgIHdpbmQsXG4gICAgICBndWlkZVRpdGxlOiBtaXNzaW9uSWQgPT09IDIgPyAnTUlTU0lPTiAwMiBcdTAwQjcgQVNBIExBVyBPRiBTSU5FUycgOiB1bmRlZmluZWQsXG4gICAgICBndWlkZVRleHQ6XG4gICAgICAgIG1pc3Npb25JZCA9PT0gMlxuICAgICAgICAgID8gJ1R3byBhbmdsZXMgKEEsIEIpIGFuZCB0aGUgaW5jbHVkZWQgYmFzZWxpbmUgYyBhcmUga25vd24gKEFTQSkuIEZpcnN0IGZpbmQgQyA9IDE4MFx1MDBCMCBcdTIyMTIgQSBcdTIyMTIgQiwgdGhlbiBhcHBseSBMYXcgb2YgU2luZXMhJ1xuICAgICAgICAgIDogdW5kZWZpbmVkLFxuICAgIH07XG4gIH1cblxuICBpZiAobW9kZSA9PT0gJ0FBUycpIHtcbiAgICBjb25zdCBBID0gTWF0aC5yb3VuZCgzNiArIHJuZygpICogMzIpO1xuICAgIGNvbnN0IEIgPSBNYXRoLnJvdW5kKDQyICsgcm5nKCkgKiAzNCk7XG4gICAgY29uc3QgQyA9IDE4MCAtIEEgLSBCO1xuICAgIGNvbnN0IGEgPSBNYXRoLnJvdW5kKDU4ICsgcm5nKCkgKiAyNik7XG4gICAgY29uc3QgYkV4YWN0ID0gKGEgKiBNYXRoLnNpbihCICogREVHMlJBRCkpIC8gTWF0aC5zaW4oQSAqIERFRzJSQUQpO1xuICAgIGNvbnN0IGNFeGFjdCA9IChhICogTWF0aC5zaW4oQyAqIERFRzJSQUQpKSAvIE1hdGguc2luKEEgKiBERUcyUkFEKTtcbiAgICBjb25zdCBiUm91bmRlZCA9IHJvdW5kMShiRXhhY3QpO1xuICAgIGNvbnN0IHByaW1hcnkgPSBidWlsZFNvbHV0aW9uRnJvbVNpZGVzQW5kQShhLCBiRXhhY3QsIGNFeGFjdCwgQSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IG1pc3Npb25JZCxcbiAgICAgIHNlY3Rvck5hbWUsXG4gICAgICBjYXNlVHlwZTogJ0FBUycsXG4gICAgICByZXF1aXJlZExhdzogJ3NpbmVzJyxcbiAgICAgIGlzQW1iaWd1b3VzU1NBOiBmYWxzZSxcbiAgICAgIHJlcXVpcmVkUGxhbmVzOiAxLFxuICAgICAgYmFzZWxpbmVUaWx0RGVnLFxuICAgICAga25vd25zOiBbXG4gICAgICAgIHsgc3ltYm9sOiAnQScsIGxhYmVsOiAnQWxwaGEgQmVhcmluZycsIHZhbHVlOiBBLCB1bml0OiAnXHUwMEIwJyB9LFxuICAgICAgICB7IHN5bWJvbDogJ0InLCBsYWJlbDogJ0JyYXZvIEJlYXJpbmcnLCB2YWx1ZTogQiwgdW5pdDogJ1x1MDBCMCcgfSxcbiAgICAgICAgeyBzeW1ib2w6ICdhJywgbGFiZWw6ICdCcmF2b1x1MjE5MkJlYWNvbicsIHZhbHVlOiBhLCB1bml0OiAnTk0nIH0sXG4gICAgICBdLFxuICAgICAgdGFyZ2V0U3ltYm9sOiAnYicsXG4gICAgICB0YXJnZXREZXNjcmlwdGlvbjogJ0ZpbmQgc2lkZSBiIChBbHBoYVx1MjE5MkJlYWNvbiknLFxuICAgICAgdGFyZ2V0VW5pdDogJ05NJyxcbiAgICAgIGV4cGVjdGVkVmFsdWU6IGJSb3VuZGVkLFxuICAgICAgcHJpbWFyeSxcbiAgICAgIHRydWVTaXRlSW5kZXg6IDAsXG4gICAgICBmb3JtdWxhVGV4dDogJ2IgLyBzaW4oQikgPSBhIC8gc2luKEEpICBcdTIxRDIgIGIgPSBhXHUwMEI3c2luKEIpIC8gc2luKEEpJyxcbiAgICAgIHN1YnN0aXR1dGVkVGV4dDogYGIgPSAke2F9XHUwMEI3c2luKCR7Qn1cdTAwQjApIC8gc2luKCR7QX1cdTAwQjApYCxcbiAgICAgIHN0ZXBIaW50VGV4dDogYGIgXHUyMjQ4ICR7YlJvdW5kZWR9IE5NYCxcbiAgICAgIHdpbmQsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChtb2RlID09PSAnU1NBMicpIHtcbiAgICAvLyBBbWJpZ3VvdXMgMi1zb2x1dGlvbiBTU0E6IEEgPCA5MFx1MDBCMCBhbmQgaCA9IGMqc2luKEEpIDwgYSA8IGNcbiAgICBjb25zdCBBID0gbWlzc2lvbklkID09PSAzID8gMzQgOiBNYXRoLnJvdW5kKDI4ICsgcm5nKCkgKiAxOCk7IC8vIDI4Li40NiBkZWdcbiAgICBjb25zdCBjID0gbWlzc2lvbklkID09PSAzID8gOTYgOiBNYXRoLnJvdW5kKDg0ICsgcm5nKCkgKiAyNCk7XG4gICAgY29uc3QgaCA9IGMgKiBNYXRoLnNpbihBICogREVHMlJBRCk7XG4gICAgLy8gUGljayBhIGNsZWFubHkgYmV0d2VlbiBoICsgMTAgYW5kIGMgLSAxMCBzbyBib3RoIHRyaWFuZ2xlcyBhcmUgdmlzdWFsbHkgZGlzdGluY3RcbiAgICBjb25zdCBtaW5BID0gaCArIE1hdGgubWF4KDgsIChjIC0gaCkgKiAwLjI4KTtcbiAgICBjb25zdCBtYXhBID0gYyAtIE1hdGgubWF4KDgsIChjIC0gaCkgKiAwLjI1KTtcbiAgICBjb25zdCBhID0gbWlzc2lvbklkID09PSAzID8gNzIgOiBNYXRoLnJvdW5kKG1pbkEgKyBybmcoKSAqIE1hdGgubWF4KDQsIG1heEEgLSBtaW5BKSk7XG5cbiAgICBjb25zdCBzaW5DID0gKGMgKiBNYXRoLnNpbihBICogREVHMlJBRCkpIC8gYTtcbiAgICBjb25zdCBDMSA9IE1hdGguYXNpbihNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgc2luQykpKSAqIFJBRDJERUc7XG4gICAgY29uc3QgQzIgPSAxODAgLSBDMTtcbiAgICBjb25zdCBCMSA9IDE4MCAtIEEgLSBDMTtcbiAgICBjb25zdCBCMiA9IDE4MCAtIEEgLSBDMjtcbiAgICBjb25zdCBiMSA9IChhICogTWF0aC5zaW4oQjEgKiBERUcyUkFEKSkgLyBNYXRoLnNpbihBICogREVHMlJBRCk7XG4gICAgY29uc3QgYjIgPSAoYSAqIE1hdGguc2luKEIyICogREVHMlJBRCkpIC8gTWF0aC5zaW4oQSAqIERFRzJSQUQpO1xuXG4gICAgY29uc3QgcHJpbWFyeSA9IGJ1aWxkU29sdXRpb25Gcm9tU2lkZXNBbmRBKGEsIGIxLCBjLCBBKTtcbiAgICBjb25zdCBzZWNvbmRhcnkgPSBidWlsZFNvbHV0aW9uRnJvbVNpZGVzQW5kQShhLCBiMiwgYywgQSk7XG4gICAgY29uc3QgYzFSb3VuZGVkID0gcm91bmQxKEMxKTtcbiAgICBjb25zdCBjMlJvdW5kZWQgPSByb3VuZDEoQzIpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBtaXNzaW9uSWQsXG4gICAgICBzZWN0b3JOYW1lLFxuICAgICAgY2FzZVR5cGU6ICdTU0EnLFxuICAgICAgcmVxdWlyZWRMYXc6ICdzaW5lcycsXG4gICAgICBpc0FtYmlndW91c1NTQTogdHJ1ZSxcbiAgICAgIHJlcXVpcmVkUGxhbmVzOiAyLFxuICAgICAgYmFzZWxpbmVUaWx0RGVnLFxuICAgICAga25vd25zOiBbXG4gICAgICAgIHsgc3ltYm9sOiAnQScsIGxhYmVsOiAnQWxwaGEgQmVhcmluZycsIHZhbHVlOiBBLCB1bml0OiAnXHUwMEIwJyB9LFxuICAgICAgICB7IHN5bWJvbDogJ2MnLCBsYWJlbDogJ0FscGhhXHUyMTk0QnJhdm8nLCB2YWx1ZTogYywgdW5pdDogJ05NJyB9LFxuICAgICAgICB7IHN5bWJvbDogJ2EnLCBsYWJlbDogJ0JyYXZvIFJhbmdlJywgdmFsdWU6IGEsIHVuaXQ6ICdOTScgfSxcbiAgICAgIF0sXG4gICAgICB0YXJnZXRTeW1ib2w6ICdDXHUyMDgxJyxcbiAgICAgIHRhcmdldERlc2NyaXB0aW9uOiAnRmluZCBhY3V0ZSBhbmdsZSBDXHUyMDgxIChhdCBCZWFjb24pJyxcbiAgICAgIHRhcmdldFVuaXQ6ICdcdTAwQjAnLFxuICAgICAgZXhwZWN0ZWRWYWx1ZTogYzFSb3VuZGVkLFxuICAgICAgYWx0ZXJuYXRlRXhwZWN0ZWRWYWx1ZTogYzJSb3VuZGVkLFxuICAgICAgcHJpbWFyeSxcbiAgICAgIHNlY29uZGFyeSxcbiAgICAgIHRydWVTaXRlSW5kZXg6IHJuZygpIDwgMC41ID8gMCA6IDEsXG4gICAgICBzc2FBbHRpdHVkZUg6IHJvdW5kMShoKSxcbiAgICAgIGZvcm11bGFUZXh0OiAnc2luKEMpID0gY1x1MDBCN3NpbihBKSAvIGEgIHwgIENoZWNrIGggPSBjXHUwMEI3c2luKEEpIDwgYSA8IGMnLFxuICAgICAgc3Vic3RpdHV0ZWRUZXh0OiBgc2luKEMpID0gJHtjfVx1MDBCN3Npbigke0F9XHUwMEIwKSAvICR7YX0gXHUyMjQ4ICR7c2luQy50b0ZpeGVkKDMpfSAoaCBcdTIyNDggJHtyb3VuZDEoaCl9IE5NKWAsXG4gICAgICBzdGVwSGludFRleHQ6IGBDXHUyMDgxIFx1MjI0OCAke2MxUm91bmRlZH1cdTAwQjAgJiBDXHUyMDgyIFx1MjI0OCAke2MyUm91bmRlZH1cdTAwQjAgXHUyMTkyIDIgVkFMSUQgU0lURVMhYCxcbiAgICAgIHdpbmQsXG4gICAgICBndWlkZVRpdGxlOiBtaXNzaW9uSWQgPT09IDMgPyAnQUxFUlQgXHUwMEI3IEFNQklHVU9VUyBTU0EgQ0FTRSEnIDogdW5kZWZpbmVkLFxuICAgICAgZ3VpZGVUZXh0OlxuICAgICAgICBtaXNzaW9uSWQgPT09IDNcbiAgICAgICAgICA/IGBCcmF2bydzICR7YX0gTk0gcmFuZ2UgYXJjIGN1dHMgQWxwaGEncyBiZWFyaW5nIHJheSBUV0lDRSAoaD0ke3JvdW5kMShoKX0gPCBhPSR7YX0gPCBjPSR7Y30pLiBTb2x2ZSBDXHUyMDgxIHdpdGggTGF3IG9mIFNpbmVzIEFORCB0b2dnbGUgRFVBTCBESVNQQVRDSCB0byBzZWFyY2ggYm90aCBDXHUyMDgxIGFuZCBDXHUyMDgyIWBcbiAgICAgICAgICA6IHVuZGVmaW5lZCxcbiAgICB9O1xuICB9XG5cbiAgLy8gU1NBMTogVW5hbWJpZ3VvdXMgMS1zb2x1dGlvbiBTU0Egd2hlcmUgYSA+PSBjIChzbyBvbmx5IDEgaW50ZXJzZWN0aW9uIG9uIGZvcndhcmQgcmF5KVxuICBjb25zdCBBID0gTWF0aC5yb3VuZCgzMiArIHJuZygpICogMjQpO1xuICBjb25zdCBjID0gTWF0aC5yb3VuZCg2OCArIHJuZygpICogMTgpO1xuICBjb25zdCBhID0gTWF0aC5yb3VuZChjICsgMTIgKyBybmcoKSAqIDE4KTtcbiAgY29uc3QgaCA9IGMgKiBNYXRoLnNpbihBICogREVHMlJBRCk7XG4gIGNvbnN0IHNpbkMgPSAoYyAqIE1hdGguc2luKEEgKiBERUcyUkFEKSkgLyBhO1xuICBjb25zdCBDMSA9IE1hdGguYXNpbihNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgc2luQykpKSAqIFJBRDJERUc7XG4gIGNvbnN0IEIxID0gMTgwIC0gQSAtIEMxO1xuICBjb25zdCBiMSA9IChhICogTWF0aC5zaW4oQjEgKiBERUcyUkFEKSkgLyBNYXRoLnNpbihBICogREVHMlJBRCk7XG4gIGNvbnN0IHByaW1hcnkgPSBidWlsZFNvbHV0aW9uRnJvbVNpZGVzQW5kQShhLCBiMSwgYywgQSk7XG4gIGNvbnN0IGMxUm91bmRlZCA9IHJvdW5kMShDMSk7XG5cbiAgcmV0dXJuIHtcbiAgICBpZDogbWlzc2lvbklkLFxuICAgIHNlY3Rvck5hbWUsXG4gICAgY2FzZVR5cGU6ICdTU0EnLFxuICAgIHJlcXVpcmVkTGF3OiAnc2luZXMnLFxuICAgIGlzQW1iaWd1b3VzU1NBOiBmYWxzZSxcbiAgICByZXF1aXJlZFBsYW5lczogMSxcbiAgICBiYXNlbGluZVRpbHREZWcsXG4gICAga25vd25zOiBbXG4gICAgICB7IHN5bWJvbDogJ0EnLCBsYWJlbDogJ0FscGhhIEJlYXJpbmcnLCB2YWx1ZTogQSwgdW5pdDogJ1x1MDBCMCcgfSxcbiAgICAgIHsgc3ltYm9sOiAnYycsIGxhYmVsOiAnQWxwaGFcdTIxOTRCcmF2bycsIHZhbHVlOiBjLCB1bml0OiAnTk0nIH0sXG4gICAgICB7IHN5bWJvbDogJ2EnLCBsYWJlbDogJ0JyYXZvIFJhbmdlJywgdmFsdWU6IGEsIHVuaXQ6ICdOTScgfSxcbiAgICBdLFxuICAgIHRhcmdldFN5bWJvbDogJ0MnLFxuICAgIHRhcmdldERlc2NyaXB0aW9uOiAnRmluZCBhbmdsZSBDIChhdCBCZWFjb24pJyxcbiAgICB0YXJnZXRVbml0OiAnXHUwMEIwJyxcbiAgICBleHBlY3RlZFZhbHVlOiBjMVJvdW5kZWQsXG4gICAgcHJpbWFyeSxcbiAgICB0cnVlU2l0ZUluZGV4OiAwLFxuICAgIHNzYUFsdGl0dWRlSDogcm91bmQxKGgpLFxuICAgIGZvcm11bGFUZXh0OiAnc2luKEMpID0gY1x1MDBCN3NpbihBKSAvIGEgIHwgIENoZWNrIGlmIGEgXHUyMjY1IGMgKDEgc2l0ZSknLFxuICAgIHN1YnN0aXR1dGVkVGV4dDogYHNpbihDKSA9ICR7Y31cdTAwQjdzaW4oJHtBfVx1MDBCMCkgLyAke2F9IFx1MjI0OCAke3NpbkMudG9GaXhlZCgzKX0gKGEgXHUyMjY1IGMgXHUyMTkyIDEgc2l0ZSlgLFxuICAgIHN0ZXBIaW50VGV4dDogYEMgXHUyMjQ4ICR7YzFSb3VuZGVkfVx1MDBCMCAoYSBcdTIyNjUgYyBcdTIxRDIgMSBWYWxpZCBTaXRlKWAsXG4gICAgd2luZCxcbiAgICBndWlkZVRpdGxlOiBtaXNzaW9uSWQgPT09IDYgPyAnTUlTU0lPTiAwNiBcdTAwQjcgQ0hFQ0sgU1NBIEdFT01FVFJZJyA6IHVuZGVmaW5lZCxcbiAgICBndWlkZVRleHQ6XG4gICAgICBtaXNzaW9uSWQgPT09IDZcbiAgICAgICAgPyBgTm90IGV2ZXJ5IFNTQSBjYXNlIGhhcyB0d28gdHJpYW5nbGVzISBIZXJlIGEgKCR7YX0pIFx1MjI2NSBjICgke2N9KSwgc28gQnJhdm8ncyByYW5nZSByaW5nIG9ubHkgaGl0cyBBbHBoYSdzIHJheSBvbmNlLiBLZWVwIFNpbmdsZSBQbGFuZSBkaXNwYXRjaCFgXG4gICAgICAgIDogdW5kZWZpbmVkLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVEaXNwYXRjaChcbiAgbWlzc2lvbjogUmVzY3VlTWlzc2lvbixcbiAgc2VsZWN0ZWRMYXc6IFRyaWdMYXcgfCBudWxsLFxuICBlbnRlcmVkVmFsdWU6IG51bWJlcixcbiAgZGlzcGF0Y2hQbGFuZXM6IDEgfCAyLFxuICBmbGlnaHRMZXZlbDogRmxpZ2h0TGV2ZWxJZCxcbiAgc3RyZWFrOiBudW1iZXJcbik6IERpc3BhdGNoRXZhbHVhdGlvbiB7XG4gIGNvbnN0IGZsID0gRkxJR0hUX0xFVkVMU1tmbGlnaHRMZXZlbF07XG4gIGNvbnN0IGxhd0NvcnJlY3QgPSBzZWxlY3RlZExhdyA9PT0gbWlzc2lvbi5yZXF1aXJlZExhdztcbiAgY29uc3QgdG9sID0gMC41NTsgLy8gR2VuZXJvdXMgXHUwMEIxMC41IHRvbGVyYW5jZSBmb3IgMS1kZWNpbWFsIHJvdW5kaW5nXG4gIGNvbnN0IGRpZmZQcmltYXJ5ID0gTWF0aC5hYnMoZW50ZXJlZFZhbHVlIC0gbWlzc2lvbi5leHBlY3RlZFZhbHVlKTtcbiAgY29uc3QgZGlmZkFsdCA9XG4gICAgbWlzc2lvbi5hbHRlcm5hdGVFeHBlY3RlZFZhbHVlICE9PSB1bmRlZmluZWRcbiAgICAgID8gTWF0aC5hYnMoZW50ZXJlZFZhbHVlIC0gbWlzc2lvbi5hbHRlcm5hdGVFeHBlY3RlZFZhbHVlKVxuICAgICAgOiBJbmZpbml0eTtcbiAgY29uc3QgdmFsdWVDb3JyZWN0ID0gTnVtYmVyLmlzRmluaXRlKGVudGVyZWRWYWx1ZSkgJiYgKGRpZmZQcmltYXJ5IDw9IHRvbCB8fCBkaWZmQWx0IDw9IHRvbCk7XG4gIGNvbnN0IGRpc3BhdGNoQ291bnRDb3JyZWN0ID0gZGlzcGF0Y2hQbGFuZXMgPT09IG1pc3Npb24ucmVxdWlyZWRQbGFuZXM7XG5cbiAgaWYgKGxhd0NvcnJlY3QgJiYgdmFsdWVDb3JyZWN0ICYmIGRpc3BhdGNoQ291bnRDb3JyZWN0KSB7XG4gICAgY29uc3QgYmFzZVNjb3JlID0gbWlzc2lvbi5pc0FtYmlndW91c1NTQSA/IDI1MCA6IDE1MDtcbiAgICBjb25zdCBzdHJlYWtCb251cyA9IE1hdGgubWluKDE1MCwgc3RyZWFrICogMjUpO1xuICAgIGNvbnN0IGZsQm9udXMgPSBmbGlnaHRMZXZlbCA9PT0gJ2xvdycgPyAyMCA6IGZsaWdodExldmVsID09PSAnaGlnaCcgPyAzNSA6IDA7XG4gICAgY29uc3QgZnVlbFJlY292ZXJ5ID0gTWF0aC5yb3VuZCgxMiAvIGZsLmZ1ZWxNdWx0aXBsaWVyKTtcbiAgICByZXR1cm4ge1xuICAgICAgc3VjY2VzczogdHJ1ZSxcbiAgICAgIGxhd0NvcnJlY3QsXG4gICAgICB2YWx1ZUNvcnJlY3QsXG4gICAgICBkaXNwYXRjaENvdW50Q29ycmVjdCxcbiAgICAgIGZ1ZWxEZWx0YTogZnVlbFJlY292ZXJ5LFxuICAgICAgc2NvcmVEZWx0YTogYmFzZVNjb3JlICsgc3RyZWFrQm9udXMgKyBmbEJvbnVzLFxuICAgICAgaGVhZGxpbmU6IG1pc3Npb24uaXNBbWJpZ3VvdXNTU0FcbiAgICAgICAgPyAnRFVBTCBSRUxBWSBMT0NLRUQgXHUwMEI3IEFNQklHVUlUWSBDTEVBUkVEJ1xuICAgICAgICA6ICdCRUFDT04gUkVMQVkgRVNUQUJMSVNIRUQnLFxuICAgICAgZGV0YWlsOiBtaXNzaW9uLmlzQW1iaWd1b3VzU1NBXG4gICAgICAgID8gYEJvdGggU1NBIHNpdGVzIChDXHUyMDgxPSR7bWlzc2lvbi5leHBlY3RlZFZhbHVlfVx1MDBCMCwgQ1x1MjA4Mj0ke21pc3Npb24uYWx0ZXJuYXRlRXhwZWN0ZWRWYWx1ZX1cdTAwQjApIHN3ZXB0ISArJHtiYXNlU2NvcmUgKyBzdHJlYWtCb251cyArIGZsQm9udXN9IHB0cywgKyR7ZnVlbFJlY292ZXJ5fSUgZnVlbC5gXG4gICAgICAgIDogYEV4YWN0IGZpeCBjb25maXJtZWQgKCR7bWlzc2lvbi50YXJnZXRTeW1ib2x9ID0gJHttaXNzaW9uLmV4cGVjdGVkVmFsdWV9JHttaXNzaW9uLnRhcmdldFVuaXR9KS4gKyR7YmFzZVNjb3JlICsgc3RyZWFrQm9udXMgKyBmbEJvbnVzfSBwdHMsICske2Z1ZWxSZWNvdmVyeX0lIGZ1ZWwuYCxcbiAgICAgIGVudGVyZWRWYWx1ZSxcbiAgICAgIGV4cGVjdGVkVmFsdWU6IG1pc3Npb24uZXhwZWN0ZWRWYWx1ZSxcbiAgICAgIGRpc3BhdGNoUGxhbmVzLFxuICAgIH07XG4gIH1cblxuICAvLyBEaWFnbm9zdGljIGZhaWx1cmUgbWVzc2FnZXMgJiBmdWVsIHBlbmFsdHkgc2NhbGVkIGJ5IGZsaWdodCBsZXZlbFxuICBsZXQgYmFzZVBlbmFsdHkgPSAyMDtcbiAgY29uc3QgcmVhc29uczogc3RyaW5nW10gPSBbXTtcbiAgaWYgKCFsYXdDb3JyZWN0KSB7XG4gICAgYmFzZVBlbmFsdHkgKz0gNjtcbiAgICByZWFzb25zLnB1c2goXG4gICAgICBtaXNzaW9uLnJlcXVpcmVkTGF3ID09PSAnY29zaW5lcydcbiAgICAgICAgPyBgJHttaXNzaW9uLmNhc2VUeXBlfSByZXF1aXJlcyBMYXcgb2YgQ29zaW5lc2BcbiAgICAgICAgOiBgJHttaXNzaW9uLmNhc2VUeXBlfSByZXF1aXJlcyBMYXcgb2YgU2luZXNgXG4gICAgKTtcbiAgfVxuICBpZiAoIXZhbHVlQ29ycmVjdCkge1xuICAgIGJhc2VQZW5hbHR5ICs9IDY7XG4gICAgcmVhc29ucy5wdXNoKFxuICAgICAgYGZpeCBvZmYgdGFyZ2V0IChleHBlY3RlZCAke21pc3Npb24uZXhwZWN0ZWRWYWx1ZX0ke21pc3Npb24udGFyZ2V0VW5pdH0pYFxuICAgICk7XG4gIH1cbiAgaWYgKCFkaXNwYXRjaENvdW50Q29ycmVjdCkge1xuICAgIGJhc2VQZW5hbHR5ICs9IDg7XG4gICAgaWYgKG1pc3Npb24ucmVxdWlyZWRQbGFuZXMgPT09IDIpIHtcbiAgICAgIHJlYXNvbnMucHVzaCgnbWlzc2VkIDJuZCBTU0EgdHJpYW5nbGUgc2l0ZSBcdTIwMTQgZW5hYmxlIER1YWwgRGlzcGF0Y2gnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmVhc29ucy5wdXNoKCd1bm5lY2Vzc2FyeSAybmQgcGxhbmUgd2FzdGVkIGZ1ZWwgKG9ubHkgMSB2YWxpZCBzaXRlKScpO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGZ1ZWxMb3NzID0gLU1hdGgucm91bmQoYmFzZVBlbmFsdHkgKiBmbC5mdWVsTXVsdGlwbGllcik7XG4gIHJldHVybiB7XG4gICAgc3VjY2VzczogZmFsc2UsXG4gICAgbGF3Q29ycmVjdCxcbiAgICB2YWx1ZUNvcnJlY3QsXG4gICAgZGlzcGF0Y2hDb3VudENvcnJlY3QsXG4gICAgZnVlbERlbHRhOiBmdWVsTG9zcyxcbiAgICBzY29yZURlbHRhOiAwLFxuICAgIGhlYWRsaW5lOiAnU0VBUkNIIFZFQ1RPUiBNSVNTRUQgXHUwMEI3IEZVRUwgRFJBSU4nLFxuICAgIGRldGFpbDogYCR7cmVhc29ucy5qb2luKCc7ICcpfS4gKCR7ZnVlbExvc3N9JSBmdWVsIGF0ICR7ZmwuYWx0aXR1ZGVMYWJlbH0pYCxcbiAgICBlbnRlcmVkVmFsdWUsXG4gICAgZXhwZWN0ZWRWYWx1ZTogbWlzc2lvbi5leHBlY3RlZFZhbHVlLFxuICAgIGRpc3BhdGNoUGxhbmVzLFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFJhZGFyQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2J2cl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICAgIHZvaWQgdGhpcy5wcmVsb2FkKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9yYWRhcl9iZ20ubXAzJyB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIC8vIFJldHJ5IHNob3J0bHkgaWYgQkdNIGZpbmlzaGVzIGxvYWRpbmcganVzdCBhZnRlciBmaXJzdCBnZXN0dXJlXG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgICAgfVxuICAgICAgfSwgNjAwKTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHdpdGhDdHgoZm46IChjdHg6IEF1ZGlvQ29udGV4dCwgZGVzdDogR2Fpbk5vZGUsIG5vdzogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcbiAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdm9pZCBjdHgucmVzdW1lKCk7XG4gICAgfVxuICAgIGZuKGN0eCwgZGVzdCwgY3R4LmN1cnJlbnRUaW1lKTtcbiAgfVxuXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhDdHgoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkyMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg1MjAsIG5vdyArIDAuMDQ1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4wNTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVJhZGFyUGluZygpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhDdHgoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTMyMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMjgwLCBub3cgKyAwLjI4KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCBub3cgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIDAuMzIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4zNCk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5TG9ja0luKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aEN0eCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIFs2NjAsIDg4MF0uZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA1NTtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xMSk7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMTIpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5RGlzcGF0Y2hXaG9vc2goKTogdm9pZCB7XG4gICAgdGhpcy53aXRoQ3R4KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgLy8gRmlsdGVyZWQgbm9pc2Ugd2hvb3NoICsgdHVyYmluZSByaXNlXG4gICAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuNDIpO1xuICAgICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5zaW4oKGkgLyBidWZmZXJTaXplKSAqIE1hdGguUEkpO1xuICAgICAgfVxuICAgICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE2NTAsIG5vdyArIDAuMjIpO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDYwMCwgbm93ICsgMC40Mik7XG4gICAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuNjtcblxuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQyKTtcblxuICAgICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpLmNvbm5lY3QoZ2FpbikuY29ubmVjdChkZXN0KTtcbiAgICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gICAgICBub2lzZS5zdG9wKG5vdyArIDAuNDMpO1xuXG4gICAgICAvLyBUdXJiaW5lIHBpdGNoIGFjY2VudFxuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IG9nID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTkwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQyMCwgbm93ICsgMC4zNSk7XG4gICAgICBvZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDUsIG5vdyk7XG4gICAgICBvZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzYpO1xuICAgICAgb3NjLmNvbm5lY3Qob2cpLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMzgpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheVJlbGF5Q2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoQ3R4KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA4NTtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIHQpO1xuICAgICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzUpO1xuICAgICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjM2KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUZ1ZWxXYXJuKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aEN0eCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIFswLCAwLjE2XS5mb3JFYWNoKChvZmZzZXQpID0+IHtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIG9mZnNldDtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzEwLCB0KTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAsIHQgKyAwLjA2KTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIHQpO1xuICAgICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTMpO1xuICAgICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjE0KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBEaXNwYXRjaEV2YWx1YXRpb24sXG4gIEZsaWdodExldmVsSWQsXG4gIEdhbWVTY3JlZW4sXG4gIFJlc2N1ZU1pc3Npb24sXG4gIFRyaWdMYXcsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEZMSUdIVF9MRVZFTFMgfSBmcm9tICcuLi9tYXRoL3RyaWFuZ3VsYXRpb24nO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvbkZsaWdodExldmVsQ2hhbmdlOiAoZmw6IEZsaWdodExldmVsSWQpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25EaXNwYXRjaDogKGxhdzogVHJpZ0xhdyB8IG51bGwsIHZhbHVlOiBudW1iZXIsIHBsYW5lczogMSB8IDIpID0+IHZvaWQ7XG4gIG9uVWlDbGljazogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIHNlbGVjdGVkTGF3OiBUcmlnTGF3IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGlzcGF0Y2hQbGFuZXM6IDEgfCAyID0gMTtcbiAgcHJpdmF0ZSBjdXJyZW50TWlzc2lvbjogUmVzY3VlTWlzc2lvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENhY2hlZCBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZFdvcmtzcGFjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd29ya3NwYWNlJykhO1xuICBwcml2YXRlIHRpdGxlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgaGVscE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlbHAtbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1tb2RhbCcpITtcblxuICBwcml2YXRlIGVsTWlzc2lvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbicpITtcbiAgcHJpdmF0ZSBlbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBlbEZ1ZWxQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZ1ZWwtcGN0JykhO1xuICBwcml2YXRlIGVsRnVlbEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZ1ZWwtZmlsbCcpITtcbiAgcHJpdmF0ZSBlbFdpbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdpbmQnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIGVsU2VjdG9yTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWN0b3ItbmFtZScpITtcbiAgcHJpdmF0ZSBlbENhc2VCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWJhZGdlJykhO1xuICBwcml2YXRlIGVsS25vd25zR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdrbm93bnMtZ3JpZCcpITtcbiAgcHJpdmF0ZSBlbFRhcmdldERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWRlc2MnKSE7XG4gIHByaXZhdGUgZWxUYXJnZXRTeW1ib2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LXN5bWJvbCcpITtcbiAgcHJpdmF0ZSBlbEFuc3dlclVuaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5zd2VyLXVuaXQnKSE7XG4gIHByaXZhdGUgZWxBbnN3ZXJJbnB1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbnN3ZXItaW5wdXQnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGVsU3NhSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzc2EtY2hlY2staGludCcpITtcblxuICBwcml2YXRlIGJ0bkxhd0Nvc2luZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxhdy1jb3NpbmVzJykhO1xuICBwcml2YXRlIGJ0bkxhd1NpbmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXctc2luZXMnKSE7XG4gIHByaXZhdGUgYnRuRGlzcFNpbmdsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzcC1zaW5nbGUnKSE7XG4gIHByaXZhdGUgYnRuRGlzcER1YWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpc3AtZHVhbCcpITtcbiAgcHJpdmF0ZSBidG5EaXNwYXRjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzcGF0Y2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsVHJpZ0hlbHBlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmlnLWhlbHBlcicpITtcbiAgcHJpdmF0ZSBlbEhlbHBlckZvcm11bGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVscGVyLWZvcm11bGEnKSE7XG4gIHByaXZhdGUgZWxIZWxwZXJTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVscGVyLXN1YnN0aXR1dGVkJykhO1xuICBwcml2YXRlIGVsSGVscGVyUmVzdWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlbHBlci1yZXN1bHQnKSE7XG5cbiAgcHJpdmF0ZSBlbEd1aWRlQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBlbEd1aWRlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtdGl0bGUnKSE7XG4gIHByaXZhdGUgZWxHdWlkZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtdGV4dCcpITtcblxuICBwcml2YXRlIGVsVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdG9hc3QnKSE7XG4gIHByaXZhdGUgZWxUb2FzdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LXRpdGxlJykhO1xuICBwcml2YXRlIGVsVG9hc3RCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJvZHknKSE7XG5cbiAgcHJpdmF0ZSBlbEdvU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2NvcmUnKSE7XG4gIHByaXZhdGUgZWxHb1JlbGF5cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1yZWxheXMnKSE7XG4gIHByaXZhdGUgZWxHb0Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYmVzdCcpITtcbiAgcHJpdmF0ZSBlbEdvU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zdW1tYXJ5JykhO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC1nYW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtaGVscCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmVsR3VpZGVCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBGbGlnaHQgTGV2ZWwgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZmwtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZsID0gYnRuLmRhdGFzZXQuZmwgYXMgRmxpZ2h0TGV2ZWxJZDtcbiAgICAgICAgaWYgKCFmbCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zZXRGbGlnaHRMZXZlbFVpKGZsKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25GbGlnaHRMZXZlbENoYW5nZShmbCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIExhdyBTZWxlY3Rpb25cbiAgICB0aGlzLmJ0bkxhd0Nvc2luZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2VsZWN0TGF3KCdjb3NpbmVzJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5MYXdTaW5lcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5zZWxlY3RMYXcoJ3NpbmVzJyk7XG4gICAgfSk7XG5cbiAgICAvLyBEaXNwYXRjaCBDb3VudFxuICAgIHRoaXMuYnRuRGlzcFNpbmdsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5zZWxlY3REaXNwYXRjaCgxKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkRpc3BEdWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLnNlbGVjdERpc3BhdGNoKDIpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RlcHBlcnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0ZXAtbWludXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIGNvbnN0IGN1ciA9IHBhcnNlRmxvYXQodGhpcy5lbEFuc3dlcklucHV0LnZhbHVlKTtcbiAgICAgIGNvbnN0IG5leHQgPSBOdW1iZXIuaXNGaW5pdGUoY3VyKSA/IE1hdGgubWF4KDAsIE1hdGgucm91bmQoKGN1ciAtIDEpICogMTApIC8gMTApIDogMDtcbiAgICAgIHRoaXMuZWxBbnN3ZXJJbnB1dC52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0ZXAtcGx1cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVWlDbGljaygpO1xuICAgICAgY29uc3QgY3VyID0gcGFyc2VGbG9hdCh0aGlzLmVsQW5zd2VySW5wdXQudmFsdWUpO1xuICAgICAgY29uc3QgbmV4dCA9IE51bWJlci5pc0Zpbml0ZShjdXIpID8gTWF0aC5yb3VuZCgoY3VyICsgMSkgKiAxMCkgLyAxMCA6IDE7XG4gICAgICB0aGlzLmVsQW5zd2VySW5wdXQudmFsdWUgPSBTdHJpbmcobmV4dCk7XG4gICAgfSk7XG5cbiAgICAvLyBUcmlnIGhlbHBlciBkcmF3ZXJcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvZ2dsZS1oZWxwZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZWxUcmlnSGVscGVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYWxjLWhpbnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVpQ2xpY2soKTtcbiAgICAgIGlmICghdGhpcy5jdXJyZW50TWlzc2lvbikgcmV0dXJuO1xuICAgICAgdGhpcy5lbEhlbHBlclJlc3VsdC50ZXh0Q29udGVudCA9IHRoaXMuY3VycmVudE1pc3Npb24uc3RlcEhpbnRUZXh0O1xuICAgIH0pO1xuXG4gICAgLy8gRW50ZXIga2V5IHN1Ym1pdHMgZnJvbSBudW1lcmljIGZpZWxkXG4gICAgdGhpcy5lbEFuc3dlcklucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi5rZXkgPT09ICdFbnRlcicgJiYgIXRoaXMuYnRuRGlzcGF0Y2guZGlzYWJsZWQpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyRGlzcGF0Y2goKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGlzcGF0Y2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnRyaWdnZXJEaXNwYXRjaCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRGlzcGF0Y2goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYnRuRGlzcGF0Y2guZGlzYWJsZWQpIHJldHVybjtcbiAgICBjb25zdCByYXcgPSBwYXJzZUZsb2F0KHRoaXMuZWxBbnN3ZXJJbnB1dC52YWx1ZSk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25EaXNwYXRjaCh0aGlzLnNlbGVjdGVkTGF3LCByYXcsIHRoaXMuZGlzcGF0Y2hQbGFuZXMpO1xuICB9XG5cbiAgc2VsZWN0TGF3KGxhdzogVHJpZ0xhdyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkTGF3ID0gbGF3O1xuICAgIHRoaXMuYnRuTGF3Q29zaW5lcy5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGxhdyA9PT0gJ2Nvc2luZXMnKTtcbiAgICB0aGlzLmJ0bkxhd1NpbmVzLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgbGF3ID09PSAnc2luZXMnKTtcbiAgfVxuXG4gIHNlbGVjdERpc3BhdGNoKHBsYW5lczogMSB8IDIpOiB2b2lkIHtcbiAgICB0aGlzLmRpc3BhdGNoUGxhbmVzID0gcGxhbmVzO1xuICAgIHRoaXMuYnRuRGlzcFNpbmdsZS5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIHBsYW5lcyA9PT0gMSk7XG4gICAgdGhpcy5idG5EaXNwRHVhbC5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZC1hbWJlcicsIHBsYW5lcyA9PT0gMik7XG4gICAgdGhpcy5idG5EaXNwYXRjaC50ZXh0Q29udGVudCA9XG4gICAgICBwbGFuZXMgPT09IDIgPyAnRElTUEFUQ0ggMiBQTEFORVMgKERVQUwpJyA6ICdESVNQQVRDSCBTRUFSQ0ggUExBTkUnO1xuICB9XG5cbiAgc2V0RmxpZ2h0TGV2ZWxVaShmbDogRmxpZ2h0TGV2ZWxJZCk6IHZvaWQge1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZmwtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuZmwgPT09IGZsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZU11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgdGhpcy5idG5NdXRlLnN0eWxlLmJvcmRlckNvbG9yID0gbXV0ZWQgPyAncmdiYSgyNTUsNzcsOTAsMC42KScgOiAnJztcbiAgfVxuXG4gIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmdhbWVvdmVyTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcbiAgICBjb25zdCBwbGF5aW5nID0gc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXBsYXlpbmcpO1xuICAgIHRoaXMuaHVkV29ya3NwYWNlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFwbGF5aW5nKTtcbiAgICBpZiAoIXBsYXlpbmcpIHtcbiAgICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbFRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZVN0YXRzKG1pc3Npb25OdW06IG51bWJlciwgc2NvcmU6IG51bWJlciwgZnVlbDogbnVtYmVyLCB3aW5kTGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZWxNaXNzaW9uLnRleHRDb250ZW50ID0gU3RyaW5nKG1pc3Npb25OdW0pLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgdGhpcy5lbFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgICBjb25zdCBjbGFtcGVkRnVlbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZChmdWVsKSkpO1xuICAgIHRoaXMuZWxGdWVsUGN0LnRleHRDb250ZW50ID0gYCR7Y2xhbXBlZEZ1ZWx9JWA7XG4gICAgdGhpcy5lbEZ1ZWxGaWxsLnN0eWxlLndpZHRoID0gYCR7Y2xhbXBlZEZ1ZWx9JWA7XG4gICAgdGhpcy5lbEZ1ZWxGaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm4nLCAnY3JpdCcpO1xuICAgIGlmIChjbGFtcGVkRnVlbCA8PSAyNSkge1xuICAgICAgdGhpcy5lbEZ1ZWxGaWxsLmNsYXNzTGlzdC5hZGQoJ2NyaXQnKTtcbiAgICAgIHRoaXMuZWxGdWVsUGN0LnN0eWxlLmNvbG9yID0gJyNmZjRkNWEnO1xuICAgIH0gZWxzZSBpZiAoY2xhbXBlZEZ1ZWwgPD0gNTApIHtcbiAgICAgIHRoaXMuZWxGdWVsRmlsbC5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgICB0aGlzLmVsRnVlbFBjdC5zdHlsZS5jb2xvciA9ICcjZmZiODMwJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEZ1ZWxQY3Quc3R5bGUuY29sb3IgPSAnIzM0ZjViMic7XG4gICAgfVxuICAgIHRoaXMuZWxXaW5kLnRleHRDb250ZW50ID0gd2luZExhYmVsO1xuICB9XG5cbiAgbG9hZE1pc3Npb24obWlzc2lvbjogUmVzY3VlTWlzc2lvbik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE1pc3Npb24gPSBtaXNzaW9uO1xuICAgIHRoaXMuZWxTZWN0b3JOYW1lLnRleHRDb250ZW50ID0gbWlzc2lvbi5zZWN0b3JOYW1lO1xuICAgIHRoaXMuZWxDYXNlQmFkZ2UudGV4dENvbnRlbnQgPSBtaXNzaW9uLmNhc2VUeXBlO1xuICAgIHRoaXMuZWxDYXNlQmFkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnc3NhJywgbWlzc2lvbi5jYXNlVHlwZSA9PT0gJ1NTQScpO1xuXG4gICAgdGhpcy5lbEtub3duc0dyaWQuaW5uZXJIVE1MID0gbWlzc2lvbi5rbm93bnNcbiAgICAgIC5tYXAoXG4gICAgICAgIChrKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJrbm93bi1jaGlwXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJrLWxibFwiPiR7ay5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJrLXZhbFwiPiR7ay5zeW1ib2x9PSR7ay52YWx1ZX0ke2sudW5pdH08L3NwYW4+XG4gICAgICAgIDwvZGl2PmBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMuZWxUYXJnZXREZXNjLnRleHRDb250ZW50ID0gbWlzc2lvbi50YXJnZXREZXNjcmlwdGlvbjtcbiAgICB0aGlzLmVsVGFyZ2V0U3ltYm9sLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi50YXJnZXRTeW1ib2x9ID0gP2A7XG4gICAgdGhpcy5lbEFuc3dlclVuaXQudGV4dENvbnRlbnQgPSBtaXNzaW9uLnRhcmdldFVuaXQ7XG4gICAgdGhpcy5lbEFuc3dlcklucHV0LnZhbHVlID0gJyc7XG4gICAgdGhpcy5lbEFuc3dlcklucHV0LnBsYWNlaG9sZGVyID0gbWlzc2lvbi50YXJnZXRVbml0ID09PSAnXHUwMEIwJyA/ICdkZWcnIDogJ05NJztcblxuICAgIC8vIFJlc2V0IHNlbGVjdGlvbnMgY2xlYW5seSBwZXIgbWlzc2lvblxuICAgIHRoaXMuc2VsZWN0TGF3KG51bGwpO1xuICAgIHRoaXMuc2VsZWN0RGlzcGF0Y2goMSk7XG4gICAgdGhpcy5zZXREaXNwYXRjaEVuYWJsZWQodHJ1ZSk7XG5cbiAgICAvLyBTU0EgaGludCBpbmRpY2F0b3JcbiAgICBpZiAobWlzc2lvbi5jYXNlVHlwZSA9PT0gJ1NTQScgJiYgbWlzc2lvbi5zc2FBbHRpdHVkZUggIT09IHVuZGVmaW5lZCkge1xuICAgICAgdGhpcy5lbFNzYUhpbnQudGV4dENvbnRlbnQgPSBgaCA9IGNcdTAwQjdzaW5BIFx1MjI0OCAke21pc3Npb24uc3NhQWx0aXR1ZGVIfSBOTWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxTc2FIaW50LnRleHRDb250ZW50ID0gJyc7XG4gICAgfVxuXG4gICAgLy8gVHJpZyBIZWxwZXIgY29udGVudHNcbiAgICB0aGlzLmVsVHJpZ0hlbHBlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsSGVscGVyRm9ybXVsYS50ZXh0Q29udGVudCA9IG1pc3Npb24uZm9ybXVsYVRleHQ7XG4gICAgdGhpcy5lbEhlbHBlclN1Yi50ZXh0Q29udGVudCA9IG1pc3Npb24uc3Vic3RpdHV0ZWRUZXh0O1xuICAgIHRoaXMuZWxIZWxwZXJSZXN1bHQudGV4dENvbnRlbnQgPSAnJztcblxuICAgIC8vIE1pc3Npb24gZ3VpZGFuY2UgYmFubmVyIChmb3IgZWFybHkgbWlzc2lvbnMpXG4gICAgaWYgKG1pc3Npb24uZ3VpZGVUaXRsZSAmJiBtaXNzaW9uLmd1aWRlVGV4dCkge1xuICAgICAgdGhpcy5lbEd1aWRlVGl0bGUudGV4dENvbnRlbnQgPSBtaXNzaW9uLmd1aWRlVGl0bGU7XG4gICAgICB0aGlzLmVsR3VpZGVUZXh0LnRleHRDb250ZW50ID0gbWlzc2lvbi5ndWlkZVRleHQ7XG4gICAgICB0aGlzLmVsR3VpZGVCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxHdWlkZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBzZXREaXNwYXRjaEVuYWJsZWQoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuRGlzcGF0Y2guZGlzYWJsZWQgPSAhZW5hYmxlZDtcbiAgfVxuXG4gIHNob3dFdmFsdWF0aW9uVG9hc3QoZXZhbFJlczogRGlzcGF0Y2hFdmFsdWF0aW9uKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2Vycm9yJywgJ3dhcm4nKTtcbiAgICBpZiAoIWV2YWxSZXMuc3VjY2Vzcykge1xuICAgICAgdGhpcy5lbFRvYXN0LmNsYXNzTGlzdC5hZGQoJ2Vycm9yJyk7XG4gICAgfVxuICAgIHRoaXMuZWxUb2FzdFRpdGxlLnRleHRDb250ZW50ID0gZXZhbFJlcy5oZWFkbGluZTtcbiAgICB0aGlzLmVsVG9hc3RCb2R5LnRleHRDb250ZW50ID0gZXZhbFJlcy5kZXRhaWw7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5lbFRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCA0NTAwKTtcbiAgfVxuXG4gIHNob3dHYW1lT3ZlcihzY29yZTogbnVtYmVyLCByZWxheXM6IG51bWJlciwgaGlnaFNjb3JlOiBudW1iZXIsIGZsaWdodExldmVsOiBGbGlnaHRMZXZlbElkKTogdm9pZCB7XG4gICAgdGhpcy5lbEdvU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc2NvcmUpO1xuICAgIHRoaXMuZWxHb1JlbGF5cy50ZXh0Q29udGVudCA9IFN0cmluZyhyZWxheXMpO1xuICAgIHRoaXMuZWxHb0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoaGlnaFNjb3JlKTtcbiAgICBjb25zdCBmbCA9IEZMSUdIVF9MRVZFTFNbZmxpZ2h0TGV2ZWxdO1xuICAgIHRoaXMuZWxHb1N1bW1hcnkudGV4dENvbnRlbnQgPSBgRXN0YWJsaXNoZWQgJHtyZWxheXN9IHNlY3VyZSBkaXN0cmVzcyAke3JlbGF5cyA9PT0gMSA/ICdyZWxheScgOiAncmVsYXlzJ30gb3BlcmF0aW5nIGF0ICR7ZmwuYWx0aXR1ZGVMYWJlbH0uYDtcbiAgICB0aGlzLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgfVxuXG4gIGdldFNvbHZlclBhbmVsV2lkdGgoKTogbnVtYmVyIHtcbiAgICBjb25zdCBwYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzb2x2ZXItcGFuZWwnKTtcbiAgICBpZiAoIXBhbmVsIHx8IHRoaXMuaHVkV29ya3NwYWNlLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybiAwO1xuICAgIHJldHVybiBwYW5lbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS53aWR0aDtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxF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LEtBQUssTUFBTSxLQUFLLGFBQWEsQ0FBQyxHQUFHLE9BQU8sS0FBSyxLQUFLLFlBQVksQ0FBQztBQUFBLFFBQ2xFLEdBQUcsS0FBSyxNQUFNLEtBQUssYUFBYSxDQUFDLEdBQUcsT0FBTyxLQUFLLEtBQUssWUFBWSxDQUFDO0FBQUEsTUFDcEU7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FENS9CQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJO0FBQ0YsWUFBTSxTQUFTLE1BQU07QUFBQSxJQUN2QixRQUFRO0FBQUEsSUFFUjtBQUVBLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFDLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUN6QixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxVQUFVO0FBQUEsSUFDcEI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiYyIsICJBIiwgInByaW1hcnkiLCAiYSIsICJoIiwgInNpbkMiLCAiQzEiLCAiQjEiLCAiYjEiLCAiYzFSb3VuZGVkIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
