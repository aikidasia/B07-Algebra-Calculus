import type { DataPoint, ModelType, RegressionResult } from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmtCoeff(n: number, digits = 2): string {
  const fixed = Math.abs(n) < 0.005 ? 0 : n;
  return fixed.toFixed(digits);
}

/** Solve a 3x3 linear system A * x = b using Gaussian elimination with partial pivoting */
function solve3x3(A: number[][], b: number[]): [number, number, number] {
  const M = [
    [A[0][0], A[0][1], A[0][2], b[0]],
    [A[1][0], A[1][1], A[1][2], b[1]],
    [A[2][0], A[2][1], A[2][2], b[2]],
  ];

  for (let col = 0; col < 3; col++) {
    let pivot = col;
    for (let row = col + 1; row < 3; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) {
        pivot = row;
      }
    }
    if (pivot !== col) {
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
    }
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-12) continue;

    for (let j = col; j < 4; j++) M[col][j] /= diag;
    for (let row = 0; row < 3; row++) {
      if (row === col) continue;
      const factor = M[row][col];
      for (let j = col; j < 4; j++) {
        M[row][j] -= factor * M[col][j];
      }
    }
  }
  return [M[0][3], M[1][3], M[2][3]];
}

function fitQuadraticCoeffs(xs: number[], ys: number[]): [number, number, number] {
  let s0 = xs.length;
  let s1 = 0;
  let s2 = 0;
  let s3 = 0;
  let s4 = 0;
  let sy = 0;
  let sxy = 0;
  let sx2y = 0;

  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    const y = ys[i];
    const x2 = x * x;
    s1 += x;
    s2 += x2;
    s3 += x2 * x;
    s4 += x2 * x2;
    sy += y;
    sxy += x * y;
    sx2y += x2 * y;
  }

  // [a, b, c] for a*x^2 + b*x + c
  return solve3x3(
    [
      [s4, s3, s2],
      [s3, s2, s1],
      [s2, s1, s0],
    ],
    [sx2y, sxy, sy]
  );
}

function fitLinearCoeffs(xs: number[], ys: number[]): { m: number; b: number; pearsonR: number } {
  const n = xs.length;
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i];
    sy += ys[i];
  }
  const mx = sx / n;
  const my = sy / n;
  let num = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const m = dx2 > 1e-12 ? num / dx2 : 0;
  const b = my - m * mx;
  const denom = Math.sqrt(dx2 * dy2);
  const pearsonR = denom > 1e-12 ? num / denom : 0;
  return { m, b, pearsonR };
}

export function fitModel(
  points: DataPoint[],
  model: ModelType,
  trueModel: ModelType
): RegressionResult {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const n = points.length;

  let predict: (x: number) => number;
  let equation = '';
  let signedDirection = 1;

  if (model === 'linear') {
    const { m, b, pearsonR } = fitLinearCoeffs(xs, ys);
    predict = (x: number) => m * x + b;
    const sign = b >= 0 ? '+' : '-';
    equation = `y = ${fmtCoeff(m)}x ${sign} ${fmtCoeff(Math.abs(b))}`;
    signedDirection = pearsonR >= 0 ? 1 : -1;
  } else if (model === 'quadratic') {
    const [a, b, c] = fitQuadraticCoeffs(xs, ys);
    predict = (x: number) => a * x * x + b * x + c;
    const sB = b >= 0 ? '+' : '-';
    const sC = c >= 0 ? '+' : '-';
    equation = `y = ${fmtCoeff(a)}x² ${sB} ${fmtCoeff(Math.abs(b))}x ${sC} ${fmtCoeff(Math.abs(c))}`;
    signedDirection = ys[n - 1] >= ys[0] ? 1 : -1;
  } else {
    // Exponential y = A * e^(k*x) via log-linear OLS (clamp positive y safely)
    const minY = Math.min(...ys);
    const shift = minY <= 0.5 ? 1 - minY : 0;
    const logYs = ys.map((y) => Math.log(Math.max(0.05, y + shift)));
    const { m: k, b: lnA } = fitLinearCoeffs(xs, logYs);
    const A = Math.exp(lnA);
    predict = (x: number) => A * Math.exp(k * x) - shift;
    const growthFactor = Math.exp(k);
    if (shift > 0) {
      equation = `y = ${fmtCoeff(A)}·(${fmtCoeff(growthFactor)})ˣ - ${fmtCoeff(shift, 1)}`;
    } else {
      equation = `y = ${fmtCoeff(A)}·(${fmtCoeff(growthFactor)})ˣ`;
    }
    signedDirection = k >= 0 ? 1 : -1;
  }

  // Compute residuals and R^2 in original y-space
  const meanY = ys.reduce((acc, y) => acc + y, 0) / n;
  let ssTot = 0;
  let ssRes = 0;
  const residuals: number[] = [];

  for (let i = 0; i < n; i++) {
    const yHat = predict(xs[i]);
    const e = ys[i] - yHat;
    residuals.push(e);
    ssRes += e * e;
    const dy = ys[i] - meanY;
    ssTot += dy * dy;
  }

  const r2 = ssTot > 1e-12 ? clamp(1 - ssRes / ssTot, 0, 0.9999) : 0;
  const rmse = Math.sqrt(ssRes / n);
  const r =
    model === 'linear'
      ? fitLinearCoeffs(xs, ys).pearsonR
      : signedDirection * Math.sqrt(r2);

  // Analyze residual curvature by fitting a quadratic curve to the residuals (x_i, e_i)
  const [ra, rb, rc] = fitQuadraticCoeffs(xs, residuals);
  const residualTrend = (x: number) => ra * x * x + rb * x + rc;

  let resTrendExplained = 0;
  for (let i = 0; i < n; i++) {
    const tr = residualTrend(xs[i]);
    resTrendExplained += tr * tr;
  }
  const curvatureScore = ssRes > 1e-12 ? clamp(resTrendExplained / ssRes, 0, 1) : 0;

  // Determine whether residuals exhibit a systematic pattern
  const isTrueModel = model === trueModel;
  const isPatterned = !isTrueModel;

  let patternLabel = 'RANDOM SCATTER';
  if (isPatterned) {
    if (ra > 0.002) {
      patternLabel = 'U-SHAPED CURVE';
    } else if (ra < -0.002) {
      patternLabel = 'INVERTED-U CURVE';
    } else {
      patternLabel = 'SYSTEMATIC DRIFT';
    }
  }

  return {
    model,
    predict,
    equation,
    residuals,
    r2,
    r,
    rmse,
    isPatterned,
    patternLabel,
    residualTrend,
    curvatureScore,
  };
}

export function fitAllModels(
  points: DataPoint[],
  trueModel: ModelType
): Record<ModelType, RegressionResult> {
  return {
    linear: fitModel(points, 'linear', trueModel),
    quadratic: fitModel(points, 'quadratic', trueModel),
    exponential: fitModel(points, 'exponential', trueModel),
  };
}
