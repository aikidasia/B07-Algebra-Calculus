import { RibPairCase, Vec2 } from './types';

function rotatePoint(p: Vec2, center: Vec2, rad: number): Vec2 {
  const dx = p.x - center.x;
  const dy = p.y - center.y;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: center.x + dx * c - dy * s, y: center.y + dx * s + dy * c };
}

function centroid(tri: [Vec2, Vec2, Vec2]): Vec2 {
  return {
    x: (tri[0].x + tri[1].x + tri[2].x) / 3,
    y: (tri[0].y + tri[1].y + tri[2].y) / 3,
  };
}

function transformTri(
  tri: [Vec2, Vec2, Vec2],
  offset: Vec2,
  rotRad: number,
  scale = 1,
): [Vec2, Vec2, Vec2] {
  const c = centroid(tri);
  return tri.map((p) => {
    const scaled = { x: c.x + (p.x - c.x) * scale, y: c.y + (p.y - c.y) * scale };
    const rot = rotatePoint(scaled, c, rotRad);
    return { x: rot.x + offset.x, y: rot.y + offset.y };
  }) as [Vec2, Vec2, Vec2];
}

function buildSSACase(
  id: string,
  serial: string,
  angleDeg: number,
  bLen: number,
  aLen: number,
  baseTiltRad = 0,
): RibPairCase {
  // Construct exact ambiguous Law-of-Sines SSA pair in local frame:
  // A at origin, ray along +x, C at (b cos A, -b sin A)
  const radA = (angleDeg * Math.PI) / 180;
  const h = bLen * Math.sin(radA);
  const cx = bLen * Math.cos(radA);
  const dx = Math.sqrt(Math.max(0.0001, aLen * aLen - h * h));
  const b1Local: Vec2 = { x: cx + dx, y: 0 }; // acute solution
  const b2Local: Vec2 = { x: cx - dx, y: 0 }; // obtuse solution
  const cLocal: Vec2 = { x: cx, y: -h };
  const aLocal: Vec2 = { x: 0, y: 0 };

  const rot = (p: Vec2): Vec2 => rotatePoint(p, { x: 0, y: 0 }, baseTiltRad);

  // Place Tri A (acute) on left side of scanner
  const anchorLeft: Vec2 = { x: -0.78, y: 0.22 };
  const triA: [Vec2, Vec2, Vec2] = [
    { x: anchorLeft.x + rot(aLocal).x, y: anchorLeft.y + rot(aLocal).y },
    { x: anchorLeft.x + rot(b1Local).x, y: anchorLeft.y + rot(b1Local).y },
    { x: anchorLeft.x + rot(cLocal).x, y: anchorLeft.y + rot(cLocal).y },
  ];

  // Place Tri B (starts in obtuse pose, swings live between B2 and B1) on right side
  const anchorRight: Vec2 = { x: 0.08, y: 0.22 };
  const vertexA: Vec2 = { x: anchorRight.x + rot(aLocal).x, y: anchorRight.y + rot(aLocal).y };
  const pointB1: Vec2 = { x: anchorRight.x + rot(b1Local).x, y: anchorRight.y + rot(b1Local).y };
  const pointB2: Vec2 = { x: anchorRight.x + rot(b2Local).x, y: anchorRight.y + rot(b2Local).y };
  const pivotC: Vec2 = { x: anchorRight.x + rot(cLocal).x, y: anchorRight.y + rot(cLocal).y };

  const triB: [Vec2, Vec2, Vec2] = [vertexA, pointB2, pivotC];

  return {
    id,
    serial,
    theorem: 'SSA',
    isCongruent: false,
    triA,
    triB,
    // edge 2 = C->A (length b), edge 1 = B->C (length a), vertex 0 = angle A (non-included!)
    sideMarks: [
      { triIndex: 0, edgeIndex: 2, ticks: 1 },
      { triIndex: 1, edgeIndex: 2, ticks: 1 },
      { triIndex: 0, edgeIndex: 1, ticks: 2 },
      { triIndex: 1, edgeIndex: 1, ticks: 2 },
    ],
    angleMarks: [
      { triIndex: 0, vertexIndex: 0, arcs: 1 },
      { triIndex: 1, vertexIndex: 0, arcs: 1 },
    ],
    parallelMarks: [],
    hiddenFeature: {
      type: 'none',
      label: '',
      hintText: '',
      hitPoint: { x: 0, y: 0 },
      hitRadius: 0,
    },
    explanation: 'SSA Swinging-Door Trap: The unfixed side swings to form two different triangles!',
    ssaDemo: {
      vertexA,
      pivotC,
      pointB1,
      pointB2,
      swingRadius: aLen,
      angleA: baseTiltRad,
      tickAC: 1,
      tickCB: 2,
      arcA: 1,
    },
  };
}

