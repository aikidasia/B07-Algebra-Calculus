import { OrderCategory, PassengerOrder, QuadrantKey, UnitCircleStop } from './types';

const SQRT2_2 = Math.SQRT2 / 2;
const SQRT3_2 = Math.sqrt(3) / 2;

export const UNIT_CIRCLE_STOPS: UnitCircleStop[] = [
  {
    id: '0',
    deg: 0,
    rad: 0,
    radLabel: '0',
    degLabel: '0°',
    cosLabel: '1',
    sinLabel: '0',
    coordLabel: '(1, 0)',
    cosVal: 1,
    sinVal: 0,
    quadrant: 'AXIS',
    astcHint: 'Positive x-axis: cos = 1, sin = 0',
  },
  {
    id: 'pi/6',
    deg: 30,
    rad: Math.PI / 6,
    radLabel: 'π/6',
    degLabel: '30°',
    cosLabel: '√3/2',
    sinLabel: '1/2',
    coordLabel: '(√3/2, 1/2)',
    cosVal: SQRT3_2,
    sinVal: 0.5,
    quadrant: 'QI',
    astcHint: 'Q I (All +): cos > 0, sin > 0',
  },
  {
    id: 'pi/4',
    deg: 45,
    rad: Math.PI / 4,
    radLabel: 'π/4',
    degLabel: '45°',
    cosLabel: '√2/2',
    sinLabel: '√2/2',
    coordLabel: '(√2/2, √2/2)',
    cosVal: SQRT2_2,
    sinVal: SQRT2_2,
    quadrant: 'QI',
    astcHint: 'Q I (All +): cos > 0, sin > 0',
  },
  {
    id: 'pi/3',
    deg: 60,
    rad: Math.PI / 3,
    radLabel: 'π/3',
    degLabel: '60°',
    cosLabel: '1/2',
    sinLabel: '√3/2',
    coordLabel: '(1/2, √3/2)',
    cosVal: 0.5,
    sinVal: SQRT3_2,
    quadrant: 'QI',
    astcHint: 'Q I (All +): cos > 0, sin > 0',
  },
  {
    id: 'pi/2',
    deg: 90,
    rad: Math.PI / 2,
    radLabel: 'π/2',
    degLabel: '90°',
    cosLabel: '0',
    sinLabel: '1',
    coordLabel: '(0, 1)',
    cosVal: 0,
    sinVal: 1,
    quadrant: 'AXIS',
    astcHint: 'Positive y-axis: cos = 0, sin = 1',
  },
  {
    id: '2pi/3',
    deg: 120,
    rad: (2 * Math.PI) / 3,
    radLabel: '2π/3',
    degLabel: '120°',
    cosLabel: '-1/2',
    sinLabel: '√3/2',
    coordLabel: '(-1/2, √3/2)',
    cosVal: -0.5,
    sinVal: SQRT3_2,
    quadrant: 'QII',
    astcHint: 'Q II (Sin +): cos < 0, sin > 0',
  },
  {
    id: '3pi/4',
    deg: 135,
    rad: (3 * Math.PI) / 4,
    radLabel: '3π/4',
    degLabel: '135°',
    cosLabel: '-√2/2',
    sinLabel: '√2/2',
    coordLabel: '(-√2/2, √2/2)',
    cosVal: -SQRT2_2,
    sinVal: SQRT2_2,
    quadrant: 'QII',
    astcHint: 'Q II (Sin +): cos < 0, sin > 0',
  },
  {
    id: '5pi/6',
    deg: 150,
    rad: (5 * Math.PI) / 6,
    radLabel: '5π/6',
    degLabel: '150°',
    cosLabel: '-√3/2',
    sinLabel: '1/2',
    coordLabel: '(-√3/2, 1/2)',
    cosVal: -SQRT3_2,
    sinVal: 0.5,
    quadrant: 'QII',
    astcHint: 'Q II (Sin +): cos < 0, sin > 0',
  },
  {
    id: 'pi',
    deg: 180,
    rad: Math.PI,
    radLabel: 'π',
    degLabel: '180°',
    cosLabel: '-1',
    sinLabel: '0',
    coordLabel: '(-1, 0)',
    cosVal: -1,
    sinVal: 0,
    quadrant: 'AXIS',
    astcHint: 'Negative x-axis: cos = -1, sin = 0',
  },
  {
    id: '7pi/6',
    deg: 210,
    rad: (7 * Math.PI) / 6,
    radLabel: '7π/6',
    degLabel: '210°',
    cosLabel: '-√3/2',
    sinLabel: '-1/2',
    coordLabel: '(-√3/2, -1/2)',
    cosVal: -SQRT3_2,
    sinVal: -0.5,
    quadrant: 'QIII',
    astcHint: 'Q III (Tan +): cos < 0, sin < 0',
  },
  {
    id: '5pi/4',
    deg: 225,
    rad: (5 * Math.PI) / 4,
    radLabel: '5π/4',
    degLabel: '225°',
    cosLabel: '-√2/2',
    sinLabel: '-√2/2',
    coordLabel: '(-√2/2, -√2/2)',
    cosVal: -SQRT2_2,
    sinVal: -SQRT2_2,
    quadrant: 'QIII',
    astcHint: 'Q III (Tan +): cos < 0, sin < 0',
  },
  {
    id: '4pi/3',
    deg: 240,
    rad: (4 * Math.PI) / 3,
    radLabel: '4π/3',
    degLabel: '240°',
    cosLabel: '-1/2',
    sinLabel: '-√3/2',
    coordLabel: '(-1/2, -√3/2)',
    cosVal: -0.5,
    sinVal: -SQRT3_2,
    quadrant: 'QIII',
    astcHint: 'Q III (Tan +): cos < 0, sin < 0',
  },
  {
    id: '3pi/2',
    deg: 270,
    rad: (3 * Math.PI) / 2,
    radLabel: '3π/2',
    degLabel: '270°',
    cosLabel: '0',
    sinLabel: '-1',
    coordLabel: '(0, -1)',
    cosVal: 0,
    sinVal: -1,
    quadrant: 'AXIS',
    astcHint: 'Negative y-axis: cos = 0, sin = -1',
  },
  {
    id: '5pi/3',
    deg: 300,
    rad: (5 * Math.PI) / 3,
    radLabel: '5π/3',
    degLabel: '300°',
    cosLabel: '1/2',
    sinLabel: '-√3/2',
    coordLabel: '(1/2, -√3/2)',
    cosVal: 0.5,
    sinVal: -SQRT3_2,
    quadrant: 'QIV',
    astcHint: 'Q IV (Cos +): cos > 0, sin < 0',
  },
  {
    id: '7pi/4',
    deg: 315,
    rad: (7 * Math.PI) / 4,
    radLabel: '7π/4',
    degLabel: '315°',
    cosLabel: '√2/2',
    sinLabel: '-√2/2',
    coordLabel: '(√2/2, -√2/2)',
    cosVal: SQRT2_2,
    sinVal: -SQRT2_2,
    quadrant: 'QIV',
    astcHint: 'Q IV (Cos +): cos > 0, sin < 0',
  },
  {
    id: '11pi/6',
    deg: 330,
    rad: (11 * Math.PI) / 6,
    radLabel: '11π/6',
    degLabel: '330°',
    cosLabel: '√3/2',
    sinLabel: '-1/2',
    coordLabel: '(√3/2, -1/2)',
    cosVal: SQRT3_2,
    sinVal: -0.5,
    quadrant: 'QIV',
    astcHint: 'Q IV (Cos +): cos > 0, sin < 0',
  },
];

