export type ScreenState = 'title' | 'playing' | 'gameover';

export type StationMode = 'shift' | 'converter' | 'mixer' | 'solver';

export type ChallengeKind = 'converter' | 'mixer' | 'solver';

export interface ConverterChallenge {
  id: string;
  kind: 'converter';
  tier: 1 | 2 | 3;
  title: string;
  telemetryLabel: string;
  scaleReadout: string;
  baseLabel: string; // '10' | '2' | 'e' | '3' | '4' | '5'
  expLabel: string;
  argLabel: string;
  missingField: 'b' | 'y' | 'x';
  answer: number | 'e';
  answerDisplay: string;
  /** Ordered discrete stops for the brushed-aluminum fader */
  faderStops: Array<number | 'e'>;
  promptMode: 'exp-to-log' | 'log-to-exp';
  hint: string;
}

export type BusRouting = 'num' | 'den';

export interface MixerChannelSpec {
  id: string;
  symbol: string;
  label: string;
  targetCoeff: number; // Signed for expand (-3..4), non-negative magnitude (0..4) for condense
  targetRouting: BusRouting; // Used in condense mode ('num' = numerator/product, 'den' = denominator/quotient)
  initialCoeff: number;
  initialRouting: BusRouting;
}

export interface MixerChallenge {
  id: string;
  kind: 'mixer';
  tier: 1 | 2 | 3;
  title: string;
  mode: 'expand' | 'condense';
  lawTag: 'PRODUCT LAW' | 'QUOTIENT LAW' | 'POWER LAW' | 'COMBINED LAWS';
  baseDisplay: string; // '10' | '2' | 'e' | '3'
  targetHtml: string;
  instruction: string;
  channels: MixerChannelSpec[];
  hint: string;
}

export interface ExtraneousCandidate {
  id: string;
  value: number;
  display: string;
  isExtraneous: boolean;
  domainCheck: string;
}

export interface SolverChallenge {
  id: string;
  kind: 'solver';
  tier: 1 | 2 | 3;
  title: string;
  subType: 'extraneous' | 'direct';
  telemetryLabel: string;
  equationHtml: string;
  instruction: string;
  // For 'extraneous' subType:
  candidates?: ExtraneousCandidate[];
  // For 'direct' subType:
  answer?: number;
  faderStops?: number[];
  hint: string;
}

export type StudioChallenge = ConverterChallenge | MixerChallenge | SolverChallenge;

export interface SpikeOverride {
  base: string;
  resultDisplay: string;
  answer: number;
  promptHtml: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  shiftsCompleted: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  mode: StationMode;
  activeStation: ChallengeKind;
  shift: number;
  stageIndex: number;
  stageTotal: number;
  score: number;
  highScore: number;
  streak: number;
  lives: number;
  maxLives: number;
  spikeActive: boolean;
  challengeId: string;
  player: {
    calibratedCount: number;
    mistakes: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(mode?: StationMode): void;
  selectMode(mode: StationMode): void;
  triggerTestSpike?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
