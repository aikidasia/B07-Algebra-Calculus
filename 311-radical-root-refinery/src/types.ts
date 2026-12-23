export type GameScreen = 'title' | 'playing' | 'gameover';

export type AbilityId = 'pulse' | 'freeze' | 'shield';

export interface CrystalData {
  id: number;
  chamberIndex: number;
  coeff: number;
  radicand: number;
  core: number;
  largestSquare: number;
  simplified: boolean;
  unstableAge: number;
}

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  wave: number;
  combo: number;
  stability: number;
  surgeProgress: number;
  surgeActive: boolean;
  stabilizedCount: number;
  energy: number; // 0..300 (each 100 = 1 charge)
  freezeRemaining: number;
  shieldRemaining: number;
  selectedCrystalId: number | null;
  selectedLabel: string | null;
  selectedSimplified: boolean;
  activeCrystals: number;
  lives: number;
  player: {
    stability: number;
    energy: number;
    wave: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  applyFactor(square: number, crystalId?: number): boolean;
  triggerAbility(ability: AbilityId): boolean;
  getCrystals(): CrystalData[];
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
