(() => {
  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn2) {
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
      Promise.resolve().then(fn2).then(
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

  // src/math/trigEngine.ts
  var _nextId = 1;
  function uid() {
    return `n${_nextId++}`;
  }
  function resetUidCounter() {
    _nextId = 1;
  }
  function num(value) {
    return { id: uid(), type: "const", value };
  }
  function fn(name, arg = "x", power = 1) {
    return { id: uid(), type: "func", fn: name, arg, power };
  }
  function neg(child) {
    return { id: uid(), type: "neg", child };
  }
  function add(...terms) {
    return { id: uid(), type: "add", terms };
  }
  function sub(left, right) {
    return { id: uid(), type: "sub", left, right };
  }
  function mul(...factors) {
    return { id: uid(), type: "mul", factors };
  }
  function div(numerator, denominator) {
    return { id: uid(), type: "div", num: numerator, den: denominator };
  }
  function cloneExpr(node) {
    switch (node.type) {
      case "const":
        return { id: uid(), type: "const", value: node.value };
      case "func":
        return { id: uid(), type: "func", fn: node.fn, arg: node.arg, power: node.power };
      case "neg":
        return { id: uid(), type: "neg", child: cloneExpr(node.child) };
      case "add":
        return { id: uid(), type: "add", terms: node.terms.map(cloneExpr) };
      case "sub":
        return { id: uid(), type: "sub", left: cloneExpr(node.left), right: cloneExpr(node.right) };
      case "mul":
        return { id: uid(), type: "mul", factors: node.factors.map(cloneExpr) };
      case "div":
        return { id: uid(), type: "div", num: cloneExpr(node.num), den: cloneExpr(node.den) };
    }
  }
  function exprToText(node) {
    switch (node.type) {
      case "const":
        return String(node.value);
      case "func": {
        const pow = node.power === 2 ? "^2" : node.power > 2 ? `^${node.power}` : "";
        return `${node.fn}${pow}(${node.arg})`;
      }
      case "neg": {
        const inner = exprToText(node.child);
        if (node.child.type === "add" || node.child.type === "sub") return `-(${inner})`;
        return `-${inner}`;
      }
      case "add":
        return node.terms.map(exprToText).join(" + ");
      case "sub": {
        const r = node.right.type === "add" || node.right.type === "sub" ? `(${exprToText(node.right)})` : exprToText(node.right);
        return `${exprToText(node.left)} - ${r}`;
      }
      case "mul":
        return node.factors.map((f) => f.type === "add" || f.type === "sub" ? `(${exprToText(f)})` : exprToText(f)).join(" * ");
      case "div": {
        const n = node.num.type === "add" || node.num.type === "sub" ? `(${exprToText(node.num)})` : exprToText(node.num);
        const d = node.den.type === "add" || node.den.type === "sub" || node.den.type === "mul" ? `(${exprToText(node.den)})` : exprToText(node.den);
        return `${n} / ${d}`;
      }
    }
  }
  function exprComplexity(node) {
    switch (node.type) {
      case "const":
        return 1;
      case "func":
        return (node.arg === "x" ? 2 : 3) + (node.power > 1 ? 1 : 0);
      case "neg":
        return 1 + exprComplexity(node.child);
      case "add":
        return 1 + node.terms.reduce((s, t) => s + exprComplexity(t), 0);
      case "sub":
        return 1 + exprComplexity(node.left) + exprComplexity(node.right);
      case "mul":
        return 1 + node.factors.reduce((s, f) => s + exprComplexity(f), 0);
      case "div":
        return 2 + exprComplexity(node.num) + exprComplexity(node.den);
    }
  }
  var TEST_ANGLES = [0.37, 1.13, 2.41];
  function evalExpr(node, x) {
    switch (node.type) {
      case "const":
        return node.value;
      case "func": {
        const angle = node.arg === "2x" ? 2 * x : node.arg === "-x" ? -x : x;
        let base = 0;
        switch (node.fn) {
          case "sin":
            base = Math.sin(angle);
            break;
          case "cos":
            base = Math.cos(angle);
            break;
          case "tan":
            base = Math.tan(angle);
            break;
          case "sec":
            base = 1 / Math.cos(angle);
            break;
          case "csc":
            base = 1 / Math.sin(angle);
            break;
          case "cot":
            base = Math.cos(angle) / Math.sin(angle);
            break;
        }
        return Math.pow(base, node.power);
      }
      case "neg":
        return -evalExpr(node.child, x);
      case "add":
        return node.terms.reduce((acc, t) => acc + evalExpr(t, x), 0);
      case "sub":
        return evalExpr(node.left, x) - evalExpr(node.right, x);
      case "mul":
        return node.factors.reduce((acc, f) => acc * evalExpr(f, x), 1);
      case "div":
        return evalExpr(node.num, x) / evalExpr(node.den, x);
    }
  }
  function spotCheckEquivalence(before, after) {
    const samples = [];
    let allPassed = true;
    for (const angle of TEST_ANGLES) {
      const beforeVal = evalExpr(before, angle);
      const afterVal = evalExpr(after, angle);
      const passed = Number.isFinite(beforeVal) && Number.isFinite(afterVal) && Math.abs(beforeVal - afterVal) < 1e-6;
      if (!passed) allPassed = false;
      samples.push({ angle, beforeVal, afterVal, passed });
    }
    const failSample = samples.find((s) => !s.passed);
    return {
      valid: allPassed,
      reason: allPassed ? "SPOT-CHECK LOCKED \xB7 EQUIVALENT ACROSS ALL ANGLES" : `SIGNAL MISMATCH @ x=${failSample.angle.toFixed(2)}: ${failSample.beforeVal.toFixed(3)} \u2260 ${failSample.afterVal.toFixed(3)}`,
      samples
    };
  }
  function structEqual(a, b) {
    if (a.type !== b.type) {
      if (a.type === "const" && b.type === "neg" && b.child.type === "const") {
        return a.value === -b.child.value;
      }
      if (b.type === "const" && a.type === "neg" && a.child.type === "const") {
        return b.value === -a.child.value;
      }
      return false;
    }
    switch (a.type) {
      case "const":
        return a.value === b.value;
      case "func": {
        const bf = b;
        return a.fn === bf.fn && a.arg === bf.arg && a.power === bf.power;
      }
      case "neg":
        return structEqual(a.child, b.child);
      case "add": {
        const ba = b;
        if (a.terms.length !== ba.terms.length) return false;
        return a.terms.every((t, i) => structEqual(t, ba.terms[i]));
      }
      case "sub": {
        const bs = b;
        return structEqual(a.left, bs.left) && structEqual(a.right, bs.right);
      }
      case "mul": {
        const bm = b;
        if (a.factors.length !== bm.factors.length) return false;
        return a.factors.every((f, i) => structEqual(f, bm.factors[i]));
      }
      case "div": {
        const bd = b;
        return structEqual(a.num, bd.num) && structEqual(a.den, bd.den);
      }
    }
  }
  function findNodeById(root, id) {
    if (root.id === id) return root;
    switch (root.type) {
      case "const":
      case "func":
        return null;
      case "neg":
        return findNodeById(root.child, id);
      case "add":
        for (const t of root.terms) {
          const hit = findNodeById(t, id);
          if (hit) return hit;
        }
        return null;
      case "sub":
        return findNodeById(root.left, id) ?? findNodeById(root.right, id);
      case "mul":
        for (const f of root.factors) {
          const hit = findNodeById(f, id);
          if (hit) return hit;
        }
        return null;
      case "div":
        return findNodeById(root.num, id) ?? findNodeById(root.den, id);
    }
  }
  function replaceNodeById(root, targetId, replacement) {
    if (root.id === targetId) return replacement;
    switch (root.type) {
      case "const":
      case "func":
        return root;
      case "neg":
        return { ...root, child: replaceNodeById(root.child, targetId, replacement) };
      case "add":
        return {
          ...root,
          terms: root.terms.map((t) => replaceNodeById(t, targetId, replacement))
        };
      case "sub":
        return {
          ...root,
          left: replaceNodeById(root.left, targetId, replacement),
          right: replaceNodeById(root.right, targetId, replacement)
        };
      case "mul":
        return {
          ...root,
          factors: root.factors.map((f) => replaceNodeById(f, targetId, replacement))
        };
      case "div":
        return {
          ...root,
          num: replaceNodeById(root.num, targetId, replacement),
          den: replaceNodeById(root.den, targetId, replacement)
        };
    }
  }
  var DOMINO_CATALOG = {
    pyth_sin2_cos2: {
      id: "pyth_sin2_cos2",
      category: "pythagorean",
      categoryLabel: "PYTHAGOREAN",
      lhsHtml: '<span class="t-sin">sin\xB2(x)</span> + <span class="t-cos">cos\xB2(x)</span>',
      rhsHtml: '<span class="t-const">1</span>'
    },
    pyth_1_minus_cos2: {
      id: "pyth_1_minus_cos2",
      category: "pythagorean",
      categoryLabel: "PYTHAGOREAN",
      lhsHtml: '<span class="t-const">1</span> \u2212 <span class="t-cos">cos\xB2(x)</span>',
      rhsHtml: '<span class="t-sin">sin\xB2(x)</span>'
    },
    pyth_1_minus_sin2: {
      id: "pyth_1_minus_sin2",
      category: "pythagorean",
      categoryLabel: "PYTHAGOREAN",
      lhsHtml: '<span class="t-const">1</span> \u2212 <span class="t-sin">sin\xB2(x)</span>',
      rhsHtml: '<span class="t-cos">cos\xB2(x)</span>'
    },
    pyth_sec2_minus_1: {
      id: "pyth_sec2_minus_1",
      category: "pythagorean",
      categoryLabel: "PYTHAGOREAN",
      lhsHtml: '<span class="t-sec">sec\xB2(x)</span> \u2212 <span class="t-const">1</span>',
      rhsHtml: '<span class="t-tan">tan\xB2(x)</span>'
    },
    pyth_1_plus_tan2: {
      id: "pyth_1_plus_tan2",
      category: "pythagorean",
      categoryLabel: "PYTHAGOREAN",
      lhsHtml: '<span class="t-const">1</span> + <span class="t-tan">tan\xB2(x)</span>',
      rhsHtml: '<span class="t-sec">sec\xB2(x)</span>'
    },
    recip_sec: {
      id: "recip_sec",
      category: "reciprocal",
      categoryLabel: "RECIPROCAL",
      lhsHtml: '<span class="t-sec">sec(x)</span>',
      rhsHtml: '<span class="t-const">1</span> / <span class="t-cos">cos(x)</span>'
    },
    recip_csc: {
      id: "recip_csc",
      category: "reciprocal",
      categoryLabel: "RECIPROCAL",
      lhsHtml: '<span class="t-sec">csc(x)</span>',
      rhsHtml: '<span class="t-const">1</span> / <span class="t-sin">sin(x)</span>'
    },
    recip_cot: {
      id: "recip_cot",
      category: "reciprocal",
      categoryLabel: "RECIPROCAL",
      lhsHtml: '<span class="t-sec">cot(x)</span>',
      rhsHtml: '<span class="t-const">1</span> / <span class="t-tan">tan(x)</span>'
    },
    quot_tan: {
      id: "quot_tan",
      category: "quotient",
      categoryLabel: "QUOTIENT",
      lhsHtml: '<span class="t-tan">tan(x)</span>',
      rhsHtml: '<span class="t-sin">sin(x)</span> / <span class="t-cos">cos(x)</span>'
    },
    quot_cot: {
      id: "quot_cot",
      category: "quotient",
      categoryLabel: "QUOTIENT",
      lhsHtml: '<span class="t-sec">cot(x)</span>',
      rhsHtml: '<span class="t-cos">cos(x)</span> / <span class="t-sin">sin(x)</span>'
    },
    quot_sin_over_cos: {
      id: "quot_sin_over_cos",
      category: "quotient",
      categoryLabel: "QUOTIENT",
      lhsHtml: '<span class="t-sin">sin(x)</span> / <span class="t-cos">cos(x)</span>',
      rhsHtml: '<span class="t-tan">tan(x)</span>'
    },
    eo_sin_neg: {
      id: "eo_sin_neg",
      category: "evenodd",
      categoryLabel: "EVEN / ODD",
      lhsHtml: '<span class="t-sin">sin(\u2212x)</span>',
      rhsHtml: '\u2212<span class="t-sin">sin(x)</span>'
    },
    eo_cos_neg: {
      id: "eo_cos_neg",
      category: "evenodd",
      categoryLabel: "EVEN / ODD",
      lhsHtml: '<span class="t-cos">cos(\u2212x)</span>',
      rhsHtml: '<span class="t-cos">cos(x)</span>'
    },
    eo_tan_neg: {
      id: "eo_tan_neg",
      category: "evenodd",
      categoryLabel: "EVEN / ODD",
      lhsHtml: '<span class="t-tan">tan(\u2212x)</span>',
      rhsHtml: '\u2212<span class="t-tan">tan(x)</span>'
    },
    dbl_sin2x: {
      id: "dbl_sin2x",
      category: "doubleangle",
      categoryLabel: "DOUBLE-ANGLE",
      lhsHtml: '<span class="t-sin">sin(2x)</span>',
      rhsHtml: '<span class="t-const">2</span>\xB7<span class="t-sin">sin(x)</span>\xB7<span class="t-cos">cos(x)</span>'
    },
    dbl_cos2x_sin: {
      id: "dbl_cos2x_sin",
      category: "doubleangle",
      categoryLabel: "DOUBLE-ANGLE",
      lhsHtml: '<span class="t-cos">cos(2x)</span>',
      rhsHtml: '<span class="t-const">1</span> \u2212 <span class="t-const">2</span><span class="t-sin">sin\xB2(x)</span>'
    },
    dbl_cos2x_cos: {
      id: "dbl_cos2x_cos",
      category: "doubleangle",
      categoryLabel: "DOUBLE-ANGLE",
      lhsHtml: '<span class="t-cos">cos(2x)</span>',
      rhsHtml: '<span class="t-const">2</span><span class="t-cos">cos\xB2(x)</span> \u2212 <span class="t-const">1</span>'
    },
    alg_cancel: {
      id: "alg_cancel",
      category: "algebra",
      categoryLabel: "COMPRESS",
      lhsHtml: "Cancel Common",
      rhsHtml: "Factors"
    },
    alg_combine: {
      id: "alg_combine",
      category: "algebra",
      categoryLabel: "ALGEBRA",
      lhsHtml: "Distribute &amp;",
      rhsHtml: "Combine Terms"
    },
    // Trap dominoes (look plausible to students, caught by live numeric spot-checker!)
    trap_sin_plus_cos: {
      id: "trap_sin_plus_cos",
      category: "pythagorean",
      categoryLabel: "PYTHAGOREAN",
      lhsHtml: '<span class="t-sin">sin(x)</span> + <span class="t-cos">cos(x)</span>',
      rhsHtml: '<span class="t-const">1</span>',
      isTrap: true
    },
    trap_cos_neg: {
      id: "trap_cos_neg",
      category: "evenodd",
      categoryLabel: "EVEN / ODD",
      lhsHtml: '<span class="t-cos">cos(\u2212x)</span>',
      rhsHtml: '\u2212<span class="t-cos">cos(x)</span>',
      isTrap: true
    },
    trap_sin2x_linear: {
      id: "trap_sin2x_linear",
      category: "doubleangle",
      categoryLabel: "DOUBLE-ANGLE",
      lhsHtml: '<span class="t-sin">sin(2x)</span>',
      rhsHtml: '<span class="t-const">2</span>\xB7<span class="t-sin">sin(x)</span>',
      isTrap: true
    },
    trap_sec2_minus_1_cot: {
      id: "trap_sec2_minus_1_cot",
      category: "pythagorean",
      categoryLabel: "PYTHAGOREAN",
      lhsHtml: '<span class="t-sec">sec\xB2(x)</span> \u2212 <span class="t-const">1</span>',
      rhsHtml: '<span class="t-sec">cot\xB2(x)</span>',
      isTrap: true
    }
  };
  function addFactorToMap(map, f, arg, power) {
    const key = `${f}|${arg}`;
    const existing = map.get(key);
    if (existing) {
      existing.power += power;
    } else {
      map.set(key, { fn: f, arg, power });
    }
  }
  function collectProduct(node, target, inDen) {
    if (node.type === "neg") {
      target.sign = target.sign * -1;
      collectProduct(node.child, target, inDen);
      return;
    }
    if (node.type === "const") {
      const v = node.value;
      if (v < 0) {
        target.sign = target.sign * -1;
      }
      const absV = Math.abs(v);
      if (inDen) target.denConst *= absV;
      else target.numConst *= absV;
      return;
    }
    if (node.type === "func") {
      addFactorToMap(inDen ? target.denFuncs : target.numFuncs, node.fn, node.arg, node.power);
      return;
    }
    if (node.type === "mul") {
      for (const f of node.factors) collectProduct(f, target, inDen);
      return;
    }
    if (node.type === "div") {
      collectProduct(node.num, target, inDen);
      collectProduct(node.den, target, !inDen);
      return;
    }
    if (inDen) target.denOther.push(cloneExpr(node));
    else target.numOther.push(cloneExpr(node));
  }
  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function tryCancelFactors(node) {
    if (node.type !== "mul" && node.type !== "div") return null;
    const flat = {
      sign: 1,
      numConst: 1,
      denConst: 1,
      numFuncs: /* @__PURE__ */ new Map(),
      denFuncs: /* @__PURE__ */ new Map(),
      numOther: [],
      denOther: []
    };
    collectProduct(node, flat, false);
    let didCancel = false;
    if (flat.numConst > 1 && flat.denConst > 1) {
      const g = gcd(flat.numConst, flat.denConst);
      if (g > 1) {
        flat.numConst /= g;
        flat.denConst /= g;
        didCancel = true;
      }
    }
    for (const [key, nf] of flat.numFuncs.entries()) {
      const df = flat.denFuncs.get(key);
      if (df && nf.power > 0 && df.power > 0) {
        const m = Math.min(nf.power, df.power);
        nf.power -= m;
        df.power -= m;
        didCancel = true;
      }
    }
    if (!didCancel) return null;
    const numParts = [];
    if (flat.numConst !== 1) numParts.push(num(flat.numConst));
    for (const nf of flat.numFuncs.values()) {
      if (nf.power > 0) numParts.push(fn(nf.fn, nf.arg, nf.power));
    }
    numParts.push(...flat.numOther);
    const denParts = [];
    if (flat.denConst !== 1) denParts.push(num(flat.denConst));
    for (const df of flat.denFuncs.values()) {
      if (df.power > 0) denParts.push(fn(df.fn, df.arg, df.power));
    }
    denParts.push(...flat.denOther);
    const buildSide = (parts) => {
      if (parts.length === 0) return num(1);
      if (parts.length === 1) return parts[0];
      return mul(...parts);
    };
    let result;
    if (denParts.length === 0) {
      result = buildSide(numParts);
    } else {
      result = div(buildSide(numParts), buildSide(denParts));
    }
    if (flat.sign === -1) {
      if (result.type === "const") {
        result = num(-result.value);
      } else {
        result = neg(result);
      }
    }
    return result;
  }
  function tryCombineAlgebra(node) {
    if (node.type === "sub" && node.left.type === "const" && node.right.type === "sub") {
      if (node.right.left.type === "const" && node.left.value === node.right.left.value) {
        return cloneExpr(node.right.right);
      }
    }
    if (node.type === "add" && node.terms.length === 2) {
      const [a, b] = node.terms;
      if (a.type === "const" && b.type === "sub" && b.right.type === "const" && a.value === b.right.value) {
        return cloneExpr(b.left);
      }
      if (b.type === "const" && a.type === "sub" && a.right.type === "const" && b.value === a.right.value) {
        return cloneExpr(a.left);
      }
    }
    if (node.type === "neg" && node.child.type === "neg") {
      return cloneExpr(node.child.child);
    }
    return null;
  }
  function isFunc(node, f, arg = "x", power = 1) {
    return node.type === "func" && node.fn === f && node.arg === arg && node.power === power;
  }
  function isConst(node, val) {
    return node.type === "const" && node.value === val;
  }
  function tryMatchRuleOnNode(ruleId, node) {
    switch (ruleId) {
      case "pyth_sin2_cos2":
        if (node.type === "add" && node.terms.length === 2) {
          const [a, b] = node.terms;
          if (isFunc(a, "sin", "x", 2) && isFunc(b, "cos", "x", 2) || isFunc(a, "cos", "x", 2) && isFunc(b, "sin", "x", 2)) {
            return { replacement: num(1) };
          }
        }
        return null;
      case "pyth_1_minus_cos2":
        if (node.type === "sub" && isConst(node.left, 1) && isFunc(node.right, "cos", "x", 2)) {
          return { replacement: fn("sin", "x", 2) };
        }
        return null;
      case "pyth_1_minus_sin2":
        if (node.type === "sub" && isConst(node.left, 1) && isFunc(node.right, "sin", "x", 2)) {
          return { replacement: fn("cos", "x", 2) };
        }
        return null;
      case "pyth_sec2_minus_1":
        if (node.type === "sub" && isFunc(node.left, "sec", "x", 2) && isConst(node.right, 1)) {
          return { replacement: fn("tan", "x", 2) };
        }
        return null;
      case "pyth_1_plus_tan2":
        if (node.type === "add" && node.terms.length === 2) {
          const [a, b] = node.terms;
          if (isConst(a, 1) && isFunc(b, "tan", "x", 2) || isFunc(a, "tan", "x", 2) && isConst(b, 1)) {
            return { replacement: fn("sec", "x", 2) };
          }
        }
        return null;
      case "recip_sec":
        if (isFunc(node, "sec", "x", 1)) return { replacement: div(num(1), fn("cos", "x", 1)) };
        return null;
      case "recip_csc":
        if (isFunc(node, "csc", "x", 1)) return { replacement: div(num(1), fn("sin", "x", 1)) };
        return null;
      case "recip_cot":
        if (isFunc(node, "cot", "x", 1)) return { replacement: div(num(1), fn("tan", "x", 1)) };
        return null;
      case "quot_tan":
        if (isFunc(node, "tan", "x", 1)) {
          return { replacement: div(fn("sin", "x", 1), fn("cos", "x", 1)) };
        }
        return null;
      case "quot_cot":
        if (isFunc(node, "cot", "x", 1)) {
          return { replacement: div(fn("cos", "x", 1), fn("sin", "x", 1)) };
        }
        return null;
      case "quot_sin_over_cos":
        if (node.type === "div" && isFunc(node.num, "sin", "x", 1) && isFunc(node.den, "cos", "x", 1)) {
          return { replacement: fn("tan", "x", 1) };
        }
        return null;
      case "eo_sin_neg":
        if (isFunc(node, "sin", "-x", 1)) return { replacement: neg(fn("sin", "x", 1)) };
        return null;
      case "eo_cos_neg":
        if (isFunc(node, "cos", "-x", 1)) return { replacement: fn("cos", "x", 1) };
        return null;
      case "eo_tan_neg":
        if (isFunc(node, "tan", "-x", 1)) return { replacement: neg(fn("tan", "x", 1)) };
        return null;
      case "dbl_sin2x":
        if (isFunc(node, "sin", "2x", 1)) {
          return { replacement: mul(num(2), fn("sin", "x", 1), fn("cos", "x", 1)) };
        }
        return null;
      case "dbl_cos2x_sin":
        if (isFunc(node, "cos", "2x", 1)) {
          return { replacement: sub(num(1), mul(num(2), fn("sin", "x", 2))) };
        }
        return null;
      case "dbl_cos2x_cos":
        if (isFunc(node, "cos", "2x", 1)) {
          return { replacement: sub(mul(num(2), fn("cos", "x", 2)), num(1)) };
        }
        return null;
      case "alg_cancel": {
        const canceled = tryCancelFactors(node);
        if (canceled) return { replacement: canceled };
        return null;
      }
      case "alg_combine": {
        const combined = tryCombineAlgebra(node);
        if (combined) return { replacement: combined };
        return null;
      }
      // ---- Trap rules: produce the plausible-looking WRONG result so spot-checker blocks it! ----
      case "trap_sin_plus_cos":
        if (node.type === "add" || node.type === "sub") {
          return { replacement: num(1), isTrapCandidate: true };
        }
        return null;
      case "trap_cos_neg":
        if (isFunc(node, "cos", "-x", 1)) {
          return { replacement: neg(fn("cos", "x", 1)), isTrapCandidate: true };
        }
        return null;
      case "trap_sin2x_linear":
        if (isFunc(node, "sin", "2x", 1)) {
          return { replacement: mul(num(2), fn("sin", "x", 1)), isTrapCandidate: true };
        }
        return null;
      case "trap_sec2_minus_1_cot":
        if (node.type === "sub" && isFunc(node.left, "sec", "x", 2) && isConst(node.right, 1)) {
          return { replacement: fn("cot", "x", 2), isTrapCandidate: true };
        }
        return null;
    }
  }
  function findMatchingNodeId(root, ruleId) {
    if (tryMatchRuleOnNode(ruleId, root)) return root.id;
    switch (root.type) {
      case "const":
      case "func":
        return null;
      case "neg":
        return findMatchingNodeId(root.child, ruleId);
      case "add":
        for (const t of root.terms) {
          const hit = findMatchingNodeId(t, ruleId);
          if (hit) return hit;
        }
        return null;
      case "sub":
        return findMatchingNodeId(root.left, ruleId) ?? findMatchingNodeId(root.right, ruleId);
      case "mul":
        for (const f of root.factors) {
          const hit = findMatchingNodeId(f, ruleId);
          if (hit) return hit;
        }
        return null;
      case "div":
        return findMatchingNodeId(root.num, ruleId) ?? findMatchingNodeId(root.den, ruleId);
    }
  }
  function attemptDominoSnap(root, ruleId, targetNodeId) {
    const target = findNodeById(root, targetNodeId);
    if (!target) {
      return {
        applied: false,
        newRoot: root,
        spotCheck: {
          valid: false,
          reason: "NO TARGET NODE SELECTED",
          samples: []
        },
        matchedNodeId: null
      };
    }
    if (DOMINO_CATALOG[ruleId].isTrap) {
      const trapPairs = {
        trap_sin_plus_cos: [add(fn("sin", "x", 1), fn("cos", "x", 1)), num(1)],
        trap_cos_neg: [fn("cos", "-x", 1), neg(fn("cos", "x", 1))],
        trap_sin2x_linear: [fn("sin", "2x", 1), mul(num(2), fn("sin", "x", 1))],
        trap_sec2_minus_1_cot: [sub(fn("sec", "x", 2), num(1)), fn("cot", "x", 2)]
      };
      const pair = trapPairs[ruleId];
      if (pair) {
        const check = spotCheckEquivalence(pair[0], pair[1]);
        return {
          applied: false,
          newRoot: root,
          spotCheck: {
            valid: false,
            reason: `INVALID IDENTITY \xB7 ${check.reason}`,
            samples: check.samples
          },
          matchedNodeId: targetNodeId
        };
      }
    }
    let match = tryMatchRuleOnNode(ruleId, target);
    let effectiveTargetId = targetNodeId;
    if (!match && targetNodeId === root.id) {
      const childId = findMatchingNodeId(root, ruleId);
      if (childId) {
        const childNode = findNodeById(root, childId);
        if (childNode) {
          match = tryMatchRuleOnNode(ruleId, childNode);
          effectiveTargetId = childId;
        }
      }
    }
    if (!match && ruleId === "alg_cancel" && target.type === "div" && (target.num.type === "add" || target.num.type === "sub")) {
      const bogusAfter = cloneExpr(target.num.type === "add" ? target.num.terms[0] : target.num.left);
      const candidateRoot2 = replaceNodeById(root, targetNodeId, bogusAfter);
      const check = spotCheckEquivalence(root, candidateRoot2);
      return {
        applied: false,
        newRoot: root,
        spotCheck: {
          valid: false,
          reason: `ILLEGAL CANCEL ACROSS +/\u2212 \xB7 ${check.reason}`,
          samples: check.samples
        },
        matchedNodeId: targetNodeId
      };
    }
    if (!match) {
      const samples = TEST_ANGLES.map((angle) => {
        const val = evalExpr(target, angle);
        return { angle, beforeVal: val, afterVal: NaN, passed: false };
      });
      return {
        applied: false,
        newRoot: root,
        spotCheck: {
          valid: false,
          reason: `PATTERN MISMATCH ON "${exprToText(target)}" \u2014 SIGNAL EXPANDING`,
          samples
        },
        matchedNodeId: targetNodeId
      };
    }
    const candidateRoot = replaceNodeById(root, effectiveTargetId, match.replacement);
    const spotCheck = spotCheckEquivalence(root, candidateRoot);
    if (!spotCheck.valid) {
      return {
        applied: false,
        newRoot: root,
        spotCheck,
        matchedNodeId: effectiveTargetId
      };
    }
    return {
      applied: true,
      newRoot: candidateRoot,
      spotCheck,
      matchedNodeId: effectiveTargetId
    };
  }

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      code: "CH-01",
      title: "Carrier Lock",
      subtitle: "Pythagorean Fundamentals",
      initialExpr: () => add(fn("sin", "x", 2), fn("cos", "x", 2)),
      targetExpr: () => num(1),
      dominoes: ["pyth_sin2_cos2", "quot_tan", "trap_sin_plus_cos"],
      parSteps: 1,
      hints: ["Snap the Pythagorean domino  sin\xB2(x) + cos\xB2(x) \u2192 1  onto the whole expression."]
    },
    {
      id: 2,
      code: "CH-02",
      title: "Phase Inverse",
      subtitle: "Reciprocal & Factor Cancellation",
      initialExpr: () => mul(fn("sec", "x", 1), fn("cos", "x", 1)),
      targetExpr: () => num(1),
      dominoes: ["recip_sec", "recip_csc", "alg_cancel"],
      parSteps: 2,
      hints: [
        "First rewrite sec(x) using the Reciprocal domino  sec(x) \u2192 1 / cos(x).",
        "Now apply Cancel Common Factors to the product (1 / cos(x)) \xB7 cos(x)."
      ]
    },
    {
      id: 3,
      code: "CH-03",
      title: "Quotient Filter",
      subtitle: "Quotient Identity Compression",
      initialExpr: () => mul(fn("tan", "x", 1), fn("cos", "x", 1)),
      targetExpr: () => fn("sin", "x", 1),
      dominoes: ["quot_tan", "quot_cot", "alg_cancel", "pyth_sin2_cos2"],
      parSteps: 2,
      hints: [
        "Target tan(x) with the Quotient domino  tan(x) \u2192 sin(x) / cos(x).",
        "Apply Cancel Common Factors to cancel cos(x) from the numerator and denominator."
      ]
    },
    {
      id: 4,
      code: "CH-04",
      title: "Pythagorean Siphon",
      subtitle: "Rearranged Pythagorean + Division",
      initialExpr: () => div(sub(num(1), fn("cos", "x", 2)), fn("sin", "x", 1)),
      targetExpr: () => fn("sin", "x", 1),
      dominoes: ["pyth_1_minus_cos2", "pyth_1_minus_sin2", "alg_cancel", "trap_sin_plus_cos"],
      parSteps: 2,
      hints: [
        "Compress the numerator 1 \u2212 cos\xB2(x) into sin\xB2(x) using the Pythagorean domino.",
        "Apply Cancel Common Factors to sin\xB2(x) / sin(x) to get sin(x)."
      ]
    },
    {
      id: 5,
      code: "CH-05",
      title: "Secant Relay",
      subtitle: "Secant-Tangent Pythagorean Chain",
      initialExpr: () => div(sub(fn("sec", "x", 2), num(1)), fn("tan", "x", 1)),
      targetExpr: () => fn("tan", "x", 1),
      dominoes: ["pyth_sec2_minus_1", "trap_sec2_minus_1_cot", "pyth_1_plus_tan2", "alg_cancel"],
      parSteps: 2,
      hints: [
        "Watch out for the cot\xB2(x) decoy! Use  sec\xB2(x) \u2212 1 \u2192 tan\xB2(x)  on the numerator.",
        "Now apply Cancel Common Factors to tan\xB2(x) / tan(x)."
      ]
    },
    {
      id: 6,
      code: "CH-06",
      title: "Polarity Mirror",
      subtitle: "Even / Odd Symmetry",
      initialExpr: () => mul(fn("sin", "-x", 1), fn("cos", "-x", 1), fn("sec", "x", 1)),
      targetExpr: () => neg(fn("sin", "x", 1)),
      dominoes: ["eo_sin_neg", "eo_cos_neg", "trap_cos_neg", "recip_sec", "alg_cancel"],
      parSteps: 4,
      hints: [
        "sin(\u2212x) is odd \u2192 \u2212sin(x), while cos(\u2212x) is even \u2192 cos(x).",
        "Rewrite sec(x) as 1 / cos(x), then apply Cancel Common Factors."
      ]
    },
    {
      id: 7,
      code: "CH-07",
      title: "Dual-Band Collapse",
      subtitle: "Quotient + Reciprocal Cascade",
      initialExpr: () => mul(fn("cot", "x", 1), fn("sin", "x", 1), fn("sec", "x", 1)),
      targetExpr: () => num(1),
      dominoes: ["quot_cot", "quot_tan", "recip_sec", "recip_csc", "alg_cancel"],
      parSteps: 3,
      hints: [
        "Expand cot(x) \u2192 cos(x) / sin(x) and sec(x) \u2192 1 / cos(x).",
        "Apply Cancel Common Factors to collapse the entire product down to 1."
      ]
    },
    {
      id: 8,
      code: "CH-08",
      title: "Harmonic Splitter",
      subtitle: "Double-Angle Sine Identity",
      initialExpr: () => div(fn("sin", "2x", 1), mul(num(2), fn("cos", "x", 1))),
      targetExpr: () => fn("sin", "x", 1),
      dominoes: ["dbl_sin2x", "trap_sin2x_linear", "quot_sin_over_cos", "alg_cancel"],
      parSteps: 2,
      hints: [
        "Expand sin(2x) \u2192 2\xB7sin(x)\xB7cos(x) (not 2\xB7sin(x)!).",
        "Apply Cancel Common Factors to cancel 2\xB7cos(x) from top and bottom."
      ]
    },
    {
      id: 9,
      code: "CH-09",
      title: "Carrier Demodulator",
      subtitle: "Double-Angle Cosine + Algebra",
      initialExpr: () => div(sub(num(1), fn("cos", "2x", 1)), mul(num(2), fn("sin", "x", 1))),
      targetExpr: () => fn("sin", "x", 1),
      dominoes: ["dbl_cos2x_sin", "dbl_cos2x_cos", "alg_combine", "alg_cancel"],
      parSteps: 3,
      hints: [
        "Choose the cos(2x) form that cancels the leading 1:  cos(2x) \u2192 1 \u2212 2sin\xB2(x).",
        "Apply Distribute & Combine Terms on the numerator  1 \u2212 (1 \u2212 2sin\xB2(x)).",
        "Finally apply Cancel Common Factors to 2sin\xB2(x) / (2sin(x))."
      ]
    },
    {
      id: 10,
      code: "CH-10",
      title: "Deep-Space Burst",
      subtitle: "Master Signal Compression",
      initialExpr: () => div(mul(fn("sin", "2x", 1), fn("tan", "-x", 1)), mul(num(2), fn("sin", "x", 2))),
      targetExpr: () => num(-1),
      dominoes: ["dbl_sin2x", "eo_tan_neg", "quot_tan", "trap_sin2x_linear", "alg_cancel"],
      parSteps: 4,
      hints: [
        "Expand sin(2x) \u2192 2\xB7sin(x)\xB7cos(x) and flip tan(\u2212x) \u2192 \u2212tan(x).",
        "Rewrite tan(x) \u2192 sin(x) / cos(x).",
        "Apply Cancel Common Factors on the fraction to compress everything to \u22121!"
      ]
    }
  ];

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
  var SoundSystem = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastHoverAt = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "trig_dominoes_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      try {
        const res = await this.audio.load({ bgm: "assets/audio/bgm_signal.mp3" });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtxAndBus() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus || ctx.state !== "running") return null;
      return { ctx, bus };
    }
    playHover() {
      const nowMs = performance.now();
      if (nowMs - this.lastHoverAt < 55) return;
      this.lastHoverAt = nowMs;
      const g = this.getCtxAndBus();
      if (!g) return;
      const { ctx, bus } = g;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(1240, t + 0.035);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.04);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.045);
    }
    playSelect() {
      const g = this.getCtxAndBus();
      if (!g) return;
      const { ctx, bus } = g;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(780, t + 0.07);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.085);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.09);
    }
    playSnapMorph() {
      const g = this.getCtxAndBus();
      if (!g) return;
      const { ctx, bus } = g;
      const t = ctx.currentTime;
      const snap = ctx.createOscillator();
      const snapGain = ctx.createGain();
      snap.type = "triangle";
      snap.frequency.setValueAtTime(440, t);
      snap.frequency.exponentialRampToValueAtTime(880, t + 0.09);
      snapGain.gain.setValueAtTime(0.22, t);
      snapGain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
      snap.connect(snapGain);
      snapGain.connect(bus);
      snap.start(t);
      snap.stop(t + 0.15);
      const sub2 = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub2.type = "sine";
      sub2.frequency.setValueAtTime(150, t);
      sub2.frequency.exponentialRampToValueAtTime(48, t + 0.28);
      subGain.gain.setValueAtTime(0.32, t);
      subGain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
      sub2.connect(subGain);
      subGain.connect(bus);
      sub2.start(t);
      sub2.stop(t + 0.34);
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(660, t + 0.04);
      shimmer.frequency.exponentialRampToValueAtTime(1320, t + 0.22);
      shimmerGain.gain.setValueAtTime(0.12, t + 0.04);
      shimmerGain.gain.exponentialRampToValueAtTime(1e-3, t + 0.26);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(bus);
      shimmer.start(t + 0.04);
      shimmer.stop(t + 0.28);
    }
    playReject() {
      const g = this.getCtxAndBus();
      if (!g) return;
      const { ctx, bus } = g;
      const t = ctx.currentTime;
      const freqs = [195, 182];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, t + idx * 0.02);
        osc.frequency.linearRampToValueAtTime(f * 0.72, t + 0.26);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(950, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
    playUndo() {
      const g = this.getCtxAndBus();
      if (!g) return;
      const { ctx, bus } = g;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.12);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.15);
    }
    playHint() {
      const g = this.getCtxAndBus();
      if (!g) return;
      const { ctx, bus } = g;
      const t = ctx.currentTime;
      [880, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + i * 0.07);
        gain.gain.setValueAtTime(0.11, t + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + i * 0.07 + 0.18);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t + i * 0.07);
        osc.stop(t + i * 0.07 + 0.2);
      });
    }
    playLevelClear() {
      const g = this.getCtxAndBus();
      if (!g) return;
      const { ctx, bus } = g;
      const t = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((freq, i) => {
        const start = t + i * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.55);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    }
  };

  // src/canvasBg.ts
  var OscilloscopeCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    compression = 0.15;
    // 0 = bloated, 1 = fully compressed
    targetCompression = 0.15;
    errorFlash = 0;
    clearFlash = 0;
    shockwaves = [];
    particles = [];
    ambientDots = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      for (let i = 0; i < 36; i++) {
        this.ambientDots.push({
          x: Math.random(),
          y: Math.random(),
          speed: 0.015 + Math.random() * 0.035,
          size: 1.2 + Math.random() * 1.8,
          alpha: 0.14 + Math.random() * 0.28
        });
      }
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setCompression(ratio) {
      this.targetCompression = Math.max(0, Math.min(1, ratio));
    }
    spawnShockwave(x, y, color = "#22d3ee", isError = false) {
      const baseMax = Math.max(this.width, this.height) * (isError ? 0.32 : 0.42);
      this.shockwaves.push({
        x,
        y,
        radius: 14,
        maxRadius: baseMax,
        alpha: 0.92,
        color,
        lineWidth: isError ? 3.5 : 3,
        isError
      });
      if (!isError) {
        this.shockwaves.push({
          x,
          y,
          radius: 4,
          maxRadius: baseMax * 0.72,
          alpha: 0.6,
          color: "#34d399",
          lineWidth: 1.8,
          isError: false
        });
      } else {
        this.errorFlash = 1;
      }
      const count = isError ? 18 : 26;
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.3;
        const spd = (isError ? 130 : 180) + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          size: 2 + Math.random() * 2.5,
          color: isError ? i % 2 === 0 ? "#f87171" : "#fbbf24" : i % 2 === 0 ? color : "#e2e8f0"
        });
      }
    }
    triggerGateClear(gateX, gateY) {
      this.clearFlash = 1;
      this.spawnShockwave(gateX, gateY, "#34d399", false);
      this.spawnShockwave(gateX, gateY, "#22d3ee", false);
      for (let i = 0; i < 40; i++) {
        const ang = (Math.random() - 0.5) * Math.PI * 1.4;
        const spd = 160 + Math.random() * 340;
        this.particles.push({
          x: gateX,
          y: gateY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          size: 2.2 + Math.random() * 3,
          color: i % 3 === 0 ? "#34d399" : i % 3 === 1 ? "#22d3ee" : "#fbbf24"
        });
      }
    }
    update(dt) {
      const clamped = Math.min(dt, 0.05);
      this.time += clamped;
      this.compression += (this.targetCompression - this.compression) * Math.min(1, clamped * 6);
      if (this.errorFlash > 0) this.errorFlash = Math.max(0, this.errorFlash - clamped * 2.4);
      if (this.clearFlash > 0) this.clearFlash = Math.max(0, this.clearFlash - clamped * 1.5);
      for (const d of this.ambientDots) {
        d.x += d.speed * clamped;
        if (d.x > 1.02) {
          d.x = -0.02;
          d.y = Math.random();
        }
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        const speed = s.isError ? 520 : 620;
        s.radius += speed * clamped;
        s.alpha = Math.max(0, 1 - s.radius / s.maxRadius);
        if (s.radius >= s.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clamped;
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 0.94;
        p.vy *= 0.94;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const bgGrad = ctx.createRadialGradient(w * 0.45, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      bgGrad.addColorStop(0, "#0f172a");
      bgGrad.addColorStop(0.55, "#090e1a");
      bgGrad.addColorStop(1, "#04070f");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      const gridStep = w < 640 ? 36 : 48;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = this.time * 8 % gridStep; x < w; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.08)";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.43);
      ctx.lineTo(w, h * 0.43);
      ctx.stroke();
      for (const d of this.ambientDots) {
        ctx.fillStyle = `rgba(34, 211, 238, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
      const waveY = h * 0.43;
      const bloat = 1 - this.compression;
      const amp = 14 + bloat * 34 + this.errorFlash * 28;
      const freq = 0.011 + bloat * 8e-3;
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const base = Math.sin(x * freq - this.time * 3.1) * amp;
        const harmonic2 = Math.sin(x * freq * 2.7 + this.time * 5.2) * (amp * 0.36 * bloat);
        const jitter = this.errorFlash > 0.01 ? Math.sin(x * 0.14 + this.time * 42) * 16 * this.errorFlash : 0;
        const rightGateTaper = x > w * 0.72 ? 1 - (x - w * 0.72) / (w * 0.28) * (0.45 * this.compression) : 1;
        const y = waveY + (base + harmonic2 + jitter) * rightGateTaper;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = this.errorFlash > 0.05 ? `rgba(248, 113, 113, ${0.35 + this.errorFlash * 0.45})` : this.clearFlash > 0.05 ? `rgba(52, 211, 153, ${0.45 + this.clearFlash * 0.4})` : `rgba(34, 211, 238, ${0.22 + this.compression * 0.22})`;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = this.errorFlash > 0.05 ? "#ef4444" : "#22d3ee";
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y = waveY + Math.cos(x * freq * 1.4 - this.time * 2.1) * (amp * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(167, 139, 250, 0.13)";
      ctx.lineWidth = 1.2;
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.restore();
      if (this.errorFlash > 0.01) {
        ctx.fillStyle = `rgba(239, 68, 68, ${this.errorFlash * 0.14})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (this.clearFlash > 0.01) {
        ctx.fillStyle = `rgba(16, 185, 129, ${this.clearFlash * 0.12})`;
        ctx.fillRect(0, 0, w, h);
      }
      for (const s of this.shockwaves) {
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.lineWidth;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.stroke();
        if (!s.isError && s.radius > 24) {
          ctx.setLineDash([8, 10]);
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = s.alpha * 0.55;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 0.84, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      for (const p of this.particles) {
        const a = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // src/renderer.ts
  function trigClass(fn2) {
    switch (fn2) {
      case "sin":
        return "tile-sin";
      case "cos":
        return "tile-cos";
      case "tan":
        return "tile-tan";
      case "sec":
      case "csc":
      case "cot":
        return "tile-sec";
    }
  }
  function renderExprTree(node, opts) {
    const wrap = document.createElement("div");
    wrap.className = "expr-node";
    wrap.dataset.nodeId = node.id;
    wrap.dataset.nodeType = node.type;
    if (opts.interactive) {
      wrap.classList.add("is-interactive");
      if (opts.selectedNodeId === node.id) wrap.classList.add("is-selected");
      if (opts.highlightedNodeId === node.id) wrap.classList.add("is-morphed");
      if (opts.armedDomino) wrap.classList.add("is-drop-ready");
      wrap.addEventListener("click", (e) => {
        e.stopPropagation();
        opts.onNodeClick?.(node.id, wrap);
      });
      wrap.addEventListener("pointerenter", (e) => {
        e.stopPropagation();
        opts.onNodeHover?.();
      });
    }
    switch (node.type) {
      case "const": {
        wrap.classList.add("tile-atom", "tile-const");
        wrap.textContent = node.value < 0 ? `\u2212${Math.abs(node.value)}` : String(node.value);
        return wrap;
      }
      case "func": {
        wrap.classList.add("tile-atom", trigClass(node.fn));
        const fnSpan = document.createElement("span");
        fnSpan.className = "fn-name";
        fnSpan.textContent = node.fn;
        wrap.appendChild(fnSpan);
        if (node.power > 1) {
          const sup = document.createElement("sup");
          sup.className = "fn-pow";
          sup.textContent = String(node.power);
          wrap.appendChild(sup);
        }
        const argSpan = document.createElement("span");
        argSpan.className = "fn-arg";
        argSpan.textContent = `(${node.arg === "-x" ? "\u2212x" : node.arg})`;
        wrap.appendChild(argSpan);
        return wrap;
      }
      case "neg": {
        wrap.classList.add("expr-group", "expr-neg");
        const minus = document.createElement("span");
        minus.className = "op-badge op-minus";
        minus.textContent = "\u2212";
        wrap.appendChild(minus);
        const needParen = node.child.type === "add" || node.child.type === "sub";
        if (needParen) {
          const lp = document.createElement("span");
          lp.className = "paren";
          lp.textContent = "(";
          wrap.appendChild(lp);
        }
        wrap.appendChild(renderExprTree(node.child, opts));
        if (needParen) {
          const rp = document.createElement("span");
          rp.className = "paren";
          rp.textContent = ")";
          wrap.appendChild(rp);
        }
        return wrap;
      }
      case "add": {
        wrap.classList.add("expr-group", "expr-add");
        node.terms.forEach((t, i) => {
          if (i > 0) {
            const op = document.createElement("span");
            op.className = "op-badge";
            op.textContent = "+";
            wrap.appendChild(op);
          }
          wrap.appendChild(renderExprTree(t, opts));
        });
        return wrap;
      }
      case "sub": {
        wrap.classList.add("expr-group", "expr-sub");
        wrap.appendChild(renderExprTree(node.left, opts));
        const op = document.createElement("span");
        op.className = "op-badge";
        op.textContent = "\u2212";
        wrap.appendChild(op);
        const needParen = node.right.type === "add" || node.right.type === "sub";
        if (needParen) {
          const lp = document.createElement("span");
          lp.className = "paren";
          lp.textContent = "(";
          wrap.appendChild(lp);
        }
        wrap.appendChild(renderExprTree(node.right, opts));
        if (needParen) {
          const rp = document.createElement("span");
          rp.className = "paren";
          rp.textContent = ")";
          wrap.appendChild(rp);
        }
        return wrap;
      }
      case "mul": {
        wrap.classList.add("expr-group", "expr-mul");
        node.factors.forEach((f, i) => {
          if (i > 0) {
            const op = document.createElement("span");
            op.className = "op-badge op-dot";
            op.textContent = "\xB7";
            wrap.appendChild(op);
          }
          const needParen = f.type === "add" || f.type === "sub";
          if (needParen) {
            const lp = document.createElement("span");
            lp.className = "paren";
            lp.textContent = "(";
            wrap.appendChild(lp);
          }
          wrap.appendChild(renderExprTree(f, opts));
          if (needParen) {
            const rp = document.createElement("span");
            rp.className = "paren";
            rp.textContent = ")";
            wrap.appendChild(rp);
          }
        });
        return wrap;
      }
      case "div": {
        wrap.classList.add("expr-group", "expr-div");
        const numBox = document.createElement("div");
        numBox.className = "frac-num";
        numBox.appendChild(renderExprTree(node.num, opts));
        const bar = document.createElement("div");
        bar.className = "frac-bar";
        const denBox = document.createElement("div");
        denBox.className = "frac-den";
        denBox.appendChild(renderExprTree(node.den, opts));
        wrap.appendChild(numBox);
        wrap.appendChild(bar);
        wrap.appendChild(denBox);
        return wrap;
      }
    }
  }
  function renderDominoTray(container, dominoIds, cb) {
    container.innerHTML = "";
    dominoIds.forEach((ruleId, idx) => {
      const def = DOMINO_CATALOG[ruleId];
      const card = document.createElement("button");
      card.type = "button";
      card.className = `domino-card cat-${def.category}`;
      if (cb.selectedDominoId === ruleId) card.classList.add("is-armed");
      card.dataset.dominoId = ruleId;
      card.setAttribute("aria-label", `${def.categoryLabel} domino ${idx + 1}`);
      card.innerHTML = `
      <div class="domino-head">
        <span class="domino-cat">${def.categoryLabel}</span>
        <span class="domino-key">${idx + 1}</span>
      </div>
      <div class="domino-body">
        <div class="domino-half domino-lhs">${def.lhsHtml}</div>
        <div class="domino-arrow" aria-hidden="true">\u2192</div>
        <div class="domino-half domino-rhs">${def.rhsHtml}</div>
      </div>
    `;
      card.addEventListener("pointerenter", () => cb.onHover());
      let startX = 0;
      let startY = 0;
      let isDragging = false;
      let ghost = null;
      const cleanupDrag = () => {
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        card.classList.remove("is-dragging");
        document.body.classList.remove("domino-dragging");
      };
      card.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        startX = e.clientX;
        startY = e.clientY;
        isDragging = false;
        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!isDragging && Math.hypot(dx, dy) > 10) {
            isDragging = true;
            card.classList.add("is-dragging");
            document.body.classList.add("domino-dragging");
            ghost = card.cloneNode(true);
            ghost.className = `domino-card cat-${def.category} domino-ghost`;
            document.body.appendChild(ghost);
          }
          if (isDragging && ghost) {
            ghost.style.left = `${ev.clientX}px`;
            ghost.style.top = `${ev.clientY}px`;
          }
        };
        const onUp = (ev) => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          if (isDragging) {
            cleanupDrag();
            cb.onDropDomino(ruleId, ev.clientX, ev.clientY);
          } else {
            cb.onSelectDomino(ruleId);
          }
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          cb.onSelectDomino(ruleId);
        }
      });
      container.appendChild(card);
    });
  }

  // src/main.ts
  var TrigDominoesGame = class {
    bg;
    sound;
    screen = "title";
    levelIndex = 0;
    currentExpr;
    targetExpr;
    initialComplexity = 1;
    targetComplexity = 1;
    undoStack = [];
    selectedDominoId = null;
    selectedNodeId = null;
    morphedNodeId = null;
    steps = 0;
    mistakes = 0;
    score = 0;
    streak = 0;
    hintIndex = 0;
    paused = false;
    rafId = 0;
    lastTs = 0;
    bestScore = 0;
    highestLevel = 0;
    levelClearTimeout = null;
    // DOM elements
    titleOverlay;
    hudLayer;
    levelClearOverlay;
    victoryOverlay;
    lhsContainer;
    rhsContainer;
    lhsPanel;
    gatePanel;
    dominoTray;
    spotBar;
    spotStatus;
    spotProbes;
    hintBanner;
    levelBadge;
    levelNameEl;
    scoreEl;
    compFill;
    compPctEl;
    btnUndo;
    btnReset;
    btnHint;
    btnMute;
    controlHintEl;
    constructor() {
      const canvas = document.getElementById("bg-canvas");
      this.bg = new OscilloscopeCanvas(canvas);
      this.sound = new SoundSystem();
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudLayer = document.getElementById("game-hud");
      this.levelClearOverlay = document.getElementById("level-clear-overlay");
      this.victoryOverlay = document.getElementById("victory-overlay");
      this.lhsContainer = document.getElementById("lhs-expr");
      this.rhsContainer = document.getElementById("rhs-expr");
      this.lhsPanel = document.getElementById("lhs-panel");
      this.gatePanel = document.getElementById("gate-panel");
      this.dominoTray = document.getElementById("domino-tray");
      this.spotBar = document.getElementById("spot-bar");
      this.spotStatus = document.getElementById("spot-status");
      this.spotProbes = document.getElementById("spot-probes");
      this.hintBanner = document.getElementById("hint-banner");
      this.levelBadge = document.getElementById("level-badge");
      this.levelNameEl = document.getElementById("level-name");
      this.scoreEl = document.getElementById("score-val");
      this.compFill = document.getElementById("comp-fill");
      this.compPctEl = document.getElementById("comp-pct");
      this.btnUndo = document.getElementById("btn-undo");
      this.btnReset = document.getElementById("btn-reset");
      this.btnHint = document.getElementById("btn-hint");
      this.btnMute = document.getElementById("btn-mute");
      this.controlHintEl = document.getElementById("control-hint");
      this.currentExpr = LEVELS[0].initialExpr();
      this.targetExpr = LEVELS[0].targetExpr();
      this.bindEvents();
      this.updateControlCopy();
      this.registerWindowHandle();
      this.loadLevel(0, false);
      this.setScreen("title");
      void this.initAsync();
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async initAsync() {
      await this.sound.init();
      this.updateMuteButton();
      const saved = await loadState("trig_dominoes_v1", {
        bestScore: 0,
        highestLevel: 0
      });
      this.bestScore = saved.bestScore || 0;
      this.highestLevel = saved.highestLevel || 0;
    }
    saveProgress() {
      this.bestScore = Math.max(this.bestScore, this.score);
      this.highestLevel = Math.max(this.highestLevel, this.levelIndex);
      void saveState("trig_dominoes_v1", {
        bestScore: this.bestScore,
        highestLevel: this.highestLevel
      });
    }
    updateControlCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHintEl.textContent = isTouch ? "Tap a domino, then tap a term \u2014 or drag directly onto the signal" : "Click or drag a domino onto a matching term \xB7 Keys 1\u20135 select \xB7 Z undo \xB7 H hint";
    }
    bindEvents() {
      window.addEventListener("resize", () => this.bg.resize());
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playSelect();
        this.startGame();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.sound.unlockAndStartBgm();
          this.sound.playSelect();
          this.startGame();
        }
      });
      document.getElementById("btn-next-level").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playSelect();
        if (this.levelIndex + 1 < LEVELS.length) {
          this.loadLevel(this.levelIndex + 1, true);
          this.setScreen("playing");
        } else {
          this.setScreen("victory");
        }
      });
      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playSelect();
        this.score = 0;
        this.streak = 0;
        this.loadLevel(0, true);
        this.setScreen("playing");
      });
      this.btnUndo.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.undoStep();
      });
      this.btnReset.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUndo();
        this.loadLevel(this.levelIndex, true);
      });
      this.btnHint.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.showHint();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      this.lhsPanel.addEventListener("click", () => {
        if (this.screen !== "playing") return;
        if (this.selectedDominoId) {
          this.trySnap(this.selectedDominoId, this.currentExpr.id, this.lhsPanel);
        } else {
          this.selectedNodeId = this.currentExpr.id;
          this.renderBoard();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.sound.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.sound.unlockAndStartBgm();
          this.sound.playSelect();
          this.startGame();
          return;
        }
        if (this.screen === "levelclear" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          document.getElementById("btn-next-level").click();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "z" || e.key === "Z") {
          this.undoStep();
        } else if (e.key === "r" || e.key === "R") {
          this.sound.playUndo();
          this.loadLevel(this.levelIndex, true);
        } else if (e.key === "h" || e.key === "H") {
          this.showHint();
        } else if (e.key === "Escape") {
          this.selectedDominoId = null;
          this.selectedNodeId = null;
          this.renderBoard();
        } else if (e.key >= "1" && e.key <= "6") {
          const idx = Number(e.key) - 1;
          const lvl = LEVELS[this.levelIndex];
          if (idx < lvl.dominoes.length) {
            this.handleDominoSelect(lvl.dominoes[idx]);
          }
        }
      });
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.btnMute.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.btnMute.classList.toggle("is-muted", muted);
    }
    setScreen(screen) {
      this.screen = screen;
      this.titleOverlay.classList.toggle("is-hidden", screen !== "title");
      this.hudLayer.classList.toggle("is-hidden", screen === "title");
      this.levelClearOverlay.classList.toggle("is-hidden", screen !== "levelclear");
      this.victoryOverlay.classList.toggle("is-hidden", screen !== "victory");
      if (screen === "victory") {
        const vicScore = document.getElementById("victory-score");
        vicScore.textContent = `${this.score.toLocaleString()} PTS`;
        this.saveProgress();
      }
    }
    startGame() {
      this.score = 0;
      this.streak = 0;
      this.loadLevel(0, false);
      this.setScreen("playing");
    }
    loadLevel(index, resetMistakes = true) {
      if (this.levelClearTimeout !== null) {
        window.clearTimeout(this.levelClearTimeout);
        this.levelClearTimeout = null;
      }
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = LEVELS[this.levelIndex];
      resetUidCounter();
      this.currentExpr = lvl.initialExpr();
      this.targetExpr = lvl.targetExpr();
      this.initialComplexity = Math.max(2, exprComplexity(this.currentExpr));
      this.targetComplexity = exprComplexity(this.targetExpr);
      this.undoStack = [];
      this.selectedDominoId = null;
      this.selectedNodeId = null;
      this.morphedNodeId = null;
      this.steps = 0;
      if (resetMistakes) this.mistakes = 0;
      this.hintIndex = 0;
      this.hintBanner.classList.add("is-hidden");
      this.gatePanel.classList.remove("is-unlocked");
      this.lhsPanel.classList.remove("is-error", "is-compressed");
      this.renderDefaultSpotCheck();
      this.renderBoard();
      this.updateHud();
    }
    computeCompressionPct() {
      if (structEqual(this.currentExpr, this.targetExpr)) return 100;
      const cur = exprComplexity(this.currentExpr);
      const span = Math.max(1, this.initialComplexity - this.targetComplexity);
      const progress = (this.initialComplexity - cur) / span;
      return Math.max(8, Math.min(92, Math.round(15 + progress * 77)));
    }
    updateHud() {
      const lvl = LEVELS[this.levelIndex];
      this.levelBadge.textContent = `${lvl.code} \xB7 ${this.levelIndex + 1}/${LEVELS.length}`;
      this.levelNameEl.textContent = `${lvl.title} \u2014 ${lvl.subtitle}`;
      this.scoreEl.textContent = String(this.score);
      const pct = this.computeCompressionPct();
      this.compFill.style.width = `${pct}%`;
      this.compPctEl.textContent = `${pct}%`;
      this.bg.setCompression(pct / 100);
      this.btnUndo.disabled = this.undoStack.length === 0;
    }
    renderDefaultSpotCheck() {
      this.spotBar.classList.remove("is-valid", "is-error");
      this.spotStatus.textContent = "LIVE NUMERIC SPOT-CHECKER \xB7 ARMED";
      this.spotProbes.innerHTML = TEST_ANGLES.map((ang) => {
        const val = evalExpr(this.currentExpr, ang);
        return `<span class="probe-chip">x=${ang.toFixed(2)} \u2192 <b>${val.toFixed(3)}</b></span>`;
      }).join("");
    }
    renderSpotCheckResult(res) {
      this.spotBar.classList.remove("is-valid", "is-error");
      this.spotBar.classList.add(res.valid ? "is-valid" : "is-error");
      this.spotStatus.textContent = res.reason;
      if (res.samples.length === 0) {
        this.spotProbes.innerHTML = "";
        return;
      }
      this.spotProbes.innerHTML = res.samples.map((s) => {
        if (s.passed) {
          return `<span class="probe-chip is-ok">x=${s.angle.toFixed(2)}: ${s.afterVal.toFixed(3)} \u2713</span>`;
        }
        const rhsStr = Number.isFinite(s.afterVal) ? s.afterVal.toFixed(3) : "ERR";
        return `<span class="probe-chip is-bad">x=${s.angle.toFixed(2)}: ${s.beforeVal.toFixed(3)} \u2260 ${rhsStr} \u2715</span>`;
      }).join("");
    }
    renderBoard() {
      this.lhsContainer.innerHTML = "";
      const lhsEl = renderExprTree(this.currentExpr, {
        interactive: this.screen === "playing",
        selectedNodeId: this.selectedNodeId,
        highlightedNodeId: this.morphedNodeId,
        armedDomino: this.selectedDominoId,
        onNodeClick: (nodeId, el) => this.handleNodeClick(nodeId, el),
        onNodeHover: () => this.sound.playHover()
      });
      this.lhsContainer.appendChild(lhsEl);
      this.rhsContainer.innerHTML = "";
      const rhsEl = renderExprTree(this.targetExpr, {
        interactive: false,
        selectedNodeId: null,
        highlightedNodeId: null,
        armedDomino: null
      });
      this.rhsContainer.appendChild(rhsEl);
      const lvl = LEVELS[this.levelIndex];
      renderDominoTray(this.dominoTray, lvl.dominoes, {
        selectedDominoId: this.selectedDominoId,
        onSelectDomino: (id) => this.handleDominoSelect(id),
        onDropDomino: (id, x, y) => this.handleDominoDrop(id, x, y),
        onHover: () => this.sound.playHover()
      });
    }
    handleDominoSelect(ruleId) {
      this.sound.unlockAndStartBgm();
      if (this.screen !== "playing") return;
      if (this.selectedNodeId) {
        const targetEl = this.lhsContainer.querySelector(
          `[data-node-id="${this.selectedNodeId}"]`
        );
        this.trySnap(ruleId, this.selectedNodeId, targetEl ?? this.lhsPanel);
        return;
      }
      if (this.selectedDominoId === ruleId) {
        const matchId = findMatchingNodeId(this.currentExpr, ruleId) ?? this.currentExpr.id;
        const targetEl = this.lhsContainer.querySelector(
          `[data-node-id="${matchId}"]`
        );
        this.trySnap(ruleId, matchId, targetEl ?? this.lhsPanel);
        return;
      }
      this.sound.playSelect();
      this.selectedDominoId = ruleId;
      this.renderBoard();
    }
    handleNodeClick(nodeId, el) {
      this.sound.unlockAndStartBgm();
      if (this.screen !== "playing") return;
      if (this.selectedDominoId) {
        this.trySnap(this.selectedDominoId, nodeId, el);
      } else {
        this.sound.playSelect();
        this.selectedNodeId = this.selectedNodeId === nodeId ? null : nodeId;
        this.renderBoard();
      }
    }
    handleDominoDrop(ruleId, clientX, clientY) {
      this.sound.unlockAndStartBgm();
      if (this.screen !== "playing") return;
      const hit = document.elementFromPoint(clientX, clientY);
      const nodeEl = hit?.closest("[data-node-id]");
      const inLhsPanel = Boolean(hit?.closest("#lhs-panel"));
      if (nodeEl && this.lhsContainer.contains(nodeEl)) {
        const nodeId = nodeEl.dataset.nodeId;
        this.trySnap(ruleId, nodeId, nodeEl);
      } else if (inLhsPanel) {
        this.trySnap(ruleId, this.currentExpr.id, this.lhsPanel);
      } else {
        this.sound.playSelect();
        this.selectedDominoId = ruleId;
        this.renderBoard();
      }
    }
    trySnap(ruleId, targetNodeId, anchorEl) {
      if (this.screen !== "playing") return false;
      const rect = (anchorEl ?? this.lhsPanel).getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const result = attemptDominoSnap(this.currentExpr, ruleId, targetNodeId);
      this.renderSpotCheckResult(result.spotCheck);
      if (!result.applied) {
        this.mistakes += 1;
        this.streak = 0;
        this.sound.playReject();
        this.bg.spawnShockwave(cx, cy, "#f87171", true);
        if (navigator.vibrate) navigator.vibrate([30, 20, 30]);
        this.lhsPanel.classList.remove("is-error");
        void this.lhsPanel.offsetWidth;
        this.lhsPanel.classList.add("is-error");
        window.setTimeout(() => this.lhsPanel.classList.remove("is-error"), 460);
        this.selectedDominoId = null;
        this.selectedNodeId = null;
        this.renderBoard();
        return false;
      }
      this.undoStack.push(cloneExpr(this.currentExpr));
      this.currentExpr = result.newRoot;
      this.steps += 1;
      this.streak += 1;
      this.morphedNodeId = result.matchedNodeId;
      this.selectedDominoId = null;
      this.selectedNodeId = null;
      this.hintBanner.classList.add("is-hidden");
      const cat = DOMINO_CATALOG[ruleId].category;
      const waveColor = cat === "pythagorean" ? "#22d3ee" : cat === "quotient" ? "#fbbf24" : cat === "reciprocal" || cat === "evenodd" ? "#e879f9" : "#34d399";
      this.sound.playSnapMorph();
      this.bg.spawnShockwave(cx, cy, waveColor, false);
      if (navigator.vibrate) navigator.vibrate(15);
      this.renderBoard();
      this.updateHud();
      if (structEqual(this.currentExpr, this.targetExpr)) {
        this.handleLevelClear();
      }
      return true;
    }
    handleLevelClear() {
      const lvl = LEVELS[this.levelIndex];
      const parBonus = this.steps <= lvl.parSteps ? 150 : 60;
      const cleanBonus = this.mistakes === 0 ? 100 : 0;
      const gained = 250 + parBonus + cleanBonus;
      this.score += gained;
      this.saveProgress();
      this.gatePanel.classList.add("is-unlocked");
      this.lhsPanel.classList.add("is-compressed");
      this.updateHud();
      const gateRect = this.gatePanel.getBoundingClientRect();
      this.bg.triggerGateClear(
        gateRect.left + gateRect.width / 2,
        gateRect.top + gateRect.height / 2
      );
      this.sound.playLevelClear();
      const clearTitle = document.getElementById("clear-title");
      const clearSub = document.getElementById("clear-sub");
      const clearStats = document.getElementById("clear-stats");
      const nextBtn = document.getElementById("btn-next-level");
      clearTitle.textContent = `${lvl.code} COMPRESSED`;
      clearSub.textContent = `${lvl.title} telemetry locked through bandwidth gate!`;
      clearStats.innerHTML = `
      <div class="stat-pill"><span>STEPS</span><b>${this.steps} / ${lvl.parSteps} PAR</b></div>
      <div class="stat-pill"><span>ERRORS</span><b>${this.mistakes}</b></div>
      <div class="stat-pill"><span>SCORE</span><b>+${gained}</b></div>
    `;
      nextBtn.textContent = this.levelIndex + 1 < LEVELS.length ? "NEXT CHANNEL \u2192" : "VIEW FINAL TELEMETRY \u2192";
      this.levelClearTimeout = window.setTimeout(() => {
        this.setScreen("levelclear");
      }, 620);
    }
    undoStep() {
      if (this.undoStack.length === 0 || this.screen !== "playing") return;
      this.currentExpr = this.undoStack.pop();
      this.selectedDominoId = null;
      this.selectedNodeId = null;
      this.morphedNodeId = null;
      this.sound.playUndo();
      this.renderDefaultSpotCheck();
      this.renderBoard();
      this.updateHud();
    }
    showHint() {
      if (this.screen !== "playing") return;
      const lvl = LEVELS[this.levelIndex];
      const msg = lvl.hints[Math.min(this.hintIndex, lvl.hints.length - 1)];
      this.hintIndex = Math.min(this.hintIndex + 1, lvl.hints.length - 1);
      this.hintBanner.textContent = `HINT \xB7 ${msg}`;
      this.hintBanner.classList.remove("is-hidden");
      this.sound.playHint();
    }
    loop = (ts) => {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      if (!this.paused) {
        this.bg.update(dt);
      }
      this.bg.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      return {
        screen: this.screen,
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        score: this.score,
        steps: this.steps,
        mistakes: this.mistakes,
        compressionPct: this.computeCompressionPct(),
        muted: this.sound.isMuted(),
        lhsText: exprToText(this.currentExpr),
        targetText: exprToText(this.targetExpr),
        selectedDominoId: this.selectedDominoId,
        selectedNodeId: this.selectedNodeId,
        lives: 3,
        player: {
          level: this.levelIndex + 1,
          score: this.score,
          streak: this.streak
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
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.bg.update(dt);
          }
          self.bg.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        applyDomino(dominoId, targetNodeId) {
          const id = targetNodeId ?? findMatchingNodeId(self.currentExpr, dominoId) ?? self.currentExpr.id;
          return self.trySnap(dominoId, id, self.lhsPanel);
        },
        loadLevel(index) {
          self.loadLevel(index, true);
          self.setScreen("playing");
        }
      };
      window.game = handle;
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      new TrigDominoesGame();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvbWF0aC90cmlnRW5naW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NhbnZhc0JnLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgRG9taW5vRGVmLFxuICBEb21pbm9SdWxlSWQsXG4gIEV4cHJOb2RlLFxuICBTcG90Q2hlY2tSZXN1bHQsXG4gIFNwb3RDaGVja1NhbXBsZSxcbiAgVHJpZ0FyZyxcbiAgVHJpZ0ZuLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmxldCBfbmV4dElkID0gMTtcbmV4cG9ydCBmdW5jdGlvbiB1aWQoKTogc3RyaW5nIHtcbiAgcmV0dXJuIGBuJHtfbmV4dElkKyt9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlc2V0VWlkQ291bnRlcigpOiB2b2lkIHtcbiAgX25leHRJZCA9IDE7XG59XG5cbi8vIC0tLS0tLS0tLS0gQVNUIENvbnN0cnVjdG9ycyAtLS0tLS0tLS0tXG5cbmV4cG9ydCBmdW5jdGlvbiBudW0odmFsdWU6IG51bWJlcik6IEV4cHJOb2RlIHtcbiAgcmV0dXJuIHsgaWQ6IHVpZCgpLCB0eXBlOiAnY29uc3QnLCB2YWx1ZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm4obmFtZTogVHJpZ0ZuLCBhcmc6IFRyaWdBcmcgPSAneCcsIHBvd2VyID0gMSk6IEV4cHJOb2RlIHtcbiAgcmV0dXJuIHsgaWQ6IHVpZCgpLCB0eXBlOiAnZnVuYycsIGZuOiBuYW1lLCBhcmcsIHBvd2VyIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBuZWcoY2hpbGQ6IEV4cHJOb2RlKTogRXhwck5vZGUge1xuICByZXR1cm4geyBpZDogdWlkKCksIHR5cGU6ICduZWcnLCBjaGlsZCB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYWRkKC4uLnRlcm1zOiBFeHByTm9kZVtdKTogRXhwck5vZGUge1xuICByZXR1cm4geyBpZDogdWlkKCksIHR5cGU6ICdhZGQnLCB0ZXJtcyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3ViKGxlZnQ6IEV4cHJOb2RlLCByaWdodDogRXhwck5vZGUpOiBFeHByTm9kZSB7XG4gIHJldHVybiB7IGlkOiB1aWQoKSwgdHlwZTogJ3N1YicsIGxlZnQsIHJpZ2h0IH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtdWwoLi4uZmFjdG9yczogRXhwck5vZGVbXSk6IEV4cHJOb2RlIHtcbiAgcmV0dXJuIHsgaWQ6IHVpZCgpLCB0eXBlOiAnbXVsJywgZmFjdG9ycyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGl2KG51bWVyYXRvcjogRXhwck5vZGUsIGRlbm9taW5hdG9yOiBFeHByTm9kZSk6IEV4cHJOb2RlIHtcbiAgcmV0dXJuIHsgaWQ6IHVpZCgpLCB0eXBlOiAnZGl2JywgbnVtOiBudW1lcmF0b3IsIGRlbjogZGVub21pbmF0b3IgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsb25lRXhwcihub2RlOiBFeHByTm9kZSk6IEV4cHJOb2RlIHtcbiAgc3dpdGNoIChub2RlLnR5cGUpIHtcbiAgICBjYXNlICdjb25zdCc6XG4gICAgICByZXR1cm4geyBpZDogdWlkKCksIHR5cGU6ICdjb25zdCcsIHZhbHVlOiBub2RlLnZhbHVlIH07XG4gICAgY2FzZSAnZnVuYyc6XG4gICAgICByZXR1cm4geyBpZDogdWlkKCksIHR5cGU6ICdmdW5jJywgZm46IG5vZGUuZm4sIGFyZzogbm9kZS5hcmcsIHBvd2VyOiBub2RlLnBvd2VyIH07XG4gICAgY2FzZSAnbmVnJzpcbiAgICAgIHJldHVybiB7IGlkOiB1aWQoKSwgdHlwZTogJ25lZycsIGNoaWxkOiBjbG9uZUV4cHIobm9kZS5jaGlsZCkgfTtcbiAgICBjYXNlICdhZGQnOlxuICAgICAgcmV0dXJuIHsgaWQ6IHVpZCgpLCB0eXBlOiAnYWRkJywgdGVybXM6IG5vZGUudGVybXMubWFwKGNsb25lRXhwcikgfTtcbiAgICBjYXNlICdzdWInOlxuICAgICAgcmV0dXJuIHsgaWQ6IHVpZCgpLCB0eXBlOiAnc3ViJywgbGVmdDogY2xvbmVFeHByKG5vZGUubGVmdCksIHJpZ2h0OiBjbG9uZUV4cHIobm9kZS5yaWdodCkgfTtcbiAgICBjYXNlICdtdWwnOlxuICAgICAgcmV0dXJuIHsgaWQ6IHVpZCgpLCB0eXBlOiAnbXVsJywgZmFjdG9yczogbm9kZS5mYWN0b3JzLm1hcChjbG9uZUV4cHIpIH07XG4gICAgY2FzZSAnZGl2JzpcbiAgICAgIHJldHVybiB7IGlkOiB1aWQoKSwgdHlwZTogJ2RpdicsIG51bTogY2xvbmVFeHByKG5vZGUubnVtKSwgZGVuOiBjbG9uZUV4cHIobm9kZS5kZW4pIH07XG4gIH1cbn1cblxuLy8gLS0tLS0tLS0tLSBQbGFpbi1UZXh0IEZvcm1hdHRpbmcgKGZvciB0ZWxlbWV0cnkgJiBkZWJ1ZykgLS0tLS0tLS0tLVxuXG5leHBvcnQgZnVuY3Rpb24gZXhwclRvVGV4dChub2RlOiBFeHByTm9kZSk6IHN0cmluZyB7XG4gIHN3aXRjaCAobm9kZS50eXBlKSB7XG4gICAgY2FzZSAnY29uc3QnOlxuICAgICAgcmV0dXJuIFN0cmluZyhub2RlLnZhbHVlKTtcbiAgICBjYXNlICdmdW5jJzoge1xuICAgICAgY29uc3QgcG93ID0gbm9kZS5wb3dlciA9PT0gMiA/ICdeMicgOiBub2RlLnBvd2VyID4gMiA/IGBeJHtub2RlLnBvd2VyfWAgOiAnJztcbiAgICAgIHJldHVybiBgJHtub2RlLmZufSR7cG93fSgke25vZGUuYXJnfSlgO1xuICAgIH1cbiAgICBjYXNlICduZWcnOiB7XG4gICAgICBjb25zdCBpbm5lciA9IGV4cHJUb1RleHQobm9kZS5jaGlsZCk7XG4gICAgICBpZiAobm9kZS5jaGlsZC50eXBlID09PSAnYWRkJyB8fCBub2RlLmNoaWxkLnR5cGUgPT09ICdzdWInKSByZXR1cm4gYC0oJHtpbm5lcn0pYDtcbiAgICAgIHJldHVybiBgLSR7aW5uZXJ9YDtcbiAgICB9XG4gICAgY2FzZSAnYWRkJzpcbiAgICAgIHJldHVybiBub2RlLnRlcm1zLm1hcChleHByVG9UZXh0KS5qb2luKCcgKyAnKTtcbiAgICBjYXNlICdzdWInOiB7XG4gICAgICBjb25zdCByID1cbiAgICAgICAgbm9kZS5yaWdodC50eXBlID09PSAnYWRkJyB8fCBub2RlLnJpZ2h0LnR5cGUgPT09ICdzdWInXG4gICAgICAgICAgPyBgKCR7ZXhwclRvVGV4dChub2RlLnJpZ2h0KX0pYFxuICAgICAgICAgIDogZXhwclRvVGV4dChub2RlLnJpZ2h0KTtcbiAgICAgIHJldHVybiBgJHtleHByVG9UZXh0KG5vZGUubGVmdCl9IC0gJHtyfWA7XG4gICAgfVxuICAgIGNhc2UgJ211bCc6XG4gICAgICByZXR1cm4gbm9kZS5mYWN0b3JzXG4gICAgICAgIC5tYXAoKGYpID0+IChmLnR5cGUgPT09ICdhZGQnIHx8IGYudHlwZSA9PT0gJ3N1YicgPyBgKCR7ZXhwclRvVGV4dChmKX0pYCA6IGV4cHJUb1RleHQoZikpKVxuICAgICAgICAuam9pbignICogJyk7XG4gICAgY2FzZSAnZGl2Jzoge1xuICAgICAgY29uc3QgbiA9XG4gICAgICAgIG5vZGUubnVtLnR5cGUgPT09ICdhZGQnIHx8IG5vZGUubnVtLnR5cGUgPT09ICdzdWInXG4gICAgICAgICAgPyBgKCR7ZXhwclRvVGV4dChub2RlLm51bSl9KWBcbiAgICAgICAgICA6IGV4cHJUb1RleHQobm9kZS5udW0pO1xuICAgICAgY29uc3QgZCA9XG4gICAgICAgIG5vZGUuZGVuLnR5cGUgPT09ICdhZGQnIHx8IG5vZGUuZGVuLnR5cGUgPT09ICdzdWInIHx8IG5vZGUuZGVuLnR5cGUgPT09ICdtdWwnXG4gICAgICAgICAgPyBgKCR7ZXhwclRvVGV4dChub2RlLmRlbil9KWBcbiAgICAgICAgICA6IGV4cHJUb1RleHQobm9kZS5kZW4pO1xuICAgICAgcmV0dXJuIGAke259IC8gJHtkfWA7XG4gICAgfVxuICB9XG59XG5cbi8vIC0tLS0tLS0tLS0gQ29tcGxleGl0eSAoQmFuZHdpZHRoIFdlaWdodCkgLS0tLS0tLS0tLVxuXG5leHBvcnQgZnVuY3Rpb24gZXhwckNvbXBsZXhpdHkobm9kZTogRXhwck5vZGUpOiBudW1iZXIge1xuICBzd2l0Y2ggKG5vZGUudHlwZSkge1xuICAgIGNhc2UgJ2NvbnN0JzpcbiAgICAgIHJldHVybiAxO1xuICAgIGNhc2UgJ2Z1bmMnOlxuICAgICAgcmV0dXJuIChub2RlLmFyZyA9PT0gJ3gnID8gMiA6IDMpICsgKG5vZGUucG93ZXIgPiAxID8gMSA6IDApO1xuICAgIGNhc2UgJ25lZyc6XG4gICAgICByZXR1cm4gMSArIGV4cHJDb21wbGV4aXR5KG5vZGUuY2hpbGQpO1xuICAgIGNhc2UgJ2FkZCc6XG4gICAgICByZXR1cm4gMSArIG5vZGUudGVybXMucmVkdWNlKChzLCB0KSA9PiBzICsgZXhwckNvbXBsZXhpdHkodCksIDApO1xuICAgIGNhc2UgJ3N1Yic6XG4gICAgICByZXR1cm4gMSArIGV4cHJDb21wbGV4aXR5KG5vZGUubGVmdCkgKyBleHByQ29tcGxleGl0eShub2RlLnJpZ2h0KTtcbiAgICBjYXNlICdtdWwnOlxuICAgICAgcmV0dXJuIDEgKyBub2RlLmZhY3RvcnMucmVkdWNlKChzLCBmKSA9PiBzICsgZXhwckNvbXBsZXhpdHkoZiksIDApO1xuICAgIGNhc2UgJ2Rpdic6XG4gICAgICByZXR1cm4gMiArIGV4cHJDb21wbGV4aXR5KG5vZGUubnVtKSArIGV4cHJDb21wbGV4aXR5KG5vZGUuZGVuKTtcbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tIE51bWVyaWNhbCBFdmFsdWF0aW9uICYgTGl2ZSBTcG90LUNoZWNraW5nIC0tLS0tLS0tLS1cblxuZXhwb3J0IGNvbnN0IFRFU1RfQU5HTEVTID0gWzAuMzcsIDEuMTMsIDIuNDFdO1xuXG5leHBvcnQgZnVuY3Rpb24gZXZhbEV4cHIobm9kZTogRXhwck5vZGUsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIHN3aXRjaCAobm9kZS50eXBlKSB7XG4gICAgY2FzZSAnY29uc3QnOlxuICAgICAgcmV0dXJuIG5vZGUudmFsdWU7XG4gICAgY2FzZSAnZnVuYyc6IHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gbm9kZS5hcmcgPT09ICcyeCcgPyAyICogeCA6IG5vZGUuYXJnID09PSAnLXgnID8gLXggOiB4O1xuICAgICAgbGV0IGJhc2UgPSAwO1xuICAgICAgc3dpdGNoIChub2RlLmZuKSB7XG4gICAgICAgIGNhc2UgJ3Npbic6XG4gICAgICAgICAgYmFzZSA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnY29zJzpcbiAgICAgICAgICBiYXNlID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICd0YW4nOlxuICAgICAgICAgIGJhc2UgPSBNYXRoLnRhbihhbmdsZSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3NlYyc6XG4gICAgICAgICAgYmFzZSA9IDEgLyBNYXRoLmNvcyhhbmdsZSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2NzYyc6XG4gICAgICAgICAgYmFzZSA9IDEgLyBNYXRoLnNpbihhbmdsZSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2NvdCc6XG4gICAgICAgICAgYmFzZSA9IE1hdGguY29zKGFuZ2xlKSAvIE1hdGguc2luKGFuZ2xlKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIHJldHVybiBNYXRoLnBvdyhiYXNlLCBub2RlLnBvd2VyKTtcbiAgICB9XG4gICAgY2FzZSAnbmVnJzpcbiAgICAgIHJldHVybiAtZXZhbEV4cHIobm9kZS5jaGlsZCwgeCk7XG4gICAgY2FzZSAnYWRkJzpcbiAgICAgIHJldHVybiBub2RlLnRlcm1zLnJlZHVjZSgoYWNjLCB0KSA9PiBhY2MgKyBldmFsRXhwcih0LCB4KSwgMCk7XG4gICAgY2FzZSAnc3ViJzpcbiAgICAgIHJldHVybiBldmFsRXhwcihub2RlLmxlZnQsIHgpIC0gZXZhbEV4cHIobm9kZS5yaWdodCwgeCk7XG4gICAgY2FzZSAnbXVsJzpcbiAgICAgIHJldHVybiBub2RlLmZhY3RvcnMucmVkdWNlKChhY2MsIGYpID0+IGFjYyAqIGV2YWxFeHByKGYsIHgpLCAxKTtcbiAgICBjYXNlICdkaXYnOlxuICAgICAgcmV0dXJuIGV2YWxFeHByKG5vZGUubnVtLCB4KSAvIGV2YWxFeHByKG5vZGUuZGVuLCB4KTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc3BvdENoZWNrRXF1aXZhbGVuY2UoYmVmb3JlOiBFeHByTm9kZSwgYWZ0ZXI6IEV4cHJOb2RlKTogU3BvdENoZWNrUmVzdWx0IHtcbiAgY29uc3Qgc2FtcGxlczogU3BvdENoZWNrU2FtcGxlW10gPSBbXTtcbiAgbGV0IGFsbFBhc3NlZCA9IHRydWU7XG4gIGZvciAoY29uc3QgYW5nbGUgb2YgVEVTVF9BTkdMRVMpIHtcbiAgICBjb25zdCBiZWZvcmVWYWwgPSBldmFsRXhwcihiZWZvcmUsIGFuZ2xlKTtcbiAgICBjb25zdCBhZnRlclZhbCA9IGV2YWxFeHByKGFmdGVyLCBhbmdsZSk7XG4gICAgY29uc3QgcGFzc2VkID1cbiAgICAgIE51bWJlci5pc0Zpbml0ZShiZWZvcmVWYWwpICYmXG4gICAgICBOdW1iZXIuaXNGaW5pdGUoYWZ0ZXJWYWwpICYmXG4gICAgICBNYXRoLmFicyhiZWZvcmVWYWwgLSBhZnRlclZhbCkgPCAxZS02O1xuICAgIGlmICghcGFzc2VkKSBhbGxQYXNzZWQgPSBmYWxzZTtcbiAgICBzYW1wbGVzLnB1c2goeyBhbmdsZSwgYmVmb3JlVmFsLCBhZnRlclZhbCwgcGFzc2VkIH0pO1xuICB9XG4gIGNvbnN0IGZhaWxTYW1wbGUgPSBzYW1wbGVzLmZpbmQoKHMpID0+ICFzLnBhc3NlZCk7XG4gIHJldHVybiB7XG4gICAgdmFsaWQ6IGFsbFBhc3NlZCxcbiAgICByZWFzb246IGFsbFBhc3NlZFxuICAgICAgPyAnU1BPVC1DSEVDSyBMT0NLRUQgXHUwMEI3IEVRVUlWQUxFTlQgQUNST1NTIEFMTCBBTkdMRVMnXG4gICAgICA6IGBTSUdOQUwgTUlTTUFUQ0ggQCB4PSR7ZmFpbFNhbXBsZSEuYW5nbGUudG9GaXhlZCgyKX06ICR7ZmFpbFNhbXBsZSEuYmVmb3JlVmFsLnRvRml4ZWQoMyl9IFx1MjI2MCAke2ZhaWxTYW1wbGUhLmFmdGVyVmFsLnRvRml4ZWQoMyl9YCxcbiAgICBzYW1wbGVzLFxuICB9O1xufVxuXG4vLyAtLS0tLS0tLS0tIFN0cnVjdHVyYWwgRXF1YWxpdHkgKGZvciBjaGVja2luZyBpZiBMSFMgPT0gVGFyZ2V0IFJIUykgLS0tLS0tLS0tLVxuXG5leHBvcnQgZnVuY3Rpb24gc3RydWN0RXF1YWwoYTogRXhwck5vZGUsIGI6IEV4cHJOb2RlKTogYm9vbGVhbiB7XG4gIGlmIChhLnR5cGUgIT09IGIudHlwZSkge1xuICAgIC8vIEFsbG93IGNvbnN0KC0xKSA9PSBuZWcoY29uc3QoMSkpXG4gICAgaWYgKGEudHlwZSA9PT0gJ2NvbnN0JyAmJiBiLnR5cGUgPT09ICduZWcnICYmIGIuY2hpbGQudHlwZSA9PT0gJ2NvbnN0Jykge1xuICAgICAgcmV0dXJuIGEudmFsdWUgPT09IC1iLmNoaWxkLnZhbHVlO1xuICAgIH1cbiAgICBpZiAoYi50eXBlID09PSAnY29uc3QnICYmIGEudHlwZSA9PT0gJ25lZycgJiYgYS5jaGlsZC50eXBlID09PSAnY29uc3QnKSB7XG4gICAgICByZXR1cm4gYi52YWx1ZSA9PT0gLWEuY2hpbGQudmFsdWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBzd2l0Y2ggKGEudHlwZSkge1xuICAgIGNhc2UgJ2NvbnN0JzpcbiAgICAgIHJldHVybiBhLnZhbHVlID09PSAoYiBhcyB0eXBlb2YgYSkudmFsdWU7XG4gICAgY2FzZSAnZnVuYyc6IHtcbiAgICAgIGNvbnN0IGJmID0gYiBhcyB0eXBlb2YgYTtcbiAgICAgIHJldHVybiBhLmZuID09PSBiZi5mbiAmJiBhLmFyZyA9PT0gYmYuYXJnICYmIGEucG93ZXIgPT09IGJmLnBvd2VyO1xuICAgIH1cbiAgICBjYXNlICduZWcnOlxuICAgICAgcmV0dXJuIHN0cnVjdEVxdWFsKGEuY2hpbGQsIChiIGFzIHR5cGVvZiBhKS5jaGlsZCk7XG4gICAgY2FzZSAnYWRkJzoge1xuICAgICAgY29uc3QgYmEgPSBiIGFzIHR5cGVvZiBhO1xuICAgICAgaWYgKGEudGVybXMubGVuZ3RoICE9PSBiYS50ZXJtcy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICAgIHJldHVybiBhLnRlcm1zLmV2ZXJ5KCh0LCBpKSA9PiBzdHJ1Y3RFcXVhbCh0LCBiYS50ZXJtc1tpXSkpO1xuICAgIH1cbiAgICBjYXNlICdzdWInOiB7XG4gICAgICBjb25zdCBicyA9IGIgYXMgdHlwZW9mIGE7XG4gICAgICByZXR1cm4gc3RydWN0RXF1YWwoYS5sZWZ0LCBicy5sZWZ0KSAmJiBzdHJ1Y3RFcXVhbChhLnJpZ2h0LCBicy5yaWdodCk7XG4gICAgfVxuICAgIGNhc2UgJ211bCc6IHtcbiAgICAgIGNvbnN0IGJtID0gYiBhcyB0eXBlb2YgYTtcbiAgICAgIGlmIChhLmZhY3RvcnMubGVuZ3RoICE9PSBibS5mYWN0b3JzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICAgICAgcmV0dXJuIGEuZmFjdG9ycy5ldmVyeSgoZiwgaSkgPT4gc3RydWN0RXF1YWwoZiwgYm0uZmFjdG9yc1tpXSkpO1xuICAgIH1cbiAgICBjYXNlICdkaXYnOiB7XG4gICAgICBjb25zdCBiZCA9IGIgYXMgdHlwZW9mIGE7XG4gICAgICByZXR1cm4gc3RydWN0RXF1YWwoYS5udW0sIGJkLm51bSkgJiYgc3RydWN0RXF1YWwoYS5kZW4sIGJkLmRlbik7XG4gICAgfVxuICB9XG59XG5cbi8vIC0tLS0tLS0tLS0gVHJlZSBOYXZpZ2F0aW9uICYgUmVwbGFjZW1lbnQgLS0tLS0tLS0tLVxuXG5leHBvcnQgZnVuY3Rpb24gZmluZE5vZGVCeUlkKHJvb3Q6IEV4cHJOb2RlLCBpZDogc3RyaW5nKTogRXhwck5vZGUgfCBudWxsIHtcbiAgaWYgKHJvb3QuaWQgPT09IGlkKSByZXR1cm4gcm9vdDtcbiAgc3dpdGNoIChyb290LnR5cGUpIHtcbiAgICBjYXNlICdjb25zdCc6XG4gICAgY2FzZSAnZnVuYyc6XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICBjYXNlICduZWcnOlxuICAgICAgcmV0dXJuIGZpbmROb2RlQnlJZChyb290LmNoaWxkLCBpZCk7XG4gICAgY2FzZSAnYWRkJzpcbiAgICAgIGZvciAoY29uc3QgdCBvZiByb290LnRlcm1zKSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IGZpbmROb2RlQnlJZCh0LCBpZCk7XG4gICAgICAgIGlmIChoaXQpIHJldHVybiBoaXQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICBjYXNlICdzdWInOlxuICAgICAgcmV0dXJuIGZpbmROb2RlQnlJZChyb290LmxlZnQsIGlkKSA/PyBmaW5kTm9kZUJ5SWQocm9vdC5yaWdodCwgaWQpO1xuICAgIGNhc2UgJ211bCc6XG4gICAgICBmb3IgKGNvbnN0IGYgb2Ygcm9vdC5mYWN0b3JzKSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IGZpbmROb2RlQnlJZChmLCBpZCk7XG4gICAgICAgIGlmIChoaXQpIHJldHVybiBoaXQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICBjYXNlICdkaXYnOlxuICAgICAgcmV0dXJuIGZpbmROb2RlQnlJZChyb290Lm51bSwgaWQpID8/IGZpbmROb2RlQnlJZChyb290LmRlbiwgaWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZXBsYWNlTm9kZUJ5SWQocm9vdDogRXhwck5vZGUsIHRhcmdldElkOiBzdHJpbmcsIHJlcGxhY2VtZW50OiBFeHByTm9kZSk6IEV4cHJOb2RlIHtcbiAgaWYgKHJvb3QuaWQgPT09IHRhcmdldElkKSByZXR1cm4gcmVwbGFjZW1lbnQ7XG4gIHN3aXRjaCAocm9vdC50eXBlKSB7XG4gICAgY2FzZSAnY29uc3QnOlxuICAgIGNhc2UgJ2Z1bmMnOlxuICAgICAgcmV0dXJuIHJvb3Q7XG4gICAgY2FzZSAnbmVnJzpcbiAgICAgIHJldHVybiB7IC4uLnJvb3QsIGNoaWxkOiByZXBsYWNlTm9kZUJ5SWQocm9vdC5jaGlsZCwgdGFyZ2V0SWQsIHJlcGxhY2VtZW50KSB9O1xuICAgIGNhc2UgJ2FkZCc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICAuLi5yb290LFxuICAgICAgICB0ZXJtczogcm9vdC50ZXJtcy5tYXAoKHQpID0+IHJlcGxhY2VOb2RlQnlJZCh0LCB0YXJnZXRJZCwgcmVwbGFjZW1lbnQpKSxcbiAgICAgIH07XG4gICAgY2FzZSAnc3ViJzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIC4uLnJvb3QsXG4gICAgICAgIGxlZnQ6IHJlcGxhY2VOb2RlQnlJZChyb290LmxlZnQsIHRhcmdldElkLCByZXBsYWNlbWVudCksXG4gICAgICAgIHJpZ2h0OiByZXBsYWNlTm9kZUJ5SWQocm9vdC5yaWdodCwgdGFyZ2V0SWQsIHJlcGxhY2VtZW50KSxcbiAgICAgIH07XG4gICAgY2FzZSAnbXVsJzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIC4uLnJvb3QsXG4gICAgICAgIGZhY3RvcnM6IHJvb3QuZmFjdG9ycy5tYXAoKGYpID0+IHJlcGxhY2VOb2RlQnlJZChmLCB0YXJnZXRJZCwgcmVwbGFjZW1lbnQpKSxcbiAgICAgIH07XG4gICAgY2FzZSAnZGl2JzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIC4uLnJvb3QsXG4gICAgICAgIG51bTogcmVwbGFjZU5vZGVCeUlkKHJvb3QubnVtLCB0YXJnZXRJZCwgcmVwbGFjZW1lbnQpLFxuICAgICAgICBkZW46IHJlcGxhY2VOb2RlQnlJZChyb290LmRlbiwgdGFyZ2V0SWQsIHJlcGxhY2VtZW50KSxcbiAgICAgIH07XG4gIH1cbn1cblxuLy8gLS0tLS0tLS0tLSBEb21pbm8gQ2F0YWxvZyAtLS0tLS0tLS0tXG5cbmV4cG9ydCBjb25zdCBET01JTk9fQ0FUQUxPRzogUmVjb3JkPERvbWlub1J1bGVJZCwgRG9taW5vRGVmPiA9IHtcbiAgcHl0aF9zaW4yX2NvczI6IHtcbiAgICBpZDogJ3B5dGhfc2luMl9jb3MyJyxcbiAgICBjYXRlZ29yeTogJ3B5dGhhZ29yZWFuJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUFlUSEFHT1JFQU4nLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtc2luXCI+c2luXHUwMEIyKHgpPC9zcGFuPiArIDxzcGFuIGNsYXNzPVwidC1jb3NcIj5jb3NcdTAwQjIoeCk8L3NwYW4+JyxcbiAgICByaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LWNvbnN0XCI+MTwvc3Bhbj4nLFxuICB9LFxuICBweXRoXzFfbWludXNfY29zMjoge1xuICAgIGlkOiAncHl0aF8xX21pbnVzX2NvczInLFxuICAgIGNhdGVnb3J5OiAncHl0aGFnb3JlYW4nLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdQWVRIQUdPUkVBTicsXG4gICAgbGhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1jb25zdFwiPjE8L3NwYW4+IFx1MjIxMiA8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zXHUwMEIyKHgpPC9zcGFuPicsXG4gICAgcmhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1zaW5cIj5zaW5cdTAwQjIoeCk8L3NwYW4+JyxcbiAgfSxcbiAgcHl0aF8xX21pbnVzX3NpbjI6IHtcbiAgICBpZDogJ3B5dGhfMV9taW51c19zaW4yJyxcbiAgICBjYXRlZ29yeTogJ3B5dGhhZ29yZWFuJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUFlUSEFHT1JFQU4nLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29uc3RcIj4xPC9zcGFuPiBcdTIyMTIgPHNwYW4gY2xhc3M9XCJ0LXNpblwiPnNpblx1MDBCMih4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zXHUwMEIyKHgpPC9zcGFuPicsXG4gIH0sXG4gIHB5dGhfc2VjMl9taW51c18xOiB7XG4gICAgaWQ6ICdweXRoX3NlYzJfbWludXNfMScsXG4gICAgY2F0ZWdvcnk6ICdweXRoYWdvcmVhbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1BZVEhBR09SRUFOJyxcbiAgICBsaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXNlY1wiPnNlY1x1MDBCMih4KTwvc3Bhbj4gXHUyMjEyIDxzcGFuIGNsYXNzPVwidC1jb25zdFwiPjE8L3NwYW4+JyxcbiAgICByaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXRhblwiPnRhblx1MDBCMih4KTwvc3Bhbj4nLFxuICB9LFxuICBweXRoXzFfcGx1c190YW4yOiB7XG4gICAgaWQ6ICdweXRoXzFfcGx1c190YW4yJyxcbiAgICBjYXRlZ29yeTogJ3B5dGhhZ29yZWFuJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUFlUSEFHT1JFQU4nLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29uc3RcIj4xPC9zcGFuPiArIDxzcGFuIGNsYXNzPVwidC10YW5cIj50YW5cdTAwQjIoeCk8L3NwYW4+JyxcbiAgICByaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXNlY1wiPnNlY1x1MDBCMih4KTwvc3Bhbj4nLFxuICB9LFxuICByZWNpcF9zZWM6IHtcbiAgICBpZDogJ3JlY2lwX3NlYycsXG4gICAgY2F0ZWdvcnk6ICdyZWNpcHJvY2FsJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUkVDSVBST0NBTCcsXG4gICAgbGhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1zZWNcIj5zZWMoeCk8L3NwYW4+JyxcbiAgICByaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LWNvbnN0XCI+MTwvc3Bhbj4gLyA8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKHgpPC9zcGFuPicsXG4gIH0sXG4gIHJlY2lwX2NzYzoge1xuICAgIGlkOiAncmVjaXBfY3NjJyxcbiAgICBjYXRlZ29yeTogJ3JlY2lwcm9jYWwnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdSRUNJUFJPQ0FMJyxcbiAgICBsaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXNlY1wiPmNzYyh4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29uc3RcIj4xPC9zcGFuPiAvIDxzcGFuIGNsYXNzPVwidC1zaW5cIj5zaW4oeCk8L3NwYW4+JyxcbiAgfSxcbiAgcmVjaXBfY290OiB7XG4gICAgaWQ6ICdyZWNpcF9jb3QnLFxuICAgIGNhdGVnb3J5OiAncmVjaXByb2NhbCcsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1JFQ0lQUk9DQUwnLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtc2VjXCI+Y290KHgpPC9zcGFuPicsXG4gICAgcmhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1jb25zdFwiPjE8L3NwYW4+IC8gPHNwYW4gY2xhc3M9XCJ0LXRhblwiPnRhbih4KTwvc3Bhbj4nLFxuICB9LFxuICBxdW90X3Rhbjoge1xuICAgIGlkOiAncXVvdF90YW4nLFxuICAgIGNhdGVnb3J5OiAncXVvdGllbnQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdRVU9USUVOVCcsXG4gICAgbGhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC10YW5cIj50YW4oeCk8L3NwYW4+JyxcbiAgICByaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXNpblwiPnNpbih4KTwvc3Bhbj4gLyA8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKHgpPC9zcGFuPicsXG4gIH0sXG4gIHF1b3RfY290OiB7XG4gICAgaWQ6ICdxdW90X2NvdCcsXG4gICAgY2F0ZWdvcnk6ICdxdW90aWVudCcsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1FVT1RJRU5UJyxcbiAgICBsaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXNlY1wiPmNvdCh4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKHgpPC9zcGFuPiAvIDxzcGFuIGNsYXNzPVwidC1zaW5cIj5zaW4oeCk8L3NwYW4+JyxcbiAgfSxcbiAgcXVvdF9zaW5fb3Zlcl9jb3M6IHtcbiAgICBpZDogJ3F1b3Rfc2luX292ZXJfY29zJyxcbiAgICBjYXRlZ29yeTogJ3F1b3RpZW50JyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUVVPVElFTlQnLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtc2luXCI+c2luKHgpPC9zcGFuPiAvIDxzcGFuIGNsYXNzPVwidC1jb3NcIj5jb3MoeCk8L3NwYW4+JyxcbiAgICByaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXRhblwiPnRhbih4KTwvc3Bhbj4nLFxuICB9LFxuICBlb19zaW5fbmVnOiB7XG4gICAgaWQ6ICdlb19zaW5fbmVnJyxcbiAgICBjYXRlZ29yeTogJ2V2ZW5vZGQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdFVkVOIC8gT0REJyxcbiAgICBsaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXNpblwiPnNpbihcdTIyMTJ4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICdcdTIyMTI8c3BhbiBjbGFzcz1cInQtc2luXCI+c2luKHgpPC9zcGFuPicsXG4gIH0sXG4gIGVvX2Nvc19uZWc6IHtcbiAgICBpZDogJ2VvX2Nvc19uZWcnLFxuICAgIGNhdGVnb3J5OiAnZXZlbm9kZCcsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0VWRU4gLyBPREQnLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKFx1MjIxMngpPC9zcGFuPicsXG4gICAgcmhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1jb3NcIj5jb3MoeCk8L3NwYW4+JyxcbiAgfSxcbiAgZW9fdGFuX25lZzoge1xuICAgIGlkOiAnZW9fdGFuX25lZycsXG4gICAgY2F0ZWdvcnk6ICdldmVub2RkJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnRVZFTiAvIE9ERCcsXG4gICAgbGhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC10YW5cIj50YW4oXHUyMjEyeCk8L3NwYW4+JyxcbiAgICByaHNIdG1sOiAnXHUyMjEyPHNwYW4gY2xhc3M9XCJ0LXRhblwiPnRhbih4KTwvc3Bhbj4nLFxuICB9LFxuICBkYmxfc2luMng6IHtcbiAgICBpZDogJ2RibF9zaW4yeCcsXG4gICAgY2F0ZWdvcnk6ICdkb3VibGVhbmdsZScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0RPVUJMRS1BTkdMRScsXG4gICAgbGhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1zaW5cIj5zaW4oMngpPC9zcGFuPicsXG4gICAgcmhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1jb25zdFwiPjI8L3NwYW4+XHUwMEI3PHNwYW4gY2xhc3M9XCJ0LXNpblwiPnNpbih4KTwvc3Bhbj5cdTAwQjc8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKHgpPC9zcGFuPicsXG4gIH0sXG4gIGRibF9jb3MyeF9zaW46IHtcbiAgICBpZDogJ2RibF9jb3MyeF9zaW4nLFxuICAgIGNhdGVnb3J5OiAnZG91YmxlYW5nbGUnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdET1VCTEUtQU5HTEUnLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKDJ4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29uc3RcIj4xPC9zcGFuPiBcdTIyMTIgPHNwYW4gY2xhc3M9XCJ0LWNvbnN0XCI+Mjwvc3Bhbj48c3BhbiBjbGFzcz1cInQtc2luXCI+c2luXHUwMEIyKHgpPC9zcGFuPicsXG4gIH0sXG4gIGRibF9jb3MyeF9jb3M6IHtcbiAgICBpZDogJ2RibF9jb3MyeF9jb3MnLFxuICAgIGNhdGVnb3J5OiAnZG91YmxlYW5nbGUnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdET1VCTEUtQU5HTEUnLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKDJ4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29uc3RcIj4yPC9zcGFuPjxzcGFuIGNsYXNzPVwidC1jb3NcIj5jb3NcdTAwQjIoeCk8L3NwYW4+IFx1MjIxMiA8c3BhbiBjbGFzcz1cInQtY29uc3RcIj4xPC9zcGFuPicsXG4gIH0sXG4gIGFsZ19jYW5jZWw6IHtcbiAgICBpZDogJ2FsZ19jYW5jZWwnLFxuICAgIGNhdGVnb3J5OiAnYWxnZWJyYScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0NPTVBSRVNTJyxcbiAgICBsaHNIdG1sOiAnQ2FuY2VsIENvbW1vbicsXG4gICAgcmhzSHRtbDogJ0ZhY3RvcnMnLFxuICB9LFxuICBhbGdfY29tYmluZToge1xuICAgIGlkOiAnYWxnX2NvbWJpbmUnLFxuICAgIGNhdGVnb3J5OiAnYWxnZWJyYScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0FMR0VCUkEnLFxuICAgIGxoc0h0bWw6ICdEaXN0cmlidXRlICZhbXA7JyxcbiAgICByaHNIdG1sOiAnQ29tYmluZSBUZXJtcycsXG4gIH0sXG4gIC8vIFRyYXAgZG9taW5vZXMgKGxvb2sgcGxhdXNpYmxlIHRvIHN0dWRlbnRzLCBjYXVnaHQgYnkgbGl2ZSBudW1lcmljIHNwb3QtY2hlY2tlciEpXG4gIHRyYXBfc2luX3BsdXNfY29zOiB7XG4gICAgaWQ6ICd0cmFwX3Npbl9wbHVzX2NvcycsXG4gICAgY2F0ZWdvcnk6ICdweXRoYWdvcmVhbicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1BZVEhBR09SRUFOJyxcbiAgICBsaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LXNpblwiPnNpbih4KTwvc3Bhbj4gKyA8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKHgpPC9zcGFuPicsXG4gICAgcmhzSHRtbDogJzxzcGFuIGNsYXNzPVwidC1jb25zdFwiPjE8L3NwYW4+JyxcbiAgICBpc1RyYXA6IHRydWUsXG4gIH0sXG4gIHRyYXBfY29zX25lZzoge1xuICAgIGlkOiAndHJhcF9jb3NfbmVnJyxcbiAgICBjYXRlZ29yeTogJ2V2ZW5vZGQnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdFVkVOIC8gT0REJyxcbiAgICBsaHNIdG1sOiAnPHNwYW4gY2xhc3M9XCJ0LWNvc1wiPmNvcyhcdTIyMTJ4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICdcdTIyMTI8c3BhbiBjbGFzcz1cInQtY29zXCI+Y29zKHgpPC9zcGFuPicsXG4gICAgaXNUcmFwOiB0cnVlLFxuICB9LFxuICB0cmFwX3NpbjJ4X2xpbmVhcjoge1xuICAgIGlkOiAndHJhcF9zaW4yeF9saW5lYXInLFxuICAgIGNhdGVnb3J5OiAnZG91YmxlYW5nbGUnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdET1VCTEUtQU5HTEUnLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtc2luXCI+c2luKDJ4KTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtY29uc3RcIj4yPC9zcGFuPlx1MDBCNzxzcGFuIGNsYXNzPVwidC1zaW5cIj5zaW4oeCk8L3NwYW4+JyxcbiAgICBpc1RyYXA6IHRydWUsXG4gIH0sXG4gIHRyYXBfc2VjMl9taW51c18xX2NvdDoge1xuICAgIGlkOiAndHJhcF9zZWMyX21pbnVzXzFfY290JyxcbiAgICBjYXRlZ29yeTogJ3B5dGhhZ29yZWFuJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnUFlUSEFHT1JFQU4nLFxuICAgIGxoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtc2VjXCI+c2VjXHUwMEIyKHgpPC9zcGFuPiBcdTIyMTIgPHNwYW4gY2xhc3M9XCJ0LWNvbnN0XCI+MTwvc3Bhbj4nLFxuICAgIHJoc0h0bWw6ICc8c3BhbiBjbGFzcz1cInQtc2VjXCI+Y290XHUwMEIyKHgpPC9zcGFuPicsXG4gICAgaXNUcmFwOiB0cnVlLFxuICB9LFxufTtcblxuLy8gLS0tLS0tLS0tLSBBbGdlYnJhaWMgRmFjdG9yIENhbmNlbGxhdGlvbiAmIFNpbXBsaWZpY2F0aW9uIC0tLS0tLS0tLS1cblxuaW50ZXJmYWNlIEZsYXRQcm9kdWN0IHtcbiAgc2lnbjogMSB8IC0xO1xuICBudW1Db25zdDogbnVtYmVyO1xuICBkZW5Db25zdDogbnVtYmVyO1xuICBudW1GdW5jczogTWFwPHN0cmluZywgeyBmbjogVHJpZ0ZuOyBhcmc6IFRyaWdBcmc7IHBvd2VyOiBudW1iZXIgfT47XG4gIGRlbkZ1bmNzOiBNYXA8c3RyaW5nLCB7IGZuOiBUcmlnRm47IGFyZzogVHJpZ0FyZzsgcG93ZXI6IG51bWJlciB9PjtcbiAgbnVtT3RoZXI6IEV4cHJOb2RlW107XG4gIGRlbk90aGVyOiBFeHByTm9kZVtdO1xufVxuXG5mdW5jdGlvbiBhZGRGYWN0b3JUb01hcChcbiAgbWFwOiBNYXA8c3RyaW5nLCB7IGZuOiBUcmlnRm47IGFyZzogVHJpZ0FyZzsgcG93ZXI6IG51bWJlciB9PixcbiAgZjogVHJpZ0ZuLFxuICBhcmc6IFRyaWdBcmcsXG4gIHBvd2VyOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCBrZXkgPSBgJHtmfXwke2FyZ31gO1xuICBjb25zdCBleGlzdGluZyA9IG1hcC5nZXQoa2V5KTtcbiAgaWYgKGV4aXN0aW5nKSB7XG4gICAgZXhpc3RpbmcucG93ZXIgKz0gcG93ZXI7XG4gIH0gZWxzZSB7XG4gICAgbWFwLnNldChrZXksIHsgZm46IGYsIGFyZywgcG93ZXIgfSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gY29sbGVjdFByb2R1Y3Qobm9kZTogRXhwck5vZGUsIHRhcmdldDogRmxhdFByb2R1Y3QsIGluRGVuOiBib29sZWFuKTogdm9pZCB7XG4gIGlmIChub2RlLnR5cGUgPT09ICduZWcnKSB7XG4gICAgdGFyZ2V0LnNpZ24gPSAodGFyZ2V0LnNpZ24gKiAtMSkgYXMgMSB8IC0xO1xuICAgIGNvbGxlY3RQcm9kdWN0KG5vZGUuY2hpbGQsIHRhcmdldCwgaW5EZW4pO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAobm9kZS50eXBlID09PSAnY29uc3QnKSB7XG4gICAgY29uc3QgdiA9IG5vZGUudmFsdWU7XG4gICAgaWYgKHYgPCAwKSB7XG4gICAgICB0YXJnZXQuc2lnbiA9ICh0YXJnZXQuc2lnbiAqIC0xKSBhcyAxIHwgLTE7XG4gICAgfVxuICAgIGNvbnN0IGFic1YgPSBNYXRoLmFicyh2KTtcbiAgICBpZiAoaW5EZW4pIHRhcmdldC5kZW5Db25zdCAqPSBhYnNWO1xuICAgIGVsc2UgdGFyZ2V0Lm51bUNvbnN0ICo9IGFic1Y7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChub2RlLnR5cGUgPT09ICdmdW5jJykge1xuICAgIGFkZEZhY3RvclRvTWFwKGluRGVuID8gdGFyZ2V0LmRlbkZ1bmNzIDogdGFyZ2V0Lm51bUZ1bmNzLCBub2RlLmZuLCBub2RlLmFyZywgbm9kZS5wb3dlcik7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChub2RlLnR5cGUgPT09ICdtdWwnKSB7XG4gICAgZm9yIChjb25zdCBmIG9mIG5vZGUuZmFjdG9ycykgY29sbGVjdFByb2R1Y3QoZiwgdGFyZ2V0LCBpbkRlbik7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChub2RlLnR5cGUgPT09ICdkaXYnKSB7XG4gICAgY29sbGVjdFByb2R1Y3Qobm9kZS5udW0sIHRhcmdldCwgaW5EZW4pO1xuICAgIGNvbGxlY3RQcm9kdWN0KG5vZGUuZGVuLCB0YXJnZXQsICFpbkRlbik7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChpbkRlbikgdGFyZ2V0LmRlbk90aGVyLnB1c2goY2xvbmVFeHByKG5vZGUpKTtcbiAgZWxzZSB0YXJnZXQubnVtT3RoZXIucHVzaChjbG9uZUV4cHIobm9kZSkpO1xufVxuXG5mdW5jdGlvbiBnY2QoYTogbnVtYmVyLCBiOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgeCA9IE1hdGguYWJzKE1hdGgucm91bmQoYSkpO1xuICBsZXQgeSA9IE1hdGguYWJzKE1hdGgucm91bmQoYikpO1xuICB3aGlsZSAoeSAhPT0gMCkge1xuICAgIGNvbnN0IHQgPSB5O1xuICAgIHkgPSB4ICUgeTtcbiAgICB4ID0gdDtcbiAgfVxuICByZXR1cm4geCB8fCAxO1xufVxuXG5mdW5jdGlvbiB0cnlDYW5jZWxGYWN0b3JzKG5vZGU6IEV4cHJOb2RlKTogRXhwck5vZGUgfCBudWxsIHtcbiAgaWYgKG5vZGUudHlwZSAhPT0gJ211bCcgJiYgbm9kZS50eXBlICE9PSAnZGl2JykgcmV0dXJuIG51bGw7XG5cbiAgY29uc3QgZmxhdDogRmxhdFByb2R1Y3QgPSB7XG4gICAgc2lnbjogMSxcbiAgICBudW1Db25zdDogMSxcbiAgICBkZW5Db25zdDogMSxcbiAgICBudW1GdW5jczogbmV3IE1hcCgpLFxuICAgIGRlbkZ1bmNzOiBuZXcgTWFwKCksXG4gICAgbnVtT3RoZXI6IFtdLFxuICAgIGRlbk90aGVyOiBbXSxcbiAgfTtcbiAgY29sbGVjdFByb2R1Y3Qobm9kZSwgZmxhdCwgZmFsc2UpO1xuXG4gIGxldCBkaWRDYW5jZWwgPSBmYWxzZTtcblxuICAvLyBDYW5jZWwgbnVtZXJpYyBHQ0RcbiAgaWYgKGZsYXQubnVtQ29uc3QgPiAxICYmIGZsYXQuZGVuQ29uc3QgPiAxKSB7XG4gICAgY29uc3QgZyA9IGdjZChmbGF0Lm51bUNvbnN0LCBmbGF0LmRlbkNvbnN0KTtcbiAgICBpZiAoZyA+IDEpIHtcbiAgICAgIGZsYXQubnVtQ29uc3QgLz0gZztcbiAgICAgIGZsYXQuZGVuQ29uc3QgLz0gZztcbiAgICAgIGRpZENhbmNlbCA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgLy8gQ2FuY2VsIGNvbW1vbiB0cmlnIGZ1bmN0aW9ucyBiZXR3ZWVuIG51bSBhbmQgZGVuXG4gIGZvciAoY29uc3QgW2tleSwgbmZdIG9mIGZsYXQubnVtRnVuY3MuZW50cmllcygpKSB7XG4gICAgY29uc3QgZGYgPSBmbGF0LmRlbkZ1bmNzLmdldChrZXkpO1xuICAgIGlmIChkZiAmJiBuZi5wb3dlciA+IDAgJiYgZGYucG93ZXIgPiAwKSB7XG4gICAgICBjb25zdCBtID0gTWF0aC5taW4obmYucG93ZXIsIGRmLnBvd2VyKTtcbiAgICAgIG5mLnBvd2VyIC09IG07XG4gICAgICBkZi5wb3dlciAtPSBtO1xuICAgICAgZGlkQ2FuY2VsID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICAvLyBBbHNvIGNoZWNrIGlmIG51bUZ1bmNzIGhhZCBhIHBvd2VyIGNvbWJpbmVkIChlLmcuIHNpbih4KSAqIHNpbih4KSAtPiBzaW5eMih4KSlcbiAgLy8gb3IgaWYgYSBkZW5vbWluYXRvciBvZiAxIGV4aXN0ZWQgdmlhICgxL2NvcykqY29zXG4gIGlmICghZGlkQ2FuY2VsKSByZXR1cm4gbnVsbDtcblxuICBjb25zdCBudW1QYXJ0czogRXhwck5vZGVbXSA9IFtdO1xuICBpZiAoZmxhdC5udW1Db25zdCAhPT0gMSkgbnVtUGFydHMucHVzaChudW0oZmxhdC5udW1Db25zdCkpO1xuICBmb3IgKGNvbnN0IG5mIG9mIGZsYXQubnVtRnVuY3MudmFsdWVzKCkpIHtcbiAgICBpZiAobmYucG93ZXIgPiAwKSBudW1QYXJ0cy5wdXNoKGZuKG5mLmZuLCBuZi5hcmcsIG5mLnBvd2VyKSk7XG4gIH1cbiAgbnVtUGFydHMucHVzaCguLi5mbGF0Lm51bU90aGVyKTtcblxuICBjb25zdCBkZW5QYXJ0czogRXhwck5vZGVbXSA9IFtdO1xuICBpZiAoZmxhdC5kZW5Db25zdCAhPT0gMSkgZGVuUGFydHMucHVzaChudW0oZmxhdC5kZW5Db25zdCkpO1xuICBmb3IgKGNvbnN0IGRmIG9mIGZsYXQuZGVuRnVuY3MudmFsdWVzKCkpIHtcbiAgICBpZiAoZGYucG93ZXIgPiAwKSBkZW5QYXJ0cy5wdXNoKGZuKGRmLmZuLCBkZi5hcmcsIGRmLnBvd2VyKSk7XG4gIH1cbiAgZGVuUGFydHMucHVzaCguLi5mbGF0LmRlbk90aGVyKTtcblxuICBjb25zdCBidWlsZFNpZGUgPSAocGFydHM6IEV4cHJOb2RlW10pOiBFeHByTm9kZSA9PiB7XG4gICAgaWYgKHBhcnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bSgxKTtcbiAgICBpZiAocGFydHMubGVuZ3RoID09PSAxKSByZXR1cm4gcGFydHNbMF07XG4gICAgcmV0dXJuIG11bCguLi5wYXJ0cyk7XG4gIH07XG5cbiAgbGV0IHJlc3VsdDogRXhwck5vZGU7XG4gIGlmIChkZW5QYXJ0cy5sZW5ndGggPT09IDApIHtcbiAgICByZXN1bHQgPSBidWlsZFNpZGUobnVtUGFydHMpO1xuICB9IGVsc2Uge1xuICAgIHJlc3VsdCA9IGRpdihidWlsZFNpZGUobnVtUGFydHMpLCBidWlsZFNpZGUoZGVuUGFydHMpKTtcbiAgfVxuXG4gIGlmIChmbGF0LnNpZ24gPT09IC0xKSB7XG4gICAgaWYgKHJlc3VsdC50eXBlID09PSAnY29uc3QnKSB7XG4gICAgICByZXN1bHQgPSBudW0oLXJlc3VsdC52YWx1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJlc3VsdCA9IG5lZyhyZXN1bHQpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcmVzdWx0O1xufVxuXG5mdW5jdGlvbiB0cnlDb21iaW5lQWxnZWJyYShub2RlOiBFeHByTm9kZSk6IEV4cHJOb2RlIHwgbnVsbCB7XG4gIC8vIEhhbmRsZSAxIC0gKDEgLSAyKnNpbl4yKHgpKSAtPiAyKnNpbl4yKHgpXG4gIGlmIChub2RlLnR5cGUgPT09ICdzdWInICYmIG5vZGUubGVmdC50eXBlID09PSAnY29uc3QnICYmIG5vZGUucmlnaHQudHlwZSA9PT0gJ3N1YicpIHtcbiAgICBpZiAobm9kZS5yaWdodC5sZWZ0LnR5cGUgPT09ICdjb25zdCcgJiYgbm9kZS5sZWZ0LnZhbHVlID09PSBub2RlLnJpZ2h0LmxlZnQudmFsdWUpIHtcbiAgICAgIHJldHVybiBjbG9uZUV4cHIobm9kZS5yaWdodC5yaWdodCk7XG4gICAgfVxuICB9XG4gIC8vIEhhbmRsZSAxICsgKDIqY29zXjIoeCkgLSAxKSAtPiAyKmNvc14yKHgpXG4gIGlmIChub2RlLnR5cGUgPT09ICdhZGQnICYmIG5vZGUudGVybXMubGVuZ3RoID09PSAyKSB7XG4gICAgY29uc3QgW2EsIGJdID0gbm9kZS50ZXJtcztcbiAgICBpZiAoYS50eXBlID09PSAnY29uc3QnICYmIGIudHlwZSA9PT0gJ3N1YicgJiYgYi5yaWdodC50eXBlID09PSAnY29uc3QnICYmIGEudmFsdWUgPT09IGIucmlnaHQudmFsdWUpIHtcbiAgICAgIHJldHVybiBjbG9uZUV4cHIoYi5sZWZ0KTtcbiAgICB9XG4gICAgaWYgKGIudHlwZSA9PT0gJ2NvbnN0JyAmJiBhLnR5cGUgPT09ICdzdWInICYmIGEucmlnaHQudHlwZSA9PT0gJ2NvbnN0JyAmJiBiLnZhbHVlID09PSBhLnJpZ2h0LnZhbHVlKSB7XG4gICAgICByZXR1cm4gY2xvbmVFeHByKGEubGVmdCk7XG4gICAgfVxuICB9XG4gIC8vIEhhbmRsZSBkb3VibGUgbmVnYXRpb246IC0oLXgpIC0+IHhcbiAgaWYgKG5vZGUudHlwZSA9PT0gJ25lZycgJiYgbm9kZS5jaGlsZC50eXBlID09PSAnbmVnJykge1xuICAgIHJldHVybiBjbG9uZUV4cHIobm9kZS5jaGlsZC5jaGlsZCk7XG4gIH1cbiAgcmV0dXJuIG51bGw7XG59XG5cbi8vIC0tLS0tLS0tLS0gUGF0dGVybiBNYXRjaGluZyBIZWxwZXJzIC0tLS0tLS0tLS1cblxuZnVuY3Rpb24gaXNGdW5jKG5vZGU6IEV4cHJOb2RlLCBmOiBUcmlnRm4sIGFyZzogVHJpZ0FyZyA9ICd4JywgcG93ZXIgPSAxKTogYm9vbGVhbiB7XG4gIHJldHVybiBub2RlLnR5cGUgPT09ICdmdW5jJyAmJiBub2RlLmZuID09PSBmICYmIG5vZGUuYXJnID09PSBhcmcgJiYgbm9kZS5wb3dlciA9PT0gcG93ZXI7XG59XG5cbmZ1bmN0aW9uIGlzQ29uc3Qobm9kZTogRXhwck5vZGUsIHZhbDogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBub2RlLnR5cGUgPT09ICdjb25zdCcgJiYgbm9kZS52YWx1ZSA9PT0gdmFsO1xufVxuXG4vKipcbiAqIEF0dGVtcHRzIHRvIGFwcGx5IGEgZG9taW5vIHJ1bGUgdG8gYSBzcGVjaWZpYyBBU1Qgbm9kZS5cbiAqIFJldHVybnMgYHsgcmVwbGFjZW1lbnQsIG1hdGNoZWRQYXR0ZXJuIH1gIGlmIHRoZSBkb21pbm8ncyBMSFMgcGF0dGVybiBtYXRjaGVzIGBub2RlYFxuICogKGluY2x1ZGluZyB0cmFwIGRvbWlub2VzLCBzbyB0aGUgbGl2ZSBudW1lcmljIHNwb3QtY2hlY2tlciBjYW4gY2F0Y2ggYW5kIHByb3ZlIHRoZSBtaXNtYXRjaCEpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gdHJ5TWF0Y2hSdWxlT25Ob2RlKFxuICBydWxlSWQ6IERvbWlub1J1bGVJZCxcbiAgbm9kZTogRXhwck5vZGVcbik6IHsgcmVwbGFjZW1lbnQ6IEV4cHJOb2RlOyBpc1RyYXBDYW5kaWRhdGU/OiBib29sZWFuIH0gfCBudWxsIHtcbiAgc3dpdGNoIChydWxlSWQpIHtcbiAgICBjYXNlICdweXRoX3NpbjJfY29zMic6XG4gICAgICBpZiAobm9kZS50eXBlID09PSAnYWRkJyAmJiBub2RlLnRlcm1zLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBjb25zdCBbYSwgYl0gPSBub2RlLnRlcm1zO1xuICAgICAgICBpZiAoXG4gICAgICAgICAgKGlzRnVuYyhhLCAnc2luJywgJ3gnLCAyKSAmJiBpc0Z1bmMoYiwgJ2NvcycsICd4JywgMikpIHx8XG4gICAgICAgICAgKGlzRnVuYyhhLCAnY29zJywgJ3gnLCAyKSAmJiBpc0Z1bmMoYiwgJ3NpbicsICd4JywgMikpXG4gICAgICAgICkge1xuICAgICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBudW0oMSkgfTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdweXRoXzFfbWludXNfY29zMic6XG4gICAgICBpZiAobm9kZS50eXBlID09PSAnc3ViJyAmJiBpc0NvbnN0KG5vZGUubGVmdCwgMSkgJiYgaXNGdW5jKG5vZGUucmlnaHQsICdjb3MnLCAneCcsIDIpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBmbignc2luJywgJ3gnLCAyKSB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdweXRoXzFfbWludXNfc2luMic6XG4gICAgICBpZiAobm9kZS50eXBlID09PSAnc3ViJyAmJiBpc0NvbnN0KG5vZGUubGVmdCwgMSkgJiYgaXNGdW5jKG5vZGUucmlnaHQsICdzaW4nLCAneCcsIDIpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBmbignY29zJywgJ3gnLCAyKSB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdweXRoX3NlYzJfbWludXNfMSc6XG4gICAgICBpZiAobm9kZS50eXBlID09PSAnc3ViJyAmJiBpc0Z1bmMobm9kZS5sZWZ0LCAnc2VjJywgJ3gnLCAyKSAmJiBpc0NvbnN0KG5vZGUucmlnaHQsIDEpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBmbigndGFuJywgJ3gnLCAyKSB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdweXRoXzFfcGx1c190YW4yJzpcbiAgICAgIGlmIChub2RlLnR5cGUgPT09ICdhZGQnICYmIG5vZGUudGVybXMubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGNvbnN0IFthLCBiXSA9IG5vZGUudGVybXM7XG4gICAgICAgIGlmIChcbiAgICAgICAgICAoaXNDb25zdChhLCAxKSAmJiBpc0Z1bmMoYiwgJ3RhbicsICd4JywgMikpIHx8XG4gICAgICAgICAgKGlzRnVuYyhhLCAndGFuJywgJ3gnLCAyKSAmJiBpc0NvbnN0KGIsIDEpKVxuICAgICAgICApIHtcbiAgICAgICAgICByZXR1cm4geyByZXBsYWNlbWVudDogZm4oJ3NlYycsICd4JywgMikgfTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdyZWNpcF9zZWMnOlxuICAgICAgaWYgKGlzRnVuYyhub2RlLCAnc2VjJywgJ3gnLCAxKSkgcmV0dXJuIHsgcmVwbGFjZW1lbnQ6IGRpdihudW0oMSksIGZuKCdjb3MnLCAneCcsIDEpKSB9O1xuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdyZWNpcF9jc2MnOlxuICAgICAgaWYgKGlzRnVuYyhub2RlLCAnY3NjJywgJ3gnLCAxKSkgcmV0dXJuIHsgcmVwbGFjZW1lbnQ6IGRpdihudW0oMSksIGZuKCdzaW4nLCAneCcsIDEpKSB9O1xuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdyZWNpcF9jb3QnOlxuICAgICAgaWYgKGlzRnVuYyhub2RlLCAnY290JywgJ3gnLCAxKSkgcmV0dXJuIHsgcmVwbGFjZW1lbnQ6IGRpdihudW0oMSksIGZuKCd0YW4nLCAneCcsIDEpKSB9O1xuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdxdW90X3Rhbic6XG4gICAgICBpZiAoaXNGdW5jKG5vZGUsICd0YW4nLCAneCcsIDEpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBkaXYoZm4oJ3NpbicsICd4JywgMSksIGZuKCdjb3MnLCAneCcsIDEpKSB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdxdW90X2NvdCc6XG4gICAgICBpZiAoaXNGdW5jKG5vZGUsICdjb3QnLCAneCcsIDEpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBkaXYoZm4oJ2NvcycsICd4JywgMSksIGZuKCdzaW4nLCAneCcsIDEpKSB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdxdW90X3Npbl9vdmVyX2Nvcyc6XG4gICAgICBpZiAobm9kZS50eXBlID09PSAnZGl2JyAmJiBpc0Z1bmMobm9kZS5udW0sICdzaW4nLCAneCcsIDEpICYmIGlzRnVuYyhub2RlLmRlbiwgJ2NvcycsICd4JywgMSkpIHtcbiAgICAgICAgcmV0dXJuIHsgcmVwbGFjZW1lbnQ6IGZuKCd0YW4nLCAneCcsIDEpIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcblxuICAgIGNhc2UgJ2VvX3Npbl9uZWcnOlxuICAgICAgaWYgKGlzRnVuYyhub2RlLCAnc2luJywgJy14JywgMSkpIHJldHVybiB7IHJlcGxhY2VtZW50OiBuZWcoZm4oJ3NpbicsICd4JywgMSkpIH07XG4gICAgICByZXR1cm4gbnVsbDtcblxuICAgIGNhc2UgJ2VvX2Nvc19uZWcnOlxuICAgICAgaWYgKGlzRnVuYyhub2RlLCAnY29zJywgJy14JywgMSkpIHJldHVybiB7IHJlcGxhY2VtZW50OiBmbignY29zJywgJ3gnLCAxKSB9O1xuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdlb190YW5fbmVnJzpcbiAgICAgIGlmIChpc0Z1bmMobm9kZSwgJ3RhbicsICcteCcsIDEpKSByZXR1cm4geyByZXBsYWNlbWVudDogbmVnKGZuKCd0YW4nLCAneCcsIDEpKSB9O1xuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdkYmxfc2luMngnOlxuICAgICAgaWYgKGlzRnVuYyhub2RlLCAnc2luJywgJzJ4JywgMSkpIHtcbiAgICAgICAgcmV0dXJuIHsgcmVwbGFjZW1lbnQ6IG11bChudW0oMiksIGZuKCdzaW4nLCAneCcsIDEpLCBmbignY29zJywgJ3gnLCAxKSkgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBudWxsO1xuXG4gICAgY2FzZSAnZGJsX2NvczJ4X3Npbic6XG4gICAgICBpZiAoaXNGdW5jKG5vZGUsICdjb3MnLCAnMngnLCAxKSkge1xuICAgICAgICByZXR1cm4geyByZXBsYWNlbWVudDogc3ViKG51bSgxKSwgbXVsKG51bSgyKSwgZm4oJ3NpbicsICd4JywgMikpKSB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIG51bGw7XG5cbiAgICBjYXNlICdkYmxfY29zMnhfY29zJzpcbiAgICAgIGlmIChpc0Z1bmMobm9kZSwgJ2NvcycsICcyeCcsIDEpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBzdWIobXVsKG51bSgyKSwgZm4oJ2NvcycsICd4JywgMikpLCBudW0oMSkpIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcblxuICAgIGNhc2UgJ2FsZ19jYW5jZWwnOiB7XG4gICAgICBjb25zdCBjYW5jZWxlZCA9IHRyeUNhbmNlbEZhY3RvcnMobm9kZSk7XG4gICAgICBpZiAoY2FuY2VsZWQpIHJldHVybiB7IHJlcGxhY2VtZW50OiBjYW5jZWxlZCB9O1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgY2FzZSAnYWxnX2NvbWJpbmUnOiB7XG4gICAgICBjb25zdCBjb21iaW5lZCA9IHRyeUNvbWJpbmVBbGdlYnJhKG5vZGUpO1xuICAgICAgaWYgKGNvbWJpbmVkKSByZXR1cm4geyByZXBsYWNlbWVudDogY29tYmluZWQgfTtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIC8vIC0tLS0gVHJhcCBydWxlczogcHJvZHVjZSB0aGUgcGxhdXNpYmxlLWxvb2tpbmcgV1JPTkcgcmVzdWx0IHNvIHNwb3QtY2hlY2tlciBibG9ja3MgaXQhIC0tLS1cbiAgICBjYXNlICd0cmFwX3Npbl9wbHVzX2Nvcyc6XG4gICAgICAvLyBFdmVuIGlmIGFwcGxpZWQgdG8gc2luXjIrY29zXjIgb3IgYW55IHN1bS9zdWIsIGlmIGl0J3Mgc2luK2NvcyBvciBhbnkgYWRkL3N1YiB3ZSB0ZXN0IVxuICAgICAgaWYgKG5vZGUudHlwZSA9PT0gJ2FkZCcgfHwgbm9kZS50eXBlID09PSAnc3ViJykge1xuICAgICAgICByZXR1cm4geyByZXBsYWNlbWVudDogbnVtKDEpLCBpc1RyYXBDYW5kaWRhdGU6IHRydWUgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBudWxsO1xuXG4gICAgY2FzZSAndHJhcF9jb3NfbmVnJzpcbiAgICAgIGlmIChpc0Z1bmMobm9kZSwgJ2NvcycsICcteCcsIDEpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBuZWcoZm4oJ2NvcycsICd4JywgMSkpLCBpc1RyYXBDYW5kaWRhdGU6IHRydWUgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBudWxsO1xuXG4gICAgY2FzZSAndHJhcF9zaW4yeF9saW5lYXInOlxuICAgICAgaWYgKGlzRnVuYyhub2RlLCAnc2luJywgJzJ4JywgMSkpIHtcbiAgICAgICAgcmV0dXJuIHsgcmVwbGFjZW1lbnQ6IG11bChudW0oMiksIGZuKCdzaW4nLCAneCcsIDEpKSwgaXNUcmFwQ2FuZGlkYXRlOiB0cnVlIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcblxuICAgIGNhc2UgJ3RyYXBfc2VjMl9taW51c18xX2NvdCc6XG4gICAgICBpZiAobm9kZS50eXBlID09PSAnc3ViJyAmJiBpc0Z1bmMobm9kZS5sZWZ0LCAnc2VjJywgJ3gnLCAyKSAmJiBpc0NvbnN0KG5vZGUucmlnaHQsIDEpKSB7XG4gICAgICAgIHJldHVybiB7IHJlcGxhY2VtZW50OiBmbignY290JywgJ3gnLCAyKSwgaXNUcmFwQ2FuZGlkYXRlOiB0cnVlIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuXG4vKipcbiAqIEZpbmRzIHRoZSBmaXJzdCBub2RlIGluIGByb290YCB0aGF0IG1hdGNoZXMgYHJ1bGVJZGAgKHVzZWZ1bCB3aGVuIHBsYXllciBjbGlja3MgYSBkb21pbm9cbiAqIGRpcmVjdGx5IG9udG8gdGhlIHJvb3Qgd29ya3NwYWNlIG9yIHVzZXMgYXV0by1zbmFwIG9uIGFuIHVuYW1iaWd1b3VzIHRhcmdldCkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmaW5kTWF0Y2hpbmdOb2RlSWQocm9vdDogRXhwck5vZGUsIHJ1bGVJZDogRG9taW5vUnVsZUlkKTogc3RyaW5nIHwgbnVsbCB7XG4gIGlmICh0cnlNYXRjaFJ1bGVPbk5vZGUocnVsZUlkLCByb290KSkgcmV0dXJuIHJvb3QuaWQ7XG4gIHN3aXRjaCAocm9vdC50eXBlKSB7XG4gICAgY2FzZSAnY29uc3QnOlxuICAgIGNhc2UgJ2Z1bmMnOlxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgY2FzZSAnbmVnJzpcbiAgICAgIHJldHVybiBmaW5kTWF0Y2hpbmdOb2RlSWQocm9vdC5jaGlsZCwgcnVsZUlkKTtcbiAgICBjYXNlICdhZGQnOlxuICAgICAgZm9yIChjb25zdCB0IG9mIHJvb3QudGVybXMpIHtcbiAgICAgICAgY29uc3QgaGl0ID0gZmluZE1hdGNoaW5nTm9kZUlkKHQsIHJ1bGVJZCk7XG4gICAgICAgIGlmIChoaXQpIHJldHVybiBoaXQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICBjYXNlICdzdWInOlxuICAgICAgcmV0dXJuIGZpbmRNYXRjaGluZ05vZGVJZChyb290LmxlZnQsIHJ1bGVJZCkgPz8gZmluZE1hdGNoaW5nTm9kZUlkKHJvb3QucmlnaHQsIHJ1bGVJZCk7XG4gICAgY2FzZSAnbXVsJzpcbiAgICAgIGZvciAoY29uc3QgZiBvZiByb290LmZhY3RvcnMpIHtcbiAgICAgICAgY29uc3QgaGl0ID0gZmluZE1hdGNoaW5nTm9kZUlkKGYsIHJ1bGVJZCk7XG4gICAgICAgIGlmIChoaXQpIHJldHVybiBoaXQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICBjYXNlICdkaXYnOlxuICAgICAgcmV0dXJuIGZpbmRNYXRjaGluZ05vZGVJZChyb290Lm51bSwgcnVsZUlkKSA/PyBmaW5kTWF0Y2hpbmdOb2RlSWQocm9vdC5kZW4sIHJ1bGVJZCk7XG4gIH1cbn1cblxuZXhwb3J0IGludGVyZmFjZSBBdHRlbXB0UmVzdWx0IHtcbiAgYXBwbGllZDogYm9vbGVhbjtcbiAgbmV3Um9vdDogRXhwck5vZGU7XG4gIHNwb3RDaGVjazogU3BvdENoZWNrUmVzdWx0O1xuICBtYXRjaGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xufVxuXG4vKipcbiAqIENvcmUgbW92ZSBwcm9jZXNzb3I6IGF0dGVtcHRzIHRvIHNuYXAgYHJ1bGVJZGAgb250byBgdGFyZ2V0Tm9kZUlkYCB3aXRoaW4gYHJvb3RgLlxuICogUnVucyB0aGUgbGl2ZSBudW1lcmljIHNwb3QtY2hlY2tlciBhY3Jvc3MgYWxsIHRlc3QgYW5nbGVzIVxuICovXG5leHBvcnQgZnVuY3Rpb24gYXR0ZW1wdERvbWlub1NuYXAoXG4gIHJvb3Q6IEV4cHJOb2RlLFxuICBydWxlSWQ6IERvbWlub1J1bGVJZCxcbiAgdGFyZ2V0Tm9kZUlkOiBzdHJpbmdcbik6IEF0dGVtcHRSZXN1bHQge1xuICBjb25zdCB0YXJnZXQgPSBmaW5kTm9kZUJ5SWQocm9vdCwgdGFyZ2V0Tm9kZUlkKTtcbiAgaWYgKCF0YXJnZXQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgYXBwbGllZDogZmFsc2UsXG4gICAgICBuZXdSb290OiByb290LFxuICAgICAgc3BvdENoZWNrOiB7XG4gICAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnTk8gVEFSR0VUIE5PREUgU0VMRUNURUQnLFxuICAgICAgICBzYW1wbGVzOiBbXSxcbiAgICAgIH0sXG4gICAgICBtYXRjaGVkTm9kZUlkOiBudWxsLFxuICAgIH07XG4gIH1cblxuICAvLyBJZiB0aGUgZG9taW5vIGl0c2VsZiBpcyBhIGtub3duIGludmFsaWQvdHJhcCBpZGVudGl0eSwgZXZhbHVhdGUgaXRzIG93biBMSFMgdnMgUkhTXG4gIC8vIHNvIHRoZSBsaXZlIG51bWVyaWMgc3BvdC1jaGVja2VyIGFsd2F5cyBibG9ja3MgaXQgYW5kIHByb3ZlcyB0aGUgbWlzbWF0Y2ghXG4gIGlmIChET01JTk9fQ0FUQUxPR1tydWxlSWRdLmlzVHJhcCkge1xuICAgIGNvbnN0IHRyYXBQYWlyczogUmVjb3JkPHN0cmluZywgW0V4cHJOb2RlLCBFeHByTm9kZV0+ID0ge1xuICAgICAgdHJhcF9zaW5fcGx1c19jb3M6IFthZGQoZm4oJ3NpbicsICd4JywgMSksIGZuKCdjb3MnLCAneCcsIDEpKSwgbnVtKDEpXSxcbiAgICAgIHRyYXBfY29zX25lZzogW2ZuKCdjb3MnLCAnLXgnLCAxKSwgbmVnKGZuKCdjb3MnLCAneCcsIDEpKV0sXG4gICAgICB0cmFwX3NpbjJ4X2xpbmVhcjogW2ZuKCdzaW4nLCAnMngnLCAxKSwgbXVsKG51bSgyKSwgZm4oJ3NpbicsICd4JywgMSkpXSxcbiAgICAgIHRyYXBfc2VjMl9taW51c18xX2NvdDogW3N1Yihmbignc2VjJywgJ3gnLCAyKSwgbnVtKDEpKSwgZm4oJ2NvdCcsICd4JywgMildLFxuICAgIH07XG4gICAgY29uc3QgcGFpciA9IHRyYXBQYWlyc1tydWxlSWRdO1xuICAgIGlmIChwYWlyKSB7XG4gICAgICBjb25zdCBjaGVjayA9IHNwb3RDaGVja0VxdWl2YWxlbmNlKHBhaXJbMF0sIHBhaXJbMV0pO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgYXBwbGllZDogZmFsc2UsXG4gICAgICAgIG5ld1Jvb3Q6IHJvb3QsXG4gICAgICAgIHNwb3RDaGVjazoge1xuICAgICAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgICAgICByZWFzb246IGBJTlZBTElEIElERU5USVRZIFx1MDBCNyAke2NoZWNrLnJlYXNvbn1gLFxuICAgICAgICAgIHNhbXBsZXM6IGNoZWNrLnNhbXBsZXMsXG4gICAgICAgIH0sXG4gICAgICAgIG1hdGNoZWROb2RlSWQ6IHRhcmdldE5vZGVJZCxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgLy8gRmlyc3QgdHJ5IG1hdGNoaW5nIGRpcmVjdGx5IG9uIHRoZSBjbGlja2VkL2Ryb3BwZWQgdGFyZ2V0IG5vZGVcbiAgbGV0IG1hdGNoID0gdHJ5TWF0Y2hSdWxlT25Ob2RlKHJ1bGVJZCwgdGFyZ2V0KTtcbiAgbGV0IGVmZmVjdGl2ZVRhcmdldElkID0gdGFyZ2V0Tm9kZUlkO1xuXG4gIC8vIElmIHRoZSBwbGF5ZXIgZHJvcHBlZCBvbnRvIHRoZSB3aG9sZSBleHByZXNzaW9uIG9yIHBhcmVudCBjb250YWluZXIsIGNoZWNrIGlmIGEgY2hpbGQgbWF0Y2hlc1xuICBpZiAoIW1hdGNoICYmIHRhcmdldE5vZGVJZCA9PT0gcm9vdC5pZCkge1xuICAgIGNvbnN0IGNoaWxkSWQgPSBmaW5kTWF0Y2hpbmdOb2RlSWQocm9vdCwgcnVsZUlkKTtcbiAgICBpZiAoY2hpbGRJZCkge1xuICAgICAgY29uc3QgY2hpbGROb2RlID0gZmluZE5vZGVCeUlkKHJvb3QsIGNoaWxkSWQpO1xuICAgICAgaWYgKGNoaWxkTm9kZSkge1xuICAgICAgICBtYXRjaCA9IHRyeU1hdGNoUnVsZU9uTm9kZShydWxlSWQsIGNoaWxkTm9kZSk7XG4gICAgICAgIGVmZmVjdGl2ZVRhcmdldElkID0gY2hpbGRJZDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBTcGVjaWFsIGNhc2U6IHBsYXllciB0cmllcyBgYWxnX2NhbmNlbGAgb24gYSBzdW0vZGlmZmVyZW5jZSBpbnNpZGUgYSBmcmFjdGlvbiAoY2xhc3NpYyBpbnZhbGlkIGNhbmNlbCEpXG4gIGlmICghbWF0Y2ggJiYgcnVsZUlkID09PSAnYWxnX2NhbmNlbCcgJiYgdGFyZ2V0LnR5cGUgPT09ICdkaXYnICYmICh0YXJnZXQubnVtLnR5cGUgPT09ICdhZGQnIHx8IHRhcmdldC5udW0udHlwZSA9PT0gJ3N1YicpKSB7XG4gICAgLy8gRGVtb25zdHJhdGUgbGl2ZSBudW1lcmljIHNwb3QtY2hlY2sgY2F0Y2hpbmcgaWxsZWdhbCBjYW5jZWxsYXRpb24gYWNyb3NzICsgLyAtXG4gICAgY29uc3QgYm9ndXNBZnRlciA9IGNsb25lRXhwcih0YXJnZXQubnVtLnR5cGUgPT09ICdhZGQnID8gdGFyZ2V0Lm51bS50ZXJtc1swXSA6IHRhcmdldC5udW0ubGVmdCk7XG4gICAgY29uc3QgY2FuZGlkYXRlUm9vdCA9IHJlcGxhY2VOb2RlQnlJZChyb290LCB0YXJnZXROb2RlSWQsIGJvZ3VzQWZ0ZXIpO1xuICAgIGNvbnN0IGNoZWNrID0gc3BvdENoZWNrRXF1aXZhbGVuY2Uocm9vdCwgY2FuZGlkYXRlUm9vdCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFwcGxpZWQ6IGZhbHNlLFxuICAgICAgbmV3Um9vdDogcm9vdCxcbiAgICAgIHNwb3RDaGVjazoge1xuICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogYElMTEVHQUwgQ0FOQ0VMIEFDUk9TUyArL1x1MjIxMiBcdTAwQjcgJHtjaGVjay5yZWFzb259YCxcbiAgICAgICAgc2FtcGxlczogY2hlY2suc2FtcGxlcyxcbiAgICAgIH0sXG4gICAgICBtYXRjaGVkTm9kZUlkOiB0YXJnZXROb2RlSWQsXG4gICAgfTtcbiAgfVxuXG4gIGlmICghbWF0Y2gpIHtcbiAgICAvLyBQYXR0ZXJuIG1pc21hdGNoOiBidWlsZCBhIHF1aWNrIG51bWVyaWMgcHJvYmUgc2hvd2luZyB3aHkgdGhpcyBkb21pbm8gZG9lc24ndCBtYXRjaCB0aGUgdGVybVxuICAgIGNvbnN0IHNhbXBsZXM6IFNwb3RDaGVja1NhbXBsZVtdID0gVEVTVF9BTkdMRVMubWFwKChhbmdsZSkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gZXZhbEV4cHIodGFyZ2V0LCBhbmdsZSk7XG4gICAgICByZXR1cm4geyBhbmdsZSwgYmVmb3JlVmFsOiB2YWwsIGFmdGVyVmFsOiBOYU4sIHBhc3NlZDogZmFsc2UgfTtcbiAgICB9KTtcbiAgICByZXR1cm4ge1xuICAgICAgYXBwbGllZDogZmFsc2UsXG4gICAgICBuZXdSb290OiByb290LFxuICAgICAgc3BvdENoZWNrOiB7XG4gICAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiBgUEFUVEVSTiBNSVNNQVRDSCBPTiBcIiR7ZXhwclRvVGV4dCh0YXJnZXQpfVwiIFx1MjAxNCBTSUdOQUwgRVhQQU5ESU5HYCxcbiAgICAgICAgc2FtcGxlcyxcbiAgICAgIH0sXG4gICAgICBtYXRjaGVkTm9kZUlkOiB0YXJnZXROb2RlSWQsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IGNhbmRpZGF0ZVJvb3QgPSByZXBsYWNlTm9kZUJ5SWQocm9vdCwgZWZmZWN0aXZlVGFyZ2V0SWQsIG1hdGNoLnJlcGxhY2VtZW50KTtcbiAgY29uc3Qgc3BvdENoZWNrID0gc3BvdENoZWNrRXF1aXZhbGVuY2Uocm9vdCwgY2FuZGlkYXRlUm9vdCk7XG5cbiAgaWYgKCFzcG90Q2hlY2sudmFsaWQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgYXBwbGllZDogZmFsc2UsXG4gICAgICBuZXdSb290OiByb290LFxuICAgICAgc3BvdENoZWNrLFxuICAgICAgbWF0Y2hlZE5vZGVJZDogZWZmZWN0aXZlVGFyZ2V0SWQsXG4gICAgfTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgYXBwbGllZDogdHJ1ZSxcbiAgICBuZXdSb290OiBjYW5kaWRhdGVSb290LFxuICAgIHNwb3RDaGVjayxcbiAgICBtYXRjaGVkTm9kZUlkOiBlZmZlY3RpdmVUYXJnZXRJZCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBMZXZlbERlZiB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgYWRkLCBkaXYsIGZuLCBtdWwsIG5lZywgbnVtLCBzdWIgfSBmcm9tICcuL21hdGgvdHJpZ0VuZ2luZSc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnQ0gtMDEnLFxuICAgIHRpdGxlOiAnQ2FycmllciBMb2NrJyxcbiAgICBzdWJ0aXRsZTogJ1B5dGhhZ29yZWFuIEZ1bmRhbWVudGFscycsXG4gICAgaW5pdGlhbEV4cHI6ICgpID0+IGFkZChmbignc2luJywgJ3gnLCAyKSwgZm4oJ2NvcycsICd4JywgMikpLFxuICAgIHRhcmdldEV4cHI6ICgpID0+IG51bSgxKSxcbiAgICBkb21pbm9lczogWydweXRoX3NpbjJfY29zMicsICdxdW90X3RhbicsICd0cmFwX3Npbl9wbHVzX2NvcyddLFxuICAgIHBhclN0ZXBzOiAxLFxuICAgIGhpbnRzOiBbJ1NuYXAgdGhlIFB5dGhhZ29yZWFuIGRvbWlubyAgc2luXHUwMEIyKHgpICsgY29zXHUwMEIyKHgpIFx1MjE5MiAxICBvbnRvIHRoZSB3aG9sZSBleHByZXNzaW9uLiddLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ0NILTAyJyxcbiAgICB0aXRsZTogJ1BoYXNlIEludmVyc2UnLFxuICAgIHN1YnRpdGxlOiAnUmVjaXByb2NhbCAmIEZhY3RvciBDYW5jZWxsYXRpb24nLFxuICAgIGluaXRpYWxFeHByOiAoKSA9PiBtdWwoZm4oJ3NlYycsICd4JywgMSksIGZuKCdjb3MnLCAneCcsIDEpKSxcbiAgICB0YXJnZXRFeHByOiAoKSA9PiBudW0oMSksXG4gICAgZG9taW5vZXM6IFsncmVjaXBfc2VjJywgJ3JlY2lwX2NzYycsICdhbGdfY2FuY2VsJ10sXG4gICAgcGFyU3RlcHM6IDIsXG4gICAgaGludHM6IFtcbiAgICAgICdGaXJzdCByZXdyaXRlIHNlYyh4KSB1c2luZyB0aGUgUmVjaXByb2NhbCBkb21pbm8gIHNlYyh4KSBcdTIxOTIgMSAvIGNvcyh4KS4nLFxuICAgICAgJ05vdyBhcHBseSBDYW5jZWwgQ29tbW9uIEZhY3RvcnMgdG8gdGhlIHByb2R1Y3QgKDEgLyBjb3MoeCkpIFx1MDBCNyBjb3MoeCkuJyxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ0NILTAzJyxcbiAgICB0aXRsZTogJ1F1b3RpZW50IEZpbHRlcicsXG4gICAgc3VidGl0bGU6ICdRdW90aWVudCBJZGVudGl0eSBDb21wcmVzc2lvbicsXG4gICAgaW5pdGlhbEV4cHI6ICgpID0+IG11bChmbigndGFuJywgJ3gnLCAxKSwgZm4oJ2NvcycsICd4JywgMSkpLFxuICAgIHRhcmdldEV4cHI6ICgpID0+IGZuKCdzaW4nLCAneCcsIDEpLFxuICAgIGRvbWlub2VzOiBbJ3F1b3RfdGFuJywgJ3F1b3RfY290JywgJ2FsZ19jYW5jZWwnLCAncHl0aF9zaW4yX2NvczInXSxcbiAgICBwYXJTdGVwczogMixcbiAgICBoaW50czogW1xuICAgICAgJ1RhcmdldCB0YW4oeCkgd2l0aCB0aGUgUXVvdGllbnQgZG9taW5vICB0YW4oeCkgXHUyMTkyIHNpbih4KSAvIGNvcyh4KS4nLFxuICAgICAgJ0FwcGx5IENhbmNlbCBDb21tb24gRmFjdG9ycyB0byBjYW5jZWwgY29zKHgpIGZyb20gdGhlIG51bWVyYXRvciBhbmQgZGVub21pbmF0b3IuJyxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ0NILTA0JyxcbiAgICB0aXRsZTogJ1B5dGhhZ29yZWFuIFNpcGhvbicsXG4gICAgc3VidGl0bGU6ICdSZWFycmFuZ2VkIFB5dGhhZ29yZWFuICsgRGl2aXNpb24nLFxuICAgIGluaXRpYWxFeHByOiAoKSA9PiBkaXYoc3ViKG51bSgxKSwgZm4oJ2NvcycsICd4JywgMikpLCBmbignc2luJywgJ3gnLCAxKSksXG4gICAgdGFyZ2V0RXhwcjogKCkgPT4gZm4oJ3NpbicsICd4JywgMSksXG4gICAgZG9taW5vZXM6IFsncHl0aF8xX21pbnVzX2NvczInLCAncHl0aF8xX21pbnVzX3NpbjInLCAnYWxnX2NhbmNlbCcsICd0cmFwX3Npbl9wbHVzX2NvcyddLFxuICAgIHBhclN0ZXBzOiAyLFxuICAgIGhpbnRzOiBbXG4gICAgICAnQ29tcHJlc3MgdGhlIG51bWVyYXRvciAxIFx1MjIxMiBjb3NcdTAwQjIoeCkgaW50byBzaW5cdTAwQjIoeCkgdXNpbmcgdGhlIFB5dGhhZ29yZWFuIGRvbWluby4nLFxuICAgICAgJ0FwcGx5IENhbmNlbCBDb21tb24gRmFjdG9ycyB0byBzaW5cdTAwQjIoeCkgLyBzaW4oeCkgdG8gZ2V0IHNpbih4KS4nLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBjb2RlOiAnQ0gtMDUnLFxuICAgIHRpdGxlOiAnU2VjYW50IFJlbGF5JyxcbiAgICBzdWJ0aXRsZTogJ1NlY2FudC1UYW5nZW50IFB5dGhhZ29yZWFuIENoYWluJyxcbiAgICBpbml0aWFsRXhwcjogKCkgPT4gZGl2KHN1Yihmbignc2VjJywgJ3gnLCAyKSwgbnVtKDEpKSwgZm4oJ3RhbicsICd4JywgMSkpLFxuICAgIHRhcmdldEV4cHI6ICgpID0+IGZuKCd0YW4nLCAneCcsIDEpLFxuICAgIGRvbWlub2VzOiBbJ3B5dGhfc2VjMl9taW51c18xJywgJ3RyYXBfc2VjMl9taW51c18xX2NvdCcsICdweXRoXzFfcGx1c190YW4yJywgJ2FsZ19jYW5jZWwnXSxcbiAgICBwYXJTdGVwczogMixcbiAgICBoaW50czogW1xuICAgICAgJ1dhdGNoIG91dCBmb3IgdGhlIGNvdFx1MDBCMih4KSBkZWNveSEgVXNlICBzZWNcdTAwQjIoeCkgXHUyMjEyIDEgXHUyMTkyIHRhblx1MDBCMih4KSAgb24gdGhlIG51bWVyYXRvci4nLFxuICAgICAgJ05vdyBhcHBseSBDYW5jZWwgQ29tbW9uIEZhY3RvcnMgdG8gdGFuXHUwMEIyKHgpIC8gdGFuKHgpLicsXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIGNvZGU6ICdDSC0wNicsXG4gICAgdGl0bGU6ICdQb2xhcml0eSBNaXJyb3InLFxuICAgIHN1YnRpdGxlOiAnRXZlbiAvIE9kZCBTeW1tZXRyeScsXG4gICAgaW5pdGlhbEV4cHI6ICgpID0+IG11bChmbignc2luJywgJy14JywgMSksIGZuKCdjb3MnLCAnLXgnLCAxKSwgZm4oJ3NlYycsICd4JywgMSkpLFxuICAgIHRhcmdldEV4cHI6ICgpID0+IG5lZyhmbignc2luJywgJ3gnLCAxKSksXG4gICAgZG9taW5vZXM6IFsnZW9fc2luX25lZycsICdlb19jb3NfbmVnJywgJ3RyYXBfY29zX25lZycsICdyZWNpcF9zZWMnLCAnYWxnX2NhbmNlbCddLFxuICAgIHBhclN0ZXBzOiA0LFxuICAgIGhpbnRzOiBbXG4gICAgICAnc2luKFx1MjIxMngpIGlzIG9kZCBcdTIxOTIgXHUyMjEyc2luKHgpLCB3aGlsZSBjb3MoXHUyMjEyeCkgaXMgZXZlbiBcdTIxOTIgY29zKHgpLicsXG4gICAgICAnUmV3cml0ZSBzZWMoeCkgYXMgMSAvIGNvcyh4KSwgdGhlbiBhcHBseSBDYW5jZWwgQ29tbW9uIEZhY3RvcnMuJyxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgY29kZTogJ0NILTA3JyxcbiAgICB0aXRsZTogJ0R1YWwtQmFuZCBDb2xsYXBzZScsXG4gICAgc3VidGl0bGU6ICdRdW90aWVudCArIFJlY2lwcm9jYWwgQ2FzY2FkZScsXG4gICAgaW5pdGlhbEV4cHI6ICgpID0+IG11bChmbignY290JywgJ3gnLCAxKSwgZm4oJ3NpbicsICd4JywgMSksIGZuKCdzZWMnLCAneCcsIDEpKSxcbiAgICB0YXJnZXRFeHByOiAoKSA9PiBudW0oMSksXG4gICAgZG9taW5vZXM6IFsncXVvdF9jb3QnLCAncXVvdF90YW4nLCAncmVjaXBfc2VjJywgJ3JlY2lwX2NzYycsICdhbGdfY2FuY2VsJ10sXG4gICAgcGFyU3RlcHM6IDMsXG4gICAgaGludHM6IFtcbiAgICAgICdFeHBhbmQgY290KHgpIFx1MjE5MiBjb3MoeCkgLyBzaW4oeCkgYW5kIHNlYyh4KSBcdTIxOTIgMSAvIGNvcyh4KS4nLFxuICAgICAgJ0FwcGx5IENhbmNlbCBDb21tb24gRmFjdG9ycyB0byBjb2xsYXBzZSB0aGUgZW50aXJlIHByb2R1Y3QgZG93biB0byAxLicsXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIGNvZGU6ICdDSC0wOCcsXG4gICAgdGl0bGU6ICdIYXJtb25pYyBTcGxpdHRlcicsXG4gICAgc3VidGl0bGU6ICdEb3VibGUtQW5nbGUgU2luZSBJZGVudGl0eScsXG4gICAgaW5pdGlhbEV4cHI6ICgpID0+IGRpdihmbignc2luJywgJzJ4JywgMSksIG11bChudW0oMiksIGZuKCdjb3MnLCAneCcsIDEpKSksXG4gICAgdGFyZ2V0RXhwcjogKCkgPT4gZm4oJ3NpbicsICd4JywgMSksXG4gICAgZG9taW5vZXM6IFsnZGJsX3NpbjJ4JywgJ3RyYXBfc2luMnhfbGluZWFyJywgJ3F1b3Rfc2luX292ZXJfY29zJywgJ2FsZ19jYW5jZWwnXSxcbiAgICBwYXJTdGVwczogMixcbiAgICBoaW50czogW1xuICAgICAgJ0V4cGFuZCBzaW4oMngpIFx1MjE5MiAyXHUwMEI3c2luKHgpXHUwMEI3Y29zKHgpIChub3QgMlx1MDBCN3Npbih4KSEpLicsXG4gICAgICAnQXBwbHkgQ2FuY2VsIENvbW1vbiBGYWN0b3JzIHRvIGNhbmNlbCAyXHUwMEI3Y29zKHgpIGZyb20gdG9wIGFuZCBib3R0b20uJyxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgY29kZTogJ0NILTA5JyxcbiAgICB0aXRsZTogJ0NhcnJpZXIgRGVtb2R1bGF0b3InLFxuICAgIHN1YnRpdGxlOiAnRG91YmxlLUFuZ2xlIENvc2luZSArIEFsZ2VicmEnLFxuICAgIGluaXRpYWxFeHByOiAoKSA9PiBkaXYoc3ViKG51bSgxKSwgZm4oJ2NvcycsICcyeCcsIDEpKSwgbXVsKG51bSgyKSwgZm4oJ3NpbicsICd4JywgMSkpKSxcbiAgICB0YXJnZXRFeHByOiAoKSA9PiBmbignc2luJywgJ3gnLCAxKSxcbiAgICBkb21pbm9lczogWydkYmxfY29zMnhfc2luJywgJ2RibF9jb3MyeF9jb3MnLCAnYWxnX2NvbWJpbmUnLCAnYWxnX2NhbmNlbCddLFxuICAgIHBhclN0ZXBzOiAzLFxuICAgIGhpbnRzOiBbXG4gICAgICAnQ2hvb3NlIHRoZSBjb3MoMngpIGZvcm0gdGhhdCBjYW5jZWxzIHRoZSBsZWFkaW5nIDE6ICBjb3MoMngpIFx1MjE5MiAxIFx1MjIxMiAyc2luXHUwMEIyKHgpLicsXG4gICAgICAnQXBwbHkgRGlzdHJpYnV0ZSAmIENvbWJpbmUgVGVybXMgb24gdGhlIG51bWVyYXRvciAgMSBcdTIyMTIgKDEgXHUyMjEyIDJzaW5cdTAwQjIoeCkpLicsXG4gICAgICAnRmluYWxseSBhcHBseSBDYW5jZWwgQ29tbW9uIEZhY3RvcnMgdG8gMnNpblx1MDBCMih4KSAvICgyc2luKHgpKS4nLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMTAsXG4gICAgY29kZTogJ0NILTEwJyxcbiAgICB0aXRsZTogJ0RlZXAtU3BhY2UgQnVyc3QnLFxuICAgIHN1YnRpdGxlOiAnTWFzdGVyIFNpZ25hbCBDb21wcmVzc2lvbicsXG4gICAgaW5pdGlhbEV4cHI6ICgpID0+XG4gICAgICBkaXYobXVsKGZuKCdzaW4nLCAnMngnLCAxKSwgZm4oJ3RhbicsICcteCcsIDEpKSwgbXVsKG51bSgyKSwgZm4oJ3NpbicsICd4JywgMikpKSxcbiAgICB0YXJnZXRFeHByOiAoKSA9PiBudW0oLTEpLFxuICAgIGRvbWlub2VzOiBbJ2RibF9zaW4yeCcsICdlb190YW5fbmVnJywgJ3F1b3RfdGFuJywgJ3RyYXBfc2luMnhfbGluZWFyJywgJ2FsZ19jYW5jZWwnXSxcbiAgICBwYXJTdGVwczogNCxcbiAgICBoaW50czogW1xuICAgICAgJ0V4cGFuZCBzaW4oMngpIFx1MjE5MiAyXHUwMEI3c2luKHgpXHUwMEI3Y29zKHgpIGFuZCBmbGlwIHRhbihcdTIyMTJ4KSBcdTIxOTIgXHUyMjEydGFuKHgpLicsXG4gICAgICAnUmV3cml0ZSB0YW4oeCkgXHUyMTkyIHNpbih4KSAvIGNvcyh4KS4nLFxuICAgICAgJ0FwcGx5IENhbmNlbCBDb21tb24gRmFjdG9ycyBvbiB0aGUgZnJhY3Rpb24gdG8gY29tcHJlc3MgZXZlcnl0aGluZyB0byBcdTIyMTIxIScsXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRTeXN0ZW0ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RIb3ZlckF0ID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0cmlnX2RvbWlub2VzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3NpZ25hbC5tcDMnIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kQnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IGJ1czogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIGJ1cyB9O1xuICB9XG5cbiAgcGxheUhvdmVyKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0SG92ZXJBdCA8IDU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0SG92ZXJBdCA9IG5vd01zO1xuICAgIGNvbnN0IGcgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghZykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IGc7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MjAsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMjQwLCB0ICsgMC4wMzUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA2LCB0KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHQgKyAwLjA0KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMDQ1KTtcbiAgfVxuXG4gIHBsYXlTZWxlY3QoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFnKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gZztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3ODAsIHQgKyAwLjA3KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjA4NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjA5KTtcbiAgfVxuXG4gIHBsYXlTbmFwTW9ycGgoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFnKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gZztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gMS4gQ3Jpc3AgZGlnaXRhbCBjbGljay9zbmFwXG4gICAgY29uc3Qgc25hcCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgc25hcEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHNuYXAudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgc25hcC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDQwLCB0KTtcbiAgICBzbmFwLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDg4MCwgdCArIDAuMDkpO1xuICAgIHNuYXBHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgdCk7XG4gICAgc25hcEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNCk7XG4gICAgc25hcC5jb25uZWN0KHNuYXBHYWluKTtcbiAgICBzbmFwR2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgc25hcC5zdGFydCh0KTtcbiAgICBzbmFwLnN0b3AodCArIDAuMTUpO1xuXG4gICAgLy8gMi4gU3ViLWJhc3Mgc2hvY2t3YXZlIHB1bHNlXG4gICAgY29uc3Qgc3ViID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBzdWJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBzdWIudHlwZSA9ICdzaW5lJztcbiAgICBzdWIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE1MCwgdCk7XG4gICAgc3ViLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ4LCB0ICsgMC4yOCk7XG4gICAgc3ViR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIHQpO1xuICAgIHN1YkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zMik7XG4gICAgc3ViLmNvbm5lY3Qoc3ViR2Fpbik7XG4gICAgc3ViR2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgc3ViLnN0YXJ0KHQpO1xuICAgIHN1Yi5zdG9wKHQgKyAwLjM0KTtcblxuICAgIC8vIDMuIEhhcm1vbmljIHNoaW1tZXIgZmlmdGhcbiAgICBjb25zdCBzaGltbWVyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBzaGltbWVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgc2hpbW1lci50eXBlID0gJ3NpbmUnO1xuICAgIHNoaW1tZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY2MCwgdCArIDAuMDQpO1xuICAgIHNoaW1tZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTMyMCwgdCArIDAuMjIpO1xuICAgIHNoaW1tZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMiwgdCArIDAuMDQpO1xuICAgIHNoaW1tZXJHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjYpO1xuICAgIHNoaW1tZXIuY29ubmVjdChzaGltbWVyR2Fpbik7XG4gICAgc2hpbW1lckdhaW4uY29ubmVjdChidXMpO1xuICAgIHNoaW1tZXIuc3RhcnQodCArIDAuMDQpO1xuICAgIHNoaW1tZXIuc3RvcCh0ICsgMC4yOCk7XG4gIH1cblxuICBwbGF5UmVqZWN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghZykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IGc7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIERpc3NvbmFudCB0d28tdG9uZSBzYXd0b290aCBpbnRlcmZlcmVuY2UgYnV6elxuICAgIGNvbnN0IGZyZXFzID0gWzE5NSwgMTgyXTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCArIGlkeCAqIDAuMDIpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShmICogMC43MiwgdCArIDAuMjYpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk1MCwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjgpO1xuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zKTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlVbmRvKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghZykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IGc7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MDAsIHQpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzMjAsIHQgKyAwLjEyKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgdCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE0KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMTUpO1xuICB9XG5cbiAgcGxheUhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFnKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gZztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgWzg4MCwgMTE3NC42Nl0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQgKyBpICogMC4wNyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgdCArIGkgKiAwLjA3KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgaSAqIDAuMDcgKyAwLjE4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodCArIGkgKiAwLjA3KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBpICogMC4wNyArIDAuMik7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5TGV2ZWxDbGVhcigpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSBnO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBMdXNoIGFzY2VuZGluZyB0ZWxlbWV0cnkgYXJwZWdnaW8gY2hvcmQgKEM1LCBFNSwgRzUsIEI1LCBDNilcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCA5ODcuNzcsIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaSAqIDAuMDY1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpICUgMiA9PT0gMCA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjU1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjU4KTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBTaG9ja3dhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaW5lV2lkdGg6IG51bWJlcjtcbiAgaXNFcnJvcjogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBPc2NpbGxvc2NvcGVDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIGNvbXByZXNzaW9uID0gMC4xNTsgLy8gMCA9IGJsb2F0ZWQsIDEgPSBmdWxseSBjb21wcmVzc2VkXG4gIHByaXZhdGUgdGFyZ2V0Q29tcHJlc3Npb24gPSAwLjE1O1xuICBwcml2YXRlIGVycm9yRmxhc2ggPSAwO1xuICBwcml2YXRlIGNsZWFyRmxhc2ggPSAwO1xuICBwcml2YXRlIHNob2Nrd2F2ZXM6IFNob2Nrd2F2ZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgYW1iaWVudERvdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IHNpemU6IG51bWJlcjsgYWxwaGE6IG51bWJlciB9W10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgLy8gU2VlZCBhbWJpZW50IHRlbGVtZXRyeSBtb3Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgdGhpcy5hbWJpZW50RG90cy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgc3BlZWQ6IDAuMDE1ICsgTWF0aC5yYW5kb20oKSAqIDAuMDM1LFxuICAgICAgICBzaXplOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjI4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBzZXRDb21wcmVzc2lvbihyYXRpbzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRDb21wcmVzc2lvbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHJhdGlvKSk7XG4gIH1cblxuICBzcGF3blNob2Nrd2F2ZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3IgPSAnIzIyZDNlZScsIGlzRXJyb3IgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VNYXggPSBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAoaXNFcnJvciA/IDAuMzIgOiAwLjQyKTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTQsXG4gICAgICBtYXhSYWRpdXM6IGJhc2VNYXgsXG4gICAgICBhbHBoYTogMC45MixcbiAgICAgIGNvbG9yLFxuICAgICAgbGluZVdpZHRoOiBpc0Vycm9yID8gMy41IDogMyxcbiAgICAgIGlzRXJyb3IsXG4gICAgfSk7XG4gICAgaWYgKCFpc0Vycm9yKSB7XG4gICAgICAvLyBTZWNvbmRhcnkgdHJhaWxpbmcgZGlnaXRhbCBwdWxzZSByaW5nXG4gICAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHJhZGl1czogNCxcbiAgICAgICAgbWF4UmFkaXVzOiBiYXNlTWF4ICogMC43MixcbiAgICAgICAgYWxwaGE6IDAuNixcbiAgICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgICAgbGluZVdpZHRoOiAxLjgsXG4gICAgICAgIGlzRXJyb3I6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXJyb3JGbGFzaCA9IDEuMDtcbiAgICB9XG5cbiAgICBjb25zdCBjb3VudCA9IGlzRXJyb3IgPyAxOCA6IDI2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZCA9IChpc0Vycm9yID8gMTMwIDogMTgwKSArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBjb2xvcjogaXNFcnJvciA/IChpICUgMiA9PT0gMCA/ICcjZjg3MTcxJyA6ICcjZmJiZjI0JykgOiBpICUgMiA9PT0gMCA/IGNvbG9yIDogJyNlMmU4ZjAnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdHJpZ2dlckdhdGVDbGVhcihnYXRlWDogbnVtYmVyLCBnYXRlWTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckZsYXNoID0gMS4wO1xuICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUoZ2F0ZVgsIGdhdGVZLCAnIzM0ZDM5OScsIGZhbHNlKTtcbiAgICB0aGlzLnNwYXduU2hvY2t3YXZlKGdhdGVYLCBnYXRlWSwgJyMyMmQzZWUnLCBmYWxzZSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBNYXRoLlBJICogMS40O1xuICAgICAgY29uc3Qgc3BkID0gMTYwICsgTWF0aC5yYW5kb20oKSAqIDM0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBnYXRlWCxcbiAgICAgICAgeTogZ2F0ZVksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gJyMzNGQzOTknIDogaSAlIDMgPT09IDEgPyAnIzIyZDNlZScgOiAnI2ZiYmYyNCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWQ7XG4gICAgdGhpcy5jb21wcmVzc2lvbiArPSAodGhpcy50YXJnZXRDb21wcmVzc2lvbiAtIHRoaXMuY29tcHJlc3Npb24pICogTWF0aC5taW4oMSwgY2xhbXBlZCAqIDYpO1xuICAgIGlmICh0aGlzLmVycm9yRmxhc2ggPiAwKSB0aGlzLmVycm9yRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmVycm9yRmxhc2ggLSBjbGFtcGVkICogMi40KTtcbiAgICBpZiAodGhpcy5jbGVhckZsYXNoID4gMCkgdGhpcy5jbGVhckZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5jbGVhckZsYXNoIC0gY2xhbXBlZCAqIDEuNSk7XG5cbiAgICAvLyBVcGRhdGUgYW1iaWVudCBtb3Rlc1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmFtYmllbnREb3RzKSB7XG4gICAgICBkLnggKz0gZC5zcGVlZCAqIGNsYW1wZWQ7XG4gICAgICBpZiAoZC54ID4gMS4wMikge1xuICAgICAgICBkLnggPSAtMC4wMjtcbiAgICAgICAgZC55ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc2hvY2t3YXZlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNob2Nrd2F2ZXNbaV07XG4gICAgICBjb25zdCBzcGVlZCA9IHMuaXNFcnJvciA/IDUyMCA6IDYyMDtcbiAgICAgIHMucmFkaXVzICs9IHNwZWVkICogY2xhbXBlZDtcbiAgICAgIHMuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcy5yYWRpdXMgLyBzLm1heFJhZGl1cyk7XG4gICAgICBpZiAocy5yYWRpdXMgPj0gcy5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zaG9ja3dhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gY2xhbXBlZDtcbiAgICAgIHAueCArPSBwLnZ4ICogY2xhbXBlZDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZDtcbiAgICAgIHAudnggKj0gMC45NDtcbiAgICAgIHAudnkgKj0gMC45NDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgLy8gMS4gRGVlcCBvYnNpZGlhbi9zbGF0ZSByYWRpYWwgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC40NSwgaCAqIDAuNDIsIDQwLCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuOCk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBmMTcyYScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwOTBlMWEnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQwNzBmJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAyLiBTdWJ0bGUgb3NjaWxsb3Njb3BlIGdyaWRcbiAgICBjb25zdCBncmlkU3RlcCA9IHcgPCA2NDAgPyAzNiA6IDQ4O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9ICh0aGlzLnRpbWUgKiA4KSAlIGdyaWRTdGVwOyB4IDwgdzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaDsgeSArPSBncmlkU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyb3NzaGFpciBhY2NlbnQgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjExLCAxNTMsIDAuMDgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBoICogMC40Myk7XG4gICAgY3R4LmxpbmVUbyh3LCBoICogMC40Myk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gMy4gQW1iaWVudCB0ZWxlbWV0cnkgbW90ZXMgZHJpZnRpbmcgbGVmdC10by1yaWdodCB0b3dhcmQgdGhlIGJhbmR3aWR0aCBnYXRlXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuYW1iaWVudERvdHMpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgzNCwgMjExLCAyMzgsICR7ZC5hbHBoYX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZC54ICogdywgZC55ICogaCwgZC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIDQuIExpdmUgYW5pbWF0ZWQgY2FycmllciB3YXZlZm9ybSAoY29tcHJlc3NlcyBhcyBleHByZXNzaW9uIHNpbXBsaWZpZXMhKVxuICAgIGNvbnN0IHdhdmVZID0gaCAqIDAuNDM7XG4gICAgY29uc3QgYmxvYXQgPSAxIC0gdGhpcy5jb21wcmVzc2lvbjtcbiAgICBjb25zdCBhbXAgPSAxNCArIGJsb2F0ICogMzQgKyB0aGlzLmVycm9yRmxhc2ggKiAyODtcbiAgICBjb25zdCBmcmVxID0gMC4wMTEgKyBibG9hdCAqIDAuMDA4O1xuXG4gICAgLy8gT3V0ZXIgZ2xvdyB3YXZlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSA2KSB7XG4gICAgICBjb25zdCBiYXNlID0gTWF0aC5zaW4oeCAqIGZyZXEgLSB0aGlzLnRpbWUgKiAzLjEpICogYW1wO1xuICAgICAgY29uc3QgaGFybW9uaWMyID0gTWF0aC5zaW4oeCAqIGZyZXEgKiAyLjcgKyB0aGlzLnRpbWUgKiA1LjIpICogKGFtcCAqIDAuMzYgKiBibG9hdCk7XG4gICAgICBjb25zdCBqaXR0ZXIgPVxuICAgICAgICB0aGlzLmVycm9yRmxhc2ggPiAwLjAxXG4gICAgICAgICAgPyBNYXRoLnNpbih4ICogMC4xNCArIHRoaXMudGltZSAqIDQyKSAqIDE2ICogdGhpcy5lcnJvckZsYXNoXG4gICAgICAgICAgOiAwO1xuICAgICAgLy8gVGFwZXIgc2xpZ2h0bHkgYXMgc2lnbmFsIGVudGVycyB0aGUgcmlnaHQtaGFuZCBiYW5kd2lkdGggZ2F0ZVxuICAgICAgY29uc3QgcmlnaHRHYXRlVGFwZXIgPSB4ID4gdyAqIDAuNzIgPyAxIC0gKCh4IC0gdyAqIDAuNzIpIC8gKHcgKiAwLjI4KSkgKiAoMC40NSAqIHRoaXMuY29tcHJlc3Npb24pIDogMTtcbiAgICAgIGNvbnN0IHkgPSB3YXZlWSArIChiYXNlICsgaGFybW9uaWMyICsgaml0dGVyKSAqIHJpZ2h0R2F0ZVRhcGVyO1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICB0aGlzLmVycm9yRmxhc2ggPiAwLjA1XG4gICAgICAgID8gYHJnYmEoMjQ4LCAxMTMsIDExMywgJHswLjM1ICsgdGhpcy5lcnJvckZsYXNoICogMC40NX0pYFxuICAgICAgICA6IHRoaXMuY2xlYXJGbGFzaCA+IDAuMDVcbiAgICAgICAgICA/IGByZ2JhKDUyLCAyMTEsIDE1MywgJHswLjQ1ICsgdGhpcy5jbGVhckZsYXNoICogMC40fSlgXG4gICAgICAgICAgOiBgcmdiYSgzNCwgMjExLCAyMzgsICR7MC4yMiArIHRoaXMuY29tcHJlc3Npb24gKiAwLjIyfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gdGhpcy5lcnJvckZsYXNoID4gMC4wNSA/ICcjZWY0NDQ0JyA6ICcjMjJkM2VlJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNlY29uZGFyeSBoYXJtb25pYyBnaG9zdCB0cmFjZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDgpIHtcbiAgICAgIGNvbnN0IHkgPSB3YXZlWSArIE1hdGguY29zKHggKiBmcmVxICogMS40IC0gdGhpcy50aW1lICogMi4xKSAqIChhbXAgKiAwLjQ1KTtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNjcsIDEzOSwgMjUwLCAwLjEzKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA1LiBFcnJvciAvIENsZWFyIHN1YnRsZSBmdWxsLXNjcmVlbiB2aWduZXR0ZSBmbGFzaFxuICAgIGlmICh0aGlzLmVycm9yRmxhc2ggPiAwLjAxKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjM5LCA2OCwgNjgsICR7dGhpcy5lcnJvckZsYXNoICogMC4xNH0pYDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY2xlYXJGbGFzaCA+IDAuMDEpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxNiwgMTg1LCAxMjksICR7dGhpcy5jbGVhckZsYXNoICogMC4xMn0pYDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyA2LiBEaWdpdGFsIHB1bHNlIHNob2Nrd2F2ZSByaXBwbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hvY2t3YXZlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHMuYWxwaGE7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHMubGluZVdpZHRoO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcy5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBJbm5lciBkYXNoZWQgdGVjaCByaW5nXG4gICAgICBpZiAoIXMuaXNFcnJvciAmJiBzLnJhZGl1cyA+IDI0KSB7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgMTBdKTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcy5hbHBoYSAqIDAuNTU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzLngsIHMueSwgcy5yYWRpdXMgKiAwLjg0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNy4gUGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcC5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgwLjQgKyAwLjYgKiBhKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgRG9taW5vRGVmLCBEb21pbm9SdWxlSWQsIEV4cHJOb2RlLCBUcmlnRm4gfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IERPTUlOT19DQVRBTE9HIH0gZnJvbSAnLi9tYXRoL3RyaWdFbmdpbmUnO1xuXG5mdW5jdGlvbiB0cmlnQ2xhc3MoZm46IFRyaWdGbik6IHN0cmluZyB7XG4gIHN3aXRjaCAoZm4pIHtcbiAgICBjYXNlICdzaW4nOlxuICAgICAgcmV0dXJuICd0aWxlLXNpbic7XG4gICAgY2FzZSAnY29zJzpcbiAgICAgIHJldHVybiAndGlsZS1jb3MnO1xuICAgIGNhc2UgJ3Rhbic6XG4gICAgICByZXR1cm4gJ3RpbGUtdGFuJztcbiAgICBjYXNlICdzZWMnOlxuICAgIGNhc2UgJ2NzYyc6XG4gICAgY2FzZSAnY290JzpcbiAgICAgIHJldHVybiAndGlsZS1zZWMnO1xuICB9XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRXhwclJlbmRlck9wdGlvbnMge1xuICBpbnRlcmFjdGl2ZTogYm9vbGVhbjtcbiAgc2VsZWN0ZWROb2RlSWQ6IHN0cmluZyB8IG51bGw7XG4gIGhpZ2hsaWdodGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICBhcm1lZERvbWlubzogRG9taW5vUnVsZUlkIHwgbnVsbDtcbiAgb25Ob2RlQ2xpY2s/OiAobm9kZUlkOiBzdHJpbmcsIGVsOiBIVE1MRWxlbWVudCkgPT4gdm9pZDtcbiAgb25Ob2RlSG92ZXI/OiAoKSA9PiB2b2lkO1xufVxuXG4vKipcbiAqIFJlbmRlcnMgYW4gRXhwcmVzc2lvbiBBU1QgaW50byBjcmlzcCwgaW50ZXJhY3RpdmUgY29sb3ItY29kZWQgbWF0aCB0aWxlcy5cbiAqIENvbXBvdW5kIG5vZGVzIChhZGQsIHN1YiwgbXVsLCBkaXYsIG5lZykgYXJlIGNsaWNrYWJsZS9kcm9wcGFibGUgZ3JvdXAgcGxhdGVzXG4gKiB3aGlsZSBhdG9taWMgdHJpZyBmdW5jdGlvbnMgKHNpbiwgY29zLCB0YW4sIHNlYywgY3NjLCBjb3QpIGFyZSBpbmRpdmlkdWFsIGdsb3dpbmcgdGlsZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJFeHByVHJlZShub2RlOiBFeHByTm9kZSwgb3B0czogRXhwclJlbmRlck9wdGlvbnMpOiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IHdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgd3JhcC5jbGFzc05hbWUgPSAnZXhwci1ub2RlJztcbiAgd3JhcC5kYXRhc2V0Lm5vZGVJZCA9IG5vZGUuaWQ7XG4gIHdyYXAuZGF0YXNldC5ub2RlVHlwZSA9IG5vZGUudHlwZTtcblxuICBpZiAob3B0cy5pbnRlcmFjdGl2ZSkge1xuICAgIHdyYXAuY2xhc3NMaXN0LmFkZCgnaXMtaW50ZXJhY3RpdmUnKTtcbiAgICBpZiAob3B0cy5zZWxlY3RlZE5vZGVJZCA9PT0gbm9kZS5pZCkgd3JhcC5jbGFzc0xpc3QuYWRkKCdpcy1zZWxlY3RlZCcpO1xuICAgIGlmIChvcHRzLmhpZ2hsaWdodGVkTm9kZUlkID09PSBub2RlLmlkKSB3cmFwLmNsYXNzTGlzdC5hZGQoJ2lzLW1vcnBoZWQnKTtcbiAgICBpZiAob3B0cy5hcm1lZERvbWlubykgd3JhcC5jbGFzc0xpc3QuYWRkKCdpcy1kcm9wLXJlYWR5Jyk7XG5cbiAgICB3cmFwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBvcHRzLm9uTm9kZUNsaWNrPy4obm9kZS5pZCwgd3JhcCk7XG4gICAgfSk7XG4gICAgd3JhcC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZW50ZXInLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIG9wdHMub25Ob2RlSG92ZXI/LigpO1xuICAgIH0pO1xuICB9XG5cbiAgc3dpdGNoIChub2RlLnR5cGUpIHtcbiAgICBjYXNlICdjb25zdCc6IHtcbiAgICAgIHdyYXAuY2xhc3NMaXN0LmFkZCgndGlsZS1hdG9tJywgJ3RpbGUtY29uc3QnKTtcbiAgICAgIHdyYXAudGV4dENvbnRlbnQgPSBub2RlLnZhbHVlIDwgMCA/IGBcdTIyMTIke01hdGguYWJzKG5vZGUudmFsdWUpfWAgOiBTdHJpbmcobm9kZS52YWx1ZSk7XG4gICAgICByZXR1cm4gd3JhcDtcbiAgICB9XG5cbiAgICBjYXNlICdmdW5jJzoge1xuICAgICAgd3JhcC5jbGFzc0xpc3QuYWRkKCd0aWxlLWF0b20nLCB0cmlnQ2xhc3Mobm9kZS5mbikpO1xuICAgICAgY29uc3QgZm5TcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZm5TcGFuLmNsYXNzTmFtZSA9ICdmbi1uYW1lJztcbiAgICAgIGZuU3Bhbi50ZXh0Q29udGVudCA9IG5vZGUuZm47XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKGZuU3Bhbik7XG5cbiAgICAgIGlmIChub2RlLnBvd2VyID4gMSkge1xuICAgICAgICBjb25zdCBzdXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzdXAnKTtcbiAgICAgICAgc3VwLmNsYXNzTmFtZSA9ICdmbi1wb3cnO1xuICAgICAgICBzdXAudGV4dENvbnRlbnQgPSBTdHJpbmcobm9kZS5wb3dlcik7XG4gICAgICAgIHdyYXAuYXBwZW5kQ2hpbGQoc3VwKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYXJnU3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGFyZ1NwYW4uY2xhc3NOYW1lID0gJ2ZuLWFyZyc7XG4gICAgICBhcmdTcGFuLnRleHRDb250ZW50ID0gYCgke25vZGUuYXJnID09PSAnLXgnID8gJ1x1MjIxMngnIDogbm9kZS5hcmd9KWA7XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKGFyZ1NwYW4pO1xuICAgICAgcmV0dXJuIHdyYXA7XG4gICAgfVxuXG4gICAgY2FzZSAnbmVnJzoge1xuICAgICAgd3JhcC5jbGFzc0xpc3QuYWRkKCdleHByLWdyb3VwJywgJ2V4cHItbmVnJyk7XG4gICAgICBjb25zdCBtaW51cyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG1pbnVzLmNsYXNzTmFtZSA9ICdvcC1iYWRnZSBvcC1taW51cyc7XG4gICAgICBtaW51cy50ZXh0Q29udGVudCA9ICdcdTIyMTInO1xuICAgICAgd3JhcC5hcHBlbmRDaGlsZChtaW51cyk7XG5cbiAgICAgIGNvbnN0IG5lZWRQYXJlbiA9IG5vZGUuY2hpbGQudHlwZSA9PT0gJ2FkZCcgfHwgbm9kZS5jaGlsZC50eXBlID09PSAnc3ViJztcbiAgICAgIGlmIChuZWVkUGFyZW4pIHtcbiAgICAgICAgY29uc3QgbHAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGxwLmNsYXNzTmFtZSA9ICdwYXJlbic7XG4gICAgICAgIGxwLnRleHRDb250ZW50ID0gJygnO1xuICAgICAgICB3cmFwLmFwcGVuZENoaWxkKGxwKTtcbiAgICAgIH1cbiAgICAgIHdyYXAuYXBwZW5kQ2hpbGQocmVuZGVyRXhwclRyZWUobm9kZS5jaGlsZCwgb3B0cykpO1xuICAgICAgaWYgKG5lZWRQYXJlbikge1xuICAgICAgICBjb25zdCBycCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgcnAuY2xhc3NOYW1lID0gJ3BhcmVuJztcbiAgICAgICAgcnAudGV4dENvbnRlbnQgPSAnKSc7XG4gICAgICAgIHdyYXAuYXBwZW5kQ2hpbGQocnApO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHdyYXA7XG4gICAgfVxuXG4gICAgY2FzZSAnYWRkJzoge1xuICAgICAgd3JhcC5jbGFzc0xpc3QuYWRkKCdleHByLWdyb3VwJywgJ2V4cHItYWRkJyk7XG4gICAgICBub2RlLnRlcm1zLmZvckVhY2goKHQsIGkpID0+IHtcbiAgICAgICAgaWYgKGkgPiAwKSB7XG4gICAgICAgICAgY29uc3Qgb3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgb3AuY2xhc3NOYW1lID0gJ29wLWJhZGdlJztcbiAgICAgICAgICBvcC50ZXh0Q29udGVudCA9ICcrJztcbiAgICAgICAgICB3cmFwLmFwcGVuZENoaWxkKG9wKTtcbiAgICAgICAgfVxuICAgICAgICB3cmFwLmFwcGVuZENoaWxkKHJlbmRlckV4cHJUcmVlKHQsIG9wdHMpKTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIHdyYXA7XG4gICAgfVxuXG4gICAgY2FzZSAnc3ViJzoge1xuICAgICAgd3JhcC5jbGFzc0xpc3QuYWRkKCdleHByLWdyb3VwJywgJ2V4cHItc3ViJyk7XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKHJlbmRlckV4cHJUcmVlKG5vZGUubGVmdCwgb3B0cykpO1xuICAgICAgY29uc3Qgb3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBvcC5jbGFzc05hbWUgPSAnb3AtYmFkZ2UnO1xuICAgICAgb3AudGV4dENvbnRlbnQgPSAnXHUyMjEyJztcbiAgICAgIHdyYXAuYXBwZW5kQ2hpbGQob3ApO1xuXG4gICAgICBjb25zdCBuZWVkUGFyZW4gPSBub2RlLnJpZ2h0LnR5cGUgPT09ICdhZGQnIHx8IG5vZGUucmlnaHQudHlwZSA9PT0gJ3N1Yic7XG4gICAgICBpZiAobmVlZFBhcmVuKSB7XG4gICAgICAgIGNvbnN0IGxwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBscC5jbGFzc05hbWUgPSAncGFyZW4nO1xuICAgICAgICBscC50ZXh0Q29udGVudCA9ICcoJztcbiAgICAgICAgd3JhcC5hcHBlbmRDaGlsZChscCk7XG4gICAgICB9XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKHJlbmRlckV4cHJUcmVlKG5vZGUucmlnaHQsIG9wdHMpKTtcbiAgICAgIGlmIChuZWVkUGFyZW4pIHtcbiAgICAgICAgY29uc3QgcnAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHJwLmNsYXNzTmFtZSA9ICdwYXJlbic7XG4gICAgICAgIHJwLnRleHRDb250ZW50ID0gJyknO1xuICAgICAgICB3cmFwLmFwcGVuZENoaWxkKHJwKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB3cmFwO1xuICAgIH1cblxuICAgIGNhc2UgJ211bCc6IHtcbiAgICAgIHdyYXAuY2xhc3NMaXN0LmFkZCgnZXhwci1ncm91cCcsICdleHByLW11bCcpO1xuICAgICAgbm9kZS5mYWN0b3JzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgaWYgKGkgPiAwKSB7XG4gICAgICAgICAgY29uc3Qgb3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgb3AuY2xhc3NOYW1lID0gJ29wLWJhZGdlIG9wLWRvdCc7XG4gICAgICAgICAgb3AudGV4dENvbnRlbnQgPSAnXHUwMEI3JztcbiAgICAgICAgICB3cmFwLmFwcGVuZENoaWxkKG9wKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBuZWVkUGFyZW4gPSBmLnR5cGUgPT09ICdhZGQnIHx8IGYudHlwZSA9PT0gJ3N1Yic7XG4gICAgICAgIGlmIChuZWVkUGFyZW4pIHtcbiAgICAgICAgICBjb25zdCBscCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICBscC5jbGFzc05hbWUgPSAncGFyZW4nO1xuICAgICAgICAgIGxwLnRleHRDb250ZW50ID0gJygnO1xuICAgICAgICAgIHdyYXAuYXBwZW5kQ2hpbGQobHApO1xuICAgICAgICB9XG4gICAgICAgIHdyYXAuYXBwZW5kQ2hpbGQocmVuZGVyRXhwclRyZWUoZiwgb3B0cykpO1xuICAgICAgICBpZiAobmVlZFBhcmVuKSB7XG4gICAgICAgICAgY29uc3QgcnAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgcnAuY2xhc3NOYW1lID0gJ3BhcmVuJztcbiAgICAgICAgICBycC50ZXh0Q29udGVudCA9ICcpJztcbiAgICAgICAgICB3cmFwLmFwcGVuZENoaWxkKHJwKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICByZXR1cm4gd3JhcDtcbiAgICB9XG5cbiAgICBjYXNlICdkaXYnOiB7XG4gICAgICB3cmFwLmNsYXNzTGlzdC5hZGQoJ2V4cHItZ3JvdXAnLCAnZXhwci1kaXYnKTtcbiAgICAgIGNvbnN0IG51bUJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbnVtQm94LmNsYXNzTmFtZSA9ICdmcmFjLW51bSc7XG4gICAgICBudW1Cb3guYXBwZW5kQ2hpbGQocmVuZGVyRXhwclRyZWUobm9kZS5udW0sIG9wdHMpKTtcblxuICAgICAgY29uc3QgYmFyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBiYXIuY2xhc3NOYW1lID0gJ2ZyYWMtYmFyJztcblxuICAgICAgY29uc3QgZGVuQm94ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkZW5Cb3guY2xhc3NOYW1lID0gJ2ZyYWMtZGVuJztcbiAgICAgIGRlbkJveC5hcHBlbmRDaGlsZChyZW5kZXJFeHByVHJlZShub2RlLmRlbiwgb3B0cykpO1xuXG4gICAgICB3cmFwLmFwcGVuZENoaWxkKG51bUJveCk7XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKGJhcik7XG4gICAgICB3cmFwLmFwcGVuZENoaWxkKGRlbkJveCk7XG4gICAgICByZXR1cm4gd3JhcDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGludGVyZmFjZSBEb21pbm9UcmF5Q2FsbGJhY2tzIHtcbiAgc2VsZWN0ZWREb21pbm9JZDogRG9taW5vUnVsZUlkIHwgbnVsbDtcbiAgb25TZWxlY3REb21pbm86IChpZDogRG9taW5vUnVsZUlkKSA9PiB2b2lkO1xuICBvbkRyb3BEb21pbm86IChpZDogRG9taW5vUnVsZUlkLCBjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Ib3ZlcjogKCkgPT4gdm9pZDtcbn1cblxuLyoqXG4gKiBSZW5kZXJzIHRoZSBnbG93aW5nIFRyaWcgSWRlbnRpdHkgRG9taW5vIHRyYXkgd2l0aCB1bmlmaWVkIGNsaWNrLXRvLXNlbGVjdCArIHBvaW50ZXIgZHJhZy1hbmQtZHJvcC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlckRvbWlub1RyYXkoXG4gIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsXG4gIGRvbWlub0lkczogRG9taW5vUnVsZUlkW10sXG4gIGNiOiBEb21pbm9UcmF5Q2FsbGJhY2tzXG4pOiB2b2lkIHtcbiAgY29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuXG4gIGRvbWlub0lkcy5mb3JFYWNoKChydWxlSWQsIGlkeCkgPT4ge1xuICAgIGNvbnN0IGRlZjogRG9taW5vRGVmID0gRE9NSU5PX0NBVEFMT0dbcnVsZUlkXTtcbiAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgY2FyZC5jbGFzc05hbWUgPSBgZG9taW5vLWNhcmQgY2F0LSR7ZGVmLmNhdGVnb3J5fWA7XG4gICAgaWYgKGNiLnNlbGVjdGVkRG9taW5vSWQgPT09IHJ1bGVJZCkgY2FyZC5jbGFzc0xpc3QuYWRkKCdpcy1hcm1lZCcpO1xuICAgIGNhcmQuZGF0YXNldC5kb21pbm9JZCA9IHJ1bGVJZDtcbiAgICBjYXJkLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGAke2RlZi5jYXRlZ29yeUxhYmVsfSBkb21pbm8gJHtpZHggKyAxfWApO1xuXG4gICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZG9taW5vLWhlYWRcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJkb21pbm8tY2F0XCI+JHtkZWYuY2F0ZWdvcnlMYWJlbH08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZG9taW5vLWtleVwiPiR7aWR4ICsgMX08L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJkb21pbm8tYm9keVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9taW5vLWhhbGYgZG9taW5vLWxoc1wiPiR7ZGVmLmxoc0h0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkb21pbm8tYXJyb3dcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cdTIxOTI8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvbWluby1oYWxmIGRvbWluby1yaHNcIj4ke2RlZi5yaHNIdG1sfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmVudGVyJywgKCkgPT4gY2Iub25Ib3ZlcigpKTtcblxuICAgIC8vIFBvaW50ZXItYmFzZWQgZHJhZy1hbmQtZHJvcCArIGNsZWFuIHRhcC9jbGljayBzdXBwb3J0XG4gICAgbGV0IHN0YXJ0WCA9IDA7XG4gICAgbGV0IHN0YXJ0WSA9IDA7XG4gICAgbGV0IGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICBsZXQgZ2hvc3Q6IEhUTUxFbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgICBjb25zdCBjbGVhbnVwRHJhZyA9ICgpID0+IHtcbiAgICAgIGlmIChnaG9zdCkge1xuICAgICAgICBnaG9zdC5yZW1vdmUoKTtcbiAgICAgICAgZ2hvc3QgPSBudWxsO1xuICAgICAgfVxuICAgICAgY2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1kcmFnZ2luZycpO1xuICAgICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCdkb21pbm8tZHJhZ2dpbmcnKTtcbiAgICB9O1xuXG4gICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5idXR0b24gIT09IDAgJiYgZS5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykgcmV0dXJuO1xuICAgICAgc3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgc3RhcnRZID0gZS5jbGllbnRZO1xuICAgICAgaXNEcmFnZ2luZyA9IGZhbHNlO1xuXG4gICAgICBjb25zdCBvbk1vdmUgPSAoZXY6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgICBjb25zdCBkeCA9IGV2LmNsaWVudFggLSBzdGFydFg7XG4gICAgICAgIGNvbnN0IGR5ID0gZXYuY2xpZW50WSAtIHN0YXJ0WTtcbiAgICAgICAgaWYgKCFpc0RyYWdnaW5nICYmIE1hdGguaHlwb3QoZHgsIGR5KSA+IDEwKSB7XG4gICAgICAgICAgaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdpcy1kcmFnZ2luZycpO1xuICAgICAgICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCgnZG9taW5vLWRyYWdnaW5nJyk7XG4gICAgICAgICAgZ2hvc3QgPSBjYXJkLmNsb25lTm9kZSh0cnVlKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgICAgICBnaG9zdC5jbGFzc05hbWUgPSBgZG9taW5vLWNhcmQgY2F0LSR7ZGVmLmNhdGVnb3J5fSBkb21pbm8tZ2hvc3RgO1xuICAgICAgICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoZ2hvc3QpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChpc0RyYWdnaW5nICYmIGdob3N0KSB7XG4gICAgICAgICAgZ2hvc3Quc3R5bGUubGVmdCA9IGAke2V2LmNsaWVudFh9cHhgO1xuICAgICAgICAgIGdob3N0LnN0eWxlLnRvcCA9IGAke2V2LmNsaWVudFl9cHhgO1xuICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICBjb25zdCBvblVwID0gKGV2OiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgb25Nb3ZlKTtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIG9uVXApO1xuICAgICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIG9uVXApO1xuICAgICAgICBpZiAoaXNEcmFnZ2luZykge1xuICAgICAgICAgIGNsZWFudXBEcmFnKCk7XG4gICAgICAgICAgY2Iub25Ecm9wRG9taW5vKHJ1bGVJZCwgZXYuY2xpZW50WCwgZXYuY2xpZW50WSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY2Iub25TZWxlY3REb21pbm8ocnVsZUlkKTtcbiAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgb25Nb3ZlKTtcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBvblVwKTtcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgb25VcCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbHNvIGFsbG93IGtleWJvYXJkIEVudGVyL1NwYWNlIGFjdGl2YXRpb25cbiAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBjYi5vblNlbGVjdERvbWlubyhydWxlSWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFwcGVuZENoaWxkKGNhcmQpO1xuICB9KTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgRG9taW5vUnVsZUlkLFxuICBFeHByTm9kZSxcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNwb3RDaGVja1Jlc3VsdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBhdHRlbXB0RG9taW5vU25hcCxcbiAgY2xvbmVFeHByLFxuICBET01JTk9fQ0FUQUxPRyxcbiAgZXZhbEV4cHIsXG4gIGV4cHJDb21wbGV4aXR5LFxuICBleHByVG9UZXh0LFxuICBmaW5kTWF0Y2hpbmdOb2RlSWQsXG4gIHJlc2V0VWlkQ291bnRlcixcbiAgc3RydWN0RXF1YWwsXG4gIFRFU1RfQU5HTEVTLFxufSBmcm9tICcuL21hdGgvdHJpZ0VuZ2luZSc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBTb3VuZFN5c3RlbSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgT3NjaWxsb3Njb3BlQ2FudmFzIH0gZnJvbSAnLi9jYW52YXNCZyc7XG5pbXBvcnQgeyByZW5kZXJEb21pbm9UcmF5LCByZW5kZXJFeHByVHJlZSB9IGZyb20gJy4vcmVuZGVyZXInO1xuXG5pbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBoaWdoZXN0TGV2ZWw6IG51bWJlcjtcbn1cblxuY2xhc3MgVHJpZ0RvbWlub2VzR2FtZSB7XG4gIHByaXZhdGUgYmc6IE9zY2lsbG9zY29wZUNhbnZhcztcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRTeXN0ZW07XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50RXhwcjogRXhwck5vZGU7XG4gIHByaXZhdGUgdGFyZ2V0RXhwcjogRXhwck5vZGU7XG4gIHByaXZhdGUgaW5pdGlhbENvbXBsZXhpdHkgPSAxO1xuICBwcml2YXRlIHRhcmdldENvbXBsZXhpdHkgPSAxO1xuICBwcml2YXRlIHVuZG9TdGFjazogRXhwck5vZGVbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkRG9taW5vSWQ6IERvbWlub1J1bGVJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtb3JwaGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGVwcyA9IDA7XG4gIHByaXZhdGUgbWlzdGFrZXMgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGhpbnRJbmRleCA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoZXN0TGV2ZWwgPSAwO1xuICBwcml2YXRlIGxldmVsQ2xlYXJUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gZWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbENsZWFyT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxoc0NvbnRhaW5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmhzQ29udGFpbmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsaHNQYW5lbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2F0ZVBhbmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkb21pbm9UcmF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcG90QmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcG90U3RhdHVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcG90UHJvYmVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbEJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbE5hbWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcEZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBQY3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVW5kbzogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkhpbnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xIaW50RWw6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmJnID0gbmV3IE9zY2lsbG9zY29wZUNhbnZhcyhjYW52YXMpO1xuICAgIHRoaXMuc291bmQgPSBuZXcgU291bmRTeXN0ZW0oKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWh1ZCcpITtcbiAgICB0aGlzLmxldmVsQ2xlYXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWNsZWFyLW92ZXJsYXknKSE7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW92ZXJsYXknKSE7XG4gICAgdGhpcy5saHNDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGhzLWV4cHInKSE7XG4gICAgdGhpcy5yaHNDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmhzLWV4cHInKSE7XG4gICAgdGhpcy5saHNQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaHMtcGFuZWwnKSE7XG4gICAgdGhpcy5nYXRlUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F0ZS1wYW5lbCcpITtcbiAgICB0aGlzLmRvbWlub1RyYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9taW5vLXRyYXknKSE7XG4gICAgdGhpcy5zcG90QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nwb3QtYmFyJykhO1xuICAgIHRoaXMuc3BvdFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcG90LXN0YXR1cycpITtcbiAgICB0aGlzLnNwb3RQcm9iZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BvdC1wcm9iZXMnKSE7XG4gICAgdGhpcy5oaW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtYmFubmVyJykhO1xuICAgIHRoaXMubGV2ZWxCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1iYWRnZScpITtcbiAgICB0aGlzLmxldmVsTmFtZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLW5hbWUnKSE7XG4gICAgdGhpcy5zY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLXZhbCcpITtcbiAgICB0aGlzLmNvbXBGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXAtZmlsbCcpITtcbiAgICB0aGlzLmNvbXBQY3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wLXBjdCcpITtcbiAgICB0aGlzLmJ0blVuZG8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVuZG8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGludCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuY29udHJvbEhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWhpbnQnKSE7XG5cbiAgICB0aGlzLmN1cnJlbnRFeHByID0gTEVWRUxTWzBdLmluaXRpYWxFeHByKCk7XG4gICAgdGhpcy50YXJnZXRFeHByID0gTEVWRUxTWzBdLnRhcmdldEV4cHIoKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlQ29udHJvbENvcHkoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCd0aXRsZScpO1xuXG4gICAgdm9pZCB0aGlzLmluaXRBc3luYygpO1xuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0QXN5bmMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5zb3VuZC5pbml0KCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRQcm9ncmVzcz4oJ3RyaWdfZG9taW5vZXNfdjEnLCB7XG4gICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICBoaWdoZXN0TGV2ZWw6IDAsXG4gICAgfSk7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBzYXZlZC5iZXN0U2NvcmUgfHwgMDtcbiAgICB0aGlzLmhpZ2hlc3RMZXZlbCA9IHNhdmVkLmhpZ2hlc3RMZXZlbCB8fCAwO1xuICB9XG5cbiAgcHJpdmF0ZSBzYXZlUHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5oaWdoZXN0TGV2ZWwgPSBNYXRoLm1heCh0aGlzLmhpZ2hlc3RMZXZlbCwgdGhpcy5sZXZlbEluZGV4KTtcbiAgICB2b2lkIHNhdmVTdGF0ZTxTYXZlZFByb2dyZXNzPigndHJpZ19kb21pbm9lc192MScsIHtcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBoaWdoZXN0TGV2ZWw6IHRoaXMuaGlnaGVzdExldmVsLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuY29udHJvbEhpbnRFbC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgID8gJ1RhcCBhIGRvbWlubywgdGhlbiB0YXAgYSB0ZXJtIFx1MjAxNCBvciBkcmFnIGRpcmVjdGx5IG9udG8gdGhlIHNpZ25hbCdcbiAgICAgIDogJ0NsaWNrIG9yIGRyYWcgYSBkb21pbm8gb250byBhIG1hdGNoaW5nIHRlcm0gXHUwMEI3IEtleXMgMVx1MjAxMzUgc2VsZWN0IFx1MDBCNyBaIHVuZG8gXHUwMEI3IEggaGludCc7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuYmcucmVzaXplKCkpO1xuXG4gICAgLy8gU3RhcnQgQ1RBXG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2VsZWN0KCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBjYXJkIGJhY2tkcm9wIHRvIHN0YXJ0IG9uIHRvdWNoXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNlbGVjdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTmV4dCBsZXZlbCAmIFJlcGxheSBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2VsZWN0KCk7XG4gICAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNldFNjcmVlbigndmljdG9yeScpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2VsZWN0KCk7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgICAgdGhpcy5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB9KTtcblxuICAgIC8vIEhVRCBjb250cm9sc1xuICAgIHRoaXMuYnRuVW5kby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudW5kb1N0ZXAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVbmRvKCk7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaG93SGludCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIENsaWNraW5nIGVtcHR5IHNwYWNlIGluIExIUyBwYW5lbCBhcHBsaWVzIGFybWVkIGRvbWlubyB0byByb290IGV4cHJlc3Npb25cbiAgICB0aGlzLmxoc1BhbmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkRG9taW5vSWQpIHtcbiAgICAgICAgdGhpcy50cnlTbmFwKHRoaXMuc2VsZWN0ZWREb21pbm9JZCwgdGhpcy5jdXJyZW50RXhwci5pZCwgdGhpcy5saHNQYW5lbCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gdGhpcy5jdXJyZW50RXhwci5pZDtcbiAgICAgICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNlbGVjdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdsZXZlbGNsZWFyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSEuY2xpY2soKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUua2V5ID09PSAneicgfHwgZS5rZXkgPT09ICdaJykge1xuICAgICAgICB0aGlzLnVuZG9TdGVwKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVbmRvKCk7XG4gICAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnaCcgfHwgZS5rZXkgPT09ICdIJykge1xuICAgICAgICB0aGlzLnNob3dIaW50KCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLnNlbGVjdGVkRG9taW5vSWQgPSBudWxsO1xuICAgICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzYnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICBjb25zdCBsdmwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICAgICAgaWYgKGlkeCA8IGx2bC5kb21pbm9lcy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZURvbWlub1NlbGVjdChsdmwuZG9taW5vZXNbaWR4XSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQuaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tdXRlZCcsIG11dGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0U2NyZWVuKHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gc2NyZWVuO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2lzLWhpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdpcy1oaWRkZW4nLCBzY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMubGV2ZWxDbGVhck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtaGlkZGVuJywgc2NyZWVuICE9PSAnbGV2ZWxjbGVhcicpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtaGlkZGVuJywgc2NyZWVuICE9PSAndmljdG9yeScpO1xuXG4gICAgaWYgKHNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICBjb25zdCB2aWNTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXNjb3JlJykhO1xuICAgICAgdmljU2NvcmUudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9IFBUU2A7XG4gICAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgcmVzZXRNaXN0YWtlcyA9IHRydWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZXZlbENsZWFyVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmxldmVsQ2xlYXJUaW1lb3V0KTtcbiAgICAgIHRoaXMubGV2ZWxDbGVhclRpbWVvdXQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBsdmwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICByZXNldFVpZENvdW50ZXIoKTtcbiAgICB0aGlzLmN1cnJlbnRFeHByID0gbHZsLmluaXRpYWxFeHByKCk7XG4gICAgdGhpcy50YXJnZXRFeHByID0gbHZsLnRhcmdldEV4cHIoKTtcbiAgICB0aGlzLmluaXRpYWxDb21wbGV4aXR5ID0gTWF0aC5tYXgoMiwgZXhwckNvbXBsZXhpdHkodGhpcy5jdXJyZW50RXhwcikpO1xuICAgIHRoaXMudGFyZ2V0Q29tcGxleGl0eSA9IGV4cHJDb21wbGV4aXR5KHRoaXMudGFyZ2V0RXhwcik7XG4gICAgdGhpcy51bmRvU3RhY2sgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkRG9taW5vSWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMubW9ycGhlZE5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5zdGVwcyA9IDA7XG4gICAgaWYgKHJlc2V0TWlzdGFrZXMpIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuaGludEluZGV4ID0gMDtcblxuICAgIHRoaXMuaGludEJhbm5lci5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICB0aGlzLmdhdGVQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy11bmxvY2tlZCcpO1xuICAgIHRoaXMubGhzUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaXMtZXJyb3InLCAnaXMtY29tcHJlc3NlZCcpO1xuXG4gICAgdGhpcy5yZW5kZXJEZWZhdWx0U3BvdENoZWNrKCk7XG4gICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVDb21wcmVzc2lvblBjdCgpOiBudW1iZXIge1xuICAgIGlmIChzdHJ1Y3RFcXVhbCh0aGlzLmN1cnJlbnRFeHByLCB0aGlzLnRhcmdldEV4cHIpKSByZXR1cm4gMTAwO1xuICAgIGNvbnN0IGN1ciA9IGV4cHJDb21wbGV4aXR5KHRoaXMuY3VycmVudEV4cHIpO1xuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxLCB0aGlzLmluaXRpYWxDb21wbGV4aXR5IC0gdGhpcy50YXJnZXRDb21wbGV4aXR5KTtcbiAgICBjb25zdCBwcm9ncmVzcyA9ICh0aGlzLmluaXRpYWxDb21wbGV4aXR5IC0gY3VyKSAvIHNwYW47XG4gICAgcmV0dXJuIE1hdGgubWF4KDgsIE1hdGgubWluKDkyLCBNYXRoLnJvdW5kKDE1ICsgcHJvZ3Jlc3MgKiA3NykpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMubGV2ZWxCYWRnZS50ZXh0Q29udGVudCA9IGAke2x2bC5jb2RlfSBcdTAwQjcgJHt0aGlzLmxldmVsSW5kZXggKyAxfS8ke0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmxldmVsTmFtZUVsLnRleHRDb250ZW50ID0gYCR7bHZsLnRpdGxlfSBcdTIwMTQgJHtsdmwuc3VidGl0bGV9YDtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG5cbiAgICBjb25zdCBwY3QgPSB0aGlzLmNvbXB1dGVDb21wcmVzc2lvblBjdCgpO1xuICAgIHRoaXMuY29tcEZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5jb21wUGN0RWwudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5iZy5zZXRDb21wcmVzc2lvbihwY3QgLyAxMDApO1xuXG4gICAgdGhpcy5idG5VbmRvLmRpc2FibGVkID0gdGhpcy51bmRvU3RhY2subGVuZ3RoID09PSAwO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEZWZhdWx0U3BvdENoZWNrKCk6IHZvaWQge1xuICAgIHRoaXMuc3BvdEJhci5jbGFzc0xpc3QucmVtb3ZlKCdpcy12YWxpZCcsICdpcy1lcnJvcicpO1xuICAgIHRoaXMuc3BvdFN0YXR1cy50ZXh0Q29udGVudCA9ICdMSVZFIE5VTUVSSUMgU1BPVC1DSEVDS0VSIFx1MDBCNyBBUk1FRCc7XG4gICAgdGhpcy5zcG90UHJvYmVzLmlubmVySFRNTCA9IFRFU1RfQU5HTEVTLm1hcCgoYW5nKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBldmFsRXhwcih0aGlzLmN1cnJlbnRFeHByLCBhbmcpO1xuICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInByb2JlLWNoaXBcIj54PSR7YW5nLnRvRml4ZWQoMil9IFx1MjE5MiA8Yj4ke3ZhbC50b0ZpeGVkKDMpfTwvYj48L3NwYW4+YDtcbiAgICB9KS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3BvdENoZWNrUmVzdWx0KHJlczogU3BvdENoZWNrUmVzdWx0KTogdm9pZCB7XG4gICAgdGhpcy5zcG90QmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLXZhbGlkJywgJ2lzLWVycm9yJyk7XG4gICAgdGhpcy5zcG90QmFyLmNsYXNzTGlzdC5hZGQocmVzLnZhbGlkID8gJ2lzLXZhbGlkJyA6ICdpcy1lcnJvcicpO1xuICAgIHRoaXMuc3BvdFN0YXR1cy50ZXh0Q29udGVudCA9IHJlcy5yZWFzb247XG5cbiAgICBpZiAocmVzLnNhbXBsZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNwb3RQcm9iZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zcG90UHJvYmVzLmlubmVySFRNTCA9IHJlcy5zYW1wbGVzXG4gICAgICAubWFwKChzKSA9PiB7XG4gICAgICAgIGlmIChzLnBhc3NlZCkge1xuICAgICAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJwcm9iZS1jaGlwIGlzLW9rXCI+eD0ke3MuYW5nbGUudG9GaXhlZCgyKX06ICR7cy5hZnRlclZhbC50b0ZpeGVkKDMpfSBcdTI3MTM8L3NwYW4+YDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCByaHNTdHIgPSBOdW1iZXIuaXNGaW5pdGUocy5hZnRlclZhbCkgPyBzLmFmdGVyVmFsLnRvRml4ZWQoMykgOiAnRVJSJztcbiAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInByb2JlLWNoaXAgaXMtYmFkXCI+eD0ke3MuYW5nbGUudG9GaXhlZCgyKX06ICR7cy5iZWZvcmVWYWwudG9GaXhlZCgzKX0gXHUyMjYwICR7cmhzU3RyfSBcdTI3MTU8L3NwYW4+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJvYXJkKCk6IHZvaWQge1xuICAgIC8vIFJlbmRlciBBY3RpdmUgTEhTXG4gICAgdGhpcy5saHNDb250YWluZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgbGhzRWwgPSByZW5kZXJFeHByVHJlZSh0aGlzLmN1cnJlbnRFeHByLCB7XG4gICAgICBpbnRlcmFjdGl2ZTogdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyxcbiAgICAgIHNlbGVjdGVkTm9kZUlkOiB0aGlzLnNlbGVjdGVkTm9kZUlkLFxuICAgICAgaGlnaGxpZ2h0ZWROb2RlSWQ6IHRoaXMubW9ycGhlZE5vZGVJZCxcbiAgICAgIGFybWVkRG9taW5vOiB0aGlzLnNlbGVjdGVkRG9taW5vSWQsXG4gICAgICBvbk5vZGVDbGljazogKG5vZGVJZCwgZWwpID0+IHRoaXMuaGFuZGxlTm9kZUNsaWNrKG5vZGVJZCwgZWwpLFxuICAgICAgb25Ob2RlSG92ZXI6ICgpID0+IHRoaXMuc291bmQucGxheUhvdmVyKCksXG4gICAgfSk7XG4gICAgdGhpcy5saHNDb250YWluZXIuYXBwZW5kQ2hpbGQobGhzRWwpO1xuXG4gICAgLy8gUmVuZGVyIFRhcmdldCBSSFNcbiAgICB0aGlzLnJoc0NvbnRhaW5lci5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCByaHNFbCA9IHJlbmRlckV4cHJUcmVlKHRoaXMudGFyZ2V0RXhwciwge1xuICAgICAgaW50ZXJhY3RpdmU6IGZhbHNlLFxuICAgICAgc2VsZWN0ZWROb2RlSWQ6IG51bGwsXG4gICAgICBoaWdobGlnaHRlZE5vZGVJZDogbnVsbCxcbiAgICAgIGFybWVkRG9taW5vOiBudWxsLFxuICAgIH0pO1xuICAgIHRoaXMucmhzQ29udGFpbmVyLmFwcGVuZENoaWxkKHJoc0VsKTtcblxuICAgIC8vIFJlbmRlciBEb21pbm8gVHJheVxuICAgIGNvbnN0IGx2bCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHJlbmRlckRvbWlub1RyYXkodGhpcy5kb21pbm9UcmF5LCBsdmwuZG9taW5vZXMsIHtcbiAgICAgIHNlbGVjdGVkRG9taW5vSWQ6IHRoaXMuc2VsZWN0ZWREb21pbm9JZCxcbiAgICAgIG9uU2VsZWN0RG9taW5vOiAoaWQpID0+IHRoaXMuaGFuZGxlRG9taW5vU2VsZWN0KGlkKSxcbiAgICAgIG9uRHJvcERvbWlubzogKGlkLCB4LCB5KSA9PiB0aGlzLmhhbmRsZURvbWlub0Ryb3AoaWQsIHgsIHkpLFxuICAgICAgb25Ib3ZlcjogKCkgPT4gdGhpcy5zb3VuZC5wbGF5SG92ZXIoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRG9taW5vU2VsZWN0KHJ1bGVJZDogRG9taW5vUnVsZUlkKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBJZiBhIG5vZGUgd2FzIGFscmVhZHkgc2VsZWN0ZWQsIHNuYXAgaW1tZWRpYXRlbHkgb250byB0aGF0IG5vZGUhXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWROb2RlSWQpIHtcbiAgICAgIGNvbnN0IHRhcmdldEVsID0gdGhpcy5saHNDb250YWluZXIucXVlcnlTZWxlY3RvcihcbiAgICAgICAgYFtkYXRhLW5vZGUtaWQ9XCIke3RoaXMuc2VsZWN0ZWROb2RlSWR9XCJdYFxuICAgICAgKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICB0aGlzLnRyeVNuYXAocnVsZUlkLCB0aGlzLnNlbGVjdGVkTm9kZUlkLCB0YXJnZXRFbCA/PyB0aGlzLmxoc1BhbmVsKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBUb2dnbGUgYXJtaW5nIG9yIGF1dG8tc25hcCBpZiBwbGF5ZXIgdGFwcyBhbiBhbHJlYWR5LWFybWVkIGRvbWlub1xuICAgIGlmICh0aGlzLnNlbGVjdGVkRG9taW5vSWQgPT09IHJ1bGVJZCkge1xuICAgICAgLy8gU2Vjb25kIHRhcCBvbiBhcm1lZCBkb21pbm8gLT4gYXBwbHkgdG8gbWF0Y2hpbmcgbm9kZSAob3Igcm9vdCkgZm9yIGZhc3Qgb25lLWhhbmQgcGxheVxuICAgICAgY29uc3QgbWF0Y2hJZCA9IGZpbmRNYXRjaGluZ05vZGVJZCh0aGlzLmN1cnJlbnRFeHByLCBydWxlSWQpID8/IHRoaXMuY3VycmVudEV4cHIuaWQ7XG4gICAgICBjb25zdCB0YXJnZXRFbCA9IHRoaXMubGhzQ29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoXG4gICAgICAgIGBbZGF0YS1ub2RlLWlkPVwiJHttYXRjaElkfVwiXWBcbiAgICAgICkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgdGhpcy50cnlTbmFwKHJ1bGVJZCwgbWF0Y2hJZCwgdGFyZ2V0RWwgPz8gdGhpcy5saHNQYW5lbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zb3VuZC5wbGF5U2VsZWN0KCk7XG4gICAgdGhpcy5zZWxlY3RlZERvbWlub0lkID0gcnVsZUlkO1xuICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTm9kZUNsaWNrKG5vZGVJZDogc3RyaW5nLCBlbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkRG9taW5vSWQpIHtcbiAgICAgIHRoaXMudHJ5U25hcCh0aGlzLnNlbGVjdGVkRG9taW5vSWQsIG5vZGVJZCwgZWwpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZWxlY3QoKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSB0aGlzLnNlbGVjdGVkTm9kZUlkID09PSBub2RlSWQgPyBudWxsIDogbm9kZUlkO1xuICAgICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRG9taW5vRHJvcChydWxlSWQ6IERvbWlub1J1bGVJZCwgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IGhpdCA9IGRvY3VtZW50LmVsZW1lbnRGcm9tUG9pbnQoY2xpZW50WCwgY2xpZW50WSkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IG5vZGVFbCA9IGhpdD8uY2xvc2VzdCgnW2RhdGEtbm9kZS1pZF0nKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3QgaW5MaHNQYW5lbCA9IEJvb2xlYW4oaGl0Py5jbG9zZXN0KCcjbGhzLXBhbmVsJykpO1xuXG4gICAgaWYgKG5vZGVFbCAmJiB0aGlzLmxoc0NvbnRhaW5lci5jb250YWlucyhub2RlRWwpKSB7XG4gICAgICBjb25zdCBub2RlSWQgPSBub2RlRWwuZGF0YXNldC5ub2RlSWQhO1xuICAgICAgdGhpcy50cnlTbmFwKHJ1bGVJZCwgbm9kZUlkLCBub2RlRWwpO1xuICAgIH0gZWxzZSBpZiAoaW5MaHNQYW5lbCkge1xuICAgICAgdGhpcy50cnlTbmFwKHJ1bGVJZCwgdGhpcy5jdXJyZW50RXhwci5pZCwgdGhpcy5saHNQYW5lbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERyb3BwZWQgb3V0c2lkZSBMSFMgXHUyMDE0IGFybSB0aGUgZG9taW5vIHNvIHBsYXllciBjYW4gdGFwIHRhcmdldFxuICAgICAgdGhpcy5zb3VuZC5wbGF5U2VsZWN0KCk7XG4gICAgICB0aGlzLnNlbGVjdGVkRG9taW5vSWQgPSBydWxlSWQ7XG4gICAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyeVNuYXAocnVsZUlkOiBEb21pbm9SdWxlSWQsIHRhcmdldE5vZGVJZDogc3RyaW5nLCBhbmNob3JFbD86IEhUTUxFbGVtZW50IHwgbnVsbCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCByZWN0ID0gKGFuY2hvckVsID8/IHRoaXMubGhzUGFuZWwpLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGN4ID0gcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDI7XG4gICAgY29uc3QgY3kgPSByZWN0LnRvcCArIHJlY3QuaGVpZ2h0IC8gMjtcblxuICAgIGNvbnN0IHJlc3VsdCA9IGF0dGVtcHREb21pbm9TbmFwKHRoaXMuY3VycmVudEV4cHIsIHJ1bGVJZCwgdGFyZ2V0Tm9kZUlkKTtcbiAgICB0aGlzLnJlbmRlclNwb3RDaGVja1Jlc3VsdChyZXN1bHQuc3BvdENoZWNrKTtcblxuICAgIGlmICghcmVzdWx0LmFwcGxpZWQpIHtcbiAgICAgIC8vIEludmFsaWQgc3Vic3RpdHV0aW9uIG9yIG51bWVyaWMgc3BvdC1jaGVjayBmYWlsdXJlIVxuICAgICAgdGhpcy5taXN0YWtlcyArPSAxO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UmVqZWN0KCk7XG4gICAgICB0aGlzLmJnLnNwYXduU2hvY2t3YXZlKGN4LCBjeSwgJyNmODcxNzEnLCB0cnVlKTtcbiAgICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoWzMwLCAyMCwgMzBdKTtcblxuICAgICAgLy8gU2lnbmFsIGV4cGFuc2lvbiAvIHNoYWtlIGFuaW1hdGlvblxuICAgICAgdGhpcy5saHNQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1lcnJvcicpO1xuICAgICAgdm9pZCB0aGlzLmxoc1BhbmVsLm9mZnNldFdpZHRoO1xuICAgICAgdGhpcy5saHNQYW5lbC5jbGFzc0xpc3QuYWRkKCdpcy1lcnJvcicpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGhpcy5saHNQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1lcnJvcicpLCA0NjApO1xuXG4gICAgICB0aGlzLnNlbGVjdGVkRG9taW5vSWQgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gVmFsaWQgc3RlcCEgUHVzaCB1bmRvIHNuYXBzaG90LCBtb3JwaCBleHByZXNzaW9uLCBmaXJlIGRpZ2l0YWwgc2hvY2t3YXZlXG4gICAgdGhpcy51bmRvU3RhY2sucHVzaChjbG9uZUV4cHIodGhpcy5jdXJyZW50RXhwcikpO1xuICAgIHRoaXMuY3VycmVudEV4cHIgPSByZXN1bHQubmV3Um9vdDtcbiAgICB0aGlzLnN0ZXBzICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICB0aGlzLm1vcnBoZWROb2RlSWQgPSByZXN1bHQubWF0Y2hlZE5vZGVJZDtcbiAgICB0aGlzLnNlbGVjdGVkRG9taW5vSWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuaGludEJhbm5lci5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcblxuICAgIGNvbnN0IGNhdCA9IERPTUlOT19DQVRBTE9HW3J1bGVJZF0uY2F0ZWdvcnk7XG4gICAgY29uc3Qgd2F2ZUNvbG9yID1cbiAgICAgIGNhdCA9PT0gJ3B5dGhhZ29yZWFuJ1xuICAgICAgICA/ICcjMjJkM2VlJ1xuICAgICAgICA6IGNhdCA9PT0gJ3F1b3RpZW50J1xuICAgICAgICAgID8gJyNmYmJmMjQnXG4gICAgICAgICAgOiBjYXQgPT09ICdyZWNpcHJvY2FsJyB8fCBjYXQgPT09ICdldmVub2RkJ1xuICAgICAgICAgICAgPyAnI2U4NzlmOSdcbiAgICAgICAgICAgIDogJyMzNGQzOTknO1xuXG4gICAgdGhpcy5zb3VuZC5wbGF5U25hcE1vcnBoKCk7XG4gICAgdGhpcy5iZy5zcGF3blNob2Nrd2F2ZShjeCwgY3ksIHdhdmVDb2xvciwgZmFsc2UpO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuXG4gICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICAvLyBDaGVjayBpZiBMSFMgbm93IGVxdWFscyBUYXJnZXQgUkhTIVxuICAgIGlmIChzdHJ1Y3RFcXVhbCh0aGlzLmN1cnJlbnRFeHByLCB0aGlzLnRhcmdldEV4cHIpKSB7XG4gICAgICB0aGlzLmhhbmRsZUxldmVsQ2xlYXIoKTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxldmVsQ2xlYXIoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgY29uc3QgcGFyQm9udXMgPSB0aGlzLnN0ZXBzIDw9IGx2bC5wYXJTdGVwcyA/IDE1MCA6IDYwO1xuICAgIGNvbnN0IGNsZWFuQm9udXMgPSB0aGlzLm1pc3Rha2VzID09PSAwID8gMTAwIDogMDtcbiAgICBjb25zdCBnYWluZWQgPSAyNTAgKyBwYXJCb251cyArIGNsZWFuQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcblxuICAgIHRoaXMuZ2F0ZVBhbmVsLmNsYXNzTGlzdC5hZGQoJ2lzLXVubG9ja2VkJyk7XG4gICAgdGhpcy5saHNQYW5lbC5jbGFzc0xpc3QuYWRkKCdpcy1jb21wcmVzc2VkJyk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIGNvbnN0IGdhdGVSZWN0ID0gdGhpcy5nYXRlUGFuZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5iZy50cmlnZ2VyR2F0ZUNsZWFyKFxuICAgICAgZ2F0ZVJlY3QubGVmdCArIGdhdGVSZWN0LndpZHRoIC8gMixcbiAgICAgIGdhdGVSZWN0LnRvcCArIGdhdGVSZWN0LmhlaWdodCAvIDJcbiAgICApO1xuICAgIHRoaXMuc291bmQucGxheUxldmVsQ2xlYXIoKTtcblxuICAgIGNvbnN0IGNsZWFyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItdGl0bGUnKSE7XG4gICAgY29uc3QgY2xlYXJTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItc3ViJykhO1xuICAgIGNvbnN0IGNsZWFyU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItc3RhdHMnKSE7XG4gICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpITtcblxuICAgIGNsZWFyVGl0bGUudGV4dENvbnRlbnQgPSBgJHtsdmwuY29kZX0gQ09NUFJFU1NFRGA7XG4gICAgY2xlYXJTdWIudGV4dENvbnRlbnQgPSBgJHtsdmwudGl0bGV9IHRlbGVtZXRyeSBsb2NrZWQgdGhyb3VnaCBiYW5kd2lkdGggZ2F0ZSFgO1xuICAgIGNsZWFyU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPlNURVBTPC9zcGFuPjxiPiR7dGhpcy5zdGVwc30gLyAke2x2bC5wYXJTdGVwc30gUEFSPC9iPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPkVSUk9SUzwvc3Bhbj48Yj4ke3RoaXMubWlzdGFrZXN9PC9iPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPlNDT1JFPC9zcGFuPjxiPiske2dhaW5lZH08L2I+PC9kaXY+XG4gICAgYDtcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoID8gJ05FWFQgQ0hBTk5FTCBcdTIxOTInIDogJ1ZJRVcgRklOQUwgVEVMRU1FVFJZIFx1MjE5Mic7XG5cbiAgICB0aGlzLmxldmVsQ2xlYXJUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5zZXRTY3JlZW4oJ2xldmVsY2xlYXInKTtcbiAgICB9LCA2MjApO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmRvU3RlcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmRvU3RhY2subGVuZ3RoID09PSAwIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmN1cnJlbnRFeHByID0gdGhpcy51bmRvU3RhY2sucG9wKCkhO1xuICAgIHRoaXMuc2VsZWN0ZWREb21pbm9JZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5tb3JwaGVkTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLnNvdW5kLnBsYXlVbmRvKCk7XG4gICAgdGhpcy5yZW5kZXJEZWZhdWx0U3BvdENoZWNrKCk7XG4gICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dIaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgbHZsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgY29uc3QgbXNnID0gbHZsLmhpbnRzW01hdGgubWluKHRoaXMuaGludEluZGV4LCBsdmwuaGludHMubGVuZ3RoIC0gMSldO1xuICAgIHRoaXMuaGludEluZGV4ID0gTWF0aC5taW4odGhpcy5oaW50SW5kZXggKyAxLCBsdmwuaGludHMubGVuZ3RoIC0gMSk7XG4gICAgdGhpcy5oaW50QmFubmVyLnRleHRDb250ZW50ID0gYEhJTlQgXHUwMEI3ICR7bXNnfWA7XG4gICAgdGhpcy5oaW50QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWhpZGRlbicpO1xuICAgIHRoaXMuc291bmQucGxheUhpbnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZy51cGRhdGUoZHQpO1xuICAgIH1cbiAgICB0aGlzLmJnLnJlbmRlcigpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxDb3VudDogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RlcHM6IHRoaXMuc3RlcHMsXG4gICAgICBtaXN0YWtlczogdGhpcy5taXN0YWtlcyxcbiAgICAgIGNvbXByZXNzaW9uUGN0OiB0aGlzLmNvbXB1dGVDb21wcmVzc2lvblBjdCgpLFxuICAgICAgbXV0ZWQ6IHRoaXMuc291bmQuaXNNdXRlZCgpLFxuICAgICAgbGhzVGV4dDogZXhwclRvVGV4dCh0aGlzLmN1cnJlbnRFeHByKSxcbiAgICAgIHRhcmdldFRleHQ6IGV4cHJUb1RleHQodGhpcy50YXJnZXRFeHByKSxcbiAgICAgIHNlbGVjdGVkRG9taW5vSWQ6IHRoaXMuc2VsZWN0ZWREb21pbm9JZCxcbiAgICAgIHNlbGVjdGVkTm9kZUlkOiB0aGlzLnNlbGVjdGVkTm9kZUlkLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbGV2ZWw6IHRoaXMubGV2ZWxJbmRleCArIDEsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5iZy51cGRhdGUoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYuYmcucmVuZGVyKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgYXBwbHlEb21pbm8oZG9taW5vSWQ6IERvbWlub1J1bGVJZCwgdGFyZ2V0Tm9kZUlkPzogc3RyaW5nKSB7XG4gICAgICAgIGNvbnN0IGlkID0gdGFyZ2V0Tm9kZUlkID8/IGZpbmRNYXRjaGluZ05vZGVJZChzZWxmLmN1cnJlbnRFeHByLCBkb21pbm9JZCkgPz8gc2VsZi5jdXJyZW50RXhwci5pZDtcbiAgICAgICAgcmV0dXJuIHNlbGYudHJ5U25hcChkb21pbm9JZCwgaWQsIHNlbGYubGhzUGFuZWwpO1xuICAgICAgfSxcbiAgICAgIGxvYWRMZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYubG9hZExldmVsKGluZGV4LCB0cnVlKTtcbiAgICAgICAgc2VsZi5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICB2b2lkIChkb2N1bWVudC5mb250cz8ucmVhZHkgPz8gUHJvbWlzZS5yZXNvbHZlKCkpLnRoZW4oKCkgPT4ge1xuICAgIG5ldyBUcmlnRG9taW5vZXNHYW1lKCk7XG4gIH0pO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0FBLEtBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUtBLEdBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEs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QVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxtQkFBbUI7QUFBQSxNQUNqQixJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsWUFBWTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBLFlBQVk7QUFBQSxNQUNWLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxZQUFZO0FBQUEsTUFDVixJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBLGVBQWU7QUFBQSxNQUNiLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxlQUFlO0FBQUEsTUFDYixJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsWUFBWTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBLGFBQWE7QUFBQSxNQUNYLElBQUk7QUFBQSxNQUNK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QzlCLGlCQUFLLEdBQUcsT0FBTyxFQUFFO0FBQUEsVUFDbkI7QUFDQSxlQUFLLEdBQUcsT0FBTztBQUFBLFFBQ2pCO0FBQUEsUUFDQSxRQUFRO0FBQ04sZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsWUFBWSxVQUF3QixjQUF1QjtBQUN6RCxnQkFBTSxLQUFLLGdCQUFnQixtQkFBbUIsS0FBSyxhQUFhLFFBQVEsS0FBSyxLQUFLLFlBQVk7QUFDOUYsaUJBQU8sS0FBSyxRQUFRLFVBQVUsSUFBSSxLQUFLLFFBQVE7QUFBQSxRQUNqRDtBQUFBLFFBQ0EsVUFBVSxPQUFlO0FBQ3ZCLGVBQUssVUFBVSxPQUFPLElBQUk7QUFDMUIsZUFBSyxVQUFVLFNBQVM7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLE9BQU87QUFBQSxJQUNoQjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGlCQUFpQixvQkFBb0IsTUFBTTtBQUNsRCxVQUFNLFNBQVMsT0FBTyxTQUFTLFFBQVEsUUFBUSxHQUFHLEtBQUssTUFBTTtBQUMzRCxVQUFJLGlCQUFpQjtBQUFBLElBQ3ZCLENBQUM7QUFBQSxFQUNILENBQUM7IiwKICAibmFtZXMiOiBbImZuIiwgImNhbmRpZGF0ZVJvb3QiLCAic3ViIiwgImZuIl0KfQo=
