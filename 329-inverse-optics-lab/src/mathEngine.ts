import type {
  DomainRestriction,
  HLTResult,
  TierConfig,
  VerificationResult,
} from './types';

type TokenType = 'num' | 'var' | 'func' | 'op' | 'lparen' | 'rparen';

interface Token {
  type: TokenType;
  value: string;
}

export type CompiledExpr = (x: number) => number;

export interface ParseResult {
  fn: CompiledExpr | null;
  error: string | null;
}

/**
 * Normalizes user-entered Unicode math symbols into ASCII tokens.
 */
export function normalizeExpression(raw: string): string {
  return raw
    .replace(/\s+/g, '')
    .replace(/−|–|—/g, '-')
    .replace(/×|·/g, '*')
    .replace(/÷/g, '/')
    .replace(/√/g, 'sqrt')
    .replace(/∛/g, 'cbrt')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .toLowerCase();
}

function tokenize(input: string): Token[] | { error: string } {
  const s = normalizeExpression(input);
  if (!s) return { error: 'Enter an expression for f⁻¹(x)' };

  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    // Number literal
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        if (s[i] === '.') dotCount++;
        if (dotCount > 1) return { error: 'Invalid decimal number' };
        numStr += s[i++];
      }
      if (numStr === '.') return { error: 'Invalid decimal point' };
      tokens.push({ type: 'num', value: numStr });
      continue;
    }

    // Identifiers (x, sqrt, cbrt, abs)
    if (ch >= 'a' && ch <= 'z') {
      let id = '';
      while (i < s.length && s[i] >= 'a' && s[i] <= 'z') {
        id += s[i++];
      }
      if (id === 'x') {
        tokens.push({ type: 'var', value: 'x' });
      } else if (id === 'sqrt' || id === 'cbrt' || id === 'abs') {
        tokens.push({ type: 'func', value: id });
      } else {
        return { error: `Unknown symbol "${id}"` };
      }
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }

    return { error: `Unexpected character "${ch}"` };
  }

  // Insert implicit multiplication where appropriate:
  // e.g. 2x -> 2*x, 2(x+1) -> 2*(x+1), (x+1)(x-1) -> (x+1)*(x-1), x(x+1) -> x*(x+1), 2sqrt(x) -> 2*sqrt(x)
  const expanded: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    if (k > 0) {
      const prev = tokens[k - 1];
      const prevEndsValue =
        prev.type === 'num' || prev.type === 'var' || prev.type === 'rparen';
      const curStartsValue =
        cur.type === 'var' ||
        cur.type === 'func' ||
        cur.type === 'lparen' ||
        cur.type === 'num';
      if (prevEndsValue && curStartsValue) {
        expanded.push({ type: 'op', value: '*' });
      }
    }
    expanded.push(cur);
  }

  return expanded;
}

/**
 * Recursive descent parser for algebraic expressions in x.
 * Grammar:
 *   expr   := term (('+' | '-') term)*
 *   term   := unary (('*' | '/') unary)*
 *   unary  := ('+' | '-') unary | power
 *   power  := primary ('^' unary)?
 *   primary:= num | 'x' | func '(' expr ')' | '(' expr ')'
 */
