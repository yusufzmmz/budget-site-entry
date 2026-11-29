// views.js — one render function per page. Each returns the HTML for the
// route; forms.js wires the controls afterwards by data-action.

import { CATEGORIES, NEEDS, SAVINGS, WANTS, categoryById, expenseCategories } from './data.js';
import { clampPct, fmt, fmtDay, fmtWhole, monthLabel, monthsBetween, pct, shiftMonth } from './money.js';
import { donutChart, trendChart } from './charts.js';
import { budgetRows, bucketTotals, incomeOf, monthTransactions, periodTotals, spentOf, trendSeries } from './totals.js';
import { billRows, billsTotals } from './bills.js';
import { monthMovers, savingsRate } from './insights.js';

export function monthBar(state) {
  return `<div class="monthbar">
    <button class="btn ghost" data-action="month-prev" aria-label="Previous month">‹</button>
    <h2>${monthLabel(state.month)}</h2>
    <button class="btn ghost" data-action="month-next" aria-label="Next month">›</button>
  </div>`;
}

function summaryCards(state) {
  const txs = monthTransactions(state, state.month);
  const income = incomeOf(txs);
  const spent = spentOf(txs);
  const saved = bucketTotals(txs)[SAVINGS];
  const left = income - spent;
  const rate = income ? Math.round((saved / income) * 100) : 0;
  return `<section class="cards">
    <article class="card"><h3>Money in</h3><p class="big">${fmtWhole(income)}</p><p class="note">paychecks &amp; other income</p></article>
    <article class="card"><h3>Money out</h3><p class="big">${fmtWhole(spent)}</p><p class="note">across ${txs.filter((t) => t.amount < 0).length} payments</p></article>
    <article class="card"><h3>Left to plan</h3><p class="big ${left < 0 ? 'over' : ''}">${fmtWhole(left)}</p><p class="note">${left < 0 ? 'over budget this month — see Budget' : 'still unspent this month'}</p></article>
    <article class="card"><h3>Put aside</h3><p class="big">${fmtWhole(saved)}</p><p class="note">${rate}% of income moved to savings</p></article>
  </section>`;
}

function ruleBar(state) {
  const txs = monthTransactions(state, state.month);
  const income = incomeOf(txs) || 1;
  const b = bucketTotals(txs);
  const rows = [
    { name: NEEDS, target: 50, actual: pct(b[NEEDS], income), color: '#c96f4a', hint: 'rent, food, bills, getting around' },
    { name: WANTS, target: 30, actual: pct(b[WANTS], income), color: '#e07a5f', hint: 'eating out, fun, shopping, trips' },
    { name: SAVINGS, target: 20, actual: pct(b[SAVINGS], income), color: '#3d8361', hint: 'money moved to your pots' },
  ];
  const items = rows.map((r) => `
    <div class="rule-row">
      <div class="rule-head"><b>${r.name}</b><span>${r.actual}% of income · aim ${r.target}%</span></div>
      <div class="track"><div class="fill" style="width:${Math.min(100, r.actual)}%;background:${r.color}"></div><i class="aim" style="left:${r.target}%"></i></div>
      <p class="note">${r.hint}</p>
    </div>`).join('');
  return `<section class="panel"><h3>The 50 / 30 / 20 shape of this month</h3>${items}
    <p class="note">The marker on each bar is the guideline. <a href="#/guide">How the rule works →</a></p></section>`;
}

export function overviewView(state) {
  const txs = monthTransactions(state, state.month);
  const rows = budgetRows(state, state.month);
  const recent = txs.slice(0, 6).map(txRow).join('');
  const goals = state.goals.map(goalMini).join('');
  return `${monthBar(state)}${summaryCards(state)}${yearStrip(state)}${insightsPanel(state)}
  <div class="cols">
    <section class="panel"><h3>Where the money went</h3>${donutChart(rows)}</section>
    <section class="panel"><h3>Last six months</h3>${trendChart(trendSeries(state, state.month, 6))}
      <p class="note">Add a transaction dated in any month and its bar updates here.</p></section>
  </div>
  ${ruleBar(state)}
  <div class="cols">
    <section class="panel"><h3>Recent activity</h3><ul class="tx-list">${recent || '<li class="empty-note">Nothing recorded this month yet.</li>'}</ul>
      <p><a class="btn small" href="#/transactions">See all &amp; add your own</a></p></section>
    <section class="panel"><h3>Savings goals</h3>${goals}<p><a class="btn small" href="#/goals">Open goals</a></p></section>
  </div>`;
}

