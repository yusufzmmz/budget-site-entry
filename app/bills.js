// bills.js — the household's recurring bills: one row per bill in the
// viewed month, with its due date, whether it is ticked paid, and how soon
// it falls due. The tick lives here on the Bills page; the money itself is
// recorded as a transaction, so the two views check each other.

import { fmtDay, todayIso } from './money.js';

function dayDiff(aIso, bIso) {
  const a = new Date(aIso + 'T12:00:00');
  const b = new Date(bIso + 'T12:00:00');
  return Math.round((a - b) / 86400000);
}

// One row per bill for the month key: due date, paid tick, status label.
export function billRows(state, key) {
  const today = todayIso();
  const thisMonth = key === today.slice(0, 7);
  return state.bills.map((bill) => {
    const due = `${key}-${String(bill.dueDay).padStart(2, '0')}`;
    const paid = state.paidBills[`${key}:${bill.id}`] === true;
    let status, tone;
    if (paid) {
      status = 'Paid ✓';
      tone = 'paid';
    } else if (thisMonth) {
      const diff = dayDiff(due, today);
      if (diff === 0) { status = 'Due today'; tone = 'due'; }
      else if (diff > 0) { status = diff === 1 ? 'Due tomorrow' : `Due in ${diff} days`; tone = 'due'; }
      else { status = `Overdue by ${-diff} day${-diff === 1 ? '' : 's'}`; tone = 'overdue'; }
    } else {
      status = `Due ${fmtDay(due)}`;
      tone = 'due';
    }
    return { bill, due, paid, status, tone };
  }).sort((a, b) => (a.paid - b.paid) || (a.bill.dueDay - b.bill.dueDay));
}

export function billsTotals(rows) {
  const total = rows.reduce((s, r) => s + r.bill.amount, 0);
  const paid = rows.filter((r) => r.paid).reduce((s, r) => s + r.bill.amount, 0);
  const unpaid = rows.filter((r) => !r.paid);
  const next = unpaid[0] || null;
  return { total, paid, left: total - paid, next };
}
