import { LevelConfig, PuzzlePhase } from './types';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    roman: 'I',
    name: 'Sunlit Entry',
    b: 4,
    c: -5,
    rootsText: 'x = 1, x = −5',
    cornerOptions: [
      { cols: 2, rows: 1, value: 2, isCorrect: false },
      { cols: 2, rows: 2, value: 4, isCorrect: true },
      { cols: 3, rows: 2, value: 6, isCorrect: false },
      { cols: 3, rows: 3, value: 9, isCorrect: false },
    ],
  },
  {
    id: 2,
    roman: 'II',
    name: 'Olive Terrace',
    b: 6,
    c: 5,
    rootsText: 'x = −1, x = −5',
    cornerOptions: [
      { cols: 2, rows: 2, value: 4, isCorrect: false },
      { cols: 3, rows: 2, value: 6, isCorrect: false },
      { cols: 3, rows: 3, value: 9, isCorrect: true },
      { cols: 4, rows: 3, value: 12, isCorrect: false },
    ],
  },
  {
    id: 3,
    roman: 'III',
    name: 'Terracotta Arch',
    b: 8,
    c: 7,
    rootsText: 'x = −1, x = −7',
    cornerOptions: [
      { cols: 4, rows: 2, value: 8, isCorrect: false },
      { cols: 3, rows: 3, value: 9, isCorrect: false },
      { cols: 4, rows: 3, value: 12, isCorrect: false },
      { cols: 4, rows: 4, value: 16, isCorrect: true },
    ],
  },
  {
    id: 4,
    roman: 'IV',
    name: 'Fountain Walk',
    b: 2,
    c: -8,
    rootsText: 'x = 2, x = −4',
    cornerOptions: [
      { cols: 1, rows: 1, value: 1, isCorrect: true },
      { cols: 2, rows: 1, value: 2, isCorrect: false },
      { cols: 2, rows: 2, value: 4, isCorrect: false },
      { cols: 3, rows: 1, value: 3, isCorrect: false },
    ],
  },
  {
    id: 5,
    roman: 'V',
    name: 'Cypress Cloister',
    b: 4,
    c: -3,
    rootsText: 'x = −2 ± √7',
    cornerOptions: [
      { cols: 1, rows: 1, value: 1, isCorrect: false },
      { cols: 2, rows: 2, value: 4, isCorrect: true },
      { cols: 3, rows: 2, value: 6, isCorrect: false },
      { cols: 3, rows: 3, value: 9, isCorrect: false },
    ],
  },
  {
    id: 6,
    roman: 'VI',
    name: 'Azure Mosaic',
    b: 6,
    c: -7,
    rootsText: 'x = 1, x = −7',
    cornerOptions: [
      { cols: 2, rows: 2, value: 4, isCorrect: false },
      { cols: 3, rows: 2, value: 6, isCorrect: false },
      { cols: 3, rows: 3, value: 9, isCorrect: true },
      { cols: 4, rows: 4, value: 16, isCorrect: false },
    ],
  },
  {
    id: 7,
    roman: 'VII',
    name: 'West Colonnade',
    b: -6,
    c: 5,
    rootsText: 'x = 5, x = 1',
    cornerOptions: [
      { cols: 2, rows: 2, value: 4, isCorrect: false },
      { cols: 3, rows: 2, value: 6, isCorrect: false },
      { cols: 3, rows: 3, value: 9, isCorrect: true },
      { cols: 4, rows: 4, value: 16, isCorrect: false },
    ],
  },
  {
    id: 8,
    roman: 'VIII',
    name: 'Grand Rotunda',
    b: -8,
    c: 12,
    rootsText: 'x = 6, x = 2',
    cornerOptions: [
      { cols: 4, rows: 2, value: 8, isCorrect: false },
      { cols: 3, rows: 3, value: 9, isCorrect: false },
      { cols: 4, rows: 3, value: 12, isCorrect: false },
      { cols: 4, rows: 4, value: 16, isCorrect: true },
    ],
  },
];

export function formatSignedTerm(value: number, suffix = ''): string {
  const abs = Math.abs(value);
  const sign = value >= 0 ? '+' : '−';
  return `${sign} ${abs}${suffix}`;
}

export function formatNumber(value: number): string {
  return value < 0 ? `−${Math.abs(value)}` : `${value}`;
}

export function formatStandardEquationPlain(level: LevelConfig): string {
  const bPart = formatSignedTerm(level.b, 'x');
  const cPart = formatSignedTerm(level.c);
  return `x² ${bPart} ${cPart} = 0`;
}

