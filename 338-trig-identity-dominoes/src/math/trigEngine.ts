import {
  DominoDef,
  DominoRuleId,
  ExprNode,
  SpotCheckResult,
  SpotCheckSample,
  TrigArg,
  TrigFn,
} from '../types';

let _nextId = 1;
export function uid(): string {
  return `n${_nextId++}`;
}

export function resetUidCounter(): void {
  _nextId = 1;
}

// ---------- AST Constructors ----------

export function num(value: number): ExprNode {
  return { id: uid(), type: 'const', value };
}

export function fn(name: TrigFn, arg: TrigArg = 'x', power = 1): ExprNode {
  return { id: uid(), type: 'func', fn: name, arg, power };
}

export function neg(child: ExprNode): ExprNode {
  return { id: uid(), type: 'neg', child };
}

export function add(...terms: ExprNode[]): ExprNode {
  return { id: uid(), type: 'add', terms };
}

export function sub(left: ExprNode, right: ExprNode): ExprNode {
  return { id: uid(), type: 'sub', left, right };
}

export function mul(...factors: ExprNode[]): ExprNode {
  return { id: uid(), type: 'mul', factors };
}

export function div(numerator: ExprNode, denominator: ExprNode): ExprNode {
  return { id: uid(), type: 'div', num: numerator, den: denominator };
}

export function cloneExpr(node: ExprNode): ExprNode {
  switch (node.type) {
    case 'const':
      return { id: uid(), type: 'const', value: node.value };
    case 'func':
      return { id: uid(), type: 'func', fn: node.fn, arg: node.arg, power: node.power };
    case 'neg':
      return { id: uid(), type: 'neg', child: cloneExpr(node.child) };
    case 'add':
      return { id: uid(), type: 'add', terms: node.terms.map(cloneExpr) };
    case 'sub':
      return { id: uid(), type: 'sub', left: cloneExpr(node.left), right: cloneExpr(node.right) };
    case 'mul':
      return { id: uid(), type: 'mul', factors: node.factors.map(cloneExpr) };
    case 'div':
      return { id: uid(), type: 'div', num: cloneExpr(node.num), den: cloneExpr(node.den) };
  }
}

// ---------- Plain-Text Formatting (for telemetry & debug) ----------

export function exprToText(node: ExprNode): string {
  switch (node.type) {
    case 'const':
      return String(node.value);
    case 'func': {
      const pow = node.power === 2 ? '^2' : node.power > 2 ? `^${node.power}` : '';
      return `${node.fn}${pow}(${node.arg})`;
    }
    case 'neg': {
      const inner = exprToText(node.child);
      if (node.child.type === 'add' || node.child.type === 'sub') return `-(${inner})`;
      return `-${inner}`;
    }
    case 'add':
      return node.terms.map(exprToText).join(' + ');
    case 'sub': {
      const r =
        node.right.type === 'add' || node.right.type === 'sub'
          ? `(${exprToText(node.right)})`
          : exprToText(node.right);
      return `${exprToText(node.left)} - ${r}`;
    }
    case 'mul':
      return node.factors
        .map((f) => (f.type === 'add' || f.type === 'sub' ? `(${exprToText(f)})` : exprToText(f)))
        .join(' * ');
    case 'div': {
      const n =
        node.num.type === 'add' || node.num.type === 'sub'
          ? `(${exprToText(node.num)})`
          : exprToText(node.num);
      const d =
        node.den.type === 'add' || node.den.type === 'sub' || node.den.type === 'mul'
          ? `(${exprToText(node.den)})`
          : exprToText(node.den);
      return `${n} / ${d}`;
    }
  }
}

// ---------- Complexity (Bandwidth Weight) ----------

export function exprComplexity(node: ExprNode): number {
  switch (node.type) {
    case 'const':
      return 1;
    case 'func':
      return (node.arg === 'x' ? 2 : 3) + (node.power > 1 ? 1 : 0);
    case 'neg':
      return 1 + exprComplexity(node.child);
    case 'add':
      return 1 + node.terms.reduce((s, t) => s + exprComplexity(t), 0);
    case 'sub':
      return 1 + exprComplexity(node.left) + exprComplexity(node.right);
    case 'mul':
      return 1 + node.factors.reduce((s, f) => s + exprComplexity(f), 0);
    case 'div':
      return 2 + exprComplexity(node.num) + exprComplexity(node.den);
  }
}

