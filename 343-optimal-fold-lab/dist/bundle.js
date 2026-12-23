// src/main.ts
import * as THREE2 from "three";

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

// src/levels.ts
var LEVELS = [
  {
    id: 1,
    code: "L1",
    title: "Square Shipping Tray",
    packageType: "box",
    goal: "maximize",
    carbonTaxStrict: false,
    carbonTaxLabel: "Standard Eco Limit",
    constraintText: "12 \xD7 12 cm cardboard sheet, cut x \xD7 x corners & fold up",
    paramSymbol: "x",
    paramName: "Cutout x",
    paramUnit: "cm",
    objSymbol: "V(x)",
    derivSymbol: "V'(x)",
    secondDerivSymbol: "V''(x)",
    objName: "Volume",
    objUnit: "cm\xB3",
    sheetL: 12,
    sheetW: 12,
    minVal: 0.25,
    maxVal: 5.75,
    initialVal: 0.8,
    optimalVal: 2,
    optimalOutput: 128,
    tolerance: 0.14,
    objective: (x) => x * (12 - 2 * x) * (12 - 2 * x),
    derivative: (x) => 12 * x * x - 96 * x + 144,
    secondDerivative: (x) => 24 * x - 96,
    objectivePrompt: "Cutting an x \xD7 x square from each corner leaves base sides (12 \u2212 2x) and height x. Select V(x):",
    objectiveChoices: [
      {
        id: "a",
        label: "V(x) = x(12 \u2212 2x)\xB2 = 4x\xB3 \u2212 48x\xB2 + 144x",
        correct: true,
        hint: "Exact! Length, width, and height multiply to V(x) = x(12 \u2212 2x)\xB2."
      },
      {
        id: "b",
        label: "V(x) = x(12 \u2212 x)\xB2 = x\xB3 \u2212 24x\xB2 + 144x",
        correct: false,
        hint: "Check both ends of each side: you remove x from two corners, so side length is 12 \u2212 2x."
      },
      {
        id: "c",
        label: "V(x) = 12\xB2 \u2212 4x\xB2",
        correct: false,
        hint: "That is the remaining cardboard area, not the 3D box volume (base area \xD7 height x)."
      }
    ],
    derivativePrompt: "Differentiate V(x) = 4x\xB3 \u2212 48x\xB2 + 144x to locate where the slope is zero:",
    derivativeChoices: [
      {
        id: "a",
        label: "V'(x) = 12x\xB2 \u2212 96x + 144",
        correct: true,
        hint: "Correct! Setting 12(x \u2212 2)(x \u2212 6) = 0 gives x* = 2.00 cm inside (0, 6). Now scrub x to V'(x) = 0!"
      },
      {
        id: "b",
        label: "V'(x) = 4x\xB2 \u2212 48x + 144",
        correct: false,
        hint: "Apply the power rule: d/dx(4x\xB3) = 12x\xB2 and d/dx(\u221248x\xB2) = \u221296x."
      },
      {
        id: "c",
        label: "V'(x) = 12x\xB2 \u2212 48x + 144",
        correct: false,
        hint: "Remember d/dx(\u221248x\xB2) = \u221296x, not \u221248x."
      }
    ],
    verifyPrompt: "At x* = 2.00 cm, V'(x) = 0 and V''(2) = \u221248 < 0. Confirm the extremum test:",
    verifyChoices: [
      {
        id: "max",
        label: "Local Maximum (Peak Volume)",
        sublabel: "V'(x) changes + \u2192 \u2212  &  V''(x) < 0 (Concave Down)",
        correct: true,
        hint: "Verified! Concave down and positive-to-negative slope confirms a true maximum."
      },
      {
        id: "min",
        label: "Local Minimum (Valley)",
        sublabel: "V'(x) changes \u2212 \u2192 +  &  V''(x) > 0 (Concave Up)",
        correct: false,
        hint: "Look at the live curve: V(x) arches downward (V''(2) = \u221248 < 0), forming a peak."
      },
      {
        id: "inf",
        label: "Inflection Point (Neither)",
        sublabel: "V'(x) does not change sign",
        correct: false,
        hint: "V'(x) crosses cleanly from positive to negative at x = 2."
      }
    ]
  },
  {
    id: 2,
    code: "L2",
    title: "Eco Beverage Can",
    packageType: "can",
    goal: "minimize",
    carbonTaxStrict: false,
    carbonTaxLabel: "Aluminum Efficiency",
    constraintText: "Fixed Volume V = 500 cm\xB3 (h = 500 / \u03C0r\xB2). Minimize metal area S(r).",
    paramSymbol: "r",
    paramName: "Radius r",
    paramUnit: "cm",
    objSymbol: "S(r)",
    derivSymbol: "S'(r)",
    secondDerivSymbol: "S''(r)",
    objName: "Surface Area",
    objUnit: "cm\xB2",
    targetVolume: 500,
    minVal: 1.8,
    maxVal: 8.5,
    initialVal: 2.3,
    optimalVal: Math.cbrt(250 / Math.PI),
    // ~4.3013 cm
    optimalOutput: 2 * Math.PI * Math.pow(Math.cbrt(250 / Math.PI), 2) + 1e3 / Math.cbrt(250 / Math.PI),
    tolerance: 0.16,
    objective: (r) => 2 * Math.PI * r * r + 1e3 / r,
    derivative: (r) => 4 * Math.PI * r - 1e3 / (r * r),
    secondDerivative: (r) => 4 * Math.PI + 2e3 / (r * r * r),
    objectivePrompt: "Total can area is S = 2\u03C0r\xB2 + 2\u03C0rh. Substitute h = 500 / (\u03C0r\xB2) to express S(r):",
    objectiveChoices: [
      {
        id: "a",
        label: "S(r) = 2\u03C0r\xB2 + 1000 / r",
        correct: true,
        hint: "Exact! 2\u03C0r \xB7 (500 / \u03C0r\xB2) simplifies cleanly to 1000 / r."
      },
      {
        id: "b",
        label: "S(r) = \u03C0r\xB2 + 500 / r",
        correct: false,
        hint: "A closed can has two circular lids (2\u03C0r\xB2) and lateral area 2\u03C0rh = 1000/r."
      },
      {
        id: "c",
        label: "S(r) = 2\u03C0r\xB2 + 500\u03C0 / r\xB2",
        correct: false,
        hint: "\u03C0 cancels out in 2\u03C0r \xB7 (500 / \u03C0r\xB2), leaving 1000 / r."
      }
    ],
    derivativePrompt: "Differentiate S(r) = 2\u03C0r\xB2 + 1000r\u207B\xB9 with respect to radius r:",
    derivativeChoices: [
      {
        id: "a",
        label: "S'(r) = 4\u03C0r \u2212 1000 / r\xB2",
        correct: true,
        hint: "Spot on! Solve 4\u03C0r\xB3 = 1000 \u2192 r* \u2248 4.30 cm (height = diameter!). Scrub r to S'(r) = 0."
      },
      {
        id: "b",
        label: "S'(r) = 4\u03C0r + 1000 / r\xB2",
        correct: false,
        hint: "Watch the sign: d/dr(1000r\u207B\xB9) = \u22121000r\u207B\xB2 = \u22121000 / r\xB2."
      },
      {
        id: "c",
        label: "S'(r) = 2\u03C0r \u2212 1000 / r",
        correct: false,
        hint: "Power rule gives d/dr(2\u03C0r\xB2) = 4\u03C0r and d/dr(1000r\u207B\xB9) = \u22121000/r\xB2."
      }
    ],
    verifyPrompt: "At r* \u2248 4.30 cm, S'(r) = 0 and S''(4.30) \u2248 +37.7 > 0. Verify the metal-saving extremum:",
    verifyChoices: [
      {
        id: "min",
        label: "Local Minimum (Least Metal)",
        sublabel: "S'(r) changes \u2212 \u2192 +  &  S''(r) > 0 (Concave Up)",
        correct: true,
        hint: "Verified! Concave up with negative-to-positive slope proves minimum surface area."
      },
      {
        id: "max",
        label: "Local Maximum (Peak Area)",
        sublabel: "S'(r) changes + \u2192 \u2212  &  S''(r) < 0 (Concave Down)",
        correct: false,
        hint: "Notice S''(r) = 4\u03C0 + 2000/r\xB3 is always positive for r > 0, so the curve holds water (minimum)."
      },
      {
        id: "inf",
        label: "Inflection Point (Neither)",
        sublabel: "S''(r) = 0",
        correct: false,
        hint: "S''(r) is strictly positive here, never zero."
      }
    ]
  },
  {
    id: 3,
    code: "L3",
    title: "Carbon-Tax Mailer Box",
    packageType: "box",
    goal: "maximize",
    carbonTaxStrict: true,
    carbonTaxLabel: "STRICT CARBON TAX",
    constraintText: "16 \xD7 10 cm sheet, cut x \xD7 x corners. Excess waste incurs 2\xD7 Carbon Tax!",
    paramSymbol: "x",
    paramName: "Cutout x",
    paramUnit: "cm",
    objSymbol: "V(x)",
    derivSymbol: "V'(x)",
    secondDerivSymbol: "V''(x)",
    objName: "Volume",
    objUnit: "cm\xB3",
    sheetL: 16,
    sheetW: 10,
    minVal: 0.25,
    maxVal: 4.75,
    initialVal: 3.8,
    optimalVal: 2,
    optimalOutput: 144,
    tolerance: 0.12,
    objective: (x) => x * (16 - 2 * x) * (10 - 2 * x),
    derivative: (x) => 12 * x * x - 104 * x + 160,
    secondDerivative: (x) => 24 * x - 104,
    objectivePrompt: "Expand V(x) = x(16 \u2212 2x)(10 \u2212 2x) for the rectangular cardboard sheet:",
    objectiveChoices: [
      {
        id: "a",
        label: "V(x) = 4x\xB3 \u2212 52x\xB2 + 160x",
        correct: true,
        hint: "Exact! (16 \u2212 2x)(10 \u2212 2x) = 160 \u2212 52x + 4x\xB2, times x gives 4x\xB3 \u2212 52x\xB2 + 160x."
      },
      {
        id: "b",
        label: "V(x) = 4x\xB3 \u2212 26x\xB2 + 160x",
        correct: false,
        hint: "Check the cross terms: \u221232x \u2212 20x = \u221252x (so \u221252x\xB2 after multiplying by x)."
      },
      {
        id: "c",
        label: "V(x) = x\xB3 \u2212 26x\xB2 + 160x",
        correct: false,
        hint: "Multiplying (\u22122x)(\u22122x) gives +4x\xB2, so the leading term is 4x\xB3."
      }
    ],
    derivativePrompt: "Carbon Tax is active! Find V'(x) for V(x) = 4x\xB3 \u2212 52x\xB2 + 160x:",
    derivativeChoices: [
      {
        id: "a",
        label: "V'(x) = 12x\xB2 \u2212 104x + 160",
        correct: true,
        hint: "Clean! 12(2)\xB2 \u2212 104(2) + 160 = 0, so x* = 2.00 cm eliminates Carbon Tax waste!"
      },
      {
        id: "b",
        label: "V'(x) = 12x\xB2 \u2212 52x + 160",
        correct: false,
        hint: "Multiply the exponent 2 by \u221252: d/dx(\u221252x\xB2) = \u2212104x."
      },
      {
        id: "c",
        label: "V'(x) = 12x\xB2 \u2212 104x + 160x",
        correct: false,
        hint: "The derivative of 160x is the constant 160."
      }
    ],
    verifyPrompt: "At x* = 2.00 cm, V'(2) = 0 and V''(2) = \u221256 < 0. Certify the zero-tax fold:",
    verifyChoices: [
      {
        id: "max",
        label: "Local Maximum (Peak Volume)",
        sublabel: "V'(x) changes + \u2192 \u2212  &  V''(2) = \u221256 < 0",
        correct: true,
        hint: "Certified! Zero-slope peak reached with zero Carbon Tax penalty."
      },
      {
        id: "min",
        label: "Local Minimum (Valley)",
        sublabel: "V'(x) changes \u2212 \u2192 +  &  V''(2) > 0",
        correct: false,
        hint: "V''(2) = \u221256 is negative (concave down), indicating a peak maximum."
      }
    ]
  },
  {
    id: 4,
    code: "L4",
    title: "1-Liter Bulk Canister",
    packageType: "can",
    goal: "minimize",
    carbonTaxStrict: true,
    carbonTaxLabel: "METAL CARBON CAP",
    constraintText: "Fixed Volume V = 1000 cm\xB3 (1 L). Minimize aluminum area under Carbon Tax!",
    paramSymbol: "r",
    paramName: "Radius r",
    paramUnit: "cm",
    objSymbol: "S(r)",
    derivSymbol: "S'(r)",
    secondDerivSymbol: "S''(r)",
    objName: "Surface Area",
    objUnit: "cm\xB2",
    targetVolume: 1e3,
    minVal: 2.2,
    maxVal: 10.5,
    initialVal: 8.4,
    optimalVal: Math.cbrt(500 / Math.PI),
    // ~5.4193 cm
    optimalOutput: 2 * Math.PI * Math.pow(Math.cbrt(500 / Math.PI), 2) + 2e3 / Math.cbrt(500 / Math.PI),
    tolerance: 0.16,
    objective: (r) => 2 * Math.PI * r * r + 2e3 / r,
    derivative: (r) => 4 * Math.PI * r - 2e3 / (r * r),
    secondDerivative: (r) => 4 * Math.PI + 4e3 / (r * r * r),
    objectivePrompt: "With V = 1000 cm\xB3 (h = 1000 / \u03C0r\xB2), select the surface area function S(r):",
    objectiveChoices: [
      {
        id: "a",
        label: "S(r) = 2\u03C0r\xB2 + 2000 / r",
        correct: true,
        hint: "Correct! Two circular caps (2\u03C0r\xB2) plus side wall 2\u03C0r(1000 / \u03C0r\xB2) = 2000 / r."
      },
      {
        id: "b",
        label: "S(r) = 2\u03C0r\xB2 + 1000 / r",
        correct: false,
        hint: "Lateral area is 2\u03C0rh = 2\u03C0r(1000 / \u03C0r\xB2) = 2000 / r (do not drop the 2)."
      },
      {
        id: "c",
        label: "S(r) = 4\u03C0r\xB2 + 2000 / r",
        correct: false,
        hint: "A cylinder has two circular faces (2\u03C0r\xB2), not four."
      }
    ],
    derivativePrompt: "Differentiate S(r) = 2\u03C0r\xB2 + 2000/r to find the minimum-metal radius:",
    derivativeChoices: [
      {
        id: "a",
        label: "S'(r) = 4\u03C0r \u2212 2000 / r\xB2",
        correct: true,
        hint: "Exact! Setting S'(r) = 0 gives r* = \u221B(500/\u03C0) \u2248 5.42 cm. Scrub r to eliminate Carbon Tax!"
      },
      {
        id: "b",
        label: "S'(r) = 4\u03C0r \u2212 2000 / r",
        correct: false,
        hint: "Remember d/dr(r\u207B\xB9) = \u2212r\u207B\xB2 = \u22121/r\xB2."
      },
      {
        id: "c",
        label: "S'(r) = 2\u03C0r \u2212 4000 / r\xB2",
        correct: false,
        hint: "Check both power-rule coefficients: 2\xB72\u03C0 = 4\u03C0 and (\u22121)\xB72000 = \u22122000."
      }
    ],
    verifyPrompt: "At r* \u2248 5.42 cm, S'(r) = 0 and S''(5.42) \u2248 +37.7 > 0. Verify:",
    verifyChoices: [
      {
        id: "min",
        label: "Local Minimum (Minimum Metal)",
        sublabel: "S'(r) changes \u2212 \u2192 +  &  S''(r) > 0 (Concave Up)",
        correct: true,
        hint: "Verified! Optimal 1-liter canister uses 553.6 cm\xB2 of aluminum."
      },
      {
        id: "max",
        label: "Local Maximum (Peak Area)",
        sublabel: "S'(r) changes + \u2192 \u2212  &  S''(r) < 0 (Concave Down)",
        correct: false,
        hint: "S''(r) is positive here, meaning the curve is concave up at a valley minimum."
      }
    ]
  },
  {
    id: 5,
    code: "L5",
    title: "Artisan Gift Crate",
    packageType: "box",
    goal: "maximize",
    carbonTaxStrict: true,
    carbonTaxLabel: "CARBON AUDIT FINAL",
    constraintText: "18 \xD7 12 cm sheet, cut x \xD7 x corners. Non-integer critical point!",
    paramSymbol: "x",
    paramName: "Cutout x",
    paramUnit: "cm",
    objSymbol: "V(x)",
    derivSymbol: "V'(x)",
    secondDerivSymbol: "V''(x)",
    objName: "Volume",
    objUnit: "cm\xB3",
    sheetL: 18,
    sheetW: 12,
    minVal: 0.25,
    maxVal: 5.75,
    initialVal: 1,
    optimalVal: 5 - Math.sqrt(7),
    // ~2.35425 cm
    optimalOutput: (5 - Math.sqrt(7)) * (18 - 2 * (5 - Math.sqrt(7))) * (12 - 2 * (5 - Math.sqrt(7))),
    tolerance: 0.12,
    objective: (x) => x * (18 - 2 * x) * (12 - 2 * x),
    derivative: (x) => 12 * x * x - 120 * x + 216,
    secondDerivative: (x) => 24 * x - 120,
    objectivePrompt: "Formulate V(x) = x(18 \u2212 2x)(12 \u2212 2x) for the final Artisan Gift Crate:",
    objectiveChoices: [
      {
        id: "a",
        label: "V(x) = 4x\xB3 \u2212 60x\xB2 + 216x",
        correct: true,
        hint: "Exact! 18\xD712 = 216 and \u221236x \u2212 24x = \u221260x, yielding 4x\xB3 \u2212 60x\xB2 + 216x."
      },
      {
        id: "b",
        label: "V(x) = 4x\xB3 \u2212 30x\xB2 + 216x",
        correct: false,
        hint: "Check the middle term: \u22122x(18 + 12) = \u221260x."
      },
      {
        id: "c",
        label: "V(x) = 4x\xB3 \u2212 60x\xB2 + 108x",
        correct: false,
        hint: "Check the constant product: 18 \xD7 12 = 216."
      }
    ],
    derivativePrompt: "Differentiate V(x) = 4x\xB3 \u2212 60x\xB2 + 216x to locate the exact non-integer peak:",
    derivativeChoices: [
      {
        id: "a",
        label: "V'(x) = 12x\xB2 \u2212 120x + 216",
        correct: true,
        hint: "Right! 12(x\xB2 \u2212 10x + 18) = 0 gives x* = 5 \u2212 \u221A7 \u2248 2.35 cm. Dial in V'(x) = 0!"
      },
      {
        id: "b",
        label: "V'(x) = 12x\xB2 \u2212 60x + 216",
        correct: false,
        hint: "Remember d/dx(\u221260x\xB2) = \u2212120x."
      },
      {
        id: "c",
        label: "V'(x) = 4x\xB2 \u2212 120x + 216",
        correct: false,
        hint: "Remember d/dx(4x\xB3) = 12x\xB2."
      }
    ],
    verifyPrompt: "At x* \u2248 2.35 cm, V'(x) = 0 and V''(2.35) \u2248 \u221263.5 < 0. Certify the final crate:",
    verifyChoices: [
      {
        id: "max",
        label: "Local Maximum (Peak Volume)",
        sublabel: "V'(x) changes + \u2192 \u2212  &  V''(x) < 0 (Concave Down)",
        correct: true,
        hint: "Mastery achieved! All 5 packaging prototypes certified at zero slope."
      },
      {
        id: "min",
        label: "Local Minimum (Valley)",
        sublabel: "V'(x) changes \u2212 \u2192 +  &  V''(x) > 0 (Concave Up)",
        correct: false,
        hint: "V''(2.35) is negative (\u221263.5), confirming a concave-down maximum."
      }
    ]
  }
];
function computeWasteRatio(level, val) {
  const cur = level.objective(val);
  const opt = level.optimalOutput;
  if (level.goal === "maximize") {
    const deficit = Math.max(0, (opt - cur) / opt);
    return Math.min(1, deficit * (level.carbonTaxStrict ? 1.8 : 1.35));
  } else {
    const excess = Math.max(0, (cur - opt) / opt);
    return Math.min(1, excess * (level.carbonTaxStrict ? 2.6 : 1.9));
  }
}
function computeCarbonTax(level, wasteRatio) {
  if (wasteRatio <= 0.015) return 0;
  const multiplier = level.carbonTaxStrict ? 420 : 220;
  return Math.round(Math.pow(wasteRatio, 1.35) * multiplier);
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
var StudioAudio = class {
  audio;
  unlocked = false;
  bgmLoaded = false;
  lastScrubTime = 0;
  wasAtOptimum = false;
  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: "optimal_fold_lab_muted"
    });
  }
  unlockAndStart() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.audio.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      this.audio.load({ bgm: "assets/audio/studio_bgm.mp3" }).then((res) => {
        if (res.loaded.includes("bgm")) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
        }
      }).catch(() => {
      });
    }
  }
  toggleMute() {
    this.unlockAndStart();
    return this.audio.toggleMute();
  }
  isMuted() {
    return this.audio.isMuted();
  }
  getCtxAndOut() {
    if (!this.unlocked || this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== "running") return null;
    return { ctx, out };
  }
  /**
   * Pitch-shift audio feedback as player scrubs the dimension slider:
   * Tone frequency drops lower as material waste increases (560 Hz -> 145 Hz),
   * and rings a pure harmonic chime when hitting the exact optimum (f'(x) = 0).
   */
  playWastePitchFeedback(wasteRatio, atOptimum) {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const now = performance.now();
    if (atOptimum && !this.wasAtOptimum) {
      this.wasAtOptimum = true;
      this.playOptimumChime();
      this.lastScrubTime = now;
      return;
    }
    if (!atOptimum) {
      this.wasAtOptimum = false;
    }
    if (now - this.lastScrubTime < 55) return;
    this.lastScrubTime = now;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const clampedWaste = Math.max(0, Math.min(1, wasteRatio));
    const freq = 560 - clampedWaste * 415;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = clampedWaste > 0.55 ? "sawtooth" : "triangle";
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(clampedWaste > 0.55 ? 720 : 1800, t);
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(1e-3, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.085);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.095);
  }
  playOptimumChime() {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t + idx * 0.045);
      gain.gain.setValueAtTime(1e-3, t + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.16, t + idx * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + idx * 0.045 + 0.34);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + idx * 0.045);
      osc.stop(t + idx * 0.045 + 0.36);
    });
  }
  playClick() {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(740, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.04);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.045);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.05);
  }
  playFoldWhoosh(foldingUp) {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(2, t);
    filter.frequency.setValueAtTime(foldingUp ? 420 : 900, t);
    filter.frequency.exponentialRampToValueAtTime(foldingUp ? 1100 : 340, t + 0.15);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.16);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(t);
  }
  playCorrect() {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t + i * 0.06);
      gain.gain.setValueAtTime(1e-3, t + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.15, t + i * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + i * 0.06 + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.24);
    });
  }
  playWrong() {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(195, t);
    osc.frequency.linearRampToValueAtTime(145, t + 0.18);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(600, t);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.21);
  }
  playCertifyFanfare() {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const start = t + i * 0.085;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(1e-3, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.48);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }
};

