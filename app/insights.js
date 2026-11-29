// insights.js — month-over-month comparison: which categories moved most
// against last month, and whether the savings rate held. Everything is
// computed from the ledger, so it stays true when the household adds, edits
// or deletes a transaction.

import { SAVINGS, categoryById } from './data.js';
import { bucketTotals, incomeOf, monthTransactions, spentByCategory } from './totals.js';
import { shiftMonth } from './money.js';

// The categories whose spending moved most vs last month (only categories
// with spending in both months can be compared). Biggest absolute change
// first, up to n rows.
export function monthMovers(state, key, n = 3) {
  const cur = spentByCategory(monthTransactions(state, key));
  const prev = spentByCategory(monthTransactions(state, shiftMonth(key, -1)));
  const rows = [];
  for (const [id, now] of cur) {
    const before = prev.get(id);
    if (!before) continue;
    const change = now - before;
    rows.push({
      category: categoryById(id),
      now,
      before,
      change,
      pct: Math.round((change / before) * 100),
    });
  }
  rows.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  return rows.slice(0, n);
}

// Share of income moved to savings in a month, as a whole percent.
export function savingsRate(state, key) {
  const txs = monthTransactions(state, key);
  const income = incomeOf(txs);
  if (!income) return 0;
  return Math.round((bucketTotals(txs)[SAVINGS] / income) * 100);
}
