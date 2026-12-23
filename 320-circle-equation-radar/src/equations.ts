import type { CircleEquation, CompletingSquareSteps, EquationForm } from './types';

function formatLinearTerm(coeff: number, variable: 'x' | 'y'): string {
  if (coeff === 0) return '';
  const sign = coeff > 0 ? ' + ' : ' − ';
  const abs = Math.abs(coeff);
  return `${sign}${abs === 1 ? '' : abs}${variable}`;
}

function formatConstantTerm(value: number): string {
  if (value === 0) return '';
  return value > 0 ? ` + ${value}` : ` − ${Math.abs(value)}`;
}

function formatSquaredFactor(variable: 'x' | 'y', centerCoord: number, html: boolean): string {
  const sup = html ? '<sup>2</sup>' : '^2';
  if (centerCoord === 0) {
    return `${variable}${sup}`;
  }
  const sign = centerCoord > 0 ? ' − ' : ' + ';
  return `(${variable}${sign}${Math.abs(centerCoord)})${sup}`;
}

export function buildCircleEquation(h: number, k: number, r: number, form: EquationForm): CircleEquation {
  const r2 = r * r;
  const D = -2 * h;
  const E = -2 * k;
  const F = h * h + k * k - r2;

  const standardHtml = `${formatSquaredFactor('x', h, true)} + ${formatSquaredFactor('y', k, true)} = ${r2}`;
  const standardPlain = `${formatSquaredFactor('x', h, false)} + ${formatSquaredFactor('y', k, false)} = ${r2}`;

  const generalHtml = `x<sup>2</sup> + y<sup>2</sup>${formatLinearTerm(D, 'x')}${formatLinearTerm(E, 'y')}${formatConstantTerm(F)} = 0`;
  const generalPlain = `x^2 + y^2${formatLinearTerm(D, 'x')}${formatLinearTerm(E, 'y')}${formatConstantTerm(F)} = 0`;

  const halfD2 = h * h;
  const halfE2 = k * k;
  const rhsStep1 = -F;

  const xGroup1 = D === 0 ? 'x²' : `(x²${formatLinearTerm(D, 'x')})`;
  const yGroup1 = E === 0 ? 'y²' : `(y²${formatLinearTerm(E, 'y')})`;

  const xGroup2 = D === 0 ? 'x²' : `(x²${formatLinearTerm(D, 'x')} + ${halfD2})`;
  const yGroup2 = E === 0 ? 'y²' : `(y²${formatLinearTerm(E, 'y')} + ${halfE2})`;

  const rhsAdditions: string[] = [`${rhsStep1}`];
  if (halfD2 > 0) rhsAdditions.push(`+ ${halfD2}`);
  if (halfE2 > 0) rhsAdditions.push(`+ ${halfE2}`);

  const steps: CompletingSquareSteps = {
    step1: `${xGroup1} + ${yGroup1} = ${rhsStep1}`,
    step2: `${xGroup2} + ${yGroup2} = ${rhsAdditions.join(' ')} = ${r2}`,
    step3: `${standardPlain}  ⇒  center (${h}, ${k}), r = √${r2} = ${r}`,
  };

  return {
    h,
    k,
    r,
    r2,
    D,
    E,
    F,
    form,
    standardHtml,
    standardPlain,
    generalHtml,
    generalPlain,
    steps,
  };
}

export function generateEquation(opts: {
  form: EquationForm;
  allowNegativeCenter: boolean;
  minRadius: number;
  maxRadius: number;
  avoidCenters: Array<{ h: number; k: number }>;
}): CircleEquation {
  const { form, allowNegativeCenter, minRadius, maxRadius, avoidCenters } = opts;

  for (let attempt = 0; attempt < 60; attempt++) {
    const r = minRadius + Math.floor(Math.random() * (maxRadius - minRadius + 1));
    // Keep circle mostly inside [-10, 10] so the whole dome is clearly visible on the radar grid
    const maxCoord = Math.max(2, Math.min(7, 10 - r));
    const minCoord = allowNegativeCenter ? -maxCoord : 0;

    let h = minCoord + Math.floor(Math.random() * (maxCoord - minCoord + 1));
    let k = minCoord + Math.floor(Math.random() * (maxCoord - minCoord + 1));

    // For negative-center waves, make sure at least one coordinate is non-zero (and prefer at least one negative)
    if (allowNegativeCenter && h >= 0 && k >= 0 && attempt < 40) {
      if (Math.random() < 0.5) h = -Math.max(1, Math.abs(h));
      else k = -Math.max(1, Math.abs(k));
    }

    // Avoid origin-only every time on wave 1
    if (!allowNegativeCenter && h === 0 && k === 0 && attempt < 30) {
      h = 2 + Math.floor(Math.random() * Math.max(1, maxCoord - 1));
    }

    const tooClose = avoidCenters.some((c) => Math.hypot(c.h - h, c.k - k) < 3.5);
    if (!tooClose) {
      return buildCircleEquation(h, k, r, form);
    }
  }

  return buildCircleEquation(allowNegativeCenter ? -3 : 3, allowNegativeCenter ? 2 : 2, minRadius, form);
}

