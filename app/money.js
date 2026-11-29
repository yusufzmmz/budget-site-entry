// money.js — currency and date helpers for Hearth & Ledger.
// Everything here is pure: no state, no DOM, so any view can lean on it.

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usdWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function fmt(amount) {
  return usd.format(amount);
}

export function fmtWhole(amount) {
  return usdWhole.format(Math.round(amount));
}

// "2026-11-04" -> "Tue 4 Nov"
export function fmtDay(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
}

// The month key a date belongs to, "2026-11".
export function monthKey(iso) {
  return iso.slice(0, 7);
}

export function monthLabel(key) {
  const d = new Date(key + '-15T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

// Shift a "YYYY-MM" key by n months.
export function shiftMonth(key, n) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 15);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${d.getFullYear()}-${mm}`;
}

// Whole months from key a to key b ("2026-11" -> "2027-06" is 7).
export function monthsBetween(a, b) {
  const [ya, ma] = a.split('-').map(Number);
  const [yb, mb] = b.split('-').map(Number);
  return (yb - ya) * 12 + (mb - ma);
}

export function todayIso() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function clampPct(part, whole) {
  return Math.min(100, pct(part, whole));
}