// "So far" strip: what the household has taken in, spent and saved across
// the months behind the trend chart, so the overview answers the year as
// well as the month.
function yearStrip(state) {
  const t = periodTotals(state, state.month, 6);
  if (!t.firstKey || !t.income) return '';
  return `<p class="ytd">${monthLabel(t.firstKey)} – ${monthLabel(t.lastKey)}:
    <b>${fmtWhole(t.income)}</b> came in · <b>${fmtWhole(t.spent)}</b> went out ·
    <b>${fmtWhole(t.saved)}</b> of it moved to savings.</p>`;
}

// "How this month compares": the categories that moved most against last
// month, plus whether the savings rate held. Computed from the ledger, so
// it follows any transaction the household adds or deletes.
function insightsPanel(state) {
  const movers = monthMovers(state, state.month, 3);
  const rate = savingsRate(state, state.month);
  const prevRate = savingsRate(state, shiftMonth(state.month, -1));
  const rateWord = rate > prevRate ? 'up' : rate < prevRate ? 'down' : 'steady';
  const items = movers.map((m) => {
    const dir = m.change > 0 ? '▲' : m.change < 0 ? '▼' : '—';
    const word = m.change > 0 ? 'more' : m.change < 0 ? 'less' : 'the same';
    return `<li class="tx insight-row"><span class="tx-dot" style="background:${m.category.color}"></span>
      <span class="tx-main"><b>${m.category.name}</b><small>${fmtWhole(m.before)} last month → ${fmtWhole(m.now)} this month</small></span>
      <span class="tx-amt">${dir} ${fmtWhole(Math.abs(m.change))} <small>${Math.abs(m.pct)}% ${word}</small></span></li>`;
  }).join('');
  return `<section class="panel"><h3>How this month compares</h3>
    <ul class="tx-list">${items || '<li class="empty-note">Not enough history yet to compare months.</li>'}</ul>
    <p class="note">Savings rate ${rate}% of income this month — ${rateWord} from ${prevRate}% last month.
    The two biggest wants, eating out and shopping, usually decide the month.</p></section>`;
}

export function txRow(t) {
  return `<li class="tx">${txRowInner(t)}</li>`;
}

function goalMini(g) {
  const p = clampPct(g.saved, g.target);
  return `<div class="goal-mini"><div class="goal-head"><b>${g.name}</b><span>${fmtWhole(g.saved)} of ${fmtWhole(g.target)}</span></div>
    <div class="track"><div class="fill" style="width:${p}%;background:#3d8361"></div></div></div>`;
}

export function budgetView(state) {
  const rows = budgetRows(state, state.month);
  const items = rows.map((r) => {
    const used = r.limit ? clampPct(r.spent, r.limit) : 0;
    const state2 = r.left < 0 ? 'over' : used >= 85 ? 'close' : 'fine';
    const word = r.left < 0 ? `${fmtWhole(-r.left)} over` : `${fmtWhole(r.left)} left`;
    return `<article class="budget-row ${state2}">
      <div class="budget-head"><span class="tx-dot" style="background:${r.category.color}"></span>
        <b>${r.category.name}</b><span class="kind">${r.category.kind}</span>
        <span class="budget-nums">${fmtWhole(r.spent)} <small>of</small> ${fmtWhole(r.limit)} · <em>${word}</em></span></div>
      <div class="track big"><div class="fill" style="width:${used}%;background:${r.category.color}"></div></div>
      <form class="limit-form" data-action="set-limit" data-cat="${r.category.id}">
        <label>Monthly limit $ <input type="number" name="limit" min="0" step="5" value="${r.limit}"></label>
        <button class="btn small" type="submit">Save limit</button>
      </form>
    </article>`;
  }).join('');
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  return `${monthBar(state)}
  <section class="panel"><h3>Monthly limits — ${monthLabel(state.month)}</h3>
    <p class="note">Planned ${fmtWhole(totalLimit)} · spent ${fmtWhole(totalSpent)} so far. Change any limit and save it; the bars update everywhere.</p>
    ${items}</section>`;
}

