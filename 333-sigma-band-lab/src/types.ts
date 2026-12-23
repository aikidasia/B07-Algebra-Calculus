export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameMode = 'calibration' | 'zscore' | 'liveline';
export type MachineStatus = 'ONLINE' | 'WARNING' | 'SHUTDOWN';
export type SigmaBand = 0 | 1 | 2 | 3; // 0 = all bands visible, 1 = ±1σ (68%), 2 = ±2σ (95%), 3 = ±3σ (99.7%)

export type CalibrationKind = 'curve_fit' | 'empirical_band';

export interface CalibrationChallenge {
  id: number;
  kind: CalibrationKind;
  machineName: string;
  prompt: string;
  formulaHint: string;
  targetMu: number;
  targetSigma: number;
  targetBand?: 1 | 2 | 3;
  intervalLow?: number;
  intervalHigh?: number;
}

export type ZScoreQuestionKind = 'more_extreme' | 'closer_to_spec' | 'compute_z';

export interface MachineCandidate {
  name: string;
  mu: number;
  sigma: number;
  x: number;
  z: number;
}

export interface ZScoreChoice {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface ZScoreChallenge {
  id: number;
  kind: ZScoreQuestionKind;
  prompt: string;
  formulaHint: string;
  machineA: MachineCandidate;
  machineB: MachineCandidate;
  choices: ZScoreChoice[];
  explanation: string;
  revealed: boolean;
}

export type PartSeverity = 'pass' | 'warn' | 'crit';

export interface LivePart {
  id: number;
  x: number;
  z: number;
  severity: PartSeverity;
  age: number;
  timeLimit: number;
  classified: boolean;
  classificationResult?: 'correct' | 'wrong' | 'missed';
}

export interface HistoricalDot {
  x: number;
  z: number;
  severity: PartSeverity;
  alpha: number;
}

export interface FlashEffect {
  color: 'emerald' | 'amber' | 'crimson';
  intensity: number; // 0..1
}

export interface LabState {
  screen: GameScreen;
  mode: GameMode;
  status: MachineStatus;
  score: number;
  highScore: number;
  streak: number;
  lives: number;
  maxLives: number;
  mu: number;
  sigma: number;
  activeBand: SigmaBand;
  calibration: CalibrationChallenge | null;
  zscore: ZScoreChallenge | null;
  livePart: LivePart | null;
  liveBatchCount: number;
  liveHistory: HistoricalDot[];
  shutdownTargetMu: number;
  shutdownTargetSigma: number;
  flash: FlashEffect;
  time: number;
  paused: boolean;
  player: {
    mu: number;
    sigma: number;
    activeBand: SigmaBand;
    status: MachineStatus;
  };
}

export interface GameHandle {
  state: LabState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMode(mode: GameMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
