import type {
  BoardValidation,
  DomainInterval,
  GapWarning,
  LevelConfig,
  ShortCircuitConflict,
  TariffRule,
} from './types';

export function evalRule(rule: TariffRule, x: number): number {
  return rule.m * x + rule.b;
}

export function pointInInterval(iv: DomainInterval, x: number): boolean {
  const afterStart = iv.leftClosed ? x >= iv.start : x > iv.start;
  const beforeEnd = iv.rightClosed ? x <= iv.end : x < iv.end;
  return afterStart && beforeEnd;
}

export function formatDomain(iv: {
  start: number;
  end: number;
  leftClosed: boolean;
  rightClosed: boolean;
}): string {
  const lOp = iv.leftClosed ? '≤' : '<';
  const rOp = iv.rightClosed ? '≤' : '<';
  return `${iv.start} ${lOp} x ${rOp} ${iv.end}`;
}

export function getRuleById(level: LevelConfig, ruleId: string | null): TariffRule | null {
  if (!ruleId) return null;
  return level.rules.find((r) => r.id === ruleId) ?? null;
}

export function evaluateTargetAt(level: LevelConfig, x: number): number {
  for (const spec of level.targetSpecs) {
    const afterStart = spec.leftClosed ? x >= spec.start : x > spec.start;
    const beforeEnd = spec.rightClosed ? x <= spec.end : x < spec.end;
    if (afterStart && beforeEnd) {
      const rule = getRuleById(level, spec.ruleId);
      if (rule) return evalRule(rule, x);
    }
  }
  return 0;
}