const STOP_BY_ID = new Map<string, UnitCircleStop>(
  UNIT_CIRCLE_STOPS.map((s) => [s.id, s])
);

export function normalizeAngleRad(rad: number): number {
  const tau = Math.PI * 2;
  let r = rad % tau;
  if (r < 0) r += tau;
  return r;
}

export function shortestAngleDiff(a: number, b: number): number {
  const tau = Math.PI * 2;
  let diff = ((a - b + Math.PI) % tau + tau) % tau - Math.PI;
  if (diff < -Math.PI) diff += tau;
  return diff;
}

export function findNearestStop(rad: number): { stop: UnitCircleStop; diff: number; index: number } {
  const norm = normalizeAngleRad(rad);
  let bestIdx = 0;
  let bestAbs = Infinity;
  let bestDiff = 0;
  for (let i = 0; i < UNIT_CIRCLE_STOPS.length; i++) {
    const d = shortestAngleDiff(norm, UNIT_CIRCLE_STOPS[i].rad);
    const ad = Math.abs(d);
    if (ad < bestAbs) {
      bestAbs = ad;
      bestDiff = d;
      bestIdx = i;
    }
  }
  return { stop: UNIT_CIRCLE_STOPS[bestIdx], diff: bestDiff, index: bestIdx };
}

