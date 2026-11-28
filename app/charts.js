// Hand-drawn SVG charts for BendaharaKeluarga. One job: turn numbers into
// pictures. No library, no network — plain strings of SVG.

import { rpShort, pct } from './format.js';

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, r, startAngle);
  const [ex, ey] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

// Donut of spending by category. slices: [{label, value, color}].
export function donut(slices, size = 260) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, thick = 34;
  let angle = 0;
  const paths = slices.map((s) => {
    const frac = s.value / total;
    const start = angle;
    angle += frac * 360;
    const end = Math.min(angle, start + 359.9);
    if (frac <= 0) return '';
    return `<path d="${arcPath(cx, cy, r, start, end)}" fill="none" stroke="${s.color}" stroke-width="${thick}" />`;
  }).join('');
  const center = `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="15" fill="#5c6b64">Total belanja</text>`
    + `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="21" font-weight="700" fill="#1d2b26">${rpShort(total)}</text>`;
  return `<svg class="chart donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Donat belanja per kategori">${paths}${center}</svg>`;
}

// Vertical bars: 12-month income vs spending. items: [{label, income, spent}].
export function monthBars(items, width = 640, height = 260) {
  const max = Math.max(...items.map((i) => i.income), 1);
  const padL = 8, padB = 22, padT = 8;
  const bw = (width - padL * 2) / items.length;
  const barW = Math.min(18, bw * 0.32);
  const bars = items.map((it, i) => {
    const x = padL + i * bw + bw / 2;
    const ih = ((height - padT - padB) * it.income) / max;
    const sh = ((height - padT - padB) * it.spent) / max;
    return `<rect x="${(x - barW - 2).toFixed(1)}" y="${(height - padB - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" fill="#0f766e" rx="2">`
      + `<title>${it.label}: pemasukan ${it.income}</title></rect>`
      + `<rect x="${(x + 2).toFixed(1)}" y="${(height - padB - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" fill="#d97706" rx="2">`
      + `<title>${it.label}: belanja ${it.spent}</title></rect>`
      + `<text x="${x.toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="11" fill="#5c6b64">${it.label}</text>`;
  }).join('');
  const legend = `<g font-size="12" fill="#1d2b26">`
    + `<rect x="8" y="0" width="10" height="10" fill="#0f766e"/><text x="22" y="10">Pemasukan</text>`
    + `<rect x="110" y="0" width="10" height="10" fill="#d97706"/><text x="124" y="10">Belanja</text></g>`;
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik batang 12 bulan">${legend}${bars}</svg>`;
}

// Horizontal bars: category vs budget. rows: [{label, spent, budget, color}].
export function hbars(rows, width = 640) {
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.budget)), 1);
  const labelW = 110;
  const body = rows.map((r, i) => {
    const y = 8 + i * rowH;
    const bw = ((width - labelW - 90) * r.budget) / max;
    const sw = ((width - labelW - 90) * r.spent) / max;
    const over = r.spent > r.budget;
    return `<text x="0" y="${y + 15}" font-size="13" fill="#1d2b26">${r.label}</text>`
      + `<rect x="${labelW}" y="${y + 2}" width="${bw.toFixed(1)}" height="12" fill="#e9e2cf" rx="6" />`
      + `<rect x="${labelW}" y="${y + 2}" width="${sw.toFixed(1)}" height="12" fill="${over ? '#b91c1c' : r.color}" rx="6" />`
      + `<text x="${width - 82}" y="${y + 15}" font-size="12" fill="${over ? '#b91c1c' : '#5c6b64'}" font-weight="${over ? '700' : '400'}">${rpShort(r.spent)} / ${rpShort(r.budget)}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Belanja per kategori dibanding anggaran">${body}</svg>`;
}

// Stacked 50/30/20 bar. parts: [{label, value, color}].
export function stackBar(parts, width = 640, height = 46) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  let x = 0;
  const segs = parts.map((p) => {
    const w = (width * p.value) / total;
    const rect = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(w, 2).toFixed(1)}" height="${height - 18}" fill="${p.color}" rx="3" />`
      + `<text x="${(x + 6).toFixed(1)}" y="${height - 4}" font-size="12" font-weight="700" fill="#1d2b26">${p.label} ${pct(p.value / total)}</text>`;
    x += w;
    return rect;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Pembagian 50/30/20">${segs}</svg>`;
}