// src/viewport3d.ts
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
var StudioViewport3D = class {
  canvas;
  renderer;
  scene;
  camera;
  controls;
  // Shared materials
  cardboardMat;
  cardboardInnerMat;
  wasteCutoutMat;
  metalMat;
  metalRimMat;
  liquidMat;
  excessMetalMat;
  optimumGlowMat;
  // Root groups
  boxGroup;
  canGroup;
  fxGroup;
  contactShadow;
  // Box articulated parts
  boxBase;
  flapNorthPivot;
  flapSouthPivot;
  flapEastPivot;
  flapWestPivot;
  flapNorthMesh;
  flapSouthMesh;
  flapEastMesh;
  flapWestMesh;
  wasteCorners = [];
  boxOptimumRim;
  // Can articulated parts
  canBody;
  canTopRim;
  canBottomRim;
  canLid;
  canTab;
  canLiquid;
  canExcessShell;
  canOptimumRing;
  // Celebration laser scan ring
  scanRing;
  scanProgress = -1;
  // Animation state
  targetFoldFactor = 1;
  // 1 = folded 3D, 0 = flat sheet
  currentFoldFactor = 1;
  displayParam = 2;
  targetParam = 2;
  currentLevel = null;
  currentWaste = 0;
  currentAtOptimum = false;
  idleTime = 0;
  isTitleMode = true;
  // Scale factor: 1 world unit = 1 cm (camera sits comfortably around ~24 units away)
  thickness = 0.16;
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#e4eaf0");
    this.scene.fog = new THREE.Fog("#e4eaf0", 38, 92);
    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.2, 160);
    this.camera.position.set(16.5, 14.5, 19.5);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minPolarAngle = 0.15;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 42;
    this.controls.target.set(0, 2.2, 0);
    this.controls.enablePan = false;
    this.buildStudioEnvironment();
    this.buildLights();
    this.buildDraftingTable();
    const loader = new THREE.TextureLoader();
    const cardboardTex = loader.load("assets/textures/cardboard_albedo.jpg");
    cardboardTex.colorSpace = THREE.SRGBColorSpace;
    cardboardTex.wrapS = THREE.RepeatWrapping;
    cardboardTex.wrapT = THREE.RepeatWrapping;
    cardboardTex.repeat.set(2, 2);
    const metalTex = loader.load("assets/textures/metal_albedo.jpg");
    metalTex.colorSpace = THREE.SRGBColorSpace;
    metalTex.wrapS = THREE.RepeatWrapping;
    metalTex.wrapT = THREE.RepeatWrapping;
    metalTex.repeat.set(2, 1);
    this.cardboardMat = new THREE.MeshStandardMaterial({
      map: cardboardTex,
      color: new THREE.Color("#d8b083"),
      roughness: 0.84,
      metalness: 0.02
    });
    this.cardboardInnerMat = new THREE.MeshStandardMaterial({
      map: cardboardTex,
      color: new THREE.Color("#c89c6c"),
      roughness: 0.88,
      metalness: 0.02
    });
    this.wasteCutoutMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e04836"),
      emissive: new THREE.Color("#a31c10"),
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.52,
      roughness: 0.55,
      metalness: 0.05
    });
    this.metalMat = new THREE.MeshStandardMaterial({
      map: metalTex,
      color: new THREE.Color("#d7e1ec"),
      roughness: 0.28,
      metalness: 0.82
    });
    this.metalRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#eef4fa"),
      roughness: 0.18,
      metalness: 0.92
    });
    this.liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#2596f3"),
      emissive: new THREE.Color("#0c4a8a"),
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
      metalness: 0.05,
      depthWrite: false
    });
    this.excessMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e04836"),
      emissive: new THREE.Color("#b52316"),
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0,
      roughness: 0.4,
      metalness: 0.3,
      depthWrite: false,
      wireframe: true
    });
    this.optimumGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#0a9366"),
      transparent: true,
      opacity: 0
    });
    this.contactShadow = this.createContactShadow();
    this.scene.add(this.contactShadow);
    this.boxGroup = new THREE.Group();
    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    this.boxBase = new THREE.Mesh(unitBoxGeo, this.cardboardMat);
    this.boxBase.castShadow = true;
    this.boxBase.receiveShadow = true;
    this.boxGroup.add(this.boxBase);
    this.flapNorthPivot = new THREE.Group();
    this.flapSouthPivot = new THREE.Group();
    this.flapEastPivot = new THREE.Group();
    this.flapWestPivot = new THREE.Group();
    this.flapNorthMesh = new THREE.Mesh(unitBoxGeo, this.cardboardInnerMat);
    this.flapSouthMesh = new THREE.Mesh(unitBoxGeo, this.cardboardInnerMat);
    this.flapEastMesh = new THREE.Mesh(unitBoxGeo, this.cardboardMat);
    this.flapWestMesh = new THREE.Mesh(unitBoxGeo, this.cardboardMat);
    for (const m of [this.flapNorthMesh, this.flapSouthMesh, this.flapEastMesh, this.flapWestMesh]) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
    this.flapNorthPivot.add(this.flapNorthMesh);
    this.flapSouthPivot.add(this.flapSouthMesh);
    this.flapEastPivot.add(this.flapEastMesh);
    this.flapWestPivot.add(this.flapWestMesh);
    this.boxGroup.add(this.flapNorthPivot, this.flapSouthPivot, this.flapEastPivot, this.flapWestPivot);
    for (let i = 0; i < 4; i++) {
      const wMesh = new THREE.Mesh(unitBoxGeo, this.wasteCutoutMat);
      wMesh.receiveShadow = true;
      this.wasteCorners.push(wMesh);
      this.boxGroup.add(wMesh);
    }
    const edgesGeo = new THREE.EdgesGeometry(unitBoxGeo);
    this.boxOptimumRim = new THREE.LineSegments(
      edgesGeo,
      new THREE.LineBasicMaterial({ color: "#0a9366", transparent: true, opacity: 0 })
    );
    this.boxGroup.add(this.boxOptimumRim);
    this.scene.add(this.boxGroup);
    this.canGroup = new THREE.Group();
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true);
    this.canBody = new THREE.Mesh(cylGeo, this.metalMat);
    this.canBody.castShadow = true;
    this.canBody.receiveShadow = true;
    this.canGroup.add(this.canBody);
    const lidGeo = new THREE.CylinderGeometry(1, 1, 0.14, 48);
    this.canLid = new THREE.Mesh(lidGeo, this.metalRimMat);
    this.canLid.castShadow = true;
    this.canLid.receiveShadow = true;
    this.canGroup.add(this.canLid);
    const rimGeo = new THREE.TorusGeometry(1, 0.08, 14, 48);
    rimGeo.rotateX(Math.PI / 2);
    this.canTopRim = new THREE.Mesh(rimGeo, this.metalRimMat);
    this.canBottomRim = new THREE.Mesh(rimGeo, this.metalRimMat);
    this.canGroup.add(this.canTopRim, this.canBottomRim);
    const tabGeo = new THREE.BoxGeometry(0.65, 0.08, 0.35);
    this.canTab = new THREE.Mesh(tabGeo, this.metalRimMat);
    this.canGroup.add(this.canTab);
    const liqGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.96, 36);
    this.canLiquid = new THREE.Mesh(liqGeo, this.liquidMat);
    this.canGroup.add(this.canLiquid);
    const excessGeo = new THREE.CylinderGeometry(1.06, 1.06, 1.02, 24, 3, true);
    this.canExcessShell = new THREE.Mesh(excessGeo, this.excessMetalMat);
    this.canGroup.add(this.canExcessShell);
    const optRingGeo = new THREE.TorusGeometry(1.05, 0.06, 12, 48);
    optRingGeo.rotateX(Math.PI / 2);
    this.canOptimumRing = new THREE.Mesh(optRingGeo, this.optimumGlowMat);
    this.canGroup.add(this.canOptimumRing);
    this.canGroup.visible = false;
    this.scene.add(this.canGroup);
    this.fxGroup = new THREE.Group();
    const scanGeo = new THREE.TorusGeometry(6.5, 0.09, 12, 64);
    scanGeo.rotateX(Math.PI / 2);
    this.scanRing = new THREE.Mesh(
      scanGeo,
      new THREE.MeshBasicMaterial({ color: "#10b981", transparent: true, opacity: 0 })
    );
    this.fxGroup.add(this.scanRing);
    this.scene.add(this.fxGroup);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    this.resize();
  }
  buildStudioEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#dfe7f0");
    const panelMat1 = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    const panel1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), panelMat1);
    panel1.position.set(10, 12, 8);
    panel1.lookAt(0, 0, 0);
    envScene.add(panel1);
    const panelMat2 = new THREE.MeshBasicMaterial({ color: "#c4dcff" });
    const panel2 = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), panelMat2);
    panel2.position.set(-12, 8, -6);
    panel2.lookAt(0, 0, 0);
    envScene.add(panel2);
    const panelMat3 = new THREE.MeshBasicMaterial({ color: "#ffe8cc" });
    const panel3 = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), panelMat3);
    panel3.position.set(0, 4, -14);
    panel3.lookAt(0, 0, 0);
    envScene.add(panel3);
    const envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 0.72;
    pmrem.dispose();
  }
  buildLights() {
    const hemi = new THREE.HemisphereLight("#f5f9ff", "#b9c6d4", 1.35);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight("#fff8ef", 2.25);
    key.position.set(14, 22, 16);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 4;
    key.shadow.camera.far = 55;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -16;
    key.shadow.bias = -5e-4;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight("#b5d4ff", 0.75);
    rim.position.set(-14, 10, -14);
    this.scene.add(rim);
  }
  buildDraftingTable() {
    const size = 1024;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e6ecf2";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(130, 156, 184, 0.24)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(72, 109, 150, 0.34)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i <= size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    const half = size / 2;
    ctx.strokeStyle = "rgba(27, 98, 216, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(half, half, 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(half, half, 340, 0, Math.PI * 2);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.anisotropy = 4;
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.92,
        metalness: 0.02
      })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0;
    plane.receiveShadow = true;
    this.scene.add(plane);
  }
  createContactShadow() {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      uniforms: { uOpacity: { value: 0.32 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float alpha = (1.0 - smoothstep(0.18, 1.0, d)) * uOpacity;
          gl_FragColor = vec4(0.06, 0.11, 0.18, alpha);
        }
      `
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.02;
    return mesh;
  }
  setTitleMode(isTitle) {
    this.isTitleMode = isTitle;
  }
  setFolded(folded) {
    this.targetFoldFactor = folded ? 1 : 0;
  }
  resetCamera() {
    if (this.currentLevel?.packageType === "can") {
      this.camera.position.set(14.5, 11.5, 16.5);
      this.controls.target.set(0, 4, 0);
    } else {
      this.camera.position.set(16.5, 14.5, 19.5);
      this.controls.target.set(0, 2, 0);
    }
    this.controls.update();
  }
  triggerCertifyPulse() {
    this.scanProgress = 0;
  }
  syncLevelAndParam(level, paramVal, wasteRatio, atOptimum, snapImmediate = false) {
    const levelChanged = !this.currentLevel || this.currentLevel.id !== level.id;
    this.currentLevel = level;
    this.targetParam = paramVal;
    this.currentWaste = wasteRatio;
    this.currentAtOptimum = atOptimum;
    if (levelChanged || snapImmediate) {
      this.displayParam = paramVal;
      this.boxGroup.visible = level.packageType === "box";
      this.canGroup.visible = level.packageType === "can";
      if (levelChanged) {
        this.resetCamera();
      }
    }
    this.applyGeometry();
  }
  applyGeometry() {
    const level = this.currentLevel;
    if (!level) return;
    const p = this.displayParam;
    if (level.packageType === "box") {
      const L = level.sheetL ?? 12;
      const W = level.sheetW ?? 12;
      const x = Math.max(0.15, Math.min(Math.min(L, W) / 2 - 0.15, p));
      const baseL = L - 2 * x;
      const baseW = W - 2 * x;
      const t = this.thickness;
      this.boxBase.scale.set(baseL, t, baseW);
      this.boxBase.position.set(0, t / 2, 0);
      const foldAngle = this.currentFoldFactor * (Math.PI / 2);
      this.flapNorthPivot.position.set(0, t / 2, -baseW / 2);
      this.flapNorthPivot.rotation.set(foldAngle, 0, 0);
      this.flapNorthMesh.scale.set(baseL, t, x);
      this.flapNorthMesh.position.set(0, 0, -x / 2);
      this.flapSouthPivot.position.set(0, t / 2, baseW / 2);
      this.flapSouthPivot.rotation.set(-foldAngle, 0, 0);
      this.flapSouthMesh.scale.set(baseL, t, x);
      this.flapSouthMesh.position.set(0, 0, x / 2);
      this.flapEastPivot.position.set(baseL / 2, t / 2, 0);
      this.flapEastPivot.rotation.set(0, 0, foldAngle);
      this.flapEastMesh.scale.set(x, t, baseW);
      this.flapEastMesh.position.set(x / 2, 0, 0);
      this.flapWestPivot.position.set(-baseL / 2, t / 2, 0);
      this.flapWestPivot.rotation.set(0, 0, -foldAngle);
      this.flapWestMesh.scale.set(x, t, baseW);
      this.flapWestMesh.position.set(-x / 2, 0, 0);
      const drift = this.currentFoldFactor * 0.85;
      const cornerCoords = [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1]
      ];
      this.wasteCorners.forEach((mesh, idx) => {
        const [sx, sz] = cornerCoords[idx];
        mesh.scale.set(x, t * 0.72, x);
        mesh.position.set(
          sx * (baseL / 2 + x / 2 + drift),
          t * 0.36,
          sz * (baseW / 2 + x / 2 + drift)
        );
      });
      this.wasteCutoutMat.emissiveIntensity = 0.12 + this.currentWaste * 0.65;
      this.wasteCutoutMat.opacity = 0.32 + this.currentWaste * 0.45;
      const rimMat = this.boxOptimumRim.material;
      rimMat.opacity = this.currentAtOptimum && this.currentFoldFactor > 0.8 ? 0.9 : 0;
      this.boxOptimumRim.scale.set(baseL + 0.12, x + 0.12, baseW + 0.12);
      this.boxOptimumRim.position.set(0, x / 2 + t / 2, 0);
      const shadowSpan = Math.max(L, W) * (1.28 - this.currentFoldFactor * 0.18);
      this.contactShadow.scale.set(shadowSpan, 1, shadowSpan);
    } else {
      const V = level.targetVolume ?? 500;
      const r = Math.max(1.2, Math.min(11, p));
      const h = Math.min(26, V / (Math.PI * r * r));
      const s = V >= 900 ? 0.78 : 0.92;
      const sr = r * s;
      const sh = h * s;
      this.canBody.scale.set(sr, sh, sr);
      this.canBody.position.set(0, sh / 2, 0);
      this.canLid.scale.set(sr * 0.98, 1, sr * 0.98);
      this.canLid.position.set(0, sh - 0.07, 0);
      this.canTopRim.scale.set(sr, 1, sr);
      this.canTopRim.position.set(0, sh, 0);
      this.canBottomRim.scale.set(sr, 1, sr);
      this.canBottomRim.position.set(0, 0.08, 0);
      this.canTab.position.set(0, sh + 0.06, sr * 0.25);
      this.canTab.scale.set(Math.min(1.3, sr * 0.35), 1, Math.min(1.3, sr * 0.35));
      this.canLiquid.scale.set(sr * 0.92, sh * 0.94, sr * 0.92);
      this.canLiquid.position.set(0, sh / 2, 0);
      this.canExcessShell.scale.set(sr * 1.06, sh * 1.01, sr * 1.06);
      this.canExcessShell.position.set(0, sh / 2, 0);
      this.excessMetalMat.opacity = this.currentWaste > 0.08 ? Math.min(0.45, this.currentWaste * 0.55) : 0;
      this.canOptimumRing.scale.set(sr * 1.04, 1, sr * 1.04);
      this.canOptimumRing.position.set(0, sh / 2, 0);
      this.optimumGlowMat.opacity = this.currentAtOptimum ? 0.85 : 0;
      const shadowSpan = sr * 3.1;
      this.contactShadow.scale.set(shadowSpan, 1, shadowSpan);
    }
  }
  update(dt) {
    const safeDt = Math.min(0.05, Math.max(0, dt));
    this.idleTime += safeDt;
    const foldDiff = this.targetFoldFactor - this.currentFoldFactor;
    if (Math.abs(foldDiff) > 1e-3) {
      this.currentFoldFactor += foldDiff * Math.min(1, safeDt * 9);
    } else {
      this.currentFoldFactor = this.targetFoldFactor;
    }
    const paramDiff = this.targetParam - this.displayParam;
    if (Math.abs(paramDiff) > 5e-4) {
      this.displayParam += paramDiff * Math.min(1, safeDt * 14);
    } else {
      this.displayParam = this.targetParam;
    }
    this.applyGeometry();
    if (this.isTitleMode) {
      this.boxGroup.rotation.y = this.idleTime * 0.32;
      this.canGroup.rotation.y = this.idleTime * 0.32;
    } else {
      this.boxGroup.rotation.y *= Math.max(0, 1 - safeDt * 4);
      this.canGroup.rotation.y *= Math.max(0, 1 - safeDt * 4);
    }
    if (this.scanProgress >= 0) {
      this.scanProgress += safeDt * 1.15;
      const mat = this.scanRing.material;
      if (this.scanProgress >= 1) {
        this.scanProgress = -1;
        mat.opacity = 0;
      } else {
        const y = this.scanProgress * 10;
        const s = 0.75 + Math.sin(this.scanProgress * Math.PI) * 0.45;
        this.scanRing.position.set(0, y, 0);
        this.scanRing.scale.set(s, 1, s);
        mat.opacity = (1 - this.scanProgress) * 0.9;
      }
    }
    this.controls.update();
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(100, parent.clientWidth);
    const h = Math.max(100, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
};

// src/graph2d.ts
var CalculusGraph2D = class {
  canvas;
  ctx;
  width = 400;
  height = 178;
  constructor(canvas) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not initialize 2D context for graph");
    this.ctx = ctx;
    this.resize();
  }
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(220, Math.floor(rect.width));
    const h = Math.max(100, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  render(state) {
    const { ctx, width: W, height: H } = this;
    const { level, paramVal, showObjective, showDerivative, atOptimum } = state;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fbfdff";
    ctx.fillRect(0, 0, W, H);
    const padL = 42;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const samples = 120;
    const xMin = level.minVal;
    const xMax = level.maxVal;
    let fMin = Infinity;
    let fMax = -Infinity;
    let dfAbsMax = 1;
    const xs = [];
    const fs = [];
    const dfs = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = xMin + t * (xMax - xMin);
      const y = level.objective(x);
      const dy = level.derivative(x);
      xs.push(x);
      fs.push(y);
      dfs.push(dy);
      if (y < fMin) fMin = y;
      if (y > fMax) fMax = y;
      const clampedDy = Math.min(Math.abs(dy), 450);
      if (clampedDy > dfAbsMax) dfAbsMax = clampedDy;
    }
    const fRange = Math.max(1, fMax - fMin);
    const yObjMin = Math.max(0, fMin - fRange * 0.14);
    const yObjMax = fMax + fRange * 0.16;
    const toPxX = (x) => padL + (x - xMin) / (xMax - xMin) * plotW;
    const toPxObjY = (y) => padT + (1 - (y - yObjMin) / (yObjMax - yObjMin)) * plotH;
    const dfZeroY = padT + plotH * 0.56;
    const dfScale = plotH * 0.38 / Math.max(20, dfAbsMax);
    const toPxDerivY = (dy) => {
      const clamped = Math.max(-dfAbsMax * 1.1, Math.min(dfAbsMax * 1.1, dy));
      return dfZeroY - clamped * dfScale;
    };
    ctx.strokeStyle = "#e7eef6";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const gx = padL + i / 5 * plotW;
      ctx.beginPath();
      ctx.moveTo(gx, padT);
      ctx.lineTo(gx, padT + plotH);
      ctx.stroke();
    }
    for (let j = 0; j <= 4; j++) {
      const gy = padT + j / 4 * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(padL + plotW, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = "#9bb0c6";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();
    if (showDerivative) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(217, 107, 20, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL, dfZeroY);
      ctx.lineTo(padL + plotW, dfZeroY);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#c45d0e";
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${level.derivSymbol} = 0`, padL + 4, dfZeroY - 4);
    }
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const px = toPxX(xs[i]);
      const py = toPxObjY(fs[i]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = showObjective ? "#1b62d8" : "rgba(27, 98, 216, 0.28)";
    ctx.lineWidth = showObjective ? 2.6 : 1.6;
    ctx.stroke();
    if (showObjective) {
      ctx.lineTo(toPxX(xMax), padT + plotH);
      ctx.lineTo(toPxX(xMin), padT + plotH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, "rgba(27, 98, 216, 0.14)");
      grad.addColorStop(1, "rgba(27, 98, 216, 0.01)");
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.restore();
    if (showDerivative) {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const px = toPxX(xs[i]);
        const py = toPxDerivY(dfs[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "#d96b14";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    const curX = toPxX(paramVal);
    const curF = level.objective(paramVal);
    const curDF = level.derivative(paramVal);
    const curY = toPxObjY(curF);
    const curDY = toPxDerivY(curDF);
    ctx.save();
    ctx.strokeStyle = atOptimum ? "rgba(10, 147, 102, 0.55)" : "rgba(20, 32, 46, 0.22)";
    ctx.lineWidth = atOptimum ? 1.8 : 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(curX, padT);
    ctx.lineTo(curX, padT + plotH);
    ctx.stroke();
    ctx.restore();
    if (showObjective) {
      const dxSpan = (xMax - xMin) * 0.14;
      const x1 = Math.max(xMin, paramVal - dxSpan);
      const x2 = Math.min(xMax, paramVal + dxSpan);
      const y1 = curF + curDF * (x1 - paramVal);
      const y2 = curF + curDF * (x2 - paramVal);
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, plotW, plotH);
      ctx.clip();
      ctx.strokeStyle = atOptimum ? "#0a9366" : "#0f766e";
      ctx.lineWidth = atOptimum ? 2.8 : 2.1;
      ctx.beginPath();
      ctx.moveTo(toPxX(x1), toPxObjY(y1));
      ctx.lineTo(toPxX(x2), toPxObjY(y2));
      ctx.stroke();
      ctx.restore();
    }
    if (showDerivative) {
      ctx.fillStyle = atOptimum ? "#0a9366" : "#d96b14";
      ctx.beginPath();
      ctx.arc(curX, curDY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = atOptimum ? "#0a9366" : "#1b62d8";
    ctx.beginPath();
    ctx.arc(curX, curY, atOptimum ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (atOptimum && showDerivative) {
      const tag = "ZERO SLOPE!";
      ctx.font = "700 10px SpaceMono, monospace";
      const tw = ctx.measureText(tag).width + 12;
      const bx = Math.max(padL + 4, Math.min(padL + plotW - tw - 4, curX - tw / 2));
      const by = Math.max(padT + 2, curY - 26);
      ctx.fillStyle = "#0a9366";
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 18, 4);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(tag, bx + tw / 2, by + 12.5);
    }
    ctx.fillStyle = "#506175";
    ctx.font = "400 10px SpaceMono, monospace";
    ctx.textAlign = "center";
    for (let i = 0; i <= 5; i++) {
      const val = xMin + i / 5 * (xMax - xMin);
      const gx = padL + i / 5 * plotW;
      ctx.fillText(val.toFixed(1), gx, padT + plotH + 14);
    }
    ctx.textAlign = "right";
    ctx.fillText(yObjMax.toFixed(0), padL - 5, padT + 8);
    ctx.fillText(((yObjMax + yObjMin) / 2).toFixed(0), padL - 5, padT + plotH / 2 + 4);
    ctx.fillText(yObjMin.toFixed(0), padL - 5, padT + plotH);
    ctx.textAlign = "right";
    ctx.fillStyle = "#14202e";
    ctx.font = "700 10px SpaceMono, monospace";
    ctx.fillText(`${level.paramSymbol} (${level.paramUnit})`, padL + plotW - 2, padT + plotH - 5);
  }
};

// src/main.ts
var OptimalFoldLab = class {
  audio;
  viewport;
  graph;
  timer;
  // Game state
  screen = "title";
  paused = false;
  levelIndex = 0;
  step = 1;
  derivativeUnlocked = false;
  verified = false;
  paramValue = 0.8;
  folded = true;
  mistakesInLevel = 0;
  score = 0;
  progress = {};
  rafId = 0;
  // DOM elements
  elLevelPills;
  elHudScore;
  elHudStars;
  elBtnMute;
  elSpecTag;
  elSpecName;
  elSpecConstraint;
  elBtnFold;
  elBtnResetCam;
  elTeleParamLabel;
  elTeleParamVal;
  elTeleObjLabel;
  elTeleObjVal;
  elTeleDimsLabel;
  elTeleDimsVal;
  elCarbonCard;
  elCarbonBadge;
  elCarbonFill;
  elCarbonWastePct;
  elCarbonTaxVal;
  elStepPills;
  elLegendF;
  elLegendDf;
  elSliderLabel;
  elSlopePill;
  elSlider;
  elBtnNudgeDown;
  elBtnNudgeUp;
  elStatK1;
  elStatV1;
  elStatK2;
  elStatV2;
  elStatK3;
  elStatV3;
  elStepHeading;
  elStepPrompt;
  elChoiceGrid;
  elFeedbackBox;
  elBtnPrimary;
  elTitleOverlay;
  elBtnStartLab;
  elResultOverlay;
  elResKicker;
  elResTitle;
  elResStars;
  elResDesc;
  elResK1;
  elResV1;
  elResK2;
  elResV2;
  elResV3;
  elResV4;
  elBtnRetryLevel;
  elBtnNextLevel;
  lastGamepadPoll = 0;
  constructor() {
    const studioCanvas = document.getElementById("studio-canvas");
    const graphCanvas = document.getElementById("graph-canvas");
    this.audio = new StudioAudio();
    this.viewport = new StudioViewport3D(studioCanvas);
    this.graph = new CalculusGraph2D(graphCanvas);
    this.timer = new THREE2.Timer();
    this.elLevelPills = document.getElementById("level-pills");
    this.elHudScore = document.getElementById("hud-score");
    this.elHudStars = document.getElementById("hud-stars");
    this.elBtnMute = document.getElementById("btn-mute");
    this.elSpecTag = document.getElementById("spec-tag");
    this.elSpecName = document.getElementById("spec-name");
    this.elSpecConstraint = document.getElementById("spec-constraint");
    this.elBtnFold = document.getElementById("btn-fold-toggle");
    this.elBtnResetCam = document.getElementById("btn-reset-cam");
    this.elTeleParamLabel = document.getElementById("tele-param-label");
    this.elTeleParamVal = document.getElementById("tele-param-val");
    this.elTeleObjLabel = document.getElementById("tele-obj-label");
    this.elTeleObjVal = document.getElementById("tele-obj-val");
    this.elTeleDimsLabel = document.getElementById("tele-dims-label");
    this.elTeleDimsVal = document.getElementById("tele-dims-val");
    this.elCarbonCard = document.getElementById("carbon-card");
    this.elCarbonBadge = document.getElementById("carbon-badge");
    this.elCarbonFill = document.getElementById("carbon-fill");
    this.elCarbonWastePct = document.getElementById("carbon-waste-pct");
    this.elCarbonTaxVal = document.getElementById("carbon-tax-val");
    this.elStepPills = [
      document.getElementById("step-pill-1"),
      document.getElementById("step-pill-2"),
      document.getElementById("step-pill-3")
    ];
    this.elLegendF = document.getElementById("legend-f");
    this.elLegendDf = document.getElementById("legend-df");
    this.elSliderLabel = document.getElementById("slider-label");
    this.elSlopePill = document.getElementById("slope-pill");
    this.elSlider = document.getElementById("dim-slider");
    this.elBtnNudgeDown = document.getElementById("btn-nudge-down");
    this.elBtnNudgeUp = document.getElementById("btn-nudge-up");
    this.elStatK1 = document.getElementById("stat-k1");
    this.elStatV1 = document.getElementById("stat-v1");
    this.elStatK2 = document.getElementById("stat-k2");
    this.elStatV2 = document.getElementById("stat-v2");
    this.elStatK3 = document.getElementById("stat-k3");
    this.elStatV3 = document.getElementById("stat-v3");
    this.elStepHeading = document.getElementById("step-heading");
    this.elStepPrompt = document.getElementById("step-prompt");
    this.elChoiceGrid = document.getElementById("choice-grid");
    this.elFeedbackBox = document.getElementById("feedback-box");
    this.elBtnPrimary = document.getElementById("btn-primary-action");
    this.elTitleOverlay = document.getElementById("title-overlay");
    this.elBtnStartLab = document.getElementById("btn-start-lab");
    this.elResultOverlay = document.getElementById("result-overlay");
    this.elResKicker = document.getElementById("res-kicker");
    this.elResTitle = document.getElementById("res-title");
    this.elResStars = document.getElementById("res-stars");
    this.elResDesc = document.getElementById("res-desc");
    this.elResK1 = document.getElementById("res-k1");
    this.elResV1 = document.getElementById("res-v1");
    this.elResK2 = document.getElementById("res-k2");
    this.elResV2 = document.getElementById("res-v2");
    this.elResV3 = document.getElementById("res-v3");
    this.elResV4 = document.getElementById("res-v4");
    this.elBtnRetryLevel = document.getElementById("btn-retry-level");
    this.elBtnNextLevel = document.getElementById("btn-next-level");
    this.bindEvents();
    this.hydrateSavedProgress();
    this.loadLevel(0, true);
    this.registerWindowHandle();
    this.startLoop();
    document.fonts?.ready.then(() => {
      this.graph.resize();
      this.renderGraph();
    });
  }
  get currentLevel() {
    return LEVELS[this.levelIndex];
  }
  get isAtOptimum() {
    const lvl = this.currentLevel;
    return Math.abs(this.paramValue - lvl.optimalVal) <= lvl.tolerance;
  }
  async hydrateSavedProgress() {
    try {
      const saved = await loadState("optimal_fold_lab_save", {
        progress: {},
        score: 0
      });
      if (saved && typeof saved === "object") {
        this.progress = saved.progress ?? {};
        this.score = typeof saved.score === "number" ? saved.score : 0;
        this.renderHeaderHUD();
      }
    } catch {
    }
  }
  persistProgress() {
    saveState("optimal_fold_lab_save", {
      progress: this.progress,
      score: this.score
    }).catch(() => {
    });
  }
  bindEvents() {
    window.addEventListener("resize", () => {
      this.viewport.resize();
      this.graph.resize();
      this.renderGraph();
    });
    this.elBtnStartLab.addEventListener("click", () => {
      this.startGame();
    });
    this.elBtnMute.addEventListener("click", () => {
      const muted = this.audio.toggleMute();
      this.elBtnMute.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
    });
    this.elBtnFold.addEventListener("click", () => {
      this.audio.unlockAndStart();
      this.folded = !this.folded;
      this.viewport.setFolded(this.folded);
      this.elBtnFold.textContent = this.folded ? "FOLDED 3D" : "FLAT SHEET";
      this.elBtnFold.classList.toggle("active", this.folded);
      this.audio.playFoldWhoosh(this.folded);
    });
    this.elBtnResetCam.addEventListener("click", () => {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.viewport.resetCamera();
    });
    this.elSlider.addEventListener("input", () => {
      this.audio.unlockAndStart();
      this.setParamValue(parseFloat(this.elSlider.value), true);
    });
    this.elBtnNudgeDown.addEventListener("click", () => {
      this.audio.unlockAndStart();
      this.nudgeParam(-0.05);
    });
    this.elBtnNudgeUp.addEventListener("click", () => {
      this.audio.unlockAndStart();
      this.nudgeParam(0.05);
    });
    this.elBtnPrimary.addEventListener("click", () => {
      this.audio.unlockAndStart();
      if (this.step === 2 && this.derivativeUnlocked) {
        this.advanceToStep3();
      } else if (this.step === 3 && this.verified) {
        this.lockInOptimalFold();
      }
    });
    this.elBtnRetryLevel.addEventListener("click", () => {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.elResultOverlay.classList.add("hidden");
      this.screen = "playing";
      this.loadLevel(this.levelIndex, false);
    });
    this.elBtnNextLevel.addEventListener("click", () => {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.elResultOverlay.classList.add("hidden");
      this.screen = "playing";
      const nextIdx = (this.levelIndex + 1) % LEVELS.length;
      this.loadLevel(nextIdx, false);
    });
    window.addEventListener("keydown", (e) => {
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== "playing") return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        this.audio.unlockAndStart();
        this.nudgeParam(e.shiftKey ? -0.01 : -0.05);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        this.audio.unlockAndStart();
        this.nudgeParam(e.shiftKey ? 0.01 : 0.05);
      } else if ((e.key === "f" || e.key === "F") && this.currentLevel.packageType === "box") {
        this.elBtnFold.click();
      } else if (e.key === "m" || e.key === "M") {
        this.elBtnMute.click();
      }
    });
  }
  startGame() {
    this.audio.unlockAndStart();
    this.audio.playCorrect();
    this.screen = "playing";
    document.body.classList.remove("title-active");
    this.elTitleOverlay.classList.add("hidden");
    this.viewport.setTitleMode(false);
    this.elBtnMute.textContent = this.audio.isMuted() ? "AUDIO OFF" : "AUDIO ON";
    this.viewport.resize();
    this.graph.resize();
    this.renderGraph();
    this.syncWindowState();
  }
  renderHeaderHUD() {
    this.elHudScore.textContent = String(this.score);
    let stars = 0;
    for (const lvl of LEVELS) {
      stars += this.progress[lvl.id]?.stars ?? 0;
    }
    this.elHudStars.textContent = `${stars}/${LEVELS.length * 3}`;
    this.elLevelPills.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lvl-pill";
      if (idx === this.levelIndex) btn.classList.add("active");
      if (this.progress[lvl.id]?.completed) btn.classList.add("completed");
      const starMark = this.progress[lvl.id]?.completed ? ` ${"\u2605".repeat(this.progress[lvl.id].stars)}` : "";
      btn.textContent = `${lvl.code}${starMark}`;
      btn.title = lvl.title;
      btn.addEventListener("click", () => {
        this.audio.unlockAndStart();
        this.audio.playClick();
        this.elResultOverlay.classList.add("hidden");
        if (this.screen === "title") {
          this.startGame();
        } else {
          this.screen = "playing";
        }
        this.loadLevel(idx, false);
      });
      this.elLevelPills.appendChild(btn);
    });
  }
  loadLevel(index, snapImmediate = false) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.currentLevel;
    this.step = 1;
    this.derivativeUnlocked = false;
    this.verified = false;
    this.mistakesInLevel = 0;
    this.paramValue = lvl.initialVal;
    this.folded = true;
    this.viewport.setFolded(true);
    const goalTag = lvl.goal === "maximize" ? "MAXIMIZE VOLUME" : "MINIMIZE METAL";
    this.elSpecTag.textContent = `CHALLENGE 0${lvl.id} // ${goalTag}${lvl.carbonTaxStrict ? " // CARBON TAX" : ""}`;
    this.elSpecName.textContent = lvl.title;
    this.elSpecConstraint.textContent = lvl.constraintText;
    if (lvl.packageType === "box") {
      this.elBtnFold.style.display = "inline-block";
      this.elBtnFold.textContent = "FOLDED 3D";
      this.elBtnFold.classList.add("active");
    } else {
      this.elBtnFold.style.display = "none";
    }
    this.elLegendF.textContent = lvl.objSymbol;
    this.elLegendDf.textContent = lvl.derivSymbol;
    this.elSliderLabel.textContent = `Adjust ${lvl.paramName} (${lvl.paramUnit})`;
    this.elSlider.min = String(lvl.minVal);
    this.elSlider.max = String(lvl.maxVal);
    this.elSlider.step = "0.01";
    this.elSlider.value = String(this.paramValue);
    this.elTeleParamLabel.textContent = lvl.paramName.toUpperCase();
    this.elTeleObjLabel.textContent = `${lvl.objName.toUpperCase()} ${lvl.objSymbol}`;
    this.elStatK1.textContent = lvl.objSymbol;
    this.elStatK2.textContent = `${lvl.derivSymbol} SLOPE`;
    this.elStatK3.textContent = `${lvl.secondDerivSymbol} CONCAVITY`;
    this.renderHeaderHUD();
    this.renderWorkbench();
    this.updateLiveMetrics(snapImmediate, false);
  }
  nudgeParam(delta) {
    const lvl = this.currentLevel;
    const next = Math.max(lvl.minVal, Math.min(lvl.maxVal, +(this.paramValue + delta).toFixed(2)));
    this.elSlider.value = String(next);
    this.setParamValue(next, true);
  }
  setParamValue(val, playAudio = false) {
    const lvl = this.currentLevel;
    this.paramValue = Math.max(lvl.minVal, Math.min(lvl.maxVal, val));
    this.elSlider.value = this.paramValue.toFixed(2);
    this.updateLiveMetrics(false, playAudio);
  }
  updateLiveMetrics(snapImmediate, playAudio) {
    const lvl = this.currentLevel;
    const v = this.paramValue;
    const objVal = lvl.objective(v);
    const dfVal = lvl.derivative(v);
    const d2fVal = lvl.secondDerivative(v);
    const wasteRatio = computeWasteRatio(lvl, v);
    const carbonTax = computeCarbonTax(lvl, wasteRatio);
    const atOpt = this.isAtOptimum;
    this.elTeleParamVal.textContent = `${v.toFixed(2)} ${lvl.paramUnit}`;
    this.elTeleObjVal.textContent = `${objVal.toFixed(1)} ${lvl.objUnit}`;
    this.elTeleObjVal.className = `tele-val ${atOpt ? "good" : wasteRatio > 0.45 ? "bad" : "warn"}`;
    if (lvl.packageType === "box") {
      const L = (lvl.sheetL ?? 12) - 2 * v;
      const W = (lvl.sheetW ?? 12) - 2 * v;
      this.elTeleDimsLabel.textContent = "BOX L \xD7 W \xD7 H";
      this.elTeleDimsVal.textContent = `${L.toFixed(1)} \xD7 ${W.toFixed(1)} \xD7 ${v.toFixed(1)}`;
    } else {
      const h = (lvl.targetVolume ?? 500) / (Math.PI * v * v);
      this.elTeleDimsLabel.textContent = "CAN RADIUS \xD7 H";
      this.elTeleDimsVal.textContent = `r=${v.toFixed(2)}  h=${h.toFixed(2)}`;
    }
    const wastePct = Math.round(wasteRatio * 100);
    this.elCarbonFill.style.width = `${wastePct}%`;
    this.elCarbonWastePct.textContent = `Waste: ${wastePct}%`;
    this.elCarbonTaxVal.textContent = `Tax: $${carbonTax}`;
    if (atOpt || carbonTax === 0) {
      this.elCarbonBadge.textContent = "ZERO TAX";
      this.elCarbonBadge.className = "carbon-badge";
      this.elCarbonCard.classList.remove("alert");
    } else if (wasteRatio < 0.4) {
      this.elCarbonBadge.textContent = "MODERATE";
      this.elCarbonBadge.className = "carbon-badge warn";
      this.elCarbonCard.classList.remove("alert");
    } else {
      this.elCarbonBadge.textContent = lvl.carbonTaxStrict ? "TAX PENALTY!" : "HIGH WASTE";
      this.elCarbonBadge.className = "carbon-badge danger";
      this.elCarbonCard.classList.add("alert");
    }
    const dfSign = dfVal > 0.5 ? "+" : dfVal < -0.5 ? "\u2212" : "";
    const absDf = Math.abs(dfVal) < 0.05 ? "0.00" : Math.abs(dfVal).toFixed(1);
    const optTag = lvl.goal === "maximize" ? "PEAK!" : "MIN!";
    this.elSlopePill.textContent = atOpt ? `${lvl.derivSymbol} \u2248 0 (${optTag})` : `${lvl.derivSymbol} = ${dfSign}${absDf}`;
    this.elSlopePill.classList.toggle("zero", atOpt);
    this.elStatV1.textContent = `${objVal.toFixed(1)}`;
    this.elStatV2.textContent = `${dfSign}${absDf}`;
    const d2Sign = d2fVal >= 0 ? "+" : "\u2212";
    const concText = d2fVal < 0 ? "Down" : "Up";
    this.elStatV3.textContent = `${d2Sign}${Math.abs(d2fVal).toFixed(1)} (${concText})`;
    if (this.step === 2 && this.derivativeUnlocked) {
      this.elBtnPrimary.style.display = "block";
      if (atOpt) {
        this.elBtnPrimary.disabled = false;
        this.elBtnPrimary.className = "primary-cta emerald";
        this.elBtnPrimary.textContent = "ZERO SLOPE FOUND \u2014 VERIFY EXTREMUM \u2192";
        this.showFeedback(
          "good",
          `Zero slope detected at ${lvl.paramSymbol} \u2248 ${v.toFixed(2)} ${lvl.paramUnit}! Click below to prove Max vs. Min.`
        );
      } else {
        this.elBtnPrimary.disabled = true;
        this.elBtnPrimary.className = "primary-cta";
        const dirHint = lvl.goal === "maximize" && dfVal > 0 || lvl.goal === "minimize" && dfVal < 0 ? "increase" : "decrease";
        this.elBtnPrimary.textContent = `SCRUB ${lvl.paramSymbol.toUpperCase()} UNTIL ${lvl.derivSymbol} = 0`;
        this.showFeedback(
          "info",
          `Currently ${lvl.derivSymbol} = ${dfSign}${absDf}. Try to ${dirHint} ${lvl.paramSymbol} until the tangent line is flat!`
        );
      }
    }
    this.viewport.syncLevelAndParam(lvl, v, wasteRatio, atOpt, snapImmediate);
    this.renderGraph();
    if (playAudio) {
      this.audio.playWastePitchFeedback(wasteRatio, atOpt);
    }
    this.syncWindowState();
  }
  renderGraph() {
    this.graph.render({
      level: this.currentLevel,
      paramVal: this.paramValue,
      showObjective: this.step >= 2 || this.screen === "title",
      showDerivative: this.derivativeUnlocked,
      atOptimum: this.isAtOptimum,
      locked: this.verified
    });
  }
  renderWorkbench() {
    const lvl = this.currentLevel;
    this.elStepPills.forEach((pill, idx) => {
      const stepNum = idx + 1;
      pill.classList.remove("active", "done");
      if (stepNum < this.step) pill.classList.add("done");
      else if (stepNum === this.step) pill.classList.add("active");
    });
    this.elChoiceGrid.innerHTML = "";
    this.hideFeedback();
    this.elBtnPrimary.style.display = "none";
    if (this.step === 1) {
      this.elStepHeading.textContent = `Step 1: Build Objective Function ${lvl.objSymbol}`;
      this.elStepPrompt.textContent = lvl.objectivePrompt;
      this.renderChoices(lvl.objectiveChoices, (opt, btn) => {
        if (opt.correct) {
          btn.classList.add("correct");
          this.audio.playCorrect();
          this.showFeedback("good", opt.hint);
          this.step = 2;
          setTimeout(() => {
            if (this.currentLevel.id === lvl.id && this.step === 2) {
              this.renderWorkbench();
              this.renderGraph();
            }
          }, 420);
        } else {
          this.mistakesInLevel++;
          btn.classList.add("wrong");
          this.audio.playWrong();
          this.showFeedback("bad", opt.hint);
        }
      });
    } else if (this.step === 2) {
      if (!this.derivativeUnlocked) {
        this.elStepHeading.textContent = `Step 2: Find First Derivative ${lvl.derivSymbol}`;
        this.elStepPrompt.textContent = lvl.derivativePrompt;
        this.renderChoices(lvl.derivativeChoices, (opt, btn) => {
          if (opt.correct) {
            btn.classList.add("correct");
            this.audio.playCorrect();
            this.derivativeUnlocked = true;
            this.showFeedback("good", opt.hint);
            setTimeout(() => {
              if (this.currentLevel.id === lvl.id && this.step === 2) {
                this.renderWorkbench();
                this.updateLiveMetrics(false, false);
              }
            }, 420);
          } else {
            this.mistakesInLevel++;
            btn.classList.add("wrong");
            this.audio.playWrong();
            this.showFeedback("bad", opt.hint);
          }
        });
      } else {
        this.elStepHeading.textContent = `Step 2B: Dial In Zero Slope (${lvl.derivSymbol} = 0)`;
        this.elStepPrompt.textContent = `Scrub the ${lvl.paramName} slider above until ${lvl.derivSymbol} crosses zero and Carbon Tax hits $0.`;
        this.updateLiveMetrics(false, false);
      }
    } else if (this.step === 3) {
      this.elStepHeading.textContent = "Step 3: Verify Maximum vs. Minimum";
      this.elStepPrompt.textContent = lvl.verifyPrompt;
      this.renderChoices(lvl.verifyChoices, (opt, btn) => {
        if (opt.correct) {
          Array.from(this.elChoiceGrid.children).forEach((c) => c.classList.remove("correct", "wrong"));
          btn.classList.add("correct");
          this.verified = true;
          this.audio.playCorrect();
          this.showFeedback("good", opt.hint);
          this.elBtnPrimary.style.display = "block";
          this.elBtnPrimary.disabled = false;
          this.elBtnPrimary.className = "primary-cta emerald";
          this.elBtnPrimary.textContent = "LOCK IN OPTIMAL FOLD \u2713";
        } else {
          this.mistakesInLevel++;
          btn.classList.add("wrong");
          this.audio.playWrong();
          this.showFeedback("bad", opt.hint);
        }
      });
    }
    this.syncWindowState();
  }
  renderChoices(options, onSelect) {
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-chip";
      const mainSpan = document.createElement("span");
      mainSpan.textContent = opt.label;
      btn.appendChild(mainSpan);
      if (opt.sublabel) {
        const sub = document.createElement("span");
        sub.className = "chip-sub";
        sub.textContent = opt.sublabel;
        btn.appendChild(sub);
      }
      btn.addEventListener("click", () => {
        this.audio.unlockAndStart();
        onSelect(opt, btn);
      });
      this.elChoiceGrid.appendChild(btn);
    });
  }
  advanceToStep3() {
    this.audio.playOptimumChime();
    this.step = 3;
    this.verified = false;
    this.renderWorkbench();
  }
  lockInOptimalFold() {
    const lvl = this.currentLevel;
    const wasteRatio = computeWasteRatio(lvl, this.paramValue);
    const carbonTax = computeCarbonTax(lvl, wasteRatio);
    this.viewport.triggerCertifyPulse();
    this.audio.playCertifyFanfare();
    let stars = 3;
    if (this.mistakesInLevel >= 2 || carbonTax > 0) stars = 2;
    if (this.mistakesInLevel >= 4 || carbonTax > 40) stars = 1;
    const earnedScore = stars * 100 + (carbonTax === 0 ? 50 : 0);
    const prev = this.progress[lvl.id];
    if (!prev || earnedScore > prev.bestScore) {
      const delta = earnedScore - (prev?.bestScore ?? 0);
      this.score += Math.max(0, delta);
      this.progress[lvl.id] = {
        completed: true,
        stars: Math.max(stars, prev?.stars ?? 0),
        bestScore: Math.max(earnedScore, prev?.bestScore ?? 0)
      };
    }
    this.persistProgress();
    this.renderHeaderHUD();
    const allDone = LEVELS.every((l) => this.progress[l.id]?.completed);
    this.elResKicker.textContent = allDone ? "MASTER PACKAGING ENGINEER CERTIFIED" : "ZERO-SLOPE PEAK CERTIFIED";
    this.elResTitle.textContent = allDone ? "All 5 Prototypes Optimized!" : `${lvl.title} Approved!`;
    this.elResStars.innerHTML = `<span class="${stars >= 1 ? "star-on" : "star-off"}">\u2605</span><span class="${stars >= 2 ? "star-on" : "star-off"}">\u2605</span><span class="${stars >= 3 ? "star-on" : "star-off"}">\u2605</span>`;
    this.elResDesc.textContent = lvl.goal === "maximize" ? `Confirmed maximum ${lvl.objName.toLowerCase()} at ${lvl.paramSymbol}* = ${lvl.optimalVal.toFixed(2)} ${lvl.paramUnit} where ${lvl.derivSymbol} = 0 and ${lvl.secondDerivSymbol} < 0.` : `Confirmed minimum ${lvl.objName.toLowerCase()} at ${lvl.paramSymbol}* = ${lvl.optimalVal.toFixed(2)} ${lvl.paramUnit} where ${lvl.derivSymbol} = 0 and ${lvl.secondDerivSymbol} > 0.`;
    this.elResK1.textContent = `OPTIMAL ${lvl.paramName.toUpperCase()}`;
    this.elResV1.textContent = `${lvl.paramSymbol}* = ${lvl.optimalVal.toFixed(2)} ${lvl.paramUnit}`;
    this.elResK2.textContent = `ACHIEVED ${lvl.objName.toUpperCase()}`;
    this.elResV2.textContent = `${lvl.objective(this.paramValue).toFixed(1)} ${lvl.objUnit}`;
    this.elResV3.textContent = carbonTax === 0 ? "$0 (ZERO WASTE)" : `$${carbonTax}`;
    this.elResV4.textContent = `+${earnedScore} pts`;
    const isLast = this.levelIndex === LEVELS.length - 1;
    this.elBtnNextLevel.textContent = isLast ? "PLAY FROM L1 \u21BB" : "NEXT CHALLENGE \u2192";
    this.elResultOverlay.classList.remove("hidden");
    if (allDone) {
      this.screen = "gameover";
    }
    this.syncWindowState();
  }
  showFeedback(type, message) {
    this.elFeedbackBox.className = `feedback-box show ${type}`;
    this.elFeedbackBox.textContent = message;
  }
  hideFeedback() {
    this.elFeedbackBox.className = "feedback-box";
    this.elFeedbackBox.textContent = "";
  }
  pollGamepad(now) {
    if (this.screen !== "playing" || now - this.lastGamepadPoll < 60) return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      const ax = pad.axes[0] ?? 0;
      if (Math.abs(ax) > 0.25) {
        this.lastGamepadPoll = now;
        this.nudgeParam(ax * 0.08);
        break;
      }
    }
  }
  stepSimulation(dt) {
    if (this.paused) return;
    this.viewport.update(dt);
  }
  startLoop() {
    const tick = (time) => {
      this.rafId = requestAnimationFrame(tick);
      this.timer.update(time);
      const dt = Math.min(0.05, this.timer.getDelta());
      this.pollGamepad(time);
      this.stepSimulation(dt);
      this.viewport.render();
    };
    this.rafId = requestAnimationFrame(tick);
  }
  getSnapshot() {
    const lvl = this.currentLevel;
    const wasteRatio = computeWasteRatio(lvl, this.paramValue);
    let totalStars = 0;
    let completedLevels = 0;
    for (const l of LEVELS) {
      if (this.progress[l.id]?.completed) {
        completedLevels++;
        totalStars += this.progress[l.id].stars;
      }
    }
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      levelId: lvl.id,
      step: this.step,
      derivativeUnlocked: this.derivativeUnlocked,
      paramValue: Number(this.paramValue.toFixed(3)),
      objectiveValue: Number(lvl.objective(this.paramValue).toFixed(2)),
      derivativeValue: Number(lvl.derivative(this.paramValue).toFixed(2)),
      secondDerivativeValue: Number(lvl.secondDerivative(this.paramValue).toFixed(2)),
      wasteRatio: Number(wasteRatio.toFixed(3)),
      carbonTax: computeCarbonTax(lvl, wasteRatio),
      atOptimum: this.isAtOptimum,
      folded: this.folded,
      totalStars,
      completedLevels,
      player: {
        x: Number(this.paramValue.toFixed(2)),
        y: Number(lvl.objective(this.paramValue).toFixed(2)),
        param: Number(this.paramValue.toFixed(2))
      }
    };
  }
  syncWindowState() {
    if (window.game) {
      window.game.state = this.getSnapshot();
    }
  }
  registerWindowHandle() {
    const self = this;
    window.game = {
      state: this.getSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
        self.syncWindowState();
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
      selectLevel(idx) {
        self.loadLevel(idx, true);
      },
      setParam(val) {
        self.setParamValue(val, false);
      },
      solveCurrentStep() {
        const lvl = self.currentLevel;
        if (self.step === 1) {
          self.step = 2;
          self.renderWorkbench();
          self.renderGraph();
        } else if (self.step === 2 && !self.derivativeUnlocked) {
          self.derivativeUnlocked = true;
          self.renderWorkbench();
          self.updateLiveMetrics(false, false);
        } else if (self.step === 2 && self.derivativeUnlocked) {
          self.setParamValue(lvl.optimalVal, false);
          self.advanceToStep3();
        } else if (self.step === 3) {
          self.verified = true;
          self.lockInOptimalFold();
        }
      }
    };
  }
};
new OptimalFoldLab();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy92aWV3cG9ydDNkLnRzIiwgIi4uL3NyYy9ncmFwaDJkLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTEVWRUxTLCBjb21wdXRlQ2FyYm9uVGF4LCBjb21wdXRlV2FzdGVSYXRpbyB9IGZyb20gJy4vbGV2ZWxzLmpzJztcbmltcG9ydCB7IFN0dWRpb0F1ZGlvIH0gZnJvbSAnLi9hdWRpby5qcyc7XG5pbXBvcnQgeyBTdHVkaW9WaWV3cG9ydDNEIH0gZnJvbSAnLi92aWV3cG9ydDNkLmpzJztcbmltcG9ydCB7IENhbGN1bHVzR3JhcGgyRCB9IGZyb20gJy4vZ3JhcGgyZC5qcyc7XG5pbXBvcnQgdHlwZSB7XG4gIENob2ljZU9wdGlvbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsQ29uZmlnLFxuICBMZXZlbFByb2dyZXNzLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3RlcElkLFxufSBmcm9tICcuL3R5cGVzLmpzJztcblxuaW50ZXJmYWNlIFNhdmVkTGFiRGF0YSB7XG4gIHByb2dyZXNzOiBSZWNvcmQ8bnVtYmVyLCBMZXZlbFByb2dyZXNzPjtcbiAgc2NvcmU6IG51bWJlcjtcbn1cblxuY2xhc3MgT3B0aW1hbEZvbGRMYWIge1xuICBwcml2YXRlIGF1ZGlvOiBTdHVkaW9BdWRpbztcbiAgcHJpdmF0ZSB2aWV3cG9ydDogU3R1ZGlvVmlld3BvcnQzRDtcbiAgcHJpdmF0ZSBncmFwaDogQ2FsY3VsdXNHcmFwaDJEO1xuICBwcml2YXRlIHRpbWVyOiBUSFJFRS5UaW1lcjtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc3RlcDogU3RlcElkID0gMTtcbiAgcHJpdmF0ZSBkZXJpdmF0aXZlVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB2ZXJpZmllZCA9IGZhbHNlO1xuICBwcml2YXRlIHBhcmFtVmFsdWUgPSAwLjg7XG4gIHByaXZhdGUgZm9sZGVkID0gdHJ1ZTtcbiAgcHJpdmF0ZSBtaXN0YWtlc0luTGV2ZWwgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBwcm9ncmVzczogUmVjb3JkPG51bWJlciwgTGV2ZWxQcm9ncmVzcz4gPSB7fTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgZWxMZXZlbFBpbGxzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFN0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsU3BlY1RhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTcGVjTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTcGVjQ29uc3RyYWludDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5Gb2xkOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blJlc2V0Q2FtOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRlbGVQYXJhbUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRlbGVQYXJhbVZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUZWxlT2JqTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGVsZU9ialZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUZWxlRGltc0xhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRlbGVEaW1zVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENhcmJvbkNhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FyYm9uQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FyYm9uRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDYXJib25XYXN0ZVBjdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDYXJib25UYXhWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RlcFBpbGxzOiBbSFRNTEVsZW1lbnQsIEhUTUxFbGVtZW50LCBIVE1MRWxlbWVudF07XG4gIHByaXZhdGUgZWxMZWdlbmRGOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbExlZ2VuZERmOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNsaWRlckxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNsb3BlUGlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5OdWRnZURvd246IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTnVkZ2VVcDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGF0SzE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RhdFYxOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YXRLMjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGF0VjI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RhdEszOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0YXRWMzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGVwSGVhZGluZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGVwUHJvbXB0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENob2ljZUdyaWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmVlZGJhY2tCb3g6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUHJpbWFyeTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuU3RhcnRMYWI6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsUmVzdWx0T3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNLaWNrZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVzVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVzU3RhcnM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVzRGVzYzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNLMTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNWMTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNLMjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNWMjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNWMzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXNWNDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5SZXRyeUxldmVsOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk5leHRMZXZlbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZFBvbGwgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IHN0dWRpb0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHVkaW8tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3QgZ3JhcGhDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhcGgtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IFN0dWRpb0F1ZGlvKCk7XG4gICAgdGhpcy52aWV3cG9ydCA9IG5ldyBTdHVkaW9WaWV3cG9ydDNEKHN0dWRpb0NhbnZhcyk7XG4gICAgdGhpcy5ncmFwaCA9IG5ldyBDYWxjdWx1c0dyYXBoMkQoZ3JhcGhDYW52YXMpO1xuICAgIHRoaXMudGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcblxuICAgIC8vIEJpbmQgRE9NIHJlZmVyZW5jZXNcbiAgICB0aGlzLmVsTGV2ZWxQaWxscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1waWxscycpITtcbiAgICB0aGlzLmVsSHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuZWxIdWRTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhcnMnKSE7XG4gICAgdGhpcy5lbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsU3BlY1RhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLXRhZycpITtcbiAgICB0aGlzLmVsU3BlY05hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1uYW1lJykhO1xuICAgIHRoaXMuZWxTcGVjQ29uc3RyYWludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLWNvbnN0cmFpbnQnKSE7XG4gICAgdGhpcy5lbEJ0bkZvbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZvbGQtdG9nZ2xlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0blJlc2V0Q2FtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldC1jYW0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsVGVsZVBhcmFtTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1wYXJhbS1sYWJlbCcpITtcbiAgICB0aGlzLmVsVGVsZVBhcmFtVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtcGFyYW0tdmFsJykhO1xuICAgIHRoaXMuZWxUZWxlT2JqTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1vYmotbGFiZWwnKSE7XG4gICAgdGhpcy5lbFRlbGVPYmpWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1vYmotdmFsJykhO1xuICAgIHRoaXMuZWxUZWxlRGltc0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtZGltcy1sYWJlbCcpITtcbiAgICB0aGlzLmVsVGVsZURpbXNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1kaW1zLXZhbCcpITtcbiAgICB0aGlzLmVsQ2FyYm9uQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJib24tY2FyZCcpITtcbiAgICB0aGlzLmVsQ2FyYm9uQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyYm9uLWJhZGdlJykhO1xuICAgIHRoaXMuZWxDYXJib25GaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmJvbi1maWxsJykhO1xuICAgIHRoaXMuZWxDYXJib25XYXN0ZVBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJib24td2FzdGUtcGN0JykhO1xuICAgIHRoaXMuZWxDYXJib25UYXhWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyYm9uLXRheC12YWwnKSE7XG4gICAgdGhpcy5lbFN0ZXBQaWxscyA9IFtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLXBpbGwtMScpISxcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLXBpbGwtMicpISxcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLXBpbGwtMycpISxcbiAgICBdO1xuICAgIHRoaXMuZWxMZWdlbmRGID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlZ2VuZC1mJykhO1xuICAgIHRoaXMuZWxMZWdlbmREZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWdlbmQtZGYnKSE7XG4gICAgdGhpcy5lbFNsaWRlckxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1sYWJlbCcpITtcbiAgICB0aGlzLmVsU2xvcGVQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3BlLXBpbGwnKSE7XG4gICAgdGhpcy5lbFNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaW0tc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmVsQnRuTnVkZ2VEb3duID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1udWRnZS1kb3duJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bk51ZGdlVXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW51ZGdlLXVwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbFN0YXRLMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWsxJykhO1xuICAgIHRoaXMuZWxTdGF0VjEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC12MScpITtcbiAgICB0aGlzLmVsU3RhdEsyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtazInKSE7XG4gICAgdGhpcy5lbFN0YXRWMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXYyJykhO1xuICAgIHRoaXMuZWxTdGF0SzMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1rMycpITtcbiAgICB0aGlzLmVsU3RhdFYzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdjMnKSE7XG4gICAgdGhpcy5lbFN0ZXBIZWFkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtaGVhZGluZycpITtcbiAgICB0aGlzLmVsU3RlcFByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLXByb21wdCcpITtcbiAgICB0aGlzLmVsQ2hvaWNlR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaG9pY2UtZ3JpZCcpITtcbiAgICB0aGlzLmVsRmVlZGJhY2tCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYm94JykhO1xuICAgIHRoaXMuZWxCdG5QcmltYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wcmltYXJ5LWFjdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmVsQnRuU3RhcnRMYWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWxhYicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxSZXN1bHRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1vdmVybGF5JykhO1xuICAgIHRoaXMuZWxSZXNLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWtpY2tlcicpITtcbiAgICB0aGlzLmVsUmVzVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXRpdGxlJykhO1xuICAgIHRoaXMuZWxSZXNTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtc3RhcnMnKSE7XG4gICAgdGhpcy5lbFJlc0Rlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWRlc2MnKSE7XG4gICAgdGhpcy5lbFJlc0sxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1rMScpITtcbiAgICB0aGlzLmVsUmVzVjEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXYxJykhO1xuICAgIHRoaXMuZWxSZXNLMiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtazInKSE7XG4gICAgdGhpcy5lbFJlc1YyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy12MicpITtcbiAgICB0aGlzLmVsUmVzVjMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXYzJykhO1xuICAgIHRoaXMuZWxSZXNWNCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtdjQnKSE7XG4gICAgdGhpcy5lbEJ0blJldHJ5TGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bk5leHRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5oeWRyYXRlU2F2ZWRQcm9ncmVzcygpO1xuICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuXG4gICAgLy8gUmUtcmVuZGVyIDJEIGdyYXBoIG9uY2Ugb2ZmbGluZSBmb250cyBmaW5pc2ggbG9hZGluZ1xuICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMuZ3JhcGgucmVzaXplKCk7XG4gICAgICB0aGlzLnJlbmRlckdyYXBoKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50TGV2ZWwoKTogTGV2ZWxDb25maWcge1xuICAgIHJldHVybiBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGlzQXRPcHRpbXVtKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIHJldHVybiBNYXRoLmFicyh0aGlzLnBhcmFtVmFsdWUgLSBsdmwub3B0aW1hbFZhbCkgPD0gbHZsLnRvbGVyYW5jZTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmVkUHJvZ3Jlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkTGFiRGF0YT4oJ29wdGltYWxfZm9sZF9sYWJfc2F2ZScsIHtcbiAgICAgICAgcHJvZ3Jlc3M6IHt9LFxuICAgICAgICBzY29yZTogMCxcbiAgICAgIH0pO1xuICAgICAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5wcm9ncmVzcyA9IHNhdmVkLnByb2dyZXNzID8/IHt9O1xuICAgICAgICB0aGlzLnNjb3JlID0gdHlwZW9mIHNhdmVkLnNjb3JlID09PSAnbnVtYmVyJyA/IHNhdmVkLnNjb3JlIDogMDtcbiAgICAgICAgdGhpcy5yZW5kZXJIZWFkZXJIVUQoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGZhaWx1cmVzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgc2F2ZVN0YXRlPFNhdmVkTGFiRGF0YT4oJ29wdGltYWxfZm9sZF9sYWJfc2F2ZScsIHtcbiAgICAgIHByb2dyZXNzOiB0aGlzLnByb2dyZXNzLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgfSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpZXdwb3J0LnJlc2l6ZSgpO1xuICAgICAgdGhpcy5ncmFwaC5yZXNpemUoKTtcbiAgICAgIHRoaXMucmVuZGVyR3JhcGgoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5TdGFydExhYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmVsQnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bkZvbGQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmZvbGRlZCA9ICF0aGlzLmZvbGRlZDtcbiAgICAgIHRoaXMudmlld3BvcnQuc2V0Rm9sZGVkKHRoaXMuZm9sZGVkKTtcbiAgICAgIHRoaXMuZWxCdG5Gb2xkLnRleHRDb250ZW50ID0gdGhpcy5mb2xkZWQgPyAnRk9MREVEIDNEJyA6ICdGTEFUIFNIRUVUJztcbiAgICAgIHRoaXMuZWxCdG5Gb2xkLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuZm9sZGVkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZvbGRXaG9vc2godGhpcy5mb2xkZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blJlc2V0Q2FtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudmlld3BvcnQucmVzZXRDYW1lcmEoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLnNldFBhcmFtVmFsdWUocGFyc2VGbG9hdCh0aGlzLmVsU2xpZGVyLnZhbHVlKSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuTnVkZ2VEb3duLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5udWRnZVBhcmFtKC0wLjA1KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5OdWRnZVVwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5udWRnZVBhcmFtKDAuMDUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBpZiAodGhpcy5zdGVwID09PSAyICYmIHRoaXMuZGVyaXZhdGl2ZVVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVRvU3RlcDMoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAzICYmIHRoaXMudmVyaWZpZWQpIHtcbiAgICAgICAgdGhpcy5sb2NrSW5PcHRpbWFsRm9sZCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blJldHJ5TGV2ZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5lbFJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk5leHRMZXZlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVsUmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLmxldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgICB0aGlzLmxvYWRMZXZlbChuZXh0SWR4LCBmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgIHRoaXMubnVkZ2VQYXJhbShlLnNoaWZ0S2V5ID8gLTAuMDEgOiAtMC4wNSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICB0aGlzLm51ZGdlUGFyYW0oZS5zaGlmdEtleSA/IDAuMDEgOiAwLjA1KTtcbiAgICAgIH0gZWxzZSBpZiAoKGUua2V5ID09PSAnZicgfHwgZS5rZXkgPT09ICdGJykgJiYgdGhpcy5jdXJyZW50TGV2ZWwucGFja2FnZVR5cGUgPT09ICdib3gnKSB7XG4gICAgICAgIHRoaXMuZWxCdG5Gb2xkLmNsaWNrKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLmVsQnRuTXV0ZS5jbGljaygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q29ycmVjdCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgndGl0bGUtYWN0aXZlJyk7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZpZXdwb3J0LnNldFRpdGxlTW9kZShmYWxzZSk7XG4gICAgdGhpcy5lbEJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdBVURJTyBPRkYnIDogJ0FVRElPIE9OJztcbiAgICB0aGlzLnZpZXdwb3J0LnJlc2l6ZSgpO1xuICAgIHRoaXMuZ3JhcGgucmVzaXplKCk7XG4gICAgdGhpcy5yZW5kZXJHcmFwaCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhlYWRlckhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsSHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgbGV0IHN0YXJzID0gMDtcbiAgICBmb3IgKGNvbnN0IGx2bCBvZiBMRVZFTFMpIHtcbiAgICAgIHN0YXJzICs9IHRoaXMucHJvZ3Jlc3NbbHZsLmlkXT8uc3RhcnMgPz8gMDtcbiAgICB9XG4gICAgdGhpcy5lbEh1ZFN0YXJzLnRleHRDb250ZW50ID0gYCR7c3RhcnN9LyR7TEVWRUxTLmxlbmd0aCAqIDN9YDtcblxuICAgIHRoaXMuZWxMZXZlbFBpbGxzLmlubmVySFRNTCA9ICcnO1xuICAgIExFVkVMUy5mb3JFYWNoKChsdmwsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdsdmwtcGlsbCc7XG4gICAgICBpZiAoaWR4ID09PSB0aGlzLmxldmVsSW5kZXgpIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIGlmICh0aGlzLnByb2dyZXNzW2x2bC5pZF0/LmNvbXBsZXRlZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvbXBsZXRlZCcpO1xuICAgICAgY29uc3Qgc3Rhck1hcmsgPSB0aGlzLnByb2dyZXNzW2x2bC5pZF0/LmNvbXBsZXRlZFxuICAgICAgICA/IGAgJHsnXHUyNjA1Jy5yZXBlYXQodGhpcy5wcm9ncmVzc1tsdmwuaWRdLnN0YXJzKX1gXG4gICAgICAgIDogJyc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgJHtsdmwuY29kZX0ke3N0YXJNYXJrfWA7XG4gICAgICBidG4udGl0bGUgPSBsdmwudGl0bGU7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5lbFJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwoaWR4LCBmYWxzZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxMZXZlbFBpbGxzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIHNuYXBJbW1lZGlhdGUgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuXG4gICAgdGhpcy5zdGVwID0gMTtcbiAgICB0aGlzLmRlcml2YXRpdmVVbmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMudmVyaWZpZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1pc3Rha2VzSW5MZXZlbCA9IDA7XG4gICAgdGhpcy5wYXJhbVZhbHVlID0gbHZsLmluaXRpYWxWYWw7XG4gICAgdGhpcy5mb2xkZWQgPSB0cnVlO1xuICAgIHRoaXMudmlld3BvcnQuc2V0Rm9sZGVkKHRydWUpO1xuXG4gICAgLy8gVXBkYXRlIHRvcCBzcGVjIHBsYXRlXG4gICAgY29uc3QgZ29hbFRhZyA9IGx2bC5nb2FsID09PSAnbWF4aW1pemUnID8gJ01BWElNSVpFIFZPTFVNRScgOiAnTUlOSU1JWkUgTUVUQUwnO1xuICAgIHRoaXMuZWxTcGVjVGFnLnRleHRDb250ZW50ID0gYENIQUxMRU5HRSAwJHtsdmwuaWR9IC8vICR7Z29hbFRhZ30ke2x2bC5jYXJib25UYXhTdHJpY3QgPyAnIC8vIENBUkJPTiBUQVgnIDogJyd9YDtcbiAgICB0aGlzLmVsU3BlY05hbWUudGV4dENvbnRlbnQgPSBsdmwudGl0bGU7XG4gICAgdGhpcy5lbFNwZWNDb25zdHJhaW50LnRleHRDb250ZW50ID0gbHZsLmNvbnN0cmFpbnRUZXh0O1xuXG4gICAgLy8gRm9sZCBidXR0b24gb25seSBhcHBsaWVzIHRvIGNhcmRib2FyZCBib3ggbGV2ZWxzXG4gICAgaWYgKGx2bC5wYWNrYWdlVHlwZSA9PT0gJ2JveCcpIHtcbiAgICAgIHRoaXMuZWxCdG5Gb2xkLnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWJsb2NrJztcbiAgICAgIHRoaXMuZWxCdG5Gb2xkLnRleHRDb250ZW50ID0gJ0ZPTERFRCAzRCc7XG4gICAgICB0aGlzLmVsQnRuRm9sZC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEJ0bkZvbGQuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB9XG5cbiAgICAvLyBHcmFwaCBsZWdlbmQgJiBzbGlkZXIgY29uZmlnXG4gICAgdGhpcy5lbExlZ2VuZEYudGV4dENvbnRlbnQgPSBsdmwub2JqU3ltYm9sO1xuICAgIHRoaXMuZWxMZWdlbmREZi50ZXh0Q29udGVudCA9IGx2bC5kZXJpdlN5bWJvbDtcbiAgICB0aGlzLmVsU2xpZGVyTGFiZWwudGV4dENvbnRlbnQgPSBgQWRqdXN0ICR7bHZsLnBhcmFtTmFtZX0gKCR7bHZsLnBhcmFtVW5pdH0pYDtcbiAgICB0aGlzLmVsU2xpZGVyLm1pbiA9IFN0cmluZyhsdmwubWluVmFsKTtcbiAgICB0aGlzLmVsU2xpZGVyLm1heCA9IFN0cmluZyhsdmwubWF4VmFsKTtcbiAgICB0aGlzLmVsU2xpZGVyLnN0ZXAgPSAnMC4wMSc7XG4gICAgdGhpcy5lbFNsaWRlci52YWx1ZSA9IFN0cmluZyh0aGlzLnBhcmFtVmFsdWUpO1xuXG4gICAgdGhpcy5lbFRlbGVQYXJhbUxhYmVsLnRleHRDb250ZW50ID0gbHZsLnBhcmFtTmFtZS50b1VwcGVyQ2FzZSgpO1xuICAgIHRoaXMuZWxUZWxlT2JqTGFiZWwudGV4dENvbnRlbnQgPSBgJHtsdmwub2JqTmFtZS50b1VwcGVyQ2FzZSgpfSAke2x2bC5vYmpTeW1ib2x9YDtcbiAgICB0aGlzLmVsU3RhdEsxLnRleHRDb250ZW50ID0gbHZsLm9ialN5bWJvbDtcbiAgICB0aGlzLmVsU3RhdEsyLnRleHRDb250ZW50ID0gYCR7bHZsLmRlcml2U3ltYm9sfSBTTE9QRWA7XG4gICAgdGhpcy5lbFN0YXRLMy50ZXh0Q29udGVudCA9IGAke2x2bC5zZWNvbmREZXJpdlN5bWJvbH0gQ09OQ0FWSVRZYDtcblxuICAgIHRoaXMucmVuZGVySGVhZGVySFVEKCk7XG4gICAgdGhpcy5yZW5kZXJXb3JrYmVuY2goKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVNZXRyaWNzKHNuYXBJbW1lZGlhdGUsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgbnVkZ2VQYXJhbShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KGx2bC5taW5WYWwsIE1hdGgubWluKGx2bC5tYXhWYWwsICsodGhpcy5wYXJhbVZhbHVlICsgZGVsdGEpLnRvRml4ZWQoMikpKTtcbiAgICB0aGlzLmVsU2xpZGVyLnZhbHVlID0gU3RyaW5nKG5leHQpO1xuICAgIHRoaXMuc2V0UGFyYW1WYWx1ZShuZXh0LCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXJhbVZhbHVlKHZhbDogbnVtYmVyLCBwbGF5QXVkaW8gPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIHRoaXMucGFyYW1WYWx1ZSA9IE1hdGgubWF4KGx2bC5taW5WYWwsIE1hdGgubWluKGx2bC5tYXhWYWwsIHZhbCkpO1xuICAgIHRoaXMuZWxTbGlkZXIudmFsdWUgPSB0aGlzLnBhcmFtVmFsdWUudG9GaXhlZCgyKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVNZXRyaWNzKGZhbHNlLCBwbGF5QXVkaW8pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMaXZlTWV0cmljcyhzbmFwSW1tZWRpYXRlOiBib29sZWFuLCBwbGF5QXVkaW86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICBjb25zdCB2ID0gdGhpcy5wYXJhbVZhbHVlO1xuICAgIGNvbnN0IG9ialZhbCA9IGx2bC5vYmplY3RpdmUodik7XG4gICAgY29uc3QgZGZWYWwgPSBsdmwuZGVyaXZhdGl2ZSh2KTtcbiAgICBjb25zdCBkMmZWYWwgPSBsdmwuc2Vjb25kRGVyaXZhdGl2ZSh2KTtcbiAgICBjb25zdCB3YXN0ZVJhdGlvID0gY29tcHV0ZVdhc3RlUmF0aW8obHZsLCB2KTtcbiAgICBjb25zdCBjYXJib25UYXggPSBjb21wdXRlQ2FyYm9uVGF4KGx2bCwgd2FzdGVSYXRpbyk7XG4gICAgY29uc3QgYXRPcHQgPSB0aGlzLmlzQXRPcHRpbXVtO1xuXG4gICAgLy8gVGVsZW1ldHJ5IHN0cmlwIG9uIDNEIHZpZXdwb3J0XG4gICAgdGhpcy5lbFRlbGVQYXJhbVZhbC50ZXh0Q29udGVudCA9IGAke3YudG9GaXhlZCgyKX0gJHtsdmwucGFyYW1Vbml0fWA7XG4gICAgdGhpcy5lbFRlbGVPYmpWYWwudGV4dENvbnRlbnQgPSBgJHtvYmpWYWwudG9GaXhlZCgxKX0gJHtsdmwub2JqVW5pdH1gO1xuICAgIHRoaXMuZWxUZWxlT2JqVmFsLmNsYXNzTmFtZSA9IGB0ZWxlLXZhbCAke2F0T3B0ID8gJ2dvb2QnIDogd2FzdGVSYXRpbyA+IDAuNDUgPyAnYmFkJyA6ICd3YXJuJ31gO1xuXG4gICAgaWYgKGx2bC5wYWNrYWdlVHlwZSA9PT0gJ2JveCcpIHtcbiAgICAgIGNvbnN0IEwgPSAobHZsLnNoZWV0TCA/PyAxMikgLSAyICogdjtcbiAgICAgIGNvbnN0IFcgPSAobHZsLnNoZWV0VyA/PyAxMikgLSAyICogdjtcbiAgICAgIHRoaXMuZWxUZWxlRGltc0xhYmVsLnRleHRDb250ZW50ID0gJ0JPWCBMIFx1MDBENyBXIFx1MDBENyBIJztcbiAgICAgIHRoaXMuZWxUZWxlRGltc1ZhbC50ZXh0Q29udGVudCA9IGAke0wudG9GaXhlZCgxKX0gXHUwMEQ3ICR7Vy50b0ZpeGVkKDEpfSBcdTAwRDcgJHt2LnRvRml4ZWQoMSl9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaCA9IChsdmwudGFyZ2V0Vm9sdW1lID8/IDUwMCkgLyAoTWF0aC5QSSAqIHYgKiB2KTtcbiAgICAgIHRoaXMuZWxUZWxlRGltc0xhYmVsLnRleHRDb250ZW50ID0gJ0NBTiBSQURJVVMgXHUwMEQ3IEgnO1xuICAgICAgdGhpcy5lbFRlbGVEaW1zVmFsLnRleHRDb250ZW50ID0gYHI9JHt2LnRvRml4ZWQoMil9ICBoPSR7aC50b0ZpeGVkKDIpfWA7XG4gICAgfVxuXG4gICAgLy8gQ2FyYm9uIFRheCBNZXRlclxuICAgIGNvbnN0IHdhc3RlUGN0ID0gTWF0aC5yb3VuZCh3YXN0ZVJhdGlvICogMTAwKTtcbiAgICB0aGlzLmVsQ2FyYm9uRmlsbC5zdHlsZS53aWR0aCA9IGAke3dhc3RlUGN0fSVgO1xuICAgIHRoaXMuZWxDYXJib25XYXN0ZVBjdC50ZXh0Q29udGVudCA9IGBXYXN0ZTogJHt3YXN0ZVBjdH0lYDtcbiAgICB0aGlzLmVsQ2FyYm9uVGF4VmFsLnRleHRDb250ZW50ID0gYFRheDogJCR7Y2FyYm9uVGF4fWA7XG5cbiAgICBpZiAoYXRPcHQgfHwgY2FyYm9uVGF4ID09PSAwKSB7XG4gICAgICB0aGlzLmVsQ2FyYm9uQmFkZ2UudGV4dENvbnRlbnQgPSAnWkVSTyBUQVgnO1xuICAgICAgdGhpcy5lbENhcmJvbkJhZGdlLmNsYXNzTmFtZSA9ICdjYXJib24tYmFkZ2UnO1xuICAgICAgdGhpcy5lbENhcmJvbkNhcmQuY2xhc3NMaXN0LnJlbW92ZSgnYWxlcnQnKTtcbiAgICB9IGVsc2UgaWYgKHdhc3RlUmF0aW8gPCAwLjQpIHtcbiAgICAgIHRoaXMuZWxDYXJib25CYWRnZS50ZXh0Q29udGVudCA9ICdNT0RFUkFURSc7XG4gICAgICB0aGlzLmVsQ2FyYm9uQmFkZ2UuY2xhc3NOYW1lID0gJ2NhcmJvbi1iYWRnZSB3YXJuJztcbiAgICAgIHRoaXMuZWxDYXJib25DYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2FsZXJ0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxDYXJib25CYWRnZS50ZXh0Q29udGVudCA9IGx2bC5jYXJib25UYXhTdHJpY3QgPyAnVEFYIFBFTkFMVFkhJyA6ICdISUdIIFdBU1RFJztcbiAgICAgIHRoaXMuZWxDYXJib25CYWRnZS5jbGFzc05hbWUgPSAnY2FyYm9uLWJhZGdlIGRhbmdlcic7XG4gICAgICB0aGlzLmVsQ2FyYm9uQ2FyZC5jbGFzc0xpc3QuYWRkKCdhbGVydCcpO1xuICAgIH1cblxuICAgIC8vIFNsb3BlICYgY29uY2F2aXR5IHJlYWRvdXRzXG4gICAgY29uc3QgZGZTaWduID0gZGZWYWwgPiAwLjUgPyAnKycgOiBkZlZhbCA8IC0wLjUgPyAnXHUyMjEyJyA6ICcnO1xuICAgIGNvbnN0IGFic0RmID0gTWF0aC5hYnMoZGZWYWwpIDwgMC4wNSA/ICcwLjAwJyA6IE1hdGguYWJzKGRmVmFsKS50b0ZpeGVkKDEpO1xuICAgIGNvbnN0IG9wdFRhZyA9IGx2bC5nb2FsID09PSAnbWF4aW1pemUnID8gJ1BFQUshJyA6ICdNSU4hJztcbiAgICB0aGlzLmVsU2xvcGVQaWxsLnRleHRDb250ZW50ID0gYXRPcHRcbiAgICAgID8gYCR7bHZsLmRlcml2U3ltYm9sfSBcdTIyNDggMCAoJHtvcHRUYWd9KWBcbiAgICAgIDogYCR7bHZsLmRlcml2U3ltYm9sfSA9ICR7ZGZTaWdufSR7YWJzRGZ9YDtcbiAgICB0aGlzLmVsU2xvcGVQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3plcm8nLCBhdE9wdCk7XG5cbiAgICB0aGlzLmVsU3RhdFYxLnRleHRDb250ZW50ID0gYCR7b2JqVmFsLnRvRml4ZWQoMSl9YDtcbiAgICB0aGlzLmVsU3RhdFYyLnRleHRDb250ZW50ID0gYCR7ZGZTaWdufSR7YWJzRGZ9YDtcbiAgICBjb25zdCBkMlNpZ24gPSBkMmZWYWwgPj0gMCA/ICcrJyA6ICdcdTIyMTInO1xuICAgIGNvbnN0IGNvbmNUZXh0ID0gZDJmVmFsIDwgMCA/ICdEb3duJyA6ICdVcCc7XG4gICAgdGhpcy5lbFN0YXRWMy50ZXh0Q29udGVudCA9IGAke2QyU2lnbn0ke01hdGguYWJzKGQyZlZhbCkudG9GaXhlZCgxKX0gKCR7Y29uY1RleHR9KWA7XG5cbiAgICAvLyBVcGRhdGUgU3RlcCAyIHByaW1hcnkgQ1RBIHN0YXRlIGR5bmFtaWNhbGx5XG4gICAgaWYgKHRoaXMuc3RlcCA9PT0gMiAmJiB0aGlzLmRlcml2YXRpdmVVbmxvY2tlZCkge1xuICAgICAgdGhpcy5lbEJ0blByaW1hcnkuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgICBpZiAoYXRPcHQpIHtcbiAgICAgICAgdGhpcy5lbEJ0blByaW1hcnkuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5lbEJ0blByaW1hcnkuY2xhc3NOYW1lID0gJ3ByaW1hcnktY3RhIGVtZXJhbGQnO1xuICAgICAgICB0aGlzLmVsQnRuUHJpbWFyeS50ZXh0Q29udGVudCA9ICdaRVJPIFNMT1BFIEZPVU5EIFx1MjAxNCBWRVJJRlkgRVhUUkVNVU0gXHUyMTkyJztcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICAgJ2dvb2QnLFxuICAgICAgICAgIGBaZXJvIHNsb3BlIGRldGVjdGVkIGF0ICR7bHZsLnBhcmFtU3ltYm9sfSBcdTIyNDggJHt2LnRvRml4ZWQoMil9ICR7bHZsLnBhcmFtVW5pdH0hIENsaWNrIGJlbG93IHRvIHByb3ZlIE1heCB2cy4gTWluLmBcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxCdG5QcmltYXJ5LmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5lbEJ0blByaW1hcnkuY2xhc3NOYW1lID0gJ3ByaW1hcnktY3RhJztcbiAgICAgICAgY29uc3QgZGlySGludCA9XG4gICAgICAgICAgKGx2bC5nb2FsID09PSAnbWF4aW1pemUnICYmIGRmVmFsID4gMCkgfHwgKGx2bC5nb2FsID09PSAnbWluaW1pemUnICYmIGRmVmFsIDwgMClcbiAgICAgICAgICAgID8gJ2luY3JlYXNlJ1xuICAgICAgICAgICAgOiAnZGVjcmVhc2UnO1xuICAgICAgICB0aGlzLmVsQnRuUHJpbWFyeS50ZXh0Q29udGVudCA9IGBTQ1JVQiAke2x2bC5wYXJhbVN5bWJvbC50b1VwcGVyQ2FzZSgpfSBVTlRJTCAke2x2bC5kZXJpdlN5bWJvbH0gPSAwYDtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICAgJ2luZm8nLFxuICAgICAgICAgIGBDdXJyZW50bHkgJHtsdmwuZGVyaXZTeW1ib2x9ID0gJHtkZlNpZ259JHthYnNEZn0uIFRyeSB0byAke2RpckhpbnR9ICR7bHZsLnBhcmFtU3ltYm9sfSB1bnRpbCB0aGUgdGFuZ2VudCBsaW5lIGlzIGZsYXQhYFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN5bmMgM0Qgdmlld3BvcnQgJiAyRCBncmFwaFxuICAgIHRoaXMudmlld3BvcnQuc3luY0xldmVsQW5kUGFyYW0obHZsLCB2LCB3YXN0ZVJhdGlvLCBhdE9wdCwgc25hcEltbWVkaWF0ZSk7XG4gICAgdGhpcy5yZW5kZXJHcmFwaCgpO1xuXG4gICAgaWYgKHBsYXlBdWRpbykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2FzdGVQaXRjaEZlZWRiYWNrKHdhc3RlUmF0aW8sIGF0T3B0KTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHcmFwaCgpOiB2b2lkIHtcbiAgICB0aGlzLmdyYXBoLnJlbmRlcih7XG4gICAgICBsZXZlbDogdGhpcy5jdXJyZW50TGV2ZWwsXG4gICAgICBwYXJhbVZhbDogdGhpcy5wYXJhbVZhbHVlLFxuICAgICAgc2hvd09iamVjdGl2ZTogdGhpcy5zdGVwID49IDIgfHwgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScsXG4gICAgICBzaG93RGVyaXZhdGl2ZTogdGhpcy5kZXJpdmF0aXZlVW5sb2NrZWQsXG4gICAgICBhdE9wdGltdW06IHRoaXMuaXNBdE9wdGltdW0sXG4gICAgICBsb2NrZWQ6IHRoaXMudmVyaWZpZWQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldvcmtiZW5jaCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcblxuICAgIC8vIFVwZGF0ZSBzdGVwcGVyIHBpbGxzXG4gICAgdGhpcy5lbFN0ZXBQaWxscy5mb3JFYWNoKChwaWxsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN0ZXBOdW0gPSBpZHggKyAxO1xuICAgICAgcGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnLCAnZG9uZScpO1xuICAgICAgaWYgKHN0ZXBOdW0gPCB0aGlzLnN0ZXApIHBpbGwuY2xhc3NMaXN0LmFkZCgnZG9uZScpO1xuICAgICAgZWxzZSBpZiAoc3RlcE51bSA9PT0gdGhpcy5zdGVwKSBwaWxsLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbENob2ljZUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5oaWRlRmVlZGJhY2soKTtcbiAgICB0aGlzLmVsQnRuUHJpbWFyeS5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuXG4gICAgaWYgKHRoaXMuc3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy5lbFN0ZXBIZWFkaW5nLnRleHRDb250ZW50ID0gYFN0ZXAgMTogQnVpbGQgT2JqZWN0aXZlIEZ1bmN0aW9uICR7bHZsLm9ialN5bWJvbH1gO1xuICAgICAgdGhpcy5lbFN0ZXBQcm9tcHQudGV4dENvbnRlbnQgPSBsdmwub2JqZWN0aXZlUHJvbXB0O1xuICAgICAgdGhpcy5yZW5kZXJDaG9pY2VzKGx2bC5vYmplY3RpdmVDaG9pY2VzLCAob3B0LCBidG4pID0+IHtcbiAgICAgICAgaWYgKG9wdC5jb3JyZWN0KSB7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvcnJlY3QnKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDb3JyZWN0KCk7XG4gICAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ2dvb2QnLCBvcHQuaGludCk7XG4gICAgICAgICAgdGhpcy5zdGVwID0gMjtcbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC5pZCA9PT0gbHZsLmlkICYmIHRoaXMuc3RlcCA9PT0gMikge1xuICAgICAgICAgICAgICB0aGlzLnJlbmRlcldvcmtiZW5jaCgpO1xuICAgICAgICAgICAgICB0aGlzLnJlbmRlckdyYXBoKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSwgNDIwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm1pc3Rha2VzSW5MZXZlbCsrO1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVdyb25nKCk7XG4gICAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ2JhZCcsIG9wdC5oaW50KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0ZXAgPT09IDIpIHtcbiAgICAgIGlmICghdGhpcy5kZXJpdmF0aXZlVW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5lbFN0ZXBIZWFkaW5nLnRleHRDb250ZW50ID0gYFN0ZXAgMjogRmluZCBGaXJzdCBEZXJpdmF0aXZlICR7bHZsLmRlcml2U3ltYm9sfWA7XG4gICAgICAgIHRoaXMuZWxTdGVwUHJvbXB0LnRleHRDb250ZW50ID0gbHZsLmRlcml2YXRpdmVQcm9tcHQ7XG4gICAgICAgIHRoaXMucmVuZGVyQ2hvaWNlcyhsdmwuZGVyaXZhdGl2ZUNob2ljZXMsIChvcHQsIGJ0bikgPT4ge1xuICAgICAgICAgIGlmIChvcHQuY29ycmVjdCkge1xuICAgICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvcnJlY3QnKTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUNvcnJlY3QoKTtcbiAgICAgICAgICAgIHRoaXMuZGVyaXZhdGl2ZVVubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdnb29kJywgb3B0LmhpbnQpO1xuICAgICAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC5pZCA9PT0gbHZsLmlkICYmIHRoaXMuc3RlcCA9PT0gMikge1xuICAgICAgICAgICAgICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKCk7XG4gICAgICAgICAgICAgICAgdGhpcy51cGRhdGVMaXZlTWV0cmljcyhmYWxzZSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9LCA0MjApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLm1pc3Rha2VzSW5MZXZlbCsrO1xuICAgICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nJyk7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXcm9uZygpO1xuICAgICAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ2JhZCcsIG9wdC5oaW50KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbFN0ZXBIZWFkaW5nLnRleHRDb250ZW50ID0gYFN0ZXAgMkI6IERpYWwgSW4gWmVybyBTbG9wZSAoJHtsdmwuZGVyaXZTeW1ib2x9ID0gMClgO1xuICAgICAgICB0aGlzLmVsU3RlcFByb21wdC50ZXh0Q29udGVudCA9IGBTY3J1YiB0aGUgJHtsdmwucGFyYW1OYW1lfSBzbGlkZXIgYWJvdmUgdW50aWwgJHtsdmwuZGVyaXZTeW1ib2x9IGNyb3NzZXMgemVybyBhbmQgQ2FyYm9uIFRheCBoaXRzICQwLmA7XG4gICAgICAgIHRoaXMudXBkYXRlTGl2ZU1ldHJpY3MoZmFsc2UsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RlcCA9PT0gMykge1xuICAgICAgdGhpcy5lbFN0ZXBIZWFkaW5nLnRleHRDb250ZW50ID0gJ1N0ZXAgMzogVmVyaWZ5IE1heGltdW0gdnMuIE1pbmltdW0nO1xuICAgICAgdGhpcy5lbFN0ZXBQcm9tcHQudGV4dENvbnRlbnQgPSBsdmwudmVyaWZ5UHJvbXB0O1xuICAgICAgdGhpcy5yZW5kZXJDaG9pY2VzKGx2bC52ZXJpZnlDaG9pY2VzLCAob3B0LCBidG4pID0+IHtcbiAgICAgICAgaWYgKG9wdC5jb3JyZWN0KSB7XG4gICAgICAgICAgQXJyYXkuZnJvbSh0aGlzLmVsQ2hvaWNlR3JpZC5jaGlsZHJlbikuZm9yRWFjaCgoYykgPT4gYy5jbGFzc0xpc3QucmVtb3ZlKCdjb3JyZWN0JywgJ3dyb25nJykpO1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICAgICAgdGhpcy52ZXJpZmllZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q29ycmVjdCgpO1xuICAgICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdnb29kJywgb3B0LmhpbnQpO1xuICAgICAgICAgIHRoaXMuZWxCdG5QcmltYXJ5LnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgICAgICAgIHRoaXMuZWxCdG5QcmltYXJ5LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5lbEJ0blByaW1hcnkuY2xhc3NOYW1lID0gJ3ByaW1hcnktY3RhIGVtZXJhbGQnO1xuICAgICAgICAgIHRoaXMuZWxCdG5QcmltYXJ5LnRleHRDb250ZW50ID0gJ0xPQ0sgSU4gT1BUSU1BTCBGT0xEIFx1MjcxMyc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5taXN0YWtlc0luTGV2ZWwrKztcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnd3JvbmcnKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXcm9uZygpO1xuICAgICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdiYWQnLCBvcHQuaGludCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNob2ljZXMoXG4gICAgb3B0aW9uczogQ2hvaWNlT3B0aW9uW10sXG4gICAgb25TZWxlY3Q6IChvcHQ6IENob2ljZU9wdGlvbiwgYnRuOiBIVE1MQnV0dG9uRWxlbWVudCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBvcHRpb25zLmZvckVhY2goKG9wdCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtY2hpcCc7XG4gICAgICBjb25zdCBtYWluU3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG1haW5TcGFuLnRleHRDb250ZW50ID0gb3B0LmxhYmVsO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKG1haW5TcGFuKTtcbiAgICAgIGlmIChvcHQuc3VibGFiZWwpIHtcbiAgICAgICAgY29uc3Qgc3ViID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBzdWIuY2xhc3NOYW1lID0gJ2NoaXAtc3ViJztcbiAgICAgICAgc3ViLnRleHRDb250ZW50ID0gb3B0LnN1YmxhYmVsO1xuICAgICAgICBidG4uYXBwZW5kQ2hpbGQoc3ViKTtcbiAgICAgIH1cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICBvblNlbGVjdChvcHQsIGJ0bik7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxDaG9pY2VHcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb1N0ZXAzKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheU9wdGltdW1DaGltZSgpO1xuICAgIHRoaXMuc3RlcCA9IDM7XG4gICAgdGhpcy52ZXJpZmllZCA9IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKCk7XG4gIH1cblxuICBwcml2YXRlIGxvY2tJbk9wdGltYWxGb2xkKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIC8vIFNuYXAgY2xlYW5seSB0byBleGFjdCBjcml0aWNhbCBwb2ludCBmb3IgdmlzdWFsIHNhdGlzZmFjdGlvbiBpZiB3aXRoaW4gdG9sZXJhbmNlXG4gICAgY29uc3Qgd2FzdGVSYXRpbyA9IGNvbXB1dGVXYXN0ZVJhdGlvKGx2bCwgdGhpcy5wYXJhbVZhbHVlKTtcbiAgICBjb25zdCBjYXJib25UYXggPSBjb21wdXRlQ2FyYm9uVGF4KGx2bCwgd2FzdGVSYXRpbyk7XG5cbiAgICB0aGlzLnZpZXdwb3J0LnRyaWdnZXJDZXJ0aWZ5UHVsc2UoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDZXJ0aWZ5RmFuZmFyZSgpO1xuXG4gICAgLy8gQ2FsY3VsYXRlIHN0YXJzICgxLTMpXG4gICAgbGV0IHN0YXJzID0gMztcbiAgICBpZiAodGhpcy5taXN0YWtlc0luTGV2ZWwgPj0gMiB8fCBjYXJib25UYXggPiAwKSBzdGFycyA9IDI7XG4gICAgaWYgKHRoaXMubWlzdGFrZXNJbkxldmVsID49IDQgfHwgY2FyYm9uVGF4ID4gNDApIHN0YXJzID0gMTtcblxuICAgIGNvbnN0IGVhcm5lZFNjb3JlID0gc3RhcnMgKiAxMDAgKyAoY2FyYm9uVGF4ID09PSAwID8gNTAgOiAwKTtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5wcm9ncmVzc1tsdmwuaWRdO1xuICAgIGlmICghcHJldiB8fCBlYXJuZWRTY29yZSA+IHByZXYuYmVzdFNjb3JlKSB7XG4gICAgICBjb25zdCBkZWx0YSA9IGVhcm5lZFNjb3JlIC0gKHByZXY/LmJlc3RTY29yZSA/PyAwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5tYXgoMCwgZGVsdGEpO1xuICAgICAgdGhpcy5wcm9ncmVzc1tsdmwuaWRdID0ge1xuICAgICAgICBjb21wbGV0ZWQ6IHRydWUsXG4gICAgICAgIHN0YXJzOiBNYXRoLm1heChzdGFycywgcHJldj8uc3RhcnMgPz8gMCksXG4gICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgoZWFybmVkU2NvcmUsIHByZXY/LmJlc3RTY29yZSA/PyAwKSxcbiAgICAgIH07XG4gICAgfVxuICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgdGhpcy5yZW5kZXJIZWFkZXJIVUQoKTtcblxuICAgIGNvbnN0IGFsbERvbmUgPSBMRVZFTFMuZXZlcnkoKGwpID0+IHRoaXMucHJvZ3Jlc3NbbC5pZF0/LmNvbXBsZXRlZCk7XG4gICAgdGhpcy5lbFJlc0tpY2tlci50ZXh0Q29udGVudCA9IGFsbERvbmVcbiAgICAgID8gJ01BU1RFUiBQQUNLQUdJTkcgRU5HSU5FRVIgQ0VSVElGSUVEJ1xuICAgICAgOiAnWkVSTy1TTE9QRSBQRUFLIENFUlRJRklFRCc7XG4gICAgdGhpcy5lbFJlc1RpdGxlLnRleHRDb250ZW50ID0gYWxsRG9uZVxuICAgICAgPyAnQWxsIDUgUHJvdG90eXBlcyBPcHRpbWl6ZWQhJ1xuICAgICAgOiBgJHtsdmwudGl0bGV9IEFwcHJvdmVkIWA7XG4gICAgdGhpcy5lbFJlc1N0YXJzLmlubmVySFRNTCA9XG4gICAgICBgPHNwYW4gY2xhc3M9XCIke3N0YXJzID49IDEgPyAnc3Rhci1vbicgOiAnc3Rhci1vZmYnfVwiPlx1MjYwNTwvc3Bhbj5gICtcbiAgICAgIGA8c3BhbiBjbGFzcz1cIiR7c3RhcnMgPj0gMiA/ICdzdGFyLW9uJyA6ICdzdGFyLW9mZid9XCI+XHUyNjA1PC9zcGFuPmAgK1xuICAgICAgYDxzcGFuIGNsYXNzPVwiJHtzdGFycyA+PSAzID8gJ3N0YXItb24nIDogJ3N0YXItb2ZmJ31cIj5cdTI2MDU8L3NwYW4+YDtcbiAgICB0aGlzLmVsUmVzRGVzYy50ZXh0Q29udGVudCA9XG4gICAgICBsdmwuZ29hbCA9PT0gJ21heGltaXplJ1xuICAgICAgICA/IGBDb25maXJtZWQgbWF4aW11bSAke2x2bC5vYmpOYW1lLnRvTG93ZXJDYXNlKCl9IGF0ICR7bHZsLnBhcmFtU3ltYm9sfSogPSAke2x2bC5vcHRpbWFsVmFsLnRvRml4ZWQoMil9ICR7bHZsLnBhcmFtVW5pdH0gd2hlcmUgJHtsdmwuZGVyaXZTeW1ib2x9ID0gMCBhbmQgJHtsdmwuc2Vjb25kRGVyaXZTeW1ib2x9IDwgMC5gXG4gICAgICAgIDogYENvbmZpcm1lZCBtaW5pbXVtICR7bHZsLm9iak5hbWUudG9Mb3dlckNhc2UoKX0gYXQgJHtsdmwucGFyYW1TeW1ib2x9KiA9ICR7bHZsLm9wdGltYWxWYWwudG9GaXhlZCgyKX0gJHtsdmwucGFyYW1Vbml0fSB3aGVyZSAke2x2bC5kZXJpdlN5bWJvbH0gPSAwIGFuZCAke2x2bC5zZWNvbmREZXJpdlN5bWJvbH0gPiAwLmA7XG5cbiAgICB0aGlzLmVsUmVzSzEudGV4dENvbnRlbnQgPSBgT1BUSU1BTCAke2x2bC5wYXJhbU5hbWUudG9VcHBlckNhc2UoKX1gO1xuICAgIHRoaXMuZWxSZXNWMS50ZXh0Q29udGVudCA9IGAke2x2bC5wYXJhbVN5bWJvbH0qID0gJHtsdmwub3B0aW1hbFZhbC50b0ZpeGVkKDIpfSAke2x2bC5wYXJhbVVuaXR9YDtcbiAgICB0aGlzLmVsUmVzSzIudGV4dENvbnRlbnQgPSBgQUNISUVWRUQgJHtsdmwub2JqTmFtZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgdGhpcy5lbFJlc1YyLnRleHRDb250ZW50ID0gYCR7bHZsLm9iamVjdGl2ZSh0aGlzLnBhcmFtVmFsdWUpLnRvRml4ZWQoMSl9ICR7bHZsLm9ialVuaXR9YDtcbiAgICB0aGlzLmVsUmVzVjMudGV4dENvbnRlbnQgPSBjYXJib25UYXggPT09IDAgPyAnJDAgKFpFUk8gV0FTVEUpJyA6IGAkJHtjYXJib25UYXh9YDtcbiAgICB0aGlzLmVsUmVzVjQudGV4dENvbnRlbnQgPSBgKyR7ZWFybmVkU2NvcmV9IHB0c2A7XG5cbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmxldmVsSW5kZXggPT09IExFVkVMUy5sZW5ndGggLSAxO1xuICAgIHRoaXMuZWxCdG5OZXh0TGV2ZWwudGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnUExBWSBGUk9NIEwxIFx1MjFCQicgOiAnTkVYVCBDSEFMTEVOR0UgXHUyMTkyJztcbiAgICB0aGlzLmVsUmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmIChhbGxEb25lKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayh0eXBlOiAnaW5mbycgfCAnZ29vZCcgfCAnYmFkJywgbWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5lbEZlZWRiYWNrQm94LmNsYXNzTmFtZSA9IGBmZWVkYmFjay1ib3ggc2hvdyAke3R5cGV9YDtcbiAgICB0aGlzLmVsRmVlZGJhY2tCb3gudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlRmVlZGJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5lbEZlZWRiYWNrQm94LmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib3gnO1xuICAgIHRoaXMuZWxGZWVkYmFja0JveC50ZXh0Q29udGVudCA9ICcnO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IG5vdyAtIHRoaXMubGFzdEdhbWVwYWRQb2xsIDwgNjApIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBpZiAoTWF0aC5hYnMoYXgpID4gMC4yNSkge1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkUG9sbCA9IG5vdztcbiAgICAgICAgdGhpcy5udWRnZVBhcmFtKGF4ICogMC4wOCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy52aWV3cG9ydC51cGRhdGUoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgdGljayA9ICh0aW1lOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgICB0aGlzLnRpbWVyLnVwZGF0ZSh0aW1lKTtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgdGhpcy50aW1lci5nZXREZWx0YSgpKTtcbiAgICAgIHRoaXMucG9sbEdhbWVwYWQodGltZSk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHRoaXMudmlld3BvcnQucmVuZGVyKCk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3Qgd2FzdGVSYXRpbyA9IGNvbXB1dGVXYXN0ZVJhdGlvKGx2bCwgdGhpcy5wYXJhbVZhbHVlKTtcbiAgICBsZXQgdG90YWxTdGFycyA9IDA7XG4gICAgbGV0IGNvbXBsZXRlZExldmVscyA9IDA7XG4gICAgZm9yIChjb25zdCBsIG9mIExFVkVMUykge1xuICAgICAgaWYgKHRoaXMucHJvZ3Jlc3NbbC5pZF0/LmNvbXBsZXRlZCkge1xuICAgICAgICBjb21wbGV0ZWRMZXZlbHMrKztcbiAgICAgICAgdG90YWxTdGFycyArPSB0aGlzLnByb2dyZXNzW2wuaWRdLnN0YXJzO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbElkOiBsdmwuaWQsXG4gICAgICBzdGVwOiB0aGlzLnN0ZXAsXG4gICAgICBkZXJpdmF0aXZlVW5sb2NrZWQ6IHRoaXMuZGVyaXZhdGl2ZVVubG9ja2VkLFxuICAgICAgcGFyYW1WYWx1ZTogTnVtYmVyKHRoaXMucGFyYW1WYWx1ZS50b0ZpeGVkKDMpKSxcbiAgICAgIG9iamVjdGl2ZVZhbHVlOiBOdW1iZXIobHZsLm9iamVjdGl2ZSh0aGlzLnBhcmFtVmFsdWUpLnRvRml4ZWQoMikpLFxuICAgICAgZGVyaXZhdGl2ZVZhbHVlOiBOdW1iZXIobHZsLmRlcml2YXRpdmUodGhpcy5wYXJhbVZhbHVlKS50b0ZpeGVkKDIpKSxcbiAgICAgIHNlY29uZERlcml2YXRpdmVWYWx1ZTogTnVtYmVyKGx2bC5zZWNvbmREZXJpdmF0aXZlKHRoaXMucGFyYW1WYWx1ZSkudG9GaXhlZCgyKSksXG4gICAgICB3YXN0ZVJhdGlvOiBOdW1iZXIod2FzdGVSYXRpby50b0ZpeGVkKDMpKSxcbiAgICAgIGNhcmJvblRheDogY29tcHV0ZUNhcmJvblRheChsdmwsIHdhc3RlUmF0aW8pLFxuICAgICAgYXRPcHRpbXVtOiB0aGlzLmlzQXRPcHRpbXVtLFxuICAgICAgZm9sZGVkOiB0aGlzLmZvbGRlZCxcbiAgICAgIHRvdGFsU3RhcnMsXG4gICAgICBjb21wbGV0ZWRMZXZlbHMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTnVtYmVyKHRoaXMucGFyYW1WYWx1ZS50b0ZpeGVkKDIpKSxcbiAgICAgICAgeTogTnVtYmVyKGx2bC5vYmplY3RpdmUodGhpcy5wYXJhbVZhbHVlKS50b0ZpeGVkKDIpKSxcbiAgICAgICAgcGFyYW06IE51bWJlcih0aGlzLnBhcmFtVmFsdWUudG9GaXhlZCgyKSksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5nZXRTbmFwc2hvdCgpLFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RMZXZlbChpZHg6IG51bWJlcikge1xuICAgICAgICBzZWxmLmxvYWRMZXZlbChpZHgsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIHNldFBhcmFtKHZhbDogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2V0UGFyYW1WYWx1ZSh2YWwsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnRTdGVwKCkge1xuICAgICAgICBjb25zdCBsdmwgPSBzZWxmLmN1cnJlbnRMZXZlbDtcbiAgICAgICAgaWYgKHNlbGYuc3RlcCA9PT0gMSkge1xuICAgICAgICAgIHNlbGYuc3RlcCA9IDI7XG4gICAgICAgICAgc2VsZi5yZW5kZXJXb3JrYmVuY2goKTtcbiAgICAgICAgICBzZWxmLnJlbmRlckdyYXBoKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGVwID09PSAyICYmICFzZWxmLmRlcml2YXRpdmVVbmxvY2tlZCkge1xuICAgICAgICAgIHNlbGYuZGVyaXZhdGl2ZVVubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLnJlbmRlcldvcmtiZW5jaCgpO1xuICAgICAgICAgIHNlbGYudXBkYXRlTGl2ZU1ldHJpY3MoZmFsc2UsIGZhbHNlKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLnN0ZXAgPT09IDIgJiYgc2VsZi5kZXJpdmF0aXZlVW5sb2NrZWQpIHtcbiAgICAgICAgICBzZWxmLnNldFBhcmFtVmFsdWUobHZsLm9wdGltYWxWYWwsIGZhbHNlKTtcbiAgICAgICAgICBzZWxmLmFkdmFuY2VUb1N0ZXAzKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGVwID09PSAzKSB7XG4gICAgICAgICAgc2VsZi52ZXJpZmllZCA9IHRydWU7XG4gICAgICAgICAgc2VsZi5sb2NrSW5PcHRpbWFsRm9sZCgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxubmV3IE9wdGltYWxGb2xkTGFiKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMuanMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY29kZTogJ0wxJyxcbiAgICB0aXRsZTogJ1NxdWFyZSBTaGlwcGluZyBUcmF5JyxcbiAgICBwYWNrYWdlVHlwZTogJ2JveCcsXG4gICAgZ29hbDogJ21heGltaXplJyxcbiAgICBjYXJib25UYXhTdHJpY3Q6IGZhbHNlLFxuICAgIGNhcmJvblRheExhYmVsOiAnU3RhbmRhcmQgRWNvIExpbWl0JyxcbiAgICBjb25zdHJhaW50VGV4dDogJzEyIFx1MDBENyAxMiBjbSBjYXJkYm9hcmQgc2hlZXQsIGN1dCB4IFx1MDBENyB4IGNvcm5lcnMgJiBmb2xkIHVwJyxcbiAgICBwYXJhbVN5bWJvbDogJ3gnLFxuICAgIHBhcmFtTmFtZTogJ0N1dG91dCB4JyxcbiAgICBwYXJhbVVuaXQ6ICdjbScsXG4gICAgb2JqU3ltYm9sOiAnVih4KScsXG4gICAgZGVyaXZTeW1ib2w6IFwiVicoeClcIixcbiAgICBzZWNvbmREZXJpdlN5bWJvbDogXCJWJycoeClcIixcbiAgICBvYmpOYW1lOiAnVm9sdW1lJyxcbiAgICBvYmpVbml0OiAnY21cdTAwQjMnLFxuICAgIHNoZWV0TDogMTIsXG4gICAgc2hlZXRXOiAxMixcbiAgICBtaW5WYWw6IDAuMjUsXG4gICAgbWF4VmFsOiA1Ljc1LFxuICAgIGluaXRpYWxWYWw6IDAuOCxcbiAgICBvcHRpbWFsVmFsOiAyLjAsXG4gICAgb3B0aW1hbE91dHB1dDogMTI4LjAsXG4gICAgdG9sZXJhbmNlOiAwLjE0LFxuICAgIG9iamVjdGl2ZTogKHgpID0+IHggKiAoMTIgLSAyICogeCkgKiAoMTIgLSAyICogeCksXG4gICAgZGVyaXZhdGl2ZTogKHgpID0+IDEyICogeCAqIHggLSA5NiAqIHggKyAxNDQsXG4gICAgc2Vjb25kRGVyaXZhdGl2ZTogKHgpID0+IDI0ICogeCAtIDk2LFxuICAgIG9iamVjdGl2ZVByb21wdDogJ0N1dHRpbmcgYW4geCBcdTAwRDcgeCBzcXVhcmUgZnJvbSBlYWNoIGNvcm5lciBsZWF2ZXMgYmFzZSBzaWRlcyAoMTIgXHUyMjEyIDJ4KSBhbmQgaGVpZ2h0IHguIFNlbGVjdCBWKHgpOicsXG4gICAgb2JqZWN0aXZlQ2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICBsYWJlbDogJ1YoeCkgPSB4KDEyIFx1MjIxMiAyeClcdTAwQjIgPSA0eFx1MDBCMyBcdTIyMTIgNDh4XHUwMEIyICsgMTQ0eCcsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdFeGFjdCEgTGVuZ3RoLCB3aWR0aCwgYW5kIGhlaWdodCBtdWx0aXBseSB0byBWKHgpID0geCgxMiBcdTIyMTIgMngpXHUwMEIyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2InLFxuICAgICAgICBsYWJlbDogJ1YoeCkgPSB4KDEyIFx1MjIxMiB4KVx1MDBCMiA9IHhcdTAwQjMgXHUyMjEyIDI0eFx1MDBCMiArIDE0NHgnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGludDogJ0NoZWNrIGJvdGggZW5kcyBvZiBlYWNoIHNpZGU6IHlvdSByZW1vdmUgeCBmcm9tIHR3byBjb3JuZXJzLCBzbyBzaWRlIGxlbmd0aCBpcyAxMiBcdTIyMTIgMnguJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIGxhYmVsOiAnVih4KSA9IDEyXHUwMEIyIFx1MjIxMiA0eFx1MDBCMicsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnVGhhdCBpcyB0aGUgcmVtYWluaW5nIGNhcmRib2FyZCBhcmVhLCBub3QgdGhlIDNEIGJveCB2b2x1bWUgKGJhc2UgYXJlYSBcdTAwRDcgaGVpZ2h0IHgpLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGVyaXZhdGl2ZVByb21wdDogJ0RpZmZlcmVudGlhdGUgVih4KSA9IDR4XHUwMEIzIFx1MjIxMiA0OHhcdTAwQjIgKyAxNDR4IHRvIGxvY2F0ZSB3aGVyZSB0aGUgc2xvcGUgaXMgemVybzonLFxuICAgIGRlcml2YXRpdmVDaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYScsXG4gICAgICAgIGxhYmVsOiBcIlYnKHgpID0gMTJ4XHUwMEIyIFx1MjIxMiA5NnggKyAxNDRcIixcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGludDogXCJDb3JyZWN0ISBTZXR0aW5nIDEyKHggXHUyMjEyIDIpKHggXHUyMjEyIDYpID0gMCBnaXZlcyB4KiA9IDIuMDAgY20gaW5zaWRlICgwLCA2KS4gTm93IHNjcnViIHggdG8gVicoeCkgPSAwIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiJyxcbiAgICAgICAgbGFiZWw6IFwiVicoeCkgPSA0eFx1MDBCMiBcdTIyMTIgNDh4ICsgMTQ0XCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnQXBwbHkgdGhlIHBvd2VyIHJ1bGU6IGQvZHgoNHhcdTAwQjMpID0gMTJ4XHUwMEIyIGFuZCBkL2R4KFx1MjIxMjQ4eFx1MDBCMikgPSBcdTIyMTI5NnguJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIGxhYmVsOiBcIlYnKHgpID0gMTJ4XHUwMEIyIFx1MjIxMiA0OHggKyAxNDRcIixcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdSZW1lbWJlciBkL2R4KFx1MjIxMjQ4eFx1MDBCMikgPSBcdTIyMTI5NngsIG5vdCBcdTIyMTI0OHguJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB2ZXJpZnlQcm9tcHQ6IFwiQXQgeCogPSAyLjAwIGNtLCBWJyh4KSA9IDAgYW5kIFYnJygyKSA9IFx1MjIxMjQ4IDwgMC4gQ29uZmlybSB0aGUgZXh0cmVtdW0gdGVzdDpcIixcbiAgICB2ZXJpZnlDaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWF4JyxcbiAgICAgICAgbGFiZWw6ICdMb2NhbCBNYXhpbXVtIChQZWFrIFZvbHVtZSknLFxuICAgICAgICBzdWJsYWJlbDogXCJWJyh4KSBjaGFuZ2VzICsgXHUyMTkyIFx1MjIxMiAgJiAgVicnKHgpIDwgMCAoQ29uY2F2ZSBEb3duKVwiLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBoaW50OiAnVmVyaWZpZWQhIENvbmNhdmUgZG93biBhbmQgcG9zaXRpdmUtdG8tbmVnYXRpdmUgc2xvcGUgY29uZmlybXMgYSB0cnVlIG1heGltdW0uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWluJyxcbiAgICAgICAgbGFiZWw6ICdMb2NhbCBNaW5pbXVtIChWYWxsZXkpJyxcbiAgICAgICAgc3VibGFiZWw6IFwiVicoeCkgY2hhbmdlcyBcdTIyMTIgXHUyMTkyICsgICYgIFYnJyh4KSA+IDAgKENvbmNhdmUgVXApXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiBcIkxvb2sgYXQgdGhlIGxpdmUgY3VydmU6IFYoeCkgYXJjaGVzIGRvd253YXJkIChWJycoMikgPSBcdTIyMTI0OCA8IDApLCBmb3JtaW5nIGEgcGVhay5cIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaW5mJyxcbiAgICAgICAgbGFiZWw6ICdJbmZsZWN0aW9uIFBvaW50IChOZWl0aGVyKScsXG4gICAgICAgIHN1YmxhYmVsOiBcIlYnKHgpIGRvZXMgbm90IGNoYW5nZSBzaWduXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiBcIlYnKHgpIGNyb3NzZXMgY2xlYW5seSBmcm9tIHBvc2l0aXZlIHRvIG5lZ2F0aXZlIGF0IHggPSAyLlwiLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ0wyJyxcbiAgICB0aXRsZTogJ0VjbyBCZXZlcmFnZSBDYW4nLFxuICAgIHBhY2thZ2VUeXBlOiAnY2FuJyxcbiAgICBnb2FsOiAnbWluaW1pemUnLFxuICAgIGNhcmJvblRheFN0cmljdDogZmFsc2UsXG4gICAgY2FyYm9uVGF4TGFiZWw6ICdBbHVtaW51bSBFZmZpY2llbmN5JyxcbiAgICBjb25zdHJhaW50VGV4dDogJ0ZpeGVkIFZvbHVtZSBWID0gNTAwIGNtXHUwMEIzIChoID0gNTAwIC8gXHUwM0Mwclx1MDBCMikuIE1pbmltaXplIG1ldGFsIGFyZWEgUyhyKS4nLFxuICAgIHBhcmFtU3ltYm9sOiAncicsXG4gICAgcGFyYW1OYW1lOiAnUmFkaXVzIHInLFxuICAgIHBhcmFtVW5pdDogJ2NtJyxcbiAgICBvYmpTeW1ib2w6ICdTKHIpJyxcbiAgICBkZXJpdlN5bWJvbDogXCJTJyhyKVwiLFxuICAgIHNlY29uZERlcml2U3ltYm9sOiBcIlMnJyhyKVwiLFxuICAgIG9iak5hbWU6ICdTdXJmYWNlIEFyZWEnLFxuICAgIG9ialVuaXQ6ICdjbVx1MDBCMicsXG4gICAgdGFyZ2V0Vm9sdW1lOiA1MDAsXG4gICAgbWluVmFsOiAxLjgsXG4gICAgbWF4VmFsOiA4LjUsXG4gICAgaW5pdGlhbFZhbDogMi4zLFxuICAgIG9wdGltYWxWYWw6IE1hdGguY2JydCgyNTAgLyBNYXRoLlBJKSwgLy8gfjQuMzAxMyBjbVxuICAgIG9wdGltYWxPdXRwdXQ6IDIgKiBNYXRoLlBJICogTWF0aC5wb3coTWF0aC5jYnJ0KDI1MCAvIE1hdGguUEkpLCAyKSArIDEwMDAgLyBNYXRoLmNicnQoMjUwIC8gTWF0aC5QSSksXG4gICAgdG9sZXJhbmNlOiAwLjE2LFxuICAgIG9iamVjdGl2ZTogKHIpID0+IDIgKiBNYXRoLlBJICogciAqIHIgKyAxMDAwIC8gcixcbiAgICBkZXJpdmF0aXZlOiAocikgPT4gNCAqIE1hdGguUEkgKiByIC0gMTAwMCAvIChyICogciksXG4gICAgc2Vjb25kRGVyaXZhdGl2ZTogKHIpID0+IDQgKiBNYXRoLlBJICsgMjAwMCAvIChyICogciAqIHIpLFxuICAgIG9iamVjdGl2ZVByb21wdDogJ1RvdGFsIGNhbiBhcmVhIGlzIFMgPSAyXHUwM0Mwclx1MDBCMiArIDJcdTAzQzByaC4gU3Vic3RpdHV0ZSBoID0gNTAwIC8gKFx1MDNDMHJcdTAwQjIpIHRvIGV4cHJlc3MgUyhyKTonLFxuICAgIG9iamVjdGl2ZUNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgbGFiZWw6ICdTKHIpID0gMlx1MDNDMHJcdTAwQjIgKyAxMDAwIC8gcicsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdFeGFjdCEgMlx1MDNDMHIgXHUwMEI3ICg1MDAgLyBcdTAzQzByXHUwMEIyKSBzaW1wbGlmaWVzIGNsZWFubHkgdG8gMTAwMCAvIHIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIGxhYmVsOiAnUyhyKSA9IFx1MDNDMHJcdTAwQjIgKyA1MDAgLyByJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdBIGNsb3NlZCBjYW4gaGFzIHR3byBjaXJjdWxhciBsaWRzICgyXHUwM0Mwclx1MDBCMikgYW5kIGxhdGVyYWwgYXJlYSAyXHUwM0MwcmggPSAxMDAwL3IuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIGxhYmVsOiAnUyhyKSA9IDJcdTAzQzByXHUwMEIyICsgNTAwXHUwM0MwIC8gclx1MDBCMicsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnXHUwM0MwIGNhbmNlbHMgb3V0IGluIDJcdTAzQzByIFx1MDBCNyAoNTAwIC8gXHUwM0Mwclx1MDBCMiksIGxlYXZpbmcgMTAwMCAvIHIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkZXJpdmF0aXZlUHJvbXB0OiAnRGlmZmVyZW50aWF0ZSBTKHIpID0gMlx1MDNDMHJcdTAwQjIgKyAxMDAwclx1MjA3Qlx1MDBCOSB3aXRoIHJlc3BlY3QgdG8gcmFkaXVzIHI6JyxcbiAgICBkZXJpdmF0aXZlQ2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICBsYWJlbDogXCJTJyhyKSA9IDRcdTAzQzByIFx1MjIxMiAxMDAwIC8gclx1MDBCMlwiLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBoaW50OiBcIlNwb3Qgb24hIFNvbHZlIDRcdTAzQzByXHUwMEIzID0gMTAwMCBcdTIxOTIgciogXHUyMjQ4IDQuMzAgY20gKGhlaWdodCA9IGRpYW1ldGVyISkuIFNjcnViIHIgdG8gUycocikgPSAwLlwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiJyxcbiAgICAgICAgbGFiZWw6IFwiUycocikgPSA0XHUwM0MwciArIDEwMDAgLyByXHUwMEIyXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnV2F0Y2ggdGhlIHNpZ246IGQvZHIoMTAwMHJcdTIwN0JcdTAwQjkpID0gXHUyMjEyMTAwMHJcdTIwN0JcdTAwQjIgPSBcdTIyMTIxMDAwIC8gclx1MDBCMi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgbGFiZWw6IFwiUycocikgPSAyXHUwM0MwciBcdTIyMTIgMTAwMCAvIHJcIixcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdQb3dlciBydWxlIGdpdmVzIGQvZHIoMlx1MDNDMHJcdTAwQjIpID0gNFx1MDNDMHIgYW5kIGQvZHIoMTAwMHJcdTIwN0JcdTAwQjkpID0gXHUyMjEyMTAwMC9yXHUwMEIyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdmVyaWZ5UHJvbXB0OiBcIkF0IHIqIFx1MjI0OCA0LjMwIGNtLCBTJyhyKSA9IDAgYW5kIFMnJyg0LjMwKSBcdTIyNDggKzM3LjcgPiAwLiBWZXJpZnkgdGhlIG1ldGFsLXNhdmluZyBleHRyZW11bTpcIixcbiAgICB2ZXJpZnlDaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWluJyxcbiAgICAgICAgbGFiZWw6ICdMb2NhbCBNaW5pbXVtIChMZWFzdCBNZXRhbCknLFxuICAgICAgICBzdWJsYWJlbDogXCJTJyhyKSBjaGFuZ2VzIFx1MjIxMiBcdTIxOTIgKyAgJiAgUycnKHIpID4gMCAoQ29uY2F2ZSBVcClcIixcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGludDogJ1ZlcmlmaWVkISBDb25jYXZlIHVwIHdpdGggbmVnYXRpdmUtdG8tcG9zaXRpdmUgc2xvcGUgcHJvdmVzIG1pbmltdW0gc3VyZmFjZSBhcmVhLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21heCcsXG4gICAgICAgIGxhYmVsOiAnTG9jYWwgTWF4aW11bSAoUGVhayBBcmVhKScsXG4gICAgICAgIHN1YmxhYmVsOiBcIlMnKHIpIGNoYW5nZXMgKyBcdTIxOTIgXHUyMjEyICAmICBTJycocikgPCAwIChDb25jYXZlIERvd24pXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiBcIk5vdGljZSBTJycocikgPSA0XHUwM0MwICsgMjAwMC9yXHUwMEIzIGlzIGFsd2F5cyBwb3NpdGl2ZSBmb3IgciA+IDAsIHNvIHRoZSBjdXJ2ZSBob2xkcyB3YXRlciAobWluaW11bSkuXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2luZicsXG4gICAgICAgIGxhYmVsOiAnSW5mbGVjdGlvbiBQb2ludCAoTmVpdGhlciknLFxuICAgICAgICBzdWJsYWJlbDogXCJTJycocikgPSAwXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiBcIlMnJyhyKSBpcyBzdHJpY3RseSBwb3NpdGl2ZSBoZXJlLCBuZXZlciB6ZXJvLlwiLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ0wzJyxcbiAgICB0aXRsZTogJ0NhcmJvbi1UYXggTWFpbGVyIEJveCcsXG4gICAgcGFja2FnZVR5cGU6ICdib3gnLFxuICAgIGdvYWw6ICdtYXhpbWl6ZScsXG4gICAgY2FyYm9uVGF4U3RyaWN0OiB0cnVlLFxuICAgIGNhcmJvblRheExhYmVsOiAnU1RSSUNUIENBUkJPTiBUQVgnLFxuICAgIGNvbnN0cmFpbnRUZXh0OiAnMTYgXHUwMEQ3IDEwIGNtIHNoZWV0LCBjdXQgeCBcdTAwRDcgeCBjb3JuZXJzLiBFeGNlc3Mgd2FzdGUgaW5jdXJzIDJcdTAwRDcgQ2FyYm9uIFRheCEnLFxuICAgIHBhcmFtU3ltYm9sOiAneCcsXG4gICAgcGFyYW1OYW1lOiAnQ3V0b3V0IHgnLFxuICAgIHBhcmFtVW5pdDogJ2NtJyxcbiAgICBvYmpTeW1ib2w6ICdWKHgpJyxcbiAgICBkZXJpdlN5bWJvbDogXCJWJyh4KVwiLFxuICAgIHNlY29uZERlcml2U3ltYm9sOiBcIlYnJyh4KVwiLFxuICAgIG9iak5hbWU6ICdWb2x1bWUnLFxuICAgIG9ialVuaXQ6ICdjbVx1MDBCMycsXG4gICAgc2hlZXRMOiAxNixcbiAgICBzaGVldFc6IDEwLFxuICAgIG1pblZhbDogMC4yNSxcbiAgICBtYXhWYWw6IDQuNzUsXG4gICAgaW5pdGlhbFZhbDogMy44LFxuICAgIG9wdGltYWxWYWw6IDIuMCxcbiAgICBvcHRpbWFsT3V0cHV0OiAxNDQuMCxcbiAgICB0b2xlcmFuY2U6IDAuMTIsXG4gICAgb2JqZWN0aXZlOiAoeCkgPT4geCAqICgxNiAtIDIgKiB4KSAqICgxMCAtIDIgKiB4KSxcbiAgICBkZXJpdmF0aXZlOiAoeCkgPT4gMTIgKiB4ICogeCAtIDEwNCAqIHggKyAxNjAsXG4gICAgc2Vjb25kRGVyaXZhdGl2ZTogKHgpID0+IDI0ICogeCAtIDEwNCxcbiAgICBvYmplY3RpdmVQcm9tcHQ6ICdFeHBhbmQgVih4KSA9IHgoMTYgXHUyMjEyIDJ4KSgxMCBcdTIyMTIgMngpIGZvciB0aGUgcmVjdGFuZ3VsYXIgY2FyZGJvYXJkIHNoZWV0OicsXG4gICAgb2JqZWN0aXZlQ2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICBsYWJlbDogJ1YoeCkgPSA0eFx1MDBCMyBcdTIyMTIgNTJ4XHUwMEIyICsgMTYweCcsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdFeGFjdCEgKDE2IFx1MjIxMiAyeCkoMTAgXHUyMjEyIDJ4KSA9IDE2MCBcdTIyMTIgNTJ4ICsgNHhcdTAwQjIsIHRpbWVzIHggZ2l2ZXMgNHhcdTAwQjMgXHUyMjEyIDUyeFx1MDBCMiArIDE2MHguJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIGxhYmVsOiAnVih4KSA9IDR4XHUwMEIzIFx1MjIxMiAyNnhcdTAwQjIgKyAxNjB4JyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdDaGVjayB0aGUgY3Jvc3MgdGVybXM6IFx1MjIxMjMyeCBcdTIyMTIgMjB4ID0gXHUyMjEyNTJ4IChzbyBcdTIyMTI1MnhcdTAwQjIgYWZ0ZXIgbXVsdGlwbHlpbmcgYnkgeCkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIGxhYmVsOiAnVih4KSA9IHhcdTAwQjMgXHUyMjEyIDI2eFx1MDBCMiArIDE2MHgnLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGludDogJ011bHRpcGx5aW5nIChcdTIyMTIyeCkoXHUyMjEyMngpIGdpdmVzICs0eFx1MDBCMiwgc28gdGhlIGxlYWRpbmcgdGVybSBpcyA0eFx1MDBCMy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRlcml2YXRpdmVQcm9tcHQ6ICdDYXJib24gVGF4IGlzIGFjdGl2ZSEgRmluZCBWXFwnKHgpIGZvciBWKHgpID0gNHhcdTAwQjMgXHUyMjEyIDUyeFx1MDBCMiArIDE2MHg6JyxcbiAgICBkZXJpdmF0aXZlQ2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICBsYWJlbDogXCJWJyh4KSA9IDEyeFx1MDBCMiBcdTIyMTIgMTA0eCArIDE2MFwiLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBoaW50OiBcIkNsZWFuISAxMigyKVx1MDBCMiBcdTIyMTIgMTA0KDIpICsgMTYwID0gMCwgc28geCogPSAyLjAwIGNtIGVsaW1pbmF0ZXMgQ2FyYm9uIFRheCB3YXN0ZSFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIGxhYmVsOiBcIlYnKHgpID0gMTJ4XHUwMEIyIFx1MjIxMiA1MnggKyAxNjBcIixcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdNdWx0aXBseSB0aGUgZXhwb25lbnQgMiBieSBcdTIyMTI1MjogZC9keChcdTIyMTI1MnhcdTAwQjIpID0gXHUyMjEyMTA0eC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgbGFiZWw6IFwiVicoeCkgPSAxMnhcdTAwQjIgXHUyMjEyIDEwNHggKyAxNjB4XCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnVGhlIGRlcml2YXRpdmUgb2YgMTYweCBpcyB0aGUgY29uc3RhbnQgMTYwLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdmVyaWZ5UHJvbXB0OiBcIkF0IHgqID0gMi4wMCBjbSwgVicoMikgPSAwIGFuZCBWJycoMikgPSBcdTIyMTI1NiA8IDAuIENlcnRpZnkgdGhlIHplcm8tdGF4IGZvbGQ6XCIsXG4gICAgdmVyaWZ5Q2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ21heCcsXG4gICAgICAgIGxhYmVsOiAnTG9jYWwgTWF4aW11bSAoUGVhayBWb2x1bWUpJyxcbiAgICAgICAgc3VibGFiZWw6IFwiVicoeCkgY2hhbmdlcyArIFx1MjE5MiBcdTIyMTIgICYgIFYnJygyKSA9IFx1MjIxMjU2IDwgMFwiLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBoaW50OiAnQ2VydGlmaWVkISBaZXJvLXNsb3BlIHBlYWsgcmVhY2hlZCB3aXRoIHplcm8gQ2FyYm9uIFRheCBwZW5hbHR5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21pbicsXG4gICAgICAgIGxhYmVsOiAnTG9jYWwgTWluaW11bSAoVmFsbGV5KScsXG4gICAgICAgIHN1YmxhYmVsOiBcIlYnKHgpIGNoYW5nZXMgXHUyMjEyIFx1MjE5MiArICAmICBWJycoMikgPiAwXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiBcIlYnJygyKSA9IFx1MjIxMjU2IGlzIG5lZ2F0aXZlIChjb25jYXZlIGRvd24pLCBpbmRpY2F0aW5nIGEgcGVhayBtYXhpbXVtLlwiLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ0w0JyxcbiAgICB0aXRsZTogJzEtTGl0ZXIgQnVsayBDYW5pc3RlcicsXG4gICAgcGFja2FnZVR5cGU6ICdjYW4nLFxuICAgIGdvYWw6ICdtaW5pbWl6ZScsXG4gICAgY2FyYm9uVGF4U3RyaWN0OiB0cnVlLFxuICAgIGNhcmJvblRheExhYmVsOiAnTUVUQUwgQ0FSQk9OIENBUCcsXG4gICAgY29uc3RyYWludFRleHQ6ICdGaXhlZCBWb2x1bWUgViA9IDEwMDAgY21cdTAwQjMgKDEgTCkuIE1pbmltaXplIGFsdW1pbnVtIGFyZWEgdW5kZXIgQ2FyYm9uIFRheCEnLFxuICAgIHBhcmFtU3ltYm9sOiAncicsXG4gICAgcGFyYW1OYW1lOiAnUmFkaXVzIHInLFxuICAgIHBhcmFtVW5pdDogJ2NtJyxcbiAgICBvYmpTeW1ib2w6ICdTKHIpJyxcbiAgICBkZXJpdlN5bWJvbDogXCJTJyhyKVwiLFxuICAgIHNlY29uZERlcml2U3ltYm9sOiBcIlMnJyhyKVwiLFxuICAgIG9iak5hbWU6ICdTdXJmYWNlIEFyZWEnLFxuICAgIG9ialVuaXQ6ICdjbVx1MDBCMicsXG4gICAgdGFyZ2V0Vm9sdW1lOiAxMDAwLFxuICAgIG1pblZhbDogMi4yLFxuICAgIG1heFZhbDogMTAuNSxcbiAgICBpbml0aWFsVmFsOiA4LjQsXG4gICAgb3B0aW1hbFZhbDogTWF0aC5jYnJ0KDUwMCAvIE1hdGguUEkpLCAvLyB+NS40MTkzIGNtXG4gICAgb3B0aW1hbE91dHB1dDogMiAqIE1hdGguUEkgKiBNYXRoLnBvdyhNYXRoLmNicnQoNTAwIC8gTWF0aC5QSSksIDIpICsgMjAwMCAvIE1hdGguY2JydCg1MDAgLyBNYXRoLlBJKSxcbiAgICB0b2xlcmFuY2U6IDAuMTYsXG4gICAgb2JqZWN0aXZlOiAocikgPT4gMiAqIE1hdGguUEkgKiByICogciArIDIwMDAgLyByLFxuICAgIGRlcml2YXRpdmU6IChyKSA9PiA0ICogTWF0aC5QSSAqIHIgLSAyMDAwIC8gKHIgKiByKSxcbiAgICBzZWNvbmREZXJpdmF0aXZlOiAocikgPT4gNCAqIE1hdGguUEkgKyA0MDAwIC8gKHIgKiByICogciksXG4gICAgb2JqZWN0aXZlUHJvbXB0OiAnV2l0aCBWID0gMTAwMCBjbVx1MDBCMyAoaCA9IDEwMDAgLyBcdTAzQzByXHUwMEIyKSwgc2VsZWN0IHRoZSBzdXJmYWNlIGFyZWEgZnVuY3Rpb24gUyhyKTonLFxuICAgIG9iamVjdGl2ZUNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgbGFiZWw6ICdTKHIpID0gMlx1MDNDMHJcdTAwQjIgKyAyMDAwIC8gcicsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdDb3JyZWN0ISBUd28gY2lyY3VsYXIgY2FwcyAoMlx1MDNDMHJcdTAwQjIpIHBsdXMgc2lkZSB3YWxsIDJcdTAzQzByKDEwMDAgLyBcdTAzQzByXHUwMEIyKSA9IDIwMDAgLyByLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2InLFxuICAgICAgICBsYWJlbDogJ1MocikgPSAyXHUwM0Mwclx1MDBCMiArIDEwMDAgLyByJyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdMYXRlcmFsIGFyZWEgaXMgMlx1MDNDMHJoID0gMlx1MDNDMHIoMTAwMCAvIFx1MDNDMHJcdTAwQjIpID0gMjAwMCAvIHIgKGRvIG5vdCBkcm9wIHRoZSAyKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgbGFiZWw6ICdTKHIpID0gNFx1MDNDMHJcdTAwQjIgKyAyMDAwIC8gcicsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnQSBjeWxpbmRlciBoYXMgdHdvIGNpcmN1bGFyIGZhY2VzICgyXHUwM0Mwclx1MDBCMiksIG5vdCBmb3VyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGVyaXZhdGl2ZVByb21wdDogXCJEaWZmZXJlbnRpYXRlIFMocikgPSAyXHUwM0Mwclx1MDBCMiArIDIwMDAvciB0byBmaW5kIHRoZSBtaW5pbXVtLW1ldGFsIHJhZGl1czpcIixcbiAgICBkZXJpdmF0aXZlQ2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICBsYWJlbDogXCJTJyhyKSA9IDRcdTAzQzByIFx1MjIxMiAyMDAwIC8gclx1MDBCMlwiLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBoaW50OiBcIkV4YWN0ISBTZXR0aW5nIFMnKHIpID0gMCBnaXZlcyByKiA9IFx1MjIxQig1MDAvXHUwM0MwKSBcdTIyNDggNS40MiBjbS4gU2NydWIgciB0byBlbGltaW5hdGUgQ2FyYm9uIFRheCFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIGxhYmVsOiBcIlMnKHIpID0gNFx1MDNDMHIgXHUyMjEyIDIwMDAgLyByXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnUmVtZW1iZXIgZC9kcihyXHUyMDdCXHUwMEI5KSA9IFx1MjIxMnJcdTIwN0JcdTAwQjIgPSBcdTIyMTIxL3JcdTAwQjIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIGxhYmVsOiBcIlMnKHIpID0gMlx1MDNDMHIgXHUyMjEyIDQwMDAgLyByXHUwMEIyXCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnQ2hlY2sgYm90aCBwb3dlci1ydWxlIGNvZWZmaWNpZW50czogMlx1MDBCNzJcdTAzQzAgPSA0XHUwM0MwIGFuZCAoXHUyMjEyMSlcdTAwQjcyMDAwID0gXHUyMjEyMjAwMC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHZlcmlmeVByb21wdDogXCJBdCByKiBcdTIyNDggNS40MiBjbSwgUycocikgPSAwIGFuZCBTJycoNS40MikgXHUyMjQ4ICszNy43ID4gMC4gVmVyaWZ5OlwiLFxuICAgIHZlcmlmeUNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtaW4nLFxuICAgICAgICBsYWJlbDogJ0xvY2FsIE1pbmltdW0gKE1pbmltdW0gTWV0YWwpJyxcbiAgICAgICAgc3VibGFiZWw6IFwiUycocikgY2hhbmdlcyBcdTIyMTIgXHUyMTkyICsgICYgIFMnJyhyKSA+IDAgKENvbmNhdmUgVXApXCIsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdWZXJpZmllZCEgT3B0aW1hbCAxLWxpdGVyIGNhbmlzdGVyIHVzZXMgNTUzLjYgY21cdTAwQjIgb2YgYWx1bWludW0uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWF4JyxcbiAgICAgICAgbGFiZWw6ICdMb2NhbCBNYXhpbXVtIChQZWFrIEFyZWEpJyxcbiAgICAgICAgc3VibGFiZWw6IFwiUycocikgY2hhbmdlcyArIFx1MjE5MiBcdTIyMTIgICYgIFMnJyhyKSA8IDAgKENvbmNhdmUgRG93bilcIixcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6IFwiUycnKHIpIGlzIHBvc2l0aXZlIGhlcmUsIG1lYW5pbmcgdGhlIGN1cnZlIGlzIGNvbmNhdmUgdXAgYXQgYSB2YWxsZXkgbWluaW11bS5cIixcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdMNScsXG4gICAgdGl0bGU6ICdBcnRpc2FuIEdpZnQgQ3JhdGUnLFxuICAgIHBhY2thZ2VUeXBlOiAnYm94JyxcbiAgICBnb2FsOiAnbWF4aW1pemUnLFxuICAgIGNhcmJvblRheFN0cmljdDogdHJ1ZSxcbiAgICBjYXJib25UYXhMYWJlbDogJ0NBUkJPTiBBVURJVCBGSU5BTCcsXG4gICAgY29uc3RyYWludFRleHQ6ICcxOCBcdTAwRDcgMTIgY20gc2hlZXQsIGN1dCB4IFx1MDBENyB4IGNvcm5lcnMuIE5vbi1pbnRlZ2VyIGNyaXRpY2FsIHBvaW50IScsXG4gICAgcGFyYW1TeW1ib2w6ICd4JyxcbiAgICBwYXJhbU5hbWU6ICdDdXRvdXQgeCcsXG4gICAgcGFyYW1Vbml0OiAnY20nLFxuICAgIG9ialN5bWJvbDogJ1YoeCknLFxuICAgIGRlcml2U3ltYm9sOiBcIlYnKHgpXCIsXG4gICAgc2Vjb25kRGVyaXZTeW1ib2w6IFwiVicnKHgpXCIsXG4gICAgb2JqTmFtZTogJ1ZvbHVtZScsXG4gICAgb2JqVW5pdDogJ2NtXHUwMEIzJyxcbiAgICBzaGVldEw6IDE4LFxuICAgIHNoZWV0VzogMTIsXG4gICAgbWluVmFsOiAwLjI1LFxuICAgIG1heFZhbDogNS43NSxcbiAgICBpbml0aWFsVmFsOiAxLjAsXG4gICAgb3B0aW1hbFZhbDogNSAtIE1hdGguc3FydCg3KSwgLy8gfjIuMzU0MjUgY21cbiAgICBvcHRpbWFsT3V0cHV0OiAoNSAtIE1hdGguc3FydCg3KSkgKiAoMTggLSAyICogKDUgLSBNYXRoLnNxcnQoNykpKSAqICgxMiAtIDIgKiAoNSAtIE1hdGguc3FydCg3KSkpLFxuICAgIHRvbGVyYW5jZTogMC4xMixcbiAgICBvYmplY3RpdmU6ICh4KSA9PiB4ICogKDE4IC0gMiAqIHgpICogKDEyIC0gMiAqIHgpLFxuICAgIGRlcml2YXRpdmU6ICh4KSA9PiAxMiAqIHggKiB4IC0gMTIwICogeCArIDIxNixcbiAgICBzZWNvbmREZXJpdmF0aXZlOiAoeCkgPT4gMjQgKiB4IC0gMTIwLFxuICAgIG9iamVjdGl2ZVByb21wdDogJ0Zvcm11bGF0ZSBWKHgpID0geCgxOCBcdTIyMTIgMngpKDEyIFx1MjIxMiAyeCkgZm9yIHRoZSBmaW5hbCBBcnRpc2FuIEdpZnQgQ3JhdGU6JyxcbiAgICBvYmplY3RpdmVDaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYScsXG4gICAgICAgIGxhYmVsOiAnVih4KSA9IDR4XHUwMEIzIFx1MjIxMiA2MHhcdTAwQjIgKyAyMTZ4JyxcbiAgICAgICAgY29ycmVjdDogdHJ1ZSxcbiAgICAgICAgaGludDogJ0V4YWN0ISAxOFx1MDBENzEyID0gMjE2IGFuZCBcdTIyMTIzNnggXHUyMjEyIDI0eCA9IFx1MjIxMjYweCwgeWllbGRpbmcgNHhcdTAwQjMgXHUyMjEyIDYweFx1MDBCMiArIDIxNnguJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIGxhYmVsOiAnVih4KSA9IDR4XHUwMEIzIFx1MjIxMiAzMHhcdTAwQjIgKyAyMTZ4JyxcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6ICdDaGVjayB0aGUgbWlkZGxlIHRlcm06IFx1MjIxMjJ4KDE4ICsgMTIpID0gXHUyMjEyNjB4LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MnLFxuICAgICAgICBsYWJlbDogJ1YoeCkgPSA0eFx1MDBCMyBcdTIyMTIgNjB4XHUwMEIyICsgMTA4eCcsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnQ2hlY2sgdGhlIGNvbnN0YW50IHByb2R1Y3Q6IDE4IFx1MDBENyAxMiA9IDIxNi4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRlcml2YXRpdmVQcm9tcHQ6ICdEaWZmZXJlbnRpYXRlIFYoeCkgPSA0eFx1MDBCMyBcdTIyMTIgNjB4XHUwMEIyICsgMjE2eCB0byBsb2NhdGUgdGhlIGV4YWN0IG5vbi1pbnRlZ2VyIHBlYWs6JyxcbiAgICBkZXJpdmF0aXZlQ2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICBsYWJlbDogXCJWJyh4KSA9IDEyeFx1MDBCMiBcdTIyMTIgMTIweCArIDIxNlwiLFxuICAgICAgICBjb3JyZWN0OiB0cnVlLFxuICAgICAgICBoaW50OiBcIlJpZ2h0ISAxMih4XHUwMEIyIFx1MjIxMiAxMHggKyAxOCkgPSAwIGdpdmVzIHgqID0gNSBcdTIyMTIgXHUyMjFBNyBcdTIyNDggMi4zNSBjbS4gRGlhbCBpbiBWJyh4KSA9IDAhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2InLFxuICAgICAgICBsYWJlbDogXCJWJyh4KSA9IDEyeFx1MDBCMiBcdTIyMTIgNjB4ICsgMjE2XCIsXG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBoaW50OiAnUmVtZW1iZXIgZC9keChcdTIyMTI2MHhcdTAwQjIpID0gXHUyMjEyMTIweC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgbGFiZWw6IFwiVicoeCkgPSA0eFx1MDBCMiBcdTIyMTIgMTIweCArIDIxNlwiLFxuICAgICAgICBjb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgaGludDogJ1JlbWVtYmVyIGQvZHgoNHhcdTAwQjMpID0gMTJ4XHUwMEIyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdmVyaWZ5UHJvbXB0OiBcIkF0IHgqIFx1MjI0OCAyLjM1IGNtLCBWJyh4KSA9IDAgYW5kIFYnJygyLjM1KSBcdTIyNDggXHUyMjEyNjMuNSA8IDAuIENlcnRpZnkgdGhlIGZpbmFsIGNyYXRlOlwiLFxuICAgIHZlcmlmeUNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtYXgnLFxuICAgICAgICBsYWJlbDogJ0xvY2FsIE1heGltdW0gKFBlYWsgVm9sdW1lKScsXG4gICAgICAgIHN1YmxhYmVsOiBcIlYnKHgpIGNoYW5nZXMgKyBcdTIxOTIgXHUyMjEyICAmICBWJycoeCkgPCAwIChDb25jYXZlIERvd24pXCIsXG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdNYXN0ZXJ5IGFjaGlldmVkISBBbGwgNSBwYWNrYWdpbmcgcHJvdG90eXBlcyBjZXJ0aWZpZWQgYXQgemVybyBzbG9wZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtaW4nLFxuICAgICAgICBsYWJlbDogJ0xvY2FsIE1pbmltdW0gKFZhbGxleSknLFxuICAgICAgICBzdWJsYWJlbDogXCJWJyh4KSBjaGFuZ2VzIFx1MjIxMiBcdTIxOTIgKyAgJiAgVicnKHgpID4gMCAoQ29uY2F2ZSBVcClcIixcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIGhpbnQ6IFwiVicnKDIuMzUpIGlzIG5lZ2F0aXZlIChcdTIyMTI2My41KSwgY29uZmlybWluZyBhIGNvbmNhdmUtZG93biBtYXhpbXVtLlwiLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuLyoqXG4gKiBDb21wdXRlcyBub3JtYWxpemVkIHdhc3RlIHJhdGlvIGluIFswLCAxXSByZWxhdGl2ZSB0byB0aGUgb3B0aW1hbCBwYWNrYWdlLlxuICogMC4wID0gZXhhY3Qgb3B0aW11bSAoemVybyBleGNlc3Mgd2FzdGUpLCAxLjAgPSBzZXZlcmUgd2FzdGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlV2FzdGVSYXRpbyhsZXZlbDogTGV2ZWxDb25maWcsIHZhbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgY3VyID0gbGV2ZWwub2JqZWN0aXZlKHZhbCk7XG4gIGNvbnN0IG9wdCA9IGxldmVsLm9wdGltYWxPdXRwdXQ7XG4gIGlmIChsZXZlbC5nb2FsID09PSAnbWF4aW1pemUnKSB7XG4gICAgY29uc3QgZGVmaWNpdCA9IE1hdGgubWF4KDAsIChvcHQgLSBjdXIpIC8gb3B0KTtcbiAgICByZXR1cm4gTWF0aC5taW4oMSwgZGVmaWNpdCAqIChsZXZlbC5jYXJib25UYXhTdHJpY3QgPyAxLjggOiAxLjM1KSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZXhjZXNzID0gTWF0aC5tYXgoMCwgKGN1ciAtIG9wdCkgLyBvcHQpO1xuICAgIHJldHVybiBNYXRoLm1pbigxLCBleGNlc3MgKiAobGV2ZWwuY2FyYm9uVGF4U3RyaWN0ID8gMi42IDogMS45KSk7XG4gIH1cbn1cblxuLyoqXG4gKiBDb21wdXRlcyBDYXJib24gVGF4IHBlbmFsdHkgaW4gZG9sbGFycyAoJCkgYmFzZWQgb24gd2FzdGUgcmF0aW8uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQ2FyYm9uVGF4KGxldmVsOiBMZXZlbENvbmZpZywgd2FzdGVSYXRpbzogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKHdhc3RlUmF0aW8gPD0gMC4wMTUpIHJldHVybiAwO1xuICBjb25zdCBtdWx0aXBsaWVyID0gbGV2ZWwuY2FyYm9uVGF4U3RyaWN0ID8gNDIwIDogMjIwO1xuICByZXR1cm4gTWF0aC5yb3VuZChNYXRoLnBvdyh3YXN0ZVJhdGlvLCAxLjM1KSAqIG11bHRpcGxpZXIpO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFNjcnViVGltZSA9IDA7XG4gIHByaXZhdGUgd2FzQXRPcHRpbXVtID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnb3B0aW1hbF9mb2xkX2xhYl9tdXRlZCcsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vc3R1ZGlvX2JnbS5tcDMnIH0pXG4gICAgICAgIC50aGVuKChyZXMpID0+IHtcbiAgICAgICAgICBpZiAocmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJykpIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBHcmFjZWZ1bCBzaWxlbnQgZmFsbGJhY2sgaWYgYXVkaW8gZGVjb2RlIGZhaWxzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdHhBbmRPdXQoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICAvKipcbiAgICogUGl0Y2gtc2hpZnQgYXVkaW8gZmVlZGJhY2sgYXMgcGxheWVyIHNjcnVicyB0aGUgZGltZW5zaW9uIHNsaWRlcjpcbiAgICogVG9uZSBmcmVxdWVuY3kgZHJvcHMgbG93ZXIgYXMgbWF0ZXJpYWwgd2FzdGUgaW5jcmVhc2VzICg1NjAgSHogLT4gMTQ1IEh6KSxcbiAgICogYW5kIHJpbmdzIGEgcHVyZSBoYXJtb25pYyBjaGltZSB3aGVuIGhpdHRpbmcgdGhlIGV4YWN0IG9wdGltdW0gKGYnKHgpID0gMCkuXG4gICAqL1xuICBwdWJsaWMgcGxheVdhc3RlUGl0Y2hGZWVkYmFjayh3YXN0ZVJhdGlvOiBudW1iZXIsIGF0T3B0aW11bTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChhdE9wdGltdW0gJiYgIXRoaXMud2FzQXRPcHRpbXVtKSB7XG4gICAgICB0aGlzLndhc0F0T3B0aW11bSA9IHRydWU7XG4gICAgICB0aGlzLnBsYXlPcHRpbXVtQ2hpbWUoKTtcbiAgICAgIHRoaXMubGFzdFNjcnViVGltZSA9IG5vdztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKCFhdE9wdGltdW0pIHtcbiAgICAgIHRoaXMud2FzQXRPcHRpbXVtID0gZmFsc2U7XG4gICAgfVxuICAgIGlmIChub3cgLSB0aGlzLmxhc3RTY3J1YlRpbWUgPCA1NSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFNjcnViVGltZSA9IG5vdztcblxuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjbGFtcGVkV2FzdGUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB3YXN0ZVJhdGlvKSk7XG4gICAgLy8gSGlnaGVyIHdhc3RlIC0+IGxvd2VyIGZyZXF1ZW5jeSAoNTYwIEh6IGRvd24gdG8gMTQ1IEh6KVxuICAgIGNvbnN0IGZyZXEgPSA1NjAgLSBjbGFtcGVkV2FzdGUgKiA0MTU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gY2xhbXBlZFdhc3RlID4gMC41NSA/ICdzYXd0b290aCcgOiAndHJpYW5nbGUnO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoY2xhbXBlZFdhc3RlID4gMC41NSA/IDcyMCA6IDE4MDAsIHQpO1xuXG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCB0ICsgMC4wMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4wODUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMDk1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5T3B0aW11bUNoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs1ODcuMzMsIDg4MC4wXTsgLy8gRDUgKyBBNSBjcmlzcCBzdHVkaW8gbG9jayBjaGltZVxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQgKyBpZHggKiAwLjA0NSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpZHggKiAwLjA0NSk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgdCArIGlkeCAqIDAuMDQ1ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpZHggKiAwLjA0NSArIDAuMzQpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0ICsgaWR4ICogMC4wNDUpO1xuICAgICAgb3NjLnN0b3AodCArIGlkeCAqIDAuMDQ1ICsgMC4zNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzQwLCB0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCB0ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIHQpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4wNDUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydCh0KTtcbiAgICBvc2Muc3RvcCh0ICsgMC4wNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZvbGRXaG9vc2goZm9sZGluZ1VwOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4xNik7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gYnVmZmVyU2l6ZSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMi4wLCB0KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZvbGRpbmdVcCA/IDQyMCA6IDkwMCwgdCk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZvbGRpbmdVcCA/IDExMDAgOiAzNDAsIHQgKyAwLjE1KTtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCB0KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTYpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KHQpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb3JyZWN0KCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0ICsgaSAqIDAuMDYpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgaSAqIDAuMDYpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTUsIHQgKyBpICogMC4wNiArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgaSAqIDAuMDYgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCArIGkgKiAwLjA2KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBpICogMC4wNiArIDAuMjQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlXcm9uZygpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTUsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTQ1LCB0ICsgMC4xOCk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MDAsIHQpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIHQpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yKTtcbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydCh0KTtcbiAgICBvc2Muc3RvcCh0ICsgMC4yMSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNlcnRpZnlGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCBzdGFydCA9IHQgKyBpICogMC4wODU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHN0YXJ0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjQ4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjUpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgT3JiaXRDb250cm9scyB9IGZyb20gJ3RocmVlL2FkZG9ucy9jb250cm9scy9PcmJpdENvbnRyb2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzLmpzJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb1ZpZXdwb3J0M0Qge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHByaXZhdGUgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwcml2YXRlIGNhbWVyYTogVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmE7XG4gIHByaXZhdGUgY29udHJvbHM6IE9yYml0Q29udHJvbHM7XG5cbiAgLy8gU2hhcmVkIG1hdGVyaWFsc1xuICBwcml2YXRlIGNhcmRib2FyZE1hdDogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gIHByaXZhdGUgY2FyZGJvYXJkSW5uZXJNYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsO1xuICBwcml2YXRlIHdhc3RlQ3V0b3V0TWF0OiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbDtcbiAgcHJpdmF0ZSBtZXRhbE1hdDogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gIHByaXZhdGUgbWV0YWxSaW1NYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsO1xuICBwcml2YXRlIGxpcXVpZE1hdDogVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWw7XG4gIHByaXZhdGUgZXhjZXNzTWV0YWxNYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsO1xuICBwcml2YXRlIG9wdGltdW1HbG93TWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcblxuICAvLyBSb290IGdyb3Vwc1xuICBwcml2YXRlIGJveEdyb3VwOiBUSFJFRS5Hcm91cDtcbiAgcHJpdmF0ZSBjYW5Hcm91cDogVEhSRUUuR3JvdXA7XG4gIHByaXZhdGUgZnhHcm91cDogVEhSRUUuR3JvdXA7XG4gIHByaXZhdGUgY29udGFjdFNoYWRvdzogVEhSRUUuTWVzaDtcblxuICAvLyBCb3ggYXJ0aWN1bGF0ZWQgcGFydHNcbiAgcHJpdmF0ZSBib3hCYXNlOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGZsYXBOb3J0aFBpdm90OiBUSFJFRS5Hcm91cDtcbiAgcHJpdmF0ZSBmbGFwU291dGhQaXZvdDogVEhSRUUuR3JvdXA7XG4gIHByaXZhdGUgZmxhcEVhc3RQaXZvdDogVEhSRUUuR3JvdXA7XG4gIHByaXZhdGUgZmxhcFdlc3RQaXZvdDogVEhSRUUuR3JvdXA7XG4gIHByaXZhdGUgZmxhcE5vcnRoTWVzaDogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBmbGFwU291dGhNZXNoOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGZsYXBFYXN0TWVzaDogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBmbGFwV2VzdE1lc2g6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgd2FzdGVDb3JuZXJzOiBUSFJFRS5NZXNoW10gPSBbXTtcbiAgcHJpdmF0ZSBib3hPcHRpbXVtUmltOiBUSFJFRS5MaW5lU2VnbWVudHM7XG5cbiAgLy8gQ2FuIGFydGljdWxhdGVkIHBhcnRzXG4gIHByaXZhdGUgY2FuQm9keTogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBjYW5Ub3BSaW06IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgY2FuQm90dG9tUmltOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGNhbkxpZDogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBjYW5UYWI6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgY2FuTGlxdWlkOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGNhbkV4Y2Vzc1NoZWxsOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGNhbk9wdGltdW1SaW5nOiBUSFJFRS5NZXNoO1xuXG4gIC8vIENlbGVicmF0aW9uIGxhc2VyIHNjYW4gcmluZ1xuICBwcml2YXRlIHNjYW5SaW5nOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIHNjYW5Qcm9ncmVzcyA9IC0xO1xuXG4gIC8vIEFuaW1hdGlvbiBzdGF0ZVxuICBwcml2YXRlIHRhcmdldEZvbGRGYWN0b3IgPSAxOyAvLyAxID0gZm9sZGVkIDNELCAwID0gZmxhdCBzaGVldFxuICBwcml2YXRlIGN1cnJlbnRGb2xkRmFjdG9yID0gMTtcbiAgcHJpdmF0ZSBkaXNwbGF5UGFyYW0gPSAyLjA7XG4gIHByaXZhdGUgdGFyZ2V0UGFyYW0gPSAyLjA7XG4gIHByaXZhdGUgY3VycmVudExldmVsOiBMZXZlbENvbmZpZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnJlbnRXYXN0ZSA9IDA7XG4gIHByaXZhdGUgY3VycmVudEF0T3B0aW11bSA9IGZhbHNlO1xuICBwcml2YXRlIGlkbGVUaW1lID0gMDtcbiAgcHJpdmF0ZSBpc1RpdGxlTW9kZSA9IHRydWU7XG5cbiAgLy8gU2NhbGUgZmFjdG9yOiAxIHdvcmxkIHVuaXQgPSAxIGNtIChjYW1lcmEgc2l0cyBjb21mb3J0YWJseSBhcm91bmQgfjI0IHVuaXRzIGF3YXkpXG4gIHByaXZhdGUgcmVhZG9ubHkgdGhpY2tuZXNzID0gMC4xNjtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG5cbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoe1xuICAgICAgY2FudmFzLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpKTtcbiAgICB0aGlzLnJlbmRlcmVyLm91dHB1dENvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nID0gVEhSRUUuQUNFU0ZpbG1pY1RvbmVNYXBwaW5nO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmdFeHBvc3VyZSA9IDEuMDQ7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAudHlwZSA9IFRIUkVFLlBDRlNoYWRvd01hcDtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmQgPSBuZXcgVEhSRUUuQ29sb3IoJyNlNGVhZjAnKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2coJyNlNGVhZjAnLCAzOCwgOTIpO1xuXG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoMzgsIDE2IC8gOSwgMC4yLCAxNjApO1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldCgxNi41LCAxNC41LCAxOS41KTtcblxuICAgIHRoaXMuY29udHJvbHMgPSBuZXcgT3JiaXRDb250cm9scyh0aGlzLmNhbWVyYSwgY2FudmFzKTtcbiAgICB0aGlzLmNvbnRyb2xzLmVuYWJsZURhbXBpbmcgPSB0cnVlO1xuICAgIHRoaXMuY29udHJvbHMuZGFtcGluZ0ZhY3RvciA9IDAuMDc7XG4gICAgdGhpcy5jb250cm9scy5tYXhQb2xhckFuZ2xlID0gTWF0aC5QSSAqIDAuNDc7XG4gICAgdGhpcy5jb250cm9scy5taW5Qb2xhckFuZ2xlID0gMC4xNTtcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gMTA7XG4gICAgdGhpcy5jb250cm9scy5tYXhEaXN0YW5jZSA9IDQyO1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCgwLCAyLjIsIDApO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlUGFuID0gZmFsc2U7XG5cbiAgICAvLyBCdWlsZCBzdHVkaW8gUE1SRU0gZW52aXJvbm1lbnQgZm9yIGNyaXNwIGJydXNoZWQgYWx1bWludW0gcmVmbGVjdGlvbnNcbiAgICB0aGlzLmJ1aWxkU3R1ZGlvRW52aXJvbm1lbnQoKTtcbiAgICB0aGlzLmJ1aWxkTGlnaHRzKCk7XG4gICAgdGhpcy5idWlsZERyYWZ0aW5nVGFibGUoKTtcblxuICAgIC8vIExvYWQgUEJSIHRleHR1cmVzXG4gICAgY29uc3QgbG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcbiAgICBjb25zdCBjYXJkYm9hcmRUZXggPSBsb2FkZXIubG9hZCgnYXNzZXRzL3RleHR1cmVzL2NhcmRib2FyZF9hbGJlZG8uanBnJyk7XG4gICAgY2FyZGJvYXJkVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICBjYXJkYm9hcmRUZXgud3JhcFMgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICBjYXJkYm9hcmRUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICBjYXJkYm9hcmRUZXgucmVwZWF0LnNldCgyLCAyKTtcblxuICAgIGNvbnN0IG1ldGFsVGV4ID0gbG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy9tZXRhbF9hbGJlZG8uanBnJyk7XG4gICAgbWV0YWxUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIG1ldGFsVGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgbWV0YWxUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICBtZXRhbFRleC5yZXBlYXQuc2V0KDIsIDEpO1xuXG4gICAgdGhpcy5jYXJkYm9hcmRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBjYXJkYm9hcmRUZXgsXG4gICAgICBjb2xvcjogbmV3IFRIUkVFLkNvbG9yKCcjZDhiMDgzJyksXG4gICAgICByb3VnaG5lc3M6IDAuODQsXG4gICAgICBtZXRhbG5lc3M6IDAuMDIsXG4gICAgfSk7XG5cbiAgICB0aGlzLmNhcmRib2FyZElubmVyTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogY2FyZGJvYXJkVGV4LFxuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignI2M4OWM2YycpLFxuICAgICAgcm91Z2huZXNzOiAwLjg4LFxuICAgICAgbWV0YWxuZXNzOiAwLjAyLFxuICAgIH0pO1xuXG4gICAgdGhpcy53YXN0ZUN1dG91dE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogbmV3IFRIUkVFLkNvbG9yKCcjZTA0ODM2JyksXG4gICAgICBlbWlzc2l2ZTogbmV3IFRIUkVFLkNvbG9yKCcjYTMxYzEwJyksXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC4xOCxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC41MixcbiAgICAgIHJvdWdobmVzczogMC41NSxcbiAgICAgIG1ldGFsbmVzczogMC4wNSxcbiAgICB9KTtcblxuICAgIHRoaXMubWV0YWxNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBtZXRhbFRleCxcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoJyNkN2UxZWMnKSxcbiAgICAgIHJvdWdobmVzczogMC4yOCxcbiAgICAgIG1ldGFsbmVzczogMC44MixcbiAgICB9KTtcblxuICAgIHRoaXMubWV0YWxSaW1NYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignI2VlZjRmYScpLFxuICAgICAgcm91Z2huZXNzOiAwLjE4LFxuICAgICAgbWV0YWxuZXNzOiAwLjkyLFxuICAgIH0pO1xuXG4gICAgdGhpcy5saXF1aWRNYXQgPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignIzI1OTZmMycpLFxuICAgICAgZW1pc3NpdmU6IG5ldyBUSFJFRS5Db2xvcignIzBjNGE4YScpLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuMTgsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMzQsXG4gICAgICByb3VnaG5lc3M6IDAuMTIsXG4gICAgICBtZXRhbG5lc3M6IDAuMDUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIHRoaXMuZXhjZXNzTWV0YWxNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignI2UwNDgzNicpLFxuICAgICAgZW1pc3NpdmU6IG5ldyBUSFJFRS5Db2xvcignI2I1MjMxNicpLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuMjUsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMCxcbiAgICAgIHJvdWdobmVzczogMC40LFxuICAgICAgbWV0YWxuZXNzOiAwLjMsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIHdpcmVmcmFtZTogdHJ1ZSxcbiAgICB9KTtcblxuICAgIHRoaXMub3B0aW11bUdsb3dNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignIzBhOTM2NicpLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjAsXG4gICAgfSk7XG5cbiAgICAvLyBDb250YWN0IHNoYWRvdyBkZWNhbFxuICAgIHRoaXMuY29udGFjdFNoYWRvdyA9IHRoaXMuY3JlYXRlQ29udGFjdFNoYWRvdygpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuY29udGFjdFNoYWRvdyk7XG5cbiAgICAvLyBCdWlsZCBPcGVuLVRvcCBCb3ggUmlnXG4gICAgdGhpcy5ib3hHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIGNvbnN0IHVuaXRCb3hHZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkoMSwgMSwgMSk7XG5cbiAgICB0aGlzLmJveEJhc2UgPSBuZXcgVEhSRUUuTWVzaCh1bml0Qm94R2VvLCB0aGlzLmNhcmRib2FyZE1hdCk7XG4gICAgdGhpcy5ib3hCYXNlLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuYm94QmFzZS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLmJveEdyb3VwLmFkZCh0aGlzLmJveEJhc2UpO1xuXG4gICAgdGhpcy5mbGFwTm9ydGhQaXZvdCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIHRoaXMuZmxhcFNvdXRoUGl2b3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICB0aGlzLmZsYXBFYXN0UGl2b3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICB0aGlzLmZsYXBXZXN0UGl2b3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcblxuICAgIHRoaXMuZmxhcE5vcnRoTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHVuaXRCb3hHZW8sIHRoaXMuY2FyZGJvYXJkSW5uZXJNYXQpO1xuICAgIHRoaXMuZmxhcFNvdXRoTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHVuaXRCb3hHZW8sIHRoaXMuY2FyZGJvYXJkSW5uZXJNYXQpO1xuICAgIHRoaXMuZmxhcEVhc3RNZXNoID0gbmV3IFRIUkVFLk1lc2godW5pdEJveEdlbywgdGhpcy5jYXJkYm9hcmRNYXQpO1xuICAgIHRoaXMuZmxhcFdlc3RNZXNoID0gbmV3IFRIUkVFLk1lc2godW5pdEJveEdlbywgdGhpcy5jYXJkYm9hcmRNYXQpO1xuXG4gICAgZm9yIChjb25zdCBtIG9mIFt0aGlzLmZsYXBOb3J0aE1lc2gsIHRoaXMuZmxhcFNvdXRoTWVzaCwgdGhpcy5mbGFwRWFzdE1lc2gsIHRoaXMuZmxhcFdlc3RNZXNoXSkge1xuICAgICAgbS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIG0ucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgfVxuXG4gICAgdGhpcy5mbGFwTm9ydGhQaXZvdC5hZGQodGhpcy5mbGFwTm9ydGhNZXNoKTtcbiAgICB0aGlzLmZsYXBTb3V0aFBpdm90LmFkZCh0aGlzLmZsYXBTb3V0aE1lc2gpO1xuICAgIHRoaXMuZmxhcEVhc3RQaXZvdC5hZGQodGhpcy5mbGFwRWFzdE1lc2gpO1xuICAgIHRoaXMuZmxhcFdlc3RQaXZvdC5hZGQodGhpcy5mbGFwV2VzdE1lc2gpO1xuXG4gICAgdGhpcy5ib3hHcm91cC5hZGQodGhpcy5mbGFwTm9ydGhQaXZvdCwgdGhpcy5mbGFwU291dGhQaXZvdCwgdGhpcy5mbGFwRWFzdFBpdm90LCB0aGlzLmZsYXBXZXN0UGl2b3QpO1xuXG4gICAgLy8gNCBXYXN0ZSBjb3JuZXIgY3V0b3V0c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCB3TWVzaCA9IG5ldyBUSFJFRS5NZXNoKHVuaXRCb3hHZW8sIHRoaXMud2FzdGVDdXRvdXRNYXQpO1xuICAgICAgd01lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB0aGlzLndhc3RlQ29ybmVycy5wdXNoKHdNZXNoKTtcbiAgICAgIHRoaXMuYm94R3JvdXAuYWRkKHdNZXNoKTtcbiAgICB9XG5cbiAgICAvLyBPcHRpbXVtIGVtZXJhbGQgd2lyZWZyYW1lIG91dGxpbmUgZm9yIGJveFxuICAgIGNvbnN0IGVkZ2VzR2VvID0gbmV3IFRIUkVFLkVkZ2VzR2VvbWV0cnkodW5pdEJveEdlbyk7XG4gICAgdGhpcy5ib3hPcHRpbXVtUmltID0gbmV3IFRIUkVFLkxpbmVTZWdtZW50cyhcbiAgICAgIGVkZ2VzR2VvLFxuICAgICAgbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHsgY29sb3I6ICcjMGE5MzY2JywgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDAgfSlcbiAgICApO1xuICAgIHRoaXMuYm94R3JvdXAuYWRkKHRoaXMuYm94T3B0aW11bVJpbSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5ib3hHcm91cCk7XG5cbiAgICAvLyBCdWlsZCBDeWxpbmRyaWNhbCBDYW4gUmlnXG4gICAgdGhpcy5jYW5Hcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIGNvbnN0IGN5bEdlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDEsIDEsIDEsIDQ4LCAxLCB0cnVlKTtcbiAgICB0aGlzLmNhbkJvZHkgPSBuZXcgVEhSRUUuTWVzaChjeWxHZW8sIHRoaXMubWV0YWxNYXQpO1xuICAgIHRoaXMuY2FuQm9keS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLmNhbkJvZHkucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5jYW5Hcm91cC5hZGQodGhpcy5jYW5Cb2R5KTtcblxuICAgIGNvbnN0IGxpZEdlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDEsIDEsIDAuMTQsIDQ4KTtcbiAgICB0aGlzLmNhbkxpZCA9IG5ldyBUSFJFRS5NZXNoKGxpZEdlbywgdGhpcy5tZXRhbFJpbU1hdCk7XG4gICAgdGhpcy5jYW5MaWQuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5jYW5MaWQucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5jYW5Hcm91cC5hZGQodGhpcy5jYW5MaWQpO1xuXG4gICAgY29uc3QgcmltR2VvID0gbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMSwgMC4wOCwgMTQsIDQ4KTtcbiAgICByaW1HZW8ucm90YXRlWChNYXRoLlBJIC8gMik7XG4gICAgdGhpcy5jYW5Ub3BSaW0gPSBuZXcgVEhSRUUuTWVzaChyaW1HZW8sIHRoaXMubWV0YWxSaW1NYXQpO1xuICAgIHRoaXMuY2FuQm90dG9tUmltID0gbmV3IFRIUkVFLk1lc2gocmltR2VvLCB0aGlzLm1ldGFsUmltTWF0KTtcbiAgICB0aGlzLmNhbkdyb3VwLmFkZCh0aGlzLmNhblRvcFJpbSwgdGhpcy5jYW5Cb3R0b21SaW0pO1xuXG4gICAgY29uc3QgdGFiR2VvID0gbmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuNjUsIDAuMDgsIDAuMzUpO1xuICAgIHRoaXMuY2FuVGFiID0gbmV3IFRIUkVFLk1lc2godGFiR2VvLCB0aGlzLm1ldGFsUmltTWF0KTtcbiAgICB0aGlzLmNhbkdyb3VwLmFkZCh0aGlzLmNhblRhYik7XG5cbiAgICBjb25zdCBsaXFHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjk1LCAwLjk1LCAwLjk2LCAzNik7XG4gICAgdGhpcy5jYW5MaXF1aWQgPSBuZXcgVEhSRUUuTWVzaChsaXFHZW8sIHRoaXMubGlxdWlkTWF0KTtcbiAgICB0aGlzLmNhbkdyb3VwLmFkZCh0aGlzLmNhbkxpcXVpZCk7XG5cbiAgICBjb25zdCBleGNlc3NHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgxLjA2LCAxLjA2LCAxLjAyLCAyNCwgMywgdHJ1ZSk7XG4gICAgdGhpcy5jYW5FeGNlc3NTaGVsbCA9IG5ldyBUSFJFRS5NZXNoKGV4Y2Vzc0dlbywgdGhpcy5leGNlc3NNZXRhbE1hdCk7XG4gICAgdGhpcy5jYW5Hcm91cC5hZGQodGhpcy5jYW5FeGNlc3NTaGVsbCk7XG5cbiAgICBjb25zdCBvcHRSaW5nR2VvID0gbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMS4wNSwgMC4wNiwgMTIsIDQ4KTtcbiAgICBvcHRSaW5nR2VvLnJvdGF0ZVgoTWF0aC5QSSAvIDIpO1xuICAgIHRoaXMuY2FuT3B0aW11bVJpbmcgPSBuZXcgVEhSRUUuTWVzaChvcHRSaW5nR2VvLCB0aGlzLm9wdGltdW1HbG93TWF0KTtcbiAgICB0aGlzLmNhbkdyb3VwLmFkZCh0aGlzLmNhbk9wdGltdW1SaW5nKTtcblxuICAgIHRoaXMuY2FuR3JvdXAudmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuY2FuR3JvdXApO1xuXG4gICAgLy8gQ2VsZWJyYXRpb24gc2NhbiByaW5nXG4gICAgdGhpcy5meEdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgY29uc3Qgc2NhbkdlbyA9IG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDYuNSwgMC4wOSwgMTIsIDY0KTtcbiAgICBzY2FuR2VvLnJvdGF0ZVgoTWF0aC5QSSAvIDIpO1xuICAgIHRoaXMuc2NhblJpbmcgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIHNjYW5HZW8sXG4gICAgICBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogJyMxMGI5ODEnLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMCB9KVxuICAgICk7XG4gICAgdGhpcy5meEdyb3VwLmFkZCh0aGlzLnNjYW5SaW5nKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmZ4R3JvdXApO1xuXG4gICAgLy8gV2ViR0wgY29udGV4dCBsb3NzIHNhZmV0eVxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3R1ZGlvRW52aXJvbm1lbnQoKTogdm9pZCB7XG4gICAgY29uc3QgcG1yZW0gPSBuZXcgVEhSRUUuUE1SRU1HZW5lcmF0b3IodGhpcy5yZW5kZXJlcik7XG4gICAgY29uc3QgZW52U2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICBlbnZTY2VuZS5iYWNrZ3JvdW5kID0gbmV3IFRIUkVFLkNvbG9yKCcjZGZlN2YwJyk7XG5cbiAgICAvLyBTb2Z0Ym94IHN0dWRpbyBsaWdodCBwYW5lbHMgZm9yIGNyaXNwIG1ldGFsbGljIHNwZWN1bGFyIGJhbmRzXG4gICAgY29uc3QgcGFuZWxNYXQxID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6ICcjZmZmZmZmJyB9KTtcbiAgICBjb25zdCBwYW5lbDEgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgxNCwgMTQpLCBwYW5lbE1hdDEpO1xuICAgIHBhbmVsMS5wb3NpdGlvbi5zZXQoMTAsIDEyLCA4KTtcbiAgICBwYW5lbDEubG9va0F0KDAsIDAsIDApO1xuICAgIGVudlNjZW5lLmFkZChwYW5lbDEpO1xuXG4gICAgY29uc3QgcGFuZWxNYXQyID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6ICcjYzRkY2ZmJyB9KTtcbiAgICBjb25zdCBwYW5lbDIgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgxNiwgMTApLCBwYW5lbE1hdDIpO1xuICAgIHBhbmVsMi5wb3NpdGlvbi5zZXQoLTEyLCA4LCAtNik7XG4gICAgcGFuZWwyLmxvb2tBdCgwLCAwLCAwKTtcbiAgICBlbnZTY2VuZS5hZGQocGFuZWwyKTtcblxuICAgIGNvbnN0IHBhbmVsTWF0MyA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnI2ZmZThjYycgfSk7XG4gICAgY29uc3QgcGFuZWwzID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMTIsIDgpLCBwYW5lbE1hdDMpO1xuICAgIHBhbmVsMy5wb3NpdGlvbi5zZXQoMCwgNCwgLTE0KTtcbiAgICBwYW5lbDMubG9va0F0KDAsIDAsIDApO1xuICAgIGVudlNjZW5lLmFkZChwYW5lbDMpO1xuXG4gICAgY29uc3QgZW52UlQgPSBwbXJlbS5mcm9tU2NlbmUoZW52U2NlbmUsIDAuMDQpO1xuICAgIHRoaXMuc2NlbmUuZW52aXJvbm1lbnQgPSBlbnZSVC50ZXh0dXJlO1xuICAgIHRoaXMuc2NlbmUuZW52aXJvbm1lbnRJbnRlbnNpdHkgPSAwLjcyO1xuICAgIHBtcmVtLmRpc3Bvc2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRMaWdodHMoKTogdm9pZCB7XG4gICAgY29uc3QgaGVtaSA9IG5ldyBUSFJFRS5IZW1pc3BoZXJlTGlnaHQoJyNmNWY5ZmYnLCAnI2I5YzZkNCcsIDEuMzUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGhlbWkpO1xuXG4gICAgY29uc3Qga2V5ID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoJyNmZmY4ZWYnLCAyLjI1KTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDE0LCAyMiwgMTYpO1xuICAgIGtleS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBrZXkuc2hhZG93Lm1hcFNpemUuc2V0KDEwMjQsIDEwMjQpO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLm5lYXIgPSA0O1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLmZhciA9IDU1O1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLmxlZnQgPSAtMTY7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEucmlnaHQgPSAxNjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS50b3AgPSAxNjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5ib3R0b20gPSAtMTY7XG4gICAga2V5LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZChrZXkpO1xuXG4gICAgY29uc3QgcmltID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoJyNiNWQ0ZmYnLCAwLjc1KTtcbiAgICByaW0ucG9zaXRpb24uc2V0KC0xNCwgMTAsIC0xNCk7XG4gICAgdGhpcy5zY2VuZS5hZGQocmltKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREcmFmdGluZ1RhYmxlKCk6IHZvaWQge1xuICAgIC8vIFByb2NlZHVyYWwgY3Jpc3AgYXJjaGl0ZWN0dXJhbCBibHVlcHJpbnQgZHJhZnRpbmcgbWF0XG4gICAgY29uc3Qgc2l6ZSA9IDEwMjQ7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSBzaXplO1xuICAgIGMuaGVpZ2h0ID0gc2l6ZTtcbiAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoJzJkJykhO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTZlY2YyJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgc2l6ZSwgc2l6ZSk7XG5cbiAgICAvLyBNaW5vciBncmlkIChldmVyeSAzMnB4KVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgMTU2LCAxODQsIDAuMjQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzaXplOyBpICs9IDMyKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGksIDApO1xuICAgICAgY3R4LmxpbmVUbyhpLCBzaXplKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgaSk7XG4gICAgICBjdHgubGluZVRvKHNpemUsIGkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIE1ham9yIGdyaWQgKGV2ZXJ5IDEyOHB4KVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcyLCAxMDksIDE1MCwgMC4zNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2l6ZTsgaSArPSAxMjgpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oaSwgMCk7XG4gICAgICBjdHgubGluZVRvKGksIHNpemUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBpKTtcbiAgICAgIGN0eC5saW5lVG8oc2l6ZSwgaSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGRyYWZ0aW5nIGNlbnRlciBjcm9zc2hhaXJzICYgcHJvdHJhY3RvciBjaXJjbGVzXG4gICAgY29uc3QgaGFsZiA9IHNpemUgLyAyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI3LCA5OCwgMjE2LCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoaGFsZiwgaGFsZiwgMjEwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGhhbGYsIGhhbGYsIDM0MCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IHRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGMpO1xuICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGV4LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGV4LnJlcGVhdC5zZXQoMywgMyk7XG4gICAgdGV4LmFuaXNvdHJvcHkgPSA0O1xuXG4gICAgY29uc3QgcGxhbmUgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDExMCwgMTEwKSxcbiAgICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIG1hcDogdGV4LFxuICAgICAgICByb3VnaG5lc3M6IDAuOTIsXG4gICAgICAgIG1ldGFsbmVzczogMC4wMixcbiAgICAgIH0pXG4gICAgKTtcbiAgICBwbGFuZS5yb3RhdGlvbi54ID0gLU1hdGguUEkgLyAyO1xuICAgIHBsYW5lLnBvc2l0aW9uLnkgPSAwO1xuICAgIHBsYW5lLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHBsYW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29udGFjdFNoYWRvdygpOiBUSFJFRS5NZXNoIHtcbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgxLCAxKTtcbiAgICBnZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5TaGFkZXJNYXRlcmlhbCh7XG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgcG9seWdvbk9mZnNldDogdHJ1ZSxcbiAgICAgIHBvbHlnb25PZmZzZXRGYWN0b3I6IC0xLFxuICAgICAgdW5pZm9ybXM6IHsgdU9wYWNpdHk6IHsgdmFsdWU6IDAuMzIgfSB9LFxuICAgICAgdmVydGV4U2hhZGVyOiBgXG4gICAgICAgIHZhcnlpbmcgdmVjMiB2VXY7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICB2VXYgPSB1djtcbiAgICAgICAgICBnbF9Qb3NpdGlvbiA9IHByb2plY3Rpb25NYXRyaXggKiBtb2RlbFZpZXdNYXRyaXggKiB2ZWM0KHBvc2l0aW9uLCAxLjApO1xuICAgICAgICB9XG4gICAgICBgLFxuICAgICAgZnJhZ21lbnRTaGFkZXI6IGBcbiAgICAgICAgdW5pZm9ybSBmbG9hdCB1T3BhY2l0eTtcbiAgICAgICAgdmFyeWluZyB2ZWMyIHZVdjtcbiAgICAgICAgdm9pZCBtYWluKCkge1xuICAgICAgICAgIGZsb2F0IGQgPSBsZW5ndGgodlV2IC0gMC41KSAqIDIuMDtcbiAgICAgICAgICBmbG9hdCBhbHBoYSA9ICgxLjAgLSBzbW9vdGhzdGVwKDAuMTgsIDEuMCwgZCkpICogdU9wYWNpdHk7XG4gICAgICAgICAgZ2xfRnJhZ0NvbG9yID0gdmVjNCgwLjA2LCAwLjExLCAwLjE4LCBhbHBoYSk7XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgfSk7XG4gICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTtcbiAgICBtZXNoLnBvc2l0aW9uLnkgPSAwLjAyO1xuICAgIHJldHVybiBtZXNoO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlTW9kZShpc1RpdGxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1RpdGxlTW9kZSA9IGlzVGl0bGU7XG4gIH1cblxuICBwdWJsaWMgc2V0Rm9sZGVkKGZvbGRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0Rm9sZEZhY3RvciA9IGZvbGRlZCA/IDEgOiAwO1xuICB9XG5cbiAgcHVibGljIHJlc2V0Q2FtZXJhKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbD8ucGFja2FnZVR5cGUgPT09ICdjYW4nKSB7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoMTQuNSwgMTEuNSwgMTYuNSk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMCwgNC4wLCAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KDE2LjUsIDE0LjUsIDE5LjUpO1xuICAgICAgdGhpcy5jb250cm9scy50YXJnZXQuc2V0KDAsIDIuMCwgMCk7XG4gICAgfVxuICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNlcnRpZnlQdWxzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjYW5Qcm9ncmVzcyA9IDA7XG4gIH1cblxuICBwdWJsaWMgc3luY0xldmVsQW5kUGFyYW0oXG4gICAgbGV2ZWw6IExldmVsQ29uZmlnLFxuICAgIHBhcmFtVmFsOiBudW1iZXIsXG4gICAgd2FzdGVSYXRpbzogbnVtYmVyLFxuICAgIGF0T3B0aW11bTogYm9vbGVhbixcbiAgICBzbmFwSW1tZWRpYXRlID0gZmFsc2VcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWxDaGFuZ2VkID0gIXRoaXMuY3VycmVudExldmVsIHx8IHRoaXMuY3VycmVudExldmVsLmlkICE9PSBsZXZlbC5pZDtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbCA9IGxldmVsO1xuICAgIHRoaXMudGFyZ2V0UGFyYW0gPSBwYXJhbVZhbDtcbiAgICB0aGlzLmN1cnJlbnRXYXN0ZSA9IHdhc3RlUmF0aW87XG4gICAgdGhpcy5jdXJyZW50QXRPcHRpbXVtID0gYXRPcHRpbXVtO1xuXG4gICAgaWYgKGxldmVsQ2hhbmdlZCB8fCBzbmFwSW1tZWRpYXRlKSB7XG4gICAgICB0aGlzLmRpc3BsYXlQYXJhbSA9IHBhcmFtVmFsO1xuICAgICAgdGhpcy5ib3hHcm91cC52aXNpYmxlID0gbGV2ZWwucGFja2FnZVR5cGUgPT09ICdib3gnO1xuICAgICAgdGhpcy5jYW5Hcm91cC52aXNpYmxlID0gbGV2ZWwucGFja2FnZVR5cGUgPT09ICdjYW4nO1xuICAgICAgaWYgKGxldmVsQ2hhbmdlZCkge1xuICAgICAgICB0aGlzLnJlc2V0Q2FtZXJhKCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYXBwbHlHZW9tZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUdlb21ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgaWYgKCFsZXZlbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcCA9IHRoaXMuZGlzcGxheVBhcmFtO1xuXG4gICAgaWYgKGxldmVsLnBhY2thZ2VUeXBlID09PSAnYm94Jykge1xuICAgICAgY29uc3QgTCA9IGxldmVsLnNoZWV0TCA/PyAxMjtcbiAgICAgIGNvbnN0IFcgPSBsZXZlbC5zaGVldFcgPz8gMTI7XG4gICAgICBjb25zdCB4ID0gTWF0aC5tYXgoMC4xNSwgTWF0aC5taW4oTWF0aC5taW4oTCwgVykgLyAyIC0gMC4xNSwgcCkpO1xuICAgICAgY29uc3QgYmFzZUwgPSBMIC0gMiAqIHg7XG4gICAgICBjb25zdCBiYXNlVyA9IFcgLSAyICogeDtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnRoaWNrbmVzcztcblxuICAgICAgLy8gQmFzZSBwYW5lbCBzaXRzIGNsZWFubHkgb24geSA9IHQvMlxuICAgICAgdGhpcy5ib3hCYXNlLnNjYWxlLnNldChiYXNlTCwgdCwgYmFzZVcpO1xuICAgICAgdGhpcy5ib3hCYXNlLnBvc2l0aW9uLnNldCgwLCB0IC8gMiwgMCk7XG5cbiAgICAgIC8vIEZvbGQgYW5nbGU6IDAgPSBmbGF0IHNoZWV0LCBQSS8yID0gdmVydGljYWwgOTAtZGVnIGZvbGRlZCB3YWxsc1xuICAgICAgY29uc3QgZm9sZEFuZ2xlID0gdGhpcy5jdXJyZW50Rm9sZEZhY3RvciAqIChNYXRoLlBJIC8gMik7XG5cbiAgICAgIC8vIE5vcnRoIGZsYXAgKC1aIGVkZ2UpXG4gICAgICB0aGlzLmZsYXBOb3J0aFBpdm90LnBvc2l0aW9uLnNldCgwLCB0IC8gMiwgLWJhc2VXIC8gMik7XG4gICAgICB0aGlzLmZsYXBOb3J0aFBpdm90LnJvdGF0aW9uLnNldChmb2xkQW5nbGUsIDAsIDApO1xuICAgICAgdGhpcy5mbGFwTm9ydGhNZXNoLnNjYWxlLnNldChiYXNlTCwgdCwgeCk7XG4gICAgICB0aGlzLmZsYXBOb3J0aE1lc2gucG9zaXRpb24uc2V0KDAsIDAsIC14IC8gMik7XG5cbiAgICAgIC8vIFNvdXRoIGZsYXAgKCtaIGVkZ2UpXG4gICAgICB0aGlzLmZsYXBTb3V0aFBpdm90LnBvc2l0aW9uLnNldCgwLCB0IC8gMiwgYmFzZVcgLyAyKTtcbiAgICAgIHRoaXMuZmxhcFNvdXRoUGl2b3Qucm90YXRpb24uc2V0KC1mb2xkQW5nbGUsIDAsIDApO1xuICAgICAgdGhpcy5mbGFwU291dGhNZXNoLnNjYWxlLnNldChiYXNlTCwgdCwgeCk7XG4gICAgICB0aGlzLmZsYXBTb3V0aE1lc2gucG9zaXRpb24uc2V0KDAsIDAsIHggLyAyKTtcblxuICAgICAgLy8gRWFzdCBmbGFwICgrWCBlZGdlKVxuICAgICAgdGhpcy5mbGFwRWFzdFBpdm90LnBvc2l0aW9uLnNldChiYXNlTCAvIDIsIHQgLyAyLCAwKTtcbiAgICAgIHRoaXMuZmxhcEVhc3RQaXZvdC5yb3RhdGlvbi5zZXQoMCwgMCwgZm9sZEFuZ2xlKTtcbiAgICAgIHRoaXMuZmxhcEVhc3RNZXNoLnNjYWxlLnNldCh4LCB0LCBiYXNlVyk7XG4gICAgICB0aGlzLmZsYXBFYXN0TWVzaC5wb3NpdGlvbi5zZXQoeCAvIDIsIDAsIDApO1xuXG4gICAgICAvLyBXZXN0IGZsYXAgKC1YIGVkZ2UpXG4gICAgICB0aGlzLmZsYXBXZXN0UGl2b3QucG9zaXRpb24uc2V0KC1iYXNlTCAvIDIsIHQgLyAyLCAwKTtcbiAgICAgIHRoaXMuZmxhcFdlc3RQaXZvdC5yb3RhdGlvbi5zZXQoMCwgMCwgLWZvbGRBbmdsZSk7XG4gICAgICB0aGlzLmZsYXBXZXN0TWVzaC5zY2FsZS5zZXQoeCwgdCwgYmFzZVcpO1xuICAgICAgdGhpcy5mbGFwV2VzdE1lc2gucG9zaXRpb24uc2V0KC14IC8gMiwgMCwgMCk7XG5cbiAgICAgIC8vIDQgV2FzdGUgY29ybmVyIGN1dG91dHMgKHggYnkgeCk6IGRyaWZ0IHNsaWdodGx5IG91dHdhcmQgd2hlbiBmb2xkZWQgc28gd2FzdGUgaXMgdmlzdWFsbHkgY2xlYXJcbiAgICAgIGNvbnN0IGRyaWZ0ID0gdGhpcy5jdXJyZW50Rm9sZEZhY3RvciAqIDAuODU7XG4gICAgICBjb25zdCBjb3JuZXJDb29yZHM6IFtudW1iZXIsIG51bWJlcl1bXSA9IFtcbiAgICAgICAgWzEsIDFdLFxuICAgICAgICBbMSwgLTFdLFxuICAgICAgICBbLTEsIDFdLFxuICAgICAgICBbLTEsIC0xXSxcbiAgICAgIF07XG4gICAgICB0aGlzLndhc3RlQ29ybmVycy5mb3JFYWNoKChtZXNoLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgW3N4LCBzel0gPSBjb3JuZXJDb29yZHNbaWR4XTtcbiAgICAgICAgbWVzaC5zY2FsZS5zZXQoeCwgdCAqIDAuNzIsIHgpO1xuICAgICAgICBtZXNoLnBvc2l0aW9uLnNldChcbiAgICAgICAgICBzeCAqIChiYXNlTCAvIDIgKyB4IC8gMiArIGRyaWZ0KSxcbiAgICAgICAgICB0ICogMC4zNixcbiAgICAgICAgICBzeiAqIChiYXNlVyAvIDIgKyB4IC8gMiArIGRyaWZ0KVxuICAgICAgICApO1xuICAgICAgfSk7XG5cbiAgICAgIC8vIFdhc3RlIGN1dG91dCBlbWlzc2l2ZSBpbnRlbnNpdHkgcmVhY3RzIHRvIENhcmJvbiBUYXggd2FzdGVcbiAgICAgIHRoaXMud2FzdGVDdXRvdXRNYXQuZW1pc3NpdmVJbnRlbnNpdHkgPSAwLjEyICsgdGhpcy5jdXJyZW50V2FzdGUgKiAwLjY1O1xuICAgICAgdGhpcy53YXN0ZUN1dG91dE1hdC5vcGFjaXR5ID0gMC4zMiArIHRoaXMuY3VycmVudFdhc3RlICogMC40NTtcblxuICAgICAgLy8gT3B0aW11bSBlbWVyYWxkIG91dGxpbmVcbiAgICAgIGNvbnN0IHJpbU1hdCA9IHRoaXMuYm94T3B0aW11bVJpbS5tYXRlcmlhbCBhcyBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbDtcbiAgICAgIHJpbU1hdC5vcGFjaXR5ID0gdGhpcy5jdXJyZW50QXRPcHRpbXVtICYmIHRoaXMuY3VycmVudEZvbGRGYWN0b3IgPiAwLjggPyAwLjkgOiAwLjA7XG4gICAgICB0aGlzLmJveE9wdGltdW1SaW0uc2NhbGUuc2V0KGJhc2VMICsgMC4xMiwgeCArIDAuMTIsIGJhc2VXICsgMC4xMik7XG4gICAgICB0aGlzLmJveE9wdGltdW1SaW0ucG9zaXRpb24uc2V0KDAsIHggLyAyICsgdCAvIDIsIDApO1xuXG4gICAgICAvLyBDb250YWN0IHNoYWRvdyBzY2FsZVxuICAgICAgY29uc3Qgc2hhZG93U3BhbiA9IE1hdGgubWF4KEwsIFcpICogKDEuMjggLSB0aGlzLmN1cnJlbnRGb2xkRmFjdG9yICogMC4xOCk7XG4gICAgICB0aGlzLmNvbnRhY3RTaGFkb3cuc2NhbGUuc2V0KHNoYWRvd1NwYW4sIDEsIHNoYWRvd1NwYW4pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDeWxpbmRyaWNhbCBDYW5cbiAgICAgIGNvbnN0IFYgPSBsZXZlbC50YXJnZXRWb2x1bWUgPz8gNTAwO1xuICAgICAgY29uc3QgciA9IE1hdGgubWF4KDEuMiwgTWF0aC5taW4oMTEsIHApKTtcbiAgICAgIGNvbnN0IGggPSBNYXRoLm1pbigyNiwgViAvIChNYXRoLlBJICogciAqIHIpKTtcblxuICAgICAgLy8gU2NhbGUgc2xpZ2h0bHkgc28gMTAwMGNtXHUwMEIzIGZpdHMgY29tZm9ydGFibHkgaW4gdmlld3BvcnRcbiAgICAgIGNvbnN0IHMgPSBWID49IDkwMCA/IDAuNzggOiAwLjkyO1xuICAgICAgY29uc3Qgc3IgPSByICogcztcbiAgICAgIGNvbnN0IHNoID0gaCAqIHM7XG5cbiAgICAgIHRoaXMuY2FuQm9keS5zY2FsZS5zZXQoc3IsIHNoLCBzcik7XG4gICAgICB0aGlzLmNhbkJvZHkucG9zaXRpb24uc2V0KDAsIHNoIC8gMiwgMCk7XG5cbiAgICAgIHRoaXMuY2FuTGlkLnNjYWxlLnNldChzciAqIDAuOTgsIDEsIHNyICogMC45OCk7XG4gICAgICB0aGlzLmNhbkxpZC5wb3NpdGlvbi5zZXQoMCwgc2ggLSAwLjA3LCAwKTtcblxuICAgICAgdGhpcy5jYW5Ub3BSaW0uc2NhbGUuc2V0KHNyLCAxLCBzcik7XG4gICAgICB0aGlzLmNhblRvcFJpbS5wb3NpdGlvbi5zZXQoMCwgc2gsIDApO1xuXG4gICAgICB0aGlzLmNhbkJvdHRvbVJpbS5zY2FsZS5zZXQoc3IsIDEsIHNyKTtcbiAgICAgIHRoaXMuY2FuQm90dG9tUmltLnBvc2l0aW9uLnNldCgwLCAwLjA4LCAwKTtcblxuICAgICAgdGhpcy5jYW5UYWIucG9zaXRpb24uc2V0KDAsIHNoICsgMC4wNiwgc3IgKiAwLjI1KTtcbiAgICAgIHRoaXMuY2FuVGFiLnNjYWxlLnNldChNYXRoLm1pbigxLjMsIHNyICogMC4zNSksIDEsIE1hdGgubWluKDEuMywgc3IgKiAwLjM1KSk7XG5cbiAgICAgIC8vIElubmVyIHRyYW5zbHVjZW50IGxpcXVpZCB2b2x1bWUgY29yZSAoc2hvd3MgZml4ZWQgdGFyZ2V0IHZvbHVtZSEpXG4gICAgICB0aGlzLmNhbkxpcXVpZC5zY2FsZS5zZXQoc3IgKiAwLjkyLCBzaCAqIDAuOTQsIHNyICogMC45Mik7XG4gICAgICB0aGlzLmNhbkxpcXVpZC5wb3NpdGlvbi5zZXQoMCwgc2ggLyAyLCAwKTtcblxuICAgICAgLy8gRXhjZXNzIG1ldGFsIHdhc3RlIGdob3N0IHNoZWxsXG4gICAgICB0aGlzLmNhbkV4Y2Vzc1NoZWxsLnNjYWxlLnNldChzciAqIDEuMDYsIHNoICogMS4wMSwgc3IgKiAxLjA2KTtcbiAgICAgIHRoaXMuY2FuRXhjZXNzU2hlbGwucG9zaXRpb24uc2V0KDAsIHNoIC8gMiwgMCk7XG4gICAgICB0aGlzLmV4Y2Vzc01ldGFsTWF0Lm9wYWNpdHkgPSB0aGlzLmN1cnJlbnRXYXN0ZSA+IDAuMDggPyBNYXRoLm1pbigwLjQ1LCB0aGlzLmN1cnJlbnRXYXN0ZSAqIDAuNTUpIDogMDtcblxuICAgICAgLy8gT3B0aW11bSBlbWVyYWxkIHJpbmdcbiAgICAgIHRoaXMuY2FuT3B0aW11bVJpbmcuc2NhbGUuc2V0KHNyICogMS4wNCwgMSwgc3IgKiAxLjA0KTtcbiAgICAgIHRoaXMuY2FuT3B0aW11bVJpbmcucG9zaXRpb24uc2V0KDAsIHNoIC8gMiwgMCk7XG4gICAgICB0aGlzLm9wdGltdW1HbG93TWF0Lm9wYWNpdHkgPSB0aGlzLmN1cnJlbnRBdE9wdGltdW0gPyAwLjg1IDogMC4wO1xuXG4gICAgICAvLyBDb250YWN0IHNoYWRvdyBzY2FsZVxuICAgICAgY29uc3Qgc2hhZG93U3BhbiA9IHNyICogMy4xO1xuICAgICAgdGhpcy5jb250YWN0U2hhZG93LnNjYWxlLnNldChzaGFkb3dTcGFuLCAxLCBzaGFkb3dTcGFuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMuaWRsZVRpbWUgKz0gc2FmZUR0O1xuXG4gICAgLy8gU21vb3RobHkgaW50ZXJwb2xhdGUgZm9sZCBmYWN0b3IgJiBtb3JwaCBwYXJhbWV0ZXJcbiAgICBjb25zdCBmb2xkRGlmZiA9IHRoaXMudGFyZ2V0Rm9sZEZhY3RvciAtIHRoaXMuY3VycmVudEZvbGRGYWN0b3I7XG4gICAgaWYgKE1hdGguYWJzKGZvbGREaWZmKSA+IDAuMDAxKSB7XG4gICAgICB0aGlzLmN1cnJlbnRGb2xkRmFjdG9yICs9IGZvbGREaWZmICogTWF0aC5taW4oMSwgc2FmZUR0ICogOSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY3VycmVudEZvbGRGYWN0b3IgPSB0aGlzLnRhcmdldEZvbGRGYWN0b3I7XG4gICAgfVxuXG4gICAgY29uc3QgcGFyYW1EaWZmID0gdGhpcy50YXJnZXRQYXJhbSAtIHRoaXMuZGlzcGxheVBhcmFtO1xuICAgIGlmIChNYXRoLmFicyhwYXJhbURpZmYpID4gMC4wMDA1KSB7XG4gICAgICB0aGlzLmRpc3BsYXlQYXJhbSArPSBwYXJhbURpZmYgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiAxNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGlzcGxheVBhcmFtID0gdGhpcy50YXJnZXRQYXJhbTtcbiAgICB9XG5cbiAgICB0aGlzLmFwcGx5R2VvbWV0cnkoKTtcblxuICAgIC8vIEdlbnRsZSB0dXJudGFibGUgcm90YXRpb24gb24gdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuaXNUaXRsZU1vZGUpIHtcbiAgICAgIHRoaXMuYm94R3JvdXAucm90YXRpb24ueSA9IHRoaXMuaWRsZVRpbWUgKiAwLjMyO1xuICAgICAgdGhpcy5jYW5Hcm91cC5yb3RhdGlvbi55ID0gdGhpcy5pZGxlVGltZSAqIDAuMzI7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNtb290aGx5IHJldHVybiByb3RhdGlvbiB0b3dhcmQgMCBvciBsZXQgT3JiaXRDb250cm9scyBoYW5kbGUgdmlld2luZ1xuICAgICAgdGhpcy5ib3hHcm91cC5yb3RhdGlvbi55ICo9IE1hdGgubWF4KDAsIDEgLSBzYWZlRHQgKiA0KTtcbiAgICAgIHRoaXMuY2FuR3JvdXAucm90YXRpb24ueSAqPSBNYXRoLm1heCgwLCAxIC0gc2FmZUR0ICogNCk7XG4gICAgfVxuXG4gICAgLy8gQ2VsZWJyYXRvcnkgbGFzZXIgc2NhbiByaW5nIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLnNjYW5Qcm9ncmVzcyA+PSAwKSB7XG4gICAgICB0aGlzLnNjYW5Qcm9ncmVzcyArPSBzYWZlRHQgKiAxLjE1O1xuICAgICAgY29uc3QgbWF0ID0gdGhpcy5zY2FuUmluZy5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgICAgIGlmICh0aGlzLnNjYW5Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuc2NhblByb2dyZXNzID0gLTE7XG4gICAgICAgIG1hdC5vcGFjaXR5ID0gMDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLnNjYW5Qcm9ncmVzcyAqIDEwO1xuICAgICAgICBjb25zdCBzID0gMC43NSArIE1hdGguc2luKHRoaXMuc2NhblByb2dyZXNzICogTWF0aC5QSSkgKiAwLjQ1O1xuICAgICAgICB0aGlzLnNjYW5SaW5nLnBvc2l0aW9uLnNldCgwLCB5LCAwKTtcbiAgICAgICAgdGhpcy5zY2FuUmluZy5zY2FsZS5zZXQocywgMSwgcyk7XG4gICAgICAgIG1hdC5vcGFjaXR5ID0gKDEgLSB0aGlzLnNjYW5Qcm9ncmVzcykgKiAwLjk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXJlbnQgPSB0aGlzLmNhbnZhcy5wYXJlbnRFbGVtZW50O1xuICAgIGlmICghcGFyZW50KSByZXR1cm47XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDEwMCwgcGFyZW50LmNsaWVudFdpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMTAwLCBwYXJlbnQuY2xpZW50SGVpZ2h0KTtcbiAgICB0aGlzLmNhbWVyYS5hc3BlY3QgPSB3IC8gaDtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzLmpzJztcblxuZXhwb3J0IGludGVyZmFjZSBHcmFwaFJlbmRlclN0YXRlIHtcbiAgbGV2ZWw6IExldmVsQ29uZmlnO1xuICBwYXJhbVZhbDogbnVtYmVyO1xuICBzaG93T2JqZWN0aXZlOiBib29sZWFuO1xuICBzaG93RGVyaXZhdGl2ZTogYm9vbGVhbjtcbiAgYXRPcHRpbXVtOiBib29sZWFuO1xuICBsb2NrZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxjdWx1c0dyYXBoMkQge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSA0MDA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gMTc4O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciBncmFwaCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMjIwLCBNYXRoLmZsb29yKHJlY3Qud2lkdGgpKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMTAwLCBNYXRoLmZsb29yKHJlY3QuaGVpZ2h0KSk7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHc7XG4gICAgdGhpcy5oZWlnaHQgPSBoO1xuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gTWF0aC5mbG9vcih3ICogZHByKSB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IE1hdGguZmxvb3IoaCAqIGRwcikpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih3ICogZHByKTtcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IoaCAqIGRwcik7XG4gICAgfVxuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBHcmFwaFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgeyBjdHgsIHdpZHRoOiBXLCBoZWlnaHQ6IEggfSA9IHRoaXM7XG4gICAgY29uc3QgeyBsZXZlbCwgcGFyYW1WYWwsIHNob3dPYmplY3RpdmUsIHNob3dEZXJpdmF0aXZlLCBhdE9wdGltdW0gfSA9IHN0YXRlO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBXLCBIKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmZkZmYnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcblxuICAgIGNvbnN0IHBhZEwgPSA0MjtcbiAgICBjb25zdCBwYWRSID0gMTY7XG4gICAgY29uc3QgcGFkVCA9IDE2O1xuICAgIGNvbnN0IHBhZEIgPSAyNjtcbiAgICBjb25zdCBwbG90VyA9IFcgLSBwYWRMIC0gcGFkUjtcbiAgICBjb25zdCBwbG90SCA9IEggLSBwYWRUIC0gcGFkQjtcblxuICAgIC8vIFNhbXBsZSBvYmplY3RpdmUgYW5kIGRlcml2YXRpdmUgYWNyb3NzIGRvbWFpbiBmb3IgY2xlYW4gYXV0by1zY2FsaW5nXG4gICAgY29uc3Qgc2FtcGxlcyA9IDEyMDtcbiAgICBjb25zdCB4TWluID0gbGV2ZWwubWluVmFsO1xuICAgIGNvbnN0IHhNYXggPSBsZXZlbC5tYXhWYWw7XG5cbiAgICBsZXQgZk1pbiA9IEluZmluaXR5O1xuICAgIGxldCBmTWF4ID0gLUluZmluaXR5O1xuICAgIGxldCBkZkFic01heCA9IDE7XG5cbiAgICBjb25zdCB4czogbnVtYmVyW10gPSBbXTtcbiAgICBjb25zdCBmczogbnVtYmVyW10gPSBbXTtcbiAgICBjb25zdCBkZnM6IG51bWJlcltdID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc2FtcGxlcztcbiAgICAgIGNvbnN0IHggPSB4TWluICsgdCAqICh4TWF4IC0geE1pbik7XG4gICAgICBjb25zdCB5ID0gbGV2ZWwub2JqZWN0aXZlKHgpO1xuICAgICAgY29uc3QgZHkgPSBsZXZlbC5kZXJpdmF0aXZlKHgpO1xuICAgICAgeHMucHVzaCh4KTtcbiAgICAgIGZzLnB1c2goeSk7XG4gICAgICBkZnMucHVzaChkeSk7XG4gICAgICBpZiAoeSA8IGZNaW4pIGZNaW4gPSB5O1xuICAgICAgaWYgKHkgPiBmTWF4KSBmTWF4ID0geTtcbiAgICAgIGNvbnN0IGNsYW1wZWREeSA9IE1hdGgubWluKE1hdGguYWJzKGR5KSwgNDUwKTtcbiAgICAgIGlmIChjbGFtcGVkRHkgPiBkZkFic01heCkgZGZBYnNNYXggPSBjbGFtcGVkRHk7XG4gICAgfVxuXG4gICAgLy8gUGFkIG9iamVjdGl2ZSB2ZXJ0aWNhbCByYW5nZSBjbGVhbmx5XG4gICAgY29uc3QgZlJhbmdlID0gTWF0aC5tYXgoMSwgZk1heCAtIGZNaW4pO1xuICAgIGNvbnN0IHlPYmpNaW4gPSBNYXRoLm1heCgwLCBmTWluIC0gZlJhbmdlICogMC4xNCk7XG4gICAgY29uc3QgeU9iak1heCA9IGZNYXggKyBmUmFuZ2UgKiAwLjE2O1xuXG4gICAgY29uc3QgdG9QeFggPSAoeDogbnVtYmVyKSA9PiBwYWRMICsgKCh4IC0geE1pbikgLyAoeE1heCAtIHhNaW4pKSAqIHBsb3RXO1xuICAgIGNvbnN0IHRvUHhPYmpZID0gKHk6IG51bWJlcikgPT4gcGFkVCArICgxIC0gKHkgLSB5T2JqTWluKSAvICh5T2JqTWF4IC0geU9iak1pbikpICogcGxvdEg7XG4gICAgLy8gRGVyaXZhdGl2ZSBheGlzIGNlbnRlcmVkIGF0IDU1JSBoZWlnaHQgc28gemVyby1jcm9zc2luZyBpcyBzdXBlciBjbGVhclxuICAgIGNvbnN0IGRmWmVyb1kgPSBwYWRUICsgcGxvdEggKiAwLjU2O1xuICAgIGNvbnN0IGRmU2NhbGUgPSAocGxvdEggKiAwLjM4KSAvIE1hdGgubWF4KDIwLCBkZkFic01heCk7XG4gICAgY29uc3QgdG9QeERlcml2WSA9IChkeTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoLWRmQWJzTWF4ICogMS4xLCBNYXRoLm1pbihkZkFic01heCAqIDEuMSwgZHkpKTtcbiAgICAgIHJldHVybiBkZlplcm9ZIC0gY2xhbXBlZCAqIGRmU2NhbGU7XG4gICAgfTtcblxuICAgIC8vIEJsdWVwcmludCBncmlkIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlN2VlZjYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDU7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSBwYWRMICsgKGkgLyA1KSAqIHBsb3RXO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgcGFkVCk7XG4gICAgICBjdHgubGluZVRvKGd4LCBwYWRUICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCBqID0gMDsgaiA8PSA0OyBqKyspIHtcbiAgICAgIGNvbnN0IGd5ID0gcGFkVCArIChqIC8gNCkgKiBwbG90SDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkTCwgZ3kpO1xuICAgICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBBeGVzIGZyYW1lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM5YmIwYzYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZEwsIHBhZFQpO1xuICAgIGN0eC5saW5lVG8ocGFkTCwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHgubGluZVRvKHBhZEwgKyBwbG90VywgcGFkVCArIHBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBmJyh4KSA9IDAgaG9yaXpvbnRhbCByZWZlcmVuY2UgYXhpcyAod2hlbiBkZXJpdmF0aXZlIGlzIHNob3duKVxuICAgIGlmIChzaG93RGVyaXZhdGl2ZSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjE3LCAxMDcsIDIwLCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwYWRMLCBkZlplcm9ZKTtcbiAgICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCBkZlplcm9ZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M0NWQwZSc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke2xldmVsLmRlcml2U3ltYm9sfSA9IDBgLCBwYWRMICsgNCwgZGZaZXJvWSAtIDQpO1xuICAgIH1cblxuICAgIC8vIE9iamVjdGl2ZSBjdXJ2ZSBmKHgpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICBjb25zdCBweCA9IHRvUHhYKHhzW2ldKTtcbiAgICAgIGNvbnN0IHB5ID0gdG9QeE9ialkoZnNbaV0pO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaG93T2JqZWN0aXZlID8gJyMxYjYyZDgnIDogJ3JnYmEoMjcsIDk4LCAyMTYsIDAuMjgpJztcbiAgICBjdHgubGluZVdpZHRoID0gc2hvd09iamVjdGl2ZSA/IDIuNiA6IDEuNjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgYXJlYSBmaWxsIHVuZGVyIGYoeClcbiAgICBpZiAoc2hvd09iamVjdGl2ZSkge1xuICAgICAgY3R4LmxpbmVUbyh0b1B4WCh4TWF4KSwgcGFkVCArIHBsb3RIKTtcbiAgICAgIGN0eC5saW5lVG8odG9QeFgoeE1pbiksIHBhZFQgKyBwbG90SCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBhZFQsIDAsIHBhZFQgKyBwbG90SCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNywgOTgsIDIxNiwgMC4xNCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI3LCA5OCwgMjE2LCAwLjAxKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRGVyaXZhdGl2ZSBjdXJ2ZSBmJyh4KVxuICAgIGlmIChzaG93RGVyaXZhdGl2ZSkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB4ID0gdG9QeFgoeHNbaV0pO1xuICAgICAgICBjb25zdCBweSA9IHRvUHhEZXJpdlkoZGZzW2ldKTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Q5NmIxNCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4wO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBWZXJ0aWNhbCBndWlkZSBsaW5lIGF0IGN1cnJlbnQgcGFyYW1WYWxcbiAgICBjb25zdCBjdXJYID0gdG9QeFgocGFyYW1WYWwpO1xuICAgIGNvbnN0IGN1ckYgPSBsZXZlbC5vYmplY3RpdmUocGFyYW1WYWwpO1xuICAgIGNvbnN0IGN1ckRGID0gbGV2ZWwuZGVyaXZhdGl2ZShwYXJhbVZhbCk7XG4gICAgY29uc3QgY3VyWSA9IHRvUHhPYmpZKGN1ckYpO1xuICAgIGNvbnN0IGN1ckRZID0gdG9QeERlcml2WShjdXJERik7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGF0T3B0aW11bSA/ICdyZ2JhKDEwLCAxNDcsIDEwMiwgMC41NSknIDogJ3JnYmEoMjAsIDMyLCA0NiwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSBhdE9wdGltdW0gPyAxLjggOiAxLjE7XG4gICAgY3R4LnNldExpbmVEYXNoKFszLCAzXSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3VyWCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhjdXJYLCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gTGl2ZSBUYW5nZW50IExpbmUgc2VnbWVudCBvbiBmKHgpXG4gICAgaWYgKHNob3dPYmplY3RpdmUpIHtcbiAgICAgIGNvbnN0IGR4U3BhbiA9ICh4TWF4IC0geE1pbikgKiAwLjE0O1xuICAgICAgY29uc3QgeDEgPSBNYXRoLm1heCh4TWluLCBwYXJhbVZhbCAtIGR4U3Bhbik7XG4gICAgICBjb25zdCB4MiA9IE1hdGgubWluKHhNYXgsIHBhcmFtVmFsICsgZHhTcGFuKTtcbiAgICAgIGNvbnN0IHkxID0gY3VyRiArIGN1ckRGICogKHgxIC0gcGFyYW1WYWwpO1xuICAgICAgY29uc3QgeTIgPSBjdXJGICsgY3VyREYgKiAoeDIgLSBwYXJhbVZhbCk7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucmVjdChwYWRMLCBwYWRULCBwbG90VywgcGxvdEgpO1xuICAgICAgY3R4LmNsaXAoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGF0T3B0aW11bSA/ICcjMGE5MzY2JyA6ICcjMGY3NjZlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBhdE9wdGltdW0gPyAyLjggOiAyLjE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRvUHhYKHgxKSwgdG9QeE9ialkoeTEpKTtcbiAgICAgIGN0eC5saW5lVG8odG9QeFgoeDIpLCB0b1B4T2JqWSh5MikpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IHBvaW50IG9uIGYnKHgpXG4gICAgaWYgKHNob3dEZXJpdmF0aXZlKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYXRPcHRpbXVtID8gJyMwYTkzNjYnIDogJyNkOTZiMTQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjdXJYLCBjdXJEWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IHBvaW50IG9uIGYoeClcbiAgICBjdHguZmlsbFN0eWxlID0gYXRPcHRpbXVtID8gJyMwYTkzNjYnIDogJyMxYjYyZDgnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN1clgsIGN1clksIGF0T3B0aW11bSA/IDYgOiA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gT3B0aW11bSBiYWRnZSBjYWxsb3V0IHdoZW4gYXQgemVybyBzbG9wZVxuICAgIGlmIChhdE9wdGltdW0gJiYgc2hvd0Rlcml2YXRpdmUpIHtcbiAgICAgIGNvbnN0IHRhZyA9ICdaRVJPIFNMT1BFISc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0YWcpLndpZHRoICsgMTI7XG4gICAgICBjb25zdCBieCA9IE1hdGgubWF4KHBhZEwgKyA0LCBNYXRoLm1pbihwYWRMICsgcGxvdFcgLSB0dyAtIDQsIGN1clggLSB0dyAvIDIpKTtcbiAgICAgIGNvbnN0IGJ5ID0gTWF0aC5tYXgocGFkVCArIDIsIGN1clkgLSAyNik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwYTkzNjYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdChieCwgYnksIHR3LCAxOCwgNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCh0YWcsIGJ4ICsgdHcgLyAyLCBieSArIDEyLjUpO1xuICAgIH1cblxuICAgIC8vIEF4aXMgdGlja3MgJiBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1MDYxNzUnO1xuICAgIGN0eC5mb250ID0gJzQwMCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNTsgaSsrKSB7XG4gICAgICBjb25zdCB2YWwgPSB4TWluICsgKGkgLyA1KSAqICh4TWF4IC0geE1pbik7XG4gICAgICBjb25zdCBneCA9IHBhZEwgKyAoaSAvIDUpICogcGxvdFc7XG4gICAgICBjdHguZmlsbFRleHQodmFsLnRvRml4ZWQoMSksIGd4LCBwYWRUICsgcGxvdEggKyAxNCk7XG4gICAgfVxuXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KHlPYmpNYXgudG9GaXhlZCgwKSwgcGFkTCAtIDUsIHBhZFQgKyA4KTtcbiAgICBjdHguZmlsbFRleHQoKCh5T2JqTWF4ICsgeU9iak1pbikgLyAyKS50b0ZpeGVkKDApLCBwYWRMIC0gNSwgcGFkVCArIHBsb3RIIC8gMiArIDQpO1xuICAgIGN0eC5maWxsVGV4dCh5T2JqTWluLnRvRml4ZWQoMCksIHBhZEwgLSA1LCBwYWRUICsgcGxvdEgpO1xuXG4gICAgLy8gWC1heGlzIHVuaXQgbGFiZWwgcGxhY2VkIGNsZWFubHkgYWJvdmUgcmlnaHQgYXhpcyBlbmRcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxNDIwMmUnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoYCR7bGV2ZWwucGFyYW1TeW1ib2x9ICgke2xldmVsLnBhcmFtVW5pdH0pYCwgcGFkTCArIHBsb3RXIC0gMiwgcGFkVCArIHBsb3RIIC0gNSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBQSxZQUFZQSxZQUFXOzs7QUM0RHZCLElBQU0sMEJBQTBCO0FBR2hDLElBQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFNBQVMsZ0JBQThDO0FBQ3JELFNBQVEsV0FBK0M7QUFDekQ7QUFFQSxTQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLE1BQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLFdBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLEVBQzNEO0FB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