export interface DeploymentEvaluation {
  correct: boolean;
  mistakeType: 'none' | 'forgot_sqrt' | 'sign_flip' | 'center_mismatch' | 'radius_mismatch' | 'both_mismatch';
  energyPenalty: number;
  message: string;
}

export function evaluateDeployment(
  eq: CircleEquation,
  inputH: number,
  inputK: number,
  inputR: number
): DeploymentEvaluation {
  const centerExact = inputH === eq.h && inputK === eq.k;
  const radiusExact = inputR === eq.r;

  if (centerExact && radiusExact) {
    return {
      correct: true,
      mistakeType: 'none',
      energyPenalty: 0,
      message: `SHIELD LOCKED! Center (${eq.h}, ${eq.k}), radius r = √${eq.r2} = ${eq.r}.`,
    };
  }

  // Classic mistake #1: Forgetting to take the square root of r^2!
  if (inputR === eq.r2 && eq.r > 1) {
    return {
      correct: false,
      mistakeType: 'forgot_sqrt',
      energyPenalty: 22,
      message: `OVER-INFLATED DOME! You entered r² = ${eq.r2} instead of √${eq.r2}. Remember to take √r² → r = ${eq.r}!`,
    };
  }

  // Classic mistake #2: Sign flip on h or k inside (x - h)^2 + (y - k)^2
  const flippedH = eq.h !== 0 && inputH === -eq.h;
  const flippedK = eq.k !== 0 && inputK === -eq.k;
  if (flippedH || flippedK) {
    const which = flippedH && flippedK ? 'both h and k' : flippedH ? 'h (x-coordinate)' : 'k (y-coordinate)';
    return {
      correct: false,
      mistakeType: 'sign_flip',
      energyPenalty: 12,
      message: `SIGN-FLIP ALERT on ${which}! Inside (x − h)² + (y − k)², flip the signs to get center (${eq.h}, ${eq.k}).`,
    };
  }

  if (!centerExact && radiusExact) {
    return {
      correct: false,
      mistakeType: 'center_mismatch',
      energyPenalty: 10,
      message: `Radius r = ${inputR} is right, but center (${inputH}, ${inputK}) missed the city. Check (h, k)!`,
    };
  }

  if (centerExact && !radiusExact) {
    return {
      correct: false,
      mistakeType: 'radius_mismatch',
      energyPenalty: 10,
      message: `Center (${inputH}, ${inputK}) is locked, but radius r = ${inputR} is off. Remember r = √${eq.r2}!`,
    };
  }

  return {
    correct: false,
    mistakeType: 'both_mismatch',
    energyPenalty: 12,
    message: `Shield missed target! Re-check center (h, k) and radius r = √${eq.r2}.`,
  };
}

const GLITCH_CHARS = ['#', '%', '?', '&', '!', '*', '§', 'Ø'];

export function scrambleEquationHtml(html: string, seed: number): string {
  // Replace a few digits/signs outside HTML tags with glitch glyphs
  let out = '';
  let inTag = false;
  let idx = 0;
  for (let i = 0; i < html.length; i++) {
    const ch = html[i];
    if (ch === '<') {
      inTag = true;
      out += ch;
      continue;
    }
    if (ch === '>') {
      inTag = false;
      out += ch;
      continue;
    }
    if (!inTag && /[0-9+\-−]/.test(ch)) {
      const hash = Math.abs(Math.sin((seed * 17.3 + idx * 31.7)) * 1000) % 1;
      if (hash < 0.42) {
        out += GLITCH_CHARS[Math.floor((hash / 0.42) * GLITCH_CHARS.length) % GLITCH_CHARS.length];
        idx++;
        continue;
      }
    }
    out += ch;
    idx++;
  }
  return out;
}
