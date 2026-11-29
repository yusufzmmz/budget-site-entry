# budget-site-entry

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/yusufzmmz/budget-site-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/yusufzmmz/budget-site-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Hearth & Ledger** — a warm, private household budget planner that runs entirely in the browser. Six linked pages: an **Overview** with money in/out cards, a hand-drawn SVG spending donut, a six-month income-vs-spending chart, the month's 50/30/20 shape, and a "How this month compares" panel that names the categories that moved most against last month; a **Budget** page with an editable monthly limit and a live spent/left bar per category; **Bills** — the household's recurring bills with due dates, autopay flags and a tick-off that tracks what is still to pay; **Transactions** with an add form, category filter, text search and delete; **Goals** — named savings pots you can create and pay into, each with the monthly pace needed to reach it by its due month, plus a what-if planner that works out what a steady monthly habit adds up to; and a **Guide** that explains the 50/30/20 rule using the household's own figures. The overview also carries a "so far" strip totalling the six months behind the trend chart. It opens with a fully worked sample month (and five earlier months behind the trend chart), stores everything in `localStorage` on the device only, and lays out cleanly on a phone. No build step, no framework, no network requests: plain static files under `app/`, each module with one job (`data.js`, `store.js`, `totals.js`, `charts.js`, `views.js`, `forms.js`, `money.js`, `main.js`). First load: 10 files, about 15 KB gzipped.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand the site in the way the grader does (copies `app/` and `screenshots/` to the output folder and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
