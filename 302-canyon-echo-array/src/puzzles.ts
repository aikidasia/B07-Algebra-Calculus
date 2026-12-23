import type { GraphPuzzle, PlayerAim, PlayModeFilter, Puzzle, SplitPuzzle } from './types';

let nextPuzzleId = 1;

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export const SLOPE_STEPS = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2] as const;

export function snapHalf(v: number): number {
  return Math.round(v * 2) / 2;
}

export function snapInt(v: number): number {
  return Math.round(v);
}

export function formatNum(n: number): string {
  if (Math.abs(n) < 1e-6) return '0';
  if (Number.isInteger(n)) return String(n);
  return Number(n.toFixed(1)).toString();
}

export function formatGraphEquation(a: number, h: number, k: number): string {
  let aStr = '';
  if (a === 1) aStr = '';
  else if (a === -1) aStr = '-';
  else aStr = formatNum(a);

  let inner = 'x';
  if (h > 0) inner = `x - ${formatNum(h)}`;
  else if (h < 0) inner = `x + ${formatNum(Math.abs(h))}`;

  let kStr = '';
  if (k > 0) kStr = ` + ${formatNum(k)}`;
  else if (k < 0) kStr = ` - ${formatNum(Math.abs(k))}`;

  return `y = ${aStr}|${inner}|${kStr}`;
}

export function formatSplitEquation(a: number, b: number, c: number): string {
  const aStr = a === 1 ? 'x' : `${formatNum(a)}x`;
  let inner = aStr;
  if (b > 0) inner = `${aStr} + ${formatNum(b)}`;
  else if (b < 0) inner = `${aStr} - ${formatNum(Math.abs(b))}`;
  return `|${inner}| = ${formatNum(c)}`;
}

export function formatBranchSplitHint(a: number, b: number, c: number): { pos: string; neg: string } {
  const aStr = a === 1 ? 'x' : `${formatNum(a)}x`;
  let inner = aStr;
  if (b > 0) inner = `${aStr} + ${formatNum(b)}`;
  else if (b < 0) inner = `${aStr} - ${formatNum(Math.abs(b))}`;
  if (c < 0) {
    return {
      pos: `|${inner}| ≥ 0 always`,
      neg: `Cannot equal ${formatNum(c)}`,
    };
  }
  return {
    pos: `${inner} = ${formatNum(c)}`,
    neg: `${inner} = ${formatNum(-c)}`,
  };
}

export function generateGraphPuzzle(
  wave: number,
  rng: () => number,
  prev?: GraphPuzzle
): GraphPuzzle {
  let allowedA: number[];
  if (wave <= 1) {
    allowedA = [1];
  } else if (wave <= 3) {
    allowedA = [0.5, 1, 2];
  } else if (wave <= 5) {
    allowedA = [-1, -2, 0.5, 1, 2];
  } else {
    allowedA = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2];
  }

  for (let attempt = 0; attempt < 60; attempt++) {
    const targetA = pick(allowedA, rng);
    const targetH = Math.floor(rng() * 9) - 4; // -4..4
    const targetK = Math.floor(rng() * 7) - 3; // -3..3
    const dxOptions = Math.abs(targetA) === 0.5 || Math.abs(targetA) === 1.5 ? [2, 4] : [2, 3, 4];
    const sensorDx = pick(dxOptions, rng);

    const xL = targetH - sensorDx;
    const xR = targetH + sensorDx;
    const yT = targetK + targetA * sensorDx;

    if (xL < -7 || xR > 7 || yT < -5 || yT > 5) continue;
    if (
      prev &&
      prev.targetA === targetA &&
      prev.targetH === targetH &&
      prev.targetK === targetK &&
      prev.sensorDx === sensorDx
    ) {
      continue;
    }

    return {
      mode: 'graph',
      id: nextPuzzleId++,
      wave,
      targetA,
      targetH,
      targetK,
      sensorDx,
      sensorLeft: { x: xL, y: yT },
      sensorRight: { x: xR, y: yT },
      prevSensorLeft: prev ? { ...prev.sensorLeft } : undefined,
      prevSensorRight: prev ? { ...prev.sensorRight } : undefined,
      repositionT: prev ? 0 : 1,
      label: 'TWIN SENSOR LOCK',
    };
  }

  // Deterministic safe fallback
  return {
    mode: 'graph',
    id: nextPuzzleId++,
    wave,
    targetA: 1,
    targetH: 1,
    targetK: -2,
    sensorDx: 3,
    sensorLeft: { x: -2, y: 1 },
    sensorRight: { x: 4, y: 1 },
    prevSensorLeft: prev ? { ...prev.sensorLeft } : undefined,
    prevSensorRight: prev ? { ...prev.sensorRight } : undefined,
    repositionT: prev ? 0 : 1,
    label: 'TWIN SENSOR LOCK',
  };
}