function buildAAACase(id: string, serial: string, scaleB: number, rotRad: number): RibPairCase {
  const triA: [Vec2, Vec2, Vec2] = [
    { x: -0.74, y: 0.24 },
    { x: -0.16, y: 0.20 },
    { x: -0.52, y: -0.26 },
  ];
  const triB = transformTri(triA, { x: 0.9, y: -0.02 }, rotRad, scaleB);
  const centerB = centroid(triB);

  return {
    id,
    serial,
    theorem: 'AAA',
    isCongruent: false,
    triA,
    triB,
    sideMarks: [],
    angleMarks: [
      { triIndex: 0, vertexIndex: 0, arcs: 1 },
      { triIndex: 1, vertexIndex: 0, arcs: 1 },
      { triIndex: 0, vertexIndex: 1, arcs: 2 },
      { triIndex: 1, vertexIndex: 1, arcs: 2 },
      { triIndex: 0, vertexIndex: 2, arcs: 3 },
      { triIndex: 1, vertexIndex: 2, arcs: 3 },
    ],
    parallelMarks: [],
    hiddenFeature: {
      type: 'none',
      label: '',
      hintText: '',
      hitPoint: { x: 0, y: 0 },
      hitRadius: 0,
    },
    explanation: 'AAA Similarity Trap: Equal angles guarantee similarity, never equal size!',
    aaaDemo: {
      centerB,
      baseScale: 1,
      minScale: 0.62,
      maxScale: 1.32,
    },
  };
}

export function createTitleDemoCase(): RibPairCase {
  return buildSSACase('title-demo', 'DEMO-SSA', 34, 0.52, 0.36, -0.04);
}

