import type { BriefToken, ScenarioDef } from './types';

function val(
  placements: Record<string, string | null>,
  tokensById: Record<string, BriefToken>,
  slotId: string
): BriefToken | null {
  const tid = placements[slotId];
  return tid ? tokensById[tid] ?? null : null;
}

export const SCENARIOS: ScenarioDef[] = [
  {
    id: 'coffee-breakeven',
    numberLabel: 'CASE 01',
    shortName: '01 Coffee',
    department: 'ROASTERY POP-UP · BREAK-EVEN',
    title: 'Break-Even Coffee Sales',
    category: 'rate',
    categoryLabel: 'Cost & Revenue Model',
    objective: 'Balance Total Cost against Total Revenue to find the break-even cup volume (x).',
    sentences: [
      {
        id: 'c1-s1',
        segments: [
          { text: 'Running the Saturday sidewalk espresso cart requires ' },
          { tokenId: 'c1-fixed' },
          { text: ' for the market permit and generator fuel.' },
        ],
        verificationProof: 'Fixed overhead confirmed: $120.00',
      },
      {
        id: 'c1-s2',
        segments: [
          { text: 'Each specialty latte uses ' },
          { tokenId: 'c1-unit' },
          { text: ' in espresso beans, oat milk, and compostable cups.' },
        ],
        verificationProof: '40 cups × $1.50/cup = $60.00 variable cost',
      },
      {
        id: 'c1-s3',
        segments: [
          { text: 'Customers pay ' },
          { tokenId: 'c1-price' },
          { text: ' at the window. Solve for ' },
          { tokenId: 'c1-x' },
          { text: ' where total cost equals total revenue.' },
        ],
        verificationProof: '40 cups × $4.50/cup = $180.00 revenue (= $120 + $60)',
      },
    ],
    tokens: [
      {
        id: 'c1-fixed',
        inlineText: '$120 fixed',
        chipLabel: '$120',
        unit: 'fixed $',
        numericValue: 120,
        role: 'fixed',
        sentenceId: 'c1-s1',
      },
      {
        id: 'c1-unit',
        inlineText: '$1.50 / cup',
        chipLabel: '$1.50',
        unit: '$/cup cost',
        numericValue: 1.5,
        role: 'unit_rate',
        sentenceId: 'c1-s2',
      },
      {
        id: 'c1-price',
        inlineText: '$4.50 / cup',
        chipLabel: '$4.50',
        unit: '$/cup sale',
        numericValue: 4.5,
        role: 'sale_rate',
        sentenceId: 'c1-s3',
      },
      {
        id: 'c1-x',
        inlineText: 'x cups',
        chipLabel: 'x',
        unit: 'cups',
        numericValue: null,
        symbol: 'x',
        role: 'unknown',
        sentenceId: 'c1-s3',
      },
    ],
    slots: [
      {
        id: 'fixed_cost',
        label: 'Fixed Cost',
        unitHint: '$',
        acceptedTokenIds: ['c1-fixed'],
        mismatchHints: {
          'c1-unit': 'Check units: $1.50/cup is a per-cup variable rate, not a one-time fixed cost.',
          'c1-price': 'Check units: $4.50/cup is the selling price per cup, not a fixed overhead.',
          'c1-x': 'Fixed cost must be a dollar amount ($), not the unknown cup count.',
        },
        defaultMismatchHint: 'Place the one-time fixed dollar overhead in the Fixed Cost slot.',
      },
      {
        id: 'unit_cost',
        label: 'Unit Cost',
        unitHint: '$/cup',
        acceptedTokenIds: ['c1-unit'],
        mismatchHints: {
          'c1-fixed': 'Check units: fixed cost ($120) should not multiply by cups.',
          'c1-price': '$4.50/cup is revenue collected from customers—put the ingredient cost here.',
          'c1-x': 'Unit cost should be a dollar rate per cup ($/cup), not the cup count.',
        },
        defaultMismatchHint: 'Place the ingredient cost per cup ($/cup) in the Unit Cost slot.',
      },
      {
        id: 'sale_price',
        label: 'Selling Price',
        unitHint: '$/cup',
        acceptedTokenIds: ['c1-price'],
        mismatchHints: {
          'c1-fixed': 'Revenue per cup needs a $/cup rate, not the fixed market permit.',
          'c1-unit': '$1.50/cup is your brewing expense—revenue uses the customer price.',
          'c1-x': 'Place the customer price per cup ($/cup) before the × volume multiplier.',
        },
        defaultMismatchHint: 'Place the customer selling price ($/cup) on the Revenue side.',
      },
      {
        id: 'volume_x',
        label: 'Break-Even Vol',
        unitHint: 'cups',
        acceptedTokenIds: ['c1-x'],
        mismatchHints: {
          'c1-fixed': 'The multiplier on the revenue side must be the unknown volume in cups.',
          'c1-unit': 'Check units: multiplying $/cup by $/cup does not produce dollars.',
          'c1-price': 'You already have a price rate—multiply by the unknown volume (x cups).',
        },
        defaultMismatchHint: 'Multiply Selling Price by the unknown cup volume (x cups).',
      },
    ],
    lhsParts: [
      { kind: 'slot', slotId: 'fixed_cost' },
      { kind: 'op', text: '+' },
      { kind: 'slot', slotId: 'unit_cost' },
      { kind: 'op', text: '×' },
      { kind: 'var', text: 'x' },
    ],
    rhsParts: [
      { kind: 'slot', slotId: 'sale_price' },
      { kind: 'op', text: '×' },
      { kind: 'slot', slotId: 'volume_x' },
    ],
    solution: {
      variableLabel: 'Break-Even Volume',
      solvedValueText: 'x = 40 cups',
      equationExpanded: '$120 + $1.50(40) = $4.50(40)',
      lhsNumericLabel: '$180.00 Cost',
      rhsNumericLabel: '$180.00 Revenue',
      decisionNote: 'Commit funds: selling 40 lattes covers all permit & ingredient costs.',
    },
    evaluateBalance: (placements, tokensById) => {
      const f = val(placements, tokensById, 'fixed_cost');
      const u = val(placements, tokensById, 'unit_cost');
      const p = val(placements, tokensById, 'sale_price');
      const v = val(placements, tokensById, 'volume_x');
      const lhsVal = (f?.numericValue ?? 0) + (u?.numericValue ?? 0) * 40;
      const rhsVal = (p?.numericValue ?? 0) * (v?.symbol === 'x' ? 40 : v?.numericValue ?? 0);
      const diff = rhsVal - lhsVal;
      const tilt = Math.max(-1, Math.min(1, diff / 180));
      return {
        lhsLabel: f || u ? `$${lhsVal.toFixed(0)} Cost` : 'Total Cost',
        rhsLabel: p || v ? `$${rhsVal.toFixed(0)} Rev` : 'Total Revenue',
        tilt,
      };
    },
  },

  {
    id: 'pipe-work-rate',
    numberLabel: 'CASE 02',
    shortName: '02 Pipes',
    department: 'BREWERY TANK ROOM · WORK RATE',
    title: 'Combined Pipe-Fill Work Rates',
    category: 'work',
    categoryLabel: 'Combined Work Model',
    objective: 'Sum both hourly fill rates and multiply by time (t) to complete 1 full cold-brew tank.',
    sentences: [
      {
        id: 'c2-s1',
        segments: [
          { text: 'The main brass inlet fills the reserve tank alone in 6 hours, a rate of ' },
          { tokenId: 'c2-rateA' },
          { text: '.' },
        ],
        verificationProof: 'Main inlet in 2 hrs: 2 × (1/6) = 1/3 of tank',
      },
      {
        id: 'c2-s2',
        segments: [
          { text: 'An auxiliary filter line fills the same tank alone in 3 hours, adding ' },
          { tokenId: 'c2-rateB' },
          { text: '.' },
        ],
        verificationProof: 'Auxiliary line in 2 hrs: 2 × (1/3) = 2/3 of tank',
      },
      {
        id: 'c2-s3',
        segments: [
          { text: 'Opening both valves together for ' },
          { tokenId: 'c2-time' },
          { text: ' fills exactly ' },
          { tokenId: 'c2-job' },
          { text: '.' },
        ],
        verificationProof: 'Combined output: 1/3 + 2/3 = 1 full tank in 2 hrs',
      },
    ],
    tokens: [
      {
        id: 'c2-rateA',
        inlineText: '1/6 tank/hr',
        chipLabel: '1/6',
        unit: 'tank/hr',
        numericValue: 1 / 6,
        role: 'work_rate',
        sentenceId: 'c2-s1',
      },
      {
        id: 'c2-rateB',
        inlineText: '1/3 tank/hr',
        chipLabel: '1/3',
        unit: 'tank/hr',
        numericValue: 1 / 3,
        role: 'work_rate',
        sentenceId: 'c2-s2',
      },
      {
        id: 'c2-time',
        inlineText: 't hrs',
        chipLabel: 't',
        unit: 'hrs',
        numericValue: null,
        symbol: 't',
        role: 'time',
        sentenceId: 'c2-s3',
      },
      {
        id: 'c2-job',
        inlineText: '1 full tank',
        chipLabel: '1',
        unit: 'full tank',
        numericValue: 1,
        role: 'job',
        sentenceId: 'c2-s3',
      },
    ],
    slots: [
      {
        id: 'rate_a',
        label: 'Pipe A Rate',
        unitHint: 'tank/hr',
        acceptedTokenIds: ['c2-rateA', 'c2-rateB'],
        commutativeGroup: 'pipe-rates',
        mismatchHints: {
          'c2-time': 'Check units: hours (t) multiply the combined rate rather than adding to it.',
          'c2-job': '1 full tank is the total completed job on the right side, not an hourly rate.',
        },
        defaultMismatchHint: 'Place an hourly fill rate (tank/hr) inside the combined rate sum.',
      },
      {
        id: 'rate_b',
        label: 'Pipe B Rate',
        unitHint: 'tank/hr',
        acceptedTokenIds: ['c2-rateA', 'c2-rateB'],
        commutativeGroup: 'pipe-rates',
        mismatchHints: {
          'c2-time': 'Check units: hours (t) multiply the combined rate rather than adding to it.',
          'c2-job': '1 full tank is the target job volume, not an hourly pipe rate.',
        },
        defaultMismatchHint: 'Place the second pipe fill rate (tank/hr) here.',
      },
      {
        id: 'shared_time',
        label: 'Elapsed Time',
        unitHint: 'hrs',
        acceptedTokenIds: ['c2-time'],
        mismatchHints: {
          'c2-rateA': 'You need time in hours (t hrs) to cancel /hr into total tanks filled.',
          'c2-rateB': 'You need time in hours (t hrs) to cancel /hr into total tanks filled.',
          'c2-job': '1 full tank is the finished target, not the unknown fill time.',
        },
        defaultMismatchHint: 'Multiply the combined rate by the shared elapsed time (t hrs).',
      },
      {
        id: 'total_job',
        label: 'Target Job',
        unitHint: 'tanks',
        acceptedTokenIds: ['c2-job'],
        mismatchHints: {
          'c2-rateA': 'The right side represents the completed job (1 full tank), not an hourly rate.',
          'c2-rateB': 'The right side represents the completed job (1 full tank), not an hourly rate.',
          'c2-time': 'Time (t hrs) belongs on the left multiplying the combined fill rate.',
        },
        defaultMismatchHint: 'Set the right side equal to the completed job (1 full tank).',
      },
    ],
    lhsParts: [
      { kind: 'op', text: '(' },
      { kind: 'slot', slotId: 'rate_a' },
      { kind: 'op', text: '+' },
      { kind: 'slot', slotId: 'rate_b' },
      { kind: 'op', text: ')' },
      { kind: 'op', text: '×' },
      { kind: 'slot', slotId: 'shared_time' },
    ],
    rhsParts: [{ kind: 'slot', slotId: 'total_job' }],
    solution: {
      variableLabel: 'Combined Fill Time',
      solvedValueText: 't = 2 hours',
      equationExpanded: '(1/6 + 1/3) × 2 = 1 tank',
      lhsNumericLabel: '1.00 Tank Filled',
      rhsNumericLabel: '1.00 Target Tank',
      decisionNote: 'Schedule shift: reserve tank fills completely in 2.0 hours with both valves open.',
    },
    evaluateBalance: (placements, tokensById) => {
      const a = val(placements, tokensById, 'rate_a');
      const b = val(placements, tokensById, 'rate_b');
      const t = val(placements, tokensById, 'shared_time');
      const j = val(placements, tokensById, 'total_job');
      const lhsVal = ((a?.numericValue ?? 0) + (b?.numericValue ?? 0)) * (t?.symbol === 't' ? 2 : t?.numericValue ?? 0);
      const rhsVal = j?.numericValue ?? 0;
      const diff = rhsVal - lhsVal;
      const tilt = Math.max(-1, Math.min(1, diff));
      return {
        lhsLabel: a || b || t ? `${lhsVal.toFixed(2)} Tank` : 'Work Done',
        rhsLabel: j ? `${rhsVal.toFixed(2)} Target` : 'Target Job',
        tilt,
      };
    },
  },

  {
    id: 'solution-mixture',
    numberLabel: 'CASE 03',
    shortName: '03 Mixture',
    department: 'BOTANICAL LAB · SOLUTION MIXTURE',
    title: 'Botanical Concentrate Blend',
    category: 'mixture',
    categoryLabel: 'Concentration Model',
    objective: 'Balance pure extract liters from the base and booster against the final 30% batch.',
    sentences: [
      {
        id: 'c3-s1',
        segments: [
          { text: 'The blending vat starts with ' },
          { tokenId: 'c3-volA' },
          { text: ' of a mild ' },
          { tokenId: 'c3-concA' },
          { text: ' botanical base.' },
        ],
        verificationProof: 'Base extract: 10 L × 20% = 2.0 L pure botanical',
      },
      {
        id: 'c3-s2',
        segments: [
          { text: 'The chemist pours in x L of a stronger ' },
          { tokenId: 'c3-concB' },
          { text: ' concentrate booster.' },
        ],
        verificationProof: 'Booster extract: 5 L × 50% = 2.5 L pure botanical',
      },
      {
        id: 'c3-s3',
        segments: [
          { text: 'The finished (10 + x) L batch must test at exactly ' },
          { tokenId: 'c3-target' },
          { text: ' before bottling.' },
        ],
        verificationProof: 'Final batch: 15 L × 30% = 4.5 L (= 2.0 L + 2.5 L)',
      },
    ],
    tokens: [
      {
        id: 'c3-volA',
        inlineText: '10 L',
        chipLabel: '10 L',
        unit: 'base vol',
        numericValue: 10,
        role: 'volume',
        sentenceId: 'c3-s1',
      },
      {
        id: 'c3-concA',
        inlineText: '20% base',
        chipLabel: '0.20',
        unit: '20% conc',
        numericValue: 0.2,
        role: 'concentration',
        sentenceId: 'c3-s1',
      },
      {
        id: 'c3-concB',
        inlineText: '50% booster',
        chipLabel: '0.50',
        unit: '50% conc',
        numericValue: 0.5,
        role: 'concentration',
        sentenceId: 'c3-s2',
      },
      {
        id: 'c3-target',
        inlineText: '30% target',
        chipLabel: '0.30',
        unit: '30% final',
        numericValue: 0.3,
        role: 'concentration',
        sentenceId: 'c3-s3',
      },
    ],
    slots: [
      {
        id: 'base_vol',
        label: 'Base Volume',
        unitHint: 'L',
        acceptedTokenIds: ['c3-volA'],
        mismatchHints: {
          'c3-concA': 'Check units: place the starting liter volume (10 L) before the base %.',
          'c3-concB': 'Check units: a concentration % cannot replace the base volume in liters.',
          'c3-target': 'Check units: 30% is the final batch concentration, not a liter volume.',
        },
        defaultMismatchHint: 'Place the starting base volume (10 L) here.',
      },
      {
        id: 'base_conc',
        label: 'Base Conc.',
        unitHint: '%',
        acceptedTokenIds: ['c3-concA'],
        mismatchHints: {
          'c3-volA': '10 L is the volume—multiply it by the 20% base concentration.',
          'c3-concB': '50% belongs to the booster (x L), not the 10 L base batch.',
          'c3-target': '30% is the target concentration of the combined (10 + x) L batch.',
        },
        defaultMismatchHint: 'Pair the 10 L base with its 20% concentration.',
      },
      {
        id: 'boost_conc',
        label: 'Booster Conc.',
        unitHint: '%',
        acceptedTokenIds: ['c3-concB'],
        mismatchHints: {
          'c3-volA': 'Check units: x L is already a volume—multiply by the booster %.',
          'c3-concA': '20% is the base concentration; x L is the 50% booster.',
          'c3-target': '30% is the final target concentration, not the incoming booster.',
        },
        defaultMismatchHint: 'Multiply the added booster volume (x L) by 50%.',
      },
      {
        id: 'target_conc',
        label: 'Target Conc.',
        unitHint: '%',
        acceptedTokenIds: ['c3-target'],
        mismatchHints: {
          'c3-volA': 'Check units: (10 + x) L is already total volume—multiply by the target %.',
          'c3-concA': '20% is the starting base; the finished batch must hit 30%.',
          'c3-concB': '50% is the raw booster; the finished blend targets 30%.',
        },
        defaultMismatchHint: 'Multiply total batch volume (10 + x) by the 30% target concentration.',
      },
    ],
    lhsParts: [
      { kind: 'slot', slotId: 'base_vol' },
      { kind: 'op', text: '×' },
      { kind: 'slot', slotId: 'base_conc' },
      { kind: 'op', text: '+' },
      { kind: 'var', text: 'x' },
      { kind: 'op', text: '×' },
      { kind: 'slot', slotId: 'boost_conc' },
    ],
    rhsParts: [
      { kind: 'var', text: '(10 + x)' },
      { kind: 'op', text: '×' },
      { kind: 'slot', slotId: 'target_conc' },
    ],
    solution: {
      variableLabel: 'Booster Required',
      solvedValueText: 'x = 5 L booster',
      equationExpanded: '10(0.20) + 5(0.50) = 15(0.30)',
      lhsNumericLabel: '4.50 L Pure',
      rhsNumericLabel: '4.50 L Pure',
      decisionNote: 'Approve batch: add 5 L of 50% booster to produce 15 L at exactly 30%.',
    },
    evaluateBalance: (placements, tokensById) => {
      const vA = val(placements, tokensById, 'base_vol');
      const cA = val(placements, tokensById, 'base_conc');
      const cB = val(placements, tokensById, 'boost_conc');
      const cT = val(placements, tokensById, 'target_conc');
      const lhsVal = (vA?.numericValue ?? 0) * (cA?.numericValue ?? 0) + 5 * (cB?.numericValue ?? 0);
      const rhsVal = 15 * (cT?.numericValue ?? 0);
      const diff = rhsVal - lhsVal;
      const tilt = Math.max(-1, Math.min(1, diff / 4.5));
      return {
        lhsLabel: vA || cA || cB ? `${lhsVal.toFixed(1)} L Pure` : 'Input Extract',
        rhsLabel: cT ? `${rhsVal.toFixed(1)} L Pure` : 'Final Extract',
        tilt,
      };
    },
  },

  {
    id: 'fleet-budget',
    numberLabel: 'CASE 04',
    shortName: '04 Fleet',
    department: 'BAKERY LOGISTICS · BUDGET CAP',
    title: 'Delivery Route Budget Cap',
    category: 'budget',
    categoryLabel: 'Linear Budget Model',
    objective: 'Model fixed depot costs plus per-mile fuel against the weekly budget cap to find max miles (m).',
    sentences: [
      {
        id: 'c4-s1',
        segments: [
          { text: 'Weekly delivery operations are strictly capped at ' },
          { tokenId: 'c4-cap' },
          { text: ' across all city routes.' },
        ],
        verificationProof: 'Total weekly spend equals the $460.00 cap',
      },
      {
        id: 'c4-s2',
        segments: [
          { text: 'Van insurance and depot parking require ' },
          { tokenId: 'c4-fixed' },
          { text: ' every week before a single mile is driven.' },
        ],
        verificationProof: 'Fixed depot overhead confirmed: $160.00',
      },
      {
        id: 'c4-s3',
        segments: [
          { text: 'Fuel and wear average ' },
          { tokenId: 'c4-rate' },
          { text: ' over ' },
          { tokenId: 'c4-miles' },
          { text: ' of bread deliveries.' },
        ],
        verificationProof: '400 miles × $0.75/mi = $300.00 ($160 + $300 = $460)',
      },
    ],
    tokens: [
      {
        id: 'c4-cap',
        inlineText: '$460 cap',
        chipLabel: '$460',
        unit: 'weekly cap',
        numericValue: 460,
        role: 'cap',
        sentenceId: 'c4-s1',
      },
      {
        id: 'c4-fixed',
        inlineText: '$160 fixed',
        chipLabel: '$160',
        unit: 'depot $',
        numericValue: 160,
        role: 'fixed',
        sentenceId: 'c4-s2',
      },
      {
        id: 'c4-rate',
        inlineText: '$0.75 / mi',
        chipLabel: '$0.75',
        unit: '$/mile',
        numericValue: 0.75,
        role: 'unit_rate',
        sentenceId: 'c4-s3',
      },
      {
        id: 'c4-miles',
        inlineText: 'm miles',
        chipLabel: 'm',
        unit: 'miles',
        numericValue: null,
        symbol: 'm',
        role: 'unknown',
        sentenceId: 'c4-s3',
      },
    ],
    slots: [
      {
        id: 'depot_fixed',
        label: 'Fixed Depot',
        unitHint: '$',
        acceptedTokenIds: ['c4-fixed'],
        mismatchHints: {
          'c4-cap': '$460 is the total weekly ceiling on the right side, not the depot fee.',
          'c4-rate': 'Check units: $0.75/mile varies with distance, so it multiplies by miles.',
          'c4-miles': 'Fixed depot overhead must be a flat dollar cost ($160).',
        },
        defaultMismatchHint: 'Place the flat weekly depot & insurance fee ($160) here.',
      },
      {
        id: 'mile_rate',
        label: 'Cost / Mile',
        unitHint: '$/mi',
        acceptedTokenIds: ['c4-rate'],
        mismatchHints: {
          'c4-fixed': 'Check units: fixed depot cost ($160) does not multiply by miles.',
          'c4-cap': 'Check units: the $460 budget cap belongs on the right side.',
          'c4-miles': 'Place the per-mile fuel rate ($0.75/mi) before the distance multiplier.',
        },
        defaultMismatchHint: 'Place the per-mile fuel & maintenance rate ($0.75/mi) here.',
      },
      {
        id: 'route_miles',
        label: 'Distance',
        unitHint: 'miles',
        acceptedTokenIds: ['c4-miles'],
        mismatchHints: {
          'c4-fixed': 'Check units: multiply $/mi by miles (m) so units cancel to dollars.',
          'c4-rate': 'You already placed a $/mi rate—multiply by unknown distance (m miles).',
          'c4-cap': '$460 is the total budget cap, not a distance in miles.',
        },
        defaultMismatchHint: 'Multiply the per-mile rate by the route distance (m miles).',
      },
      {
        id: 'weekly_cap',
        label: 'Weekly Cap',
        unitHint: '$ total',
        acceptedTokenIds: ['c4-cap'],
        mismatchHints: {
          'c4-fixed': '$160 is only the fixed depot share; total spend balances against $460.',
          'c4-rate': 'The right side is the total dollar budget ($460), not a per-mile rate.',
          'c4-miles': 'Distance (m miles) belongs on the left side multiplying $0.75/mi.',
        },
        defaultMismatchHint: 'Set the equation equal to the $460 weekly budget cap.',
      },
    ],
    lhsParts: [
      { kind: 'slot', slotId: 'depot_fixed' },
      { kind: 'op', text: '+' },
      { kind: 'slot', slotId: 'mile_rate' },
      { kind: 'op', text: '×' },
      { kind: 'slot', slotId: 'route_miles' },
    ],
    rhsParts: [{ kind: 'slot', slotId: 'weekly_cap' }],
    solution: {
      variableLabel: 'Max Route Allowance',
      solvedValueText: 'm = 400 miles',
      equationExpanded: '$160 + $0.75(400) = $460',
      lhsNumericLabel: '$460.00 Spend',
      rhsNumericLabel: '$460.00 Cap',
      decisionNote: 'Approve dispatch: fleet can safely run up to 400 delivery miles this week.',
    },
    evaluateBalance: (placements, tokensById) => {
      const f = val(placements, tokensById, 'depot_fixed');
      const r = val(placements, tokensById, 'mile_rate');
      const m = val(placements, tokensById, 'route_miles');
      const c = val(placements, tokensById, 'weekly_cap');
      const lhsVal = (f?.numericValue ?? 0) + (r?.numericValue ?? 0) * (m?.symbol === 'm' ? 400 : m?.numericValue ?? 0);
      const rhsVal = c?.numericValue ?? 0;
      const diff = rhsVal - lhsVal;
      const tilt = Math.max(-1, Math.min(1, diff / 460));
      return {
        lhsLabel: f || r || m ? `$${lhsVal.toFixed(0)} Spend` : 'Weekly Spend',
        rhsLabel: c ? `$${rhsVal.toFixed(0)} Cap` : 'Budget Cap',
        tilt,
      };
    },
  },
];
