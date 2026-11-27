// store.js — the household's ledger: one state object, saved to
// localStorage on every change, seeded with the sample month on first run.

import { SEED_BUDGETS, seedGoals, seedTransactions } from './data.js';
import { monthKey, todayIso } from './money.js';

const STORAGE_KEY = 'hearth-ledger-v1';

let state = null;
const listeners = new Set();

function freshState() {
  return {
    transactions: seedTransactions(),
    budgets: { ...SEED_BUDGETS },
    goals: seedGoals(),
    month: monthKey(todayIso()),
  };
}

export function load() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state = raw ? JSON.parse(raw) : freshState();
    if (!state || !Array.isArray(state.transactions)) state = freshState();
  } catch {
    state = freshState();
  }
  return state;
}

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode); the site still works in-memory.
  }
  for (const fn of listeners) fn(state);
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetDemo() {
  state = freshState();
  save();
}

export function setMonth(key) {
  load().month = key;
  save();
}

export function addTransaction(tx) {
  load().transactions.push({ id: 'tx-' + Date.now().toString(36), ...tx });
  save();
}

export function removeTransaction(id) {
  const s = load();
  s.transactions = s.transactions.filter((t) => t.id !== id);
  save();
}

export function setBudget(categoryId, amount) {
  load().budgets[categoryId] = amount;
  save();
}

export function addGoal(goal) {
  load().goals.push({ id: 'goal-' + Date.now().toString(36), saved: 0, ...goal });
  save();
}

export function contribute(goalId, amount) {
  const goal = load().goals.find((g) => g.id === goalId);
  if (goal) goal.saved = Math.max(0, Math.min(goal.target, goal.saved + amount));
  save();
}
