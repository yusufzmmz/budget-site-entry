// forms.js — wires every control on a freshly rendered page:
// the add-transaction and new-goal forms, limit saves, goal
// contributions, bill ticks, the savings planner, deletions and the
// transaction filter.

import { categoryById } from './data.js';
import { fmt, fmtDay } from './money.js';
import { planText } from './views.js';
import * as store from './store.js';

export function wirePage(root, state) {
  const txForm = root.querySelector('#tx-form');
  if (txForm) {
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(txForm);
      const amount = Math.abs(Number(f.get('amount')) || 0);
      if (!amount) return;
      store.addTransaction({
        label: String(f.get('label') || 'Transaction').slice(0, 60),
        amount: f.get('direction') === 'in' ? amount : -amount,
        category: String(f.get('category')),
        date: String(f.get('date')),
      });
    });
  }

  const goalForm = root.querySelector('#goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(goalForm);
      const target = Number(f.get('target') || 0);
      if (!target) return;
      store.addGoal({
        name: String(f.get('name') || 'New goal').slice(0, 48),
        target,
        due: String(f.get('due') || '2027-06'),
      });
    });
  }

  root.querySelectorAll('form[data-action="set-limit"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Math.max(0, Number(new FormData(form).get('limit')) || 0);
      store.setBudget(form.dataset.cat, amount);
    });
  });

  root.querySelectorAll('form[data-action="contribute"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(new FormData(form).get('amount')) || 0;
      if (amount) store.contribute(form.dataset.id, amount);
    });
  });

  root.querySelectorAll('[data-action="toggle-bill"]').forEach((btn) => {
    btn.addEventListener('click', () => store.toggleBillPaid(btn.dataset.id, state.month));
  });

  const calcForm = root.querySelector('#calc-form');
  const calcResult = root.querySelector('#calc-result');
  if (calcForm && calcResult) {
    const update = () => {
      const f = new FormData(calcForm);
      const monthly = Math.max(1, Number(f.get('amount')) || 0);
      const months = Math.max(1, Number(f.get('months')) || 0);
      calcResult.textContent = planText(store.load(), monthly, months);
    };
    calcForm.addEventListener('input', update);
    calcForm.addEventListener('submit', (e) => e.preventDefault());
  }

  root.querySelectorAll('[data-action="delete-tx"]').forEach((btn) => {
    btn.addEventListener('click', () => store.removeTransaction(btn.dataset.id));
  });

  const filter = root.querySelector('#tx-filter');
  const search = root.querySelector('#tx-search');
  const list = root.querySelector('#tx-list');
  if (filter && list) {
    const renderFiltered = () => {
      const want = filter.value;
      const q = (search?.value || '').trim().toLowerCase();
      const txs = store.load().transactions
        .filter((t) => t.date.startsWith(state.month))
        .filter((t) => !want || (want === 'income' ? t.amount > 0 : t.category === want))
        .filter((t) => !q || t.label.toLowerCase().includes(q) || categoryById(t.category).name.toLowerCase().includes(q))
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      list.innerHTML = txs.length ? txs.map((t) => {
        const c = categoryById(t.category);
        return `<li class="tx"><span class="tx-dot" style="background:${c.color}"></span>
          <span class="tx-main"><b>${t.label}</b><small>${fmtDay(t.date)} · ${c.name}</small></span>
          <span class="tx-amt ${t.amount < 0 ? 'out' : 'in'}">${t.amount < 0 ? '−' : '+'}${fmt(Math.abs(t.amount))}</span>
          <button class="btn ghost small" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${t.label}">✕</button></li>`;
      }).join('') : '<li class="empty-note">No entries match that search.</li>';
      list.querySelectorAll('[data-action="delete-tx"]').forEach((btn) => {
        btn.addEventListener('click', () => store.removeTransaction(btn.dataset.id));
      });
    };
    filter.addEventListener('change', renderFiltered);
    if (search) search.addEventListener('input', renderFiltered);
  }
}
