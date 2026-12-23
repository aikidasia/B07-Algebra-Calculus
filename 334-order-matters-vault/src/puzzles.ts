import type { AuditCase } from './types';

export function factorial(n: number): number {
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

export function nPr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let result = 1;
  for (let i = 0; i < r; i++) result *= n - i;
  return result;
}

export function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  const k = Math.min(r, n - r);
  let num = 1;
  let den = 1;
  for (let i = 1; i <= k; i++) {
    num *= n - k + i;
    den *= i;
  }
  return Math.round(num / den);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function buildPascalRows(maxRow: number): number[][] {
  const rows: number[][] = [];
  for (let n = 0; n <= maxRow; n++) {
    const row: number[] = [];
    for (let k = 0; k <= n; k++) {
      row.push(nCr(n, k));
    }
    rows.push(row);
  }
  return rows;
}

const NPR_CASES: AuditCase[] = [
  {
    id: 'npr-vault-pin',
    type: 'npr',
    categoryLabel: 'VAULT LOCK AUDIT',
    title: 'Brass Vault PIN Sequence',
    prompt: 'A gallery vault uses a 3-digit PIN formed from 6 distinct brass tiles (no repeats). How many unique PINs exist?',
    n: 6,
    r: 3,
    itemLabel: 'Tiles',
    slotLabels: ['1st', '2nd', '3rd'],
    expectedOrder: 'npr',
    expectedValue: nPr(6, 3),
    orderWrongHint: 'Under-provisioned! Swapping PIN digits creates a different code—order matters, so use nPr.',
    valueWrongHint: 'For nPr with n = 6, r = 3: multiply 6 × 5 × 4 = 120.',
    successNote: '6P3 = 6 × 5 × 4 = 120 distinct ordered PIN sequences verified.',
  },
  {
    id: 'npr-podium-medals',
    type: 'npr',
    categoryLabel: 'TOURNAMENT BRACKET',
    title: 'Championship Podium Order',
    prompt: 'Award Gold, Silver, and Bronze medals among 5 museum-chess finalists. How many distinct podium rankings exist?',
    n: 5,
    r: 3,
    itemLabel: 'Finalists',
    slotLabels: ['Gold', 'Silver', 'Bronze'],
    expectedOrder: 'npr',
    expectedValue: nPr(5, 3),
    orderWrongHint: 'Order matters! Gold vs. Silver is a different podium outcome—select nPr.',
    valueWrongHint: 'For nPr with n = 5, r = 3: multiply 5 × 4 × 3 = 60.',
    successNote: '5P3 = 5 × 4 × 3 = 60 podium rankings audited.',
  },
  {
    id: 'npr-gallery-cases',
    type: 'npr',
    categoryLabel: 'EXHIBITION SECURITY',
    title: 'Ordered Display Pedestals',
    prompt: 'Assign 2 rare artifacts from 7 vault pieces into the North and South spotlight cases. How many arrangements exist?',
    n: 7,
    r: 2,
    itemLabel: 'Artifacts',
    slotLabels: ['North', 'South'],
    expectedOrder: 'npr',
    expectedValue: nPr(7, 2),
    orderWrongHint: 'Named pedestals mean position matters! Swapping North & South is a new layout—use nPr.',
    valueWrongHint: 'For nPr with n = 7, r = 2: multiply 7 × 6 = 42.',
    successNote: '7P2 = 7 × 6 = 42 spotlight arrangements verified.',
  },
  {
    id: 'npr-guard-roles',
    type: 'npr',
    categoryLabel: 'SECURITY ROSTER',
    title: 'Night-Watch Command Chain',
    prompt: 'Assign Chief, Deputy, and Vault-Key officer roles from 4 senior guards. How many distinct assignments exist?',
    n: 4,
    r: 3,
    itemLabel: 'Guards',
    slotLabels: ['Chief', 'Deputy', 'Key'],
    expectedOrder: 'npr',
    expectedValue: nPr(4, 3),
    orderWrongHint: 'Each officer receives a distinct titled role, so order matters—use nPr.',
    valueWrongHint: 'For nPr with n = 4, r = 3: multiply 4 × 3 × 2 = 24.',
    successNote: '4P3 = 4 × 3 × 2 = 24 command rosters verified.',
  },
];

