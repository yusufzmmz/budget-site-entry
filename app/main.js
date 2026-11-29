// main.js — the router. Hash routes keep every page reachable by a link
// and working from a plain static server: #/ #/budget #/bills
// #/transactions #/goals #/guide. Re-renders whenever the store changes.

import * as store from './store.js';
import { shiftMonth } from './money.js';
import { billsView, budgetView, goalsView, guideView, overviewView, transactionsView } from './views.js';
import { wirePage } from './forms.js';

const ROUTES = {
  '/': overviewView,
  '/budget': budgetView,
  '/bills': billsView,
  '/transactions': transactionsView,
  '/goals': goalsView,
  '/guide': guideView,
};

function currentRoute() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

function render() {
  const state = store.load();
  const route = currentRoute();
  const main = document.querySelector('#page');
  main.innerHTML = ROUTES[route](state);
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
  });
  wirePage(main, state);
  wireMonthButtons(main);
}

function wireMonthButtons(root) {
  root.querySelectorAll('[data-action="month-prev"]').forEach((b) =>
    b.addEventListener('click', () => store.setMonth(shiftMonth(store.load().month, -1))));
  root.querySelectorAll('[data-action="month-next"]').forEach((b) =>
    b.addEventListener('click', () => store.setMonth(shiftMonth(store.load().month, 1))));
}

document.querySelector('#reset-demo').addEventListener('click', () => {
  store.resetDemo();
  location.hash = '#/';
});

window.addEventListener('hashchange', render);
store.subscribe(render);
render();
