import type { LevelData } from './types';

export const LEVELS: LevelData[] = [
  {
    index: 0,
    roman: 'I',
    title: 'I. Segment Basics',
    topic: 'Midpoint & Segment Addition',
    givenText: 'M is the midpoint of AB; AM = 6',
    proveText: 'AB = 12',
    steps: [
      {
        id: 's1_given',
        statement: 'M is midpoint of AB; AM = 6',
        correctReasonId: 'r_given',
        prereqs: [],
        hintText: 'Always anchor the bridge first with the Given facts.'
      },
      {
        id: 's1_mid',
        statement: 'AM = MB = 6',
        correctReasonId: 'r_def_mid',
        prereqs: ['s1_given'],
        hintText: 'Since M is the midpoint of AB, Definition of Midpoint gives AM = MB = 6.'
      },
      {
        id: 's1_add',
        statement: 'AB = AM + MB = 12',
        correctReasonId: 'r_seg_add',
        prereqs: ['s1_mid'],
        hintText: 'Combine the two sub-segments using the Segment Addition Postulate.'
      }
    ],
    reasons: [
      { id: 'r_given', label: 'Given' },
      { id: 'r_def_mid', label: 'Definition of Midpoint' },
      { id: 'r_seg_add', label: 'Segment Addition Postulate' },
      { id: 'r_reflexive', label: 'Reflexive Property' },
      { id: 'r_vertical', label: 'Vertical Angles Theorem' }
    ],
    diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6">
            <circle cx="5" cy="5" r="4" fill="#27221b"/>
          </marker>
        </defs>
        <line x1="28" y1="60" x2="212" y2="60" stroke="#324a5e" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Tick marks showing AM = MB -->
        <line x1="74" y1="52" x2="74" y2="68" stroke="#c98e22" stroke-width="2.5"/>
        <line x1="166" y1="52" x2="166" y2="68" stroke="#c98e22" stroke-width="2.5"/>
        <!-- Points -->
        <circle cx="28" cy="60" r="5" fill="#27221b"/>
        <circle cx="120" cy="60" r="5.5" fill="#c98e22" stroke="#27221b" stroke-width="1.5"/>
        <circle cx="212" cy="60" r="5" fill="#27221b"/>
        <!-- Labels -->
        <text x="28" y="84" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="15" fill="#27221b">A</text>
        <text x="120" y="84" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="15" fill="#8c6318">M</text>
        <text x="212" y="84" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="15" fill="#27221b">B</text>
        <!-- Measurement brace -->
        <path d="M 32 45 Q 74 28 116 45" fill="none" stroke="#8c6318" stroke-width="1.5" stroke-dasharray="3,2"/>
        <text x="74" y="31" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#8c6318">6</text>
        <text x="166" y="31" text-anchor="middle" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#5a4f3f">?</text>
      </svg>
    `
  },
  {
    index: 1,
    roman: 'II',
    title: 'II. Intersecting Lines',
    topic: 'Linear Pair, Vertical & Angle Addition',
    givenText: 'm∠AOD = 110°, m∠BOE = 40°',
    proveText: 'm∠EOD = 30°',
    steps: [
      {
        id: 's2_given',
        statement: 'm∠AOD = 110°, m∠BOE = 40°',
        correctReasonId: 'r_given',
        prereqs: [],
        hintText: 'Begin with the Given angle measures.'
      },
      {
        id: 's2_lin',
        statement: 'm∠AOC = 70°',
        correctReasonId: 'r_linear_pair',
        prereqs: ['s2_given'],
        hintText: '∠AOD and ∠AOC form a straight line (180° − 110° = 70°) by the Linear Pair Postulate.'
      },
      {
        id: 's2_vert',
        statement: 'm∠BOD = 70°',
        correctReasonId: 'r_vertical',
        prereqs: ['s2_lin'],
        hintText: '∠AOC and ∠BOD are opposite angles at intersection O — use Vertical Angles Theorem.'
      },
      {
        id: 's2_add',
        statement: 'm∠EOD = 30°',
        correctReasonId: 'r_angle_add',
        prereqs: ['s2_given', 's2_vert'],
        hintText: 'Since m∠BOE + m∠EOD = m∠BOD (40° + 30° = 70°), apply Angle Addition Postulate.'
      }
    ],
    reasons: [
      { id: 'r_given', label: 'Given' },
      { id: 'r_linear_pair', label: 'Linear Pair Postulate' },
      { id: 'r_vertical', label: 'Vertical Angles Theorem' },
      { id: 'r_angle_add', label: 'Angle Addition Postulate' },
      { id: 'r_def_mid', label: 'Definition of Midpoint' },
      { id: 'r_seg_add', label: 'Segment Addition Postulate' }
    ],
    diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <!-- Line AB -->
        <line x1="22" y1="55" x2="218" y2="55" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Line CD -->
        <line x1="72" y1="14" x2="168" y2="96" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Ray OE inside BOD -->
        <line x1="120" y1="55" x2="205" y2="86" stroke="#c98e22" stroke-width="2.5" stroke-dasharray="4,2"/>
        <!-- Angle arcs -->
        <path d="M 96 55 A 24 24 0 0 0 138 71" fill="none" stroke="#8c6318" stroke-width="1.8"/>
        <path d="M 148 55 A 28 28 0 0 1 144 65" fill="none" stroke="#c98e22" stroke-width="1.8"/>
        <!-- Center O -->
        <circle cx="120" cy="55" r="3.8" fill="#27221b"/>
        <!-- Labels -->
        <text x="16" y="59" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">A</text>
        <text x="223" y="59" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">B</text>
        <text x="64" y="18" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">C</text>
        <text x="171" y="102" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#27221b">D</text>
        <text x="208" y="92" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#8c6318">E</text>
        <text x="122" y="47" font-family="Spectral, serif" font-weight="700" font-size="12" fill="#27221b">O</text>
        <text x="86" y="80" font-family="Spectral, serif" font-weight="700" font-size="12" fill="#8c6318">110°</text>
        <text x="164" y="68" font-family="Spectral, serif" font-weight="700" font-size="11" fill="#8c6318">40°</text>
      </svg>
    `
  },
  {
    index: 2,
    roman: 'III',
    title: 'III. Parallel Lines',
    topic: 'Transversals & Transitive Property',
    givenText: 'ℓ ∥ m; m∠1 = 65°',
    proveText: 'm∠4 = 65°',
    steps: [
      {
        id: 's3_given',
        statement: 'ℓ ∥ m; m∠1 = 65°',
        correctReasonId: 'r_given',
        prereqs: [],
        hintText: 'Start by placing the Given parallel lines and angle measure.'
      },
      {
        id: 's3_corr',
        statement: '∠1 ≅ ∠5',
        correctReasonId: 'r_corr_angles',
        prereqs: ['s3_given'],
        hintText: '∠1 and ∠5 sit in matching positions on parallel lines ℓ and m (Corresponding Angles).'
      },
      {
        id: 's3_alt',
        statement: '∠5 ≅ ∠4',
        correctReasonId: 'r_alt_int',
        prereqs: ['s3_given'],
        hintText: '∠5 and ∠4 lie on opposite sides of transversal t between ℓ and m (Alternate Interior Angles).'
      },
      {
        id: 's3_trans',
        statement: 'm∠4 = 65°',
        correctReasonId: 'r_transitive',
        prereqs: ['s3_corr', 's3_alt'],
        hintText: 'Link ∠1 ≅ ∠5 and ∠5 ≅ ∠4 with m∠1 = 65° using Transitive / Substitution.'
      }
    ],
    reasons: [
      { id: 'r_given', label: 'Given' },
      { id: 'r_corr_angles', label: 'Corresponding Angles' },
      { id: 'r_alt_int', label: 'Alternate Interior Angles' },
      { id: 'r_transitive', label: 'Transitive / Substitution' },
      { id: 'r_linear_pair', label: 'Linear Pair Postulate' },
      { id: 'r_reflexive', label: 'Reflexive Property' }
    ],
    diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <!-- Parallel line l -->
        <line x1="22" y1="34" x2="218" y2="34" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Parallel line m -->
        <line x1="22" y1="78" x2="218" y2="78" stroke="#324a5e" stroke-width="2.8"/>
        <!-- Parallel arrows -->
        <path d="M 188 30 L 196 34 L 188 38" fill="none" stroke="#c98e22" stroke-width="2"/>
        <path d="M 188 74 L 196 78 L 188 82" fill="none" stroke="#c98e22" stroke-width="2"/>
        <!-- Transversal t -->
        <line x1="88" y1="8" x2="152" y2="104" stroke="#8c6318" stroke-width="2.6"/>
        <!-- Line names -->
        <text x="208" y="28" font-family="Spectral, serif" font-weight="700" font-style="italic" font-size="14" fill="#324a5e">ℓ</text>
        <text x="206" y="72" font-family="Spectral, serif" font-weight="700" font-style="italic" font-size="14" fill="#324a5e">m</text>
        <text x="76" y="18" font-family="Spectral, serif" font-weight="700" font-style="italic" font-size="13" fill="#8c6318">t</text>
        <!-- Angle labels -->
        <text x="86" y="28" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#b83a2d">∠1</text>
        <text x="125" y="49" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#2e6e4e">∠4</text>
        <text x="112" y="72" font-family="Spectral, serif" font-weight="700" font-size="13" fill="#8c6318">∠5</text>
      </svg>
    `
  },
  {
    index: 3,
    roman: 'IV',
    title: 'IV. Triangle Congruence',
    topic: 'Reflexive Property & SAS Congruence',
    givenText: 'AB ∥ CD; AB ≅ CD',
    proveText: '△ABD ≅ △CDB',
    steps: [
      {
        id: 's4_given',
        statement: 'AB ∥ CD; AB ≅ CD',
        correctReasonId: 'r_given',
        prereqs: [],
        hintText: 'Begin with the Given parallel and congruent sides.'
      },
      {
        id: 's4_alt',
        statement: '∠ABD ≅ ∠CDB',
        correctReasonId: 'r_alt_int',
        prereqs: ['s4_given'],
        hintText: 'Diagonal BD cuts parallel sides AB ∥ CD, giving Alternate Interior Angles.'
      },
      {
        id: 's4_refl',
        statement: 'BD ≅ BD',
        correctReasonId: 'r_reflexive',
        prereqs: ['s4_given'],
        hintText: 'Both triangles share diagonal BD — justify with the Reflexive Property.'
      },
      {
        id: 's4_sas',
        statement: '△ABD ≅ △CDB',
        correctReasonId: 'r_sas',
        prereqs: ['s4_given', 's4_alt', 's4_refl'],
        hintText: 'Two sides and the included angle match: SAS Congruence Postulate!'
      }
    ],
    reasons: [
      { id: 'r_given', label: 'Given' },
      { id: 'r_alt_int', label: 'Alternate Interior Angles' },
      { id: 'r_reflexive', label: 'Reflexive Property' },
      { id: 'r_sas', label: 'SAS Congruence Postulate' },
      { id: 'r_vertical', label: 'Vertical Angles Theorem' },
      { id: 'r_asa', label: 'ASA Congruence Postulate' }
    ],
    diagramSvg: `
      <svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
        <!-- Parallelogram ABCD with diagonal BD -->
        <polygon points="56,22 184,22 154,88 26,88" fill="rgba(212,161,56,0.12)" stroke="#324a5e" stroke-width="2.6"/>
        <!-- Shared diagonal BD -->
        <line x1="184" y1="22" x2="26" y2="88" stroke="#c98e22" stroke-width="2.8"/>
        <!-- Tick marks on AB and CD -->
        <line x1="120" y1="16" x2="120" y2="28" stroke="#b83a2d" stroke-width="2.4"/>
        <line x1="90" y1="82" x2="90" y2="94" stroke="#b83a2d" stroke-width="2.4"/>
        <!-- Vertices -->
        <text x="46" y="20" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">A</text>
        <text x="190" y="20" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">B</text>
        <text x="160" y="98" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">C</text>
        <text x="15" y="98" font-family="Spectral, serif" font-weight="700" font-size="14" fill="#27221b">D</text>
      </svg>
    `
  }
];