// ---------- Numerical Evaluation & Live Spot-Checking ----------

export const TEST_ANGLES = [0.37, 1.13, 2.41];

export function evalExpr(node: ExprNode, x: number): number {
  switch (node.type) {
    case 'const':
      return node.value;
    case 'func': {
      const angle = node.arg === '2x' ? 2 * x : node.arg === '-x' ? -x : x;
      let base = 0;
      switch (node.fn) {
        case 'sin':
          base = Math.sin(angle);
          break;
        case 'cos':
          base = Math.cos(angle);
          break;
        case 'tan':
          base = Math.tan(angle);
          break;
        case 'sec':
          base = 1 / Math.cos(angle);
          break;
        case 'csc':
          base = 1 / Math.sin(angle);
          break;
        case 'cot':
          base = Math.cos(angle) / Math.sin(angle);
          break;
      }
      return Math.pow(base, node.power);
    }
    case 'neg':
      return -evalExpr(node.child, x);
    case 'add':
      return node.terms.reduce((acc, t) => acc + evalExpr(t, x), 0);
    case 'sub':
      return evalExpr(node.left, x) - evalExpr(node.right, x);
    case 'mul':
      return node.factors.reduce((acc, f) => acc * evalExpr(f, x), 1);
    case 'div':
      return evalExpr(node.num, x) / evalExpr(node.den, x);
  }
}

export function spotCheckEquivalence(before: ExprNode, after: ExprNode): SpotCheckResult {
  const samples: SpotCheckSample[] = [];
  let allPassed = true;
  for (const angle of TEST_ANGLES) {
    const beforeVal = evalExpr(before, angle);
    const afterVal = evalExpr(after, angle);
    const passed =
      Number.isFinite(beforeVal) &&
      Number.isFinite(afterVal) &&
      Math.abs(beforeVal - afterVal) < 1e-6;
    if (!passed) allPassed = false;
    samples.push({ angle, beforeVal, afterVal, passed });
  }
  const failSample = samples.find((s) => !s.passed);
  return {
    valid: allPassed,
    reason: allPassed
      ? 'SPOT-CHECK LOCKED · EQUIVALENT ACROSS ALL ANGLES'
      : `SIGNAL MISMATCH @ x=${failSample!.angle.toFixed(2)}: ${failSample!.beforeVal.toFixed(3)} ≠ ${failSample!.afterVal.toFixed(3)}`,
    samples,
  };
}

// ---------- Structural Equality (for checking if LHS == Target RHS) ----------

export function structEqual(a: ExprNode, b: ExprNode): boolean {
  if (a.type !== b.type) {
    // Allow const(-1) == neg(const(1))
    if (a.type === 'const' && b.type === 'neg' && b.child.type === 'const') {
      return a.value === -b.child.value;
    }
    if (b.type === 'const' && a.type === 'neg' && a.child.type === 'const') {
      return b.value === -a.child.value;
    }
    return false;
  }
  switch (a.type) {
    case 'const':
      return a.value === (b as typeof a).value;
    case 'func': {
      const bf = b as typeof a;
      return a.fn === bf.fn && a.arg === bf.arg && a.power === bf.power;
    }
    case 'neg':
      return structEqual(a.child, (b as typeof a).child);
    case 'add': {
      const ba = b as typeof a;
      if (a.terms.length !== ba.terms.length) return false;
      return a.terms.every((t, i) => structEqual(t, ba.terms[i]));
    }
    case 'sub': {
      const bs = b as typeof a;
      return structEqual(a.left, bs.left) && structEqual(a.right, bs.right);
    }
    case 'mul': {
      const bm = b as typeof a;
      if (a.factors.length !== bm.factors.length) return false;
      return a.factors.every((f, i) => structEqual(f, bm.factors[i]));
    }
    case 'div': {
      const bd = b as typeof a;
      return structEqual(a.num, bd.num) && structEqual(a.den, bd.den);
    }
  }
}

// ---------- Tree Navigation & Replacement ----------

