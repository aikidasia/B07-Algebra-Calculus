export type ScreenState = 'title' | 'playing' | 'perk' | 'gameover' | 'victory';

export type VaultMode = 'plugin' | 'backsolve';

export type ChoiceId = 'A' | 'B' | 'C' | 'D';

export interface VariableSpec {
  name: 'x' | 'y';
  quickValues: number[];
  defaultValue: number;
}

export interface CandidateSpec {
  id: ChoiceId;
  /** Human-readable algebraic formula (Plug-In) or numeric choice (Backsolve) */
  label: string;
  /** Highlighted conflicting term snippet shown when Precision Boost activates */
  conflictTerm: string;
  /** Numeric value (used in Backsolve mode) */
  numericValue?: number;
  /** Evaluator for Plug-In mode; returns null when undefined (e.g. division by zero) */
  evalFn?: (vars: { x: number; y: number }) => number | null;
}

export interface VaultSpec {
  id: string;
  code: string;
  title: string;
  mode: VaultMode;
  difficulty: 1 | 2 | 3;
  /** Target expression (Plug-In) or equation string (Backsolve) */
  targetLabel: string;
  /** Subtitle / SAT-ACT strategy hint */
  strategyTag: string;
  /** Variables used in Plug-In mode */
  variables: VariableSpec[];
  /** Target evaluator in Plug-In mode */
  evalTarget?: (vars: { x: number; y: number }) => number | null;
  /** Backsolve LHS & RHS evaluators (given x = candidate numericValue) */
  evalLhs?: (x: number) => number | null;
  evalRhs?: (x: number) => number | null;
  /** Explicit trap input values (e.g. 0, 1, or denominator roots) */
  trapValues: number[];
  /** Explanation when Precision Boost is triggered */
  precisionHint: string;
  /** Highlighted term in target expression during Precision Boost */
  targetConflictTerm: string;
  /** Recommended smart number(s) shown by Precision Boost */
  recommendedTest: { x: number; y?: number };
  /** Correct answer choice */
  correctId: ChoiceId;
  /** 4 candidate choices */
  candidates: CandidateSpec[];
  /** Time bonus seconds awarded on unlock */
  timeBonus: number;
}

export type CandidateStatus =
  | 'untested'
  | 'match'
  | 'false_tie'
  | 'eliminated'
  | 'undefined';

export interface CandidateEvalResult {
  id: ChoiceId;
  value: number | null;
  rhsValue?: number | null;
  delta: number | null;
  status: CandidateStatus;
  directionHint?: 'too_low' | 'too_high' | 'exact';
}

export interface TestLogEntry {
  inputLabel: string;
  targetOutput: number | null;
  matches: ChoiceId[];
  wasTrap: boolean;
  wasUndefined: boolean;
}

export type PerkId = 'stabilizer' | 'capacitor' | 'battery';

export interface PerkState {
  stabilizer: number; // ranks of Voltage Stabilizer
  capacitor: number;  // ranks of Surge Capacitor
  battery: number;    // ranks of Backup Battery
}

export interface SaveData {
  highScore: number;
  bestVaults: number;
  totalVaultsCracked: number;
  muted: boolean;
}

export interface GameRuntimeState {
  screen: ScreenState;
  score: number;
  lives: number;
  vaultIndex: number;
  totalVaults: number;
  timeRemaining: number;
  maxTime: number;
  charges: number;
  maxCharges: number;
  reserveCharges: number;
  surgeVoltage: number;      // 0..100; at 100 drains 1 working charge
  capacitorEnergy: number;   // 0..100; at 100 Power-Check ready
  precisionBoostActive: boolean;
  hasTie: boolean;
  trapsTriggered: number;
  trapsDodged: number;
  smartTestsCount: number;
  streak: number;
  perks: PerkState;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startHeist(): void;
  injectTest(x: number, y?: number): void;
  testBacksolveChoice(id: ChoiceId): void;
  commitChoice(id: ChoiceId): void;
  activatePrecisionBoost(): void;
  activatePowerCheck(): void;
  selectPerk(perk: PerkId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
