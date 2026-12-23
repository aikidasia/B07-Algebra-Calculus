export type CaseType = 'SAS' | 'SSS' | 'ASA' | 'AAS' | 'SSA';
export type TrigLaw = 'cosines' | 'sines';
export type FlightLevelId = 'low' | 'mid' | 'high';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface FlightLevelConfig {
  id: FlightLevelId;
  label: string;
  altitudeLabel: string;
  fuelMultiplier: number;
  speedMultiplier: number;
  windResistance: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface KnownDatum {
  symbol: string;
  label: string;
  value: number;
  unit: 'NM' | '°';
}

export interface TriangleSolution {
  /** Beacon coordinates in baseline-local NM (Alpha = (0,0), Bravo = (c,0)) */
  beaconLocal: Point2D;
  sideA: number; // BC
  sideB: number; // AC
  sideC: number; // AB
  angleA: number; // deg
  angleB: number; // deg
  angleC: number; // deg
}

export interface WindVector {
  speedKt: number;
  headingDeg: number; // 0 = East, 90 = South (screen), or standard compass 0..359
  rad: number;
}

export interface RescueMission {
  id: number;
  sectorName: string;
  caseType: CaseType;
  requiredLaw: TrigLaw;
  isAmbiguousSSA: boolean;
  requiredPlanes: 1 | 2;
  /** Baseline tilt in degrees (-14 to +14) for visual variety */
  baselineTiltDeg: number;
  knowns: KnownDatum[];
  targetSymbol: string;
  targetDescription: string;
  targetUnit: 'NM' | '°';
  /** Exact primary solution value */
  expectedValue: number;
  /** Optional alternate valid value (e.g., obtuse C2 in SSA-2) */
  alternateExpectedValue?: number;
  /** Primary triangle geometry (site C1) */
  primary: TriangleSolution;
  /** Second valid triangle geometry (site C2) when isAmbiguousSSA is true */
  secondary?: TriangleSolution;
  /** Which candidate site actually holds the distress beacon (0 = primary, 1 = secondary) */
  trueSiteIndex: 0 | 1;
  /** For SSA: perpendicular altitude h = c * sin(A) */
  ssaAltitudeH?: number;
  formulaText: string;
  substitutedText: string;
  stepHintText: string;
  wind: WindVector;
  guideTitle?: string;
  guideText?: string;
}

export interface DispatchEvaluation {
  success: boolean;
  lawCorrect: boolean;
  valueCorrect: boolean;
  dispatchCountCorrect: boolean;
  fuelDelta: number;
  scoreDelta: number;
  headline: string;
  detail: string;
  enteredValue: number;
  expectedValue: number;
  dispatchPlanes: 1 | 2;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    highScore: number;
    fuel: number;
    lives: number;
    missionNumber: number;
    relaysEstablished: number;
    streak: number;
    flightLevel: FlightLevelId;
    phase: 'solving' | 'flying' | 'resolved';
    currentMission: {
      caseType: CaseType;
      requiredLaw: TrigLaw;
      isAmbiguousSSA: boolean;
      expectedValue: number;
      requiredPlanes: 1 | 2;
    } | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  submitSolution?(law: TrigLaw, value: number, planes: 1 | 2): void;
  startGame?(): void;
  restartGame?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