export function findNodeById(root: ExprNode, id: string): ExprNode | null {
  if (root.id === id) return root;
  switch (root.type) {
    case 'const':
    case 'func':
      return null;
    case 'neg':
      return findNodeById(root.child, id);
    case 'add':
      for (const t of root.terms) {
        const hit = findNodeById(t, id);
        if (hit) return hit;
      }
      return null;
    case 'sub':
      return findNodeById(root.left, id) ?? findNodeById(root.right, id);
    case 'mul':
      for (const f of root.factors) {
        const hit = findNodeById(f, id);
        if (hit) return hit;
      }
      return null;
    case 'div':
      return findNodeById(root.num, id) ?? findNodeById(root.den, id);
  }
}

export function replaceNodeById(root: ExprNode, targetId: string, replacement: ExprNode): ExprNode {
  if (root.id === targetId) return replacement;
  switch (root.type) {
    case 'const':
    case 'func':
      return root;
    case 'neg':
      return { ...root, child: replaceNodeById(root.child, targetId, replacement) };
    case 'add':
      return {
        ...root,
        terms: root.terms.map((t) => replaceNodeById(t, targetId, replacement)),
      };
    case 'sub':
      return {
        ...root,
        left: replaceNodeById(root.left, targetId, replacement),
        right: replaceNodeById(root.right, targetId, replacement),
      };
    case 'mul':
      return {
        ...root,
        factors: root.factors.map((f) => replaceNodeById(f, targetId, replacement)),
      };
    case 'div':
      return {
        ...root,
        num: replaceNodeById(root.num, targetId, replacement),
        den: replaceNodeById(root.den, targetId, replacement),
      };
  }
}

// ---------- Domino Catalog ----------

