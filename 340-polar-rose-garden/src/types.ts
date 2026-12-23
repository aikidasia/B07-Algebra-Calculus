export type CurveFamily = 'rose' | 'limacon';
export type TrigFunc = 'cos' | 'sin';

export interface PolarEquation {
  family: CurveFamily;
  trig: TrigFunc;
  a: number;
  n: number;
  b: number;
}

export interface CalibrationOption {
  label: string;
  r: number;
  thetaDeg: number;
  isCorrect: boolean;
}

export interface CalibrationChallenge {
  x: number;
  y: number;
  targetR: number;
  targetThetaDeg: number;
  hint: string;
  options: CalibrationOption[];
}

export interface WindConfig {
  /** Base wind speed in polar grid units per second (0 = calm) */
  baseStrength: number;
  /** Gust peak strength in polar grid units per second */
  gustStrength: number;
  /** Initial wind direction in degrees (math convention: 0 = right, 90 = up) */
  baseAngleDeg: number;
  /** Degrees per second the wind gently shifts */
  angleDriftDegPerSec: number;
  /** Full cycle duration in seconds between gusts */
  gustCycleSec: number;
  /** Fraction of cycle that is actively gusting (0..1) */
  gustDuty: number;
}

export interface GardenLevel {
  id: number;
  name: string;
  subtitle: string;
  targetEquation: PolarEquation;
  initialEquation: PolarEquation;
  allowLimacon: boolean;
  allowTrigSwitch: boolean;
  parTimeSec: number;
  wind: WindConfig;
  calibration?: CalibrationChallenge;
  discoveryNote: string;
  flowerSpriteKeys: string[];
}

export interface LevelProgress {
  stars: number;
  bestEfficiency: number;
  bestTimeSec: number;
}

export interface SaveData {
  schemaVersion: number;
  currentLevelIndex: number;
  totalScore: number;
  levels: Record<number, LevelProgress>;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  levelIndex: number;
  levelName: string;
  bloomPercent: number;
  efficiencyPercent: number;
  spraying: boolean;
  calibrated: boolean;
  starsEarned: number;
  equation: PolarEquation;
  player: {
    thetaRad: number;
    armRadius: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectLevel(index: number): void;
  setParams(partial: Partial<PolarEquation>): void;
  startIrrigation(): void;
  resetGarden(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