export function parseExpression(raw: string): ParseResult {
  const tokRes = tokenize(raw);
  if (!Array.isArray(tokRes)) {
    return { fn: null, error: tokRes.error };
  }
  const tokens = tokRes;
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  function parseExpr(): CompiledExpr {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      const l = left;
      const r = right;
      left = op === '+' ? (x) => l(x) + r(x) : (x) => l(x) - r(x);
    }
    return left;
  }

  function parseTerm(): CompiledExpr {
    let left = parseUnary();
    while (peek()?.type === 'op' && (peek()!.value === '*' || peek()!.value === '/')) {
      const op = consume().value;
      const right = parseUnary();
      const l = left;
      const r = right;
      left =
        op === '*'
          ? (x) => l(x) * r(x)
          : (x) => {
              const denom = r(x);
              return Math.abs(denom) < 1e-12 ? NaN : l(x) / denom;
            };
    }
    return left;
  }

  function parseUnary(): CompiledExpr {
    if (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value;
      const inner = parseUnary();
      return op === '-' ? (x) => -inner(x) : inner;
    }
    return parsePower();
  }

  function parsePower(): CompiledExpr {
    const base = parsePrimary();
    if (peek()?.type === 'op' && peek()!.value === '^') {
      consume();
      const exp = parseUnary();
      return (x) => {
        const b = base(x);
        const e = exp(x);
        if (!Number.isFinite(b) || !Number.isFinite(e)) return NaN;
        // Handle fractional cube roots like (x+1)^(1/3) cleanly for negative bases
        if (b < 0 && Math.abs(e - 1 / 3) < 1e-6) {
          return Math.cbrt(b);
        }
        return Math.pow(b, e);
      };
    }
    return base;
  }

  function parsePrimary(): CompiledExpr {
    const tok = peek();
    if (!tok) {
      throw new Error('Unexpected end of expression');
    }

    if (tok.type === 'num') {
      consume();
      const val = Number(tok.value);
      if (!Number.isFinite(val)) throw new Error('Invalid number');
      return () => val;
    }

    if (tok.type === 'var') {
      consume();
      return (x) => x;
    }

    if (tok.type === 'func') {
      const fnName = consume().value;
      if (peek()?.type !== 'lparen') {
        throw new Error(`Expected "(" after ${fnName}`);
      }
      consume(); // '('
      const arg = parseExpr();
      if (peek()?.type !== 'rparen') {
        throw new Error(`Missing closing ")" for ${fnName}`);
      }
      consume(); // ')'
      if (fnName === 'sqrt') {
        return (x) => {
          const v = arg(x);
          return v < -1e-9 ? NaN : Math.sqrt(Math.max(0, v));
        };
      }
      if (fnName === 'cbrt') {
        return (x) => Math.cbrt(arg(x));
      }
      if (fnName === 'abs') {
        return (x) => Math.abs(arg(x));
      }
      throw new Error(`Unsupported function ${fnName}`);
    }

    if (tok.type === 'lparen') {
      consume();
      const inner = parseExpr();
      if (peek()?.type !== 'rparen') {
        throw new Error('Missing closing ")"');
      }
      consume();
      return inner;
    }

    throw new Error(`Unexpected token "${tok.value}"`);
  }

  try {
    const compiled = parseExpr();
    if (pos < tokens.length) {
      return { fn: null, error: `Unexpected "${tokens[pos].value}"` };
    }
    return { fn: compiled, error: null };
  } catch (err) {
    return {
      fn: null,
      error: err instanceof Error ? err.message : 'Syntax error',
    };
  }
}

export function isInDomain(x: number, domain: DomainRestriction, tier: TierConfig): boolean {
  if (tier.naturalDomainMin !== undefined && x < tier.naturalDomainMin - 1e-9) {
    return false;
  }
  if (domain.mode === 'gte') {
    return x >= domain.bound - 1e-9;
  }
  if (domain.mode === 'lte') {
    return x <= domain.bound + 1e-9;
  }
  return true;
}

/**
 * Performs the Horizontal Line Test on f(x) over the player's chosen domain.
 * Detects if any horizontal line y = c intersects f(x) at two distinct x values.
 */
export function runHorizontalLineTest(
  tier: TierConfig,
  domain: DomainRestriction
): HLTResult {
  const range = tier.graphRange;
  const minX =
    domain.mode === 'gte'
      ? Math.max(-range, domain.bound)
      : tier.naturalDomainMin !== undefined
        ? Math.max(-range, tier.naturalDomainMin)
        : -range;
  const maxX = domain.mode === 'lte' ? Math.min(range, domain.bound) : range;

  if (maxX - minX < 0.25) {
    return { passed: true };
  }

  // For quadratics, check directly if the vertex lies strictly inside the active domain
  if (tier.requiresDomainRestriction && tier.vertexX !== undefined) {
    const vx = tier.vertexX;
    const strictlyContainsVertex = minX < vx - 0.05 && maxX > vx + 0.05;
    if (strictlyContainsVertex) {
      const delta = Math.min(1.5, vx - minX, maxX - vx);
      const hitX1 = vx - delta;
      const hitX2 = vx + delta;
      const failY = tier.evalFx(hitX1);
      return {
        passed: false,
        failY,
        hitX1,
        hitX2,
      };
    }
  }

  // General numerical monotonicity check across 300 samples
  const steps = 300;
  let lastDir = 0;
  let prevX = minX;
  let prevY = tier.evalFx(minX);

  for (let i = 1; i <= steps; i++) {
    const x = minX + ((maxX - minX) * i) / steps;
    const y = tier.evalFx(x);
    if (!Number.isFinite(y) || !Number.isFinite(prevY)) {
      prevX = x;
      prevY = y;
      continue;
    }
    const dy = y - prevY;
    if (Math.abs(dy) > 1e-5) {
      const dir = dy > 0 ? 1 : -1;
      if (lastDir !== 0 && dir !== lastDir) {
        return {
          passed: false,
          failY: prevY,
          hitX1: Math.max(minX, prevX - 1),
          hitX2: Math.min(maxX, x + 1),
        };
      }
      lastDir = dir;
    }
    prevX = x;
    prevY = y;
  }

  return { passed: true };
}