export const DOMINO_CATALOG: Record<DominoRuleId, DominoDef> = {
  pyth_sin2_cos2: {
    id: 'pyth_sin2_cos2',
    category: 'pythagorean',
    categoryLabel: 'PYTHAGOREAN',
    lhsHtml: '<span class="t-sin">sin²(x)</span> + <span class="t-cos">cos²(x)</span>',
    rhsHtml: '<span class="t-const">1</span>',
  },
  pyth_1_minus_cos2: {
    id: 'pyth_1_minus_cos2',
    category: 'pythagorean',
    categoryLabel: 'PYTHAGOREAN',
    lhsHtml: '<span class="t-const">1</span> − <span class="t-cos">cos²(x)</span>',
    rhsHtml: '<span class="t-sin">sin²(x)</span>',
  },
  pyth_1_minus_sin2: {
    id: 'pyth_1_minus_sin2',
    category: 'pythagorean',
    categoryLabel: 'PYTHAGOREAN',
    lhsHtml: '<span class="t-const">1</span> − <span class="t-sin">sin²(x)</span>',
    rhsHtml: '<span class="t-cos">cos²(x)</span>',
  },
  pyth_sec2_minus_1: {
    id: 'pyth_sec2_minus_1',
    category: 'pythagorean',
    categoryLabel: 'PYTHAGOREAN',
    lhsHtml: '<span class="t-sec">sec²(x)</span> − <span class="t-const">1</span>',
    rhsHtml: '<span class="t-tan">tan²(x)</span>',
  },
  pyth_1_plus_tan2: {
    id: 'pyth_1_plus_tan2',
    category: 'pythagorean',
    categoryLabel: 'PYTHAGOREAN',
    lhsHtml: '<span class="t-const">1</span> + <span class="t-tan">tan²(x)</span>',
    rhsHtml: '<span class="t-sec">sec²(x)</span>',
  },
  recip_sec: {
    id: 'recip_sec',
    category: 'reciprocal',
    categoryLabel: 'RECIPROCAL',
    lhsHtml: '<span class="t-sec">sec(x)</span>',
    rhsHtml: '<span class="t-const">1</span> / <span class="t-cos">cos(x)</span>',
  },
  recip_csc: {
    id: 'recip_csc',
    category: 'reciprocal',
    categoryLabel: 'RECIPROCAL',
    lhsHtml: '<span class="t-sec">csc(x)</span>',
    rhsHtml: '<span class="t-const">1</span> / <span class="t-sin">sin(x)</span>',
  },
  recip_cot: {
    id: 'recip_cot',
    category: 'reciprocal',
    categoryLabel: 'RECIPROCAL',
    lhsHtml: '<span class="t-sec">cot(x)</span>',
    rhsHtml: '<span class="t-const">1</span> / <span class="t-tan">tan(x)</span>',
  },
  quot_tan: {
    id: 'quot_tan',
    category: 'quotient',
    categoryLabel: 'QUOTIENT',
    lhsHtml: '<span class="t-tan">tan(x)</span>',
    rhsHtml: '<span class="t-sin">sin(x)</span> / <span class="t-cos">cos(x)</span>',
  },
  quot_cot: {
    id: 'quot_cot',
    category: 'quotient',
    categoryLabel: 'QUOTIENT',
    lhsHtml: '<span class="t-sec">cot(x)</span>',
    rhsHtml: '<span class="t-cos">cos(x)</span> / <span class="t-sin">sin(x)</span>',
  },
  quot_sin_over_cos: {
    id: 'quot_sin_over_cos',
    category: 'quotient',
    categoryLabel: 'QUOTIENT',
    lhsHtml: '<span class="t-sin">sin(x)</span> / <span class="t-cos">cos(x)</span>',
    rhsHtml: '<span class="t-tan">tan(x)</span>',
  },
  eo_sin_neg: {
    id: 'eo_sin_neg',
    category: 'evenodd',
    categoryLabel: 'EVEN / ODD',
    lhsHtml: '<span class="t-sin">sin(−x)</span>',
    rhsHtml: '−<span class="t-sin">sin(x)</span>',
  },
  eo_cos_neg: {
    id: 'eo_cos_neg',
    category: 'evenodd',
    categoryLabel: 'EVEN / ODD',
    lhsHtml: '<span class="t-cos">cos(−x)</span>',
    rhsHtml: '<span class="t-cos">cos(x)</span>',
  },
  eo_tan_neg: {
    id: 'eo_tan_neg',
    category: 'evenodd',
    categoryLabel: 'EVEN / ODD',
    lhsHtml: '<span class="t-tan">tan(−x)</span>',
    rhsHtml: '−<span class="t-tan">tan(x)</span>',
  },
  dbl_sin2x: {
    id: 'dbl_sin2x',
    category: 'doubleangle',
    categoryLabel: 'DOUBLE-ANGLE',
    lhsHtml: '<span class="t-sin">sin(2x)</span>',
    rhsHtml: '<span class="t-const">2</span>·<span class="t-sin">sin(x)</span>·<span class="t-cos">cos(x)</span>',
  },
  dbl_cos2x_sin: {
    id: 'dbl_cos2x_sin',
    category: 'doubleangle',
    categoryLabel: 'DOUBLE-ANGLE',
    lhsHtml: '<span class="t-cos">cos(2x)</span>',
    rhsHtml: '<span class="t-const">1</span> − <span class="t-const">2</span><span class="t-sin">sin²(x)</span>',
  },
  dbl_cos2x_cos: {
    id: 'dbl_cos2x_cos',
    category: 'doubleangle',
    categoryLabel: 'DOUBLE-ANGLE',
    lhsHtml: '<span class="t-cos">cos(2x)</span>',
    rhsHtml: '<span class="t-const">2</span><span class="t-cos">cos²(x)</span> − <span class="t-const">1</span>',
  },
  alg_cancel: {
    id: 'alg_cancel',
    category: 'algebra',
    categoryLabel: 'COMPRESS',
    lhsHtml: 'Cancel Common',
    rhsHtml: 'Factors',
  },
  alg_combine: {
    id: 'alg_combine',
    category: 'algebra',
    categoryLabel: 'ALGEBRA',
    lhsHtml: 'Distribute &amp;',
    rhsHtml: 'Combine Terms',
  },
  // Trap dominoes (look plausible to students, caught by live numeric spot-checker!)
  trap_sin_plus_cos: {
    id: 'trap_sin_plus_cos',
    category: 'pythagorean',
    categoryLabel: 'PYTHAGOREAN',
    lhsHtml: '<span class="t-sin">sin(x)</span> + <span class="t-cos">cos(x)</span>',
    rhsHtml: '<span class="t-const">1</span>',
    isTrap: true,
  },
  trap_cos_neg: {
    id: 'trap_cos_neg',
    category: 'evenodd',
    categoryLabel: 'EVEN / ODD',
    lhsHtml: '<span class="t-cos">cos(−x)</span>',
    rhsHtml: '−<span class="t-cos">cos(x)</span>',
    isTrap: true,
  },
  trap_sin2x_linear: {
    id: 'trap_sin2x_linear',
    category: 'doubleangle',
    categoryLabel: 'DOUBLE-ANGLE',
    lhsHtml: '<span class="t-sin">sin(2x)</span>',
    rhsHtml: '<span class="t-const">2</span>·<span class="t-sin">sin(x)</span>',
    isTrap: true,
  },
  trap_sec2_minus_1_cot: {
    id: 'trap_sec2_minus_1_cot',
    category: 'pythagorean',
    categoryLabel: 'PYTHAGOREAN',
    lhsHtml: '<span class="t-sec">sec²(x)</span> − <span class="t-const">1</span>',
    rhsHtml: '<span class="t-sec">cot²(x)</span>',
    isTrap: true,
  },
};

