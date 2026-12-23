export type SequenceKind = 'arithmetic' | 'geometric';
export type InspectLens = 'off' | 'diff' | 'ratio';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SequencePuzzle {
  id: number;
  title: string;
  kind: SequenceKind;
  a1: number;
  step: number; // d for arithmetic, r for geometric
  terms: [number, number, number, number];
  targetN: number;
  targetValue: number;
  a1Choices: number[];
  stepChoices: number[];
  stepIncrement: number;
  unit: string;
}

export interface ChimeUnlock {
  id: 'crystal' | 'celestial';
  name: string;
  unlockStreak: number;
  unlocked: boolean;
  enabled: boolean;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  solvedCount: number;
  unlockedChimeIds: Array<'crystal' | 'celestial'>;
}

export interface LoomStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  stage: number;
  streak: number;
  bestStreak: number;
  jams: number;
  solved: boolean;
  inspectLens: InspectLens;
  selectedKind: SequenceKind;
  selectedA1: number;
  selectedStep: number;
  unlockedChimes: string[];
  puzzle: {
    title: string;
    kind: SequenceKind;
    terms: number[];
    targetN: number;
    targetValue: number;
  };
  player: {
    x: number;
    y: number;
    composerLevel: number;
  };
}

export interface GameHandle {
  state: LoomStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  submitFormula(): void;
  nextPuzzle(): void;
  setFormula(kind: SequenceKind, a1: number, step: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
