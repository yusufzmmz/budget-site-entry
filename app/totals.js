// totals.js — turns the raw ledger into the numbers every view shows:
// month income, spending by category and by 50/30/20 bucket, budget pace.

import { CATEGORIES, NEEDS, SAVINGS, WANTS, categoryById } from './data.js';
import { monthKey } from './money.js';

export function monthTransactions(state, key) {
  return state.transactions
    .filter((t) => monthKey(t.date) === key)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function incomeOf(txs) {
  return txs.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
}

export function spentOf(txs) {
  return txs.filter((t) => t.amount < 0).reduce((sum, t) => sum - t.amount, 0);
}

// Map of category id -> amount spent (positive) in the given transactions.
export function spentByCategory(txs) {
  const map = new Map();
  for (const t of txs) {
    if (t.amount >= 0) continue;
    map.set(t.category, (map.get(t.category) || 0) - t.amount);
  }
  return map;
}

// Spending split by the 50/30/20 buckets.
export function bucketTotals(txs) {
  const totals = { [NEEDS]: 0, [WANTS]: 0, [SAVINGS]: 0 };
  for (const t of txs) {
    if (t.amount >= 0) continue;
    const kind = categoryById(t.category).kind;
    if (kind in totals) totals[kind] -= t.amount;
  }
  return totals;
}

// One row per expense category: spent, limit, remaining, share of spend.
export function budgetRows(state, key) {
  const byCat = spentByCategory(monthTransactions(state, key));
  return CATEGORIES.filter((c) => c.kind !== 'income').map((c) => {
    const spent = byCat.get(c.id) || 0;
    const limit = state.budgets[c.id] || 0;
    return { category: c, spent, limit, left: limit - spent };
  }).sort((a, b) => b.spent - a.spent);
}

// Spending for each of the last n months, oldest first, for the trend chart.
export function trendSeries(state, key, n) {
  const [y, m] = key.split('-').map(Number);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 15);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const txs = monthTransactions(state, k);
    out.push({
      key: k,
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      income: incomeOf(txs),
      spent: spentOf(txs),
    });
  }
  return out;
}