export function billsView(state) {
  const rows = billRows(state, state.month);
  const t = billsTotals(rows);
  const items = rows.map((r) => {
    const c = categoryById(r.bill.category);
    return `<li class="tx bill-row ${r.tone}">
      <span class="tx-dot" style="background:${c.color}"></span>
      <span class="tx-main"><b>${r.bill.name}</b>
        <small>Due ${fmtDay(r.due)} · ${c.name}${r.bill.autopay ? ' · autopay on' : ''}</small></span>
      <span class="tx-amt">${fmt(r.bill.amount)}</span>
      <span class="bill-status ${r.tone}">${r.status}</span>
      <button class="btn ghost small" data-action="toggle-bill" data-id="${r.bill.id}">${r.paid ? 'Undo' : 'Mark paid'}</button>
    </li>`;
  }).join('');
  const next = t.next
    ? `<p class="note">Next up: <b>${t.next.bill.name}</b> — ${fmt(t.next.bill.amount)}, ${t.next.status.toLowerCase()} (${fmtDay(t.next.due)}).</p>`
    : `<p class="note">Every bill this month is ticked paid. 🎉</p>`;
  return `${monthBar(state)}
  <section class="cards">
    <article class="card"><h3>Bills this month</h3><p class="big">${fmtWhole(t.total)}</p><p class="note">across ${rows.length} recurring bills</p></article>
    <article class="card"><h3>Ticked paid</h3><p class="big">${fmtWhole(t.paid)}</p><p class="note">${rows.filter((r) => r.paid).length} of ${rows.length} bills done</p></article>
    <article class="card"><h3>Still to pay</h3><p class="big ${t.left > 0 ? 'over' : ''}">${fmtWhole(t.left)}</p><p class="note">${t.left > 0 ? 'left before the month ends' : 'nothing outstanding'}</p></article>
    <article class="card"><h3>Biggest bill</h3><p class="big">${fmtWhole(Math.max(...rows.map((r) => r.bill.amount)))}</p><p class="note">rent, due on the 1st</p></article>
  </section>
  <section class="panel"><h3>Recurring bills — ${monthLabel(state.month)}</h3>
    ${next}
    <ul class="tx-list">${items}</ul>
    <p class="note">Tick each bill when you pay it — the tick lives here, the money itself is
    recorded on the Transactions page, so the two check each other. Flip to another month to
    see that month's bills.</p></section>`;
}

export function transactionsView(state) {
  const txs = monthTransactions(state, state.month);
  const catOptions = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  const list = txs.map((t) => `<li class="tx">${txRowInner(t)}
    <button class="btn ghost small" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${t.label}">✕</button></li>`).join('');
  return `${monthBar(state)}
  <div class="cols">
    <section class="panel"><h3>Add a transaction</h3>
      <form id="tx-form" class="stack-form">
        <label>What was it?<input name="label" required maxlength="60" placeholder="e.g. Weekly shop at GreenMart"></label>
        <label>Amount $<input name="amount" type="number" step="0.01" min="0.01" required placeholder="0.00"></label>
        <label>Type<select name="direction"><option value="out">Money out</option><option value="in">Money in</option></select></label>
        <label>Category<select name="category">${catOptions}</select></label>
        <label>Date<input name="date" type="date" required value="${state.month}-15"></label>
        <button class="btn" type="submit">Add transaction</button>
      </form>
      <p class="note">Saved in this browser only — your figures never leave the device.</p>
    </section>
    <section class="panel"><h3>${monthLabel(state.month)} — ${txs.length} entries</h3>
      <label class="filter-label">Show only <select id="tx-filter">
        <option value="">Every category</option>${expenseCategories().map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}
        <option value="income">Income</option></select></label>
      <label class="filter-label">Search <input id="tx-search" type="search" placeholder="e.g. GreenMart or dentist"></label>
      <ul class="tx-list" id="tx-list">${list || '<li class="empty-note">Nothing recorded this month yet.</li>'}</ul>
    </section>
  </div>`;
}

function txRowInner(t) {
  const c = categoryById(t.category);
  return `<span class="tx-dot" style="background:${c.color}"></span>
    <span class="tx-main"><b>${t.label}</b><small>${fmtDay(t.date)} · ${c.name}</small></span>
    <span class="tx-amt ${t.amount < 0 ? 'out' : 'in'}">${t.amount < 0 ? '−' : '+'}${fmt(Math.abs(t.amount))}</span>`;
}

