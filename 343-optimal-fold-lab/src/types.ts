export type PackageType = 'box' | 'can';
export type OptimizationGoal = 'maximize' | 'minimize';
export type StepId = 1 | 2 | 3;
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface ChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  correct: boolean;
  hint: string;
}

export interface LevelConfig {
  id: number;
  code: string;
  title: string;
  packageType: PackageType;
  goal: OptimizationGoal;
  carbonTaxStrict: boolean;
  carbonTaxLabel: string;
  constraintText: string;
  paramSymbol: string;       // 'x' or 'r'
  paramName: string;         // 'Cutout x' or 'Radius r'
  paramUnit: string;         // 'cm'
  objSymbol: string;         // 'V(x)' or 'S(r)'
  derivSymbol: string;       // "V'(x)" or "S'(r)"
  secondDerivSymbol: string; // "V''(x)" or "S''(r)"
  objName: string;           // 'Volume' or 'Surface Area'
  objUnit: string;           // 'cm³' or 'cm²'

  // Geometry parameters
  sheetL?: number;           // Box sheet length (cm)
  sheetW?: number;           // Box sheet width (cm)
  targetVolume?: number;     // Can fixed volume (cm³)

  // Domain & optimal solution
  minVal: number;
  maxVal: number;
  initialVal: number;
  optimalVal: number;
  optimalOutput: number;
  tolerance: number;         // Allowed |v - optimalVal| for zero-slope lock

  // Mathematical functions
  objective: (v: number) => number;
  derivative: (v: number) => number;
  secondDerivative: (v: number) => number;

  // Step 1: Objective function choices
  objectivePrompt: string;
  objectiveChoices: ChoiceOption[];

  // Step 2: Derivative function choices
  derivativePrompt: string;
  derivativeChoices: ChoiceOption[];

  // Step 3: Verification choices (First & Second Derivative Test)
  verifyPrompt: string;
  verifyChoices: ChoiceOption[];
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestScore: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  levelIndex: number;
  levelId: number;
  step: StepId;
  derivativeUnlocked: boolean;
  paramValue: number;
  objectiveValue: number;
  derivativeValue: number;
  secondDerivativeValue: number;
  wasteRatio: number;
  carbonTax: number;
  atOptimum: boolean;
  folded: boolean;
  totalStars: number;
  completedLevels: number;
  player: {
    x: number;
    y: number;
    param: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectLevel(index: number): void;
  setParam(val: number): void;
  solveCurrentStep(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