// ---------- Algebraic Factor Cancellation & Simplification ----------

interface FlatProduct {
  sign: 1 | -1;
  numConst: number;
  denConst: number;
  numFuncs: Map<string, { fn: TrigFn; arg: TrigArg; power: number }>;
  denFuncs: Map<string, { fn: TrigFn; arg: TrigArg; power: number }>;
  numOther: ExprNode[];
  denOther: ExprNode[];
}

function addFactorToMap(
  map: Map<string, { fn: TrigFn; arg: TrigArg; power: number }>,
  f: TrigFn,
  arg: TrigArg,
  power: number
): void {
  const key = `${f}|${arg}`;
  const existing = map.get(key);
  if (existing) {
    existing.power += power;
  } else {
    map.set(key, { fn: f, arg, power });
  }
}

function collectProduct(node: ExprNode, target: FlatProduct, inDen: boolean): void {
  if (node.type === 'neg') {
    target.sign = (target.sign * -1) as 1 | -1;
    collectProduct(node.child, target, inDen);
    return;
  }
  if (node.type === 'const') {
    const v = node.value;
    if (v < 0) {
      target.sign = (target.sign * -1) as 1 | -1;
    }
    const absV = Math.abs(v);
    if (inDen) target.denConst *= absV;
    else target.numConst *= absV;
    return;
  }
  if (node.type === 'func') {
    addFactorToMap(inDen ? target.denFuncs : target.numFuncs, node.fn, node.arg, node.power);
    return;
  }
  if (node.type === 'mul') {
    for (const f of node.factors) collectProduct(f, target, inDen);
    return;
  }
  if (node.type === 'div') {
    collectProduct(node.num, target, inDen);
    collectProduct(node.den, target, !inDen);
    return;
  }
  if (inDen) target.denOther.push(cloneExpr(node));
  else target.numOther.push(cloneExpr(node));
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function tryCancelFactors(node: ExprNode): ExprNode | null {
  if (node.type !== 'mul' && node.type !== 'div') return null;

  const flat: FlatProduct = {
    sign: 1,
    numConst: 1,
    denConst: 1,
    numFuncs: new Map(),
    denFuncs: new Map(),
    numOther: [],
    denOther: [],
  };
  collectProduct(node, flat, false);

  let didCancel = false;

  // Cancel numeric GCD
  if (flat.numConst > 1 && flat.denConst > 1) {
    const g = gcd(flat.numConst, flat.denConst);
    if (g > 1) {
      flat.numConst /= g;
      flat.denConst /= g;
      didCancel = true;
    }
  }

  // Cancel common trig functions between num and den
  for (const [key, nf] of flat.numFuncs.entries()) {
    const df = flat.denFuncs.get(key);
    if (df && nf.power > 0 && df.power > 0) {
      const m = Math.min(nf.power, df.power);
      nf.power -= m;
      df.power -= m;
      didCancel = true;
    }
  }

  // Also check if numFuncs had a power combined (e.g. sin(x) * sin(x) -> sin^2(x))
  // or if a denominator of 1 existed via (1/cos)*cos
  if (!didCancel) return null;

  const numParts: ExprNode[] = [];
  if (flat.numConst !== 1) numParts.push(num(flat.numConst));
  for (const nf of flat.numFuncs.values()) {
    if (nf.power > 0) numParts.push(fn(nf.fn, nf.arg, nf.power));
  }
  numParts.push(...flat.numOther);

  const denParts: ExprNode[] = [];
  if (flat.denConst !== 1) denParts.push(num(flat.denConst));
  for (const df of flat.denFuncs.values()) {
    if (df.power > 0) denParts.push(fn(df.fn, df.arg, df.power));
  }
  denParts.push(...flat.denOther);

  const buildSide = (parts: ExprNode[]): ExprNode => {
    if (parts.length === 0) return num(1);
    if (parts.length === 1) return parts[0];
    return mul(...parts);
  };

  let result: ExprNode;
  if (denParts.length === 0) {
    result = buildSide(numParts);
  } else {
    result = div(buildSide(numParts), buildSide(denParts));
  }

  if (flat.sign === -1) {
    if (result.type === 'const') {
      result = num(-result.value);
    } else {
      result = neg(result);
    }
  }
  return result;
}

function tryCombineAlgebra(node: ExprNode): ExprNode | null {
  // Handle 1 - (1 - 2*sin^2(x)) -> 2*sin^2(x)
  if (node.type === 'sub' && node.left.type === 'const' && node.right.type === 'sub') {
    if (node.right.left.type === 'const' && node.left.value === node.right.left.value) {
      return cloneExpr(node.right.right);
    }
  }
  // Handle 1 + (2*cos^2(x) - 1) -> 2*cos^2(x)
  if (node.type === 'add' && node.terms.length === 2) {
    const [a, b] = node.terms;
    if (a.type === 'const' && b.type === 'sub' && b.right.type === 'const' && a.value === b.right.value) {
      return cloneExpr(b.left);
    }
    if (b.type === 'const' && a.type === 'sub' && a.right.type === 'const' && b.value === a.right.value) {
      return cloneExpr(a.left);
    }
  }
  // Handle double negation: -(-x) -> x
  if (node.type === 'neg' && node.child.type === 'neg') {
    return cloneExpr(node.child.child);
  }
  return null;
}

// ---------- Pattern Matching Helpers ----------

function isFunc(node: ExprNode, f: TrigFn, arg: TrigArg = 'x', power = 1): boolean {
  return node.type === 'func' && node.fn === f && node.arg === arg && node.power === power;
}

function isConst(node: ExprNode, val: number): boolean {
  return node.type === 'const' && node.value === val;
}

/**
 * Attempts to apply a domino rule to a specific AST node.
 * Returns `{ replacement, matchedPattern }` if the domino's LHS pattern matches `node`
 * (including trap dominoes, so the live numeric spot-checker can catch and prove the mismatch!).
 */
export function tryMatchRuleOnNode(
  ruleId: DominoRuleId,
  node: ExprNode
): { replacement: ExprNode; isTrapCandidate?: boolean } | null {
  switch (ruleId) {
    case 'pyth_sin2_cos2':
      if (node.type === 'add' && node.terms.length === 2) {
        const [a, b] = node.terms;
        if (
          (isFunc(a, 'sin', 'x', 2) && isFunc(b, 'cos', 'x', 2)) ||
          (isFunc(a, 'cos', 'x', 2) && isFunc(b, 'sin', 'x', 2))
        ) {
          return { replacement: num(1) };
        }
      }
      return null;

    case 'pyth_1_minus_cos2':
      if (node.type === 'sub' && isConst(node.left, 1) && isFunc(node.right, 'cos', 'x', 2)) {
        return { replacement: fn('sin', 'x', 2) };
      }
      return null;

    case 'pyth_1_minus_sin2':
      if (node.type === 'sub' && isConst(node.left, 1) && isFunc(node.right, 'sin', 'x', 2)) {
        return { replacement: fn('cos', 'x', 2) };
      }
      return null;

    case 'pyth_sec2_minus_1':
      if (node.type === 'sub' && isFunc(node.left, 'sec', 'x', 2) && isConst(node.right, 1)) {
        return { replacement: fn('tan', 'x', 2) };
      }
      return null;

    case 'pyth_1_plus_tan2':
      if (node.type === 'add' && node.terms.length === 2) {
        const [a, b] = node.terms;
        if (
          (isConst(a, 1) && isFunc(b, 'tan', 'x', 2)) ||
          (isFunc(a, 'tan', 'x', 2) && isConst(b, 1))
        ) {
          return { replacement: fn('sec', 'x', 2) };
        }
      }
      return null;

    case 'recip_sec':
      if (isFunc(node, 'sec', 'x', 1)) return { replacement: div(num(1), fn('cos', 'x', 1)) };
      return null;

    case 'recip_csc':
      if (isFunc(node, 'csc', 'x', 1)) return { replacement: div(num(1), fn('sin', 'x', 1)) };
      return null;

    case 'recip_cot':
      if (isFunc(node, 'cot', 'x', 1)) return { replacement: div(num(1), fn('tan', 'x', 1)) };
      return null;

    case 'quot_tan':
      if (isFunc(node, 'tan', 'x', 1)) {
        return { replacement: div(fn('sin', 'x', 1), fn('cos', 'x', 1)) };
      }
      return null;

    case 'quot_cot':
      if (isFunc(node, 'cot', 'x', 1)) {
        return { replacement: div(fn('cos', 'x', 1), fn('sin', 'x', 1)) };
      }
      return null;

    case 'quot_sin_over_cos':
      if (node.type === 'div' && isFunc(node.num, 'sin', 'x', 1) && isFunc(node.den, 'cos', 'x', 1)) {
        return { replacement: fn('tan', 'x', 1) };
      }
      return null;

    case 'eo_sin_neg':
      if (isFunc(node, 'sin', '-x', 1)) return { replacement: neg(fn('sin', 'x', 1)) };
      return null;

    case 'eo_cos_neg':
      if (isFunc(node, 'cos', '-x', 1)) return { replacement: fn('cos', 'x', 1) };
      return null;

    case 'eo_tan_neg':
      if (isFunc(node, 'tan', '-x', 1)) return { replacement: neg(fn('tan', 'x', 1)) };
      return null;

    case 'dbl_sin2x':
      if (isFunc(node, 'sin', '2x', 1)) {
        return { replacement: mul(num(2), fn('sin', 'x', 1), fn('cos', 'x', 1)) };
      }
      return null;

    case 'dbl_cos2x_sin':
      if (isFunc(node, 'cos', '2x', 1)) {
        return { replacement: sub(num(1), mul(num(2), fn('sin', 'x', 2))) };
      }
      return null;

    case 'dbl_cos2x_cos':
      if (isFunc(node, 'cos', '2x', 1)) {
        return { replacement: sub(mul(num(2), fn('cos', 'x', 2)), num(1)) };
      }
      return null;

    case 'alg_cancel': {
      const canceled = tryCancelFactors(node);
      if (canceled) return { replacement: canceled };
      return null;
    }

    case 'alg_combine': {
      const combined = tryCombineAlgebra(node);
      if (combined) return { replacement: combined };
      return null;
    }

    // ---- Trap rules: produce the plausible-looking WRONG result so spot-checker blocks it! ----
    case 'trap_sin_plus_cos':
      // Even if applied to sin^2+cos^2 or any sum/sub, if it's sin+cos or any add/sub we test!
      if (node.type === 'add' || node.type === 'sub') {
        return { replacement: num(1), isTrapCandidate: true };
      }
      return null;

    case 'trap_cos_neg':
      if (isFunc(node, 'cos', '-x', 1)) {
        return { replacement: neg(fn('cos', 'x', 1)), isTrapCandidate: true };
      }
      return null;

    case 'trap_sin2x_linear':
      if (isFunc(node, 'sin', '2x', 1)) {
        return { replacement: mul(num(2), fn('sin', 'x', 1)), isTrapCandidate: true };
      }
      return null;

    case 'trap_sec2_minus_1_cot':
      if (node.type === 'sub' && isFunc(node.left, 'sec', 'x', 2) && isConst(node.right, 1)) {
        return { replacement: fn('cot', 'x', 2), isTrapCandidate: true };
      }
      return null;
  }
}

/**
 * Finds the first node in `root` that matches `ruleId` (useful when player clicks a domino
 * directly onto the root workspace or uses auto-snap on an unambiguous target).
 */
export function findMatchingNodeId(root: ExprNode, ruleId: DominoRuleId): string | null {
  if (tryMatchRuleOnNode(ruleId, root)) return root.id;
  switch (root.type) {
    case 'const':
    case 'func':
      return null;
    case 'neg':
      return findMatchingNodeId(root.child, ruleId);
    case 'add':
      for (const t of root.terms) {
        const hit = findMatchingNodeId(t, ruleId);
        if (hit) return hit;
      }
      return null;
    case 'sub':
      return findMatchingNodeId(root.left, ruleId) ?? findMatchingNodeId(root.right, ruleId);
    case 'mul':
      for (const f of root.factors) {
        const hit = findMatchingNodeId(f, ruleId);
        if (hit) return hit;
      }
      return null;
    case 'div':
      return findMatchingNodeId(root.num, ruleId) ?? findMatchingNodeId(root.den, ruleId);
  }
}

export interface AttemptResult {
  applied: boolean;
  newRoot: ExprNode;
  spotCheck: SpotCheckResult;
  matchedNodeId: string | null;
}

/**
 * Core move processor: attempts to snap `ruleId` onto `targetNodeId` within `root`.
 * Runs the live numeric spot-checker across all test angles!
 */
export function attemptDominoSnap(
  root: ExprNode,
  ruleId: DominoRuleId,
  targetNodeId: string
): AttemptResult {
  const target = findNodeById(root, targetNodeId);
  if (!target) {
    return {
      applied: false,
      newRoot: root,
      spotCheck: {
        valid: false,
        reason: 'NO TARGET NODE SELECTED',
        samples: [],
      },
      matchedNodeId: null,
    };
  }

  // If the domino itself is a known invalid/trap identity, evaluate its own LHS vs RHS
  // so the live numeric spot-checker always blocks it and proves the mismatch!
  if (DOMINO_CATALOG[ruleId].isTrap) {
    const trapPairs: Record<string, [ExprNode, ExprNode]> = {
      trap_sin_plus_cos: [add(fn('sin', 'x', 1), fn('cos', 'x', 1)), num(1)],
      trap_cos_neg: [fn('cos', '-x', 1), neg(fn('cos', 'x', 1))],
      trap_sin2x_linear: [fn('sin', '2x', 1), mul(num(2), fn('sin', 'x', 1))],
      trap_sec2_minus_1_cot: [sub(fn('sec', 'x', 2), num(1)), fn('cot', 'x', 2)],
    };
    const pair = trapPairs[ruleId];
    if (pair) {
      const check = spotCheckEquivalence(pair[0], pair[1]);
      return {
        applied: false,
        newRoot: root,
        spotCheck: {
          valid: false,
          reason: `INVALID IDENTITY · ${check.reason}`,
          samples: check.samples,
        },
        matchedNodeId: targetNodeId,
      };
    }
  }

  // First try matching directly on the clicked/dropped target node
  let match = tryMatchRuleOnNode(ruleId, target);
  let effectiveTargetId = targetNodeId;

  // If the player dropped onto the whole expression or parent container, check if a child matches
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

  // Special case: player tries `alg_cancel` on a sum/difference inside a fraction (classic invalid cancel!)
  if (!match && ruleId === 'alg_cancel' && target.type === 'div' && (target.num.type === 'add' || target.num.type === 'sub')) {
    // Demonstrate live numeric spot-check catching illegal cancellation across + / -
    const bogusAfter = cloneExpr(target.num.type === 'add' ? target.num.terms[0] : target.num.left);
    const candidateRoot = replaceNodeById(root, targetNodeId, bogusAfter);
    const check = spotCheckEquivalence(root, candidateRoot);
    return {
      applied: false,
      newRoot: root,
      spotCheck: {
        valid: false,
        reason: `ILLEGAL CANCEL ACROSS +/− · ${check.reason}`,
        samples: check.samples,
      },
      matchedNodeId: targetNodeId,
    };
  }

  if (!match) {
    // Pattern mismatch: build a quick numeric probe showing why this domino doesn't match the term
    const samples: SpotCheckSample[] = TEST_ANGLES.map((angle) => {
      const val = evalExpr(target, angle);
      return { angle, beforeVal: val, afterVal: NaN, passed: false };
    });
    return {
      applied: false,
      newRoot: root,
      spotCheck: {
        valid: false,
        reason: `PATTERN MISMATCH ON "${exprToText(target)}" — SIGNAL EXPANDING`,
        samples,
      },
      matchedNodeId: targetNodeId,
    };
  }

  const candidateRoot = replaceNodeById(root, effectiveTargetId, match.replacement);
  const spotCheck = spotCheckEquivalence(root, candidateRoot);

  if (!spotCheck.valid) {
    return {
      applied: false,
      newRoot: root,
      spotCheck,
      matchedNodeId: effectiveTargetId,
    };
  }

  return {
    applied: true,
    newRoot: candidateRoot,
    spotCheck,
    matchedNodeId: effectiveTargetId,
  };
}
