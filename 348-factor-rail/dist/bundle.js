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

  // ../tmp/pf-build-phaser-shim-8HNIvo/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8HNIvo/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/PlayScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/game/contracts.ts
  var CONTRACTS = [
    {
      id: "c01_cargo_speed",
      code: "FRT-01",
      title: "Runway Approach Speed",
      sector: "AEROSPACE OPS",
      brief: "Convert cargo jet ground speed from kilometers per hour to meters per second.",
      startRate: {
        num: { value: 72, units: { km: 1 }, displayValue: "72" },
        den: { value: 1, units: { hr: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { m: 1 }, den: { s: 1 } },
      railSlots: 2,
      tiles: [
        {
          id: "t1_km_m",
          num: { value: 1, units: { km: 1 } },
          den: { value: 1e3, units: { m: 1 } },
          flipped: false,
          // Needs flip to 1000 m / 1 km
          tag: "dist"
        },
        {
          id: "t2_hr_s",
          num: { value: 1, units: { hr: 1 } },
          den: { value: 3600, units: { s: 1 } },
          flipped: false,
          // Already oriented!
          tag: "time"
        }
      ],
      precision: 2,
      parMoves: 3
    },
    {
      id: "c02_fuel_tariff",
      code: "FRT-02",
      title: "Port Fuel Tariff",
      sector: "MARITIME LOGISTICS",
      brief: "Convert marine diesel pricing from dollars per gallon to cents per liter.",
      startRate: {
        num: { value: 3.8, units: { $: 1 }, displayValue: "3.80" },
        den: { value: 1, units: { gal: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { cents: 1 }, den: { L: 1 } },
      railSlots: 2,
      tiles: [
        {
          id: "t1_usd_cents",
          num: { value: 100, units: { cents: 1 } },
          den: { value: 1, units: { $: 1 } },
          flipped: true,
          // Starts upside down -> needs flip
          tag: "curr"
        },
        {
          id: "t2_gal_l",
          num: { value: 1, units: { gal: 1 } },
          den: { value: 3.8, units: { L: 1 } },
          flipped: true,
          // Starts upside down -> needs flip
          tag: "vol"
        }
      ],
      precision: 1,
      parMoves: 4
    },
    {
      id: "c03_express_rail",
      code: "FRT-03",
      title: "Maglev Freight Corridor",
      sector: "INTERMODAL RAIL",
      brief: "Convert freight train velocity from miles per hour to feet per second.",
      startRate: {
        num: { value: 60, units: { mi: 1 }, displayValue: "60" },
        den: { value: 1, units: { hr: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { ft: 1 }, den: { s: 1 } },
      railSlots: 2,
      tiles: [
        {
          id: "t1_mi_ft",
          num: { value: 1, units: { mi: 1 } },
          den: { value: 5280, units: { ft: 1 } },
          flipped: false,
          tag: "dist"
        },
        {
          id: "t2_hr_s",
          num: { value: 3600, units: { s: 1 } },
          den: { value: 1, units: { hr: 1 } },
          flipped: false,
          tag: "time"
        }
      ],
      precision: 1,
      parMoves: 4
    },
    {
      id: "c04_conveyor_flow",
      code: "FRT-04",
      title: "Bulk Grain Conveyor",
      sector: "HUB AUTOMATION",
      brief: "Chain 3 steps to convert belt throughput from metric tons per hour to grams per second.",
      startRate: {
        num: { value: 3.6, units: { t: 1 }, displayValue: "3.6" },
        den: { value: 1, units: { hr: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { g: 1 }, den: { s: 1 } },
      railSlots: 3,
      tiles: [
        {
          id: "t1_t_kg",
          num: { value: 1e3, units: { kg: 1 } },
          den: { value: 1, units: { t: 1 } },
          flipped: false,
          tag: "mass"
        },
        {
          id: "t2_kg_g",
          num: { value: 1, units: { kg: 1 } },
          den: { value: 1e3, units: { g: 1 } },
          flipped: false,
          tag: "mass"
        },
        {
          id: "t3_hr_s",
          num: { value: 3600, units: { s: 1 } },
          den: { value: 1, units: { hr: 1 } },
          flipped: false,
          tag: "time"
        }
      ],
      precision: 0,
      parMoves: 5
    },
    {
      id: "c05_coolant_pump",
      code: "FRT-05",
      title: "Cryo-Propellant Flow",
      sector: "ORBITAL LAUNCH",
      brief: "Convert rocket cryo-pump flow from gallons per minute to milliliters per second.",
      startRate: {
        num: { value: 15, units: { gal: 1 }, displayValue: "15" },
        den: { value: 1, units: { min: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { mL: 1 }, den: { s: 1 } },
      railSlots: 3,
      tiles: [
        {
          id: "t1_gal_l",
          num: { value: 1, units: { gal: 1 } },
          den: { value: 3.8, units: { L: 1 } },
          flipped: false,
          tag: "vol"
        },
        {
          id: "t2_l_ml",
          num: { value: 1e3, units: { mL: 1 } },
          den: { value: 1, units: { L: 1 } },
          flipped: true,
          tag: "vol"
        },
        {
          id: "t3_min_s",
          num: { value: 1, units: { min: 1 } },
          den: { value: 60, units: { s: 1 } },
          flipped: false,
          tag: "time"
        },
        {
          id: "t4_distractor",
          num: { value: 60, units: { min: 1 } },
          den: { value: 1, units: { hr: 1 } },
          flipped: false,
          tag: "time",
          distractor: true
        }
      ],
      precision: 0,
      parMoves: 5
    },
    {
      id: "c06_hull_pressure",
      code: "FRT-06",
      title: "Cargo Bay Floor Load",
      sector: "STRUCTURAL ENG",
      brief: "Convert deck load rating from pounds per square foot to kilograms per square meter.",
      startRate: {
        num: { value: 44, units: { lb: 1 }, displayValue: "44" },
        den: { value: 1, units: { ft: 2 }, displayValue: "1" }
      },
      targetUnits: { num: { kg: 1 }, den: { m: 2 } },
      railSlots: 3,
      tiles: [
        {
          id: "t1_lb_kg",
          num: { value: 2.2, units: { lb: 1 } },
          den: { value: 1, units: { kg: 1 } },
          flipped: false,
          tag: "mass"
        },
        {
          id: "t2_ft_m_a",
          num: { value: 3.28, units: { ft: 1 } },
          den: { value: 1, units: { m: 1 } },
          flipped: true,
          tag: "dist"
        },
        {
          id: "t3_ft_m_b",
          num: { value: 3.28, units: { ft: 1 } },
          den: { value: 1, units: { m: 1 } },
          flipped: false,
          tag: "dist"
        }
      ],
      precision: 1,
      parMoves: 5
    },
    {
      id: "c07_air_freight_rate",
      code: "FRT-07",
      title: "Transatlantic Air Freight",
      sector: "GLOBAL CUSTOMS",
      brief: "Convert shipping tariff from euros per kilogram to US dollars per pound (watch the distractor).",
      startRate: {
        num: { value: 22, units: { EUR: 1 }, displayValue: "22" },
        den: { value: 1, units: { kg: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { USD: 1 }, den: { lb: 1 } },
      railSlots: 2,
      tiles: [
        {
          id: "t1_eur_usd",
          num: { value: 1, units: { EUR: 1 } },
          den: { value: 1.1, units: { USD: 1 } },
          flipped: false,
          tag: "curr"
        },
        {
          id: "t2_kg_lb",
          num: { value: 2.2, units: { lb: 1 } },
          den: { value: 1, units: { kg: 1 } },
          flipped: false,
          tag: "mass"
        },
        {
          id: "t3_distractor",
          num: { value: 1e3, units: { g: 1 } },
          den: { value: 1, units: { kg: 1 } },
          flipped: false,
          tag: "mass",
          distractor: true
        }
      ],
      precision: 2,
      parMoves: 4
    },
    {
      id: "c08_orbital_telemetry",
      code: "FRT-08",
      title: "Orbital Booster Velocity",
      sector: "AEROSPACE OPS",
      brief: "Chain 4 steps to convert launch velocity from miles per hour to centimeters per second.",
      startRate: {
        num: { value: 90, units: { mi: 1 }, displayValue: "90" },
        den: { value: 1, units: { hr: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { cm: 1 }, den: { s: 1 } },
      railSlots: 4,
      tiles: [
        {
          id: "t1_mi_km",
          num: { value: 1, units: { mi: 1 } },
          den: { value: 1.6, units: { km: 1 } },
          flipped: false,
          tag: "dist"
        },
        {
          id: "t2_km_m",
          num: { value: 1e3, units: { m: 1 } },
          den: { value: 1, units: { km: 1 } },
          flipped: false,
          tag: "dist"
        },
        {
          id: "t3_m_cm",
          num: { value: 1, units: { m: 1 } },
          den: { value: 100, units: { cm: 1 } },
          flipped: false,
          tag: "dist"
        },
        {
          id: "t4_hr_s",
          num: { value: 3600, units: { s: 1 } },
          den: { value: 1, units: { hr: 1 } },
          flipped: false,
          tag: "time"
        }
      ],
      precision: 0,
      parMoves: 7
    },
    {
      id: "c09_solar_burn_cost",
      code: "FRT-09",
      title: "Jet Fuel Burn Cost",
      sector: "FLEET FINANCE",
      brief: "Convert hourly fuel spend from dollars per hour to cents per second across 3 tiles.",
      startRate: {
        num: { value: 1800, units: { $: 1 }, displayValue: "1800" },
        den: { value: 1, units: { hr: 1 }, displayValue: "1" }
      },
      targetUnits: { num: { cents: 1 }, den: { s: 1 } },
      railSlots: 3,
      tiles: [
        {
          id: "t1_usd_c",
          num: { value: 1, units: { $: 1 } },
          den: { value: 100, units: { cents: 1 } },
          flipped: false,
          tag: "curr"
        },
        {
          id: "t2_hr_min",
          num: { value: 60, units: { min: 1 } },
          den: { value: 1, units: { hr: 1 } },
          flipped: false,
          tag: "time"
        },
        {
          id: "t3_min_s",
          num: { value: 1, units: { min: 1 } },
          den: { value: 60, units: { s: 1 } },
          flipped: false,
          tag: "time"
        },
        {
          id: "t4_dist",
          num: { value: 24, units: { hr: 1 } },
          den: { value: 1, units: { day: 1 } },
          flipped: false,
          tag: "time",
          distractor: true
        }
      ],
      precision: 1,
      parMoves: 5
    },
    {
      id: "c10_deep_space_flux",
      code: "FRT-10",
      title: "Deep-Space Payload Density",
      sector: "CHIEF SPECIALIST",
      brief: "Master 4-step conversion: grams per square centimeter to kilograms per square meter.",
      startRate: {
        num: { value: 25, units: { g: 1 }, displayValue: "25" },
        den: { value: 1, units: { cm: 2 }, displayValue: "1" }
      },
      targetUnits: { num: { kg: 1 }, den: { m: 2 } },
      railSlots: 3,
      tiles: [
        {
          id: "t1_g_kg",
          num: { value: 1e3, units: { g: 1 } },
          den: { value: 1, units: { kg: 1 } },
          flipped: false,
          tag: "mass"
        },
        {
          id: "t2_cm_m_a",
          num: { value: 1, units: { m: 1 } },
          den: { value: 100, units: { cm: 1 } },
          flipped: false,
          tag: "dist"
        },
        {
          id: "t3_cm_m_b",
          num: { value: 100, units: { cm: 1 } },
          den: { value: 1, units: { m: 1 } },
          flipped: false,
          tag: "dist"
        },
        {
          id: "t4_distractor",
          num: { value: 1e3, units: { mm: 1 } },
          den: { value: 1, units: { m: 1 } },
          flipped: false,
          tag: "dist",
          distractor: true
        }
      ],
      precision: 0,
      parMoves: 5
    }
  ];

  // src/game/mathEngine.ts
  var SUPERSCRIPTS = {
    2: "\xB2",
    3: "\xB3",
    4: "\u2074",
    5: "\u2075"
  };
  function getEffectiveNum(tile) {
    return tile.flipped ? tile.den : tile.num;
  }
  function getEffectiveDen(tile) {
    return tile.flipped ? tile.num : tile.den;
  }
  function cloneUnits(units) {
    const out = {};
    for (const [k, v] of Object.entries(units)) {
      if (v > 0) out[k] = v;
    }
    return out;
  }
  function formatUnitMap(units) {
    const entries = Object.entries(units).filter(([, p]) => p > 0);
    if (entries.length === 0) return "1";
    return entries.map(([u, p]) => p === 1 ? u : `${u}${SUPERSCRIPTS[p] ?? `^${p}`}`).join(" \xB7 ");
  }
  function formatCompoundUnit(num, den) {
    const numEntries = Object.entries(num).filter(([, p]) => p > 0);
    const denEntries = Object.entries(den).filter(([, p]) => p > 0);
    const numStr = numEntries.length === 0 ? "1" : numEntries.map(([u, p]) => p === 1 ? u : `${u}${SUPERSCRIPTS[p] ?? `^${p}`}`).join("\xB7");
    if (denEntries.length === 0) return numStr;
    const denParts = denEntries.map(
      ([u, p]) => p === 1 ? u : `${u}${SUPERSCRIPTS[p] ?? `^${p}`}`
    );
    const denStr = denParts.length > 1 ? `(${denParts.join("\xB7")})` : denParts[0];
    return `${numStr} / ${denStr}`;
  }
  function formatTermText(term) {
    const valStr = term.displayValue !== void 0 ? term.displayValue : formatCompactNumber(term.value);
    const unitStr = formatUnitMap(term.units);
    if (unitStr === "1") return valStr;
    return `${valStr} ${unitStr}`;
  }
  function formatCompactNumber(n) {
    if (!Number.isFinite(n)) return "0";
    if (Math.abs(n) >= 1e4 && Number.isInteger(n)) {
      return n.toLocaleString("en-US");
    }
    const rounded = Math.round(n * 1e4) / 1e4;
    return String(rounded);
  }
  function formatFinalValue(value, precision, prefix) {
    const factor = Math.pow(10, precision);
    const rounded = Math.round(value * factor) / factor;
    const str = precision === 0 ? Math.round(rounded).toLocaleString("en-US") : rounded.toFixed(precision).replace(/\.?0+$/, (m) => m.startsWith(".") ? "" : m);
    return prefix ? `${prefix}${str}` : str;
  }
  function unitsEqual(a, b) {
    const aKeys = Object.keys(a).filter((k) => (a[k] ?? 0) > 0);
    const bKeys = Object.keys(b).filter((k) => (b[k] ?? 0) > 0);
    if (aKeys.length !== bKeys.length) return false;
    for (const k of aKeys) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }
  function evaluateChain(contract, allTiles) {
    const placed = allTiles.filter((t) => t.slotIndex !== null).sort((a, b) => a.slotIndex - b.slotIndex).map((tile) => ({ slotIndex: tile.slotIndex, tile }));
    const chainTerms = [
      { num: contract.startRate.num, den: contract.startRate.den },
      ...placed.map((p) => ({
        num: getEffectiveNum(p.tile),
        den: getEffectiveDen(p.tile)
      }))
    ];
    const remNumPerNode = chainTerms.map((t) => cloneUnits(t.num.units));
    const remDenPerNode = chainTerms.map((t) => cloneUnits(t.den.units));
    const cancelledUnits = chainTerms.map(() => ({
      num: {},
      den: {}
    }));
    const cancellations = [];
    const mismatches = [];
    let numericValue = contract.startRate.num.value / contract.startRate.den.value;
    for (let i = 1; i < chainTerms.length; i++) {
      const term = chainTerms[i];
      numericValue *= term.num.value / term.den.value;
      let cancelledWithPrevious = false;
      for (const unit of Object.keys(remDenPerNode[i])) {
        while ((remDenPerNode[i][unit] ?? 0) > 0) {
          let matchedPrev = -1;
          for (let prev = i - 1; prev >= 0; prev--) {
            if ((remNumPerNode[prev][unit] ?? 0) > 0) {
              matchedPrev = prev;
              break;
            }
          }
          if (matchedPrev === -1) break;
          remNumPerNode[matchedPrev][unit]--;
          remDenPerNode[i][unit]--;
          cancelledUnits[matchedPrev].num[unit] = (cancelledUnits[matchedPrev].num[unit] ?? 0) + 1;
          cancelledUnits[i].den[unit] = (cancelledUnits[i].den[unit] ?? 0) + 1;
          cancellations.push({
            fromChainIdx: matchedPrev,
            fromSide: "num",
            toChainIdx: i,
            toSide: "den",
            unit,
            adjacent: matchedPrev === i - 1
          });
          cancelledWithPrevious = true;
        }
      }
      for (const unit of Object.keys(remNumPerNode[i])) {
        while ((remNumPerNode[i][unit] ?? 0) > 0) {
          let matchedPrev = -1;
          for (let prev = i - 1; prev >= 0; prev--) {
            if ((remDenPerNode[prev][unit] ?? 0) > 0) {
              matchedPrev = prev;
              break;
            }
          }
          if (matchedPrev === -1) break;
          remDenPerNode[matchedPrev][unit]--;
          remNumPerNode[i][unit]--;
          cancelledUnits[matchedPrev].den[unit] = (cancelledUnits[matchedPrev].den[unit] ?? 0) + 1;
          cancelledUnits[i].num[unit] = (cancelledUnits[i].num[unit] ?? 0) + 1;
          cancellations.push({
            fromChainIdx: matchedPrev,
            fromSide: "den",
            toChainIdx: i,
            toSide: "num",
            unit,
            adjacent: matchedPrev === i - 1
          });
          cancelledWithPrevious = true;
        }
      }
      const cumNum = {};
      const cumDen = {};
      for (let k = 0; k <= i; k++) {
        for (const [u, p] of Object.entries(remNumPerNode[k])) {
          if (p > 0) cumNum[u] = (cumNum[u] ?? 0) + p;
        }
        for (const [u, p] of Object.entries(remDenPerNode[k])) {
          if (p > 0) cumDen[u] = (cumDen[u] ?? 0) + p;
        }
      }
      let stackedUnit = null;
      for (const u of Object.keys(remNumPerNode[i])) {
        if ((remNumPerNode[i][u] ?? 0) > 0) {
          const targetPow = contract.targetUnits.num[u] ?? 0;
          const prevHas = (cumNum[u] ?? 0) > remNumPerNode[i][u];
          if (prevHas && (cumNum[u] ?? 0) > targetPow) {
            stackedUnit = u;
            break;
          }
        }
      }
      if (!stackedUnit) {
        for (const u of Object.keys(remDenPerNode[i])) {
          if ((remDenPerNode[i][u] ?? 0) > 0) {
            const targetPow = contract.targetUnits.den[u] ?? 0;
            const prevHas = (cumDen[u] ?? 0) > remDenPerNode[i][u];
            if (prevHas && (cumDen[u] ?? 0) > targetPow) {
              stackedUnit = u;
              break;
            }
          }
        }
      }
      if (stackedUnit) {
        mismatches.push({
          slotIndex: placed[i - 1].slotIndex,
          chainIdx: i,
          reason: "same_side_stack",
          unit: stackedUnit,
          mangledUnitStr: formatCompoundUnit(cumNum, cumDen)
        });
      } else if (!cancelledWithPrevious) {
        const prevNumTotal = {};
        const prevDenTotal = {};
        for (let k = 0; k < i; k++) {
          for (const [u, p] of Object.entries(remNumPerNode[k])) {
            if (p > 0) prevNumTotal[u] = (prevNumTotal[u] ?? 0) + p;
          }
          for (const [u, p] of Object.entries(remDenPerNode[k])) {
            if (p > 0) prevDenTotal[u] = (prevDenTotal[u] ?? 0) + p;
          }
        }
        let flipUnit = null;
        for (const u of Object.keys(term.num.units)) {
          if ((prevNumTotal[u] ?? 0) > 0) {
            flipUnit = u;
            break;
          }
        }
        if (!flipUnit) {
          for (const u of Object.keys(term.den.units)) {
            if ((prevDenTotal[u] ?? 0) > 0) {
              flipUnit = u;
              break;
            }
          }
        }
        if (flipUnit) {
          mismatches.push({
            slotIndex: placed[i - 1].slotIndex,
            chainIdx: i,
            reason: "same_side_stack",
            unit: flipUnit,
            mangledUnitStr: formatCompoundUnit(cumNum, cumDen)
          });
        }
      }
    }
    const remainingNum = {};
    const remainingDen = {};
    for (let k = 0; k < chainTerms.length; k++) {
      for (const [u, p] of Object.entries(remNumPerNode[k])) {
        if (p > 0) remainingNum[u] = (remainingNum[u] ?? 0) + p;
      }
      for (const [u, p] of Object.entries(remDenPerNode[k])) {
        if (p > 0) remainingDen[u] = (remainingDen[u] ?? 0) + p;
      }
    }
    const resultingUnitStr = formatCompoundUnit(remainingNum, remainingDen);
    const isComplete = placed.length > 0 && mismatches.length === 0 && unitsEqual(remainingNum, contract.targetUnits.num) && unitsEqual(remainingDen, contract.targetUnits.den);
    return {
      placed,
      cancellations,
      cancelledUnits,
      remainingNum,
      remainingDen,
      resultingUnitStr,
      numericValue,
      mismatches,
      isComplete
    };
  }
  function computeHint(contract, allTiles, evaluation) {
    if (evaluation.isComplete) return null;
    if (evaluation.mismatches.length > 0) {
      const mm = evaluation.mismatches[0];
      const placedEntry = evaluation.placed.find((p) => p.slotIndex === mm.slotIndex);
      if (placedEntry) {
        if (placedEntry.tile.distractor) {
          return {
            type: "remove_from_rail",
            tileId: placedEntry.tile.id,
            unitToCancel: mm.unit,
            message: `Remove extraneous tile in Slot ${mm.slotIndex + 1} (${mm.unit} not needed).`
          };
        }
        return {
          type: "flip_on_rail",
          tileId: placedEntry.tile.id,
          unitToCancel: mm.unit,
          message: `Flip tile in Slot ${mm.slotIndex + 1} so "${mm.unit}" cancels diagonally!`
        };
      }
    }
    const placedDistractor = evaluation.placed.find((p) => p.tile.distractor);
    if (placedDistractor) {
      return {
        type: "remove_from_rail",
        tileId: placedDistractor.tile.id,
        unitToCancel: Object.keys(placedDistractor.tile.num.units)[0] ?? "",
        message: `Tile in Slot ${placedDistractor.slotIndex + 1} is a distractor \u2014 return it to tray.`
      };
    }
    const unwantedNumUnits = Object.keys(evaluation.remainingNum).filter(
      (u) => (evaluation.remainingNum[u] ?? 0) > (contract.targetUnits.num[u] ?? 0)
    );
    const unwantedDenUnits = Object.keys(evaluation.remainingDen).filter(
      (u) => (evaluation.remainingDen[u] ?? 0) > (contract.targetUnits.den[u] ?? 0)
    );
    const occupiedSlots = new Set(evaluation.placed.map((p) => p.slotIndex));
    let firstEmptySlot = 0;
    while (occupiedSlots.has(firstEmptySlot) && firstEmptySlot < contract.railSlots) {
      firstEmptySlot++;
    }
    const trayTiles = allTiles.filter((t) => t.slotIndex === null && !t.distractor);
    for (const unit of unwantedNumUnits) {
      for (const tile of trayTiles) {
        const effNum = getEffectiveNum(tile);
        const effDen = getEffectiveDen(tile);
        if ((effDen.units[unit] ?? 0) > 0) {
          return {
            type: "place_from_tray",
            tileId: tile.id,
            targetSlot: firstEmptySlot,
            needsFlip: false,
            unitToCancel: unit,
            message: `Snap a tile with "${unit}" in the denominator to cancel top "${unit}".`
          };
        }
        if ((effNum.units[unit] ?? 0) > 0) {
          return {
            type: "place_from_tray",
            tileId: tile.id,
            targetSlot: firstEmptySlot,
            needsFlip: true,
            unitToCancel: unit,
            message: `Flip & snap the "${unit}" tile so "${unit}" sits on the bottom to cancel!`
          };
        }
      }
    }
    for (const unit of unwantedDenUnits) {
      for (const tile of trayTiles) {
        const effNum = getEffectiveNum(tile);
        const effDen = getEffectiveDen(tile);
        if ((effNum.units[unit] ?? 0) > 0) {
          return {
            type: "place_from_tray",
            tileId: tile.id,
            targetSlot: firstEmptySlot,
            needsFlip: false,
            unitToCancel: unit,
            message: `Snap a tile with "${unit}" in the numerator to cancel bottom "${unit}".`
          };
        }
        if ((effDen.units[unit] ?? 0) > 0) {
          return {
            type: "place_from_tray",
            tileId: tile.id,
            targetSlot: firstEmptySlot,
            needsFlip: true,
            unitToCancel: unit,
            message: `Flip & snap the "${unit}" tile so "${unit}" sits on top to cancel!`
          };
        }
      }
    }
    return null;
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

  // src/game/sfx.ts
  var FactorAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "factor_rail_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        try {
          await this.manager.load({ bgm: "assets/audio/bgm_blueprint.mp3" });
        } catch {
        }
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        try {
          this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
        } catch {
        }
      }
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    /** Crisp magnetic rail snap */
    playSnap() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.055);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
      const ping = ctx.createOscillator();
      const pGain = ctx.createGain();
      ping.type = "sine";
      ping.frequency.setValueAtTime(1180, now + 0.01);
      pGain.gain.setValueAtTime(0.14, now + 0.01);
      pGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      ping.connect(pGain).connect(out);
      ping.start(now + 0.01);
      ping.stop(now + 0.095);
    }
    /** Mechanical tile flip latch */
    playFlip() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.065);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.085);
      const tick = ctx.createOscillator();
      const tGain = ctx.createGain();
      tick.type = "square";
      tick.frequency.setValueAtTime(920, now + 0.05);
      tGain.gain.setValueAtTime(0.06, now + 0.05);
      tGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      tick.connect(tGain).connect(out);
      tick.start(now + 0.05);
      tick.stop(now + 0.08);
    }
    /** Satisfying diagonal unit-cancellation laser-slash chime */
    playCancel(comboIndex = 0) {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const scale = [523.25, 659.25, 783.99, 1046.5, 1174.66];
      const baseFreq = scale[Math.min(comboIndex, scale.length - 1)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.14);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.28);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.29);
      const sh = ctx.createOscillator();
      const shGain = ctx.createGain();
      sh.type = "triangle";
      sh.frequency.setValueAtTime(baseFreq * 2, now + 0.02);
      shGain.gain.setValueAtTime(0.11, now + 0.02);
      shGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      sh.connect(shGain).connect(out);
      sh.start(now + 0.02);
      sh.stop(now + 0.23);
    }
    /** Bright red mismatch buzz + metallic clank */
    playMismatch() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "sawtooth";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(145, now);
      osc1.frequency.linearRampToValueAtTime(118, now + 0.18);
      osc2.frequency.setValueAtTime(158, now);
      osc2.frequency.linearRampToValueAtTime(124, now + 0.18);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(620, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain).connect(out);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.23);
      osc2.stop(now + 0.23);
    }
    /** Heavy hydraulic green VERIFIED seal stamp + triumphant chord */
    playStamp() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const tGain = ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(160, now);
      thud.frequency.exponentialRampToValueAtTime(48, now + 0.14);
      tGain.gain.setValueAtTime(0.45, now);
      tGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      thud.connect(tGain).connect(out);
      thud.start(now);
      thud.stop(now + 0.19);
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const start = now + 0.05 + idx * 0.045;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.16, start);
        g.gain.exponentialRampToValueAtTime(1e-3, start + 0.55);
        osc.connect(g).connect(out);
        osc.start(start);
        osc.stop(start + 0.56);
      });
    }
    /** Soft blueprint sonar hint ping */
    playHint() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.25);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.26);
    }
    /** Subtle UI micro-switch click */
    playClick() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.035);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  };

  // src/game/storage.ts
  var SAVE_KEY = "factor_rail_progress_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    completedIds: [],
    currentContractIdx: 0,
    totalScore: 0,
    bestScores: {},
    hintsUsedTotal: 0,
    perksUnlocked: {
      autoOrientPreview: false,
      extraHintCharge: false
    }
  };
  async function loadProgress(totalContracts) {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_PROGRESS);
    }
    const idx = Number.isFinite(raw.currentContractIdx) ? Math.max(0, Math.min(totalContracts - 1, Math.floor(raw.currentContractIdx))) : 0;
    const completedIds = Array.isArray(raw.completedIds) ? raw.completedIds.filter((x) => typeof x === "string") : [];
    const totalScore = Number.isFinite(raw.totalScore) ? Math.max(0, Math.floor(raw.totalScore)) : 0;
    const bestScores = {};
    if (raw.bestScores && typeof raw.bestScores === "object") {
      for (const [k, v] of Object.entries(raw.bestScores)) {
        if (Number.isFinite(v)) bestScores[k] = Math.max(0, Math.floor(v));
      }
    }
    const hintsUsedTotal = Number.isFinite(raw.hintsUsedTotal) ? Math.max(0, Math.floor(raw.hintsUsedTotal)) : 0;
    return {
      schemaVersion: 1,
      completedIds,
      currentContractIdx: idx,
      totalScore,
      bestScores,
      hintsUsedTotal,
      perksUnlocked: {
        autoOrientPreview: completedIds.length >= 3 || Boolean(raw.perksUnlocked?.autoOrientPreview),
        extraHintCharge: completedIds.length >= 5 || Boolean(raw.perksUnlocked?.extraHintCharge)
      }
    };
  }
  async function saveProgress(progress) {
    await saveState(SAVE_KEY, progress);
  }
  function bindProgressAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({ [SAVE_KEY]: getSnapshot() }),
      { intervalMs: 12e3 }
    );
  }

  // src/scenes/PlayScene.ts
  var TAG_COLORS = {
    dist: 3718648,
    time: 16096779,
    mass: 10980346,
    curr: 3462041,
    vol: 2282478,
    area: 16020150
  };
  var METAL_PLATE_BODY = { w: 270, h: 225 };
  var LOCKED_PLATE_BODY = { w: 247, h: 345 };
  var PlayScene = class extends import_phaser.default.Scene {
    audio;
    progress = structuredClone(DEFAULT_PROGRESS);
    unsubAutoSave = null;
    screen = "title";
    contractIndex = 0;
    contract = CONTRACTS[0];
    tiles = [];
    evaluation;
    moves = 0;
    hintsRemaining = 3;
    activeHint = null;
    selectedTileId = null;
    prevCancelCount = 0;
    prevMismatchCount = 0;
    contractCompletedThisRun = false;
    pulseTime = 0;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    tileW = 148;
    tileH = 124;
    railY = 278;
    trayY = 530;
    // Background & Layers
    bgImage;
    gridOverlay;
    railTrackGfx;
    railPulseGfx;
    slashGfx;
    // Rail Anchor & Output Terminal
    startContainer;
    startPlate;
    startNumText;
    startDenText;
    startBarGfx;
    startBadgeText;
    targetContainer;
    targetBgGfx;
    targetHeaderText;
    targetUnitText;
    liveOutputLabel;
    liveOutputValue;
    operatorTexts = [];
    slots = [];
    tileVisuals = /* @__PURE__ */ new Map();
    // HUD & Banners
    hudContainer;
    hudBg;
    contractCodeText;
    contractTitleText;
    contractBriefText;
    progressPillText;
    scoreText;
    perkBadgeText;
    hintBannerContainer;
    hintBannerBg;
    hintBannerText;
    // Action Buttons
    actionBarContainer;
    hintBtnLabel;
    muteBtnLabel;
    contractsBtn;
    muteBtn;
    hintBtn;
    clearBtn;
    // Tray Frame
    trayGfx;
    trayLabel;
    // Seal Stamp & Completion Overlay
    sealSprite;
    completePanel;
    completeBg;
    completeTitle;
    completeResult;
    completeStats;
    nextContractBtn;
    nextBtnLabel;
    // Contract Selector Modal
    drawerContainer;
    drawerOpen = false;
    // Title Overlay
    titleContainer;
    titleBg;
    titleStartBtn;
    // Spark particle texture
    sparkEmitter;
    // Bound handlers for clean shutdown
    onResizeBound;
    onKeyDownBound;
    constructor() {
      super({ key: "PlayScene" });
    }
    preload() {
      this.load.image("blueprint_bg", "assets/backgrounds/blueprint_bg.png");
      this.load.image("rail_tile_metal", "assets/sprites/rail_tile_metal.png");
      this.load.image("rail_tile_locked", "assets/sprites/rail_tile_locked.png");
      this.load.image("verified_seal", "assets/sprites/verified_seal.png");
    }
    create() {
      this.audio = new FactorAudio();
      this.screen = "title";
      this.drawerOpen = false;
      this.contractCompletedThisRun = false;
      this.tileVisuals.clear();
      this.slots = [];
      this.operatorTexts = [];
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      if (!this.textures.exists("spark_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(6, 6, 6);
        g.generateTexture("spark_dot", 12, 12);
        g.destroy();
      }
      this.buildBackground();
      this.buildRailInfrastructure();
      this.buildHudAndActions();
      this.buildCompletionOverlay();
      this.buildContractDrawer();
      this.buildTitleOverlay();
      this.sparkEmitter = this.add.particles(0, 0, "spark_dot", {
        speed: { min: 60, max: 210 },
        scale: { start: 0.75, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 420,
        blendMode: "ADD",
        emitting: false
      });
      this.sparkEmitter.setDepth(85);
      this.loadContract(0, false);
      this.layoutAll();
      void loadProgress(CONTRACTS.length).then((saved) => {
        this.progress = saved;
        if (this.screen === "title" && saved.currentContractIdx !== this.contractIndex) {
          this.loadContract(saved.currentContractIdx, false);
          this.layoutAll();
        } else {
          this.updateHudTexts();
        }
        this.unsubAutoSave = bindProgressAutoSave(() => this.progress);
      });
      this.onResizeBound = (gameSize) => {
        this.viewW = Math.max(320, gameSize.width);
        this.viewH = Math.max(320, gameSize.height);
        this.layoutAll();
      };
      this.scale.on("resize", this.onResizeBound);
      this.onKeyDownBound = (ev) => this.handleKeyDown(ev);
      window.addEventListener("keydown", this.onKeyDownBound);
      this.input.on("dragstart", (_pointer, go) => {
        if (this.screen !== "playing" || this.contractCompletedThisRun || this.drawerOpen) return;
        const tileId = go.getData("tileId");
        if (!tileId) return;
        const tv = this.tileVisuals.get(tileId);
        if (!tv || tv.isFlipping) return;
        tv.isDragging = true;
        this.selectedTileId = tileId;
        tv.container.setDepth(70);
        this.tweens.add({ targets: tv.container, scale: 1.06, duration: 90, ease: "Quad.easeOut" });
      });
      this.input.on(
        "drag",
        (_pointer, go, dragX, dragY) => {
          if (this.screen !== "playing" || this.contractCompletedThisRun || this.drawerOpen) return;
          const tileId = go.getData("tileId");
          if (!tileId) return;
          const tv = this.tileVisuals.get(tileId);
          if (!tv || !tv.isDragging) return;
          tv.container.setPosition(dragX, dragY);
          this.drawSlotHighlights(dragX, dragY);
        }
      );
      this.input.on("dragend", (_pointer, go) => {
        const tileId = go.getData("tileId");
        if (!tileId) return;
        const tv = this.tileVisuals.get(tileId);
        if (!tv) return;
        const wasDragging = tv.isDragging;
        tv.isDragging = false;
        this.tweens.add({ targets: tv.container, scale: 1, duration: 100, ease: "Quad.easeOut" });
        this.drawSlotHighlights(-999, -999);
        if (!wasDragging || this.screen !== "playing" || this.contractCompletedThisRun) {
          this.snapTileVisualToHome(tv);
          return;
        }
        this.handleTileDrop(tv);
      });
      this.registerWindowHandle();
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.onKeyDownBound) window.removeEventListener("keydown", this.onKeyDownBound);
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.pulseTime += dt;
      this.drawRailPulse();
      this.updateWindowState();
    }
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "blueprint_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.gridOverlay = this.add.graphics().setDepth(2);
      this.railTrackGfx = this.add.graphics().setDepth(5);
      this.railPulseGfx = this.add.graphics().setDepth(6);
      this.trayGfx = this.add.graphics().setDepth(5);
      this.trayLabel = this.add.text(0, 0, "CONVERSION TOOLBOX  \xB7  TAP OR DRAG TO RAIL", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        color: "#7dd3fc",
        letterSpacing: 1.5
      }).setOrigin(0.5, 0.5).setDepth(8);
      this.slashGfx = this.add.graphics().setDepth(45);
    }
    buildRailInfrastructure() {
      this.startContainer = this.add.container(0, 0).setDepth(20);
      this.startPlate = this.add.image(0, 0, "rail_tile_locked").setOrigin(0.5, 0.5);
      this.startBadgeText = this.add.text(0, -48, "START RATE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "10px",
        color: "#fbbf24",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.startNumText = this.add.text(0, -18, "72 km", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "20px",
        color: "#fef3c7",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.startBarGfx = this.add.graphics();
      this.startDenText = this.add.text(0, 22, "1 hr", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "20px",
        color: "#fde68a",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.startContainer.add([
        this.startPlate,
        this.startBadgeText,
        this.startNumText,
        this.startBarGfx,
        this.startDenText
      ]);
      this.targetContainer = this.add.container(0, 0).setDepth(20);
      this.targetBgGfx = this.add.graphics();
      this.targetHeaderText = this.add.text(0, -44, "TARGET UNIT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        color: "#38bdf8",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.targetUnitText = this.add.text(0, -18, "m / s", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "22px",
        color: "#f0f9ff",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.liveOutputLabel = this.add.text(0, 12, "CURRENT OUTPUT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "10px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5);
      this.liveOutputValue = this.add.text(0, 34, "72 km / hr", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#cbd5e1",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.targetContainer.add([
        this.targetBgGfx,
        this.targetHeaderText,
        this.targetUnitText,
        this.liveOutputLabel,
        this.liveOutputValue
      ]);
    }
    buildHudAndActions() {
      this.hudContainer = this.add.container(0, 0).setDepth(60);
      this.hudBg = this.add.graphics();
      this.contractCodeText = this.add.text(0, 0, "FRT-01", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#0a1628",
        backgroundColor: "#38bdf8",
        padding: { left: 8, right: 8, top: 3, bottom: 3 },
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      this.contractTitleText = this.add.text(0, 0, "Runway Approach Speed", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        color: "#f8fafc",
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      this.contractBriefText = this.add.text(0, 0, "Convert cargo jet speed...", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#94a3b8"
      }).setOrigin(0, 0.5);
      this.progressPillText = this.add.text(0, 0, "CONTRACT 1 / 10", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setOrigin(1, 0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#fbbf24",
        fontStyle: "bold"
      }).setOrigin(1, 0.5);
      this.perkBadgeText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(1, 0.5);
      this.contractsBtn = this.makePillButton("CONTRACTS", 110, 34, 1981023, 3718648, () => {
        this.audio.playClick();
        this.toggleContractDrawer();
      });
      this.muteBtn = this.makePillButton("AUDIO ON", 96, 34, 1976635, 6583435, () => {
        const muted = this.audio.toggleMute();
        this.muteBtnLabel.setText(muted ? "MUTED" : "AUDIO ON");
        if (!muted) this.audio.playClick();
      });
      this.muteBtnLabel = this.muteBtn.getData("label");
      this.hudContainer.add([
        this.hudBg,
        this.contractCodeText,
        this.contractTitleText,
        this.contractBriefText,
        this.progressPillText,
        this.scoreText,
        this.perkBadgeText,
        this.contractsBtn,
        this.muteBtn
      ]);
      this.actionBarContainer = this.add.container(0, 0).setDepth(55);
      this.hintBtn = this.makePillButton("HINT (3)", 124, 38, 1257548, 3718648, () => {
        this.activateHint();
      });
      this.hintBtnLabel = this.hintBtn.getData("label");
      this.clearBtn = this.makePillButton("CLEAR RAIL", 124, 38, 2497060, 16281969, () => {
        this.clearRail();
      });
      this.actionBarContainer.add([this.hintBtn, this.clearBtn]);
      this.hintBannerContainer = this.add.container(0, 0).setDepth(58).setVisible(false);
      this.hintBannerBg = this.add.graphics();
      this.hintBannerText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#e0f2fe",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.hintBannerContainer.add([this.hintBannerBg, this.hintBannerText]);
    }
    buildCompletionOverlay() {
      this.sealSprite = this.add.image(0, 0, "verified_seal").setOrigin(0.5, 0.5).setDepth(82).setVisible(false);
      this.completePanel = this.add.container(0, 0).setDepth(84).setVisible(false);
      this.completeBg = this.add.graphics();
      this.completeTitle = this.add.text(0, -52, "SCHEMA VERIFIED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "26px",
        color: "#4ade80",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.completeResult = this.add.text(0, -14, "72 km/hr  =  20 m/s", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "20px",
        color: "#f8fafc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.completeStats = this.add.text(0, 18, "MOVES: 3 (PAR 3)  \xB7  +250 PTS", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#86efac"
      }).setOrigin(0.5, 0.5);
      this.nextContractBtn = this.makePillButton("NEXT CONTRACT \u2192", 210, 44, 1332013, 4906624, () => {
        this.audio.playClick();
        this.advanceToNextContract();
      });
      this.nextBtnLabel = this.nextContractBtn.getData("label");
      this.nextContractBtn.setPosition(0, 62);
      this.completePanel.add([
        this.completeBg,
        this.completeTitle,
        this.completeResult,
        this.completeStats,
        this.nextContractBtn
      ]);
    }
    buildContractDrawer() {
      this.drawerContainer = this.add.container(0, 0).setDepth(95).setVisible(false);
    }
    rebuildContractDrawer() {
      this.drawerContainer.removeAll(true);
      const panelW = Math.min(this.viewW - 40, 660);
      const panelH = Math.min(this.viewH - 60, 440);
      const backdrop = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 264982, 0.78).setInteractive();
      backdrop.on("pointerdown", () => this.toggleContractDrawer(false));
      const panel = this.add.container(this.viewW / 2, this.viewH / 2);
      const bg = this.add.graphics();
      bg.fillStyle(859445, 0.98);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      bg.lineStyle(2, 3718648, 0.9);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      const title = this.add.text(-panelW / 2 + 22, -panelH / 2 + 24, "FREIGHT CONVERSION CONTRACTS", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        color: "#f0f9ff",
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      const closeBtn = this.makePillButton("CLOSE", 84, 30, 1976635, 9741240, () => {
        this.audio.playClick();
        this.toggleContractDrawer(false);
      });
      closeBtn.setPosition(panelW / 2 - 58, -panelH / 2 + 24);
      panel.add([bg, title, closeBtn]);
      const cols = panelW > 520 ? 2 : 1;
      const rows = Math.ceil(CONTRACTS.length / cols);
      const cellW = (panelW - 44 - (cols - 1) * 12) / cols;
      const cellH = Math.min(62, (panelH - 80 - (rows - 1) * 8) / rows);
      CONTRACTS.forEach((c, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = -panelW / 2 + 22 + col * (cellW + 12) + cellW / 2;
        const cy = -panelH / 2 + 64 + row * (cellH + 8) + cellH / 2;
        const isDone = this.progress.completedIds.includes(c.id);
        const isCurrent = idx === this.contractIndex;
        const item = this.add.container(cx, cy);
        const ibg = this.add.graphics();
        ibg.fillStyle(isCurrent ? 1455708 : isDone ? 994599 : 1122874, 1);
        ibg.fillRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 8);
        ibg.lineStyle(1.5, isCurrent ? 3718648 : isDone ? 2278750 : 3359061, 0.9);
        ibg.strokeRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 8);
        const codeTxt = this.add.text(-cellW / 2 + 12, -10, `${c.code}  ${c.title}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "14px",
          color: "#f8fafc",
          fontStyle: "bold"
        }).setOrigin(0, 0.5);
        const rateStr = `${formatCompoundUnit(c.startRate.num.units, c.startRate.den.units)}  \u2192  ${formatCompoundUnit(c.targetUnits.num, c.targetUnits.den)}`;
        const subTxt = this.add.text(-cellW / 2 + 12, 12, rateStr, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          color: isDone ? "#86efac" : "#7dd3fc"
        }).setOrigin(0, 0.5);
        const statusTxt = this.add.text(cellW / 2 - 12, 0, isDone ? "\u2713 DONE" : `${c.railSlots} STEP`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          color: isDone ? "#4ade80" : "#94a3b8",
          fontStyle: "bold"
        }).setOrigin(1, 0.5);
        const hit = this.add.rectangle(0, 0, cellW, cellH, 0, 0).setInteractive({ useHandCursor: true });
        hit.on("pointerdown", () => {
          this.audio.playClick();
          this.toggleContractDrawer(false);
          this.loadContract(idx, true);
        });
        item.add([ibg, codeTxt, subTxt, statusTxt, hit]);
        panel.add(item);
      });
      this.drawerContainer.add([backdrop, panel]);
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(100);
      this.titleBg = this.add.graphics();
      const badge = this.add.text(0, -135, "INTERNATIONAL FREIGHT & AEROSPACE CONVERTER", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#38bdf8",
        letterSpacing: 2
      }).setOrigin(0.5, 0.5).setName("badge");
      const title = this.add.text(0, -86, "FACTOR RAIL", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "54px",
        color: "#f8fafc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setName("title");
      const subtitle = this.add.text(0, -34, "Chain conversion ratios on the rail. Flip tiles until unwanted units cancel diagonally.", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        color: "#bae6fd",
        align: "center"
      }).setOrigin(0.5, 0.5).setName("subtitle");
      const steps = this.add.text(
        0,
        24,
        "\u2460 SNAP TILES TO RAIL   \xB7   \u2461 TAP TO FLIP   \xB7   \u2462 CANCEL UNITS DIAGONALLY",
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          color: "#fbbf24",
          align: "center"
        }
      ).setOrigin(0.5, 0.5).setName("steps");
      this.titleStartBtn = this.makePillButton("START SHIFT", 240, 54, 805486, 3718648, () => {
        this.startGame();
      });
      this.titleStartBtn.setPosition(0, 102);
      this.titleContainer.add([this.titleBg, badge, title, subtitle, steps, this.titleStartBtn]);
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      void this.audio.unlockAndStartBgm();
      this.audio.playSnap();
      this.tweens.add({
        targets: this.titleContainer,
        alpha: 0,
        duration: 220,
        ease: "Quad.easeOut",
        onComplete: () => {
          this.titleContainer.setVisible(false);
          this.titleContainer.setAlpha(1);
        }
      });
      this.updateWindowState();
    }
    makePillButton(text, w, h, fillColor, strokeColor, onClick) {
      const c = this.add.container(0, 0);
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(fillColor, hover ? 1 : 0.92);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        g.lineStyle(hover ? 2.5 : 1.5, strokeColor, hover ? 1 : 0.85);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      };
      draw(false);
      const lbl = this.add.text(0, 0, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: h >= 44 ? "18px" : "13px",
        color: "#f8fafc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const hit = this.add.rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => draw(true));
      hit.on("pointerout", () => draw(false));
      hit.on("pointerdown", () => {
        this.tweens.add({ targets: c, scale: 0.95, duration: 55, yoyo: true });
        onClick();
      });
      c.add([g, lbl, hit]);
      c.setData("label", lbl);
      return c;
    }
    loadContract(index, withAnim = true) {
      const clamped = (index % CONTRACTS.length + CONTRACTS.length) % CONTRACTS.length;
      this.contractIndex = clamped;
      this.contract = CONTRACTS[clamped];
      this.progress.currentContractIdx = clamped;
      this.moves = 0;
      this.hintsRemaining = this.progress.perksUnlocked.extraHintCharge ? 4 : 3;
      this.activeHint = null;
      this.selectedTileId = null;
      this.prevCancelCount = 0;
      this.prevMismatchCount = 0;
      this.contractCompletedThisRun = false;
      this.sealSprite.setVisible(false);
      this.completePanel.setVisible(false);
      this.hintBannerContainer.setVisible(false);
      for (const s of this.slots) {
        s.gfx.destroy();
        s.label.destroy();
      }
      this.slots = [];
      for (const op of this.operatorTexts) op.destroy();
      this.operatorTexts = [];
      for (const tv of this.tileVisuals.values()) {
        tv.container.destroy();
      }
      this.tileVisuals.clear();
      this.tiles = this.contract.tiles.map((def) => ({
        id: def.id,
        num: def.num,
        den: def.den,
        flipped: Boolean(def.flipped),
        tag: def.tag ?? "dist",
        distractor: Boolean(def.distractor),
        slotIndex: null
      }));
      for (let i = 0; i < this.contract.railSlots; i++) {
        const gfx = this.add.graphics().setDepth(10);
        const label = this.add.text(0, 0, `SLOT ${i + 1}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          color: "#38bdf8"
        }).setOrigin(0.5, 0.5).setAlpha(0.55).setDepth(11);
        this.slots.push({ index: i, x: 0, y: 0, w: 140, h: 118, gfx, label });
      }
      for (let i = 0; i < this.contract.railSlots + 1; i++) {
        const sym = i === this.contract.railSlots ? "=" : "\xD7";
        const op = this.add.text(0, 0, sym, {
          fontFamily: '"Space Mono", monospace',
          fontSize: sym === "=" ? "28px" : "24px",
          color: sym === "=" ? "#38bdf8" : "#64748b",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5).setDepth(12);
        this.operatorTexts.push(op);
      }
      this.startNumText.setText(formatTermText(this.contract.startRate.num));
      this.startDenText.setText(formatTermText(this.contract.startRate.den));
      this.targetUnitText.setText(
        formatCompoundUnit(this.contract.targetUnits.num, this.contract.targetUnits.den)
      );
      for (const tile of this.tiles) {
        this.createTileVisual(tile);
      }
      this.reEvaluateChain(false);
      this.layoutAll();
      if (withAnim) {
        for (const tv of this.tileVisuals.values()) {
          tv.container.setAlpha(0);
          tv.container.y += 18;
          this.tweens.add({
            targets: tv.container,
            alpha: 1,
            y: tv.homeY,
            duration: 240,
            ease: "Back.easeOut"
          });
        }
      }
      this.updateHudTexts();
      this.updateWindowState();
    }
    createTileVisual(tile) {
      const container = this.add.container(0, 0).setDepth(25);
      const plate = this.add.image(0, 0, "rail_tile_metal").setOrigin(0.5, 0.5);
      const highlightGfx = this.add.graphics();
      const tagPip = this.add.rectangle(0, 0, 28, 4, TAG_COLORS[tile.tag], 0.95);
      const numText = this.add.text(0, -22, formatTermText(getEffectiveNum(tile)), {
        fontFamily: '"Space Mono", monospace',
        fontSize: "18px",
        color: "#f8fafc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const barGfx = this.add.graphics();
      const denText = this.add.text(0, 20, formatTermText(getEffectiveDen(tile)), {
        fontFamily: '"Space Mono", monospace',
        fontSize: "18px",
        color: "#bae6fd",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const flipBtn = this.add.container(0, 0);
      const flipBg = this.add.graphics();
      flipBg.fillStyle(993092, 0.95);
      flipBg.fillRoundedRect(-26, -11, 52, 22, 5);
      flipBg.lineStyle(1, 3718648, 0.85);
      flipBg.strokeRoundedRect(-26, -11, 52, 22, 5);
      const flipLbl = this.add.text(0, 0, "\u27F3 FLIP", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "10px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const flipHit = this.add.rectangle(0, 0, 56, 30, 0, 0).setInteractive({ useHandCursor: true });
      flipBtn.add([flipBg, flipLbl, flipHit]);
      const removeBtn = this.add.container(0, 0).setVisible(false);
      const remBg = this.add.graphics();
      remBg.fillStyle(4524554, 0.95);
      remBg.fillCircle(0, 0, 12);
      remBg.lineStyle(1.5, 16281969, 0.9);
      remBg.strokeCircle(0, 0, 12);
      const remLbl = this.add.text(0, -1, "\xD7", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#fecaca",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const remHit = this.add.circle(0, 0, 18, 0, 0).setInteractive({ useHandCursor: true });
      removeBtn.add([remBg, remLbl, remHit]);
      const mismatchPill = this.add.container(0, 0).setVisible(false);
      const mmBg = this.add.graphics();
      mmBg.fillStyle(8330525, 0.96);
      mmBg.fillRoundedRect(-76, -16, 152, 32, 6);
      mmBg.lineStyle(1.5, 16281969, 1);
      mmBg.strokeRoundedRect(-76, -16, 152, 32, 6);
      const mismatchText = this.add.text(0, 0, "km\xB2/hr \xB7 TAP FLIP", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#fee2e2",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      mismatchPill.add([mmBg, mismatchText]);
      container.add([
        plate,
        highlightGfx,
        tagPip,
        numText,
        barGfx,
        denText,
        flipBtn,
        removeBtn,
        mismatchPill
      ]);
      const tv = {
        tile,
        container,
        plate,
        highlightGfx,
        numText,
        denText,
        barGfx,
        tagPip,
        flipBtn,
        removeBtn,
        mismatchPill,
        mismatchText,
        isFlipping: false,
        isDragging: false,
        homeX: 0,
        homeY: 0
      };
      container.setSize(this.tileW, this.tileH);
      container.setInteractive({ useHandCursor: true, draggable: true });
      container.setData("tileId", tile.id);
      this.input.setDraggable(container);
      let downX = 0;
      let downY = 0;
      container.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.contractCompletedThisRun || this.drawerOpen) return;
        downX = pointer.x;
        downY = pointer.y;
        this.selectedTileId = tile.id;
      });
      container.on("pointerup", (pointer) => {
        if (this.screen !== "playing" || this.contractCompletedThisRun || this.drawerOpen) return;
        const dist = import_phaser.default.Math.Distance.Between(downX, downY, pointer.x, pointer.y);
        if (dist < 10 && !tv.isFlipping) {
          if (tile.slotIndex === null) {
            const openSlot = this.findFirstOpenSlot();
            if (openSlot !== -1) {
              this.placeTileInSlot(tv, openSlot);
            } else {
              this.shakeTile(tv);
              this.audio.playMismatch();
            }
          } else {
            this.flipTile(tv);
          }
        }
      });
      flipHit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        if (this.screen !== "playing" || this.contractCompletedThisRun || this.drawerOpen) return;
        this.selectedTileId = tile.id;
        this.flipTile(tv);
      });
      remHit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        if (this.screen !== "playing" || this.contractCompletedThisRun || this.drawerOpen) return;
        this.returnTileToTray(tv);
      });
      this.tileVisuals.set(tile.id, tv);
    }
    findFirstOpenSlot() {
      const used = new Set(
        this.tiles.filter((t) => t.slotIndex !== null).map((t) => t.slotIndex)
      );
      for (let i = 0; i < this.contract.railSlots; i++) {
        if (!used.has(i)) return i;
      }
      return -1;
    }
    handleTileDrop(tv) {
      const cx = tv.container.x;
      const cy = tv.container.y;
      let bestSlot = -1;
      let bestDist = Infinity;
      for (const s of this.slots) {
        const d = import_phaser.default.Math.Distance.Between(cx, cy, s.x, s.y);
        if (d < Math.max(s.w, s.h) * 0.72 && d < bestDist) {
          bestDist = d;
          bestSlot = s.index;
        }
      }
      if (bestSlot !== -1) {
        this.placeTileInSlot(tv, bestSlot);
      } else if (tv.tile.slotIndex !== null && cy > this.railY + this.tileH * 0.65) {
        this.returnTileToTray(tv);
      } else {
        this.snapTileVisualToHome(tv);
      }
    }
    placeTileInSlot(tv, targetSlot) {
      const prevSlot = tv.tile.slotIndex;
      if (prevSlot === targetSlot) {
        this.snapTileVisualToHome(tv);
        return;
      }
      const occupant = this.tiles.find((t) => t.slotIndex === targetSlot && t.id !== tv.tile.id);
      if (occupant) {
        occupant.slotIndex = prevSlot;
      }
      tv.tile.slotIndex = targetSlot;
      this.moves++;
      this.activeHint = null;
      this.hintBannerContainer.setVisible(false);
      this.audio.playSnap();
      this.reEvaluateChain(true);
      this.positionTiles(true);
      this.updateHudTexts();
      this.updateWindowState();
    }
    returnTileToTray(tv) {
      if (tv.tile.slotIndex === null) return;
      tv.tile.slotIndex = null;
      this.moves++;
      this.activeHint = null;
      this.hintBannerContainer.setVisible(false);
      this.audio.playClick();
      this.reEvaluateChain(true);
      this.positionTiles(true);
      this.updateHudTexts();
      this.updateWindowState();
    }
    flipTile(tv) {
      if (tv.isFlipping) return;
      tv.isFlipping = true;
      this.audio.playFlip();
      this.tweens.add({
        targets: tv.container,
        scaleY: 0.05,
        duration: 95,
        ease: "Quad.easeIn",
        onComplete: () => {
          tv.tile.flipped = !tv.tile.flipped;
          tv.numText.setText(formatTermText(getEffectiveNum(tv.tile)));
          tv.denText.setText(formatTermText(getEffectiveDen(tv.tile)));
          this.tweens.add({
            targets: tv.container,
            scaleY: 1,
            duration: 115,
            ease: "Back.easeOut",
            onComplete: () => {
              tv.isFlipping = false;
              this.moves++;
              this.activeHint = null;
              this.hintBannerContainer.setVisible(false);
              this.reEvaluateChain(true);
              this.updateHudTexts();
              this.updateWindowState();
            }
          });
        }
      });
    }
    clearRail() {
      if (this.contractCompletedThisRun) return;
      const anyPlaced = this.tiles.some((t) => t.slotIndex !== null);
      if (!anyPlaced) return;
      for (const t of this.tiles) {
        t.slotIndex = null;
      }
      this.activeHint = null;
      this.hintBannerContainer.setVisible(false);
      this.audio.playClick();
      this.reEvaluateChain(false);
      this.positionTiles(true);
      this.updateHudTexts();
      this.updateWindowState();
    }
    activateHint() {
      if (this.contractCompletedThisRun || this.hintsRemaining <= 0) {
        this.audio.playMismatch();
        return;
      }
      const hint = computeHint(this.contract, this.tiles, this.evaluation);
      if (!hint) return;
      this.hintsRemaining--;
      this.progress.hintsUsedTotal++;
      this.activeHint = hint;
      this.audio.playHint();
      this.showHintBanner(hint.message, 805486, 3718648);
      const tv = this.tileVisuals.get(hint.tileId);
      if (tv) {
        this.tweens.add({
          targets: tv.container,
          scale: 1.09,
          duration: 180,
          yoyo: true,
          repeat: 1,
          ease: "Sine.easeInOut"
        });
      }
      this.updateTileFeedbackStyles();
      this.updateHudTexts();
      this.updateWindowState();
    }
    showHintBanner(msg, fillColor, strokeColor) {
      this.hintBannerText.setText(msg);
      const padX = 20;
      const bw = Math.min(this.viewW - 40, this.hintBannerText.width + padX * 2);
      const bh = 32;
      this.hintBannerBg.clear();
      this.hintBannerBg.fillStyle(fillColor, 0.94);
      this.hintBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      this.hintBannerBg.lineStyle(1.5, strokeColor, 0.95);
      this.hintBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      this.hintBannerContainer.setVisible(true);
    }
    shakeTile(tv) {
      this.tweens.killTweensOf(tv.container);
      const baseX = tv.homeX;
      this.tweens.add({
        targets: tv.container,
        x: baseX + 10,
        duration: 45,
        yoyo: true,
        repeat: 3,
        ease: "Sine.easeInOut",
        onComplete: () => {
          tv.container.x = baseX;
        }
      });
    }
    reEvaluateChain(playFeedback) {
      this.evaluation = evaluateChain(this.contract, this.tiles);
      const valStr = formatFinalValue(
        this.evaluation.numericValue,
        this.contract.precision,
        this.contract.resultPrefix
      );
      this.liveOutputValue.setText(`${valStr} ${this.evaluation.resultingUnitStr}`);
      if (this.evaluation.isComplete) {
        this.liveOutputValue.setColor("#4ade80");
      } else if (this.evaluation.mismatches.length > 0) {
        this.liveOutputValue.setColor("#f87171");
      } else {
        this.liveOutputValue.setColor("#e2e8f0");
      }
      this.updateTileFeedbackStyles();
      this.drawCancellationSlashes(playFeedback);
      if (playFeedback) {
        if (this.evaluation.mismatches.length > this.prevMismatchCount) {
          this.audio.playMismatch();
          for (const mm of this.evaluation.mismatches) {
            const placed = this.evaluation.placed.find((p) => p.slotIndex === mm.slotIndex);
            if (placed) {
              const tv = this.tileVisuals.get(placed.tile.id);
              if (tv) this.shakeTile(tv);
            }
          }
        } else if (this.evaluation.cancellations.length > this.prevCancelCount) {
          this.audio.playCancel(this.evaluation.cancellations.length - 1);
        }
      }
      this.prevCancelCount = this.evaluation.cancellations.length;
      this.prevMismatchCount = this.evaluation.mismatches.length;
      if (this.evaluation.isComplete && !this.contractCompletedThisRun) {
        this.handleContractVerified();
      }
    }
    updateTileFeedbackStyles() {
      const mismatchBySlot = new Map(this.evaluation.mismatches.map((m) => [m.slotIndex, m]));
      const startCancelled = this.evaluation.cancelledUnits[0];
      const startNumCancelled = Object.keys(startCancelled?.num ?? {}).length > 0;
      const startDenCancelled = Object.keys(startCancelled?.den ?? {}).length > 0;
      this.startNumText.setAlpha(startNumCancelled ? 0.45 : 1);
      this.startDenText.setAlpha(startDenCancelled ? 0.45 : 1);
      const chainIndexByTileId = /* @__PURE__ */ new Map();
      this.evaluation.placed.forEach((p, idx) => chainIndexByTileId.set(p.tile.id, idx + 1));
      for (const tv of this.tileVisuals.values()) {
        const onRail = tv.tile.slotIndex !== null;
        tv.removeBtn.setVisible(onRail && !this.contractCompletedThisRun);
        const chainIdx = chainIndexByTileId.get(tv.tile.id);
        const cancelled = chainIdx !== void 0 ? this.evaluation.cancelledUnits[chainIdx] : null;
        const numCancelled = cancelled ? Object.keys(cancelled.num).length > 0 : false;
        const denCancelled = cancelled ? Object.keys(cancelled.den).length > 0 : false;
        tv.numText.setAlpha(numCancelled ? 0.45 : 1);
        tv.denText.setAlpha(denCancelled ? 0.45 : 1);
        const mm = onRail ? mismatchBySlot.get(tv.tile.slotIndex) : void 0;
        tv.highlightGfx.clear();
        if (mm) {
          tv.highlightGfx.lineStyle(3, 15680580, 1);
          tv.highlightGfx.strokeRoundedRect(
            -this.tileW / 2 + 2,
            -this.tileH / 2 + 2,
            this.tileW - 4,
            this.tileH - 4,
            10
          );
          tv.highlightGfx.fillStyle(15680580, 0.16);
          tv.highlightGfx.fillRoundedRect(
            -this.tileW / 2 + 2,
            -this.tileH / 2 + 2,
            this.tileW - 4,
            this.tileH - 4,
            10
          );
          tv.mismatchText.setText(`${mm.mangledUnitStr}`);
          tv.mismatchPill.setVisible(true);
        } else {
          tv.mismatchPill.setVisible(false);
          if (this.activeHint && this.activeHint.tileId === tv.tile.id) {
            tv.highlightGfx.lineStyle(3, 16498468, 1);
            tv.highlightGfx.strokeRoundedRect(
              -this.tileW / 2 - 2,
              -this.tileH / 2 - 2,
              this.tileW + 4,
              this.tileH + 4,
              11
            );
          } else if (onRail && (numCancelled || denCancelled)) {
            tv.highlightGfx.lineStyle(2, 2278750, 0.85);
            tv.highlightGfx.strokeRoundedRect(
              -this.tileW / 2 + 2,
              -this.tileH / 2 + 2,
              this.tileW - 4,
              this.tileH - 4,
              10
            );
          }
        }
      }
    }
    getChainNodePos(chainIdx) {
      if (chainIdx === 0) {
        return { x: this.startContainer.x, y: this.startContainer.y };
      }
      const placedEntry = this.evaluation.placed[chainIdx - 1];
      if (!placedEntry) return { x: this.startContainer.x, y: this.startContainer.y };
      const slot = this.slots[placedEntry.slotIndex];
      return slot ? { x: slot.x, y: slot.y } : { x: this.startContainer.x, y: this.startContainer.y };
    }
    drawCancellationSlashes(spawnSparks) {
      this.slashGfx.clear();
      const slashHalfW = Math.min(46, this.tileW * 0.32);
      const slashHalfH = 12;
      const unitOffsetY = 21;
      this.evaluation.cancellations.forEach((pair, idx) => {
        const fromPos = this.getChainNodePos(pair.fromChainIdx);
        const toPos = this.getChainNodePos(pair.toChainIdx);
        const fy = fromPos.y + (pair.fromSide === "num" ? -unitOffsetY : unitOffsetY);
        const ty = toPos.y + (pair.toSide === "num" ? -unitOffsetY : unitOffsetY);
        const color = idx % 2 === 0 ? 3718648 : 3462041;
        this.slashGfx.lineStyle(2, color, 0.35);
        this.slashGfx.beginPath();
        this.slashGfx.moveTo(fromPos.x, fy);
        this.slashGfx.lineTo(toPos.x, ty);
        this.slashGfx.strokePath();
        this.slashGfx.lineStyle(3.5, color, 0.98);
        this.slashGfx.beginPath();
        this.slashGfx.moveTo(fromPos.x - slashHalfW, fy + slashHalfH);
        this.slashGfx.lineTo(fromPos.x + slashHalfW, fy - slashHalfH);
        this.slashGfx.strokePath();
        this.slashGfx.beginPath();
        this.slashGfx.moveTo(toPos.x - slashHalfW, ty + slashHalfH);
        this.slashGfx.lineTo(toPos.x + slashHalfW, ty - slashHalfH);
        this.slashGfx.strokePath();
        this.slashGfx.lineStyle(1.2, 16777215, 0.9);
        this.slashGfx.beginPath();
        this.slashGfx.moveTo(fromPos.x - slashHalfW + 4, fy + slashHalfH - 1);
        this.slashGfx.lineTo(fromPos.x + slashHalfW - 4, fy - slashHalfH + 1);
        this.slashGfx.moveTo(toPos.x - slashHalfW + 4, ty + slashHalfH - 1);
        this.slashGfx.lineTo(toPos.x + slashHalfW - 4, ty - slashHalfH + 1);
        this.slashGfx.strokePath();
        if (spawnSparks && idx >= this.prevCancelCount) {
          this.sparkEmitter.setParticleTint(color);
          this.sparkEmitter.emitParticleAt((fromPos.x + toPos.x) / 2, (fy + ty) / 2, 14);
          this.sparkEmitter.emitParticleAt(toPos.x, ty, 8);
        }
      });
    }
    handleContractVerified() {
      this.contractCompletedThisRun = true;
      this.audio.playStamp();
      if (navigator.vibrate) navigator.vibrate(20);
      const parBonus = this.moves <= this.contract.parMoves ? 150 : 60;
      const hintBonus = this.hintsRemaining * 40;
      const earned = 100 + parBonus + hintBonus;
      if (!this.progress.completedIds.includes(this.contract.id)) {
        this.progress.completedIds.push(this.contract.id);
      }
      const prevBest = this.progress.bestScores[this.contract.id] ?? 0;
      if (earned > prevBest) {
        this.progress.totalScore += earned - prevBest;
        this.progress.bestScores[this.contract.id] = earned;
      }
      if (this.progress.completedIds.length >= 3) {
        this.progress.perksUnlocked.autoOrientPreview = true;
      }
      if (this.progress.completedIds.length >= 5) {
        this.progress.perksUnlocked.extraHintCharge = true;
      }
      void saveProgress(this.progress);
      const sealX = this.targetContainer.x + this.tileW * 0.42;
      const sealY = this.targetContainer.y - this.tileH * 0.46;
      this.sealSprite.setPosition(sealX, sealY).setVisible(true).setAlpha(0).setScale(1.6).setRotation(-0.22);
      this.tweens.add({
        targets: this.sealSprite,
        alpha: 0.96,
        scale: 0.27,
        rotation: -0.1,
        duration: 240,
        ease: "Cubic.easeIn",
        onComplete: () => {
          this.cameras.main.shake(110, 4e-3);
          this.sparkEmitter.setParticleTint(4906624);
          this.sparkEmitter.emitParticleAt(sealX, sealY, 22);
        }
      });
      this.trayLabel.setVisible(false);
      const startStr = `${formatTermText(this.contract.startRate.num)} / ${formatTermText(this.contract.startRate.den)}`;
      const finalVal = formatFinalValue(
        this.evaluation.numericValue,
        this.contract.precision,
        this.contract.resultPrefix
      );
      const targetUnitStr = formatCompoundUnit(
        this.contract.targetUnits.num,
        this.contract.targetUnits.den
      );
      const isLast = this.contractIndex === CONTRACTS.length - 1;
      this.completeTitle.setText(isLast ? "ALL CONTRACTS VERIFIED!" : "SCHEMA VERIFIED");
      this.completeResult.setText(`${startStr}  =  ${finalVal} ${targetUnitStr}`);
      this.completeStats.setText(
        `MOVES: ${this.moves} (PAR ${this.contract.parMoves})  \xB7  +${earned} PTS`
      );
      this.nextBtnLabel.setText(isLast ? "REPLAY FROM FRT-01 \u2192" : "NEXT CONTRACT \u2192");
      this.completePanel.setVisible(true).setAlpha(0).setScale(0.92);
      this.tweens.add({
        targets: this.completePanel,
        alpha: 1,
        scale: 1,
        duration: 240,
        delay: 160,
        ease: "Back.easeOut"
      });
      this.updateHudTexts();
      this.updateWindowState();
    }
    advanceToNextContract() {
      const nextIdx = (this.contractIndex + 1) % CONTRACTS.length;
      this.loadContract(nextIdx, true);
    }
    toggleContractDrawer(forceState) {
      this.drawerOpen = forceState !== void 0 ? forceState : !this.drawerOpen;
      if (this.drawerOpen) {
        this.rebuildContractDrawer();
        this.drawerContainer.setVisible(true);
      } else {
        this.drawerContainer.setVisible(false);
      }
    }
    handleKeyDown(ev) {
      if (this.screen === "title") {
        if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          this.startGame();
        }
        return;
      }
      if (this.drawerOpen) {
        if (ev.code === "Escape") this.toggleContractDrawer(false);
        return;
      }
      if (this.contractCompletedThisRun) {
        if (ev.code === "Enter" || ev.code === "Space") {
          ev.preventDefault();
          this.advanceToNextContract();
        }
        return;
      }
      if (ev.code === "Space" || ev.code === "KeyR" || ev.code === "KeyF") {
        ev.preventDefault();
        let targetTv = this.selectedTileId ? this.tileVisuals.get(this.selectedTileId) : void 0;
        if (!targetTv && this.evaluation.placed.length > 0) {
          const last = this.evaluation.placed[this.evaluation.placed.length - 1];
          targetTv = this.tileVisuals.get(last.tile.id);
        }
        if (targetTv) this.flipTile(targetTv);
      } else if (ev.code === "Backspace" || ev.code === "Delete") {
        ev.preventDefault();
        if (this.evaluation.placed.length > 0) {
          const last = this.evaluation.placed[this.evaluation.placed.length - 1];
          const tv = this.tileVisuals.get(last.tile.id);
          if (tv) this.returnTileToTray(tv);
        }
      } else if (ev.code === "KeyH") {
        this.activateHint();
      } else if (ev.code === "KeyC") {
        this.clearRail();
      } else if (ev.code === "KeyM") {
        const muted = this.audio.toggleMute();
        this.muteBtnLabel.setText(muted ? "MUTED" : "AUDIO ON");
      } else if (ev.key >= "1" && ev.key <= "6") {
        const idx = parseInt(ev.key, 10) - 1;
        const tile = this.tiles[idx];
        if (tile) {
          const tv = this.tileVisuals.get(tile.id);
          if (tv) {
            if (tile.slotIndex === null) {
              const open = this.findFirstOpenSlot();
              if (open !== -1) this.placeTileInSlot(tv, open);
            } else {
              this.flipTile(tv);
            }
          }
        }
      }
    }
    drawSlotHighlights(dragX, dragY) {
      for (const s of this.slots) {
        const occupied = this.tiles.some((t) => t.slotIndex === s.index);
        const isHover = dragX > -500 && import_phaser.default.Math.Distance.Between(dragX, dragY, s.x, s.y) < Math.max(s.w, s.h) * 0.72;
        s.gfx.clear();
        s.gfx.fillStyle(isHover ? 959977 : 728118, isHover ? 0.25 : 0.65);
        s.gfx.fillRoundedRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 10);
        s.gfx.lineStyle(isHover ? 2.5 : 1.5, isHover ? 8246268 : 3718648, isHover ? 1 : 0.45);
        s.gfx.strokeRoundedRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 10);
        s.label.setVisible(!occupied);
      }
    }
    drawRailPulse() {
      this.railPulseGfx.clear();
      if (!this.startContainer || !this.targetContainer) return;
      const leftX = this.startContainer.x + this.tileW * 0.4;
      const rightX = this.targetContainer.x - this.tileW * 0.55;
      if (rightX <= leftX) return;
      const span = rightX - leftX;
      const t = this.pulseTime * 0.42 % 1;
      const px = leftX + span * t;
      const color = this.evaluation?.isComplete ? 4906624 : (this.evaluation?.mismatches.length ?? 0) > 0 ? 16281969 : 3718648;
      this.railPulseGfx.fillStyle(color, 0.75);
      this.railPulseGfx.fillCircle(px, this.railY, 4);
      this.railPulseGfx.fillStyle(color, 0.22);
      this.railPulseGfx.fillCircle(px, this.railY, 10);
    }
    layoutAll() {
      const w = this.viewW;
      const h = this.viewH;
      const isCompact = w < 900 || h < 520;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.gridOverlay.clear();
      this.gridOverlay.lineStyle(1, 3718648, 0.14);
      this.gridOverlay.strokeRect(12, 12, w - 24, h - 24);
      const hudH = isCompact ? 62 : 76;
      this.hudBg.clear();
      this.hudBg.fillStyle(463396, 0.88);
      this.hudBg.fillRect(0, 0, w, hudH);
      this.hudBg.lineStyle(1.5, 1981023, 0.9);
      this.hudBg.lineBetween(0, hudH, w, hudH);
      const safeLeft = isCompact ? 56 : 22;
      this.contractCodeText.setPosition(safeLeft, isCompact ? 20 : 25);
      this.contractTitleText.setFontSize(isCompact ? "16px" : "20px").setPosition(safeLeft + this.contractCodeText.width + 12, isCompact ? 20 : 25);
      this.contractBriefText.setFontSize(isCompact ? "11px" : "13px").setPosition(safeLeft, isCompact ? 44 : 53).setWordWrapWidth(Math.max(240, w - 380));
      this.muteBtn.setPosition(w - 64, hudH / 2);
      this.contractsBtn.setPosition(w - 176, hudH / 2);
      this.progressPillText.setPosition(w - 246, isCompact ? 21 : 25);
      this.scoreText.setPosition(w - 246, isCompact ? 43 : 50);
      this.perkBadgeText.setPosition(w - 375, isCompact ? 43 : 50);
      const totalNodes = 2 + this.contract.railSlots;
      const availW = w - (isCompact ? 32 : 76);
      const gap = isCompact ? 22 : 34;
      const rawTileW = (availW - gap * (totalNodes - 1)) / totalNodes;
      this.tileW = Math.max(94, Math.min(162, Math.floor(rawTileW)));
      this.tileH = Math.max(82, Math.min(130, Math.floor(this.tileW * 0.8)));
      this.railY = Math.round(hudH + (h - hudH) * (isCompact ? 0.3 : 0.31));
      this.trayY = Math.round(h - Math.max(84, this.tileH * 0.68));
      const totalRailW = totalNodes * this.tileW + (totalNodes - 1) * gap;
      const startX = (w - totalRailW) / 2 + this.tileW / 2;
      this.railTrackGfx.clear();
      const railLeft = startX - this.tileW * 0.56;
      const railRight = startX + (totalNodes - 1) * (this.tileW + gap) + this.tileW * 0.56;
      this.railTrackGfx.fillStyle(794168, 0.9);
      this.railTrackGfx.fillRoundedRect(railLeft, this.railY - 14, railRight - railLeft, 28, 6);
      this.railTrackGfx.lineStyle(2, 3718648, 0.45);
      this.railTrackGfx.lineBetween(railLeft + 8, this.railY - 8, railRight - 8, this.railY - 8);
      this.railTrackGfx.lineBetween(railLeft + 8, this.railY + 8, railRight - 8, this.railY + 8);
      this.startContainer.setPosition(startX, this.railY);
      const startScaleX = this.tileW / LOCKED_PLATE_BODY.w;
      const startScaleY = (this.tileH + 14) / LOCKED_PLATE_BODY.h;
      this.startPlate.setScale(startScaleX, startScaleY);
      this.startBadgeText.setPosition(0, -this.tileH * 0.41);
      this.startNumText.setFontSize(isCompact ? "15px" : "19px").setPosition(0, -this.tileH * 0.16);
      this.startDenText.setFontSize(isCompact ? "15px" : "19px").setPosition(0, this.tileH * 0.19);
      this.startBarGfx.clear();
      this.startBarGfx.lineStyle(2.5, 16498468, 0.95);
      this.startBarGfx.lineBetween(-this.tileW * 0.34, 2, this.tileW * 0.34, 2);
      for (let i = 0; i < this.slots.length; i++) {
        const sx = startX + (i + 1) * (this.tileW + gap);
        const s = this.slots[i];
        s.x = sx;
        s.y = this.railY;
        s.w = this.tileW;
        s.h = this.tileH;
        s.label.setPosition(sx, this.railY);
        if (this.operatorTexts[i]) {
          this.operatorTexts[i].setPosition(sx - (this.tileW + gap) / 2, this.railY);
        }
      }
      const targetX = startX + (this.slots.length + 1) * (this.tileW + gap);
      const targetW = Math.max(this.tileW + 10, isCompact ? 124 : 168);
      const targetH = this.tileH + 16;
      this.targetContainer.setPosition(targetX, this.railY);
      if (this.operatorTexts[this.slots.length]) {
        this.operatorTexts[this.slots.length].setPosition(
          targetX - (this.tileW + gap) / 2,
          this.railY
        );
      }
      this.targetBgGfx.clear();
      this.targetBgGfx.fillStyle(662580, 0.96);
      this.targetBgGfx.fillRoundedRect(-targetW / 2, -targetH / 2, targetW, targetH, 10);
      this.targetBgGfx.lineStyle(2, 3718648, 0.9);
      this.targetBgGfx.strokeRoundedRect(-targetW / 2, -targetH / 2, targetW, targetH, 10);
      this.targetBgGfx.lineStyle(1, 1981023, 0.9);
      this.targetBgGfx.lineBetween(-targetW / 2 + 12, 2, targetW / 2 - 12, 2);
      this.targetHeaderText.setPosition(0, -targetH * 0.36);
      this.targetUnitText.setFontSize(isCompact ? "16px" : "21px").setPosition(0, -targetH * 0.14);
      this.liveOutputLabel.setPosition(0, targetH * 0.12);
      this.liveOutputValue.setFontSize(isCompact ? "11px" : "13px").setPosition(0, targetH * 0.32);
      this.drawSlotHighlights(-999, -999);
      const railBottom = this.railY + this.tileH / 2;
      const trayTop = this.trayY - this.tileH / 2 - (h < 450 ? 2 : 14);
      const actionY = Math.round((railBottom + trayTop) / 2);
      this.actionBarContainer.setPosition(w / 2, actionY);
      this.actionBarContainer.setScale(h < 450 ? 0.84 : 1);
      this.hintBtn.setPosition(-72, 0);
      this.clearBtn.setPosition(72, 0);
      this.hintBannerContainer.setPosition(w / 2, actionY - (isCompact ? 28 : 40));
      const showTrayLbl = h >= 450 && !this.contractCompletedThisRun;
      const trayH = this.tileH + (showTrayLbl ? 50 : 20);
      const trayW = Math.min(w - 32, Math.max(460, this.tiles.length * (this.tileW + 22) + 48));
      this.trayGfx.clear();
      this.trayGfx.fillStyle(529705, 0.88);
      this.trayGfx.fillRoundedRect(
        w / 2 - trayW / 2,
        this.trayY - trayH / 2 + (showTrayLbl ? 6 : 12),
        trayW,
        trayH,
        12
      );
      this.trayGfx.lineStyle(1.5, 1981023, 0.95);
      this.trayGfx.strokeRoundedRect(
        w / 2 - trayW / 2,
        this.trayY - trayH / 2 + (showTrayLbl ? 6 : 12),
        trayW,
        trayH,
        12
      );
      this.trayLabel.setVisible(showTrayLbl).setPosition(w / 2, this.trayY - trayH / 2 + 18);
      this.positionTiles(false);
      this.updateTileFeedbackStyles();
      this.drawCancellationSlashes(false);
      const cpW = Math.min(w - 36, 460);
      const cpH = 190;
      this.completePanel.setPosition(w / 2, this.trayY - 12);
      this.completeBg.clear();
      this.completeBg.fillStyle(465432, 0.96);
      this.completeBg.fillRoundedRect(-cpW / 2, -cpH / 2, cpW, cpH, 14);
      this.completeBg.lineStyle(2.5, 2278750, 1);
      this.completeBg.strokeRoundedRect(-cpW / 2, -cpH / 2, cpW, cpH, 14);
      this.titleContainer.setPosition(w / 2, h / 2);
      const cardW = Math.min(w - 32, 740);
      const cardH = Math.min(h - 32, 340);
      this.titleBg.clear();
      this.titleBg.fillStyle(331292, 0.82);
      this.titleBg.fillRect(-w / 2, -h / 2, w, h);
      this.titleBg.fillStyle(661808, 0.96);
      this.titleBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      this.titleBg.lineStyle(2, 3718648, 0.9);
      this.titleBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      const stepsTxt = this.titleContainer.getByName("steps");
      if (stepsTxt) stepsTxt.setWordWrapWidth(cardW - 48);
      const subTxt = this.titleContainer.getByName("subtitle");
      if (subTxt) subTxt.setWordWrapWidth(cardW - 48);
      if (this.drawerOpen) {
        this.rebuildContractDrawer();
      }
    }
    positionTiles(animate) {
      const isCompact = this.viewW < 900 || this.viewH < 520;
      const trayTiles = this.tiles.filter((t) => t.slotIndex === null);
      const trayGap = isCompact ? 14 : 22;
      const totalTrayW = trayTiles.length * this.tileW + Math.max(0, trayTiles.length - 1) * trayGap;
      const trayStartX = (this.viewW - totalTrayW) / 2 + this.tileW / 2;
      const plateScaleX = this.tileW / METAL_PLATE_BODY.w;
      const plateScaleY = this.tileH / METAL_PLATE_BODY.h;
      for (const tile of this.tiles) {
        const tv = this.tileVisuals.get(tile.id);
        if (!tv) continue;
        tv.plate.setScale(plateScaleX, plateScaleY);
        tv.container.setSize(this.tileW, this.tileH);
        tv.tagPip.setPosition(0, -this.tileH / 2 + 8);
        tv.numText.setFontSize(isCompact ? "14px" : "17px").setPosition(0, -this.tileH * 0.18);
        tv.denText.setFontSize(isCompact ? "14px" : "17px").setPosition(0, this.tileH * 0.16);
        tv.barGfx.clear();
        tv.barGfx.lineStyle(2, 3718648, 0.9);
        tv.barGfx.lineBetween(-this.tileW * 0.34, -1, this.tileW * 0.34, -1);
        tv.flipBtn.setPosition(0, this.tileH / 2 - 14);
        tv.removeBtn.setPosition(this.tileW / 2 - 10, -this.tileH / 2 + 10);
        tv.mismatchPill.setPosition(0, this.tileH / 2 + 22);
        if (tile.slotIndex !== null) {
          const slot = this.slots[tile.slotIndex];
          tv.homeX = slot ? slot.x : this.viewW / 2;
          tv.homeY = slot ? slot.y : this.railY;
          tv.container.setDepth(30);
        } else {
          const trayIdx = trayTiles.indexOf(tile);
          tv.homeX = trayStartX + trayIdx * (this.tileW + trayGap);
          tv.homeY = this.trayY + 14;
          tv.container.setDepth(25);
        }
        if (!tv.isDragging) {
          if (animate) {
            this.tweens.add({
              targets: tv.container,
              x: tv.homeX,
              y: tv.homeY,
              duration: 180,
              ease: "Back.easeOut"
            });
          } else {
            tv.container.setPosition(tv.homeX, tv.homeY);
          }
        }
      }
    }
    snapTileVisualToHome(tv) {
      this.tweens.add({
        targets: tv.container,
        x: tv.homeX,
        y: tv.homeY,
        duration: 160,
        ease: "Back.easeOut"
      });
    }
    updateHudTexts() {
      this.contractCodeText.setText(this.contract.code);
      this.contractTitleText.setText(this.contract.title);
      this.contractBriefText.setText(this.contract.brief);
      this.progressPillText.setText(`CONTRACT ${this.contractIndex + 1} / ${CONTRACTS.length}`);
      this.scoreText.setText(`SCORE ${this.progress.totalScore}`);
      this.hintBtnLabel.setText(`HINT (${this.hintsRemaining})`);
      if (this.progress.perksUnlocked.extraHintCharge) {
        this.perkBadgeText.setText("PERK: +1 HINT CHARGE");
      } else if (this.progress.perksUnlocked.autoOrientPreview) {
        this.perkBadgeText.setText("PERK: SPECIALIST RANK");
      } else {
        this.perkBadgeText.setText("");
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        loadContract: (idx) => {
          if (this.screen === "title") this.startGame();
          this.loadContract(idx, false);
        },
        solveCurrentForDebug: () => {
          if (this.screen === "title") this.startGame();
          const needed = this.tiles.filter((t) => !t.distractor);
          for (const t of this.tiles) t.slotIndex = null;
          needed.forEach((tile, idx) => {
            tile.slotIndex = idx;
            const evalNow = evaluateChain(this.contract, this.tiles);
            if (evalNow.mismatches.some((m) => m.slotIndex === idx)) {
              tile.flipped = !tile.flipped;
            }
            const tv = this.tileVisuals.get(tile.id);
            if (tv) {
              tv.numText.setText(formatTermText(getEffectiveNum(tile)));
              tv.denText.setText(formatTermText(getEffectiveDen(tile)));
            }
          });
          this.reEvaluateChain(true);
          this.positionTiles(false);
          this.updateHudTexts();
          this.updateWindowState();
        }
      };
    }
    buildStateSnapshot() {
      return {
        screen: this.screen,
        score: this.progress.totalScore,
        lives: this.hintsRemaining,
        contractIndex: this.contractIndex,
        contractCode: this.contract.code,
        completedCount: this.progress.completedIds.length,
        totalContracts: CONTRACTS.length,
        placedCount: this.evaluation?.placed.length ?? 0,
        cancellationCount: this.evaluation?.cancellations.length ?? 0,
        mismatchCount: this.evaluation?.mismatches.length ?? 0,
        isComplete: this.evaluation?.isComplete ?? false,
        moves: this.moves,
        hintsRemaining: this.hintsRemaining,
        player: { x: Math.round(this.viewW / 2), y: Math.round(this.railY) }
      };
    }
    updateWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#071224",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [PlayScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThITkl2by9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUGxheVNjZW5lLnRzIiwgIi4uL3NyYy9nYW1lL2NvbnRyYWN0cy50cyIsICIuLi9zcmMvZ2FtZS9tYXRoRW5naW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZ2FtZS9zZngudHMiLCAiLi4vc3JjL2dhbWUvc3RvcmFnZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBQbGF5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9QbGF5U2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMjI0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICAgIH0sXG4gICAgc2NlbmU6IFtQbGF5U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDT05UUkFDVFMgfSBmcm9tICcuLi9nYW1lL2NvbnRyYWN0cyc7XG5pbXBvcnQge1xuICBjb21wdXRlSGludCxcbiAgZXZhbHVhdGVDaGFpbixcbiAgZm9ybWF0Q29tcG91bmRVbml0LFxuICBmb3JtYXRGaW5hbFZhbHVlLFxuICBmb3JtYXRUZXJtVGV4dCxcbiAgZ2V0RWZmZWN0aXZlRGVuLFxuICBnZXRFZmZlY3RpdmVOdW0sXG59IGZyb20gJy4uL2dhbWUvbWF0aEVuZ2luZSc7XG5pbXBvcnQgeyBGYWN0b3JBdWRpbyB9IGZyb20gJy4uL2dhbWUvc2Z4JztcbmltcG9ydCB7IGJpbmRQcm9ncmVzc0F1dG9TYXZlLCBERUZBVUxUX1BST0dSRVNTLCBsb2FkUHJvZ3Jlc3MsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL2dhbWUvc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEFjdGl2ZVRpbGUsXG4gIENoYWluRXZhbHVhdGlvbixcbiAgQ29udHJhY3REZWYsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBIaW50UmVjb21tZW5kYXRpb24sXG4gIFNhdmVQcm9ncmVzcyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgVGlsZVZpc3VhbCB7XG4gIHRpbGU6IEFjdGl2ZVRpbGU7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcGxhdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgaGlnaGxpZ2h0R2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG51bVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBkZW5UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmFyR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRhZ1BpcDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgZmxpcEJ0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcmVtb3ZlQnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBtaXNtYXRjaFBpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIG1pc21hdGNoVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGlzRmxpcHBpbmc6IGJvb2xlYW47XG4gIGlzRHJhZ2dpbmc6IGJvb2xlYW47XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTbG90VmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5jb25zdCBUQUdfQ09MT1JTOiBSZWNvcmQ8QWN0aXZlVGlsZVsndGFnJ10sIG51bWJlcj4gPSB7XG4gIGRpc3Q6IDB4MzhiZGY4LFxuICB0aW1lOiAweGY1OWUwYixcbiAgbWFzczogMHhhNzhiZmEsXG4gIGN1cnI6IDB4MzRkMzk5LFxuICB2b2w6IDB4MjJkM2VlLFxuICBhcmVhOiAweGY0NzJiNixcbn07XG5cbi8vIEV4YWN0IHRpZ2h0IG9wYXF1ZSBib2R5IGRpbWVuc2lvbnMgb2Ygb3VyIGdlbmVyYXRlZCBzcHJpdGVzXG5jb25zdCBNRVRBTF9QTEFURV9CT0RZID0geyB3OiAyNzAsIGg6IDIyNSB9O1xuY29uc3QgTE9DS0VEX1BMQVRFX0JPRFkgPSB7IHc6IDI0NywgaDogMzQ1IH07XG5cbmV4cG9ydCBjbGFzcyBQbGF5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogRmFjdG9yQXVkaW87XG4gIHByaXZhdGUgcHJvZ3Jlc3M6IFNhdmVQcm9ncmVzcyA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1BST0dSRVNTKTtcbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVN0YXRlU25hcHNob3RbJ3NjcmVlbiddID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjb250cmFjdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjb250cmFjdDogQ29udHJhY3REZWYgPSBDT05UUkFDVFNbMF07XG4gIHByaXZhdGUgdGlsZXM6IEFjdGl2ZVRpbGVbXSA9IFtdO1xuICBwcml2YXRlIGV2YWx1YXRpb24hOiBDaGFpbkV2YWx1YXRpb247XG5cbiAgcHJpdmF0ZSBtb3ZlcyA9IDA7XG4gIHByaXZhdGUgaGludHNSZW1haW5pbmcgPSAzO1xuICBwcml2YXRlIGFjdGl2ZUhpbnQ6IEhpbnRSZWNvbW1lbmRhdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkVGlsZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwcmV2Q2FuY2VsQ291bnQgPSAwO1xuICBwcml2YXRlIHByZXZNaXNtYXRjaENvdW50ID0gMDtcbiAgcHJpdmF0ZSBjb250cmFjdENvbXBsZXRlZFRoaXNSdW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIHRpbGVXID0gMTQ4O1xuICBwcml2YXRlIHRpbGVIID0gMTI0O1xuICBwcml2YXRlIHJhaWxZID0gMjc4O1xuICBwcml2YXRlIHRyYXlZID0gNTMwO1xuXG4gIC8vIEJhY2tncm91bmQgJiBMYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdyaWRPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJhaWxUcmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWlsUHVsc2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2xhc2hHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gUmFpbCBBbmNob3IgJiBPdXRwdXQgVGVybWluYWxcbiAgcHJpdmF0ZSBzdGFydENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhcnRQbGF0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFydE51bVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydERlblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydEJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFydEJhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgdGFyZ2V0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0YXJnZXRCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0YXJnZXRIZWFkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGFyZ2V0VW5pdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlT3V0cHV0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlT3V0cHV0VmFsdWUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG9wZXJhdG9yVGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBzbG90czogU2xvdFZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgdGlsZVZpc3VhbHM6IE1hcDxzdHJpbmcsIFRpbGVWaXN1YWw+ID0gbmV3IE1hcCgpO1xuXG4gIC8vIEhVRCAmIEJhbm5lcnNcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbnRyYWN0Q29kZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb250cmFjdFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbnRyYWN0QnJpZWZUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NQaWxsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBlcmtCYWRnZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50QmFubmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoaW50QmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGludEJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBBY3Rpb24gQnV0dG9uc1xuICBwcml2YXRlIGFjdGlvbkJhckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGludEJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29udHJhY3RzQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoaW50QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjbGVhckJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gVHJheSBGcmFtZVxuICBwcml2YXRlIHRyYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJheUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gU2VhbCBTdGFtcCAmIENvbXBsZXRpb24gT3ZlcmxheVxuICBwcml2YXRlIHNlYWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29tcGxldGVQYW5lbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY29tcGxldGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb21wbGV0ZVRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29tcGxldGVSZXN1bHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVN0YXRzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbmV4dENvbnRyYWN0QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBuZXh0QnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBDb250cmFjdCBTZWxlY3RvciBNb2RhbFxuICBwcml2YXRlIGRyYXdlckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZHJhd2VyT3BlbiA9IGZhbHNlO1xuXG4gIC8vIFRpdGxlIE92ZXJsYXlcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZVN0YXJ0QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBTcGFyayBwYXJ0aWNsZSB0ZXh0dXJlXG4gIHByaXZhdGUgc3BhcmtFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG5cbiAgLy8gQm91bmQgaGFuZGxlcnMgZm9yIGNsZWFuIHNodXRkb3duXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbktleURvd25Cb3VuZD86IChldjogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JsdWVwcmludF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvYmx1ZXByaW50X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmFpbF90aWxlX21ldGFsJywgJ2Fzc2V0cy9zcHJpdGVzL3JhaWxfdGlsZV9tZXRhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhaWxfdGlsZV9sb2NrZWQnLCAnYXNzZXRzL3Nwcml0ZXMvcmFpbF90aWxlX2xvY2tlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZlcmlmaWVkX3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvdmVyaWZpZWRfc2VhbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBGYWN0b3JBdWRpbygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmRyYXdlck9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNvbnRyYWN0Q29tcGxldGVkVGhpc1J1biA9IGZhbHNlO1xuICAgIHRoaXMudGlsZVZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLnNsb3RzID0gW107XG4gICAgdGhpcy5vcGVyYXRvclRleHRzID0gW107XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjA7XG5cbiAgICAvLyBDcmVhdGUgY3Jpc3Agc3BhcmsgdGV4dHVyZSBvbmNlXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfZG90JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDYsIDYsIDYpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3NwYXJrX2RvdCcsIDEyLCAxMik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICB0aGlzLmJ1aWxkQmFja2dyb3VuZCgpO1xuICAgIHRoaXMuYnVpbGRSYWlsSW5mcmFzdHJ1Y3R1cmUoKTtcbiAgICB0aGlzLmJ1aWxkSHVkQW5kQWN0aW9ucygpO1xuICAgIHRoaXMuYnVpbGRDb21wbGV0aW9uT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRDb250cmFjdERyYXdlcigpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcblxuICAgIHRoaXMuc3BhcmtFbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKDAsIDAsICdzcGFya19kb3QnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDYwLCBtYXg6IDIxMCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNzUsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDQyMCxcbiAgICAgIGJsZW5kTW9kZTogJ0FERCcsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0RGVwdGgoODUpO1xuXG4gICAgLy8gTG9hZCBpbml0aWFsIGNvbnRyYWN0IChhbmQgYXN5bmNocm9ub3VzbHkgaHlkcmF0ZSBzYXZlZCBwcm9ncmVzcylcbiAgICB0aGlzLmxvYWRDb250cmFjdCgwLCBmYWxzZSk7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcblxuICAgIHZvaWQgbG9hZFByb2dyZXNzKENPTlRSQUNUUy5sZW5ndGgpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICB0aGlzLnByb2dyZXNzID0gc2F2ZWQ7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgc2F2ZWQuY3VycmVudENvbnRyYWN0SWR4ICE9PSB0aGlzLmNvbnRyYWN0SW5kZXgpIHtcbiAgICAgICAgdGhpcy5sb2FkQ29udHJhY3Qoc2F2ZWQuY3VycmVudENvbnRyYWN0SWR4LCBmYWxzZSk7XG4gICAgICAgIHRoaXMubGF5b3V0QWxsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSBiaW5kUHJvZ3Jlc3NBdXRvU2F2ZSgoKSA9PiB0aGlzLnByb2dyZXNzKTtcbiAgICB9KTtcblxuICAgIC8vIFJlc2l6ZSBoYW5kbGluZ1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgZ2FtZVNpemUud2lkdGgpO1xuICAgICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMyMCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMubGF5b3V0QWxsKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICB0aGlzLm9uS2V5RG93bkJvdW5kID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLmhhbmRsZUtleURvd24oZXYpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd25Cb3VuZCk7XG5cbiAgICAvLyBHbG9iYWwgZHJhZyBoYW5kbGVyc1xuICAgIHRoaXMuaW5wdXQub24oJ2RyYWdzdGFydCcsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGdvOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jb250cmFjdENvbXBsZXRlZFRoaXNSdW4gfHwgdGhpcy5kcmF3ZXJPcGVuKSByZXR1cm47XG4gICAgICBjb25zdCB0aWxlSWQgPSBnby5nZXREYXRhKCd0aWxlSWQnKSBhcyBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAoIXRpbGVJZCkgcmV0dXJuO1xuICAgICAgY29uc3QgdHYgPSB0aGlzLnRpbGVWaXN1YWxzLmdldCh0aWxlSWQpO1xuICAgICAgaWYgKCF0diB8fCB0di5pc0ZsaXBwaW5nKSByZXR1cm47XG4gICAgICB0di5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlSWQgPSB0aWxlSWQ7XG4gICAgICB0di5jb250YWluZXIuc2V0RGVwdGgoNzApO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdHYuY29udGFpbmVyLCBzY2FsZTogMS4wNiwgZHVyYXRpb246IDkwLCBlYXNlOiAnUXVhZC5lYXNlT3V0JyB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnZHJhZycsXG4gICAgICAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBnbzogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jb250cmFjdENvbXBsZXRlZFRoaXNSdW4gfHwgdGhpcy5kcmF3ZXJPcGVuKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHRpbGVJZCA9IGdvLmdldERhdGEoJ3RpbGVJZCcpIGFzIHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKCF0aWxlSWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgdHYgPSB0aGlzLnRpbGVWaXN1YWxzLmdldCh0aWxlSWQpO1xuICAgICAgICBpZiAoIXR2IHx8ICF0di5pc0RyYWdnaW5nKSByZXR1cm47XG4gICAgICAgIHR2LmNvbnRhaW5lci5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgICB0aGlzLmRyYXdTbG90SGlnaGxpZ2h0cyhkcmFnWCwgZHJhZ1kpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdkcmFnZW5kJywgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZ286IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0KSA9PiB7XG4gICAgICBjb25zdCB0aWxlSWQgPSBnby5nZXREYXRhKCd0aWxlSWQnKSBhcyBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAoIXRpbGVJZCkgcmV0dXJuO1xuICAgICAgY29uc3QgdHYgPSB0aGlzLnRpbGVWaXN1YWxzLmdldCh0aWxlSWQpO1xuICAgICAgaWYgKCF0dikgcmV0dXJuO1xuICAgICAgY29uc3Qgd2FzRHJhZ2dpbmcgPSB0di5pc0RyYWdnaW5nO1xuICAgICAgdHYuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdHYuY29udGFpbmVyLCBzY2FsZTogMSwgZHVyYXRpb246IDEwMCwgZWFzZTogJ1F1YWQuZWFzZU91dCcgfSk7XG4gICAgICB0aGlzLmRyYXdTbG90SGlnaGxpZ2h0cygtOTk5LCAtOTk5KTtcbiAgICAgIGlmICghd2FzRHJhZ2dpbmcgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNvbnRyYWN0Q29tcGxldGVkVGhpc1J1bikge1xuICAgICAgICB0aGlzLnNuYXBUaWxlVmlzdWFsVG9Ib21lKHR2KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5oYW5kbGVUaWxlRHJvcCh0dik7XG4gICAgfSk7XG5cbiAgICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBDbGVhbnVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIGlmICh0aGlzLm9uS2V5RG93bkJvdW5kKSB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMub25LZXlEb3duQm91bmQpO1xuICAgICAgaWYgKHRoaXMudW5zdWJBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuICAgIHRoaXMuZHJhd1JhaWxQdWxzZSgpO1xuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdibHVlcHJpbnRfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZ3JpZE92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucmFpbFRyYWNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnJhaWxQdWxzZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy50cmF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnRyYXlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ09OVkVSU0lPTiBUT09MQk9YICBcdTAwQjcgIFRBUCBPUiBEUkFHIFRPIFJBSUwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMS41LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5zbGFzaEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJhaWxJbmZyYXN0cnVjdHVyZSgpOiB2b2lkIHtcbiAgICAvLyBMb2NrZWQgU3RhcnQgUmF0ZSBUaWxlXG4gICAgdGhpcy5zdGFydENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5zdGFydFBsYXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JhaWxfdGlsZV9sb2NrZWQnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuc3RhcnRCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTQ4LCAnU1RBUlQgUkFURScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnN0YXJ0TnVtVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTgsICc3MiBrbScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnN0YXJ0QmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YXJ0RGVuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAyMiwgJzEgaHInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zdGFydENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zdGFydFBsYXRlLFxuICAgICAgdGhpcy5zdGFydEJhZGdlVGV4dCxcbiAgICAgIHRoaXMuc3RhcnROdW1UZXh0LFxuICAgICAgdGhpcy5zdGFydEJhckdmeCxcbiAgICAgIHRoaXMuc3RhcnREZW5UZXh0LFxuICAgIF0pO1xuXG4gICAgLy8gVGFyZ2V0IEdvYWwgJiBMaXZlIE91dHB1dCBUZXJtaW5hbFxuICAgIHRoaXMudGFyZ2V0Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnRhcmdldEJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRhcmdldEhlYWRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTQ0LCAnVEFSR0VUIFVOSVQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy50YXJnZXRVbml0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTgsICdtIC8gcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmMGY5ZmYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxpdmVPdXRwdXRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMiwgJ0NVUlJFTlQgT1VUUFVUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5saXZlT3V0cHV0VmFsdWUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMzQsICc3MiBrbSAvIGhyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMudGFyZ2V0Q29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnRhcmdldEJnR2Z4LFxuICAgICAgdGhpcy50YXJnZXRIZWFkZXJUZXh0LFxuICAgICAgdGhpcy50YXJnZXRVbml0VGV4dCxcbiAgICAgIHRoaXMubGl2ZU91dHB1dExhYmVsLFxuICAgICAgdGhpcy5saXZlT3V0cHV0VmFsdWUsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSHVkQW5kQWN0aW9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmNvbnRyYWN0Q29kZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ZSVC0wMScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyMwYTE2MjgnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMzhiZGY4JyxcbiAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA4LCByaWdodDogOCwgdG9wOiAzLCBib3R0b206IDMgfSxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5jb250cmFjdFRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUnVud2F5IEFwcHJvYWNoIFNwZWVkJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuY29udHJhY3RCcmllZlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NvbnZlcnQgY2FyZ28gamV0IHNwZWVkLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5wcm9ncmVzc1BpbGxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDT05UUkFDVCAxIC8gMTAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5wZXJrQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5jb250cmFjdHNCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKCdDT05UUkFDVFMnLCAxMTAsIDM0LCAweDFlM2E1ZiwgMHgzOGJkZjgsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnRvZ2dsZUNvbnRyYWN0RHJhd2VyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKCdBVURJTyBPTicsIDk2LCAzNCwgMHgxZTI5M2IsIDB4NjQ3NDhiLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnQVVESU8gT04nKTtcbiAgICAgIGlmICghbXV0ZWQpIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuTGFiZWwgPSB0aGlzLm11dGVCdG4uZ2V0RGF0YSgnbGFiZWwnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZEJnLFxuICAgICAgdGhpcy5jb250cmFjdENvZGVUZXh0LFxuICAgICAgdGhpcy5jb250cmFjdFRpdGxlVGV4dCxcbiAgICAgIHRoaXMuY29udHJhY3RCcmllZlRleHQsXG4gICAgICB0aGlzLnByb2dyZXNzUGlsbFRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMucGVya0JhZGdlVGV4dCxcbiAgICAgIHRoaXMuY29udHJhY3RzQnRuLFxuICAgICAgdGhpcy5tdXRlQnRuLFxuICAgIF0pO1xuXG4gICAgLy8gQWN0aW9uIEJhciAoSGludCArIENsZWFyIFJhaWwpXG4gICAgdGhpcy5hY3Rpb25CYXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTUpO1xuICAgIHRoaXMuaGludEJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oJ0hJTlQgKDMpJywgMTI0LCAzOCwgMHgxMzMwNGMsIDB4MzhiZGY4LCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGl2YXRlSGludCgpO1xuICAgIH0pO1xuICAgIHRoaXMuaGludEJ0bkxhYmVsID0gdGhpcy5oaW50QnRuLmdldERhdGEoJ2xhYmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgICB0aGlzLmNsZWFyQnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignQ0xFQVIgUkFJTCcsIDEyNCwgMzgsIDB4MjYxYTI0LCAweGY4NzE3MSwgKCkgPT4ge1xuICAgICAgdGhpcy5jbGVhclJhaWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYWN0aW9uQmFyQ29udGFpbmVyLmFkZChbdGhpcy5oaW50QnRuLCB0aGlzLmNsZWFyQnRuXSk7XG5cbiAgICAvLyBIaW50IC8gU3RhdHVzIEJhbm5lclxuICAgIHRoaXMuaGludEJhbm5lckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1OCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5oaW50QmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaGludEJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmhpbnRCYW5uZXJDb250YWluZXIuYWRkKFt0aGlzLmhpbnRCYW5uZXJCZywgdGhpcy5oaW50QmFubmVyVGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvbXBsZXRpb25PdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc2VhbFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3ZlcmlmaWVkX3NlYWwnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg4MilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuY29tcGxldGVQYW5lbCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4NCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb21wbGV0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNvbXBsZXRlVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTUyLCAnU0NIRU1BIFZFUklGSUVEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnIzRhZGU4MCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuY29tcGxldGVSZXN1bHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE0LCAnNzIga20vaHIgID0gIDIwIG0vcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmNvbXBsZXRlU3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTgsICdNT1ZFUzogMyAoUEFSIDMpICBcdTAwQjcgICsyNTAgUFRTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzg2ZWZhYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLm5leHRDb250cmFjdEJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oJ05FWFQgQ09OVFJBQ1QgXHUyMTkyJywgMjEwLCA0NCwgMHgxNDUzMmQsIDB4NGFkZTgwLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0Q29udHJhY3QoKTtcbiAgICB9KTtcbiAgICB0aGlzLm5leHRCdG5MYWJlbCA9IHRoaXMubmV4dENvbnRyYWN0QnRuLmdldERhdGEoJ2xhYmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdGhpcy5uZXh0Q29udHJhY3RCdG4uc2V0UG9zaXRpb24oMCwgNjIpO1xuXG4gICAgdGhpcy5jb21wbGV0ZVBhbmVsLmFkZChbXG4gICAgICB0aGlzLmNvbXBsZXRlQmcsXG4gICAgICB0aGlzLmNvbXBsZXRlVGl0bGUsXG4gICAgICB0aGlzLmNvbXBsZXRlUmVzdWx0LFxuICAgICAgdGhpcy5jb21wbGV0ZVN0YXRzLFxuICAgICAgdGhpcy5uZXh0Q29udHJhY3RCdG4sXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ29udHJhY3REcmF3ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3ZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOTUpLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQ29udHJhY3REcmF3ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3ZXJDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKHRoaXMudmlld1cgLSA0MCwgNjYwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbih0aGlzLnZpZXdIIC0gNjAsIDQ0MCk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMiwgdGhpcy52aWV3VywgdGhpcy52aWV3SCwgMHgwNDBiMTYsIDAuNzgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBiYWNrZHJvcC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZUNvbnRyYWN0RHJhd2VyKGZhbHNlKSk7XG5cbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwZDFkMzUsIDAuOTgpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxMik7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjkpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDEyKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC1wYW5lbFcgLyAyICsgMjIsIC1wYW5lbEggLyAyICsgMjQsICdGUkVJR0hUIENPTlZFUlNJT04gQ09OVFJBQ1RTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2YwZjlmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IGNsb3NlQnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignQ0xPU0UnLCA4NCwgMzAsIDB4MWUyOTNiLCAweDk0YTNiOCwgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlQ29udHJhY3REcmF3ZXIoZmFsc2UpO1xuICAgIH0pO1xuICAgIGNsb3NlQnRuLnNldFBvc2l0aW9uKHBhbmVsVyAvIDIgLSA1OCwgLXBhbmVsSCAvIDIgKyAyNCk7XG5cbiAgICBwYW5lbC5hZGQoW2JnLCB0aXRsZSwgY2xvc2VCdG5dKTtcblxuICAgIGNvbnN0IGNvbHMgPSBwYW5lbFcgPiA1MjAgPyAyIDogMTtcbiAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKENPTlRSQUNUUy5sZW5ndGggLyBjb2xzKTtcbiAgICBjb25zdCBjZWxsVyA9IChwYW5lbFcgLSA0NCAtIChjb2xzIC0gMSkgKiAxMikgLyBjb2xzO1xuICAgIGNvbnN0IGNlbGxIID0gTWF0aC5taW4oNjIsIChwYW5lbEggLSA4MCAtIChyb3dzIC0gMSkgKiA4KSAvIHJvd3MpO1xuXG4gICAgQ09OVFJBQ1RTLmZvckVhY2goKGMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY29sID0gaWR4ICUgY29scztcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaWR4IC8gY29scyk7XG4gICAgICBjb25zdCBjeCA9IC1wYW5lbFcgLyAyICsgMjIgKyBjb2wgKiAoY2VsbFcgKyAxMikgKyBjZWxsVyAvIDI7XG4gICAgICBjb25zdCBjeSA9IC1wYW5lbEggLyAyICsgNjQgKyByb3cgKiAoY2VsbEggKyA4KSArIGNlbGxIIC8gMjtcblxuICAgICAgY29uc3QgaXNEb25lID0gdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRJZHMuaW5jbHVkZXMoYy5pZCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBpZHggPT09IHRoaXMuY29udHJhY3RJbmRleDtcblxuICAgICAgY29uc3QgaXRlbSA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpO1xuICAgICAgY29uc3QgaWJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGliZy5maWxsU3R5bGUoaXNDdXJyZW50ID8gMHgxNjM2NWMgOiBpc0RvbmUgPyAweDBmMmQyNyA6IDB4MTEyMjNhLCAxKTtcbiAgICAgIGliZy5maWxsUm91bmRlZFJlY3QoLWNlbGxXIC8gMiwgLWNlbGxIIC8gMiwgY2VsbFcsIGNlbGxILCA4KTtcbiAgICAgIGliZy5saW5lU3R5bGUoMS41LCBpc0N1cnJlbnQgPyAweDM4YmRmOCA6IGlzRG9uZSA/IDB4MjJjNTVlIDogMHgzMzQxNTUsIDAuOSk7XG4gICAgICBpYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWNlbGxXIC8gMiwgLWNlbGxIIC8gMiwgY2VsbFcsIGNlbGxILCA4KTtcblxuICAgICAgY29uc3QgY29kZVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC1jZWxsVyAvIDIgKyAxMiwgLTEwLCBgJHtjLmNvZGV9ICAke2MudGl0bGV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgcmF0ZVN0ciA9IGAke2Zvcm1hdENvbXBvdW5kVW5pdChjLnN0YXJ0UmF0ZS5udW0udW5pdHMsIGMuc3RhcnRSYXRlLmRlbi51bml0cyl9ICBcdTIxOTIgICR7Zm9ybWF0Q29tcG91bmRVbml0KGMudGFyZ2V0VW5pdHMubnVtLCBjLnRhcmdldFVuaXRzLmRlbil9YDtcbiAgICAgIGNvbnN0IHN1YlR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC1jZWxsVyAvIDIgKyAxMiwgMTIsIHJhdGVTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogaXNEb25lID8gJyM4NmVmYWMnIDogJyM3ZGQzZmMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHN0YXR1c1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNlbGxXIC8gMiAtIDEyLCAwLCBpc0RvbmUgPyAnXHUyNzEzIERPTkUnIDogYCR7Yy5yYWlsU2xvdHN9IFNURVBgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6IGlzRG9uZSA/ICcjNGFkZTgwJyA6ICcjOTRhM2I4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIGNlbGxXLCBjZWxsSCwgMHgwMDAwMDAsIDApXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnRvZ2dsZUNvbnRyYWN0RHJhd2VyKGZhbHNlKTtcbiAgICAgICAgdGhpcy5sb2FkQ29udHJhY3QoaWR4LCB0cnVlKTtcbiAgICAgIH0pO1xuXG4gICAgICBpdGVtLmFkZChbaWJnLCBjb2RlVHh0LCBzdWJUeHQsIHN0YXR1c1R4dCwgaGl0XSk7XG4gICAgICBwYW5lbC5hZGQoaXRlbSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRyYXdlckNvbnRhaW5lci5hZGQoW2JhY2tkcm9wLCBwYW5lbF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG4gICAgdGhpcy50aXRsZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMzUsICdJTlRFUk5BVElPTkFMIEZSRUlHSFQgJiBBRVJPU1BBQ0UgQ09OVkVSVEVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXROYW1lKCdiYWRnZScpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTg2LCAnRkFDVE9SIFJBSUwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc1NHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXROYW1lKCd0aXRsZScpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTM0LCAnQ2hhaW4gY29udmVyc2lvbiByYXRpb3Mgb24gdGhlIHJhaWwuIEZsaXAgdGlsZXMgdW50aWwgdW53YW50ZWQgdW5pdHMgY2FuY2VsIGRpYWdvbmFsbHkuJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldE5hbWUoJ3N1YnRpdGxlJyk7XG5cbiAgICBjb25zdCBzdGVwcyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMjQsXG4gICAgICAgICdcdTI0NjAgU05BUCBUSUxFUyBUTyBSQUlMICAgXHUwMEI3ICAgXHUyNDYxIFRBUCBUTyBGTElQICAgXHUwMEI3ICAgXHUyNDYyIENBTkNFTCBVTklUUyBESUFHT05BTExZJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldE5hbWUoJ3N0ZXBzJyk7XG5cbiAgICB0aGlzLnRpdGxlU3RhcnRCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKCdTVEFSVCBTSElGVCcsIDI0MCwgNTQsIDB4MGM0YTZlLCAweDM4YmRmOCwgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlU3RhcnRCdG4uc2V0UG9zaXRpb24oMCwgMTAyKTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFt0aGlzLnRpdGxlQmcsIGJhZGdlLCB0aXRsZSwgc3VidGl0bGUsIHN0ZXBzLCB0aGlzLnRpdGxlU3RhcnRCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U25hcCgpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnRpdGxlQ29udGFpbmVyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZVBpbGxCdXR0b24oXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgc3Ryb2tlQ29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChob3ZlcjogYm9vbGVhbikgPT4ge1xuICAgICAgZy5jbGVhcigpO1xuICAgICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCBob3ZlciA/IDEgOiAwLjkyKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICAgIGcubGluZVN0eWxlKGhvdmVyID8gMi41IDogMS41LCBzdHJva2VDb2xvciwgaG92ZXIgPyAxIDogMC44NSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UpO1xuXG4gICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogaCA+PSA0NCA/ICcxOHB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBNYXRoLm1heCh3LCA0NCksIE1hdGgubWF4KGgsIDQ0KSwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgaGl0Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcodHJ1ZSkpO1xuICAgIGhpdC5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXcoZmFsc2UpKTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogYywgc2NhbGU6IDAuOTUsIGR1cmF0aW9uOiA1NSwgeW95bzogdHJ1ZSB9KTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIGMuYWRkKFtnLCBsYmwsIGhpdF0pO1xuICAgIGMuc2V0RGF0YSgnbGFiZWwnLCBsYmwpO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHVibGljIGxvYWRDb250cmFjdChpbmRleDogbnVtYmVyLCB3aXRoQW5pbSA9IHRydWUpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gKChpbmRleCAlIENPTlRSQUNUUy5sZW5ndGgpICsgQ09OVFJBQ1RTLmxlbmd0aCkgJSBDT05UUkFDVFMubGVuZ3RoO1xuICAgIHRoaXMuY29udHJhY3RJbmRleCA9IGNsYW1wZWQ7XG4gICAgdGhpcy5jb250cmFjdCA9IENPTlRSQUNUU1tjbGFtcGVkXTtcbiAgICB0aGlzLnByb2dyZXNzLmN1cnJlbnRDb250cmFjdElkeCA9IGNsYW1wZWQ7XG5cbiAgICB0aGlzLm1vdmVzID0gMDtcbiAgICB0aGlzLmhpbnRzUmVtYWluaW5nID0gdGhpcy5wcm9ncmVzcy5wZXJrc1VubG9ja2VkLmV4dHJhSGludENoYXJnZSA/IDQgOiAzO1xuICAgIHRoaXMuYWN0aXZlSGludCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFRpbGVJZCA9IG51bGw7XG4gICAgdGhpcy5wcmV2Q2FuY2VsQ291bnQgPSAwO1xuICAgIHRoaXMucHJldk1pc21hdGNoQ291bnQgPSAwO1xuICAgIHRoaXMuY29udHJhY3RDb21wbGV0ZWRUaGlzUnVuID0gZmFsc2U7XG5cbiAgICB0aGlzLnNlYWxTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb21wbGV0ZVBhbmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaGludEJhbm5lckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIENsZWFyIG9sZCBzbG90cyAmIG9wZXJhdG9yIHRleHRzICYgdGlsZXNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgcy5nZnguZGVzdHJveSgpO1xuICAgICAgcy5sYWJlbC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc2xvdHMgPSBbXTtcblxuICAgIGZvciAoY29uc3Qgb3Agb2YgdGhpcy5vcGVyYXRvclRleHRzKSBvcC5kZXN0cm95KCk7XG4gICAgdGhpcy5vcGVyYXRvclRleHRzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHR2IG9mIHRoaXMudGlsZVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHR2LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMudGlsZVZpc3VhbHMuY2xlYXIoKTtcblxuICAgIC8vIEJ1aWxkIGFjdGl2ZSB0aWxlcyBmcm9tIGNvbnRyYWN0XG4gICAgdGhpcy50aWxlcyA9IHRoaXMuY29udHJhY3QudGlsZXMubWFwKChkZWYpID0+ICh7XG4gICAgICBpZDogZGVmLmlkLFxuICAgICAgbnVtOiBkZWYubnVtLFxuICAgICAgZGVuOiBkZWYuZGVuLFxuICAgICAgZmxpcHBlZDogQm9vbGVhbihkZWYuZmxpcHBlZCksXG4gICAgICB0YWc6IGRlZi50YWcgPz8gJ2Rpc3QnLFxuICAgICAgZGlzdHJhY3RvcjogQm9vbGVhbihkZWYuZGlzdHJhY3RvciksXG4gICAgICBzbG90SW5kZXg6IG51bGwsXG4gICAgfSkpO1xuXG4gICAgLy8gQ3JlYXRlIHNsb3QgdmlzdWFsc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jb250cmFjdC5yYWlsU2xvdHM7IGkrKykge1xuICAgICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGBTTE9UICR7aSArIDF9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjU1KVxuICAgICAgICAuc2V0RGVwdGgoMTEpO1xuICAgICAgdGhpcy5zbG90cy5wdXNoKHsgaW5kZXg6IGksIHg6IDAsIHk6IDAsIHc6IDE0MCwgaDogMTE4LCBnZngsIGxhYmVsIH0pO1xuICAgIH1cblxuICAgIC8vIENyZWF0ZSBtdWx0aXBsaWNhdGlvbi9lcXVhbHMgb3BlcmF0b3JzIChyYWlsU2xvdHMgJ1x1MDBENycgKyAxICc9JylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY29udHJhY3QucmFpbFNsb3RzICsgMTsgaSsrKSB7XG4gICAgICBjb25zdCBzeW0gPSBpID09PSB0aGlzLmNvbnRyYWN0LnJhaWxTbG90cyA/ICc9JyA6ICdcdTAwRDcnO1xuICAgICAgY29uc3Qgb3AgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBzeW0sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IHN5bSA9PT0gJz0nID8gJzI4cHgnIDogJzI0cHgnLFxuICAgICAgICAgIGNvbG9yOiBzeW0gPT09ICc9JyA/ICcjMzhiZGY4JyA6ICcjNjQ3NDhiJyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDEyKTtcbiAgICAgIHRoaXMub3BlcmF0b3JUZXh0cy5wdXNoKG9wKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgU3RhcnQgUmF0ZSAmIFRhcmdldCBUZXJtaW5hbCB0ZXh0c1xuICAgIHRoaXMuc3RhcnROdW1UZXh0LnNldFRleHQoZm9ybWF0VGVybVRleHQodGhpcy5jb250cmFjdC5zdGFydFJhdGUubnVtKSk7XG4gICAgdGhpcy5zdGFydERlblRleHQuc2V0VGV4dChmb3JtYXRUZXJtVGV4dCh0aGlzLmNvbnRyYWN0LnN0YXJ0UmF0ZS5kZW4pKTtcbiAgICB0aGlzLnRhcmdldFVuaXRUZXh0LnNldFRleHQoXG4gICAgICBmb3JtYXRDb21wb3VuZFVuaXQodGhpcy5jb250cmFjdC50YXJnZXRVbml0cy5udW0sIHRoaXMuY29udHJhY3QudGFyZ2V0VW5pdHMuZGVuKVxuICAgICk7XG5cbiAgICAvLyBDcmVhdGUgVGlsZVZpc3VhbCBmb3IgZWFjaCB0aWxlXG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMudGlsZXMpIHtcbiAgICAgIHRoaXMuY3JlYXRlVGlsZVZpc3VhbCh0aWxlKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlRXZhbHVhdGVDaGFpbihmYWxzZSk7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcblxuICAgIGlmICh3aXRoQW5pbSkge1xuICAgICAgZm9yIChjb25zdCB0diBvZiB0aGlzLnRpbGVWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICAgIHR2LmNvbnRhaW5lci5zZXRBbHBoYSgwKTtcbiAgICAgICAgdHYuY29udGFpbmVyLnkgKz0gMTg7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdHYuY29udGFpbmVyLFxuICAgICAgICAgIGFscGhhOiAxLFxuICAgICAgICAgIHk6IHR2LmhvbWVZLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpbGVWaXN1YWwodGlsZTogQWN0aXZlVGlsZSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNSk7XG4gICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmFpbF90aWxlX21ldGFsJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBoaWdobGlnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHRhZ1BpcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyOCwgNCwgVEFHX0NPTE9SU1t0aWxlLnRhZ10sIDAuOTUpO1xuXG4gICAgY29uc3QgbnVtVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMjIsIGZvcm1hdFRlcm1UZXh0KGdldEVmZmVjdGl2ZU51bSh0aWxlKSksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCBkZW5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDIwLCBmb3JtYXRUZXJtVGV4dChnZXRFZmZlY3RpdmVEZW4odGlsZSkpLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBDb21wYWN0IEZMSVAgcGlsbCBhdCBib3R0b20tcmlnaHQgb2YgdGlsZVxuICAgIGNvbnN0IGZsaXBCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgZmxpcEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmbGlwQmcuZmlsbFN0eWxlKDB4MGYyNzQ0LCAwLjk1KTtcbiAgICBmbGlwQmcuZmlsbFJvdW5kZWRSZWN0KC0yNiwgLTExLCA1MiwgMjIsIDUpO1xuICAgIGZsaXBCZy5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuODUpO1xuICAgIGZsaXBCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjYsIC0xMSwgNTIsIDIyLCA1KTtcbiAgICBjb25zdCBmbGlwTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI3RjMgRkxJUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBmbGlwSGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNTYsIDMwLCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgZmxpcEJ0bi5hZGQoW2ZsaXBCZywgZmxpcExibCwgZmxpcEhpdF0pO1xuXG4gICAgLy8gQ29tcGFjdCBSRU1PVkUgKFx1MDBENykgYnV0dG9uIGF0IHRvcC1yaWdodCB3aGVuIG9uIHJhaWxcbiAgICBjb25zdCByZW1vdmVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgcmVtQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJlbUJnLmZpbGxTdHlsZSgweDQ1MGEwYSwgMC45NSk7XG4gICAgcmVtQmcuZmlsbENpcmNsZSgwLCAwLCAxMik7XG4gICAgcmVtQmcubGluZVN0eWxlKDEuNSwgMHhmODcxNzEsIDAuOSk7XG4gICAgcmVtQmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDEyKTtcbiAgICBjb25zdCByZW1MYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEsICdcdTAwRDcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVjYWNhJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgcmVtSGl0ID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgMTgsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICByZW1vdmVCdG4uYWRkKFtyZW1CZywgcmVtTGJsLCByZW1IaXRdKTtcblxuICAgIC8vIFJlZCBNaXNtYXRjaCBQaWxsIHNob3duIGJlbG93IG1pc29yaWVudGVkIHJhaWwgdGlsZXNcbiAgICBjb25zdCBtaXNtYXRjaFBpbGwgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgbW1CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbW1CZy5maWxsU3R5bGUoMHg3ZjFkMWQsIDAuOTYpO1xuICAgIG1tQmcuZmlsbFJvdW5kZWRSZWN0KC03NiwgLTE2LCAxNTIsIDMyLCA2KTtcbiAgICBtbUJnLmxpbmVTdHlsZSgxLjUsIDB4Zjg3MTcxLCAxKTtcbiAgICBtbUJnLnN0cm9rZVJvdW5kZWRSZWN0KC03NiwgLTE2LCAxNTIsIDMyLCA2KTtcbiAgICBjb25zdCBtaXNtYXRjaFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ2ttXHUwMEIyL2hyIFx1MDBCNyBUQVAgRkxJUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWUyZTInLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBtaXNtYXRjaFBpbGwuYWRkKFttbUJnLCBtaXNtYXRjaFRleHRdKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgcGxhdGUsXG4gICAgICBoaWdobGlnaHRHZngsXG4gICAgICB0YWdQaXAsXG4gICAgICBudW1UZXh0LFxuICAgICAgYmFyR2Z4LFxuICAgICAgZGVuVGV4dCxcbiAgICAgIGZsaXBCdG4sXG4gICAgICByZW1vdmVCdG4sXG4gICAgICBtaXNtYXRjaFBpbGwsXG4gICAgXSk7XG5cbiAgICBjb25zdCB0djogVGlsZVZpc3VhbCA9IHtcbiAgICAgIHRpbGUsXG4gICAgICBjb250YWluZXIsXG4gICAgICBwbGF0ZSxcbiAgICAgIGhpZ2hsaWdodEdmeCxcbiAgICAgIG51bVRleHQsXG4gICAgICBkZW5UZXh0LFxuICAgICAgYmFyR2Z4LFxuICAgICAgdGFnUGlwLFxuICAgICAgZmxpcEJ0bixcbiAgICAgIHJlbW92ZUJ0bixcbiAgICAgIG1pc21hdGNoUGlsbCxcbiAgICAgIG1pc21hdGNoVGV4dCxcbiAgICAgIGlzRmxpcHBpbmc6IGZhbHNlLFxuICAgICAgaXNEcmFnZ2luZzogZmFsc2UsXG4gICAgICBob21lWDogMCxcbiAgICAgIGhvbWVZOiAwLFxuICAgIH07XG5cbiAgICAvLyBNYWluIHRpbGUgaW50ZXJhY3RpdmUgZHJhZyArIHRhcFxuICAgIGNvbnRhaW5lci5zZXRTaXplKHRoaXMudGlsZVcsIHRoaXMudGlsZUgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcbiAgICBjb250YWluZXIuc2V0RGF0YSgndGlsZUlkJywgdGlsZS5pZCk7XG4gICAgdGhpcy5pbnB1dC5zZXREcmFnZ2FibGUoY29udGFpbmVyKTtcblxuICAgIGxldCBkb3duWCA9IDA7XG4gICAgbGV0IGRvd25ZID0gMDtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNvbnRyYWN0Q29tcGxldGVkVGhpc1J1biB8fCB0aGlzLmRyYXdlck9wZW4pIHJldHVybjtcbiAgICAgIGRvd25YID0gcG9pbnRlci54O1xuICAgICAgZG93blkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLnNlbGVjdGVkVGlsZUlkID0gdGlsZS5pZDtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNvbnRyYWN0Q29tcGxldGVkVGhpc1J1biB8fCB0aGlzLmRyYXdlck9wZW4pIHJldHVybjtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGRvd25YLCBkb3duWSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGRpc3QgPCAxMCAmJiAhdHYuaXNGbGlwcGluZykge1xuICAgICAgICBpZiAodGlsZS5zbG90SW5kZXggPT09IG51bGwpIHtcbiAgICAgICAgICAvLyBUYXAgaW4gdHJheSAtPiBzbmFwIGludG8gZmlyc3Qgb3BlbiByYWlsIHNsb3QhXG4gICAgICAgICAgY29uc3Qgb3BlblNsb3QgPSB0aGlzLmZpbmRGaXJzdE9wZW5TbG90KCk7XG4gICAgICAgICAgaWYgKG9wZW5TbG90ICE9PSAtMSkge1xuICAgICAgICAgICAgdGhpcy5wbGFjZVRpbGVJblNsb3QodHYsIG9wZW5TbG90KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zaGFrZVRpbGUodHYpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5TWlzbWF0Y2goKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gVGFwIG9uIHJhaWwgLT4gZmxpcCB1cHNpZGUgZG93biFcbiAgICAgICAgICB0aGlzLmZsaXBUaWxlKHR2KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRGVkaWNhdGVkIEZMSVAgYnV0dG9uIGluc2lkZSB0aWxlICh3b3JrcyBpbiBib3RoIHRyYXkgYW5kIHJhaWwhKVxuICAgIGZsaXBIaXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jb250cmFjdENvbXBsZXRlZFRoaXNSdW4gfHwgdGhpcy5kcmF3ZXJPcGVuKSByZXR1cm47XG4gICAgICB0aGlzLnNlbGVjdGVkVGlsZUlkID0gdGlsZS5pZDtcbiAgICAgIHRoaXMuZmxpcFRpbGUodHYpO1xuICAgIH0pO1xuXG4gICAgLy8gRGVkaWNhdGVkIFJFTU9WRSBidXR0b24gb24gcmFpbCB0aWxlXG4gICAgcmVtSGl0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuY29udHJhY3RDb21wbGV0ZWRUaGlzUnVuIHx8IHRoaXMuZHJhd2VyT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5yZXR1cm5UaWxlVG9UcmF5KHR2KTtcbiAgICB9KTtcblxuICAgIHRoaXMudGlsZVZpc3VhbHMuc2V0KHRpbGUuaWQsIHR2KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZEZpcnN0T3BlblNsb3QoKTogbnVtYmVyIHtcbiAgICBjb25zdCB1c2VkID0gbmV3IFNldChcbiAgICAgIHRoaXMudGlsZXMuZmlsdGVyKCh0KSA9PiB0LnNsb3RJbmRleCAhPT0gbnVsbCkubWFwKCh0KSA9PiB0LnNsb3RJbmRleCBhcyBudW1iZXIpXG4gICAgKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY29udHJhY3QucmFpbFNsb3RzOyBpKyspIHtcbiAgICAgIGlmICghdXNlZC5oYXMoaSkpIHJldHVybiBpO1xuICAgIH1cbiAgICByZXR1cm4gLTE7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRpbGVEcm9wKHR2OiBUaWxlVmlzdWFsKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0di5jb250YWluZXIueDtcbiAgICBjb25zdCBjeSA9IHR2LmNvbnRhaW5lci55O1xuXG4gICAgLy8gQ2hlY2sgaWYgZHJvcHBlZCBuZWFyIGFueSByYWlsIHNsb3RcbiAgICBsZXQgYmVzdFNsb3QgPSAtMTtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oY3gsIGN5LCBzLngsIHMueSk7XG4gICAgICBpZiAoZCA8IE1hdGgubWF4KHMudywgcy5oKSAqIDAuNzIgJiYgZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdFNsb3QgPSBzLmluZGV4O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChiZXN0U2xvdCAhPT0gLTEpIHtcbiAgICAgIHRoaXMucGxhY2VUaWxlSW5TbG90KHR2LCBiZXN0U2xvdCk7XG4gICAgfSBlbHNlIGlmICh0di50aWxlLnNsb3RJbmRleCAhPT0gbnVsbCAmJiBjeSA+IHRoaXMucmFpbFkgKyB0aGlzLnRpbGVIICogMC42NSkge1xuICAgICAgLy8gRHJhZ2dlZCBkb3duIG9mZiB0aGUgcmFpbCAtPiByZXR1cm4gdG8gdHJheVxuICAgICAgdGhpcy5yZXR1cm5UaWxlVG9UcmF5KHR2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbmFwVGlsZVZpc3VhbFRvSG9tZSh0dik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVRpbGVJblNsb3QodHY6IFRpbGVWaXN1YWwsIHRhcmdldFNsb3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHByZXZTbG90ID0gdHYudGlsZS5zbG90SW5kZXg7XG4gICAgaWYgKHByZXZTbG90ID09PSB0YXJnZXRTbG90KSB7XG4gICAgICB0aGlzLnNuYXBUaWxlVmlzdWFsVG9Ib21lKHR2KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJZiBhbm90aGVyIHRpbGUgb2NjdXBpZXMgdGFyZ2V0U2xvdCwgc3dhcCBvciByZXR1cm4gaXQgdG8gdHJheVxuICAgIGNvbnN0IG9jY3VwYW50ID0gdGhpcy50aWxlcy5maW5kKCh0KSA9PiB0LnNsb3RJbmRleCA9PT0gdGFyZ2V0U2xvdCAmJiB0LmlkICE9PSB0di50aWxlLmlkKTtcbiAgICBpZiAob2NjdXBhbnQpIHtcbiAgICAgIG9jY3VwYW50LnNsb3RJbmRleCA9IHByZXZTbG90O1xuICAgIH1cblxuICAgIHR2LnRpbGUuc2xvdEluZGV4ID0gdGFyZ2V0U2xvdDtcbiAgICB0aGlzLm1vdmVzKys7XG4gICAgdGhpcy5hY3RpdmVIaW50ID0gbnVsbDtcbiAgICB0aGlzLmhpbnRCYW5uZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTbmFwKCk7XG4gICAgdGhpcy5yZUV2YWx1YXRlQ2hhaW4odHJ1ZSk7XG4gICAgdGhpcy5wb3NpdGlvblRpbGVzKHRydWUpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJldHVyblRpbGVUb1RyYXkodHY6IFRpbGVWaXN1YWwpOiB2b2lkIHtcbiAgICBpZiAodHYudGlsZS5zbG90SW5kZXggPT09IG51bGwpIHJldHVybjtcbiAgICB0di50aWxlLnNsb3RJbmRleCA9IG51bGw7XG4gICAgdGhpcy5tb3ZlcysrO1xuICAgIHRoaXMuYWN0aXZlSGludCA9IG51bGw7XG4gICAgdGhpcy5oaW50QmFubmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5yZUV2YWx1YXRlQ2hhaW4odHJ1ZSk7XG4gICAgdGhpcy5wb3NpdGlvblRpbGVzKHRydWUpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGZsaXBUaWxlKHR2OiBUaWxlVmlzdWFsKTogdm9pZCB7XG4gICAgaWYgKHR2LmlzRmxpcHBpbmcpIHJldHVybjtcbiAgICB0di5pc0ZsaXBwaW5nID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlGbGlwKCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHYuY29udGFpbmVyLFxuICAgICAgc2NhbGVZOiAwLjA1LFxuICAgICAgZHVyYXRpb246IDk1LFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZUluJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdHYudGlsZS5mbGlwcGVkID0gIXR2LnRpbGUuZmxpcHBlZDtcbiAgICAgICAgdHYubnVtVGV4dC5zZXRUZXh0KGZvcm1hdFRlcm1UZXh0KGdldEVmZmVjdGl2ZU51bSh0di50aWxlKSkpO1xuICAgICAgICB0di5kZW5UZXh0LnNldFRleHQoZm9ybWF0VGVybVRleHQoZ2V0RWZmZWN0aXZlRGVuKHR2LnRpbGUpKSk7XG5cbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0di5jb250YWluZXIsXG4gICAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICAgIGR1cmF0aW9uOiAxMTUsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgdHYuaXNGbGlwcGluZyA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5tb3ZlcysrO1xuICAgICAgICAgICAgdGhpcy5hY3RpdmVIaW50ID0gbnVsbDtcbiAgICAgICAgICAgIHRoaXMuaGludEJhbm5lckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgIHRoaXMucmVFdmFsdWF0ZUNoYWluKHRydWUpO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJSYWlsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbnRyYWN0Q29tcGxldGVkVGhpc1J1bikgcmV0dXJuO1xuICAgIGNvbnN0IGFueVBsYWNlZCA9IHRoaXMudGlsZXMuc29tZSgodCkgPT4gdC5zbG90SW5kZXggIT09IG51bGwpO1xuICAgIGlmICghYW55UGxhY2VkKSByZXR1cm47XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGlsZXMpIHtcbiAgICAgIHQuc2xvdEluZGV4ID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5hY3RpdmVIaW50ID0gbnVsbDtcbiAgICB0aGlzLmhpbnRCYW5uZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnJlRXZhbHVhdGVDaGFpbihmYWxzZSk7XG4gICAgdGhpcy5wb3NpdGlvblRpbGVzKHRydWUpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlSGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb250cmFjdENvbXBsZXRlZFRoaXNSdW4gfHwgdGhpcy5oaW50c1JlbWFpbmluZyA8PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlNaXNtYXRjaCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBoaW50ID0gY29tcHV0ZUhpbnQodGhpcy5jb250cmFjdCwgdGhpcy50aWxlcywgdGhpcy5ldmFsdWF0aW9uKTtcbiAgICBpZiAoIWhpbnQpIHJldHVybjtcblxuICAgIHRoaXMuaGludHNSZW1haW5pbmctLTtcbiAgICB0aGlzLnByb2dyZXNzLmhpbnRzVXNlZFRvdGFsKys7XG4gICAgdGhpcy5hY3RpdmVIaW50ID0gaGludDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlIaW50KCk7XG5cbiAgICB0aGlzLnNob3dIaW50QmFubmVyKGhpbnQubWVzc2FnZSwgMHgwYzRhNmUsIDB4MzhiZGY4KTtcblxuICAgIC8vIFB1bHNlIHRoZSByZWNvbW1lbmRlZCB0aWxlXG4gICAgY29uc3QgdHYgPSB0aGlzLnRpbGVWaXN1YWxzLmdldChoaW50LnRpbGVJZCk7XG4gICAgaWYgKHR2KSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0di5jb250YWluZXIsXG4gICAgICAgIHNjYWxlOiAxLjA5LFxuICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDEsXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVRpbGVGZWVkYmFja1N0eWxlcygpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dIaW50QmFubmVyKG1zZzogc3RyaW5nLCBmaWxsQ29sb3I6IG51bWJlciwgc3Ryb2tlQ29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0VGV4dChtc2cpO1xuICAgIGNvbnN0IHBhZFggPSAyMDtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHRoaXMudmlld1cgLSA0MCwgdGhpcy5oaW50QmFubmVyVGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCBiaCA9IDMyO1xuICAgIHRoaXMuaGludEJhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5oaW50QmFubmVyQmcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMC45NCk7XG4gICAgdGhpcy5oaW50QmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgdGhpcy5oaW50QmFubmVyQmcubGluZVN0eWxlKDEuNSwgc3Ryb2tlQ29sb3IsIDAuOTUpO1xuICAgIHRoaXMuaGludEJhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgdGhpcy5oaW50QmFubmVyQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNoYWtlVGlsZSh0djogVGlsZVZpc3VhbCk6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0di5jb250YWluZXIpO1xuICAgIGNvbnN0IGJhc2VYID0gdHYuaG9tZVg7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR2LmNvbnRhaW5lcixcbiAgICAgIHg6IGJhc2VYICsgMTAsXG4gICAgICBkdXJhdGlvbjogNDUsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAzLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdHYuY29udGFpbmVyLnggPSBiYXNlWDtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlRXZhbHVhdGVDaGFpbihwbGF5RmVlZGJhY2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmV2YWx1YXRpb24gPSBldmFsdWF0ZUNoYWluKHRoaXMuY29udHJhY3QsIHRoaXMudGlsZXMpO1xuXG4gICAgLy8gVXBkYXRlIExpdmUgT3V0cHV0IFRlcm1pbmFsXG4gICAgY29uc3QgdmFsU3RyID0gZm9ybWF0RmluYWxWYWx1ZShcbiAgICAgIHRoaXMuZXZhbHVhdGlvbi5udW1lcmljVmFsdWUsXG4gICAgICB0aGlzLmNvbnRyYWN0LnByZWNpc2lvbixcbiAgICAgIHRoaXMuY29udHJhY3QucmVzdWx0UHJlZml4XG4gICAgKTtcbiAgICB0aGlzLmxpdmVPdXRwdXRWYWx1ZS5zZXRUZXh0KGAke3ZhbFN0cn0gJHt0aGlzLmV2YWx1YXRpb24ucmVzdWx0aW5nVW5pdFN0cn1gKTtcblxuICAgIGlmICh0aGlzLmV2YWx1YXRpb24uaXNDb21wbGV0ZSkge1xuICAgICAgdGhpcy5saXZlT3V0cHV0VmFsdWUuc2V0Q29sb3IoJyM0YWRlODAnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZXZhbHVhdGlvbi5taXNtYXRjaGVzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMubGl2ZU91dHB1dFZhbHVlLnNldENvbG9yKCcjZjg3MTcxJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGl2ZU91dHB1dFZhbHVlLnNldENvbG9yKCcjZTJlOGYwJyk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVUaWxlRmVlZGJhY2tTdHlsZXMoKTtcbiAgICB0aGlzLmRyYXdDYW5jZWxsYXRpb25TbGFzaGVzKHBsYXlGZWVkYmFjayk7XG5cbiAgICBpZiAocGxheUZlZWRiYWNrKSB7XG4gICAgICBpZiAodGhpcy5ldmFsdWF0aW9uLm1pc21hdGNoZXMubGVuZ3RoID4gdGhpcy5wcmV2TWlzbWF0Y2hDb3VudCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlNaXNtYXRjaCgpO1xuICAgICAgICBmb3IgKGNvbnN0IG1tIG9mIHRoaXMuZXZhbHVhdGlvbi5taXNtYXRjaGVzKSB7XG4gICAgICAgICAgY29uc3QgcGxhY2VkID0gdGhpcy5ldmFsdWF0aW9uLnBsYWNlZC5maW5kKChwKSA9PiBwLnNsb3RJbmRleCA9PT0gbW0uc2xvdEluZGV4KTtcbiAgICAgICAgICBpZiAocGxhY2VkKSB7XG4gICAgICAgICAgICBjb25zdCB0diA9IHRoaXMudGlsZVZpc3VhbHMuZ2V0KHBsYWNlZC50aWxlLmlkKTtcbiAgICAgICAgICAgIGlmICh0dikgdGhpcy5zaGFrZVRpbGUodHYpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmV2YWx1YXRpb24uY2FuY2VsbGF0aW9ucy5sZW5ndGggPiB0aGlzLnByZXZDYW5jZWxDb3VudCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDYW5jZWwodGhpcy5ldmFsdWF0aW9uLmNhbmNlbGxhdGlvbnMubGVuZ3RoIC0gMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2Q2FuY2VsQ291bnQgPSB0aGlzLmV2YWx1YXRpb24uY2FuY2VsbGF0aW9ucy5sZW5ndGg7XG4gICAgdGhpcy5wcmV2TWlzbWF0Y2hDb3VudCA9IHRoaXMuZXZhbHVhdGlvbi5taXNtYXRjaGVzLmxlbmd0aDtcblxuICAgIGlmICh0aGlzLmV2YWx1YXRpb24uaXNDb21wbGV0ZSAmJiAhdGhpcy5jb250cmFjdENvbXBsZXRlZFRoaXNSdW4pIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29udHJhY3RWZXJpZmllZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGlsZUZlZWRiYWNrU3R5bGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc21hdGNoQnlTbG90ID0gbmV3IE1hcCh0aGlzLmV2YWx1YXRpb24ubWlzbWF0Y2hlcy5tYXAoKG0pID0+IFttLnNsb3RJbmRleCwgbV0pKTtcblxuICAgIC8vIERpbSBjYW5jZWxsZWQgc3RhcnQtcmF0ZSB1bml0c1xuICAgIGNvbnN0IHN0YXJ0Q2FuY2VsbGVkID0gdGhpcy5ldmFsdWF0aW9uLmNhbmNlbGxlZFVuaXRzWzBdO1xuICAgIGNvbnN0IHN0YXJ0TnVtQ2FuY2VsbGVkID0gT2JqZWN0LmtleXMoc3RhcnRDYW5jZWxsZWQ/Lm51bSA/PyB7fSkubGVuZ3RoID4gMDtcbiAgICBjb25zdCBzdGFydERlbkNhbmNlbGxlZCA9IE9iamVjdC5rZXlzKHN0YXJ0Q2FuY2VsbGVkPy5kZW4gPz8ge30pLmxlbmd0aCA+IDA7XG4gICAgdGhpcy5zdGFydE51bVRleHQuc2V0QWxwaGEoc3RhcnROdW1DYW5jZWxsZWQgPyAwLjQ1IDogMSk7XG4gICAgdGhpcy5zdGFydERlblRleHQuc2V0QWxwaGEoc3RhcnREZW5DYW5jZWxsZWQgPyAwLjQ1IDogMSk7XG5cbiAgICAvLyBQZXItdGlsZSB2aXN1YWxzXG4gICAgY29uc3QgY2hhaW5JbmRleEJ5VGlsZUlkID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcbiAgICB0aGlzLmV2YWx1YXRpb24ucGxhY2VkLmZvckVhY2goKHAsIGlkeCkgPT4gY2hhaW5JbmRleEJ5VGlsZUlkLnNldChwLnRpbGUuaWQsIGlkeCArIDEpKTtcblxuICAgIGZvciAoY29uc3QgdHYgb2YgdGhpcy50aWxlVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgY29uc3Qgb25SYWlsID0gdHYudGlsZS5zbG90SW5kZXggIT09IG51bGw7XG4gICAgICB0di5yZW1vdmVCdG4uc2V0VmlzaWJsZShvblJhaWwgJiYgIXRoaXMuY29udHJhY3RDb21wbGV0ZWRUaGlzUnVuKTtcblxuICAgICAgY29uc3QgY2hhaW5JZHggPSBjaGFpbkluZGV4QnlUaWxlSWQuZ2V0KHR2LnRpbGUuaWQpO1xuICAgICAgY29uc3QgY2FuY2VsbGVkID0gY2hhaW5JZHggIT09IHVuZGVmaW5lZCA/IHRoaXMuZXZhbHVhdGlvbi5jYW5jZWxsZWRVbml0c1tjaGFpbklkeF0gOiBudWxsO1xuICAgICAgY29uc3QgbnVtQ2FuY2VsbGVkID0gY2FuY2VsbGVkID8gT2JqZWN0LmtleXMoY2FuY2VsbGVkLm51bSkubGVuZ3RoID4gMCA6IGZhbHNlO1xuICAgICAgY29uc3QgZGVuQ2FuY2VsbGVkID0gY2FuY2VsbGVkID8gT2JqZWN0LmtleXMoY2FuY2VsbGVkLmRlbikubGVuZ3RoID4gMCA6IGZhbHNlO1xuXG4gICAgICB0di5udW1UZXh0LnNldEFscGhhKG51bUNhbmNlbGxlZCA/IDAuNDUgOiAxKTtcbiAgICAgIHR2LmRlblRleHQuc2V0QWxwaGEoZGVuQ2FuY2VsbGVkID8gMC40NSA6IDEpO1xuXG4gICAgICBjb25zdCBtbSA9IG9uUmFpbCA/IG1pc21hdGNoQnlTbG90LmdldCh0di50aWxlLnNsb3RJbmRleCBhcyBudW1iZXIpIDogdW5kZWZpbmVkO1xuICAgICAgdHYuaGlnaGxpZ2h0R2Z4LmNsZWFyKCk7XG5cbiAgICAgIGlmIChtbSkge1xuICAgICAgICAvLyBCcmlnaHQgcmVkIGVycm9yIGZyYW1lICYgbWFuZ2xlZCB1bml0IGNhbGxvdXRcbiAgICAgICAgdHYuaGlnaGxpZ2h0R2Z4LmxpbmVTdHlsZSgzLCAweGVmNDQ0NCwgMSk7XG4gICAgICAgIHR2LmhpZ2hsaWdodEdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICAtdGhpcy50aWxlVyAvIDIgKyAyLFxuICAgICAgICAgIC10aGlzLnRpbGVIIC8gMiArIDIsXG4gICAgICAgICAgdGhpcy50aWxlVyAtIDQsXG4gICAgICAgICAgdGhpcy50aWxlSCAtIDQsXG4gICAgICAgICAgMTBcbiAgICAgICAgKTtcbiAgICAgICAgdHYuaGlnaGxpZ2h0R2Z4LmZpbGxTdHlsZSgweGVmNDQ0NCwgMC4xNik7XG4gICAgICAgIHR2LmhpZ2hsaWdodEdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgICAgLXRoaXMudGlsZVcgLyAyICsgMixcbiAgICAgICAgICAtdGhpcy50aWxlSCAvIDIgKyAyLFxuICAgICAgICAgIHRoaXMudGlsZVcgLSA0LFxuICAgICAgICAgIHRoaXMudGlsZUggLSA0LFxuICAgICAgICAgIDEwXG4gICAgICAgICk7XG4gICAgICAgIHR2Lm1pc21hdGNoVGV4dC5zZXRUZXh0KGAke21tLm1hbmdsZWRVbml0U3RyfWApO1xuICAgICAgICB0di5taXNtYXRjaFBpbGwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHR2Lm1pc21hdGNoUGlsbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlSGludCAmJiB0aGlzLmFjdGl2ZUhpbnQudGlsZUlkID09PSB0di50aWxlLmlkKSB7XG4gICAgICAgICAgdHYuaGlnaGxpZ2h0R2Z4LmxpbmVTdHlsZSgzLCAweGZiYmYyNCwgMSk7XG4gICAgICAgICAgdHYuaGlnaGxpZ2h0R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAgICAgLXRoaXMudGlsZVcgLyAyIC0gMixcbiAgICAgICAgICAgIC10aGlzLnRpbGVIIC8gMiAtIDIsXG4gICAgICAgICAgICB0aGlzLnRpbGVXICsgNCxcbiAgICAgICAgICAgIHRoaXMudGlsZUggKyA0LFxuICAgICAgICAgICAgMTFcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2UgaWYgKG9uUmFpbCAmJiAobnVtQ2FuY2VsbGVkIHx8IGRlbkNhbmNlbGxlZCkpIHtcbiAgICAgICAgICB0di5oaWdobGlnaHRHZngubGluZVN0eWxlKDIsIDB4MjJjNTVlLCAwLjg1KTtcbiAgICAgICAgICB0di5oaWdobGlnaHRHZnguc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgICAgICAtdGhpcy50aWxlVyAvIDIgKyAyLFxuICAgICAgICAgICAgLXRoaXMudGlsZUggLyAyICsgMixcbiAgICAgICAgICAgIHRoaXMudGlsZVcgLSA0LFxuICAgICAgICAgICAgdGhpcy50aWxlSCAtIDQsXG4gICAgICAgICAgICAxMFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldENoYWluTm9kZVBvcyhjaGFpbklkeDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBpZiAoY2hhaW5JZHggPT09IDApIHtcbiAgICAgIHJldHVybiB7IHg6IHRoaXMuc3RhcnRDb250YWluZXIueCwgeTogdGhpcy5zdGFydENvbnRhaW5lci55IH07XG4gICAgfVxuICAgIGNvbnN0IHBsYWNlZEVudHJ5ID0gdGhpcy5ldmFsdWF0aW9uLnBsYWNlZFtjaGFpbklkeCAtIDFdO1xuICAgIGlmICghcGxhY2VkRW50cnkpIHJldHVybiB7IHg6IHRoaXMuc3RhcnRDb250YWluZXIueCwgeTogdGhpcy5zdGFydENvbnRhaW5lci55IH07XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbcGxhY2VkRW50cnkuc2xvdEluZGV4XTtcbiAgICByZXR1cm4gc2xvdCA/IHsgeDogc2xvdC54LCB5OiBzbG90LnkgfSA6IHsgeDogdGhpcy5zdGFydENvbnRhaW5lci54LCB5OiB0aGlzLnN0YXJ0Q29udGFpbmVyLnkgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhbmNlbGxhdGlvblNsYXNoZXMoc3Bhd25TcGFya3M6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNsYXNoR2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBzbGFzaEhhbGZXID0gTWF0aC5taW4oNDYsIHRoaXMudGlsZVcgKiAwLjMyKTtcbiAgICBjb25zdCBzbGFzaEhhbGZIID0gMTI7XG4gICAgY29uc3QgdW5pdE9mZnNldFkgPSAyMTtcblxuICAgIHRoaXMuZXZhbHVhdGlvbi5jYW5jZWxsYXRpb25zLmZvckVhY2goKHBhaXIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZnJvbVBvcyA9IHRoaXMuZ2V0Q2hhaW5Ob2RlUG9zKHBhaXIuZnJvbUNoYWluSWR4KTtcbiAgICAgIGNvbnN0IHRvUG9zID0gdGhpcy5nZXRDaGFpbk5vZGVQb3MocGFpci50b0NoYWluSWR4KTtcblxuICAgICAgY29uc3QgZnkgPSBmcm9tUG9zLnkgKyAocGFpci5mcm9tU2lkZSA9PT0gJ251bScgPyAtdW5pdE9mZnNldFkgOiB1bml0T2Zmc2V0WSk7XG4gICAgICBjb25zdCB0eSA9IHRvUG9zLnkgKyAocGFpci50b1NpZGUgPT09ICdudW0nID8gLXVuaXRPZmZzZXRZIDogdW5pdE9mZnNldFkpO1xuXG4gICAgICBjb25zdCBjb2xvciA9IGlkeCAlIDIgPT09IDAgPyAweDM4YmRmOCA6IDB4MzRkMzk5O1xuXG4gICAgICAvLyBTdWJ0bGUgZ2xvd2luZyBkaWFnb25hbCBsaW5rIGJlYW0gY29ubmVjdGluZyB0aGUgdHdvIGNhbmNlbGxlZCB1bml0c1xuICAgICAgdGhpcy5zbGFzaEdmeC5saW5lU3R5bGUoMiwgY29sb3IsIDAuMzUpO1xuICAgICAgdGhpcy5zbGFzaEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuc2xhc2hHZngubW92ZVRvKGZyb21Qb3MueCwgZnkpO1xuICAgICAgdGhpcy5zbGFzaEdmeC5saW5lVG8odG9Qb3MueCwgdHkpO1xuICAgICAgdGhpcy5zbGFzaEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIENyaXNwIGRpYWdvbmFsIHNsYXNoIHRocm91Z2ggRlJPTSB1bml0XG4gICAgICB0aGlzLnNsYXNoR2Z4LmxpbmVTdHlsZSgzLjUsIGNvbG9yLCAwLjk4KTtcbiAgICAgIHRoaXMuc2xhc2hHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnNsYXNoR2Z4Lm1vdmVUbyhmcm9tUG9zLnggLSBzbGFzaEhhbGZXLCBmeSArIHNsYXNoSGFsZkgpO1xuICAgICAgdGhpcy5zbGFzaEdmeC5saW5lVG8oZnJvbVBvcy54ICsgc2xhc2hIYWxmVywgZnkgLSBzbGFzaEhhbGZIKTtcbiAgICAgIHRoaXMuc2xhc2hHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBDcmlzcCBkaWFnb25hbCBzbGFzaCB0aHJvdWdoIFRPIHVuaXRcbiAgICAgIHRoaXMuc2xhc2hHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnNsYXNoR2Z4Lm1vdmVUbyh0b1Bvcy54IC0gc2xhc2hIYWxmVywgdHkgKyBzbGFzaEhhbGZIKTtcbiAgICAgIHRoaXMuc2xhc2hHZngubGluZVRvKHRvUG9zLnggKyBzbGFzaEhhbGZXLCB0eSAtIHNsYXNoSGFsZkgpO1xuICAgICAgdGhpcy5zbGFzaEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEx1bWlub3VzIGNvcmUgaGlnaGxpZ2h0IGluc2lkZSBlYWNoIHNsYXNoXG4gICAgICB0aGlzLnNsYXNoR2Z4LmxpbmVTdHlsZSgxLjIsIDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgdGhpcy5zbGFzaEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuc2xhc2hHZngubW92ZVRvKGZyb21Qb3MueCAtIHNsYXNoSGFsZlcgKyA0LCBmeSArIHNsYXNoSGFsZkggLSAxKTtcbiAgICAgIHRoaXMuc2xhc2hHZngubGluZVRvKGZyb21Qb3MueCArIHNsYXNoSGFsZlcgLSA0LCBmeSAtIHNsYXNoSGFsZkggKyAxKTtcbiAgICAgIHRoaXMuc2xhc2hHZngubW92ZVRvKHRvUG9zLnggLSBzbGFzaEhhbGZXICsgNCwgdHkgKyBzbGFzaEhhbGZIIC0gMSk7XG4gICAgICB0aGlzLnNsYXNoR2Z4LmxpbmVUbyh0b1Bvcy54ICsgc2xhc2hIYWxmVyAtIDQsIHR5IC0gc2xhc2hIYWxmSCArIDEpO1xuICAgICAgdGhpcy5zbGFzaEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGlmIChzcGF3blNwYXJrcyAmJiBpZHggPj0gdGhpcy5wcmV2Q2FuY2VsQ291bnQpIHtcbiAgICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KGNvbG9yKTtcbiAgICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZW1pdFBhcnRpY2xlQXQoKGZyb21Qb3MueCArIHRvUG9zLngpIC8gMiwgKGZ5ICsgdHkpIC8gMiwgMTQpO1xuICAgICAgICB0aGlzLnNwYXJrRW1pdHRlci5lbWl0UGFydGljbGVBdCh0b1Bvcy54LCB0eSwgOCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvbnRyYWN0VmVyaWZpZWQoKTogdm9pZCB7XG4gICAgdGhpcy5jb250cmFjdENvbXBsZXRlZFRoaXNSdW4gPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8ucGxheVN0YW1wKCk7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgyMCk7XG5cbiAgICAvLyBDYWxjdWxhdGUgc2NvcmVcbiAgICBjb25zdCBwYXJCb251cyA9IHRoaXMubW92ZXMgPD0gdGhpcy5jb250cmFjdC5wYXJNb3ZlcyA/IDE1MCA6IDYwO1xuICAgIGNvbnN0IGhpbnRCb251cyA9IHRoaXMuaGludHNSZW1haW5pbmcgKiA0MDtcbiAgICBjb25zdCBlYXJuZWQgPSAxMDAgKyBwYXJCb251cyArIGhpbnRCb251cztcblxuICAgIGlmICghdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRJZHMuaW5jbHVkZXModGhpcy5jb250cmFjdC5pZCkpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3MuY29tcGxldGVkSWRzLnB1c2godGhpcy5jb250cmFjdC5pZCk7XG4gICAgfVxuICAgIGNvbnN0IHByZXZCZXN0ID0gdGhpcy5wcm9ncmVzcy5iZXN0U2NvcmVzW3RoaXMuY29udHJhY3QuaWRdID8/IDA7XG4gICAgaWYgKGVhcm5lZCA+IHByZXZCZXN0KSB7XG4gICAgICB0aGlzLnByb2dyZXNzLnRvdGFsU2NvcmUgKz0gZWFybmVkIC0gcHJldkJlc3Q7XG4gICAgICB0aGlzLnByb2dyZXNzLmJlc3RTY29yZXNbdGhpcy5jb250cmFjdC5pZF0gPSBlYXJuZWQ7XG4gICAgfVxuXG4gICAgLy8gVW5sb2NrIEJsdWVwcmludCBQZXJrcyBhdCBtaWxlc3RvbmVzXG4gICAgaWYgKHRoaXMucHJvZ3Jlc3MuY29tcGxldGVkSWRzLmxlbmd0aCA+PSAzKSB7XG4gICAgICB0aGlzLnByb2dyZXNzLnBlcmtzVW5sb2NrZWQuYXV0b09yaWVudFByZXZpZXcgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRJZHMubGVuZ3RoID49IDUpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3MucGVya3NVbmxvY2tlZC5leHRyYUhpbnRDaGFyZ2UgPSB0cnVlO1xuICAgIH1cbiAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnByb2dyZXNzKTtcblxuICAgIC8vIFN0YW1wIHRoZSBnbG93aW5nIGdyZWVuIFZFUklGSUVEIHNlYWwgY2xlYW5seSBvbiB0aGUgY29ybmVyIG9mIHRoZSBUYXJnZXQgdGVybWluYWwhXG4gICAgY29uc3Qgc2VhbFggPSB0aGlzLnRhcmdldENvbnRhaW5lci54ICsgdGhpcy50aWxlVyAqIDAuNDI7XG4gICAgY29uc3Qgc2VhbFkgPSB0aGlzLnRhcmdldENvbnRhaW5lci55IC0gdGhpcy50aWxlSCAqIDAuNDY7XG4gICAgdGhpcy5zZWFsU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oc2VhbFgsIHNlYWxZKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldFNjYWxlKDEuNilcbiAgICAgIC5zZXRSb3RhdGlvbigtMC4yMik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zZWFsU3ByaXRlLFxuICAgICAgYWxwaGE6IDAuOTYsXG4gICAgICBzY2FsZTogMC4yNyxcbiAgICAgIHJvdGF0aW9uOiAtMC4xLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDA0KTtcbiAgICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KDB4NGFkZTgwKTtcbiAgICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZW1pdFBhcnRpY2xlQXQoc2VhbFgsIHNlYWxZLCAyMik7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy50cmF5TGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBTaG93IENlcnRpZmljYXRpb24gQ2FyZFxuICAgIGNvbnN0IHN0YXJ0U3RyID0gYCR7Zm9ybWF0VGVybVRleHQodGhpcy5jb250cmFjdC5zdGFydFJhdGUubnVtKX0gLyAke2Zvcm1hdFRlcm1UZXh0KHRoaXMuY29udHJhY3Quc3RhcnRSYXRlLmRlbil9YDtcbiAgICBjb25zdCBmaW5hbFZhbCA9IGZvcm1hdEZpbmFsVmFsdWUoXG4gICAgICB0aGlzLmV2YWx1YXRpb24ubnVtZXJpY1ZhbHVlLFxuICAgICAgdGhpcy5jb250cmFjdC5wcmVjaXNpb24sXG4gICAgICB0aGlzLmNvbnRyYWN0LnJlc3VsdFByZWZpeFxuICAgICk7XG4gICAgY29uc3QgdGFyZ2V0VW5pdFN0ciA9IGZvcm1hdENvbXBvdW5kVW5pdChcbiAgICAgIHRoaXMuY29udHJhY3QudGFyZ2V0VW5pdHMubnVtLFxuICAgICAgdGhpcy5jb250cmFjdC50YXJnZXRVbml0cy5kZW5cbiAgICApO1xuXG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy5jb250cmFjdEluZGV4ID09PSBDT05UUkFDVFMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLmNvbXBsZXRlVGl0bGUuc2V0VGV4dChpc0xhc3QgPyAnQUxMIENPTlRSQUNUUyBWRVJJRklFRCEnIDogJ1NDSEVNQSBWRVJJRklFRCcpO1xuICAgIHRoaXMuY29tcGxldGVSZXN1bHQuc2V0VGV4dChgJHtzdGFydFN0cn0gID0gICR7ZmluYWxWYWx9ICR7dGFyZ2V0VW5pdFN0cn1gKTtcbiAgICB0aGlzLmNvbXBsZXRlU3RhdHMuc2V0VGV4dChcbiAgICAgIGBNT1ZFUzogJHt0aGlzLm1vdmVzfSAoUEFSICR7dGhpcy5jb250cmFjdC5wYXJNb3Zlc30pICBcdTAwQjcgICske2Vhcm5lZH0gUFRTYFxuICAgICk7XG4gICAgdGhpcy5uZXh0QnRuTGFiZWwuc2V0VGV4dChpc0xhc3QgPyAnUkVQTEFZIEZST00gRlJULTAxIFx1MjE5MicgOiAnTkVYVCBDT05UUkFDVCBcdTIxOTInKTtcblxuICAgIHRoaXMuY29tcGxldGVQYW5lbC5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDApLnNldFNjYWxlKDAuOTIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNvbXBsZXRlUGFuZWwsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGRlbGF5OiAxNjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRDb250cmFjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuY29udHJhY3RJbmRleCArIDEpICUgQ09OVFJBQ1RTLmxlbmd0aDtcbiAgICB0aGlzLmxvYWRDb250cmFjdChuZXh0SWR4LCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlQ29udHJhY3REcmF3ZXIoZm9yY2VTdGF0ZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmRyYXdlck9wZW4gPSBmb3JjZVN0YXRlICE9PSB1bmRlZmluZWQgPyBmb3JjZVN0YXRlIDogIXRoaXMuZHJhd2VyT3BlbjtcbiAgICBpZiAodGhpcy5kcmF3ZXJPcGVuKSB7XG4gICAgICB0aGlzLnJlYnVpbGRDb250cmFjdERyYXdlcigpO1xuICAgICAgdGhpcy5kcmF3ZXJDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmF3ZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGV2OiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZHJhd2VyT3Blbikge1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdFc2NhcGUnKSB0aGlzLnRvZ2dsZUNvbnRyYWN0RHJhd2VyKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jb250cmFjdENvbXBsZXRlZFRoaXNSdW4pIHtcbiAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0Q29udHJhY3QoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnS2V5UicgfHwgZXYuY29kZSA9PT0gJ0tleUYnKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgLy8gRmxpcCBzZWxlY3RlZCB0aWxlLCBvciByaWdodG1vc3QgcGxhY2VkIHJhaWwgdGlsZVxuICAgICAgbGV0IHRhcmdldFR2ID0gdGhpcy5zZWxlY3RlZFRpbGVJZCA/IHRoaXMudGlsZVZpc3VhbHMuZ2V0KHRoaXMuc2VsZWN0ZWRUaWxlSWQpIDogdW5kZWZpbmVkO1xuICAgICAgaWYgKCF0YXJnZXRUdiAmJiB0aGlzLmV2YWx1YXRpb24ucGxhY2VkLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgbGFzdCA9IHRoaXMuZXZhbHVhdGlvbi5wbGFjZWRbdGhpcy5ldmFsdWF0aW9uLnBsYWNlZC5sZW5ndGggLSAxXTtcbiAgICAgICAgdGFyZ2V0VHYgPSB0aGlzLnRpbGVWaXN1YWxzLmdldChsYXN0LnRpbGUuaWQpO1xuICAgICAgfVxuICAgICAgaWYgKHRhcmdldFR2KSB0aGlzLmZsaXBUaWxlKHRhcmdldFR2KTtcbiAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdCYWNrc3BhY2UnIHx8IGV2LmNvZGUgPT09ICdEZWxldGUnKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuZXZhbHVhdGlvbi5wbGFjZWQubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBsYXN0ID0gdGhpcy5ldmFsdWF0aW9uLnBsYWNlZFt0aGlzLmV2YWx1YXRpb24ucGxhY2VkLmxlbmd0aCAtIDFdO1xuICAgICAgICBjb25zdCB0diA9IHRoaXMudGlsZVZpc3VhbHMuZ2V0KGxhc3QudGlsZS5pZCk7XG4gICAgICAgIGlmICh0dikgdGhpcy5yZXR1cm5UaWxlVG9UcmF5KHR2KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlIJykge1xuICAgICAgdGhpcy5hY3RpdmF0ZUhpbnQoKTtcbiAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlDJykge1xuICAgICAgdGhpcy5jbGVhclJhaWwoKTtcbiAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bkxhYmVsLnNldFRleHQobXV0ZWQgPyAnTVVURUQnIDogJ0FVRElPIE9OJyk7XG4gICAgfSBlbHNlIGlmIChldi5rZXkgPj0gJzEnICYmIGV2LmtleSA8PSAnNicpIHtcbiAgICAgIGNvbnN0IGlkeCA9IHBhcnNlSW50KGV2LmtleSwgMTApIC0gMTtcbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLnRpbGVzW2lkeF07XG4gICAgICBpZiAodGlsZSkge1xuICAgICAgICBjb25zdCB0diA9IHRoaXMudGlsZVZpc3VhbHMuZ2V0KHRpbGUuaWQpO1xuICAgICAgICBpZiAodHYpIHtcbiAgICAgICAgICBpZiAodGlsZS5zbG90SW5kZXggPT09IG51bGwpIHtcbiAgICAgICAgICAgIGNvbnN0IG9wZW4gPSB0aGlzLmZpbmRGaXJzdE9wZW5TbG90KCk7XG4gICAgICAgICAgICBpZiAob3BlbiAhPT0gLTEpIHRoaXMucGxhY2VUaWxlSW5TbG90KHR2LCBvcGVuKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5mbGlwVGlsZSh0dik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2xvdEhpZ2hsaWdodHMoZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBjb25zdCBvY2N1cGllZCA9IHRoaXMudGlsZXMuc29tZSgodCkgPT4gdC5zbG90SW5kZXggPT09IHMuaW5kZXgpO1xuICAgICAgY29uc3QgaXNIb3ZlciA9XG4gICAgICAgIGRyYWdYID4gLTUwMCAmJlxuICAgICAgICBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGRyYWdYLCBkcmFnWSwgcy54LCBzLnkpIDwgTWF0aC5tYXgocy53LCBzLmgpICogMC43MjtcbiAgICAgIHMuZ2Z4LmNsZWFyKCk7XG4gICAgICBzLmdmeC5maWxsU3R5bGUoaXNIb3ZlciA/IDB4MGVhNWU5IDogMHgwYjFjMzYsIGlzSG92ZXIgPyAwLjI1IDogMC42NSk7XG4gICAgICBzLmdmeC5maWxsUm91bmRlZFJlY3Qocy54IC0gcy53IC8gMiwgcy55IC0gcy5oIC8gMiwgcy53LCBzLmgsIDEwKTtcbiAgICAgIHMuZ2Z4LmxpbmVTdHlsZShpc0hvdmVyID8gMi41IDogMS41LCBpc0hvdmVyID8gMHg3ZGQzZmMgOiAweDM4YmRmOCwgaXNIb3ZlciA/IDEgOiAwLjQ1KTtcbiAgICAgIHMuZ2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHMueCAtIHMudyAvIDIsIHMueSAtIHMuaCAvIDIsIHMudywgcy5oLCAxMCk7XG4gICAgICBzLmxhYmVsLnNldFZpc2libGUoIW9jY3VwaWVkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYWlsUHVsc2UoKTogdm9pZCB7XG4gICAgdGhpcy5yYWlsUHVsc2VHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc3RhcnRDb250YWluZXIgfHwgIXRoaXMudGFyZ2V0Q29udGFpbmVyKSByZXR1cm47XG5cbiAgICBjb25zdCBsZWZ0WCA9IHRoaXMuc3RhcnRDb250YWluZXIueCArIHRoaXMudGlsZVcgKiAwLjQ7XG4gICAgY29uc3QgcmlnaHRYID0gdGhpcy50YXJnZXRDb250YWluZXIueCAtIHRoaXMudGlsZVcgKiAwLjU1O1xuICAgIGlmIChyaWdodFggPD0gbGVmdFgpIHJldHVybjtcblxuICAgIGNvbnN0IHNwYW4gPSByaWdodFggLSBsZWZ0WDtcbiAgICBjb25zdCB0ID0gKHRoaXMucHVsc2VUaW1lICogMC40MikgJSAxO1xuICAgIGNvbnN0IHB4ID0gbGVmdFggKyBzcGFuICogdDtcblxuICAgIGNvbnN0IGNvbG9yID0gdGhpcy5ldmFsdWF0aW9uPy5pc0NvbXBsZXRlXG4gICAgICA/IDB4NGFkZTgwXG4gICAgICA6ICh0aGlzLmV2YWx1YXRpb24/Lm1pc21hdGNoZXMubGVuZ3RoID8/IDApID4gMFxuICAgICAgPyAweGY4NzE3MVxuICAgICAgOiAweDM4YmRmODtcblxuICAgIHRoaXMucmFpbFB1bHNlR2Z4LmZpbGxTdHlsZShjb2xvciwgMC43NSk7XG4gICAgdGhpcy5yYWlsUHVsc2VHZnguZmlsbENpcmNsZShweCwgdGhpcy5yYWlsWSwgNCk7XG4gICAgdGhpcy5yYWlsUHVsc2VHZnguZmlsbFN0eWxlKGNvbG9yLCAwLjIyKTtcbiAgICB0aGlzLnJhaWxQdWxzZUdmeC5maWxsQ2lyY2xlKHB4LCB0aGlzLnJhaWxZLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEFsbCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA1MjA7XG5cbiAgICAvLyAxKSBCYWNrZ3JvdW5kIGNvdmVyIHNjYWxpbmdcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFN1YnRsZSB0ZWNobmljYWwgdmlnbmV0dGUgYm9yZGVyXG4gICAgdGhpcy5ncmlkT3ZlcmxheS5jbGVhcigpO1xuICAgIHRoaXMuZ3JpZE92ZXJsYXkubGluZVN0eWxlKDEsIDB4MzhiZGY4LCAwLjE0KTtcbiAgICB0aGlzLmdyaWRPdmVybGF5LnN0cm9rZVJlY3QoMTIsIDEyLCB3IC0gMjQsIGggLSAyNCk7XG5cbiAgICAvLyAyKSBUb3AgSFVEIEJhclxuICAgIGNvbnN0IGh1ZEggPSBpc0NvbXBhY3QgPyA2MiA6IDc2O1xuICAgIHRoaXMuaHVkQmcuY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxTdHlsZSgweDA3MTIyNCwgMC44OCk7XG4gICAgdGhpcy5odWRCZy5maWxsUmVjdCgwLCAwLCB3LCBodWRIKTtcbiAgICB0aGlzLmh1ZEJnLmxpbmVTdHlsZSgxLjUsIDB4MWUzYTVmLCAwLjkpO1xuICAgIHRoaXMuaHVkQmcubGluZUJldHdlZW4oMCwgaHVkSCwgdywgaHVkSCk7XG5cbiAgICBjb25zdCBzYWZlTGVmdCA9IGlzQ29tcGFjdCA/IDU2IDogMjI7IC8vIEtlZXAgY2xlYXIgb2YgbW9iaWxlIGhvc3QgbWVudSBvbiBuYXJyb3cvcGhvbmUgdmlld3BvcnRzXG4gICAgdGhpcy5jb250cmFjdENvZGVUZXh0LnNldFBvc2l0aW9uKHNhZmVMZWZ0LCBpc0NvbXBhY3QgPyAyMCA6IDI1KTtcbiAgICB0aGlzLmNvbnRyYWN0VGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE2cHgnIDogJzIwcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHNhZmVMZWZ0ICsgdGhpcy5jb250cmFjdENvZGVUZXh0LndpZHRoICsgMTIsIGlzQ29tcGFjdCA/IDIwIDogMjUpO1xuICAgIHRoaXMuY29udHJhY3RCcmllZlRleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oc2FmZUxlZnQsIGlzQ29tcGFjdCA/IDQ0IDogNTMpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChNYXRoLm1heCgyNDAsIHcgLSAzODApKTtcblxuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3IC0gNjQsIGh1ZEggLyAyKTtcbiAgICB0aGlzLmNvbnRyYWN0c0J0bi5zZXRQb3NpdGlvbih3IC0gMTc2LCBodWRIIC8gMik7XG4gICAgdGhpcy5wcm9ncmVzc1BpbGxUZXh0LnNldFBvc2l0aW9uKHcgLSAyNDYsIGlzQ29tcGFjdCA/IDIxIDogMjUpO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFBvc2l0aW9uKHcgLSAyNDYsIGlzQ29tcGFjdCA/IDQzIDogNTApO1xuICAgIHRoaXMucGVya0JhZGdlVGV4dC5zZXRQb3NpdGlvbih3IC0gMzc1LCBpc0NvbXBhY3QgPyA0MyA6IDUwKTtcblxuICAgIC8vIDMpIENvbXB1dGUgUmFpbCBUaWxlIFNpemluZyAmIFBvc2l0aW9uc1xuICAgIC8vIE5vZGVzIG9uIHJhaWw6IDEgU3RhcnQgKyByYWlsU2xvdHMgKyAxIFRhcmdldFxuICAgIGNvbnN0IHRvdGFsTm9kZXMgPSAyICsgdGhpcy5jb250cmFjdC5yYWlsU2xvdHM7XG4gICAgY29uc3QgYXZhaWxXID0gdyAtIChpc0NvbXBhY3QgPyAzMiA6IDc2KTtcbiAgICBjb25zdCBnYXAgPSBpc0NvbXBhY3QgPyAyMiA6IDM0O1xuICAgIGNvbnN0IHJhd1RpbGVXID0gKGF2YWlsVyAtIGdhcCAqICh0b3RhbE5vZGVzIC0gMSkpIC8gdG90YWxOb2RlcztcbiAgICB0aGlzLnRpbGVXID0gTWF0aC5tYXgoOTQsIE1hdGgubWluKDE2MiwgTWF0aC5mbG9vcihyYXdUaWxlVykpKTtcbiAgICB0aGlzLnRpbGVIID0gTWF0aC5tYXgoODIsIE1hdGgubWluKDEzMCwgTWF0aC5mbG9vcih0aGlzLnRpbGVXICogMC44KSkpO1xuXG4gICAgdGhpcy5yYWlsWSA9IE1hdGgucm91bmQoaHVkSCArIChoIC0gaHVkSCkgKiAoaXNDb21wYWN0ID8gMC4zIDogMC4zMSkpO1xuICAgIHRoaXMudHJheVkgPSBNYXRoLnJvdW5kKGggLSBNYXRoLm1heCg4NCwgdGhpcy50aWxlSCAqIDAuNjgpKTtcblxuICAgIGNvbnN0IHRvdGFsUmFpbFcgPSB0b3RhbE5vZGVzICogdGhpcy50aWxlVyArICh0b3RhbE5vZGVzIC0gMSkgKiBnYXA7XG4gICAgY29uc3Qgc3RhcnRYID0gKHcgLSB0b3RhbFJhaWxXKSAvIDIgKyB0aGlzLnRpbGVXIC8gMjtcblxuICAgIC8vIERyYXcgaG9yaXpvbnRhbCBtZXRhbGxpYyBjb252ZXJzaW9uIHJhaWwgdHJhY2sgYmVoaW5kIHNsb3RzXG4gICAgdGhpcy5yYWlsVHJhY2tHZnguY2xlYXIoKTtcbiAgICBjb25zdCByYWlsTGVmdCA9IHN0YXJ0WCAtIHRoaXMudGlsZVcgKiAwLjU2O1xuICAgIGNvbnN0IHJhaWxSaWdodCA9IHN0YXJ0WCArICh0b3RhbE5vZGVzIC0gMSkgKiAodGhpcy50aWxlVyArIGdhcCkgKyB0aGlzLnRpbGVXICogMC41NjtcbiAgICB0aGlzLnJhaWxUcmFja0dmeC5maWxsU3R5bGUoMHgwYzFlMzgsIDAuOSk7XG4gICAgdGhpcy5yYWlsVHJhY2tHZnguZmlsbFJvdW5kZWRSZWN0KHJhaWxMZWZ0LCB0aGlzLnJhaWxZIC0gMTQsIHJhaWxSaWdodCAtIHJhaWxMZWZ0LCAyOCwgNik7XG4gICAgdGhpcy5yYWlsVHJhY2tHZngubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjQ1KTtcbiAgICB0aGlzLnJhaWxUcmFja0dmeC5saW5lQmV0d2VlbihyYWlsTGVmdCArIDgsIHRoaXMucmFpbFkgLSA4LCByYWlsUmlnaHQgLSA4LCB0aGlzLnJhaWxZIC0gOCk7XG4gICAgdGhpcy5yYWlsVHJhY2tHZngubGluZUJldHdlZW4ocmFpbExlZnQgKyA4LCB0aGlzLnJhaWxZICsgOCwgcmFpbFJpZ2h0IC0gOCwgdGhpcy5yYWlsWSArIDgpO1xuXG4gICAgLy8gUG9zaXRpb24gU3RhcnQgUmF0ZSBBbmNob3JcbiAgICB0aGlzLnN0YXJ0Q29udGFpbmVyLnNldFBvc2l0aW9uKHN0YXJ0WCwgdGhpcy5yYWlsWSk7XG4gICAgY29uc3Qgc3RhcnRTY2FsZVggPSB0aGlzLnRpbGVXIC8gTE9DS0VEX1BMQVRFX0JPRFkudztcbiAgICBjb25zdCBzdGFydFNjYWxlWSA9ICh0aGlzLnRpbGVIICsgMTQpIC8gTE9DS0VEX1BMQVRFX0JPRFkuaDtcbiAgICB0aGlzLnN0YXJ0UGxhdGUuc2V0U2NhbGUoc3RhcnRTY2FsZVgsIHN0YXJ0U2NhbGVZKTtcbiAgICB0aGlzLnN0YXJ0QmFkZ2VUZXh0LnNldFBvc2l0aW9uKDAsIC10aGlzLnRpbGVIICogMC40MSk7XG4gICAgdGhpcy5zdGFydE51bVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTVweCcgOiAnMTlweCcpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgLXRoaXMudGlsZUggKiAwLjE2KTtcbiAgICB0aGlzLnN0YXJ0RGVuVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbigwLCB0aGlzLnRpbGVIICogMC4xOSk7XG4gICAgdGhpcy5zdGFydEJhckdmeC5jbGVhcigpO1xuICAgIHRoaXMuc3RhcnRCYXJHZngubGluZVN0eWxlKDIuNSwgMHhmYmJmMjQsIDAuOTUpO1xuICAgIHRoaXMuc3RhcnRCYXJHZngubGluZUJldHdlZW4oLXRoaXMudGlsZVcgKiAwLjM0LCAyLCB0aGlzLnRpbGVXICogMC4zNCwgMik7XG5cbiAgICAvLyBQb3NpdGlvbiBSYWlsIFNsb3RzICYgT3BlcmF0b3IgU3ltYm9sc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSBzdGFydFggKyAoaSArIDEpICogKHRoaXMudGlsZVcgKyBnYXApO1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2xvdHNbaV07XG4gICAgICBzLnggPSBzeDtcbiAgICAgIHMueSA9IHRoaXMucmFpbFk7XG4gICAgICBzLncgPSB0aGlzLnRpbGVXO1xuICAgICAgcy5oID0gdGhpcy50aWxlSDtcbiAgICAgIHMubGFiZWwuc2V0UG9zaXRpb24oc3gsIHRoaXMucmFpbFkpO1xuXG4gICAgICBpZiAodGhpcy5vcGVyYXRvclRleHRzW2ldKSB7XG4gICAgICAgIHRoaXMub3BlcmF0b3JUZXh0c1tpXS5zZXRQb3NpdGlvbihzeCAtICh0aGlzLnRpbGVXICsgZ2FwKSAvIDIsIHRoaXMucmFpbFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIFRhcmdldCBUZXJtaW5hbCAmICc9JyBvcGVyYXRvclxuICAgIGNvbnN0IHRhcmdldFggPSBzdGFydFggKyAodGhpcy5zbG90cy5sZW5ndGggKyAxKSAqICh0aGlzLnRpbGVXICsgZ2FwKTtcbiAgICBjb25zdCB0YXJnZXRXID0gTWF0aC5tYXgodGhpcy50aWxlVyArIDEwLCBpc0NvbXBhY3QgPyAxMjQgOiAxNjgpO1xuICAgIGNvbnN0IHRhcmdldEggPSB0aGlzLnRpbGVIICsgMTY7XG4gICAgdGhpcy50YXJnZXRDb250YWluZXIuc2V0UG9zaXRpb24odGFyZ2V0WCwgdGhpcy5yYWlsWSk7XG5cbiAgICBpZiAodGhpcy5vcGVyYXRvclRleHRzW3RoaXMuc2xvdHMubGVuZ3RoXSkge1xuICAgICAgdGhpcy5vcGVyYXRvclRleHRzW3RoaXMuc2xvdHMubGVuZ3RoXS5zZXRQb3NpdGlvbihcbiAgICAgICAgdGFyZ2V0WCAtICh0aGlzLnRpbGVXICsgZ2FwKSAvIDIsXG4gICAgICAgIHRoaXMucmFpbFlcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy50YXJnZXRCZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMudGFyZ2V0QmdHZnguZmlsbFN0eWxlKDB4MGExYzM0LCAwLjk2KTtcbiAgICB0aGlzLnRhcmdldEJnR2Z4LmZpbGxSb3VuZGVkUmVjdCgtdGFyZ2V0VyAvIDIsIC10YXJnZXRIIC8gMiwgdGFyZ2V0VywgdGFyZ2V0SCwgMTApO1xuICAgIHRoaXMudGFyZ2V0QmdHZngubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjkpO1xuICAgIHRoaXMudGFyZ2V0QmdHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXRhcmdldFcgLyAyLCAtdGFyZ2V0SCAvIDIsIHRhcmdldFcsIHRhcmdldEgsIDEwKTtcbiAgICB0aGlzLnRhcmdldEJnR2Z4LmxpbmVTdHlsZSgxLCAweDFlM2E1ZiwgMC45KTtcbiAgICB0aGlzLnRhcmdldEJnR2Z4LmxpbmVCZXR3ZWVuKC10YXJnZXRXIC8gMiArIDEyLCAyLCB0YXJnZXRXIC8gMiAtIDEyLCAyKTtcblxuICAgIHRoaXMudGFyZ2V0SGVhZGVyVGV4dC5zZXRQb3NpdGlvbigwLCAtdGFyZ2V0SCAqIDAuMzYpO1xuICAgIHRoaXMudGFyZ2V0VW5pdFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTZweCcgOiAnMjFweCcpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgLXRhcmdldEggKiAwLjE0KTtcbiAgICB0aGlzLmxpdmVPdXRwdXRMYWJlbC5zZXRQb3NpdGlvbigwLCB0YXJnZXRIICogMC4xMik7XG4gICAgdGhpcy5saXZlT3V0cHV0VmFsdWVcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgdGFyZ2V0SCAqIDAuMzIpO1xuXG4gICAgdGhpcy5kcmF3U2xvdEhpZ2hsaWdodHMoLTk5OSwgLTk5OSk7XG5cbiAgICAvLyA0KSBBY3Rpb24gQmFyICYgSGludCBCYW5uZXJcbiAgICBjb25zdCByYWlsQm90dG9tID0gdGhpcy5yYWlsWSArIHRoaXMudGlsZUggLyAyO1xuICAgIGNvbnN0IHRyYXlUb3AgPSB0aGlzLnRyYXlZIC0gdGhpcy50aWxlSCAvIDIgLSAoaCA8IDQ1MCA/IDIgOiAxNCk7XG4gICAgY29uc3QgYWN0aW9uWSA9IE1hdGgucm91bmQoKHJhaWxCb3R0b20gKyB0cmF5VG9wKSAvIDIpO1xuICAgIHRoaXMuYWN0aW9uQmFyQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBhY3Rpb25ZKTtcbiAgICB0aGlzLmFjdGlvbkJhckNvbnRhaW5lci5zZXRTY2FsZShoIDwgNDUwID8gMC44NCA6IDEpO1xuICAgIHRoaXMuaGludEJ0bi5zZXRQb3NpdGlvbigtNzIsIDApO1xuICAgIHRoaXMuY2xlYXJCdG4uc2V0UG9zaXRpb24oNzIsIDApO1xuXG4gICAgdGhpcy5oaW50QmFubmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBhY3Rpb25ZIC0gKGlzQ29tcGFjdCA/IDI4IDogNDApKTtcblxuICAgIC8vIDUpIFRvb2xib3ggVHJheSBCYWNrZHJvcFxuICAgIGNvbnN0IHNob3dUcmF5TGJsID0gaCA+PSA0NTAgJiYgIXRoaXMuY29udHJhY3RDb21wbGV0ZWRUaGlzUnVuO1xuICAgIGNvbnN0IHRyYXlIID0gdGhpcy50aWxlSCArIChzaG93VHJheUxibCA/IDUwIDogMjApO1xuICAgIGNvbnN0IHRyYXlXID0gTWF0aC5taW4odyAtIDMyLCBNYXRoLm1heCg0NjAsIHRoaXMudGlsZXMubGVuZ3RoICogKHRoaXMudGlsZVcgKyAyMikgKyA0OCkpO1xuICAgIHRoaXMudHJheUdmeC5jbGVhcigpO1xuICAgIHRoaXMudHJheUdmeC5maWxsU3R5bGUoMHgwODE1MjksIDAuODgpO1xuICAgIHRoaXMudHJheUdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB3IC8gMiAtIHRyYXlXIC8gMixcbiAgICAgIHRoaXMudHJheVkgLSB0cmF5SCAvIDIgKyAoc2hvd1RyYXlMYmwgPyA2IDogMTIpLFxuICAgICAgdHJheVcsXG4gICAgICB0cmF5SCxcbiAgICAgIDEyXG4gICAgKTtcbiAgICB0aGlzLnRyYXlHZngubGluZVN0eWxlKDEuNSwgMHgxZTNhNWYsIDAuOTUpO1xuICAgIHRoaXMudHJheUdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHcgLyAyIC0gdHJheVcgLyAyLFxuICAgICAgdGhpcy50cmF5WSAtIHRyYXlIIC8gMiArIChzaG93VHJheUxibCA/IDYgOiAxMiksXG4gICAgICB0cmF5VyxcbiAgICAgIHRyYXlILFxuICAgICAgMTJcbiAgICApO1xuICAgIHRoaXMudHJheUxhYmVsLnNldFZpc2libGUoc2hvd1RyYXlMYmwpLnNldFBvc2l0aW9uKHcgLyAyLCB0aGlzLnRyYXlZIC0gdHJheUggLyAyICsgMTgpO1xuXG4gICAgLy8gNikgUmVzaXplICYgUG9zaXRpb24gYWxsIENvbnZlcnNpb24gVGlsZXNcbiAgICB0aGlzLnBvc2l0aW9uVGlsZXMoZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlVGlsZUZlZWRiYWNrU3R5bGVzKCk7XG4gICAgdGhpcy5kcmF3Q2FuY2VsbGF0aW9uU2xhc2hlcyhmYWxzZSk7XG5cbiAgICAvLyA3KSBDb21wbGV0aW9uIE92ZXJsYXlcbiAgICBjb25zdCBjcFcgPSBNYXRoLm1pbih3IC0gMzYsIDQ2MCk7XG4gICAgY29uc3QgY3BIID0gMTkwO1xuICAgIHRoaXMuY29tcGxldGVQYW5lbC5zZXRQb3NpdGlvbih3IC8gMiwgdGhpcy50cmF5WSAtIDEyKTtcbiAgICB0aGlzLmNvbXBsZXRlQmcuY2xlYXIoKTtcbiAgICB0aGlzLmNvbXBsZXRlQmcuZmlsbFN0eWxlKDB4MDcxYTE4LCAwLjk2KTtcbiAgICB0aGlzLmNvbXBsZXRlQmcuZmlsbFJvdW5kZWRSZWN0KC1jcFcgLyAyLCAtY3BIIC8gMiwgY3BXLCBjcEgsIDE0KTtcbiAgICB0aGlzLmNvbXBsZXRlQmcubGluZVN0eWxlKDIuNSwgMHgyMmM1NWUsIDEpO1xuICAgIHRoaXMuY29tcGxldGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtY3BXIC8gMiwgLWNwSCAvIDIsIGNwVywgY3BILCAxNCk7XG5cbiAgICAvLyA4KSBUaXRsZSBPdmVybGF5XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCA3NDApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDMyLCAzNDApO1xuICAgIHRoaXMudGl0bGVCZy5jbGVhcigpO1xuICAgIHRoaXMudGl0bGVCZy5maWxsU3R5bGUoMHgwNTBlMWMsIDAuODIpO1xuICAgIHRoaXMudGl0bGVCZy5maWxsUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCk7XG4gICAgdGhpcy50aXRsZUJnLmZpbGxTdHlsZSgweDBhMTkzMCwgMC45Nik7XG4gICAgdGhpcy50aXRsZUJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICB0aGlzLnRpdGxlQmcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjkpO1xuICAgIHRoaXMudGl0bGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcblxuICAgIGNvbnN0IHN0ZXBzVHh0ID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXRCeU5hbWUoJ3N0ZXBzJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsO1xuICAgIGlmIChzdGVwc1R4dCkgc3RlcHNUeHQuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDQ4KTtcbiAgICBjb25zdCBzdWJUeHQgPSB0aGlzLnRpdGxlQ29udGFpbmVyLmdldEJ5TmFtZSgnc3VidGl0bGUnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGw7XG4gICAgaWYgKHN1YlR4dCkgc3ViVHh0LnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSA0OCk7XG5cbiAgICBpZiAodGhpcy5kcmF3ZXJPcGVuKSB7XG4gICAgICB0aGlzLnJlYnVpbGRDb250cmFjdERyYXdlcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25UaWxlcyhhbmltYXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gdGhpcy52aWV3VyA8IDkwMCB8fCB0aGlzLnZpZXdIIDwgNTIwO1xuICAgIGNvbnN0IHRyYXlUaWxlcyA9IHRoaXMudGlsZXMuZmlsdGVyKCh0KSA9PiB0LnNsb3RJbmRleCA9PT0gbnVsbCk7XG4gICAgY29uc3QgdHJheUdhcCA9IGlzQ29tcGFjdCA/IDE0IDogMjI7XG4gICAgY29uc3QgdG90YWxUcmF5VyA9XG4gICAgICB0cmF5VGlsZXMubGVuZ3RoICogdGhpcy50aWxlVyArIE1hdGgubWF4KDAsIHRyYXlUaWxlcy5sZW5ndGggLSAxKSAqIHRyYXlHYXA7XG4gICAgY29uc3QgdHJheVN0YXJ0WCA9ICh0aGlzLnZpZXdXIC0gdG90YWxUcmF5VykgLyAyICsgdGhpcy50aWxlVyAvIDI7XG5cbiAgICBjb25zdCBwbGF0ZVNjYWxlWCA9IHRoaXMudGlsZVcgLyBNRVRBTF9QTEFURV9CT0RZLnc7XG4gICAgY29uc3QgcGxhdGVTY2FsZVkgPSB0aGlzLnRpbGVIIC8gTUVUQUxfUExBVEVfQk9EWS5oO1xuXG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMudGlsZXMpIHtcbiAgICAgIGNvbnN0IHR2ID0gdGhpcy50aWxlVmlzdWFscy5nZXQodGlsZS5pZCk7XG4gICAgICBpZiAoIXR2KSBjb250aW51ZTtcblxuICAgICAgLy8gUmVzaXplIHRpbGUgaW50ZXJuYWxzXG4gICAgICB0di5wbGF0ZS5zZXRTY2FsZShwbGF0ZVNjYWxlWCwgcGxhdGVTY2FsZVkpO1xuICAgICAgdHYuY29udGFpbmVyLnNldFNpemUodGhpcy50aWxlVywgdGhpcy50aWxlSCk7XG4gICAgICB0di50YWdQaXAuc2V0UG9zaXRpb24oMCwgLXRoaXMudGlsZUggLyAyICsgOCk7XG4gICAgICB0di5udW1UZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCAtdGhpcy50aWxlSCAqIDAuMTgpO1xuICAgICAgdHYuZGVuVGV4dFxuICAgICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKVxuICAgICAgICAuc2V0UG9zaXRpb24oMCwgdGhpcy50aWxlSCAqIDAuMTYpO1xuICAgICAgdHYuYmFyR2Z4LmNsZWFyKCk7XG4gICAgICB0di5iYXJHZngubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjkpO1xuICAgICAgdHYuYmFyR2Z4LmxpbmVCZXR3ZWVuKC10aGlzLnRpbGVXICogMC4zNCwgLTEsIHRoaXMudGlsZVcgKiAwLjM0LCAtMSk7XG5cbiAgICAgIHR2LmZsaXBCdG4uc2V0UG9zaXRpb24oMCwgdGhpcy50aWxlSCAvIDIgLSAxNCk7XG4gICAgICB0di5yZW1vdmVCdG4uc2V0UG9zaXRpb24odGhpcy50aWxlVyAvIDIgLSAxMCwgLXRoaXMudGlsZUggLyAyICsgMTApO1xuICAgICAgdHYubWlzbWF0Y2hQaWxsLnNldFBvc2l0aW9uKDAsIHRoaXMudGlsZUggLyAyICsgMjIpO1xuXG4gICAgICAvLyBDb21wdXRlIHRhcmdldCBob21lIHBvc2l0aW9uXG4gICAgICBpZiAodGlsZS5zbG90SW5kZXggIT09IG51bGwpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbdGlsZS5zbG90SW5kZXhdO1xuICAgICAgICB0di5ob21lWCA9IHNsb3QgPyBzbG90LnggOiB0aGlzLnZpZXdXIC8gMjtcbiAgICAgICAgdHYuaG9tZVkgPSBzbG90ID8gc2xvdC55IDogdGhpcy5yYWlsWTtcbiAgICAgICAgdHYuY29udGFpbmVyLnNldERlcHRoKDMwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHRyYXlJZHggPSB0cmF5VGlsZXMuaW5kZXhPZih0aWxlKTtcbiAgICAgICAgdHYuaG9tZVggPSB0cmF5U3RhcnRYICsgdHJheUlkeCAqICh0aGlzLnRpbGVXICsgdHJheUdhcCk7XG4gICAgICAgIHR2LmhvbWVZID0gdGhpcy50cmF5WSArIDE0O1xuICAgICAgICB0di5jb250YWluZXIuc2V0RGVwdGgoMjUpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXR2LmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogdHYuY29udGFpbmVyLFxuICAgICAgICAgICAgeDogdHYuaG9tZVgsXG4gICAgICAgICAgICB5OiB0di5ob21lWSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0di5jb250YWluZXIuc2V0UG9zaXRpb24odHYuaG9tZVgsIHR2LmhvbWVZKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc25hcFRpbGVWaXN1YWxUb0hvbWUodHY6IFRpbGVWaXN1YWwpOiB2b2lkIHtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHYuY29udGFpbmVyLFxuICAgICAgeDogdHYuaG9tZVgsXG4gICAgICB5OiB0di5ob21lWSxcbiAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkVGV4dHMoKTogdm9pZCB7XG4gICAgdGhpcy5jb250cmFjdENvZGVUZXh0LnNldFRleHQodGhpcy5jb250cmFjdC5jb2RlKTtcbiAgICB0aGlzLmNvbnRyYWN0VGl0bGVUZXh0LnNldFRleHQodGhpcy5jb250cmFjdC50aXRsZSk7XG4gICAgdGhpcy5jb250cmFjdEJyaWVmVGV4dC5zZXRUZXh0KHRoaXMuY29udHJhY3QuYnJpZWYpO1xuICAgIHRoaXMucHJvZ3Jlc3NQaWxsVGV4dC5zZXRUZXh0KGBDT05UUkFDVCAke3RoaXMuY29udHJhY3RJbmRleCArIDF9IC8gJHtDT05UUkFDVFMubGVuZ3RofWApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5wcm9ncmVzcy50b3RhbFNjb3JlfWApO1xuICAgIHRoaXMuaGludEJ0bkxhYmVsLnNldFRleHQoYEhJTlQgKCR7dGhpcy5oaW50c1JlbWFpbmluZ30pYCk7XG5cbiAgICBpZiAodGhpcy5wcm9ncmVzcy5wZXJrc1VubG9ja2VkLmV4dHJhSGludENoYXJnZSkge1xuICAgICAgdGhpcy5wZXJrQmFkZ2VUZXh0LnNldFRleHQoJ1BFUks6ICsxIEhJTlQgQ0hBUkdFJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnByb2dyZXNzLnBlcmtzVW5sb2NrZWQuYXV0b09yaWVudFByZXZpZXcpIHtcbiAgICAgIHRoaXMucGVya0JhZGdlVGV4dC5zZXRUZXh0KCdQRVJLOiBTUEVDSUFMSVNUIFJBTksnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wZXJrQmFkZ2VUZXh0LnNldFRleHQoJycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnNjZW5lLnBhdXNlKCksXG4gICAgICByZXN1bWU6ICgpID0+IHRoaXMuc2NlbmUucmVzdW1lKCksXG4gICAgICBsb2FkQ29udHJhY3Q6IChpZHg6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHRoaXMubG9hZENvbnRyYWN0KGlkeCwgZmFsc2UpO1xuICAgICAgfSxcbiAgICAgIHNvbHZlQ3VycmVudEZvckRlYnVnOiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgLy8gUGxhY2UgYWxsIG5vbi1kaXN0cmFjdG9yIHRpbGVzIGluIG9yZGVyIGFuZCBvcmllbnQgdGhlbSBjbGVhbmx5XG4gICAgICAgIGNvbnN0IG5lZWRlZCA9IHRoaXMudGlsZXMuZmlsdGVyKCh0KSA9PiAhdC5kaXN0cmFjdG9yKTtcbiAgICAgICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGlsZXMpIHQuc2xvdEluZGV4ID0gbnVsbDtcbiAgICAgICAgbmVlZGVkLmZvckVhY2goKHRpbGUsIGlkeCkgPT4ge1xuICAgICAgICAgIHRpbGUuc2xvdEluZGV4ID0gaWR4O1xuICAgICAgICAgIC8vIFRyeSBjdXJyZW50IG9yaWVudGF0aW9uOyBpZiBtaXNtYXRjaCwgZmxpcFxuICAgICAgICAgIGNvbnN0IGV2YWxOb3cgPSBldmFsdWF0ZUNoYWluKHRoaXMuY29udHJhY3QsIHRoaXMudGlsZXMpO1xuICAgICAgICAgIGlmIChldmFsTm93Lm1pc21hdGNoZXMuc29tZSgobSkgPT4gbS5zbG90SW5kZXggPT09IGlkeCkpIHtcbiAgICAgICAgICAgIHRpbGUuZmxpcHBlZCA9ICF0aWxlLmZsaXBwZWQ7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IHR2ID0gdGhpcy50aWxlVmlzdWFscy5nZXQodGlsZS5pZCk7XG4gICAgICAgICAgaWYgKHR2KSB7XG4gICAgICAgICAgICB0di5udW1UZXh0LnNldFRleHQoZm9ybWF0VGVybVRleHQoZ2V0RWZmZWN0aXZlTnVtKHRpbGUpKSk7XG4gICAgICAgICAgICB0di5kZW5UZXh0LnNldFRleHQoZm9ybWF0VGVybVRleHQoZ2V0RWZmZWN0aXZlRGVuKHRpbGUpKSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5yZUV2YWx1YXRlQ2hhaW4odHJ1ZSk7XG4gICAgICAgIHRoaXMucG9zaXRpb25UaWxlcyhmYWxzZSk7XG4gICAgICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICAgICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMucHJvZ3Jlc3MudG90YWxTY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmhpbnRzUmVtYWluaW5nLFxuICAgICAgY29udHJhY3RJbmRleDogdGhpcy5jb250cmFjdEluZGV4LFxuICAgICAgY29udHJhY3RDb2RlOiB0aGlzLmNvbnRyYWN0LmNvZGUsXG4gICAgICBjb21wbGV0ZWRDb3VudDogdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRJZHMubGVuZ3RoLFxuICAgICAgdG90YWxDb250cmFjdHM6IENPTlRSQUNUUy5sZW5ndGgsXG4gICAgICBwbGFjZWRDb3VudDogdGhpcy5ldmFsdWF0aW9uPy5wbGFjZWQubGVuZ3RoID8/IDAsXG4gICAgICBjYW5jZWxsYXRpb25Db3VudDogdGhpcy5ldmFsdWF0aW9uPy5jYW5jZWxsYXRpb25zLmxlbmd0aCA/PyAwLFxuICAgICAgbWlzbWF0Y2hDb3VudDogdGhpcy5ldmFsdWF0aW9uPy5taXNtYXRjaGVzLmxlbmd0aCA/PyAwLFxuICAgICAgaXNDb21wbGV0ZTogdGhpcy5ldmFsdWF0aW9uPy5pc0NvbXBsZXRlID8/IGZhbHNlLFxuICAgICAgbW92ZXM6IHRoaXMubW92ZXMsXG4gICAgICBoaW50c1JlbWFpbmluZzogdGhpcy5oaW50c1JlbWFpbmluZyxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMudmlld1cgLyAyKSwgeTogTWF0aC5yb3VuZCh0aGlzLnJhaWxZKSB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29udHJhY3REZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT05UUkFDVFM6IENvbnRyYWN0RGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2MwMV9jYXJnb19zcGVlZCcsXG4gICAgY29kZTogJ0ZSVC0wMScsXG4gICAgdGl0bGU6ICdSdW53YXkgQXBwcm9hY2ggU3BlZWQnLFxuICAgIHNlY3RvcjogJ0FFUk9TUEFDRSBPUFMnLFxuICAgIGJyaWVmOiAnQ29udmVydCBjYXJnbyBqZXQgZ3JvdW5kIHNwZWVkIGZyb20ga2lsb21ldGVycyBwZXIgaG91ciB0byBtZXRlcnMgcGVyIHNlY29uZC4nLFxuICAgIHN0YXJ0UmF0ZToge1xuICAgICAgbnVtOiB7IHZhbHVlOiA3MiwgdW5pdHM6IHsga206IDEgfSwgZGlzcGxheVZhbHVlOiAnNzInIH0sXG4gICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IGhyOiAxIH0sIGRpc3BsYXlWYWx1ZTogJzEnIH0sXG4gICAgfSxcbiAgICB0YXJnZXRVbml0czogeyBudW06IHsgbTogMSB9LCBkZW46IHsgczogMSB9IH0sXG4gICAgcmFpbFNsb3RzOiAyLFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDFfa21fbScsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMSwgdW5pdHM6IHsga206IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDEwMDAsIHVuaXRzOiB7IG06IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSwgLy8gTmVlZHMgZmxpcCB0byAxMDAwIG0gLyAxIGttXG4gICAgICAgIHRhZzogJ2Rpc3QnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0Ml9ocl9zJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAxLCB1bml0czogeyBocjogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMzYwMCwgdW5pdHM6IHsgczogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLCAvLyBBbHJlYWR5IG9yaWVudGVkIVxuICAgICAgICB0YWc6ICd0aW1lJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVjaXNpb246IDIsXG4gICAgcGFyTW92ZXM6IDMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2MwMl9mdWVsX3RhcmlmZicsXG4gICAgY29kZTogJ0ZSVC0wMicsXG4gICAgdGl0bGU6ICdQb3J0IEZ1ZWwgVGFyaWZmJyxcbiAgICBzZWN0b3I6ICdNQVJJVElNRSBMT0dJU1RJQ1MnLFxuICAgIGJyaWVmOiAnQ29udmVydCBtYXJpbmUgZGllc2VsIHByaWNpbmcgZnJvbSBkb2xsYXJzIHBlciBnYWxsb24gdG8gY2VudHMgcGVyIGxpdGVyLicsXG4gICAgc3RhcnRSYXRlOiB7XG4gICAgICBudW06IHsgdmFsdWU6IDMuOCwgdW5pdHM6IHsgJDogMSB9LCBkaXNwbGF5VmFsdWU6ICczLjgwJyB9LFxuICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyBnYWw6IDEgfSwgZGlzcGxheVZhbHVlOiAnMScgfSxcbiAgICB9LFxuICAgIHRhcmdldFVuaXRzOiB7IG51bTogeyBjZW50czogMSB9LCBkZW46IHsgTDogMSB9IH0sXG4gICAgcmFpbFNsb3RzOiAyLFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDFfdXNkX2NlbnRzJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAxMDAsIHVuaXRzOiB7IGNlbnRzOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyAkOiAxIH0gfSxcbiAgICAgICAgZmxpcHBlZDogdHJ1ZSwgLy8gU3RhcnRzIHVwc2lkZSBkb3duIC0+IG5lZWRzIGZsaXBcbiAgICAgICAgdGFnOiAnY3VycicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QyX2dhbF9sJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAxLCB1bml0czogeyBnYWw6IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDMuOCwgdW5pdHM6IHsgTDogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IHRydWUsIC8vIFN0YXJ0cyB1cHNpZGUgZG93biAtPiBuZWVkcyBmbGlwXG4gICAgICAgIHRhZzogJ3ZvbCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uOiAxLFxuICAgIHBhck1vdmVzOiA0LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjMDNfZXhwcmVzc19yYWlsJyxcbiAgICBjb2RlOiAnRlJULTAzJyxcbiAgICB0aXRsZTogJ01hZ2xldiBGcmVpZ2h0IENvcnJpZG9yJyxcbiAgICBzZWN0b3I6ICdJTlRFUk1PREFMIFJBSUwnLFxuICAgIGJyaWVmOiAnQ29udmVydCBmcmVpZ2h0IHRyYWluIHZlbG9jaXR5IGZyb20gbWlsZXMgcGVyIGhvdXIgdG8gZmVldCBwZXIgc2Vjb25kLicsXG4gICAgc3RhcnRSYXRlOiB7XG4gICAgICBudW06IHsgdmFsdWU6IDYwLCB1bml0czogeyBtaTogMSB9LCBkaXNwbGF5VmFsdWU6ICc2MCcgfSxcbiAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSwgZGlzcGxheVZhbHVlOiAnMScgfSxcbiAgICB9LFxuICAgIHRhcmdldFVuaXRzOiB7IG51bTogeyBmdDogMSB9LCBkZW46IHsgczogMSB9IH0sXG4gICAgcmFpbFNsb3RzOiAyLFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDFfbWlfZnQnLFxuICAgICAgICBudW06IHsgdmFsdWU6IDEsIHVuaXRzOiB7IG1pOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiA1MjgwLCB1bml0czogeyBmdDogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICdkaXN0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDJfaHJfcycsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMzYwMCwgdW5pdHM6IHsgczogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAndGltZScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uOiAxLFxuICAgIHBhck1vdmVzOiA0LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjMDRfY29udmV5b3JfZmxvdycsXG4gICAgY29kZTogJ0ZSVC0wNCcsXG4gICAgdGl0bGU6ICdCdWxrIEdyYWluIENvbnZleW9yJyxcbiAgICBzZWN0b3I6ICdIVUIgQVVUT01BVElPTicsXG4gICAgYnJpZWY6ICdDaGFpbiAzIHN0ZXBzIHRvIGNvbnZlcnQgYmVsdCB0aHJvdWdocHV0IGZyb20gbWV0cmljIHRvbnMgcGVyIGhvdXIgdG8gZ3JhbXMgcGVyIHNlY29uZC4nLFxuICAgIHN0YXJ0UmF0ZToge1xuICAgICAgbnVtOiB7IHZhbHVlOiAzLjYsIHVuaXRzOiB7IHQ6IDEgfSwgZGlzcGxheVZhbHVlOiAnMy42JyB9LFxuICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyBocjogMSB9LCBkaXNwbGF5VmFsdWU6ICcxJyB9LFxuICAgIH0sXG4gICAgdGFyZ2V0VW5pdHM6IHsgbnVtOiB7IGc6IDEgfSwgZGVuOiB7IHM6IDEgfSB9LFxuICAgIHJhaWxTbG90czogMyxcbiAgICB0aWxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3QxX3Rfa2cnLFxuICAgICAgICBudW06IHsgdmFsdWU6IDEwMDAsIHVuaXRzOiB7IGtnOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyB0OiAxIH0gfSxcbiAgICAgICAgZmxpcHBlZDogZmFsc2UsXG4gICAgICAgIHRhZzogJ21hc3MnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0Ml9rZ19nJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAxLCB1bml0czogeyBrZzogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMTAwMCwgdW5pdHM6IHsgZzogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICdtYXNzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDNfaHJfcycsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMzYwMCwgdW5pdHM6IHsgczogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAndGltZScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uOiAwLFxuICAgIHBhck1vdmVzOiA1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjMDVfY29vbGFudF9wdW1wJyxcbiAgICBjb2RlOiAnRlJULTA1JyxcbiAgICB0aXRsZTogJ0NyeW8tUHJvcGVsbGFudCBGbG93JyxcbiAgICBzZWN0b3I6ICdPUkJJVEFMIExBVU5DSCcsXG4gICAgYnJpZWY6ICdDb252ZXJ0IHJvY2tldCBjcnlvLXB1bXAgZmxvdyBmcm9tIGdhbGxvbnMgcGVyIG1pbnV0ZSB0byBtaWxsaWxpdGVycyBwZXIgc2Vjb25kLicsXG4gICAgc3RhcnRSYXRlOiB7XG4gICAgICBudW06IHsgdmFsdWU6IDE1LCB1bml0czogeyBnYWw6IDEgfSwgZGlzcGxheVZhbHVlOiAnMTUnIH0sXG4gICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IG1pbjogMSB9LCBkaXNwbGF5VmFsdWU6ICcxJyB9LFxuICAgIH0sXG4gICAgdGFyZ2V0VW5pdHM6IHsgbnVtOiB7IG1MOiAxIH0sIGRlbjogeyBzOiAxIH0gfSxcbiAgICByYWlsU2xvdHM6IDMsXG4gICAgdGlsZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0MV9nYWxfbCcsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMSwgdW5pdHM6IHsgZ2FsOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAzLjgsIHVuaXRzOiB7IEw6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAndm9sJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDJfbF9tbCcsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMTAwMCwgdW5pdHM6IHsgbUw6IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IEw6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiB0cnVlLFxuICAgICAgICB0YWc6ICd2b2wnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0M19taW5fcycsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMSwgdW5pdHM6IHsgbWluOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiA2MCwgdW5pdHM6IHsgczogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICd0aW1lJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDRfZGlzdHJhY3RvcicsXG4gICAgICAgIG51bTogeyB2YWx1ZTogNjAsIHVuaXRzOiB7IG1pbjogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAndGltZScsXG4gICAgICAgIGRpc3RyYWN0b3I6IHRydWUsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uOiAwLFxuICAgIHBhck1vdmVzOiA1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjMDZfaHVsbF9wcmVzc3VyZScsXG4gICAgY29kZTogJ0ZSVC0wNicsXG4gICAgdGl0bGU6ICdDYXJnbyBCYXkgRmxvb3IgTG9hZCcsXG4gICAgc2VjdG9yOiAnU1RSVUNUVVJBTCBFTkcnLFxuICAgIGJyaWVmOiAnQ29udmVydCBkZWNrIGxvYWQgcmF0aW5nIGZyb20gcG91bmRzIHBlciBzcXVhcmUgZm9vdCB0byBraWxvZ3JhbXMgcGVyIHNxdWFyZSBtZXRlci4nLFxuICAgIHN0YXJ0UmF0ZToge1xuICAgICAgbnVtOiB7IHZhbHVlOiA0NCwgdW5pdHM6IHsgbGI6IDEgfSwgZGlzcGxheVZhbHVlOiAnNDQnIH0sXG4gICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IGZ0OiAyIH0sIGRpc3BsYXlWYWx1ZTogJzEnIH0sXG4gICAgfSxcbiAgICB0YXJnZXRVbml0czogeyBudW06IHsga2c6IDEgfSwgZGVuOiB7IG06IDIgfSB9LFxuICAgIHJhaWxTbG90czogMyxcbiAgICB0aWxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3QxX2xiX2tnJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAyLjIsIHVuaXRzOiB7IGxiOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyBrZzogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICdtYXNzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDJfZnRfbV9hJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAzLjI4LCB1bml0czogeyBmdDogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgbTogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IHRydWUsXG4gICAgICAgIHRhZzogJ2Rpc3QnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0M19mdF9tX2InLFxuICAgICAgICBudW06IHsgdmFsdWU6IDMuMjgsIHVuaXRzOiB7IGZ0OiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyBtOiAxIH0gfSxcbiAgICAgICAgZmxpcHBlZDogZmFsc2UsXG4gICAgICAgIHRhZzogJ2Rpc3QnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHByZWNpc2lvbjogMSxcbiAgICBwYXJNb3ZlczogNSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYzA3X2Fpcl9mcmVpZ2h0X3JhdGUnLFxuICAgIGNvZGU6ICdGUlQtMDcnLFxuICAgIHRpdGxlOiAnVHJhbnNhdGxhbnRpYyBBaXIgRnJlaWdodCcsXG4gICAgc2VjdG9yOiAnR0xPQkFMIENVU1RPTVMnLFxuICAgIGJyaWVmOiAnQ29udmVydCBzaGlwcGluZyB0YXJpZmYgZnJvbSBldXJvcyBwZXIga2lsb2dyYW0gdG8gVVMgZG9sbGFycyBwZXIgcG91bmQgKHdhdGNoIHRoZSBkaXN0cmFjdG9yKS4nLFxuICAgIHN0YXJ0UmF0ZToge1xuICAgICAgbnVtOiB7IHZhbHVlOiAyMiwgdW5pdHM6IHsgRVVSOiAxIH0sIGRpc3BsYXlWYWx1ZTogJzIyJyB9LFxuICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyBrZzogMSB9LCBkaXNwbGF5VmFsdWU6ICcxJyB9LFxuICAgIH0sXG4gICAgdGFyZ2V0VW5pdHM6IHsgbnVtOiB7IFVTRDogMSB9LCBkZW46IHsgbGI6IDEgfSB9LFxuICAgIHJhaWxTbG90czogMixcbiAgICB0aWxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3QxX2V1cl91c2QnLFxuICAgICAgICBudW06IHsgdmFsdWU6IDEsIHVuaXRzOiB7IEVVUjogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMS4xLCB1bml0czogeyBVU0Q6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAnY3VycicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QyX2tnX2xiJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAyLjIsIHVuaXRzOiB7IGxiOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyBrZzogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICdtYXNzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDNfZGlzdHJhY3RvcicsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMTAwMCwgdW5pdHM6IHsgZzogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsga2c6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAnbWFzcycsXG4gICAgICAgIGRpc3RyYWN0b3I6IHRydWUsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uOiAyLFxuICAgIHBhck1vdmVzOiA0LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjMDhfb3JiaXRhbF90ZWxlbWV0cnknLFxuICAgIGNvZGU6ICdGUlQtMDgnLFxuICAgIHRpdGxlOiAnT3JiaXRhbCBCb29zdGVyIFZlbG9jaXR5JyxcbiAgICBzZWN0b3I6ICdBRVJPU1BBQ0UgT1BTJyxcbiAgICBicmllZjogJ0NoYWluIDQgc3RlcHMgdG8gY29udmVydCBsYXVuY2ggdmVsb2NpdHkgZnJvbSBtaWxlcyBwZXIgaG91ciB0byBjZW50aW1ldGVycyBwZXIgc2Vjb25kLicsXG4gICAgc3RhcnRSYXRlOiB7XG4gICAgICBudW06IHsgdmFsdWU6IDkwLCB1bml0czogeyBtaTogMSB9LCBkaXNwbGF5VmFsdWU6ICc5MCcgfSxcbiAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSwgZGlzcGxheVZhbHVlOiAnMScgfSxcbiAgICB9LFxuICAgIHRhcmdldFVuaXRzOiB7IG51bTogeyBjbTogMSB9LCBkZW46IHsgczogMSB9IH0sXG4gICAgcmFpbFNsb3RzOiA0LFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDFfbWlfa20nLFxuICAgICAgICBudW06IHsgdmFsdWU6IDEsIHVuaXRzOiB7IG1pOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAxLjYsIHVuaXRzOiB7IGttOiAxIH0gfSxcbiAgICAgICAgZmxpcHBlZDogZmFsc2UsXG4gICAgICAgIHRhZzogJ2Rpc3QnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0Ml9rbV9tJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAxMDAwLCB1bml0czogeyBtOiAxIH0gfSxcbiAgICAgICAgZGVuOiB7IHZhbHVlOiAxLCB1bml0czogeyBrbTogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICdkaXN0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDNfbV9jbScsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMSwgdW5pdHM6IHsgbTogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMTAwLCB1bml0czogeyBjbTogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICdkaXN0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDRfaHJfcycsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMzYwMCwgdW5pdHM6IHsgczogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAndGltZScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uOiAwLFxuICAgIHBhck1vdmVzOiA3LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjMDlfc29sYXJfYnVybl9jb3N0JyxcbiAgICBjb2RlOiAnRlJULTA5JyxcbiAgICB0aXRsZTogJ0pldCBGdWVsIEJ1cm4gQ29zdCcsXG4gICAgc2VjdG9yOiAnRkxFRVQgRklOQU5DRScsXG4gICAgYnJpZWY6ICdDb252ZXJ0IGhvdXJseSBmdWVsIHNwZW5kIGZyb20gZG9sbGFycyBwZXIgaG91ciB0byBjZW50cyBwZXIgc2Vjb25kIGFjcm9zcyAzIHRpbGVzLicsXG4gICAgc3RhcnRSYXRlOiB7XG4gICAgICBudW06IHsgdmFsdWU6IDE4MDAsIHVuaXRzOiB7ICQ6IDEgfSwgZGlzcGxheVZhbHVlOiAnMTgwMCcgfSxcbiAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSwgZGlzcGxheVZhbHVlOiAnMScgfSxcbiAgICB9LFxuICAgIHRhcmdldFVuaXRzOiB7IG51bTogeyBjZW50czogMSB9LCBkZW46IHsgczogMSB9IH0sXG4gICAgcmFpbFNsb3RzOiAzLFxuICAgIHRpbGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDFfdXNkX2MnLFxuICAgICAgICBudW06IHsgdmFsdWU6IDEsIHVuaXRzOiB7ICQ6IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDEwMCwgdW5pdHM6IHsgY2VudHM6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAnY3VycicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QyX2hyX21pbicsXG4gICAgICAgIG51bTogeyB2YWx1ZTogNjAsIHVuaXRzOiB7IG1pbjogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgaHI6IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAndGltZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QzX21pbl9zJyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAxLCB1bml0czogeyBtaW46IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDYwLCB1bml0czogeyBzOiAxIH0gfSxcbiAgICAgICAgZmxpcHBlZDogZmFsc2UsXG4gICAgICAgIHRhZzogJ3RpbWUnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0NF9kaXN0JyxcbiAgICAgICAgbnVtOiB7IHZhbHVlOiAyNCwgdW5pdHM6IHsgaHI6IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IGRheTogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICd0aW1lJyxcbiAgICAgICAgZGlzdHJhY3RvcjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVjaXNpb246IDEsXG4gICAgcGFyTW92ZXM6IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2MxMF9kZWVwX3NwYWNlX2ZsdXgnLFxuICAgIGNvZGU6ICdGUlQtMTAnLFxuICAgIHRpdGxlOiAnRGVlcC1TcGFjZSBQYXlsb2FkIERlbnNpdHknLFxuICAgIHNlY3RvcjogJ0NISUVGIFNQRUNJQUxJU1QnLFxuICAgIGJyaWVmOiAnTWFzdGVyIDQtc3RlcCBjb252ZXJzaW9uOiBncmFtcyBwZXIgc3F1YXJlIGNlbnRpbWV0ZXIgdG8ga2lsb2dyYW1zIHBlciBzcXVhcmUgbWV0ZXIuJyxcbiAgICBzdGFydFJhdGU6IHtcbiAgICAgIG51bTogeyB2YWx1ZTogMjUsIHVuaXRzOiB7IGc6IDEgfSwgZGlzcGxheVZhbHVlOiAnMjUnIH0sXG4gICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IGNtOiAyIH0sIGRpc3BsYXlWYWx1ZTogJzEnIH0sXG4gICAgfSxcbiAgICB0YXJnZXRVbml0czogeyBudW06IHsga2c6IDEgfSwgZGVuOiB7IG06IDIgfSB9LFxuICAgIHJhaWxTbG90czogMyxcbiAgICB0aWxlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3QxX2dfa2cnLFxuICAgICAgICBudW06IHsgdmFsdWU6IDEwMDAsIHVuaXRzOiB7IGc6IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IGtnOiAxIH0gfSxcbiAgICAgICAgZmxpcHBlZDogZmFsc2UsXG4gICAgICAgIHRhZzogJ21hc3MnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0Ml9jbV9tX2EnLFxuICAgICAgICBudW06IHsgdmFsdWU6IDEsIHVuaXRzOiB7IG06IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDEwMCwgdW5pdHM6IHsgY206IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAnZGlzdCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QzX2NtX21fYicsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMTAwLCB1bml0czogeyBjbTogMSB9IH0sXG4gICAgICAgIGRlbjogeyB2YWx1ZTogMSwgdW5pdHM6IHsgbTogMSB9IH0sXG4gICAgICAgIGZsaXBwZWQ6IGZhbHNlLFxuICAgICAgICB0YWc6ICdkaXN0JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDRfZGlzdHJhY3RvcicsXG4gICAgICAgIG51bTogeyB2YWx1ZTogMTAwMCwgdW5pdHM6IHsgbW06IDEgfSB9LFxuICAgICAgICBkZW46IHsgdmFsdWU6IDEsIHVuaXRzOiB7IG06IDEgfSB9LFxuICAgICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgICAgdGFnOiAnZGlzdCcsXG4gICAgICAgIGRpc3RyYWN0b3I6IHRydWUsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uOiAwLFxuICAgIHBhck1vdmVzOiA1LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFjdGl2ZVRpbGUsXG4gIENhbmNlbGxhdGlvblBhaXIsXG4gIENoYWluRXZhbHVhdGlvbixcbiAgQ29udHJhY3REZWYsXG4gIEhpbnRSZWNvbW1lbmRhdGlvbixcbiAgTWlzbWF0Y2hJbmZvLFxuICBVbml0VGVybSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTVVBFUlNDUklQVFM6IFJlY29yZDxudW1iZXIsIHN0cmluZz4gPSB7XG4gIDI6ICdcdTAwQjInLFxuICAzOiAnXHUwMEIzJyxcbiAgNDogJ1x1MjA3NCcsXG4gIDU6ICdcdTIwNzUnLFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVmZmVjdGl2ZU51bSh0aWxlOiBBY3RpdmVUaWxlKTogVW5pdFRlcm0ge1xuICByZXR1cm4gdGlsZS5mbGlwcGVkID8gdGlsZS5kZW4gOiB0aWxlLm51bTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVmZmVjdGl2ZURlbih0aWxlOiBBY3RpdmVUaWxlKTogVW5pdFRlcm0ge1xuICByZXR1cm4gdGlsZS5mbGlwcGVkID8gdGlsZS5udW0gOiB0aWxlLmRlbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsb25lVW5pdHModW5pdHM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4pOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+IHtcbiAgY29uc3Qgb3V0OiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHVuaXRzKSkge1xuICAgIGlmICh2ID4gMCkgb3V0W2tdID0gdjtcbiAgfVxuICByZXR1cm4gb3V0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0VW5pdE1hcCh1bml0czogUmVjb3JkPHN0cmluZywgbnVtYmVyPik6IHN0cmluZyB7XG4gIGNvbnN0IGVudHJpZXMgPSBPYmplY3QuZW50cmllcyh1bml0cykuZmlsdGVyKChbLCBwXSkgPT4gcCA+IDApO1xuICBpZiAoZW50cmllcy5sZW5ndGggPT09IDApIHJldHVybiAnMSc7XG4gIHJldHVybiBlbnRyaWVzXG4gICAgLm1hcCgoW3UsIHBdKSA9PiAocCA9PT0gMSA/IHUgOiBgJHt1fSR7U1VQRVJTQ1JJUFRTW3BdID8/IGBeJHtwfWB9YCkpXG4gICAgLmpvaW4oJyBcdTAwQjcgJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRDb21wb3VuZFVuaXQoXG4gIG51bTogUmVjb3JkPHN0cmluZywgbnVtYmVyPixcbiAgZGVuOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+XG4pOiBzdHJpbmcge1xuICBjb25zdCBudW1FbnRyaWVzID0gT2JqZWN0LmVudHJpZXMobnVtKS5maWx0ZXIoKFssIHBdKSA9PiBwID4gMCk7XG4gIGNvbnN0IGRlbkVudHJpZXMgPSBPYmplY3QuZW50cmllcyhkZW4pLmZpbHRlcigoWywgcF0pID0+IHAgPiAwKTtcblxuICBjb25zdCBudW1TdHIgPVxuICAgIG51bUVudHJpZXMubGVuZ3RoID09PSAwXG4gICAgICA/ICcxJ1xuICAgICAgOiBudW1FbnRyaWVzXG4gICAgICAgICAgLm1hcCgoW3UsIHBdKSA9PiAocCA9PT0gMSA/IHUgOiBgJHt1fSR7U1VQRVJTQ1JJUFRTW3BdID8/IGBeJHtwfWB9YCkpXG4gICAgICAgICAgLmpvaW4oJ1x1MDBCNycpO1xuXG4gIGlmIChkZW5FbnRyaWVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bVN0cjtcblxuICBjb25zdCBkZW5QYXJ0cyA9IGRlbkVudHJpZXMubWFwKChbdSwgcF0pID0+XG4gICAgcCA9PT0gMSA/IHUgOiBgJHt1fSR7U1VQRVJTQ1JJUFRTW3BdID8/IGBeJHtwfWB9YFxuICApO1xuICBjb25zdCBkZW5TdHIgPSBkZW5QYXJ0cy5sZW5ndGggPiAxID8gYCgke2RlblBhcnRzLmpvaW4oJ1x1MDBCNycpfSlgIDogZGVuUGFydHNbMF07XG4gIHJldHVybiBgJHtudW1TdHJ9IC8gJHtkZW5TdHJ9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFRlcm1UZXh0KHRlcm06IFVuaXRUZXJtKTogc3RyaW5nIHtcbiAgY29uc3QgdmFsU3RyID1cbiAgICB0ZXJtLmRpc3BsYXlWYWx1ZSAhPT0gdW5kZWZpbmVkXG4gICAgICA/IHRlcm0uZGlzcGxheVZhbHVlXG4gICAgICA6IGZvcm1hdENvbXBhY3ROdW1iZXIodGVybS52YWx1ZSk7XG4gIGNvbnN0IHVuaXRTdHIgPSBmb3JtYXRVbml0TWFwKHRlcm0udW5pdHMpO1xuICBpZiAodW5pdFN0ciA9PT0gJzEnKSByZXR1cm4gdmFsU3RyO1xuICByZXR1cm4gYCR7dmFsU3RyfSAke3VuaXRTdHJ9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdENvbXBhY3ROdW1iZXIobjogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKCFOdW1iZXIuaXNGaW5pdGUobikpIHJldHVybiAnMCc7XG4gIGlmIChNYXRoLmFicyhuKSA+PSAxMDAwMCAmJiBOdW1iZXIuaXNJbnRlZ2VyKG4pKSB7XG4gICAgcmV0dXJuIG4udG9Mb2NhbGVTdHJpbmcoJ2VuLVVTJyk7XG4gIH1cbiAgY29uc3Qgcm91bmRlZCA9IE1hdGgucm91bmQobiAqIDEwMDAwKSAvIDEwMDAwO1xuICByZXR1cm4gU3RyaW5nKHJvdW5kZWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RmluYWxWYWx1ZShcbiAgdmFsdWU6IG51bWJlcixcbiAgcHJlY2lzaW9uOiBudW1iZXIsXG4gIHByZWZpeD86IHN0cmluZ1xuKTogc3RyaW5nIHtcbiAgY29uc3QgZmFjdG9yID0gTWF0aC5wb3coMTAsIHByZWNpc2lvbik7XG4gIGNvbnN0IHJvdW5kZWQgPSBNYXRoLnJvdW5kKHZhbHVlICogZmFjdG9yKSAvIGZhY3RvcjtcbiAgY29uc3Qgc3RyID1cbiAgICBwcmVjaXNpb24gPT09IDBcbiAgICAgID8gTWF0aC5yb3VuZChyb3VuZGVkKS50b0xvY2FsZVN0cmluZygnZW4tVVMnKVxuICAgICAgOiByb3VuZGVkLnRvRml4ZWQocHJlY2lzaW9uKS5yZXBsYWNlKC9cXC4/MCskLywgKG0pID0+IChtLnN0YXJ0c1dpdGgoJy4nKSA/ICcnIDogbSkpO1xuICByZXR1cm4gcHJlZml4ID8gYCR7cHJlZml4fSR7c3RyfWAgOiBzdHI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bml0c0VxdWFsKFxuICBhOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+LFxuICBiOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+XG4pOiBib29sZWFuIHtcbiAgY29uc3QgYUtleXMgPSBPYmplY3Qua2V5cyhhKS5maWx0ZXIoKGspID0+IChhW2tdID8/IDApID4gMCk7XG4gIGNvbnN0IGJLZXlzID0gT2JqZWN0LmtleXMoYikuZmlsdGVyKChrKSA9PiAoYltrXSA/PyAwKSA+IDApO1xuICBpZiAoYUtleXMubGVuZ3RoICE9PSBiS2V5cy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgZm9yIChjb25zdCBrIG9mIGFLZXlzKSB7XG4gICAgaWYgKGFba10gIT09IGJba10pIHJldHVybiBmYWxzZTtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgYSBjb252ZXJzaW9uIHJhaWwgbGVmdC10by1yaWdodDpcbiAqIC0gQ2hhaW4gaW5kZXggMCBpcyBjb250cmFjdC5zdGFydFJhdGVcbiAqIC0gQ2hhaW4gaW5kaWNlcyAxLi5rIGFyZSBwbGFjZWQgdGlsZXMgc29ydGVkIGJ5IHJhaWwgc2xvdCBpbmRleFxuICogLSBDYW5jZWxzIG1hdGNoaW5nIHVuaXRzIGRpYWdvbmFsbHkgKG51bWVyYXRvciB2cyBkZW5vbWluYXRvciksIHByZWZlcnJpbmcgbmVhcmVzdCBsZWZ0LXRvLXJpZ2h0IG5laWdoYm9yXG4gKiAtIERldGVjdHMgbWlzb3JpZW50ZWQgdGlsZXMgd2hlcmUgYSB0aWxlIGludHJvZHVjZXMgYSB1bml0IG9uIHRoZSBTQU1FIHNpZGUgYXMgYW4gZXhpc3RpbmcgdW5jYW5jZWxsZWQgdW5pdFxuICogICAoZS5nLiBrbSBpbiBudW0gbmV4dCB0byBrbSBpbiBudW0gLT4ga21cdTAwQjIgLyAuLi4pIG9yIGZhaWxzIHRvIGNhbmNlbCBhbnl0aGluZyB3aGVuIGl0IGNvdWxkIGlmIGZsaXBwZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUNoYWluKFxuICBjb250cmFjdDogQ29udHJhY3REZWYsXG4gIGFsbFRpbGVzOiBBY3RpdmVUaWxlW11cbik6IENoYWluRXZhbHVhdGlvbiB7XG4gIGNvbnN0IHBsYWNlZCA9IGFsbFRpbGVzXG4gICAgLmZpbHRlcigodCk6IHQgaXMgQWN0aXZlVGlsZSAmIHsgc2xvdEluZGV4OiBudW1iZXIgfSA9PiB0LnNsb3RJbmRleCAhPT0gbnVsbClcbiAgICAuc29ydCgoYSwgYikgPT4gYS5zbG90SW5kZXggLSBiLnNsb3RJbmRleClcbiAgICAubWFwKCh0aWxlKSA9PiAoeyBzbG90SW5kZXg6IHRpbGUuc2xvdEluZGV4LCB0aWxlIH0pKTtcblxuICAvLyBCdWlsZCBjaGFpbiBpdGVtczogaW5kZXggMCBpcyBzdGFydFJhdGUsIDEuLmsgYXJlIHBsYWNlZCB0aWxlc1xuICBjb25zdCBjaGFpblRlcm1zOiBBcnJheTx7IG51bTogVW5pdFRlcm07IGRlbjogVW5pdFRlcm0gfT4gPSBbXG4gICAgeyBudW06IGNvbnRyYWN0LnN0YXJ0UmF0ZS5udW0sIGRlbjogY29udHJhY3Quc3RhcnRSYXRlLmRlbiB9LFxuICAgIC4uLnBsYWNlZC5tYXAoKHApID0+ICh7XG4gICAgICBudW06IGdldEVmZmVjdGl2ZU51bShwLnRpbGUpLFxuICAgICAgZGVuOiBnZXRFZmZlY3RpdmVEZW4ocC50aWxlKSxcbiAgICB9KSksXG4gIF07XG5cbiAgLy8gVHJhY2sgdW5jYW5jZWxsZWQgdW5pdCBjb3VudHMgcGVyIGNoYWluIG5vZGVcbiAgY29uc3QgcmVtTnVtUGVyTm9kZSA9IGNoYWluVGVybXMubWFwKCh0KSA9PiBjbG9uZVVuaXRzKHQubnVtLnVuaXRzKSk7XG4gIGNvbnN0IHJlbURlblBlck5vZGUgPSBjaGFpblRlcm1zLm1hcCgodCkgPT4gY2xvbmVVbml0cyh0LmRlbi51bml0cykpO1xuICBjb25zdCBjYW5jZWxsZWRVbml0cyA9IGNoYWluVGVybXMubWFwKCgpID0+ICh7XG4gICAgbnVtOiB7fSBhcyBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+LFxuICAgIGRlbjoge30gYXMgUmVjb3JkPHN0cmluZywgbnVtYmVyPixcbiAgfSkpO1xuXG4gIGNvbnN0IGNhbmNlbGxhdGlvbnM6IENhbmNlbGxhdGlvblBhaXJbXSA9IFtdO1xuICBjb25zdCBtaXNtYXRjaGVzOiBNaXNtYXRjaEluZm9bXSA9IFtdO1xuXG4gIC8vIENhbGN1bGF0ZSBudW1lcmljIHZhbHVlIGxlZnQtdG8tcmlnaHRcbiAgbGV0IG51bWVyaWNWYWx1ZSA9IGNvbnRyYWN0LnN0YXJ0UmF0ZS5udW0udmFsdWUgLyBjb250cmFjdC5zdGFydFJhdGUuZGVuLnZhbHVlO1xuXG4gIGZvciAobGV0IGkgPSAxOyBpIDwgY2hhaW5UZXJtcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHRlcm0gPSBjaGFpblRlcm1zW2ldO1xuICAgIG51bWVyaWNWYWx1ZSAqPSB0ZXJtLm51bS52YWx1ZSAvIHRlcm0uZGVuLnZhbHVlO1xuXG4gICAgbGV0IGNhbmNlbGxlZFdpdGhQcmV2aW91cyA9IGZhbHNlO1xuXG4gICAgLy8gMSkgVHJ5IGNhbmNlbGxpbmcgdGhpcyB0aWxlJ3MgREVOT01JTkFUT1IgYWdhaW5zdCBlYXJsaWVyIE5VTUVSQVRPUlMgKHByZWZlciBjbG9zZXN0IHByZXZpb3VzIHRpbGUpXG4gICAgZm9yIChjb25zdCB1bml0IG9mIE9iamVjdC5rZXlzKHJlbURlblBlck5vZGVbaV0pKSB7XG4gICAgICB3aGlsZSAoKHJlbURlblBlck5vZGVbaV1bdW5pdF0gPz8gMCkgPiAwKSB7XG4gICAgICAgIGxldCBtYXRjaGVkUHJldiA9IC0xO1xuICAgICAgICBmb3IgKGxldCBwcmV2ID0gaSAtIDE7IHByZXYgPj0gMDsgcHJldi0tKSB7XG4gICAgICAgICAgaWYgKChyZW1OdW1QZXJOb2RlW3ByZXZdW3VuaXRdID8/IDApID4gMCkge1xuICAgICAgICAgICAgbWF0Y2hlZFByZXYgPSBwcmV2O1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChtYXRjaGVkUHJldiA9PT0gLTEpIGJyZWFrO1xuXG4gICAgICAgIHJlbU51bVBlck5vZGVbbWF0Y2hlZFByZXZdW3VuaXRdLS07XG4gICAgICAgIHJlbURlblBlck5vZGVbaV1bdW5pdF0tLTtcbiAgICAgICAgY2FuY2VsbGVkVW5pdHNbbWF0Y2hlZFByZXZdLm51bVt1bml0XSA9XG4gICAgICAgICAgKGNhbmNlbGxlZFVuaXRzW21hdGNoZWRQcmV2XS5udW1bdW5pdF0gPz8gMCkgKyAxO1xuICAgICAgICBjYW5jZWxsZWRVbml0c1tpXS5kZW5bdW5pdF0gPSAoY2FuY2VsbGVkVW5pdHNbaV0uZGVuW3VuaXRdID8/IDApICsgMTtcblxuICAgICAgICBjYW5jZWxsYXRpb25zLnB1c2goe1xuICAgICAgICAgIGZyb21DaGFpbklkeDogbWF0Y2hlZFByZXYsXG4gICAgICAgICAgZnJvbVNpZGU6ICdudW0nLFxuICAgICAgICAgIHRvQ2hhaW5JZHg6IGksXG4gICAgICAgICAgdG9TaWRlOiAnZGVuJyxcbiAgICAgICAgICB1bml0LFxuICAgICAgICAgIGFkamFjZW50OiBtYXRjaGVkUHJldiA9PT0gaSAtIDEsXG4gICAgICAgIH0pO1xuICAgICAgICBjYW5jZWxsZWRXaXRoUHJldmlvdXMgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIpIFRyeSBjYW5jZWxsaW5nIHRoaXMgdGlsZSdzIE5VTUVSQVRPUiBhZ2FpbnN0IGVhcmxpZXIgREVOT01JTkFUT1JTIChwcmVmZXIgY2xvc2VzdCBwcmV2aW91cyB0aWxlKVxuICAgIGZvciAoY29uc3QgdW5pdCBvZiBPYmplY3Qua2V5cyhyZW1OdW1QZXJOb2RlW2ldKSkge1xuICAgICAgd2hpbGUgKChyZW1OdW1QZXJOb2RlW2ldW3VuaXRdID8/IDApID4gMCkge1xuICAgICAgICBsZXQgbWF0Y2hlZFByZXYgPSAtMTtcbiAgICAgICAgZm9yIChsZXQgcHJldiA9IGkgLSAxOyBwcmV2ID49IDA7IHByZXYtLSkge1xuICAgICAgICAgIGlmICgocmVtRGVuUGVyTm9kZVtwcmV2XVt1bml0XSA/PyAwKSA+IDApIHtcbiAgICAgICAgICAgIG1hdGNoZWRQcmV2ID0gcHJldjtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAobWF0Y2hlZFByZXYgPT09IC0xKSBicmVhaztcblxuICAgICAgICByZW1EZW5QZXJOb2RlW21hdGNoZWRQcmV2XVt1bml0XS0tO1xuICAgICAgICByZW1OdW1QZXJOb2RlW2ldW3VuaXRdLS07XG4gICAgICAgIGNhbmNlbGxlZFVuaXRzW21hdGNoZWRQcmV2XS5kZW5bdW5pdF0gPVxuICAgICAgICAgIChjYW5jZWxsZWRVbml0c1ttYXRjaGVkUHJldl0uZGVuW3VuaXRdID8/IDApICsgMTtcbiAgICAgICAgY2FuY2VsbGVkVW5pdHNbaV0ubnVtW3VuaXRdID0gKGNhbmNlbGxlZFVuaXRzW2ldLm51bVt1bml0XSA/PyAwKSArIDE7XG5cbiAgICAgICAgY2FuY2VsbGF0aW9ucy5wdXNoKHtcbiAgICAgICAgICBmcm9tQ2hhaW5JZHg6IG1hdGNoZWRQcmV2LFxuICAgICAgICAgIGZyb21TaWRlOiAnZGVuJyxcbiAgICAgICAgICB0b0NoYWluSWR4OiBpLFxuICAgICAgICAgIHRvU2lkZTogJ251bScsXG4gICAgICAgICAgdW5pdCxcbiAgICAgICAgICBhZGphY2VudDogbWF0Y2hlZFByZXYgPT09IGkgLSAxLFxuICAgICAgICB9KTtcbiAgICAgICAgY2FuY2VsbGVkV2l0aFByZXZpb3VzID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzKSBEZXRlY3QgbWlzb3JpZW50YXRpb24gb24gdGhpcyB0aWxlIVxuICAgIC8vIEdhdGhlciBjdW11bGF0aXZlIHJlbWFpbmluZyB1bml0cyB1cCB0byBpbmRleCBpXG4gICAgY29uc3QgY3VtTnVtOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gICAgY29uc3QgY3VtRGVuOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPD0gaTsgaysrKSB7XG4gICAgICBmb3IgKGNvbnN0IFt1LCBwXSBvZiBPYmplY3QuZW50cmllcyhyZW1OdW1QZXJOb2RlW2tdKSkge1xuICAgICAgICBpZiAocCA+IDApIGN1bU51bVt1XSA9IChjdW1OdW1bdV0gPz8gMCkgKyBwO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBbdSwgcF0gb2YgT2JqZWN0LmVudHJpZXMocmVtRGVuUGVyTm9kZVtrXSkpIHtcbiAgICAgICAgaWYgKHAgPiAwKSBjdW1EZW5bdV0gPSAoY3VtRGVuW3VdID8/IDApICsgcDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB0aGlzIHRpbGUgc3RhY2tlZCBhIHVuaXQgb24gdGhlIFNBTUUgc2lkZSBhcyBhbiBlYXJsaWVyIHVuY2FuY2VsbGVkIHVuaXRcbiAgICAvLyAocHJvZHVjaW5nIGUuZy4ga21eMiBvciBocl4yIHdoZW4gdGFyZ2V0IGRvZXNuJ3Qgd2FudCB0aGF0IGhpZ2hlciBwb3dlcilcbiAgICBsZXQgc3RhY2tlZFVuaXQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGZvciAoY29uc3QgdSBvZiBPYmplY3Qua2V5cyhyZW1OdW1QZXJOb2RlW2ldKSkge1xuICAgICAgaWYgKChyZW1OdW1QZXJOb2RlW2ldW3VdID8/IDApID4gMCkge1xuICAgICAgICBjb25zdCB0YXJnZXRQb3cgPSBjb250cmFjdC50YXJnZXRVbml0cy5udW1bdV0gPz8gMDtcbiAgICAgICAgY29uc3QgcHJldkhhcyA9IChjdW1OdW1bdV0gPz8gMCkgPiByZW1OdW1QZXJOb2RlW2ldW3VdO1xuICAgICAgICBpZiAocHJldkhhcyAmJiAoY3VtTnVtW3VdID8/IDApID4gdGFyZ2V0UG93KSB7XG4gICAgICAgICAgc3RhY2tlZFVuaXQgPSB1O1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghc3RhY2tlZFVuaXQpIHtcbiAgICAgIGZvciAoY29uc3QgdSBvZiBPYmplY3Qua2V5cyhyZW1EZW5QZXJOb2RlW2ldKSkge1xuICAgICAgICBpZiAoKHJlbURlblBlck5vZGVbaV1bdV0gPz8gMCkgPiAwKSB7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0UG93ID0gY29udHJhY3QudGFyZ2V0VW5pdHMuZGVuW3VdID8/IDA7XG4gICAgICAgICAgY29uc3QgcHJldkhhcyA9IChjdW1EZW5bdV0gPz8gMCkgPiByZW1EZW5QZXJOb2RlW2ldW3VdO1xuICAgICAgICAgIGlmIChwcmV2SGFzICYmIChjdW1EZW5bdV0gPz8gMCkgPiB0YXJnZXRQb3cpIHtcbiAgICAgICAgICAgIHN0YWNrZWRVbml0ID0gdTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzdGFja2VkVW5pdCkge1xuICAgICAgbWlzbWF0Y2hlcy5wdXNoKHtcbiAgICAgICAgc2xvdEluZGV4OiBwbGFjZWRbaSAtIDFdLnNsb3RJbmRleCxcbiAgICAgICAgY2hhaW5JZHg6IGksXG4gICAgICAgIHJlYXNvbjogJ3NhbWVfc2lkZV9zdGFjaycsXG4gICAgICAgIHVuaXQ6IHN0YWNrZWRVbml0LFxuICAgICAgICBtYW5nbGVkVW5pdFN0cjogZm9ybWF0Q29tcG91bmRVbml0KGN1bU51bSwgY3VtRGVuKSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoIWNhbmNlbGxlZFdpdGhQcmV2aW91cykge1xuICAgICAgLy8gQ2hlY2sgaWYgZmxpcHBpbmcgdGhpcyB0aWxlIFdPVUxEIGhhdmUgY2FuY2VsbGVkIHNvbWV0aGluZyB3aXRoIGVhcmxpZXIgbm9kZXNcbiAgICAgIGNvbnN0IHByZXZOdW1Ub3RhbDogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICAgICAgY29uc3QgcHJldkRlblRvdGFsOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IGk7IGsrKykge1xuICAgICAgICBmb3IgKGNvbnN0IFt1LCBwXSBvZiBPYmplY3QuZW50cmllcyhyZW1OdW1QZXJOb2RlW2tdKSkge1xuICAgICAgICAgIGlmIChwID4gMCkgcHJldk51bVRvdGFsW3VdID0gKHByZXZOdW1Ub3RhbFt1XSA/PyAwKSArIHA7XG4gICAgICAgIH1cbiAgICAgICAgZm9yIChjb25zdCBbdSwgcF0gb2YgT2JqZWN0LmVudHJpZXMocmVtRGVuUGVyTm9kZVtrXSkpIHtcbiAgICAgICAgICBpZiAocCA+IDApIHByZXZEZW5Ub3RhbFt1XSA9IChwcmV2RGVuVG90YWxbdV0gPz8gMCkgKyBwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBsZXQgZmxpcFVuaXQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChjb25zdCB1IG9mIE9iamVjdC5rZXlzKHRlcm0ubnVtLnVuaXRzKSkge1xuICAgICAgICBpZiAoKHByZXZOdW1Ub3RhbFt1XSA/PyAwKSA+IDApIHtcbiAgICAgICAgICBmbGlwVW5pdCA9IHU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghZmxpcFVuaXQpIHtcbiAgICAgICAgZm9yIChjb25zdCB1IG9mIE9iamVjdC5rZXlzKHRlcm0uZGVuLnVuaXRzKSkge1xuICAgICAgICAgIGlmICgocHJldkRlblRvdGFsW3VdID8/IDApID4gMCkge1xuICAgICAgICAgICAgZmxpcFVuaXQgPSB1O1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoZmxpcFVuaXQpIHtcbiAgICAgICAgbWlzbWF0Y2hlcy5wdXNoKHtcbiAgICAgICAgICBzbG90SW5kZXg6IHBsYWNlZFtpIC0gMV0uc2xvdEluZGV4LFxuICAgICAgICAgIGNoYWluSWR4OiBpLFxuICAgICAgICAgIHJlYXNvbjogJ3NhbWVfc2lkZV9zdGFjaycsXG4gICAgICAgICAgdW5pdDogZmxpcFVuaXQsXG4gICAgICAgICAgbWFuZ2xlZFVuaXRTdHI6IGZvcm1hdENvbXBvdW5kVW5pdChjdW1OdW0sIGN1bURlbiksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIEZpbmFsIG5ldCByZW1haW5pbmcgdW5pdHNcbiAgY29uc3QgcmVtYWluaW5nTnVtOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGNvbnN0IHJlbWFpbmluZ0RlbjogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBmb3IgKGxldCBrID0gMDsgayA8IGNoYWluVGVybXMubGVuZ3RoOyBrKyspIHtcbiAgICBmb3IgKGNvbnN0IFt1LCBwXSBvZiBPYmplY3QuZW50cmllcyhyZW1OdW1QZXJOb2RlW2tdKSkge1xuICAgICAgaWYgKHAgPiAwKSByZW1haW5pbmdOdW1bdV0gPSAocmVtYWluaW5nTnVtW3VdID8/IDApICsgcDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBbdSwgcF0gb2YgT2JqZWN0LmVudHJpZXMocmVtRGVuUGVyTm9kZVtrXSkpIHtcbiAgICAgIGlmIChwID4gMCkgcmVtYWluaW5nRGVuW3VdID0gKHJlbWFpbmluZ0Rlblt1XSA/PyAwKSArIHA7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcmVzdWx0aW5nVW5pdFN0ciA9IGZvcm1hdENvbXBvdW5kVW5pdChyZW1haW5pbmdOdW0sIHJlbWFpbmluZ0Rlbik7XG4gIGNvbnN0IGlzQ29tcGxldGUgPVxuICAgIHBsYWNlZC5sZW5ndGggPiAwICYmXG4gICAgbWlzbWF0Y2hlcy5sZW5ndGggPT09IDAgJiZcbiAgICB1bml0c0VxdWFsKHJlbWFpbmluZ051bSwgY29udHJhY3QudGFyZ2V0VW5pdHMubnVtKSAmJlxuICAgIHVuaXRzRXF1YWwocmVtYWluaW5nRGVuLCBjb250cmFjdC50YXJnZXRVbml0cy5kZW4pO1xuXG4gIHJldHVybiB7XG4gICAgcGxhY2VkLFxuICAgIGNhbmNlbGxhdGlvbnMsXG4gICAgY2FuY2VsbGVkVW5pdHMsXG4gICAgcmVtYWluaW5nTnVtLFxuICAgIHJlbWFpbmluZ0RlbixcbiAgICByZXN1bHRpbmdVbml0U3RyLFxuICAgIG51bWVyaWNWYWx1ZSxcbiAgICBtaXNtYXRjaGVzLFxuICAgIGlzQ29tcGxldGUsXG4gIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgYSBzbWFydCBuZXh0LXN0ZXAgaGludCBmb3IgdGhlIHBsYXllci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVIaW50KFxuICBjb250cmFjdDogQ29udHJhY3REZWYsXG4gIGFsbFRpbGVzOiBBY3RpdmVUaWxlW10sXG4gIGV2YWx1YXRpb246IENoYWluRXZhbHVhdGlvblxuKTogSGludFJlY29tbWVuZGF0aW9uIHwgbnVsbCB7XG4gIGlmIChldmFsdWF0aW9uLmlzQ29tcGxldGUpIHJldHVybiBudWxsO1xuXG4gIC8vIDEpIElmIHRoZXJlIGlzIGEgbWlzb3JpZW50ZWQgdGlsZSBvbiB0aGUgcmFpbCwgdGVsbCB0aGUgcGxheWVyIHRvIGZsaXAgaXQhXG4gIGlmIChldmFsdWF0aW9uLm1pc21hdGNoZXMubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IG1tID0gZXZhbHVhdGlvbi5taXNtYXRjaGVzWzBdO1xuICAgIGNvbnN0IHBsYWNlZEVudHJ5ID0gZXZhbHVhdGlvbi5wbGFjZWQuZmluZCgocCkgPT4gcC5zbG90SW5kZXggPT09IG1tLnNsb3RJbmRleCk7XG4gICAgaWYgKHBsYWNlZEVudHJ5KSB7XG4gICAgICBpZiAocGxhY2VkRW50cnkudGlsZS5kaXN0cmFjdG9yKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdHlwZTogJ3JlbW92ZV9mcm9tX3JhaWwnLFxuICAgICAgICAgIHRpbGVJZDogcGxhY2VkRW50cnkudGlsZS5pZCxcbiAgICAgICAgICB1bml0VG9DYW5jZWw6IG1tLnVuaXQsXG4gICAgICAgICAgbWVzc2FnZTogYFJlbW92ZSBleHRyYW5lb3VzIHRpbGUgaW4gU2xvdCAke21tLnNsb3RJbmRleCArIDF9ICgke21tLnVuaXR9IG5vdCBuZWVkZWQpLmAsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0eXBlOiAnZmxpcF9vbl9yYWlsJyxcbiAgICAgICAgdGlsZUlkOiBwbGFjZWRFbnRyeS50aWxlLmlkLFxuICAgICAgICB1bml0VG9DYW5jZWw6IG1tLnVuaXQsXG4gICAgICAgIG1lc3NhZ2U6IGBGbGlwIHRpbGUgaW4gU2xvdCAke21tLnNsb3RJbmRleCArIDF9IHNvIFwiJHttbS51bml0fVwiIGNhbmNlbHMgZGlhZ29uYWxseSFgLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvLyAyKSBJZiBhbnkgZGlzdHJhY3RvciB0aWxlIGlzIHNpdHRpbmcgb24gdGhlIHJhaWwsIHN1Z2dlc3QgcmVtb3ZpbmcgaXRcbiAgY29uc3QgcGxhY2VkRGlzdHJhY3RvciA9IGV2YWx1YXRpb24ucGxhY2VkLmZpbmQoKHApID0+IHAudGlsZS5kaXN0cmFjdG9yKTtcbiAgaWYgKHBsYWNlZERpc3RyYWN0b3IpIHtcbiAgICByZXR1cm4ge1xuICAgICAgdHlwZTogJ3JlbW92ZV9mcm9tX3JhaWwnLFxuICAgICAgdGlsZUlkOiBwbGFjZWREaXN0cmFjdG9yLnRpbGUuaWQsXG4gICAgICB1bml0VG9DYW5jZWw6IE9iamVjdC5rZXlzKHBsYWNlZERpc3RyYWN0b3IudGlsZS5udW0udW5pdHMpWzBdID8/ICcnLFxuICAgICAgbWVzc2FnZTogYFRpbGUgaW4gU2xvdCAke3BsYWNlZERpc3RyYWN0b3Iuc2xvdEluZGV4ICsgMX0gaXMgYSBkaXN0cmFjdG9yIFx1MjAxNCByZXR1cm4gaXQgdG8gdHJheS5gLFxuICAgIH07XG4gIH1cblxuICAvLyAzKSBGaW5kIGFuIHVud2FudGVkIHJlbWFpbmluZyB1bml0IChwcmVzZW50IGluIHJlbWFpbmluZ051bS9EZW4gYnV0IGV4Y2VlZGluZyB0YXJnZXQpXG4gIGNvbnN0IHVud2FudGVkTnVtVW5pdHMgPSBPYmplY3Qua2V5cyhldmFsdWF0aW9uLnJlbWFpbmluZ051bSkuZmlsdGVyKFxuICAgICh1KSA9PiAoZXZhbHVhdGlvbi5yZW1haW5pbmdOdW1bdV0gPz8gMCkgPiAoY29udHJhY3QudGFyZ2V0VW5pdHMubnVtW3VdID8/IDApXG4gICk7XG4gIGNvbnN0IHVud2FudGVkRGVuVW5pdHMgPSBPYmplY3Qua2V5cyhldmFsdWF0aW9uLnJlbWFpbmluZ0RlbikuZmlsdGVyKFxuICAgICh1KSA9PiAoZXZhbHVhdGlvbi5yZW1haW5pbmdEZW5bdV0gPz8gMCkgPiAoY29udHJhY3QudGFyZ2V0VW5pdHMuZGVuW3VdID8/IDApXG4gICk7XG5cbiAgLy8gRmluZCBmaXJzdCBlbXB0eSByYWlsIHNsb3RcbiAgY29uc3Qgb2NjdXBpZWRTbG90cyA9IG5ldyBTZXQoZXZhbHVhdGlvbi5wbGFjZWQubWFwKChwKSA9PiBwLnNsb3RJbmRleCkpO1xuICBsZXQgZmlyc3RFbXB0eVNsb3QgPSAwO1xuICB3aGlsZSAob2NjdXBpZWRTbG90cy5oYXMoZmlyc3RFbXB0eVNsb3QpICYmIGZpcnN0RW1wdHlTbG90IDwgY29udHJhY3QucmFpbFNsb3RzKSB7XG4gICAgZmlyc3RFbXB0eVNsb3QrKztcbiAgfVxuXG4gIGNvbnN0IHRyYXlUaWxlcyA9IGFsbFRpbGVzLmZpbHRlcigodCkgPT4gdC5zbG90SW5kZXggPT09IG51bGwgJiYgIXQuZGlzdHJhY3Rvcik7XG5cbiAgLy8gTG9vayBmb3IgYSB0cmF5IHRpbGUgdGhhdCBjYW5jZWxzIGFuIHVud2FudGVkIG51bWVyYXRvciB1bml0IChuZWVkcyB1bml0IGluIGRlbm9taW5hdG9yKVxuICBmb3IgKGNvbnN0IHVuaXQgb2YgdW53YW50ZWROdW1Vbml0cykge1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0cmF5VGlsZXMpIHtcbiAgICAgIGNvbnN0IGVmZk51bSA9IGdldEVmZmVjdGl2ZU51bSh0aWxlKTtcbiAgICAgIGNvbnN0IGVmZkRlbiA9IGdldEVmZmVjdGl2ZURlbih0aWxlKTtcbiAgICAgIGlmICgoZWZmRGVuLnVuaXRzW3VuaXRdID8/IDApID4gMCkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHR5cGU6ICdwbGFjZV9mcm9tX3RyYXknLFxuICAgICAgICAgIHRpbGVJZDogdGlsZS5pZCxcbiAgICAgICAgICB0YXJnZXRTbG90OiBmaXJzdEVtcHR5U2xvdCxcbiAgICAgICAgICBuZWVkc0ZsaXA6IGZhbHNlLFxuICAgICAgICAgIHVuaXRUb0NhbmNlbDogdW5pdCxcbiAgICAgICAgICBtZXNzYWdlOiBgU25hcCBhIHRpbGUgd2l0aCBcIiR7dW5pdH1cIiBpbiB0aGUgZGVub21pbmF0b3IgdG8gY2FuY2VsIHRvcCBcIiR7dW5pdH1cIi5gLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgaWYgKChlZmZOdW0udW5pdHNbdW5pdF0gPz8gMCkgPiAwKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdHlwZTogJ3BsYWNlX2Zyb21fdHJheScsXG4gICAgICAgICAgdGlsZUlkOiB0aWxlLmlkLFxuICAgICAgICAgIHRhcmdldFNsb3Q6IGZpcnN0RW1wdHlTbG90LFxuICAgICAgICAgIG5lZWRzRmxpcDogdHJ1ZSxcbiAgICAgICAgICB1bml0VG9DYW5jZWw6IHVuaXQsXG4gICAgICAgICAgbWVzc2FnZTogYEZsaXAgJiBzbmFwIHRoZSBcIiR7dW5pdH1cIiB0aWxlIHNvIFwiJHt1bml0fVwiIHNpdHMgb24gdGhlIGJvdHRvbSB0byBjYW5jZWwhYCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBMb29rIGZvciBhIHRyYXkgdGlsZSB0aGF0IGNhbmNlbHMgYW4gdW53YW50ZWQgZGVub21pbmF0b3IgdW5pdCAobmVlZHMgdW5pdCBpbiBudW1lcmF0b3IpXG4gIGZvciAoY29uc3QgdW5pdCBvZiB1bndhbnRlZERlblVuaXRzKSB7XG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRyYXlUaWxlcykge1xuICAgICAgY29uc3QgZWZmTnVtID0gZ2V0RWZmZWN0aXZlTnVtKHRpbGUpO1xuICAgICAgY29uc3QgZWZmRGVuID0gZ2V0RWZmZWN0aXZlRGVuKHRpbGUpO1xuICAgICAgaWYgKChlZmZOdW0udW5pdHNbdW5pdF0gPz8gMCkgPiAwKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdHlwZTogJ3BsYWNlX2Zyb21fdHJheScsXG4gICAgICAgICAgdGlsZUlkOiB0aWxlLmlkLFxuICAgICAgICAgIHRhcmdldFNsb3Q6IGZpcnN0RW1wdHlTbG90LFxuICAgICAgICAgIG5lZWRzRmxpcDogZmFsc2UsXG4gICAgICAgICAgdW5pdFRvQ2FuY2VsOiB1bml0LFxuICAgICAgICAgIG1lc3NhZ2U6IGBTbmFwIGEgdGlsZSB3aXRoIFwiJHt1bml0fVwiIGluIHRoZSBudW1lcmF0b3IgdG8gY2FuY2VsIGJvdHRvbSBcIiR7dW5pdH1cIi5gLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgaWYgKChlZmZEZW4udW5pdHNbdW5pdF0gPz8gMCkgPiAwKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdHlwZTogJ3BsYWNlX2Zyb21fdHJheScsXG4gICAgICAgICAgdGlsZUlkOiB0aWxlLmlkLFxuICAgICAgICAgIHRhcmdldFNsb3Q6IGZpcnN0RW1wdHlTbG90LFxuICAgICAgICAgIG5lZWRzRmxpcDogdHJ1ZSxcbiAgICAgICAgICB1bml0VG9DYW5jZWw6IHVuaXQsXG4gICAgICAgICAgbWVzc2FnZTogYEZsaXAgJiBzbmFwIHRoZSBcIiR7dW5pdH1cIiB0aWxlIHNvIFwiJHt1bml0fVwiIHNpdHMgb24gdG9wIHRvIGNhbmNlbCFgLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBudWxsO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEZhY3RvckF1ZGlvIHtcbiAgcHVibGljIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdmYWN0b3JfcmFpbF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYmx1ZXByaW50Lm1wMycgfSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIGlmIGF1ZGlvIGRlY29kZSBmYWlscyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgLyoqIENyaXNwIG1hZ25ldGljIHJhaWwgc25hcCAqL1xuICBwdWJsaWMgcGxheVNuYXAoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gTWV0YWxsaWMgY2xpY2sgdHJhbnNpZW50XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE2MCwgbm93ICsgMC4wNTUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjM1LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA2NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDcpO1xuXG4gICAgLy8gU3VidGxlIHJlc29uYW50IGxhdGNoIHBpbmdcbiAgICBjb25zdCBwaW5nID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBwR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgcGluZy50eXBlID0gJ3NpbmUnO1xuICAgIHBpbmcuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExODAsIG5vdyArIDAuMDEpO1xuICAgIHBHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wMSk7XG4gICAgcEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA5KTtcbiAgICBwaW5nLmNvbm5lY3QocEdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBwaW5nLnN0YXJ0KG5vdyArIDAuMDEpO1xuICAgIHBpbmcuc3RvcChub3cgKyAwLjA5NSk7XG4gIH1cblxuICAvKiogTWVjaGFuaWNhbCB0aWxlIGZsaXAgbGF0Y2ggKi9cbiAgcHVibGljIHBsYXlGbGlwKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDY4MCwgbm93ICsgMC4wNjUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wODUpO1xuXG4gICAgLy8gQ3Jpc3AgbWVjaGFuaWNhbCB0aWNrIGF0IGVuZCBvZiBmbGlwXG4gICAgY29uc3QgdGljayA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgdEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRpY2sudHlwZSA9ICdzcXVhcmUnO1xuICAgIHRpY2suZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkyMCwgbm93ICsgMC4wNSk7XG4gICAgdEdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA2LCBub3cgKyAwLjA1KTtcbiAgICB0R2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDc1KTtcbiAgICB0aWNrLmNvbm5lY3QodEdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICB0aWNrLnN0YXJ0KG5vdyArIDAuMDUpO1xuICAgIHRpY2suc3RvcChub3cgKyAwLjA4KTtcbiAgfVxuXG4gIC8qKiBTYXRpc2Z5aW5nIGRpYWdvbmFsIHVuaXQtY2FuY2VsbGF0aW9uIGxhc2VyLXNsYXNoIGNoaW1lICovXG4gIHB1YmxpYyBwbGF5Q2FuY2VsKGNvbWJvSW5kZXggPSAwKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgc2NhbGUgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41LCAxMTc0LjY2XTtcbiAgICBjb25zdCBiYXNlRnJlcSA9IHNjYWxlW01hdGgubWluKGNvbWJvSW5kZXgsIHNjYWxlLmxlbmd0aCAtIDEpXTtcblxuICAgIC8vIEhpZ2ggY3J5c3RhbGxpbmUgY2hpbWVcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS41LCBub3cgKyAwLjE0KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yOCk7XG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjkpO1xuXG4gICAgLy8gQ3Jpc3AgaGFybW9uaWMgc2hpbW1lclxuICAgIGNvbnN0IHNoID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBzaEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHNoLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIHNoLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDIsIG5vdyArIDAuMDIpO1xuICAgIHNoR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIG5vdyArIDAuMDIpO1xuICAgIHNoR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjIpO1xuICAgIHNoLmNvbm5lY3Qoc2hHYWluKS5jb25uZWN0KG91dCk7XG4gICAgc2guc3RhcnQobm93ICsgMC4wMik7XG4gICAgc2guc3RvcChub3cgKyAwLjIzKTtcbiAgfVxuXG4gIC8qKiBCcmlnaHQgcmVkIG1pc21hdGNoIGJ1enogKyBtZXRhbGxpYyBjbGFuayAqL1xuICBwdWJsaWMgcGxheU1pc21hdGNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYzEgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYzEudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjMi50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjMS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQ1LCBub3cpO1xuICAgIG9zYzEuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDExOCwgbm93ICsgMC4xOCk7XG4gICAgb3NjMi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTU4LCBub3cpO1xuICAgIG9zYzIuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDEyNCwgbm93ICsgMC4xOCk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MjAsIG5vdyk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yMik7XG5cbiAgICBvc2MxLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBvc2MyLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG5cbiAgICBvc2MxLnN0YXJ0KG5vdyk7XG4gICAgb3NjMi5zdGFydChub3cpO1xuICAgIG9zYzEuc3RvcChub3cgKyAwLjIzKTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC4yMyk7XG4gIH1cblxuICAvKiogSGVhdnkgaHlkcmF1bGljIGdyZWVuIFZFUklGSUVEIHNlYWwgc3RhbXAgKyB0cml1bXBoYW50IGNob3JkICovXG4gIHB1YmxpYyBwbGF5U3RhbXAoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gUG5ldW1hdGljIHB1bmNoIHRodWRcbiAgICBjb25zdCB0aHVkID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCB0R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGh1ZC50eXBlID0gJ3NpbmUnO1xuICAgIHRodWQuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MCwgbm93KTtcbiAgICB0aHVkLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ4LCBub3cgKyAwLjE0KTtcbiAgICB0R2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuNDUsIG5vdyk7XG4gICAgdEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE4KTtcbiAgICB0aHVkLmNvbm5lY3QodEdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICB0aHVkLnN0YXJ0KG5vdyk7XG4gICAgdGh1ZC5zdG9wKG5vdyArIDAuMTkpO1xuXG4gICAgLy8gQnJpZ2h0IHZlcmlmaWNhdGlvbiBtYWpvci05dGggYXJwZWdnaW8gY2hvcmRcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyAwLjA1ICsgaWR4ICogMC4wNDU7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBzdGFydCk7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjU1KTtcbiAgICAgIG9zYy5jb25uZWN0KGcpLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuNTYpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIFNvZnQgYmx1ZXByaW50IHNvbmFyIGhpbnQgcGluZyAqL1xuICBwdWJsaWMgcGxheUhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDg4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTMyMCwgbm93ICsgMC4xOCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI2KTtcbiAgfVxuXG4gIC8qKiBTdWJ0bGUgVUkgbWljcm8tc3dpdGNoIGNsaWNrICovXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDc0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjAzKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wMzUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA0KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnZmFjdG9yX3JhaWxfcHJvZ3Jlc3NfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9QUk9HUkVTUzogU2F2ZVByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRJZHM6IFtdLFxuICBjdXJyZW50Q29udHJhY3RJZHg6IDAsXG4gIHRvdGFsU2NvcmU6IDAsXG4gIGJlc3RTY29yZXM6IHt9LFxuICBoaW50c1VzZWRUb3RhbDogMCxcbiAgcGVya3NVbmxvY2tlZDoge1xuICAgIGF1dG9PcmllbnRQcmV2aWV3OiBmYWxzZSxcbiAgICBleHRyYUhpbnRDaGFyZ2U6IGZhbHNlLFxuICB9LFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcyh0b3RhbENvbnRyYWN0czogbnVtYmVyKTogUHJvbWlzZTxTYXZlUHJvZ3Jlc3M+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVByb2dyZXNzPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfUFJPR1JFU1MpO1xuICB9XG4gIGNvbnN0IGlkeCA9IE51bWJlci5pc0Zpbml0ZShyYXcuY3VycmVudENvbnRyYWN0SWR4KVxuICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4odG90YWxDb250cmFjdHMgLSAxLCBNYXRoLmZsb29yKHJhdy5jdXJyZW50Q29udHJhY3RJZHghKSkpXG4gICAgOiAwO1xuICBjb25zdCBjb21wbGV0ZWRJZHMgPSBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRJZHMpXG4gICAgPyByYXcuY29tcGxldGVkSWRzLmZpbHRlcigoeCk6IHggaXMgc3RyaW5nID0+IHR5cGVvZiB4ID09PSAnc3RyaW5nJylcbiAgICA6IFtdO1xuICBjb25zdCB0b3RhbFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbFNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LnRvdGFsU2NvcmUhKSkgOiAwO1xuICBjb25zdCBiZXN0U2NvcmVzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGlmIChyYXcuYmVzdFNjb3JlcyAmJiB0eXBlb2YgcmF3LmJlc3RTY29yZXMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMocmF3LmJlc3RTY29yZXMpKSB7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHYpKSBiZXN0U2NvcmVzW2tdID0gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcih2KSk7XG4gICAgfVxuICB9XG4gIGNvbnN0IGhpbnRzVXNlZFRvdGFsID0gTnVtYmVyLmlzRmluaXRlKHJhdy5oaW50c1VzZWRUb3RhbClcbiAgICA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LmhpbnRzVXNlZFRvdGFsISkpXG4gICAgOiAwO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjb21wbGV0ZWRJZHMsXG4gICAgY3VycmVudENvbnRyYWN0SWR4OiBpZHgsXG4gICAgdG90YWxTY29yZSxcbiAgICBiZXN0U2NvcmVzLFxuICAgIGhpbnRzVXNlZFRvdGFsLFxuICAgIHBlcmtzVW5sb2NrZWQ6IHtcbiAgICAgIGF1dG9PcmllbnRQcmV2aWV3OiBjb21wbGV0ZWRJZHMubGVuZ3RoID49IDMgfHwgQm9vbGVhbihyYXcucGVya3NVbmxvY2tlZD8uYXV0b09yaWVudFByZXZpZXcpLFxuICAgICAgZXh0cmFIaW50Q2hhcmdlOiBjb21wbGV0ZWRJZHMubGVuZ3RoID49IDUgfHwgQm9vbGVhbihyYXcucGVya3NVbmxvY2tlZD8uZXh0cmFIaW50Q2hhcmdlKSxcbiAgICB9LFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKHByb2dyZXNzOiBTYXZlUHJvZ3Jlc3MpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBwcm9ncmVzcyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kUHJvZ3Jlc3NBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZVByb2dyZXNzKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7IFtTQVZFX0tFWV06IGdldFNuYXBzaG90KCkgfSksXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxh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QUEsTUFDUCxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsUUFDVCxLQUFLLEVBQUUsT0FBTyxJQUFJLE9BQU8sRUFBRSxJQUFJLEVBQUUsR0FBRyxjQUFjLEtBQUs7QUFBQSxRQUN2RCxLQUFLLEVBQUUsT0FBTyxHQUFHLE9BQU8sRUFBRSxJQUFJLEVBQUUsR0FBRyxjQUFjLElBQUk7QUFBQSxNQUN2RDtBQUFBLE1BQ0EsYUFBYSxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsR0FBRyxLQUFLLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFBQSxNQUM3QyxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osS0FBSyxFQUFFLE9BQU8sR0FBRyxPQUFPLEVBQUUsSUFBSSxFQUFFLEVBQUU7QUFBQSxVQUNsQyxLQUFLLEVBQUUsT0FBTyxLQUFLLE9BQU8sRUFBRSxJQUFJLEVBQUUsRUFBRTtBQUFBLFVBQ3BDLFNBQVM7QUFBQSxVQUNULEtBQUs7QUFBQSxRQUNQO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osS0FBSyxFQUFFLE9BQU8sS0FBTSxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFBQSxVQUNwQyxLQUFLLEVBQUUsT0FBTyxHQUFHLE9BQU8sRUFBRSxJQUFJLEVBQUUsRUFBRTtBQUFBLFVBQ2xDLFNBQVM7QUFBQSxVQUNULEtBQUs7QUFBQSxRQUNQO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osS0FBSyxFQUFFLE9BQU8sR0FBRyxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFBQSxVQUNqQyxLQUFLLEVBQUUsT0FBTyxLQUFLLE9BQU8sRUFBRSxJQUFJLEVBQUUsRUFBRTtBQUFBLFVBQ3BDLFNBQVM7QUFBQSxVQUNULEtBQUs7QUFBQSxRQUNQO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osS0FBSyxFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFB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QUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUssU0FBUztBQUFBLFFBQ3JCLE9BQU8sS0FBSztBQUFBLFFBQ1osZUFBZSxLQUFLO0FBQUEsUUFDcEIsY0FBYyxLQUFLLFNBQVM7QUFBQSxRQUM1QixnQkFBZ0IsS0FBSyxTQUFTLGFBQWE7QUFBQSxRQUMzQyxnQkFBZ0IsVUFBVTtBQUFBLFFBQzFCLGFBQWEsS0FBSyxZQUFZLE9BQU8sVUFBVTtBQUFBLFFBQy9DLG1CQUFtQixLQUFLLFlBQVksY0FBYyxVQUFVO0FBQUEsUUFDNUQsZUFBZSxLQUFLLFlBQVksV0FBVyxVQUFVO0FBQUEsUUFDckQsWUFBWSxLQUFLLFlBQVksY0FBYztBQUFBLFFBQzNDLE9BQU8sS0FBSztBQUFBLFFBQ1osZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixRQUFRLEVBQUUsR0FBRyxLQUFLLE1BQU0sS0FBSyxRQUFRLENBQUMsR0FBRyxHQUFHLEtBQUssTUFBTSxLQUFLLEtBQUssRUFBRTtBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLFFBQVEsS0FBSyxtQkFBbUI7QUFBQSxNQUM5QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QURqOERBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNO0FBQUEsTUFDdkIsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ3pCLE9BQU8sT0FBTyxjQUFjO0FBQUEsUUFDNUIsUUFBUSxPQUFPLGVBQWU7QUFBQSxNQUNoQztBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxTQUFTO0FBQUEsSUFDbkI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUVuQyxVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