export function generateSplitPuzzle(
  wave: number,
  rng: () => number,
  prev?: SplitPuzzle,
  forceNoSolution?: boolean
): SplitPuzzle {
  // Wave 2 introduces positive splits; wave 4+ includes ~28% No Solution traps
  const allowNoSolution = wave >= 4 || forceNoSolution === true;
  const shouldBeNoSolution =
    forceNoSolution === true || (allowNoSolution && rng() < 0.3 && (!prev || prev.hasSolution));

  const allowedA = wave <= 2 ? [1] : [1, 2];

  if (shouldBeNoSolution) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const a = pick(allowedA, rng);
      const vertexX = Math.floor(rng() * 7) - 3; // -3..3
      const b = -a * vertexX;
      const c = -(Math.floor(rng() * 4) + 1); // -1..-4
      if (prev && !prev.hasSolution && prev.a === a && prev.b === b && prev.c === c) continue;
      return {
        mode: 'split',
        id: nextPuzzleId++,
        wave,
        a,
        b,
        c,
        hasSolution: false,
        root1: null,
        root2: null,
        vertexX,
        repositionT: prev ? 0 : 1,
        label: 'BRANCH SPLIT',
      };
    }
  }

  for (let attempt = 0; attempt < 60; attempt++) {
    const a = pick(allowedA, rng);
    const vertexX = Math.floor(rng() * 7) - 3; // -3..3
    const b = -a * vertexX;
    // Choose integer offset d so roots are vertexX ± d
    const allowZero = wave >= 6 && rng() < 0.14;
    const d = allowZero ? 0 : Math.floor(rng() * 3) + 1; // 1..3 (or 0)
    const c = a * d; // Ensures c is clean integer and roots are exact integers!
    if (c > 5) continue;
    const r1 = vertexX - d;
    const r2 = vertexX + d;
    if (r1 < -7 || r2 > 7) continue;
    if (prev && prev.hasSolution && prev.a === a && prev.b === b && prev.c === c) continue;

    return {
      mode: 'split',
      id: nextPuzzleId++,
      wave,
      a,
      b,
      c,
      hasSolution: true,
      root1: r1,
      root2: r2,
      vertexX,
      prevRoot1: prev?.root1 ?? null,
      prevRoot2: prev?.root2 ?? null,
      repositionT: prev ? 0 : 1,
      label: 'BRANCH SPLIT',
    };
  }

  return {
    mode: 'split',
    id: nextPuzzleId++,
    wave,
    a: 1,
    b: -1,
    c: 3,
    hasSolution: true,
    root1: -2,
    root2: 4,
    vertexX: 1,
    repositionT: prev ? 0 : 1,
    label: 'BRANCH SPLIT',
  };
}

export function generateWavePuzzle(
  wave: number,
  indexInWave: number,
  filter: PlayModeFilter,
  rng: () => number
): Puzzle {
  if (filter === 'graph') {
    return generateGraphPuzzle(wave, rng);
  }
  if (filter === 'split') {
    const forceNoSol = wave >= 2 && indexInWave === 2;
    return generateSplitPuzzle(wave, rng, undefined, forceNoSol ? true : undefined);
  }

  // Campaign progression interleaves Graph & Split modes thoughtfully
  if (wave === 1) return generateGraphPuzzle(wave, rng);
  if (wave === 2) return generateSplitPuzzle(wave, rng);
  if (wave === 3) return generateGraphPuzzle(wave, rng);
  if (wave === 4) {
    // Guarantee at least one No Solution puzzle in Wave 4!
    return generateSplitPuzzle(wave, rng, undefined, indexInWave === 1 ? true : undefined);
  }
  if (wave === 5) return generateGraphPuzzle(wave, rng);
  if (wave === 6) return generateSplitPuzzle(wave, rng);

  // Wave 7+: alternate Graph and Split
  return indexInWave % 2 === 0
    ? generateGraphPuzzle(wave, rng)
    : generateSplitPuzzle(wave, rng);
}

