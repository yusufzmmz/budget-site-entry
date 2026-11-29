// data.js — the categories a household budgets with, and the sample month
// the site opens with so every page shows real figures at first load.

export const NEEDS = 'Needs';
export const WANTS = 'Wants';
export const SAVINGS = 'Savings';

// kind: which side of the 50/30/20 rule the category sits on.
// color: the slice/bar colour used across every chart.
export const CATEGORIES = [
  { id: 'salary',     name: 'Salary & wages',   kind: 'income',  color: '#5b8c5a' },
  { id: 'other-in',   name: 'Other income',     kind: 'income',  color: '#8aab7c' },
  { id: 'rent',       name: 'Rent & mortgage',  kind: NEEDS,     color: '#c96f4a' },
  { id: 'groceries',  name: 'Groceries',        kind: NEEDS,     color: '#d9a441' },
  { id: 'utilities',  name: 'Utilities & bills', kind: NEEDS,    color: '#7a9e9f' },
  { id: 'transport',  name: 'Transport',        kind: NEEDS,     color: '#6d8ea0' },
  { id: 'health',     name: 'Health & pharmacy', kind: NEEDS,    color: '#a26769' },
  { id: 'kids',       name: 'Kids & school',    kind: NEEDS,     color: '#947eb0' },
  { id: 'dining',     name: 'Eating out',       kind: WANTS,     color: '#e07a5f' },
  { id: 'fun',        name: 'Fun & streaming',  kind: WANTS,     color: '#e3b505' },
  { id: 'shopping',   name: 'Shopping',         kind: WANTS,     color: '#db5461' },
  { id: 'travel',     name: 'Travel & days out', kind: WANTS,    color: '#4d96ff' },
  { id: 'savings',    name: 'Savings transfer', kind: SAVINGS,   color: '#3d8361' },
  { id: 'other-out',  name: 'Everything else',  kind: WANTS,     color: '#9b8ea6' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function expenseCategories() {
  return CATEGORIES.filter((c) => c.kind !== 'income');
}

// Monthly plan the sample household starts with (per category, in dollars).
export const SEED_BUDGETS = {
  rent: 1450, groceries: 620, utilities: 235, transport: 190, health: 120,
  kids: 210, dining: 240, fun: 95, shopping: 260, travel: 150, savings: 480, 'other-out': 80,
};

// t: [date, label, category, amount] — amount negative = money out.
const NOV = [
  ['2026-11-01', 'Paycheck — Maya', 'salary', 2860],
  ['2026-11-01', 'Paycheck — Daniel', 'salary', 2340],
  ['2026-11-01', 'Rent — Maple Street flat', 'rent', -1450],
  ['2026-11-02', 'GreenMart weekly shop', 'groceries', -118.40],
  ['2026-11-03', 'Electric bill', 'utilities', -86.20],
  ['2026-11-03', 'Metro cards topped up', 'transport', -64],
  ['2026-11-04', 'Transfer to savings pot', 'savings', -480],
  ['2026-11-05', 'Pharmacy — prescriptions', 'health', -42.75],
  ['2026-11-06', 'Cinema with the kids', 'fun', -38],
  ['2026-11-07', 'Farmers market', 'groceries', -54.60],
  ['2026-11-08', 'Lunch at Noodle Bar', 'dining', -46.50],
  ['2026-11-09', 'Water bill', 'utilities', -38.90],
  ['2026-11-10', 'School trip contribution', 'kids', -35],
  ['2026-11-11', 'GreenMart weekly shop', 'groceries', -126.85],
  ['2026-11-12', 'Fuel for the car', 'transport', -52.30],
  ['2026-11-13', 'Streaming bundle', 'fun', -27.99],
  ['2026-11-14', 'New winter boots — Sam', 'shopping', -74.99],
  ['2026-11-15', 'Freelance invoice paid', 'other-in', 320],
  ['2026-11-16', 'Internet bill', 'utilities', -59.99],
  ['2026-11-17', 'Dentist check-up', 'health', -65],
  ['2026-11-18', 'GreenMart weekly shop', 'groceries', -109.25],
  ['2026-11-19', 'Train tickets — lake weekend', 'travel', -88],
  ['2026-11-20', 'Birthday dinner out', 'dining', -92.40],
  ['2026-11-21', 'Book club books', 'shopping', -31.50],
  ['2026-11-22', 'Kids swimming lessons', 'kids', -60],
  ['2026-11-23', 'Farmers market', 'groceries', -47.30],
  ['2026-11-24', 'Car service deposit', 'transport', -70],
  ['2026-11-25', 'Coffee & pastries', 'dining', -18.75],
  ['2026-11-26', 'Phone bills', 'utilities', -44.50],
  ['2026-11-27', 'Board games night in', 'fun', -22],
];

// The five months before November, so the trend chart on the overview
// opens with a real pattern instead of one tall bar. Figures vary a
// little month to month the way real household spending does.
const EARLIER_MONTHS = [
  { key: '2026-06', grocery: 438, dining: 121, shop: 88, fun: 64 },
  { key: '2026-07', grocery: 452, dining: 164, shop: 132, fun: 71 },
  { key: '2026-08', grocery: 471, dining: 148, shop: 96, fun: 83 },
  { key: '2026-09', grocery: 445, dining: 132, shop: 210, fun: 58 },
  { key: '2026-10', grocery: 463, dining: 141, shop: 118, fun: 66 },
];

function earlierTransactions() {
  const out = [];
  for (const m of EARLIER_MONTHS) {
    out.push(
      { date: `${m.key}-01`, label: 'Paycheck — Maya', category: 'salary', amount: 2860 },
      { date: `${m.key}-01`, label: 'Paycheck — Daniel', category: 'salary', amount: 2340 },
      { date: `${m.key}-01`, label: 'Rent — Maple Street flat', category: 'rent', amount: -1450 },
      { date: `${m.key}-04`, label: 'Transfer to savings pot', category: 'savings', amount: -480 },
      { date: `${m.key}-09`, label: 'Groceries through the month', category: 'groceries', amount: -m.grocery },
      { date: `${m.key}-13`, label: 'Utilities & bills', category: 'utilities', amount: -228 },
      { date: `${m.key}-17`, label: 'Eating out', category: 'dining', amount: -m.dining },
      { date: `${m.key}-21`, label: 'Shopping', category: 'shopping', amount: -m.shop },
      { date: `${m.key}-24`, label: 'Fun & streaming', category: 'fun', amount: -m.fun },
    );
  }
  return out;
}

export function seedTransactions() {
  const nov = NOV.map(([date, label, category, amount], i) => ({
    id: 'seed-' + (i + 1), date, label, category, amount,
  }));
  const earlier = earlierTransactions().map((t, i) => ({ id: 'seed-e' + (i + 1), ...t }));
  return [...earlier, ...nov];
}

export function seedGoals() {
  return [
    { id: 'goal-emergency', name: 'Emergency cushion', target: 6000, saved: 3650, due: '2027-06' },
    { id: 'goal-holiday', name: 'Summer holiday fund', target: 2400, saved: 940, due: '2027-07' },
    { id: 'goal-laptop', name: 'New laptop for Maya', target: 1100, saved: 1100, due: '2026-12' },
  ];
}

// The household's recurring bills: one row per bill that comes back every
// month. Amounts match the transactions on the Transactions page, so the
// checklist and the ledger agree with each other.
export function seedBills() {
  return [
    { id: 'bill-rent',      name: 'Rent — Maple Street flat', category: 'rent',      amount: 1450,   dueDay: 1,  autopay: true },
    { id: 'bill-electric',  name: 'Electric bill',            category: 'utilities', amount: 86.20,  dueDay: 3,  autopay: true },
    { id: 'bill-metro',     name: 'Metro cards',              category: 'transport', amount: 64,     dueDay: 3,  autopay: false },
    { id: 'bill-water',     name: 'Water bill',               category: 'utilities', amount: 38.90,  dueDay: 9,  autopay: true },
    { id: 'bill-streaming', name: 'Streaming bundle',         category: 'fun',       amount: 27.99,  dueDay: 13, autopay: true },
    { id: 'bill-internet',  name: 'Internet bill',            category: 'utilities', amount: 59.99,  dueDay: 16, autopay: true },
    { id: 'bill-swimming',  name: 'Kids swimming lessons',    category: 'kids',      amount: 60,     dueDay: 22, autopay: false },
    { id: 'bill-phone',     name: 'Phone bills',              category: 'utilities', amount: 44.50,  dueDay: 26, autopay: true },
  ];
}

// Which bills the sample household has already ticked off in the sample
// month (November 2026): everything due by the 16th is paid, the two later
// bills are still open, so the Bills page opens with something left to do.
export function seedPaidBills() {
  return {
    '2026-11:bill-rent': true,
    '2026-11:bill-electric': true,
    '2026-11:bill-metro': true,
    '2026-11:bill-water': true,
    '2026-11:bill-streaming': true,
    '2026-11:bill-internet': true,
  };
}