const NCR_CASES: AuditCase[] = [
  {
    id: 'ncr-curator-panel',
    type: 'ncr',
    categoryLabel: 'COMMITTEE AUDIT',
    title: 'Curator Review Panel',
    prompt: 'Select an unranked committee of 3 exhibition curators from 7 candidates. How many distinct committees can be formed?',
    n: 7,
    r: 3,
    itemLabel: 'Candidates',
    expectedOrder: 'ncr',
    expectedValue: nCr(7, 3),
    orderWrongHint: 'Over-provisioned! Swapping members inside an unranked committee is the same group—use nCr.',
    valueWrongHint: 'For nCr with n = 7, r = 3: (7 × 6 × 5) / (3 × 2 × 1) = 35.',
    successNote: '7C3 = 35 distinct curator committees verified.',
  },
  {
    id: 'ncr-keycard-hand',
    type: 'ncr',
    categoryLabel: 'PASSCARD DECK',
    title: 'Vault Keycard Hand',
    prompt: 'Deal a hand of 2 master keycards from 8 distinct museum zones (order in hand does not matter). How many hands exist?',
    n: 8,
    r: 2,
    itemLabel: 'Keycards',
    expectedOrder: 'ncr',
    expectedValue: nCr(8, 2),
    orderWrongHint: 'Order in a dealt hand does not matter—divide out duplicate orderings using nCr.',
    valueWrongHint: 'For nCr with n = 8, r = 2: (8 × 7) / 2 = 28.',
    successNote: '8C2 = 28 unique keycard pairs verified.',
  },
  {
    id: 'ncr-wildcard-pool',
    type: 'ncr',
    categoryLabel: 'TOURNAMENT BRACKET',
    title: 'Wildcard Bracket Pool',
    prompt: 'Pick 3 wildcard teams from 6 contenders to enter an unseeded qualifying pool. How many team groups are possible?',
    n: 6,
    r: 3,
    itemLabel: 'Contenders',
    expectedOrder: 'ncr',
    expectedValue: nCr(6, 3),
    orderWrongHint: 'An unseeded pool has no rank order—selecting the same 3 teams in any order is 1 group (nCr).',
    valueWrongHint: 'For nCr with n = 6, r = 3: (6 × 5 × 4) / (3 × 2 × 1) = 20.',
    successNote: '6C3 = 20 wildcard pools confirmed.',
  },
  {
    id: 'ncr-gallery-wall',
    type: 'ncr',
    categoryLabel: 'COLLECTION AUDIT',
    title: 'Vault Loan Selection',
    prompt: 'Choose 4 paintings from 6 stored masterpieces to ship together in a crate. How many crate selections exist?',
    n: 6,
    r: 4,
    itemLabel: 'Paintings',
    expectedOrder: 'ncr',
    expectedValue: nCr(6, 4),
    orderWrongHint: 'Inside a shipping crate, order does not change which 4 paintings were chosen—use nCr.',
    valueWrongHint: 'For nCr with n = 6, r = 4: 6C4 = 6C2 = (6 × 5) / 2 = 15.',
    successNote: '6C4 = 15 vault crate combinations verified.',
  },
];