export function validateBoard(level: LevelConfig, intervals: DomainInterval[]): BoardValidation {
  const conflicts: ShortCircuitConflict[] = [];
  const gaps: GapWarning[] = [];

  for (let i = 0; i < intervals.length; i++) {
    for (let j = i + 1; j < intervals.length; j++) {
      const a = intervals[i];
      const b = intervals[j];

      // Interior overlap
      const overlapStart = Math.max(a.start, b.start);
      const overlapEnd = Math.min(a.end, b.end);
      if (overlapStart < overlapEnd) {
        conflicts.push({
          x: (overlapStart + overlapEnd) / 2,
          intervalIds: [a.id, b.id],
          reason: `Overlapping panels between x = ${overlapStart} and x = ${overlapEnd}`,
        });
      } else if (a.end === b.start && a.rightClosed && b.leftClosed) {
        conflicts.push({
          x: a.end,
          intervalIds: [a.id, b.id],
          reason: `Billing Short-Circuit at x = ${a.end}: both endpoints are closed (●)!`,
        });
      } else if (b.end === a.start && b.rightClosed && a.leftClosed) {
        conflicts.push({
          x: b.end,
          intervalIds: [a.id, b.id],
          reason: `Billing Short-Circuit at x = ${b.end}: both endpoints are closed (●)!`,
        });
      }
    }
  }

  // Check for unbilled gaps at shared interior boundaries where both adjacent endpoints are open
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  for (let i = 0; i < sorted.length - 1; i++) {
    const left = sorted[i];
    const right = sorted[i + 1];
    if (left.end === right.start && !left.rightClosed && !right.leftClosed) {
      gaps.push({
        x: left.end,
        reason: `Unbilled Gap at x = ${left.end}: both endpoints are open (○).`,
      });
    } else if (left.end < right.start) {
      gaps.push({
        x: (left.end + right.start) / 2,
        reason: `Unbilled Gap between x = ${left.end} and x = ${right.start}.`,
      });
    }
  }

  let unwiredCount = 0;
  let validIntervalCount = 0;
  for (const iv of intervals) {
    if (!iv.ruleId) {
      unwiredCount++;
    } else {
      const inConflict = conflicts.some((c) => c.intervalIds.includes(iv.id));
      if (!inConflict) validIntervalCount++;
    }
  }

  return {
    conflicts,
    gaps,
    unwiredCount,
    validIntervalCount,
    isClean: conflicts.length === 0 && gaps.length === 0 && unwiredCount === 0,
  };
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    code: 'SHIFT 01',
    title: 'Battery Surcharge Step',
    subtitle: 'Split the grid at 5 kWh and set open vs. closed rings cleanly.',
    xMax: 10,
    yMax: 25,
    xTickStep: 1,
    yTickStep: 5,
    rules: [
      { id: 'c10', type: 'constant', m: 0, b: 10, label: 'f(x) = 10', tag: 'STEP' },
      { id: 'c20', type: 'constant', m: 0, b: 20, label: 'f(x) = 20', tag: 'STEP' },
      { id: 'c15', type: 'constant', m: 0, b: 15, label: 'f(x) = 15', tag: 'STEP' },
    ],
    targetSpecs: [
      { start: 0, end: 5, leftClosed: true, rightClosed: false, ruleId: 'c10', description: 'Flat $10' },
      { start: 5, end: 10, leftClosed: true, rightClosed: true, ruleId: 'c20', description: 'Flat $20' },
    ],
    testMeters: [0, 3, 5, 8, 10],
    initialIntervals: [
      { start: 0, end: 5, leftClosed: true, rightClosed: true, ruleId: 'c10' },
      { start: 5, end: 10, leftClosed: true, rightClosed: true, ruleId: null },
    ],
  },
  {
    id: 2,
    code: 'SHIFT 02',
    title: 'Peak-Hour Step Ladder',
    subtitle: 'Wire a 3-tier step function with right-closed (a, b] brackets.',
    xMax: 12,
    yMax: 32,
    xTickStep: 2,
    yTickStep: 8,
    rules: [
      { id: 'c8', type: 'constant', m: 0, b: 8, label: 'f(x) = 8', tag: 'STEP' },
      { id: 'c16', type: 'constant', m: 0, b: 16, label: 'f(x) = 16', tag: 'STEP' },
      { id: 'c28', type: 'constant', m: 0, b: 28, label: 'f(x) = 28', tag: 'STEP' },
      { id: 'c20', type: 'constant', m: 0, b: 20, label: 'f(x) = 20', tag: 'STEP' },
    ],
    targetSpecs: [
      { start: 0, end: 4, leftClosed: true, rightClosed: true, ruleId: 'c8', description: 'Flat $8' },
      { start: 4, end: 8, leftClosed: false, rightClosed: true, ruleId: 'c16', description: 'Flat $16' },
      { start: 8, end: 12, leftClosed: false, rightClosed: true, ruleId: 'c28', description: 'Flat $28' },
    ],
    testMeters: [0, 4, 5, 8, 9, 12],
    initialIntervals: [
      { start: 0, end: 6, leftClosed: true, rightClosed: false, ruleId: null },
      { start: 6, end: 12, leftClosed: true, rightClosed: true, ruleId: null },
    ],
  },
  {
    id: 3,
    code: 'SHIFT 03',
    title: 'Base Tier + Linear Meter',
    subtitle: 'Pair a flat minimum surcharge with a linear per-kWh tariff.',
    xMax: 10,
    yMax: 25,
    xTickStep: 1,
    yTickStep: 5,
    rules: [
      { id: 'c10', type: 'constant', m: 0, b: 10, label: 'f(x) = 10', tag: 'STEP' },
      { id: 'l2x2', type: 'linear', m: 2, b: 2, label: 'f(x) = 2x + 2', tag: 'LINEAR' },
      { id: 'l2x', type: 'linear', m: 2, b: 0, label: 'f(x) = 2x', tag: 'LINEAR' },
      { id: 'c18', type: 'constant', m: 0, b: 18, label: 'f(x) = 18', tag: 'STEP' },
    ],
    targetSpecs: [
      { start: 0, end: 4, leftClosed: true, rightClosed: false, ruleId: 'c10', description: 'Flat $10' },
      { start: 4, end: 10, leftClosed: true, rightClosed: true, ruleId: 'l2x2', description: '$2/kWh + $2' },
    ],
    testMeters: [0, 3, 4, 7, 10],
    initialIntervals: [
      { start: 0, end: 10, leftClosed: true, rightClosed: true, ruleId: null },
    ],
  },
  {
    id: 4,
    code: 'SHIFT 04',
    title: 'Commercial Dual-Slope',
    subtitle: 'Two linear usage tiers capped by a flat industrial surcharge.',
    xMax: 15,
    yMax: 35,
    xTickStep: 1,
    yTickStep: 5,
    rules: [
      { id: 'l3x', type: 'linear', m: 3, b: 0, label: 'f(x) = 3x', tag: 'LINEAR' },
      { id: 'l2x5', type: 'linear', m: 2, b: 5, label: 'f(x) = 2x + 5', tag: 'LINEAR' },
      { id: 'c30', type: 'constant', m: 0, b: 30, label: 'f(x) = 30', tag: 'STEP' },
      { id: 'c25', type: 'constant', m: 0, b: 25, label: 'f(x) = 25', tag: 'STEP' },
    ],
    targetSpecs: [
      { start: 0, end: 5, leftClosed: true, rightClosed: false, ruleId: 'l3x', description: '$3/kWh' },
      { start: 5, end: 10, leftClosed: true, rightClosed: false, ruleId: 'l2x5', description: '$2/kWh + $5' },
      { start: 10, end: 15, leftClosed: true, rightClosed: true, ruleId: 'c30', description: 'Flat $30' },
    ],
    testMeters: [0, 4, 5, 8, 10, 14],
    initialIntervals: [
      { start: 0, end: 8, leftClosed: true, rightClosed: false, ruleId: null },
      { start: 8, end: 15, leftClosed: true, rightClosed: true, ruleId: null },
    ],
  },
  {
    id: 5,
    code: 'SHIFT 05',
    title: 'Open-Bridge Rebate Band',
    subtitle: 'Watch both ends of the middle (6, 12) interval carefully!',
    xMax: 16,
    yMax: 40,
    xTickStep: 2,
    yTickStep: 8,
    rules: [
      { id: 'l2x4', type: 'linear', m: 2, b: 4, label: 'f(x) = 2x + 4', tag: 'LINEAR' },
      { id: 'c20', type: 'constant', m: 0, b: 20, label: 'f(x) = 20', tag: 'STEP' },
      { id: 'l3xm10', type: 'linear', m: 3, b: -10, label: 'f(x) = 3x - 10', tag: 'LINEAR' },
      { id: 'l2x8', type: 'linear', m: 2, b: 8, label: 'f(x) = 2x + 8', tag: 'LINEAR' },
    ],
    targetSpecs: [
      { start: 0, end: 6, leftClosed: true, rightClosed: true, ruleId: 'l2x4', description: '$2/kWh + $4' },
      { start: 6, end: 12, leftClosed: false, rightClosed: false, ruleId: 'c20', description: 'Flat $20' },
      { start: 12, end: 16, leftClosed: true, rightClosed: true, ruleId: 'l3xm10', description: '$3/kWh - $10' },
    ],
    testMeters: [2, 6, 7, 11, 12, 16],
    initialIntervals: [
      { start: 0, end: 6, leftClosed: true, rightClosed: true, ruleId: null },
      { start: 6, end: 12, leftClosed: true, rightClosed: true, ruleId: null },
      { start: 12, end: 16, leftClosed: true, rightClosed: true, ruleId: null },
    ],
  },
  {
    id: 6,
    code: 'SHIFT 06',
    title: 'Master Smart-Grid Tariff',
    subtitle: 'Four alternating domain brackets across the full 20 kWh bus.',
    xMax: 20,
    yMax: 40,
    xTickStep: 2,
    yTickStep: 8,
    rules: [
      { id: 'c8', type: 'constant', m: 0, b: 8, label: 'f(x) = 8', tag: 'STEP' },
      { id: 'l2x', type: 'linear', m: 2, b: 0, label: 'f(x) = 2x', tag: 'LINEAR' },
      { id: 'lx14', type: 'linear', m: 1, b: 14, label: 'f(x) = x + 14', tag: 'LINEAR' },
      { id: 'c36', type: 'constant', m: 0, b: 36, label: 'f(x) = 36', tag: 'STEP' },
      { id: 'c24', type: 'constant', m: 0, b: 24, label: 'f(x) = 24', tag: 'STEP' },
    ],
    targetSpecs: [
      { start: 0, end: 5, leftClosed: true, rightClosed: false, ruleId: 'c8', description: 'Flat $8' },
      { start: 5, end: 10, leftClosed: true, rightClosed: true, ruleId: 'l2x', description: '$2/kWh' },
      { start: 10, end: 15, leftClosed: false, rightClosed: false, ruleId: 'lx14', description: '$1/kWh + $14' },
      { start: 15, end: 20, leftClosed: true, rightClosed: true, ruleId: 'c36', description: 'Flat $36' },
    ],
    testMeters: [0, 5, 10, 12, 15, 20],
    initialIntervals: [
      { start: 0, end: 10, leftClosed: true, rightClosed: false, ruleId: null },
      { start: 10, end: 20, leftClosed: true, rightClosed: true, ruleId: null },
    ],
  },
];