export function goalsView(state) {
  const cards = state.goals.map((g) => {
    const p = clampPct(g.saved, g.target);
    const done = g.saved >= g.target;
    const left = Math.max(0, g.target - g.saved);
    const months = Math.max(1, monthsBetween(state.month, g.due));
    const pace = done ? 0 : Math.ceil(left / months);
    const paceLine = done
      ? 'Reached — spend it on what it was for, or let it roll into the next goal.'
      : `To reach it by ${g.due}, put aside ${fmtWhole(pace)} a month from now (${months} month${months === 1 ? '' : 's'} left).`;
    return `<article class="goal-card">
      <h3>${g.name} ${done ? '<span class="badge">Reached 🎉</span>' : ''}</h3>
      <p class="big">${fmtWhole(g.saved)} <small>of ${fmtWhole(g.target)}</small></p>
      <div class="track big"><div class="fill" style="width:${p}%;background:#3d8361"></div></div>
      <p class="note">${p}% there · target month ${g.due} · ${fmtWhole(left)} to go</p>
      <p class="note">${paceLine}</p>
      <form class="limit-form" data-action="contribute" data-id="${g.id}">
        <label>Add $ <input type="number" name="amount" min="1" step="1" value="25"></label>
        <button class="btn small" type="submit">Put money in</button>
      </form>
    </article>`;
  }).join('');
  return `<section class="panel"><h3>Your savings pots</h3>
    <p class="note">Every pot below is real: add money and the bar moves, here and on the overview.</p>
    <div class="goal-grid">${cards}</div></section>
  <section class="panel"><h3>Start a new goal</h3>
    <form id="goal-form" class="stack-form inline">
      <label>Goal name<input name="name" required maxlength="48" placeholder="e.g. Rainy-day fund"></label>
      <label>Target $<input name="target" type="number" min="1" step="1" required placeholder="1000"></label>
      <label>By month<input name="due" type="month" required value="2027-06"></label>
      <button class="btn" type="submit">Create goal</button>
    </form></section>
  <section class="panel"><h3>What-if planner</h3>
    <p class="note">Work out what a steady habit buys: pick a monthly amount and a run of months.</p>
    <form id="calc-form" class="stack-form inline">
      <label>Save $ a month<input id="calc-amount" name="amount" type="number" min="1" step="5" value="100"></label>
      <label>For how many months<input id="calc-months" name="months" type="number" min="1" step="1" value="12"></label>
    </form>
    <p class="calc-result" id="calc-result">${planText(state, 100, 12)}</p></section>`;
}

// One line for the what-if planner: what the habit adds up to, and which
// open goal it would finish. forms.js calls this on every keystroke.
export function planText(state, monthly, months) {
  const total = monthly * months;
  const open = state.goals
    .filter((g) => g.saved < g.target)
    .map((g) => ({ g, left: g.target - g.saved }))
    .sort((a, b) => a.left - b.left);
  const finished = open.filter((o) => o.left <= total).map((o) => o.g.name);
  const first = open[0];
  const firstLine = first
    ? ` At that pace the ${first.g.name} (${fmtWhole(first.left)} to go) is done in ${Math.ceil(first.left / monthly)} months.`
    : '';
  if (!open.length) return `${fmtWhole(total)} saved in ${months} months — every goal is already reached.`;
  return `${fmtWhole(monthly)} a month for ${months} months adds up to ${fmtWhole(total)}.` +
    (finished.length
      ? ` That finishes: ${finished.join(', ')}.`
      : ` Not quite a whole goal yet — the nearest is the ${first.g.name}, ${fmtWhole(first.left)} to go.${firstLine}`);
}

export function guideView(state) {
  const txs = monthTransactions(state, state.month);
  const income = incomeOf(txs);
  const ideals = [0.5, 0.3, 0.2].map((f) => fmtWhole(income * f));
  return `<section class="panel prose">
    <h3>The 50 / 30 / 20 rule, in plain words</h3>
    <p>Take what your household brings home in a month. Aim to spend about <b>50% on needs</b> —
    rent, groceries, bills, transport, the school run. About <b>30% on wants</b> — meals out, films,
    new shoes you chose rather than needed. And move <b>20% to savings</b> before the month can spend it for you.</p>
    <p>On this month's income of <b>${fmtWhole(income)}</b>, that shape looks like:</p>
    <ul class="ideal-list">
      <li><b>Needs ≈ ${ideals[0]}</b> — if rent alone eats most of this, the rule bends; many city households run 60/25/15 and still thrive.</li>
      <li><b>Wants ≈ ${ideals[1]}</b> — the first place to look when a month runs over, and the kindest place to cut.</li>
      <li><b>Savings ≈ ${ideals[2]}</b> — pay it on payday, like a bill to your future selves.</li>
    </ul>
    <h3>Five habits that make it stick</h3>
    <ol>
      <li><b>One money date a week.</b> Ten minutes, same time, both partners if there are two. Open the Transactions page and add anything missing.</li>
      <li><b>Budgets are guesses you improve.</b> Set limits on the Budget page from last month's real spending, not from hope.</li>
      <li><b>Name every pot.</b> "Savings" is easy to raid; "Summer holiday fund" defends itself. Start one on the Goals page.</li>
      <li><b>Watch the two biggest wants.</b> For most households eating out and shopping decide the month. Small caps there beat big guilt later.</li>
      <li><b>Forgive and reset.</b> An over-budget month is information, not failure. Adjust the limits and go again.</li>
    </ol>
    <p class="note">Everything on this site is stored only in your browser. Use the reset button in the footer to restore the sample month.</p>
  </section>`;
}
