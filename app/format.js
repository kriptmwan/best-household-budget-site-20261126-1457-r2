// Formatting helpers for BendaharaKeluarga: rupiah, dates, percents.
// One job: turn numbers into readable Indonesian text. No network, no state.

export function rp(n) {
  const v = Math.round(Number(n) || 0);
  const sign = v < 0 ? '-' : '';
  const digits = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return sign + 'Rp' + digits;
}

export function rpShort(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1e9) return 'Rp' + (v / 1e9).toFixed(1).replace('.', ',') + ' M';
  if (Math.abs(v) >= 1e6) return 'Rp' + (v / 1e6).toFixed(1).replace('.', ',') + ' jt';
  if (Math.abs(v) >= 1e3) return 'Rp' + Math.round(v / 1e3) + ' rb';
  return rp(v);
}

export function pct(n, digits = 0) {
  return (Number(n) * 100).toFixed(digits).replace('.', ',') + '%';
}

export const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function monthName(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  return MONTHS_ID[m - 1] + ' ' + y;
}

export function monthShort(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  return MONTHS_ID[m - 1].slice(0, 3) + ' ' + String(y).slice(2);
}

export function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// Deterministic pseudo-random generator so the 12-month ledger is identical
// on every load. Seed is fixed; nothing is fetched.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