const BINOMIAL_CASES: AuditCase[] = [
  {
    id: 'bin-row5-k2',
    type: 'binomial',
    categoryLabel: 'PASCAL MATRIX',
    title: 'Binomial Expansion Coefficient',
    prompt: 'Find the coefficient of x³y² in the expansion of (x + y)⁵ using Pascal’s Triangle (Row 5, entry k = 2).',
    pascalRow: 5,
    pascalCol: 2,
    expression: '(x + y)⁵',
    targetTerm: 'x³y²',
    expectedValue: nCr(5, 2),
    valueWrongHint: 'In Row 5, add the two entries directly above (4 + 6), or compute C(5, 2) = 10.',
    successNote: 'C(5, 2) = 10 matches Row 5 of Pascal’s Triangle (4 + 6 = 10).',
  },
  {
    id: 'bin-row6-k3',
    type: 'binomial',
    categoryLabel: 'PASCAL MATRIX',
    title: 'Central Bracket Node',
    prompt: 'Audit the missing central coefficient for x³y³ in (x + y)⁶ (Row 6, entry k = 3).',
    pascalRow: 6,
    pascalCol: 3,
    expression: '(x + y)⁶',
    targetTerm: 'x³y³',
    expectedValue: nCr(6, 3),
    valueWrongHint: 'Sum the two parent entries in Row 5 (10 + 10), or compute C(6, 3) = 20.',
    successNote: 'C(6, 3) = 20 locks the central node of Row 6 (10 + 10 = 20).',
  },
  {
    id: 'bin-row6-k2',
    type: 'binomial',
    categoryLabel: 'PASCAL MATRIX',
    title: 'Symmetric Wing Coefficient',
    prompt: 'Find the coefficient of a⁴b² in (a + b)⁶ (Row 6, entry k = 2).',
    pascalRow: 6,
    pascalCol: 2,
    expression: '(a + b)⁶',
    targetTerm: 'a⁴b²',
    expectedValue: nCr(6, 2),
    valueWrongHint: 'Add the two parent cells in Row 5 (5 + 10), or compute C(6, 2) = 15.',
    successNote: 'C(6, 2) = 15 confirmed in Row 6 (5 + 10 = 15).',
  },
  {
    id: 'bin-row7-k3',
    type: 'binomial',
    categoryLabel: 'PASCAL MATRIX',
    title: 'Vault Cipher Weight',
    prompt: 'Compute the coefficient of x⁴y³ in (x + y)⁷ (Row 7, entry k = 3).',
    pascalRow: 7,
    pascalCol: 3,
    expression: '(x + y)⁷',
    targetTerm: 'x⁴y³',
    expectedValue: nCr(7, 3),
    valueWrongHint: 'Sum the two parent entries in Row 6 (15 + 20), or compute C(7, 3) = 35.',
    successNote: 'C(7, 3) = 35 calibrated in Row 7 (15 + 20 = 35).',
  },
];

