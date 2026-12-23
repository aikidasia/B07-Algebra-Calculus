import type { StageConfig } from '../types';

export const STAGES: StageConfig[] = [
  {
    id: 'pagoda',
    index: 0,
    name: 'Sunlit Pagoda',
    subtitle: 'Shadow Triangle Method',
    methodBadge: 'Solar Shadows',
    bgKey: 'bg_pagoda',
    landmarkKey: 'pagoda',
    usesMirror: false,
    theorem: 'AA',
    theoremPrompt:
      'Both the surveyor’s rod and the pagoda stand at 90° to the courtyard, and parallel sunbeams meet the ground at 34°. Which theorem proves these triangles similar?',
    theoremExplanation:
      'AA verified! Two pairs of congruent angles (90° = 90° and 34° = 34°) guarantee similar shadow triangles.',
    theoremHints: {
      AA: 'Correct! Two pairs of equal angles prove similarity.',
      SAS: 'Lens off-axis! Only one shadow pair is known—check the two pairs of marked angles instead.',
      SSS: 'Lens off-axis! The pagoda’s height and sunbeam hypotenuse are unknown, so we cannot compare all 3 sides.',
    },
    unknownName: 'Pagoda Height (h)',
    unknownVar: 'h',
    unit: 'm',
    answer: 18,
    tiles: [
      {
        id: 'rod_h',
        label: 'Rod Height (2 m)',
        shortLabel: '2',
        value: 2,
        unit: 'm',
        triangle: 'ref',
        role: 'vertical',
      },
      {
        id: 'pagoda_s',
        label: 'Pagoda Shadow (27 m)',
        shortLabel: '27',
        value: 27,
        unit: 'm',
        triangle: 'target',
        role: 'horizontal',
      },
      {
        id: 'rod_s',
        label: 'Rod Shadow (3 m)',
        shortLabel: '3',
        value: 3,
        unit: 'm',
        triangle: 'ref',
        role: 'horizontal',
      },
    ],
    validProportions: [
      ['rod_h', 'pagoda_s', 'rod_s'], // h / 2 = 27 / 3
      ['pagoda_s', 'rod_h', 'rod_s'], // h / 27 = 2 / 3
    ],
    invertedGags: [
      {
        triple: ['rod_h', 'rod_s', 'pagoda_s'],
        gag: 'tiny',
        impliedValue: 0.2,
        message:
          'Ratio inverted! h / 2 = 3 / 27 predicts a tiny 0.2 m bonsai pagoda! Match Target over Reference on both sides.',
      },
      {
        triple: ['pagoda_s', 'rod_s', 'rod_h'],
        gag: 'giant',
        impliedValue: 40.5,
        message:
          'Ratio inverted! h / 27 = 3 / 2 predicts a 40.5 m skyscraper pagoda! Keep Height over Shadow on both sides.',
      },
      {
        triple: ['rod_s', 'pagoda_s', 'rod_h'],
        gag: 'giant',
        impliedValue: 40.5,
        message:
          'Sides mismatched! Dividing Height by Rod Shadow stretches the pagoda sky-high. Match corresponding sides!',
      },
      {
        triple: ['rod_s', 'rod_h', 'pagoda_s'],
        gag: 'tiny',
        impliedValue: 0.2,
        message:
          'Sides mismatched! That ratio shrinks the pagoda to tabletop size. Match corresponding sides in order!',
      },
    ],
    solveHint: 'Scale factor: 27 ÷ 3 = 9. Now multiply Rod Height (2 m) × 9.',
    stampText: '18 m VERIFIED',
  },

  {
    id: 'canyon',
    index: 1,
    name: 'Redrock Canyon',
    subtitle: 'Optical Transit Sightlines',
    methodBadge: 'Transit Baseline',
    bgKey: 'bg_canyon',
    landmarkKey: 'canyon_arch',
    usesMirror: false,
    theorem: 'SAS',
    theoremPrompt:
      'Your brass transit locks an identical 60° sighting angle between two pairs of proportional baselines (20/5 = 4 and 32/8 = 4). Which theorem proves similarity?',
    theoremExplanation:
      'SAS verified! Two pairs of proportional sides (scale factor 4×) with an equal 60° included angle prove similarity.',
    theoremHints: {
      AA: 'Lens off-axis! Only one angle (60°) is marked between the two baselines.',
      SAS: 'Correct! Two proportional side pairs and their included 60° angle prove SAS.',
      SSS: 'Lens off-axis! The canyon width (w) is still unknown, so we only have two pairs of sides plus the included angle.',
    },
    unknownName: 'Canyon Width (w)',
    unknownVar: 'w',
    unit: 'm',
    answer: 28,
    tiles: [
      {
        id: 'ref_span',
        label: 'Ref Span (7 m)',
        shortLabel: '7',
        value: 7,
        unit: 'm',
        triangle: 'ref',
        role: 'vertical',
      },
      {
        id: 'canyon_leg',
        label: 'Canyon Leg (20 m)',
        shortLabel: '20',
        value: 20,
        unit: 'm',
        triangle: 'target',
        role: 'horizontal',
      },
      {
        id: 'ref_leg',
        label: 'Ref Leg (5 m)',
        shortLabel: '5',
        value: 5,
        unit: 'm',
        triangle: 'ref',
        role: 'horizontal',
      },
    ],
    validProportions: [
      ['ref_span', 'canyon_leg', 'ref_leg'], // w / 7 = 20 / 5
      ['canyon_leg', 'ref_span', 'ref_leg'], // w / 20 = 7 / 5
    ],
    invertedGags: [
      {
        triple: ['ref_span', 'ref_leg', 'canyon_leg'],
        gag: 'tiny',
        impliedValue: 1.8,
        message:
          'Ratio inverted! w / 7 = 5 / 20 shrinks the mighty canyon into a 1.8 m ditch! Flip the right ratio.',
      },
      {
        triple: ['canyon_leg', 'ref_leg', 'ref_span'],
        gag: 'tiny',
        impliedValue: 14.3,
        message:
          'Ratio inverted! Keep corresponding sides in strict order: Span over Leg on both sides.',
      },
      {
        triple: ['ref_leg', 'canyon_leg', 'ref_span'],
        gag: 'giant',
        impliedValue: 57,
        message:
          'Sides mismatched! Your mesa pillar rockets upward from a skewed baseline ratio!',
      },
      {
        triple: ['ref_leg', 'ref_span', 'canyon_leg'],
        gag: 'tiny',
        impliedValue: 1.8,
        message:
          'Sides mismatched! Match Canyon Width with Reference Span in strict corresponding order.',
      },
    ],
    solveHint: 'Scale factor: 20 ÷ 5 = 4. Now multiply Reference Span (7 m) × 4.',
    stampText: '28 m VERIFIED',
  },

  {
    id: 'lighthouse',
    index: 2,
    name: 'Beacon Point Lighthouse',
    subtitle: 'Ground Mirror Calibration',
    methodBadge: 'Ground Mirror',
    bgKey: 'bg_lighthouse',
    landmarkKey: 'lighthouse',
    usesMirror: true,
    theorem: 'SSS',
    theoremPrompt:
      'At the ground mirror, all three sides of the calibration triangle (6 m, 8 m, 10 m) are exactly double the sighting frame (3 m, 4 m, 5 m), with no angles marked. Which theorem proves similarity?',
    theoremExplanation:
      'SSS verified! All three side ratios equal 2 (6/3 = 8/4 = 10/5), locking the ground-mirror reflection ratio to measure the full tower!',
    theoremHints: {
      AA: 'Lens off-axis! No angle degrees are marked on the mirror calibration triangles—look at the three side pairs.',
      SAS: 'Lens off-axis! No included angle is marked here—instead, all three side lengths of both triangles are known!',
      SSS: 'Correct! All three corresponding side pairs share the exact same ratio.',
    },
    unknownName: 'Tower Height (h)',
    unknownVar: 'h',
    unit: 'm',
    answer: 24,
    tiles: [
      {
        id: 'sight_h',
        label: 'Sight Height (4 m)',
        shortLabel: '4',
        value: 4,
        unit: 'm',
        triangle: 'ref',
        role: 'vertical',
      },
      {
        id: 'mirror_d',
        label: 'Mirror-to-Base (18 m)',
        shortLabel: '18',
        value: 18,
        unit: 'm',
        triangle: 'target',
        role: 'horizontal',
      },
      {
        id: 'ref_d',
        label: 'Mirror-to-Rig (3 m)',
        shortLabel: '3',
        value: 3,
        unit: 'm',
        triangle: 'ref',
        role: 'horizontal',
      },
    ],
    validProportions: [
      ['sight_h', 'mirror_d', 'ref_d'], // h / 4 = 18 / 3
      ['mirror_d', 'sight_h', 'ref_d'], // h / 18 = 4 / 3
    ],
    invertedGags: [
      {
        triple: ['sight_h', 'ref_d', 'mirror_d'],
        gag: 'tiny',
        impliedValue: 0.7,
        message:
          'Ratio inverted! h / 4 = 3 / 18 shrinks the coastal lighthouse into a 0.7 m garden lantern! Flip the right ratio.',
      },
      {
        triple: ['mirror_d', 'ref_d', 'sight_h'],
        gag: 'tiny',
        impliedValue: 13.5,
        message:
          'Ratio inverted! Keep Tower Height over Mirror Distance matched with Sight Height over Rig Distance.',
      },
      {
        triple: ['ref_d', 'mirror_d', 'sight_h'],
        gag: 'giant',
        impliedValue: 48,
        message:
          'Sides mismatched! The lighthouse shoots into the clouds! Pair Height with Sight Height first.',
      },
      {
        triple: ['ref_d', 'sight_h', 'mirror_d'],
        gag: 'tiny',
        impliedValue: 0.7,
        message:
          'Sides mismatched! Match corresponding vertical and horizontal legs in strict order.',
      },
    ],
    solveHint: 'Scale factor: 18 ÷ 3 = 6. Now multiply Sight Height (4 m) × 6.',
    stampText: '24 m VERIFIED',
  },
];
