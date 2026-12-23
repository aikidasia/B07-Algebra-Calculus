export type ParamKey = 'A' | 'B' | 'C' | 'D';

export interface WaveParams {
  /** Amplitude (0.5 to 3.5) */
  A: number;
  /** Angular frequency B = 2*pi / T (0.5 to 3.0) */
  B: number;
  /** Phase shift C in radians (-3.14 to 3.14) */
  C: number;
  /** Vertical midline D (-2.0 to 2.0) */
  D: number;
}

export interface ParamSpec {
  key: ParamKey;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  step: number;
  fineStep: number;
  unit: string;
  keysUp: string[];
  keysDown: string[];
  keyHint: string;
}

export interface StageConfig {
  id: number;
  name: string;
  subtitle: string;
  category: 'TIDE' | 'HARMONIC' | 'STORM';
  target: WaveParams;
  initial: WaveParams;
  energyRewardMW: number;
  hasStormSurge: boolean;
  /** Seconds between storm surges when active */
  surgeIntervalSec?: number;
  /** Seconds allowed to stabilize a storm surge before a breaker trips */
  surgeTimeLimitSec?: number;
  /** Surge delta applied to target wave when a rogue swell strikes */
  surgeDelta?: Partial<WaveParams>;
}

export type GameScreen = 'title' | 'playing' | 'stage_clear' | 'victory' | 'gameover';

export interface ParamLockStatus {
  A: 'locked' | 'close' | 'off';
  B: 'locked' | 'close' | 'off';
  C: 'locked' | 'close' | 'off';
  D: 'locked' | 'close' | 'off';
}

export interface StormState {
  enabled: boolean;
  /** Countdown to next surge when calm */
  cooldown: number;
  /** 'calm' | 'warning' | 'active' */
  phase: 'calm' | 'warning' | 'active';
  /** Warning timer (2.5s before impact) */
  warningTimer: number;
  /** Time remaining to stabilize during active surge */
  timeRemaining: number;
  /** Max time for active surge */
  timeLimit: number;
  /** Visual shake/distortion intensity 0..1 */
  intensity: number;
  /** Number of surges survived in current stage */
  surgesStabilized: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  stageIndex: number;
  stageName: string;
  energyMW: number;
  targetEnergyMW: number;
  matchPercent: number;
  lockProgress: number;
  isLocked: boolean;
  stormPhase: StormState['phase'];
  player: WaveParams;
  target: WaveParams;
  muted: boolean;
  toneEnabled: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setParam(key: ParamKey, value: number): void;
  startGame(): void;
  loadStage(index: number): void;
  triggerStormNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