const CONDITIONAL_CASES: AuditCase[] = [
  {
    id: 'cond-gold-vip',
    type: 'conditional',
    categoryLabel: 'CONDITIONAL AUDIT',
    title: 'Security Badge Narrowing',
    prompt: '12 museum badges: 5 Gold (3 VIP, 2 Staff) and 7 Silver (2 VIP, 5 Staff). Given a badge is Gold, find P(VIP | Gold) in lowest terms.',
    eventALabel: 'VIP Access',
    eventBLabel: 'Gold Badge',
    badgeGroups: [
      { label: 'Gold Badges (Condition B)', color: 'gold', matchesB: true, total: 5, matchesA: 3, labelA: 'VIP', labelNotA: 'Staff' },
      { label: 'Silver Badges (Excluded)', color: 'silver', matchesB: false, total: 7, matchesA: 2, labelA: 'VIP', labelNotA: 'Staff' },
    ],
    expectedNum: 3,
    expectedDen: 5,
    valueWrongHint: 'Narrow the sample space to Gold badges only: n(Gold) = 5, and 3 of them are VIP → 3/5.',
    successNote: 'P(VIP | Gold) = 3/5 using the narrowed Gold sample space.',
  },
  {
    id: 'cond-emerald-vault',
    type: 'conditional',
    categoryLabel: 'CONDITIONAL AUDIT',
    title: 'Restricted Wing Passcards',
    prompt: '14 passcards: 6 Emerald (4 Vault-Cleared, 2 Public) and 8 Sapphire (3 Vault-Cleared, 5 Public). Find P(Vault-Cleared | Emerald) in lowest terms.',
    eventALabel: 'Vault-Cleared',
    eventBLabel: 'Emerald Pass',
    badgeGroups: [
      { label: 'Emerald Pass (Condition B)', color: 'emerald', matchesB: true, total: 6, matchesA: 4, labelA: 'Vault', labelNotA: 'Public' },
      { label: 'Sapphire Pass (Excluded)', color: 'sapphire', matchesB: false, total: 8, matchesA: 3, labelA: 'Vault', labelNotA: 'Public' },
    ],
    expectedNum: 2,
    expectedDen: 3,
    valueWrongHint: 'Among the 6 Emerald passes, 4 are Vault-Cleared: 4/6 simplifies to 2/3.',
    successNote: 'P(Vault | Emerald) = 4/6 = 2/3 verified.',
  },
  {
    id: 'cond-bracket-seeded',
    type: 'conditional',
    categoryLabel: 'CONDITIONAL AUDIT',
    title: 'Tournament Seeded Draw',
    prompt: '15 bracket tokens: 8 Gold Division (2 Seeded, 6 Open) and 7 Silver Division (4 Seeded, 3 Open). Find P(Seeded | Gold) in lowest terms.',
    eventALabel: 'Seeded',
    eventBLabel: 'Gold Division',
    badgeGroups: [
      { label: 'Gold Division (Condition B)', color: 'gold', matchesB: true, total: 8, matchesA: 2, labelA: 'Seed', labelNotA: 'Open' },
      { label: 'Silver Division (Excluded)', color: 'silver', matchesB: false, total: 7, matchesA: 4, labelA: 'Seed', labelNotA: 'Open' },
    ],
    expectedNum: 1,
    expectedDen: 4,
    valueWrongHint: 'Restrict to the 8 Gold Division tokens: 2 are Seeded → 2/8 simplifies to 1/4.',
    successNote: 'P(Seeded | Gold) = 2/8 = 1/4 confirmed.',
  },
  {
    id: 'cond-night-alert',
    type: 'conditional',
    categoryLabel: 'CONDITIONAL AUDIT',
    title: 'Sensor Sector Audit',
    prompt: '16 gallery sensors: 10 North Wing (6 Laser, 4 Motion) and 6 South Wing (2 Laser, 4 Motion). Find P(Laser | North Wing) in lowest terms.',
    eventALabel: 'Laser Sensor',
    eventBLabel: 'North Wing',
    badgeGroups: [
      { label: 'North Wing (Condition B)', color: 'sapphire', matchesB: true, total: 10, matchesA: 6, labelA: 'Laser', labelNotA: 'Motion' },
      { label: 'South Wing (Excluded)', color: 'silver', matchesB: false, total: 6, matchesA: 2, labelA: 'Laser', labelNotA: 'Motion' },
    ],
    expectedNum: 3,
    expectedDen: 5,
    valueWrongHint: 'Narrow to the 10 North Wing sensors: 6 are Laser → 6/10 simplifies to 3/5.',
    successNote: 'P(Laser | North Wing) = 6/10 = 3/5 audited.',
  },
];

function shuffleWithOffset<T>(items: T[], offset: number): T[] {
  const copy = items.slice();
  const shift = ((offset % copy.length) + copy.length) % copy.length;
  return copy.slice(shift).concat(copy.slice(0, shift));
}

/**
 * Builds an 8-case balanced Audit Deck:
 * 2 nPr, 2 nCr, 2 Binomial/Pascal, 2 Conditional Probability, interleaved smoothly.
 */
export function buildAuditDeck(runIndex = 0): AuditCase[] {
  const npr = shuffleWithOffset(NPR_CASES, runIndex);
  const ncr = shuffleWithOffset(NCR_CASES, runIndex);
  const bin = shuffleWithOffset(BINOMIAL_CASES, runIndex);
  const cond = shuffleWithOffset(CONDITIONAL_CASES, runIndex);

  return [
    npr[0],
    ncr[0],
    bin[0],
    cond[0],
    ncr[1],
    npr[1],
    bin[1],
    cond[1],
  ];
}
