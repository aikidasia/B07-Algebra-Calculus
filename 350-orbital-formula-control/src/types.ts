export type StageId = 0 | 1 | 2 | 3;

export type StageStatus = 'locked' | 'active' | 'verified';

export type StatMetric = 'mean' | 'median' | 'range';

export interface LinearStageConfig {
  budgetCap: number;     // y target ($)
  ratePerKg: number;     // m ($/kg)
  fixedFee: number;      // b ($)
  targetMass: number;    // exact x = (y - b) / m
  minX: number;
  maxX: number;
  startX: number;
}

export interface QuadraticStageConfig {
  checkTime: number;     // t (s)
  padHeight: number;     // h0 (ft)
  targetHeight: number;  // h(t) (ft) — chained from mass
  targetV0: number;      // exact v0 (ft/s)
  minV0: number;
  maxV0: number;
  stepV0: number;
  startV0: number;
}

export interface CylinderStageConfig {
  targetVolume: number;  // V_req = 3.14 * r^2 * h (ft^3) — chained from v0
  hintRadius: number;    // canonical integer radius
  hintHeight: number;    // canonical integer height
  minR: number;
  maxR: number;
  startR: number;
  minH: number;
  maxH: number;
  startH: number;
  tolerancePct: number;  // e.g. 0.015 (1.5%)
}

export interface StatsStageConfig {
  metric: StatMetric;
  unit: string;
  readings: number[];
  targetValue: number;
  minVal: number;
  maxVal: number;
  startVal: number;
}

export interface MissionConfig {
  id: string;
  index: number;
  codeName: string;
  subtitle: string;
  stage1: LinearStageConfig;
  stage2: QuadraticStageConfig;
  stage3: CylinderStageConfig;
  stage4: StatsStageConfig;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  missionsCleared: number;
  currentMissionIndex: number;
}

export interface GameRuntimeState {
  screen: 'title' | 'playing' | 'launching' | 'gameover';
  missionIndex: number;
  missionCode: string;
  activeStage: StageId;
  stageStatus: [StageStatus, StageStatus, StageStatus, StageStatus];
  score: number;
  highScore: number;
  lives: number;
  attempts: number;
  errors: number;
  drawerOpen: boolean;
  launchProgress: number;
  player: {
    x: number;
    v0: number;
    r: number;
    h: number;
    stat: number;
  };
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  toggleDrawer(force?: boolean): void;
  verifyStage(stage: StageId): boolean;
  setSliderValue(stage: StageId, key: 'x' | 'v0' | 'r' | 'h' | 'stat', value: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
