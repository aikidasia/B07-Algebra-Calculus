export type SolidType = 'prism' | 'cylinder' | 'cone';
export type LabPhase = 'wind' | 'pour' | 'audit' | 'certified';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SolidSpec {
  id: SolidType;
  name: string;
  baseArea: number;          // m^2
  perpHeight: number;        // m (visual height scaled from this)
  volumeFactor: number;      // 1 for prism/cylinder, 1/3 for cone
  formulaLabel: string;
  concreteDensity: number;   // metric tons per m^3
  windTargetDeg: number;     // target shear angle in degrees to deflect gale wind
  windToleranceDeg: number;  // +/- acceptable band
}

export interface AuditChoice {
  id: string;
  label: string;
  kind: 'correct' | 'slant_trap' | 'factor_trap';
  weightTons: number;
  explanation: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  solid: SolidType;
  phase: LabPhase;
  shearDeg: number;
  targetDeg: number;
  windStress: number;        // 0..1
  windLocked: boolean;
  liquidLevel: number;       // 0..1
  pourCompleted: boolean;
  completedSolids: SolidType[];
  overloadFlash: number;     // 0..1
  player: {
    x: number;
    y: number;
    z: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setSolid(solid: SolidType): void;
  setShear(deg: number): void;
  triggerPour(): void;
  openAudit(): void;
  submitAudit(choiceKind: AuditChoice['kind']): void;
  startLab(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
