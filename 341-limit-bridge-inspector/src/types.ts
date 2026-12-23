export type DiscontinuityType =
  | 'continuous'
  | 'removable'
  | 'jump'
  | 'infinite'
  | 'oscillating';

export type LimitChoice = string; // numeric string like "6", "0.5", or "DNE"

export interface AlgebraOption {
  id: string;
  label: string;
  simplified: string;
  isCorrect: boolean;
  feedback: string;
}

export interface AlgebraToolConfig {
  prompt: string;
  indeterminateLabel: string;
  options: AlgebraOption[];
  solvedNote: string;
}

export interface BridgeLevel {
  id: number;
  sectorCode: string;
  title: string;
  subtitle: string;
  formulaDisplay: string;
  atCNote: string;
  c: number;
  evaluate: (x: number) => number;
  definedAtC: number | null;
  leftLimit: number | 'inf' | '-inf' | 'osc';
  rightLimit: number | 'inf' | '-inf' | 'osc';
  correctLimit: LimitChoice;
  limitOptions: LimitChoice[];
  correctType: DiscontinuityType;
  correctContinuous: boolean;
  hasAsymptote?: boolean;
  hasOscillation?: boolean;
  algebraTool?: AlgebraToolConfig;
  defaultView: {
    yCenter: number;
    xSpan: number;
    ySpan: number;
  };
  hint: string;
  successSummary: string;
}

export interface DroneReadout {
  x: number;
  y: number;
  valid: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'level_complete' | 'gameover';
  levelIndex: number;
  totalLevels: number;
  score: number;
  lives: number;
  streak: number;
  logDelta: number; // log10(|x - c|), from ~0.35 down to -5.0
  delta: number;
  zoomLevel: number;
  surgeActive: boolean;
  alarmActive: boolean;
  algebraSolved: boolean;
  leftDrone: DroneReadout;
  rightDrone: DroneReadout;
  player: {
    x: number;
    y: number;
    delta: number;
    zoom: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
  selectLevel: (index: number) => void;
  setApproach: (logDelta: number) => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
