export type SimilarityTheorem = 'AA' | 'SAS' | 'SSS';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type SurveyStep = 'verify' | 'proportion' | 'solve' | 'complete';

export interface SideTile {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  unit: string;
  triangle: 'ref' | 'target';
  role: 'vertical' | 'horizontal' | 'diagonal';
}

export interface StageConfig {
  id: 'pagoda' | 'canyon' | 'lighthouse';
  index: number;
  name: string;
  subtitle: string;
  methodBadge: string;
  bgKey: string;
  landmarkKey: string;
  usesMirror: boolean;
  theorem: SimilarityTheorem;
  theoremPrompt: string;
  theoremExplanation: string;
  theoremHints: Record<SimilarityTheorem, string>;
  unknownName: string;
  unknownVar: string;
  unit: string;
  answer: number;
  tiles: SideTile[];
  /**
   * Valid [slot0, slot1, slot2] tile-ID triples for:
   *   unknown / slot0 = slot1 / slot2
   */
  validProportions: [string, string, string][];
  /**
   * Inverted ratio triples that trigger the absurdly tiny or skyscraper-tall gag:
   *   { triple, gag: 'tiny' | 'giant', impliedValue, message }
   */
  invertedGags: {
    triple: [string, string, string];
    gag: 'tiny' | 'giant';
    impliedValue: number;
    message: string;
  }[];
  solveHint: string;
  stampText: string;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  completedRuns: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  stageIndex: number;
  stageId: string;
  step: SurveyStep;
  crackLevel: number;
  quakeActive: boolean;
  monumentScale: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectTheorem(theorem: SimilarityTheorem): void;
  submitProportion(slots: [string, string, string]): void;
  submitAnswer(value: number): void;
  nextStage(): void;
  recalibrate(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