export function repositionPuzzleOnMiss(puzzle: Puzzle, rng: () => number): Puzzle {
  if (puzzle.mode === 'graph') {
    return generateGraphPuzzle(puzzle.wave, rng, puzzle);
  }
  return generateSplitPuzzle(puzzle.wave, rng, puzzle, puzzle.hasSolution ? undefined : true);
}

export function defaultAimForPuzzle(puzzle: Puzzle): PlayerAim {
  if (puzzle.mode === 'graph') {
    // Start cleanly offset from target so player must transform it
    const h = puzzle.targetH === 0 ? -2 : 0;
    const k = puzzle.targetK === 0 ? -1 : 0;
    const a = puzzle.targetA === 1 && puzzle.wave > 1 ? 0.5 : 1;
    return { a, h, k, x1: -2, x2: 2 };
  }
  const vx = puzzle.vertexX;
  const x1 = Math.max(-7, Math.min(7, Math.round(vx - 1)));
  const x2 = Math.max(-7, Math.min(7, Math.round(vx + 1)));
  return { a: 1, h: 0, k: 0, x1, x2 };
}

export function evaluateGraphMatch(puzzle: GraphPuzzle, aim: PlayerAim): {
  exact: boolean;
  leftHit: boolean;
  rightHit: boolean;
  vertexHit: boolean;
} {
  const yAtLeft = aim.a * Math.abs(puzzle.sensorLeft.x - aim.h) + aim.k;
  const yAtRight = aim.a * Math.abs(puzzle.sensorRight.x - aim.h) + aim.k;
  const leftHit = Math.abs(yAtLeft - puzzle.sensorLeft.y) < 0.08;
  const rightHit = Math.abs(yAtRight - puzzle.sensorRight.y) < 0.08;
  const vertexHit =
    Math.abs(aim.h - puzzle.targetH) < 0.08 && Math.abs(aim.k - puzzle.targetK) < 0.08;
  // Require both branches to hit the twin sensors AND reflect off the vertex ridge
  return {
    exact: leftHit && rightHit && vertexHit,
    leftHit,
    rightHit,
    vertexHit,
  };
}

export function evaluateSplitMatch(puzzle: SplitPuzzle, aim: PlayerAim): {
  exact: boolean;
  hit1: boolean;
  hit2: boolean;
} {
  if (!puzzle.hasSolution || puzzle.root1 === null || puzzle.root2 === null) {
    return { exact: false, hit1: false, hit2: false };
  }
  // Order-independent matching of the two player branch aims against (root1, root2)
  const direct =
    Math.abs(aim.x1 - puzzle.root1) < 0.08 && Math.abs(aim.x2 - puzzle.root2) < 0.08;
  const swapped =
    Math.abs(aim.x1 - puzzle.root2) < 0.08 && Math.abs(aim.x2 - puzzle.root1) < 0.08;

  const hit1 =
    Math.abs(aim.x1 - puzzle.root1) < 0.08 || Math.abs(aim.x2 - puzzle.root1) < 0.08;
  const hit2 =
    Math.abs(aim.x1 - puzzle.root2) < 0.08 || Math.abs(aim.x2 - puzzle.root2) < 0.08;

  return {
    exact: direct || swapped,
    hit1,
    hit2,
  };
}

/**
 * Returns 0..1 proximity score for tuning-fork frequency hum and lock-in telemetry.
 */
export function computeProximity(puzzle: Puzzle, aim: PlayerAim): number {
  if (puzzle.mode === 'graph') {
    const dh = Math.abs(aim.h - puzzle.targetH);
    const dk = Math.abs(aim.k - puzzle.targetK);
    const da = Math.abs(aim.a - puzzle.targetA) * 2.2;
    const err = Math.sqrt(dh * dh + dk * dk + da * da);
    return Math.max(0, Math.min(1, 1 - err / 8));
  }
  if (!puzzle.hasSolution || puzzle.root1 === null || puzzle.root2 === null) {
    // Impossible zone: return low eerie resonance
    return 0.12;
  }
  const errDirect = Math.abs(aim.x1 - puzzle.root1) + Math.abs(aim.x2 - puzzle.root2);
  const errSwap = Math.abs(aim.x1 - puzzle.root2) + Math.abs(aim.x2 - puzzle.root1);
  const err = Math.min(errDirect, errSwap);
  return Math.max(0, Math.min(1, 1 - err / 9));
}