/**
 * Full verification pipeline:
 * 1. Parse candidate f^-1(x)
 * 2. Horizontal Line Test on restricted f(x)
 * 3. Dual-stage composition test: f(f^-1(x)) = x AND f^-1(f(t)) = t over active domain
 */
export function verifyInverseCandidate(
  tier: TierConfig,
  expression: string,
  domain: DomainRestriction
): VerificationResult {
  const parsed = parseExpression(expression);
  if (!parsed.fn || parsed.error) {
    return {
      ok: false,
      stage: 'parse',
      message: parsed.error || 'Invalid expression',
      hlt: { passed: true },
    };
  }

  const hlt = runHorizontalLineTest(tier, domain);
  if (!hlt.passed) {
    const vx = tier.vertexX ?? 0;
    return {
      ok: false,
      stage: 'hlt',
      message: `HORIZONTAL LINE TEST FAILED — Restrict domain at vertex x = ${vx}`,
      hlt,
    };
  }

  const g = parsed.fn;
  const range = tier.graphRange;
  const minT =
    domain.mode === 'gte'
      ? Math.max(-range + 0.5, domain.bound + 0.05)
      : tier.naturalDomainMin !== undefined
        ? Math.max(-range + 0.5, tier.naturalDomainMin + 0.05)
        : -range + 0.5;
  const maxT =
    domain.mode === 'lte' ? Math.min(range - 0.5, domain.bound - 0.05) : range - 0.5;

  if (maxT <= minT + 0.2) {
    return {
      ok: false,
      stage: 'composition',
      message: 'Active domain is too narrow to verify signal.',
      hlt,
    };
  }

  // Generate test points t in the active domain of f, compute x = f(t),
  // then test the Dual-Stage Signal Box: x -> g(x) = u -> f(u) = y (must equal x) AND u must equal t!
  const sampleCount = 12;
  let validTests = 0;
  let representativeSample: { inputX: number; midU: number; outputY: number; passed: boolean } | undefined;

  for (let i = 0; i < sampleCount; i++) {
    const t = minT + ((maxT - minT) * (i + 0.5)) / sampleCount;
    const xVal = tier.evalFx(t);
    if (!Number.isFinite(xVal)) continue;

    const uVal = g(xVal);
    if (!Number.isFinite(uVal)) {
      return {
        ok: false,
        stage: 'composition',
        message: `f⁻¹(${formatNum(xVal)}) is undefined — check your expression or sign.`,
        hlt,
        sample: {
          inputX: xVal,
          midU: NaN,
          outputY: NaN,
          passed: false,
        },
      };
    }

    const outY = tier.evalFx(uVal);
    const inRestrictedDomain = isInDomain(uVal, domain, tier);
    const matchesIdentity =
      Number.isFinite(outY) && Math.abs(outY - xVal) < 1e-2 && Math.abs(uVal - t) < 1e-2;

    if (!matchesIdentity || !inRestrictedDomain) {
      const hintBranch =
        Number.isFinite(outY) && Math.abs(outY - xVal) < 1e-2 && !inRestrictedDomain
          ? 'Sign mismatch! Match ±√ to your chosen domain branch.'
          : `f(f⁻¹(${formatNum(xVal)})) = ${formatNum(outY)} ≠ ${formatNum(xVal)}`;
      return {
        ok: false,
        stage: 'composition',
        message: hintBranch,
        hlt,
        sample: {
          inputX: xVal,
          midU: uVal,
          outputY: outY,
          passed: false,
        },
      };
    }

    validTests++;
    if (i === Math.floor(sampleCount / 2)) {
      representativeSample = {
        inputX: xVal,
        midU: uVal,
        outputY: outY,
        passed: true,
      };
    }
  }

  if (validTests < 4) {
    return {
      ok: false,
      stage: 'composition',
      message: 'Insufficient valid signal points across domain.',
      hlt,
    };
  }

  return {
    ok: true,
    stage: 'pass',
    message: 'SIGNAL LOCKED — f(f⁻¹(x)) = x VERIFIED',
    hlt,
    sample: representativeSample,
  };
}

export function formatNum(n: number): string {
  if (!Number.isFinite(n)) return 'ERR';
  const rounded = Math.round(n * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}
