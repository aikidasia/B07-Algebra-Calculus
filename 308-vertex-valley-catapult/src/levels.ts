import { LevelConfig } from './types';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Pine Ridge Pass',
    subtitle: 'Drag Vertex (h, k) over the spire to supply the camp',
    initial: { a: -0.25, h: 5.0, k: 3.5 },
    spires: [
      { x: 6.5, width: 1.15, height: 4.4 },
    ],
    dropZone: {
      xCenter: 11.4,
      halfWidth: 1.3,
    },
    hint: 'Drag the gold Vertex knob higher (increase k) and right (increase h) to clear the spire!',
  },
  {
    id: 2,
    name: "Eagle's Needle",
    subtitle: 'Raise vertex k & tighten stretch a over the tall spire',
    initial: { a: -0.2, h: 6.0, k: 5.0 },
    spires: [
      { x: 7.0, width: 0.95, height: 7.0 },
    ],
    dropZone: {
      xCenter: 11.6,
      halfWidth: 1.05,
    },
    hint: 'Pull the teal Stretch handle downward (more negative a) and lift k above 7.5.',
  },
  {
    id: 3,
    name: 'Twin Fang Canyon',
    subtitle: 'Center your vertex between both jagged spires',
    initial: { a: -0.25, h: 5.5, k: 5.5 },
    spires: [
      { x: 4.8, width: 0.95, height: 4.6 },
      { x: 9.4, width: 0.95, height: 5.0 },
    ],
    dropZone: {
      xCenter: 12.4,
      halfWidth: 1.0,
    },
    hint: 'Place vertex h near 7.25 and raise k to 8 so the parabola clears both peaks.',
  },
  {
    id: 4,
    name: 'Precision Outpost',
    subtitle: 'Exact x-intercept challenge: land squarely on x = 12',
    initial: { a: -0.25, h: 6.0, k: 6.5 },
    spires: [
      { x: 6.5, width: 1.0, height: 5.5 },
    ],
    dropZone: {
      xCenter: 12.0,
      halfWidth: 0.65,
      exactLabel: 'x = 12',
    },
    hint: 'Try typing y = -0.25(x - 7)² + 6.25 so the right x-intercept lands at 7 + √25 = 12!',
  },
  {
    id: 5,
    name: 'High Arch Gorge',
    subtitle: 'Clear the rock spire AND pass beneath the cliff arch',
    initial: { a: -0.2, h: 6.5, k: 8.5 },
    spires: [
      { x: 5.6, width: 1.0, height: 5.4 },
    ],
    arches: [
      { x: 8.5, width: 1.4, bottomY: 8.0, topY: 10.6 },
    ],
    dropZone: {
      xCenter: 12.2,
      halfWidth: 0.95,
    },
    hint: 'Keep k between 6.5 and 7.2 so the crate arcs over the spire and under the cliff arch.',
  },
  {
    id: 6,
    name: 'Drifting River Camp',
    subtitle: 'Time your launch for the moving valley supply camp!',
    initial: { a: -0.25, h: 6.0, k: 5.0 },
    spires: [
      { x: 6.2, width: 1.05, height: 5.4 },
    ],
    dropZone: {
      xCenter: 12.0,
      halfWidth: 1.1,
      driftAmp: 1.75,
      driftSpeed: 0.72,
    },
    hint: 'Aim your x-intercept near x = 12 and press LAUNCH just as the drifting camp approaches!',
  },
];
