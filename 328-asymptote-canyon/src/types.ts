export type GameScreen = 'title' | 'playing' | 'gameover';
export type PlayPhase = 'title' | 'scan' | 'fly' | 'rewinding' | 'sector_clear' | 'gameover' | 'victory';

export interface VerticalAsymptoteDef {
  x: number;
  /** Which side of the canyon the safe bypass rift sits on */
  gapSide: 'top' | 'bottom';
  /** Center Y of the bypass rift in math coordinates */
  gapCenterY: number;
  /** Half-height of the bypass rift in math coordinates */
  gapHalfHeight: number;
  label: string;
}

export interface HolePortalDef {
  x: number;
  y: number;
  /** Downstream x coordinate the shortcut tunnel warps the skiff to */
  warpToX: number;
  label: string;
}

export interface HorizontalAsymptoteDef {
  y: number | null;
  label: string;
  degreeRule: string;
}

export interface ScanQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  revealType: 'singularities' | 'horizontal';
}

export interface RationalSector {
  id: number;
  name: string;
  subtitle: string;
  numDisplay: string;
  denDisplay: string;
  numFactored: string;
  denFactored: string;
  /** Evaluates the rational function y = f(x) */
  evalFn: (x: number) => number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  verticalAsymptotes: VerticalAsymptoteDef[];
  holes: HolePortalDef[];
  horizontalAsymptote: HorizontalAsymptoteDef;
  scanQuestions: ScanQuestion[];
}

export interface PlayerSnapshot {
  x: number;
  y: number;
  vy: number;
  speedMultiplier: number;
  inWarp: boolean;
  boosting: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: PlayPhase;
  score: number;
  highScore: number;
  lives: number;
  sectorIndex: number;
  sectorCount: number;
  progress: number;
  nearMissCount: number;
  holeWarpCount: number;
  scanBonuses: number;
  player: PlayerSnapshot;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  highestSector: number;
  muted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  skipScan(): void;
  answerScan(optionIndex: number): boolean;
  nextSector(): void;
  restartRun(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
