export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';
export type EquationForm = 'standard' | 'general';

export interface CompletingSquareSteps {
  step1: string;
  step2: string;
  step3: string;
}

export interface CircleEquation {
  h: number;
  k: number;
  r: number;
  r2: number;
  D: number;
  E: number;
  F: number;
  form: EquationForm;
  standardHtml: string;
  standardPlain: string;
  generalHtml: string;
  generalPlain: string;
  steps: CompletingSquareSteps;
}

export interface Threat {
  id: number;
  cityName: string;
  equation: CircleEquation;
  /** Current storm expansion progress from 0 to 1 (breaches at 1) */
  progress: number;
  /** Seconds until storm reaches breach threshold */
  duration: number;
  /** Illumination boost [0..1] when swept by the rotating radar beam */
  illumination: number;
  /** Number of wrong attempts on this threat */
  attempts: number;
  /** Number of completing-the-square steps revealed (0..3) */
  decoderStep: number;
  /** If > 0, city power is blinking out after a breach/overload */
  blackoutTimer: number;
  /** Remaining scramble glitch timer in seconds */
  scrambleTimer: number;
}

export interface ShieldDome {
  id: number;
  cityName: string;
  h: number;
  k: number;
  r: number;
  /** Animates 0 -> 1 on deployment */
  deployAnim: number;
  /** Remaining visual lifetime in seconds before fading into calm background protection */
  age: number;
}

export interface OverInflatedBurst {
  h: number;
  k: number;
  r: number;
  age: number;
  duration: number;
  isRootMistake: boolean;
  label: string;
}

export interface RippleEffect {
  h: number;
  k: number;
  maxR: number;
  age: number;
  duration: number;
  color: string;
}

export interface WaveConfig {
  waveNumber: number;
  title: string;
  subtitle: string;
  threatCount: number;
  maxSimultaneous: number;
  forms: EquationForm[];
  allowNegativeCenter: boolean;
  minRadius: number;
  maxRadius: number;
  stormDuration: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  bestScore: number;
  lives: number;
  integrity: number;
  energy: number;
  wave: number;
  totalWaves: number;
  streak: number;
  solvedCount: number;
  totalAttempts: number;
  activeThreats: number;
  selectedThreatId: number | null;
  player: {
    h: number;
    k: number;
    r: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  deploy(h?: number, k?: number, r?: number): void;
  selectThreat(id: number): void;
  getSelectedEquation(): CircleEquation | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