export function getQuadrantName(q: QuadrantKey): string {
  switch (q) {
    case 'QI':
      return 'Q I (All +)';
    case 'QII':
      return 'Q II (Sin +)';
    case 'QIII':
      return 'Q III (Tan +)';
    case 'QIV':
      return 'Q IV (Cos +)';
    case 'AXIS':
      return 'Axis (0 / ±1)';
  }
}

export function generateCoordinateChoices(stop: UnitCircleStop): string[] {
  const choices = new Set<string>([stop.coordLabel]);

  // 1. Swapped (sin, cos) distractor if distinct
  const swapped = `(${stop.sinLabel}, ${stop.cosLabel})`;
  if (swapped !== stop.coordLabel) {
    choices.add(swapped);
  }

  // 2. Sign-flipped distractors (testing quadrant signs!)
  const flipCos = stop.cosLabel === '0'
    ? '0'
    : stop.cosLabel.startsWith('-')
      ? stop.cosLabel.slice(1)
      : `-${stop.cosLabel}`;
  const flipSin = stop.sinLabel === '0'
    ? '0'
    : stop.sinLabel.startsWith('-')
      ? stop.sinLabel.slice(1)
      : `-${stop.sinLabel}`;

  const candidates = [
    `(${flipCos}, ${stop.sinLabel})`,
    `(${stop.cosLabel}, ${flipSin})`,
    `(${flipCos}, ${flipSin})`,
    `(${stop.sinLabel}, ${flipCos})`,
  ];

  // Add neighboring reference-angle distractors for variety
  const extraPool = UNIT_CIRCLE_STOPS.map((s) => s.coordLabel);
  for (const c of candidates) {
    if (choices.size >= 4) break;
    if (c !== stop.coordLabel) choices.add(c);
  }

  let safety = 0;
  while (choices.size < 4 && safety < 50) {
    safety++;
    const pick = extraPool[Math.floor(Math.random() * extraPool.length)];
    choices.add(pick);
  }

  // Deterministic-friendly shuffle
  const arr = Array.from(choices);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface OrderTemplate {
  stopId: string;
  promptLabel: string;
  category: OrderCategory;
  targetRadUnwrapped: number;
  explanation: string;
}

function makeOrder(t: OrderTemplate): PassengerOrder {
  const stop = STOP_BY_ID.get(t.stopId) ?? UNIT_CIRCLE_STOPS[0];
  return {
    stop,
    promptLabel: t.promptLabel,
    category: t.category,
    targetRadUnwrapped: t.targetRadUnwrapped,
    explanation: t.explanation,
    choices: generateCoordinateChoices(stop),
  };
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const NEGATIVE_AND_COTERMINAL_POOL: OrderTemplate[] = [
  {
    stopId: '11pi/6',
    promptLabel: '-π/6',
    category: 'Negative',
    targetRadUnwrapped: -Math.PI / 6,
    explanation: '-π/6 rotates 30° clockwise, coterminal with 11π/6 in Q IV.',
  },
  {
    stopId: '7pi/4',
    promptLabel: '-π/4',
    category: 'Negative',
    targetRadUnwrapped: -Math.PI / 4,
    explanation: '-π/4 rotates 45° clockwise, coterminal with 7π/4 in Q IV.',
  },
  {
    stopId: '4pi/3',
    promptLabel: '-2π/3',
    category: 'Negative',
    targetRadUnwrapped: (-2 * Math.PI) / 3,
    explanation: '-2π/3 rotates 120° clockwise, landing at 4π/3 in Q III.',
  },
  {
    stopId: '7pi/6',
    promptLabel: '-150°',
    category: 'Negative',
    targetRadUnwrapped: (-5 * Math.PI) / 6,
    explanation: '-150° + 360° = 210° (7π/6) in Q III.',
  },
  {
    stopId: '5pi/4',
    promptLabel: '-3π/4',
    category: 'Negative',
    targetRadUnwrapped: (-3 * Math.PI) / 4,
    explanation: '-3π/4 rotates 135° clockwise, coterminal with 5π/4 in Q III.',
  },
  {
    stopId: 'pi/6',
    promptLabel: '13π/6',
    category: 'Coterminal',
    targetRadUnwrapped: (13 * Math.PI) / 6,
    explanation: '13π/6 = 2π + π/6, one full turn past π/6 in Q I.',
  },
  {
    stopId: 'pi/4',
    promptLabel: '9π/4',
    category: 'Coterminal',
    targetRadUnwrapped: (9 * Math.PI) / 4,
    explanation: '9π/4 = 2π + π/4, coterminal with π/4 (45°) in Q I.',
  },
  {
    stopId: 'pi/3',
    promptLabel: '420°',
    category: 'Coterminal',
    targetRadUnwrapped: (7 * Math.PI) / 3,
    explanation: '420° - 360° = 60° (π/3) in Q I.',
  },
  {
    stopId: '5pi/6',
    promptLabel: '-7π/6',
    category: 'Negative',
    targetRadUnwrapped: (-7 * Math.PI) / 6,
    explanation: '-7π/6 + 2π = 5π/6 (150°) in Q II.',
  },
  {
    stopId: '3pi/2',
    promptLabel: '-π/2',
    category: 'Negative',
    targetRadUnwrapped: -Math.PI / 2,
    explanation: '-π/2 rotates 90° clockwise to the negative y-axis (3π/2).',
  },
];

export function generateShiftOrders(shiftNumber: number): PassengerOrder[] {
  if (shiftNumber === 1) {
    // Shift 1: First Quadrant & Key Axes (Warmup)
    const ids = ['pi/6', 'pi/4', 'pi/3', 'pi/2', '2pi/3', 'pi'];
    return ids.map((id) => {
      const s = STOP_BY_ID.get(id)!;
      return makeOrder({
        stopId: id,
        promptLabel: s.radLabel,
        category: 'Radians',
        targetRadUnwrapped: s.rad,
        explanation: `${s.radLabel} (${s.degLabel}) lands at ${s.coordLabel}.`,
      });
    });
  }

  if (shiftNumber === 2) {
    // Shift 2: All Four Quadrants in Radians
    const pool = shuffle(['5pi/6', '3pi/4', '7pi/6', '5pi/4', '4pi/3', '3pi/2', '5pi/3', '7pi/4', '11pi/6']).slice(0, 6);
    return pool.map((id) => {
      const s = STOP_BY_ID.get(id)!;
      return makeOrder({
        stopId: id,
        promptLabel: s.radLabel,
        category: 'Radians',
        targetRadUnwrapped: s.rad,
        explanation: `${s.radLabel} (${s.degLabel}) has coordinates ${s.coordLabel}.`,
      });
    });
  }

  if (shiftNumber === 3) {
    // Shift 3: Degrees & Quadrant Signs
    const pool = shuffle(['pi/6', '2pi/3', '3pi/4', '5pi/6', '7pi/6', '5pi/4', '4pi/3', '5pi/3', '7pi/4', '11pi/6']).slice(0, 6);
    return pool.map((id) => {
      const s = STOP_BY_ID.get(id)!;
      return makeOrder({
        stopId: id,
        promptLabel: s.degLabel,
        category: 'Degrees',
        targetRadUnwrapped: s.rad,
        explanation: `${s.degLabel} (${s.radLabel}) lands at ${s.coordLabel}.`,
      });
    });
  }

  if (shiftNumber === 4) {
    // Shift 4: Negative & Coterminal Mastery
    return shuffle(NEGATIVE_AND_COTERMINAL_POOL).slice(0, 6).map(makeOrder);
  }

  // Shift 5+: Endless Twilight Express (mixed radians, degrees, negative, coterminal)
  const mixed: PassengerOrder[] = [];
  const negs = shuffle(NEGATIVE_AND_COTERMINAL_POOL).slice(0, 3).map(makeOrder);
  const rads = shuffle(UNIT_CIRCLE_STOPS).slice(0, 3).map((s, idx) =>
    makeOrder({
      stopId: s.id,
      promptLabel: idx === 0 ? s.degLabel : s.radLabel,
      category: idx === 0 ? 'Degrees' : 'Radians',
      targetRadUnwrapped: s.rad,
      explanation: `${s.radLabel} (${s.degLabel}) lands at ${s.coordLabel}.`,
    })
  );
  mixed.push(...negs, ...rads);
  return shuffle(mixed);
}
