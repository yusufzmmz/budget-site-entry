// charts.js — the site's charts, drawn as inline SVG by hand:
// a spending donut and an income-vs-spending bar chart. No libraries.

import { fmtWhole } from './money.js';

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, start, end) {
  const [x1, y1] = polar(cx, cy, rOuter, start);
  const [x2, y2] = polar(cx, cy, rOuter, end);
  const [x3, y3] = polar(cx, cy, rInner, end);
  const [x4, y4] = polar(cx, cy, rInner, start);
  const large = end - start > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4} Z`;
}

// Donut of spending by category. rows: budgetRows() output (top slices kept,
// the tail folded into one "Smaller categories" slice).
export function donutChart(rows, size = 220) {
  const parts = rows.filter((r) => r.spent > 0);
  const total = parts.reduce((s, r) => s + r.spent, 0);
  if (!total) return '<p class="empty-note">No spending recorded this month yet.</p>';
  const top = parts.slice(0, 6);
  const rest = parts.slice(6).reduce((s, r) => s + r.spent, 0);
  const slices = top.map((r) => ({ label: r.category.name, value: r.spent, color: r.category.color }));
  if (rest > 0) slices.push({ label: 'Smaller categories', value: rest, color: '#cbb9a6' });

  const cx = size / 2, cy = size / 2, rO = size / 2 - 4, rI = rO * 0.62;
  let angle = 0;
  const paths = slices.map((s) => {
    const sweep = (s.value / total) * 360;
    const d = arcPath(cx, cy, rO, rI, angle + 0.7, angle + Math.max(1.4, sweep - 0.7));
    angle += sweep;
    return `<path d="${d}" fill="${s.color}"><title>${s.label}: ${fmtWhole(s.value)}</title></path>`;
  }).join('');
  const legend = slices.map((s) =>
    `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<b>${fmtWhole(s.value)}</b></li>`).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Spending by category">${paths}` +
    `<text x="${cx}" y="${cy - 6}" class="donut-total">${fmtWhole(total)}</text>` +
    `<text x="${cx}" y="${cy + 16}" class="donut-sub">spent</text></svg>` +
    `<ul class="legend">${legend}</ul></div>`;
}

// Grouped bars: income vs spending for the last few months.
export function trendChart(series, width = 520, height = 190) {
  const max = Math.max(1, ...series.flatMap((s) => [s.income, s.spent]));
  const pad = 26, gap = 18;
  const slot = (width - pad * 2) / series.length;
  const barW = Math.min(26, slot / 3);
  const base = height - 24;
  const scale = (base - 12) / max;
  let bars = '';
  series.forEach((s, i) => {
    const x = pad + i * slot + slot / 2;
    const ih = Math.max(2, s.income * scale), sh = Math.max(2, s.spent * scale);
    bars += `<rect x="${x - barW - 3}" y="${base - ih}" width="${barW}" height="${ih}" rx="4" fill="#5b8c5a"><title>${s.label} income ${fmtWhole(s.income)}</title></rect>`;
    bars += `<rect x="${x + 3}" y="${base - sh}" width="${barW}" height="${sh}" rx="4" fill="#c96f4a"><title>${s.label} spent ${fmtWhole(s.spent)}</title></rect>`;
    bars += `<text x="${x}" y="${height - 6}" class="axis-label">${s.label}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="trend" role="img" aria-label="Income and spending by month">` +
    `<line x1="${pad - 8}" y1="${base}" x2="${width - pad + 8}" y2="${base}" class="axis-line"/>${bars}</svg>` +
    `<p class="chart-key"><span class="swatch" style="background:#5b8c5a"></span>Money in<span class="swatch" style="background:#c96f4a"></span>Money out</p>`;
}