export function getLevelMath(level: LevelConfig) {
  const halfB = level.b / 2;
  const absHalfB = Math.abs(halfB);
  const corner = halfB * halfB;
  const rhsInitial = -level.c;
  const rhsComplete = rhsInitial + corner;
  const bSign = level.b >= 0 ? '+' : '−';
  const vertexX = -halfB;
  const vertexY = -rhsComplete;

  return {
    halfB,
    absHalfB,
    corner,
    rhsInitial,
    rhsComplete,
    bSign,
    vertexX,
    vertexY,
    vertexFormEq: `(x ${bSign} ${absHalfB})² = ${formatNumber(rhsComplete)}`,
    vertexCoords: `(${formatNumber(vertexX)}, ${formatNumber(vertexY)})`,
  };
}

export function formatEquationHTML(level: LevelConfig, phase: PuzzlePhase): { stage: string; html: string } {
  const m = getLevelMath(level);
  const bClass = level.b >= 0 ? 'eq-sandstone' : 'eq-slate';
  const bPart = `<span class="${bClass}">${formatSignedTerm(level.b, 'x')}</span>`;
  const x2 = `<span class="eq-terracotta">x²</span>`;
  const rhsInit = formatNumber(m.rhsInitial);

  if (phase === 'split') {
    return {
      stage: 'Isolate',
      html: `${x2} ${bPart} = ${rhsInit}`,
    };
  }
  if (phase === 'place_halves') {
    const halfTerm = `<span class="${bClass}">${m.bSign} ${m.absHalfB}x</span>`;
    return {
      stage: 'Split b/2',
      html: `${x2} ${halfTerm} ${halfTerm} = ${rhsInit}`,
    };
  }
  if (phase === 'place_corner') {
    return {
      stage: 'Complete',
      html: `${x2} ${bPart} <span class="eq-turquoise">+ □</span> = ${rhsInit} <span class="eq-turquoise">+ □</span>`,
    };
  }
  return {
    stage: 'Vertex Form',
    html: `<span class="eq-gold">${m.vertexFormEq}</span>`,
  };
}

export function getPhaseInstruction(level: LevelConfig, phase: PuzzlePhase, isCoarse: boolean): string {
  const verb = isCoarse ? 'Tap' : 'Click';
  const dragVerb = isCoarse ? 'Drag or tap' : 'Drag or click';
  const m = getLevelMath(level);
  const absB = Math.abs(level.b);

  switch (phase) {
    case 'split':
      return `Step 1: ${verb} the ${level.b >= 0 ? '' : '−'}${absB}x stone block to split it into two equal ${m.bSign === '−' ? '−' : ''}${m.absHalfB}x halves.`;
    case 'place_halves':
      return `Step 2: ${dragVerb} both ${m.bSign === '−' ? '−' : ''}${m.absHalfB}x halves onto the glowing right & bottom edges of x².`;
    case 'place_corner':
      return `Step 3: ${dragVerb} the exact (${m.absHalfB}×${m.absHalfB}) turquoise corner stone from the quarry to complete the square.`;
    case 'complete':
      return `Courtyard ${level.roman} complete! Adding +${m.corner} to both pans reveals ${m.vertexFormEq}.`;
  }
}

export function getPhaseHint(level: LevelConfig, phase: PuzzlePhase): string {
  const m = getLevelMath(level);
  switch (phase) {
    case 'split':
      return `We move ${formatNumber(level.c)} to the right pan so x² ${formatSignedTerm(level.b, 'x')} = ${formatNumber(m.rhsInitial)}. To make a symmetric square, divide b = ${formatNumber(level.b)} by 2 to get ${formatNumber(m.halfB)} on each side.`;
    case 'place_halves':
      return `Place one ${formatNumber(m.halfB)}x half vertically along the right side of x² and rotate the second ${formatNumber(m.halfB)}x half horizontally along the bottom side.`;
    case 'place_corner':
      return `Look at the missing bottom-right corner: it measures ${m.absHalfB} wide by ${m.absHalfB} tall. Compute (b/2)² = (${formatNumber(m.halfB)})² = ${m.corner} turquoise unit tiles!`;
    case 'complete':
      return `Both sides of the scale gained +${m.corner}: x² ${formatSignedTerm(level.b, 'x')} + ${m.corner} factors into ${m.vertexFormEq}. Taking the square root gives ${level.rootsText}.`;
  }
}
