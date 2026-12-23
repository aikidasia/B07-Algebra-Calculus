export type EndHeight = 'high' | 'low';

export interface RootTerm {
  id: number;
  x: number;          // integer or half-step in [-4, 4]
  multiplicity: 1 | 2; // 1 = odd (crosses ground), 2 = even (bounces off ground/pad)
}

export interface CheckpointSpec {
  id: string;
  x: number;
  /** Target normalized height in [-0.85, 0.85]; positive = above ground, negative = below ground */
  y: number;
  /** Optional vertical oscillation amplitude for moving terrain levels */
  moveAmpY?: number;
  /** Optional horizontal oscillation amplitude */
  moveAmpX?: number;
  /** Oscillation speed in rad/s */
  moveSpeed?: number;
  movePhase?: number;
}

export interface SafetyPadSpec {
  id: string;
  x: number;
  /** 'above' means coaster must bounce off the top of the pad (y >= 0 near pad) */
  side: 'above' | 'below';
}

export interface CrossGateSpec {
  id: string;
  x: number;
  /** Optional expected crossing direction: 'down' (+ to -) or 'up' (- to +) */
  direction?: 'down' | 'up';
}

export interface LevelSpec {
  id: number;
  name: string;
  subtitle: string;
  goalText: string;
  leftEnd: EndHeight;
  rightEnd: EndHeight;
  checkpoints: CheckpointSpec[];
  safetyPads: SafetyPadSpec[];
  crossGates: CrossGateSpec[];
  initialSign: 1 | -1;
  initialRoots: Array<{ x: number; multiplicity: 1 | 2 }>;
  maxRoots: number;
  hasMovingTerrain?: boolean;
  solutionHint: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  clearedLevels: number[];
  score: number;
  currentLevelIndex: number;
}

export interface RunOutcome {
  passed: boolean;
  reason: string;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  mode: 'title' | 'edit' | 'riding' | 'rewinding' | 'approved';
  levelIndex: number;
  levelName: string;
  score: number;
  lives: number;
  leadSign: 1 | -1;
  roots: Array<{ x: number; multiplicity: 1 | 2 }>;
  equation: string;
  clearedCount: number;
  player: {
    x: number;
    y: number;
    coasterX: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  launchCoaster(): void;
  selectLevel(index: number): void;
  setTrack(leadSign: 1 | -1, roots: Array<{ x: number; multiplicity: 1 | 2 }>): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