export function buildShiftCases(shiftNumber: number): RibPairCase[] {
  // 1. Clean SSS (separate)
  const sssTriA: [Vec2, Vec2, Vec2] = [
    { x: -0.74, y: 0.24 },
    { x: -0.18, y: 0.20 },
    { x: -0.54, y: -0.26 },
  ];
  const caseSSS: RibPairCase = {
    id: 'sss-1',
    serial: `RIB-S${shiftNumber}-01`,
    theorem: 'SSS',
    isCongruent: true,
    triA: sssTriA,
    triB: transformTri(sssTriA, { x: 0.92, y: -0.02 }, 0.28),
    sideMarks: [
      { triIndex: 0, edgeIndex: 0, ticks: 1 },
      { triIndex: 1, edgeIndex: 0, ticks: 1 },
      { triIndex: 0, edgeIndex: 1, ticks: 2 },
      { triIndex: 1, edgeIndex: 1, ticks: 2 },
      { triIndex: 0, edgeIndex: 2, ticks: 3 },
      { triIndex: 1, edgeIndex: 2, ticks: 3 },
    ],
    angleMarks: [],
    parallelMarks: [],
    hiddenFeature: { type: 'none', label: '', hintText: '', hitPoint: { x: 0, y: 0 }, hitRadius: 0 },
    explanation: 'SSS Certified: All three pairs of corresponding sides are congruent.',
  };

  // 2. Reflexive Shared Side -> SAS
  const pTop: Vec2 = { x: 0.0, y: -0.34 };
  const pBot: Vec2 = { x: 0.0, y: 0.34 };
  const pLeft: Vec2 = { x: -0.54, y: 0.06 };
  const pRight: Vec2 = { x: 0.54, y: 0.06 };
  const caseReflexiveSAS: RibPairCase = {
    id: 'sas-reflexive',
    serial: `RIB-S${shiftNumber}-02`,
    theorem: 'SAS',
    isCongruent: true,
    triA: [pTop, pBot, pLeft],
    triB: [pTop, pBot, pRight],
    sideMarks: [
      { triIndex: 0, edgeIndex: 2, ticks: 1 },
      { triIndex: 1, edgeIndex: 2, ticks: 1 },
      // Shared seam edge 0 (pTop -> pBot) is hidden until tagged!
      { triIndex: 0, edgeIndex: 0, ticks: 2, isHidden: true },
      { triIndex: 1, edgeIndex: 0, ticks: 2, isHidden: true },
    ],
    angleMarks: [
      { triIndex: 0, vertexIndex: 0, arcs: 1 },
      { triIndex: 1, vertexIndex: 0, arcs: 1 },
    ],
    parallelMarks: [],
    hiddenFeature: {
      type: 'reflexive',
      label: 'REFLEXIVE SIDE',
      hintText: 'STEP 1: TAP THE SHARED CENTER SEAM (REFLEXIVE PROPERTY)',
      hitPoint: { x: 0, y: 0 },
      hitRadius: 0.16,
      segment: [pTop, pBot],
    },
    explanation: 'SAS Certified: Shared reflexive seam + given side & included angle.',
  };

  // 3. SSA Swinging-Door Trap #1
  const caseSSA1 = buildSSACase('ssa-1', `RIB-S${shiftNumber}-03`, 34, 0.52, 0.36, -0.02);

  // 4. Vertical Angles -> ASA
  const vMid: Vec2 = { x: 0, y: 0 };
  const vA1: Vec2 = { x: -0.56, y: -0.26 };
  const vA2: Vec2 = { x: -0.46, y: 0.28 };
  const vB1: Vec2 = { x: 0.56, y: 0.26 };
  const vB2: Vec2 = { x: 0.46, y: -0.28 };
  const caseVerticalASA: RibPairCase = {
    id: 'asa-vertical',
    serial: `RIB-S${shiftNumber}-04`,
    theorem: 'ASA',
    isCongruent: true,
    triA: [vMid, vA1, vA2],
    triB: [vMid, vB1, vB2],
    sideMarks: [
      { triIndex: 0, edgeIndex: 0, ticks: 1 },
      { triIndex: 1, edgeIndex: 0, ticks: 1 },
    ],
    angleMarks: [
      { triIndex: 0, vertexIndex: 1, arcs: 1 },
      { triIndex: 1, vertexIndex: 1, arcs: 1 },
      // Vertical angles at vertex 0 (vMid)
      { triIndex: 0, vertexIndex: 0, arcs: 2, isHidden: true },
      { triIndex: 1, vertexIndex: 0, arcs: 2, isHidden: true },
    ],
    parallelMarks: [],
    hiddenFeature: {
      type: 'vertical',
      label: 'VERTICAL ∠',
      hintText: 'STEP 1: TAP THE CROSSING VERTEX (VERTICAL ANGLES)',
      hitPoint: { x: 0, y: 0 },
      hitRadius: 0.15,
    },
    explanation: 'ASA Certified: Vertical angles + given angle with included side between them.',
  };

  // 5. HL Right Triangle with Reflexive Shared Hypotenuse (Thales semicircle construction)
  const rHyp = 0.44;
  const tilt = -0.36;
  const hP0: Vec2 = { x: -rHyp * Math.cos(tilt), y: -rHyp * Math.sin(tilt) };
  const hP1: Vec2 = { x: rHyp * Math.cos(tilt), y: rHyp * Math.sin(tilt) };
  const q1Ang = tilt - 1.15;
  const q2Ang = q1Ang + Math.PI;
  const hQ1: Vec2 = { x: rHyp * Math.cos(q1Ang), y: rHyp * Math.sin(q1Ang) };
  const hQ2: Vec2 = { x: rHyp * Math.cos(q2Ang), y: rHyp * Math.sin(q2Ang) };
  const caseHL: RibPairCase = {
    id: 'hl-reflexive',
    serial: `RIB-S${shiftNumber}-05`,
    theorem: 'HL',
    isCongruent: true,
    triA: [hP0, hP1, hQ1],
    triB: [hP1, hP0, hQ2],
    sideMarks: [
      // Congruent legs: hP0-hQ1 (triA edge 2) and hP1-hQ2 (triB edge 2)
      { triIndex: 0, edgeIndex: 2, ticks: 1 },
      { triIndex: 1, edgeIndex: 2, ticks: 1 },
      // Shared hypotenuse: edge 0 on both
      { triIndex: 0, edgeIndex: 0, ticks: 2, isHidden: true },
      { triIndex: 1, edgeIndex: 0, ticks: 2, isHidden: true },
    ],
    angleMarks: [
      { triIndex: 0, vertexIndex: 2, arcs: 1, isRightAngle: true },
      { triIndex: 1, vertexIndex: 2, arcs: 1, isRightAngle: true },
    ],
    parallelMarks: [],
    hiddenFeature: {
      type: 'reflexive',
      label: 'SHARED HYPOTENUSE',
      hintText: 'STEP 1: TAP THE SHARED DIAGONAL HYPOTENUSE (REFLEXIVE)',
      hitPoint: { x: 0, y: 0 },
      hitRadius: 0.16,
      segment: [hP0, hP1],
    },
    explanation: 'HL Certified: Right triangles with congruent shared hypotenuse and leg.',
  };

  // 6. AAA Similarity Trap
  const caseAAA = buildAAACase('aaa-1', `RIB-S${shiftNumber}-06`, 0.74, -0.18);

  // 7. Alternate Interior Angles -> AAS
  const zP0: Vec2 = { x: -0.52, y: -0.28 }; // top-left
  const zP1: Vec2 = { x: 0.18, y: -0.28 };  // top-right
  const zP2: Vec2 = { x: -0.18, y: 0.28 };  // bottom-left
  const zP3: Vec2 = { x: 0.52, y: 0.28 };   // bottom-right
  // triA = [zP1, zP2, zP0], triB = [zP2, zP1, zP3]
  // Parallel edges: zP0-zP1 (triA edge 2) || zP3-zP2 (triB edge 2)
  // Transversal: zP1-zP2 (edge 0, pre-marked with 1 tick as shared beam)
  // Alternate interior angles: vertex 0 on triA (at zP1) and vertex 0 on triB (at zP2)
  // Given angle: vertex 2 on triA (at zP0) and vertex 2 on triB (at zP3)
  // Angles v0 & v2 with non-included side edge 0 (opposite v2) => AAS!
  const caseAltIntAAS: RibPairCase = {
    id: 'aas-alt-int',
    serial: `RIB-S${shiftNumber}-07`,
    theorem: 'AAS',
    isCongruent: true,
    triA: [zP1, zP2, zP0],
    triB: [zP2, zP1, zP3],
    sideMarks: [
      { triIndex: 0, edgeIndex: 0, ticks: 1 },
      { triIndex: 1, edgeIndex: 0, ticks: 1 },
    ],
    angleMarks: [
      { triIndex: 0, vertexIndex: 2, arcs: 1 },
      { triIndex: 1, vertexIndex: 2, arcs: 1 },
      { triIndex: 0, vertexIndex: 0, arcs: 2, isHidden: true },
      { triIndex: 1, vertexIndex: 0, arcs: 2, isHidden: true },
    ],
    parallelMarks: [
      { triIndex: 0, edgeIndex: 2, chevrons: 1 },
      { triIndex: 1, edgeIndex: 2, chevrons: 1 },
    ],
    hiddenFeature: {
      type: 'alt_interior',
      label: 'ALT. INTERIOR ∠',
      hintText: 'STEP 1: TAP THE PARALLEL Z-ANGLES ALONG THE DIAGONAL',
      hitPoint: { x: 0.08, y: -0.18 },
      secondaryHitPoint: { x: -0.08, y: 0.18 },
      hitRadius: 0.22,
    },
    explanation: 'AAS Certified: Parallel lines give Alternate Interior angles + non-included side.',
  };

  // 8. SSA Swinging-Door Trap #2 (different angle & tilt)
  const caseSSA2 = buildSSACase('ssa-2', `RIB-S${shiftNumber}-08`, 30, 0.56, 0.35, 0.08);

  // 9. Vertical Angles -> SAS (Final Shift Rib)
  const sA1: Vec2 = { x: -0.52, y: -0.28 };
  const sA2: Vec2 = { x: -0.44, y: 0.26 };
  const sB1: Vec2 = { x: 0.52, y: 0.28 };
  const sB2: Vec2 = { x: 0.44, y: -0.26 };
  const caseVerticalSAS: RibPairCase = {
    id: 'sas-vertical',
    serial: `RIB-S${shiftNumber}-09`,
    theorem: 'SAS',
    isCongruent: true,
    triA: [vMid, sA1, sA2],
    triB: [vMid, sB1, sB2],
    sideMarks: [
      { triIndex: 0, edgeIndex: 0, ticks: 1 },
      { triIndex: 1, edgeIndex: 0, ticks: 1 },
      { triIndex: 0, edgeIndex: 2, ticks: 2 },
      { triIndex: 1, edgeIndex: 2, ticks: 2 },
    ],
    angleMarks: [
      { triIndex: 0, vertexIndex: 0, arcs: 1, isHidden: true },
      { triIndex: 1, vertexIndex: 0, arcs: 1, isHidden: true },
    ],
    parallelMarks: [],
    hiddenFeature: {
      type: 'vertical',
      label: 'VERTICAL ∠',
      hintText: 'STEP 1: TAP THE CROSSING VERTEX (VERTICAL ANGLES)',
      hitPoint: { x: 0, y: 0 },
      hitRadius: 0.15,
    },
    explanation: 'SAS Certified: Vertical angles sit directly between the two pairs of equal sides.',
  };

  const baseDeck = [
    caseSSS,
    caseReflexiveSAS,
    caseSSA1,
    caseVerticalASA,
    caseHL,
    caseAAA,
    caseAltIntAAS,
    caseSSA2,
    caseVerticalSAS,
  ];

  // For shifts 2+, gently rotate/shuffle the middle cases for variety while keeping shift 1 curated
  if (shiftNumber > 1) {
    const shuffled = [...baseDeck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = (i * 7 + shiftNumber * 3) % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.map((c, idx) => ({
      ...c,
      serial: `RIB-S${shiftNumber}-${String(idx + 1).padStart(2, '0')}`,
    }));
  }

  return baseDeck;
}
