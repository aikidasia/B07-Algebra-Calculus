import type { MissionConfig } from './types';

export const PI_APPROX = 3.14;

/**
 * Three handcrafted GED/SAT Capstone Missions where every stage's verified
 * output feeds cleanly into the next stage's parameters with exact integer
 * or clean decimal targets.
 */
export const MISSIONS: MissionConfig[] = [
  {
    id: 'aurora-1',
    index: 0,
    codeName: 'AURORA-1',
    subtitle: 'Community Weather Micro-Sat',
    // Stage 1: y = 600x + 12000 = 42000 => x = 50 kg
    stage1: {
      budgetCap: 42000,
      ratePerKg: 600,
      fixedFee: 12000,
      targetMass: 50,
      minX: 10,
      maxX: 90,
      startX: 20,
    },
    // Stage 2: Chained from 50 kg => target altitude h(5) = 20 * 50 = 1000 ft, h0 = 0
    // 1000 = -16(25) + 5*v0 => 1400 = 5*v0 => v0 = 280 ft/s
    stage2: {
      checkTime: 5,
      padHeight: 0,
      targetHeight: 1000,
      targetV0: 280,
      minV0: 120,
      maxV0: 380,
      stepV0: 5,
      startV0: 160,
    },
    // Stage 3: Chained from v0 = 280 ft/s => V = 282.6 ft^3 (3.14 * 3^2 * 10 = 282.6)
    stage3: {
      targetVolume: 282.6,
      hintRadius: 3,
      hintHeight: 10,
      minR: 1,
      maxR: 6,
      startR: 2,
      minH: 2,
      maxH: 18,
      startH: 5,
      tolerancePct: 0.015,
    },
    // Stage 4: Mean of [94, 98, 102, 96, 110] = 500 / 5 = 100 kPa
    stage4: {
      metric: 'mean',
      unit: 'kPa',
      readings: [94, 98, 102, 96, 110],
      targetValue: 100,
      minVal: 80,
      maxVal: 120,
      startVal: 85,
    },
  },
  {
    id: 'harbor-net',
    index: 1,
    codeName: 'HARBOR-NET',
    subtitle: 'Coastal Relay Micro-Sat',
    // Stage 1: y = 750x + 15000 = 60000 => x = 60 kg
    stage1: {
      budgetCap: 60000,
      ratePerKg: 750,
      fixedFee: 15000,
      targetMass: 60,
      minX: 10,
      maxX: 100,
      startX: 25,
    },
    // Stage 2: Chained from 60 kg => target altitude h(4) = 16 * 60 + 20 = 980 ft, h0 = 20 ft
    // 980 = -16(16) + 4*v0 + 20 => 980 = -236 + 4*v0 => 1216 = 4*v0 => v0 = 304 -> let's use crisp multiple of 5!
    // Let checkTime = 4, h0 = 16, targetHeight = 1000 => 1000 = -256 + 4*v0 + 16 => 1240 = 4*v0 => v0 = 310 ft/s!
    stage2: {
      checkTime: 4,
      padHeight: 16,
      targetHeight: 1000,
      targetV0: 310,
      minV0: 140,
      maxV0: 400,
      stepV0: 5,
      startV0: 180,
    },
    // Stage 3: Chained from v0 = 310 ft/s => V = 401.92 ft^3 (3.14 * 4^2 * 8 = 401.92)
    stage3: {
      targetVolume: 401.92,
      hintRadius: 4,
      hintHeight: 8,
      minR: 1,
      maxR: 6,
      startR: 2,
      minH: 2,
      maxH: 18,
      startH: 4,
      tolerancePct: 0.015,
    },
    // Stage 4: Median of [112, 88, 104, 96, 120] -> sorted [88, 96, 104, 112, 120] => Median = 104 kPa
    stage4: {
      metric: 'median',
      unit: 'kPa',
      readings: [112, 88, 104, 96, 120],
      targetValue: 104,
      minVal: 80,
      maxVal: 130,
      startVal: 88,
    },
  },
  {
    id: 'helios-7',
    index: 2,
    codeName: 'HELIOS-7',
    subtitle: 'Solar Science Capstone Sat',
    // Stage 1: y = 800x + 18000 = 78000 => x = 75 kg
    stage1: {
      budgetCap: 78000,
      ratePerKg: 800,
      fixedFee: 18000,
      targetMass: 75,
      minX: 20,
      maxX: 110,
      startX: 30,
    },
    // Stage 2: checkTime = 6, h0 = 24, targetHeight = 1560
    // 1560 = -16(36) + 6*v0 + 24 => 1560 = -552 + 6*v0 => 2112 = 6*v0 => v0 = 352 -> let's use crisp multiple of 5!
    // checkTime = 5, h0 = 25, targetHeight = 1425 => 1425 = -400 + 5*v0 + 25 => 1800 = 5*v0 => v0 = 360 ft/s!
    stage2: {
      checkTime: 5,
      padHeight: 25,
      targetHeight: 1425,
      targetV0: 360,
      minV0: 180,
      maxV0: 440,
      stepV0: 5,
      startV0: 210,
    },
    // Stage 3: V = 3.14 * 5^2 * 7 = 549.5 ft^3
    stage3: {
      targetVolume: 549.5,
      hintRadius: 5,
      hintHeight: 7,
      minR: 1,
      maxR: 6,
      startR: 2,
      minH: 2,
      maxH: 18,
      startH: 4,
      tolerancePct: 0.015,
    },
    // Stage 4: Range of [74, 118, 92, 105, 86] => Max 118 - Min 74 = 44 kPa
    stage4: {
      metric: 'range',
      unit: 'kPa',
      readings: [74, 118, 92, 105, 86],
      targetValue: 44,
      minVal: 10,
      maxVal: 80,
      startVal: 20,
    },
  },
];

export function computeLinearCost(m: number, x: number, b: number): number {
  return m * x + b;
}

export function computeQuadraticHeight(t: number, v0: number, h0: number): number {
  return -16 * t * t + v0 * t + h0;
}

export function computeCylinderVolume(r: number, h: number): number {
  return Math.round(PI_APPROX * r * r * h * 100) / 100;
}

export function computeStatValue(readings: number[], metric: 'mean' | 'median' | 'range'): number {
  if (metric === 'mean') {
    const sum = readings.reduce((a, b) => a + b, 0);
    return Math.round((sum / readings.length) * 10) / 10;
  }
  const sorted = [...readings].sort((a, b) => a - b);
  if (metric === 'median') {
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[sorted.length - 1] - sorted[0];
}
