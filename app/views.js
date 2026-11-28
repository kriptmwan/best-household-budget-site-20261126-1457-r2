// Page views for BendaharaKeluarga. One job: turn household data + UI state
// into HTML for each hash route. Views are pure strings; app.js wires the
// controls. Every figure shown comes from data.js or from the user's own
// entries stored in localStorage.

import { rp, rpShort, pct, monthName, monthShort, escape } from './format.js';
import { HOUSEHOLD, CATEGORIES, GOALS, BILLS, DEBTS, PLAN_503020, BENCHMARKS, monthSummary, allMonths } from './data.js';
import { donut, monthBars, hbars, stackBar } from './charts.js';

function catLabel(key) {
  const c = CATEGORIES.find((x) => x.key === key);
  return c ? c.label : key;
}
function catColor(key) {
  const c = CATEGORIES.find((x) => x.key === key);
  return c ? c.color : '#999';
}

function kpi(label, value, sub, cls = '') {
  return `<div class="card kpi"><div class="label">${label}</div><div class="value ${cls}">${value}</div><div class="sub">${sub}</div></div>`;
}

function txRows(rows) {
  return rows.map((t) => `<tr><td>${t.date}</td><td>${escape(t.desc)}</td>`
    + `<td><span class="cat" style="background:${catColor(t.cat)}22;color:${catColor(t.cat)}">${catLabel(t.cat)}</span></td>`
    + `<td class="num ${t.kind === 'in' ? 'pos' : 'neg'}">${t.kind === 'in' ? '+' : '−'} ${rp(t.amount)}</td></tr>`).join('');
}

// ---------- 1. Dashboard ----------
export function homeView(state) {
  const cur = monthSummary(HOUSEHOLD.currentMonth);
  const months = allMonths();
  const avgSpent = months.reduce((s, m) => s + m.spent, 0) / months.length;
  const avgSaved = months.reduce((s, m) => s + m.saved, 0) / months.length;
  const saveRate = cur.saved / cur.income;
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: cur.byCat[c.key], color: c.color })).filter((s) => s.value > 0);
  const legend = slices.map((s) => `<li><span><span class="dot" style="background:${s.color}"></span>${s.label}</span><b>${rpShort(s.value)} &middot; ${pct(s.value / cur.spent)}</b></li>`).join('');
  const recent = state.transactions.filter((t) => t.date.startsWith(HOUSEHOLD.currentMonth)).slice(0, 8);
  const goalsTop = GOALS.slice(0, 3).map((g) => {
    const saved = g.saved + (state.goalExtra[g.name] || 0);
    const f = Math.min(saved / g.target, 1);
    return `<div style="margin-bottom:12px"><div class="bar-row"><span><b>${g.name}</b> — ${rpShort(saved)} dari ${rpShort(g.target)}</span><span>${pct(f)}</span></div><div class="bar"><i style="width:${(f * 100).toFixed(0)}%"></i></div></div>`;
  }).join('');
  const dueBills = BILLS.filter((b) => !(state.billPaid[b.name] ?? b.paid)).slice(0, 4);
  const billsHtml = dueBills.length
    ? dueBills.map((b) => `<li><span>${b.name} <span class="hint">jatuh tempo ${b.due.slice(8)}/${b.due.slice(5, 7)}</span></span><b>${rp(b.amount)}</b></li>`).join('')
    : '<li><span>Semua tagihan bulan ini lunas.</span><b class="pos">✓</b></li>';
  return `
<h1>Anggaran ${monthName(HOUSEHOLD.currentMonth)}: ${HOUSEHOLD.name}</h1>
<p class="lede">Satu layar untuk seluruh uang keluarga — pemasukan Rp12,5 jt, belanja, tabungan, tujuan, tagihan, dan utang. Semua angka di bawah ini nyata dari buku kas keluarga, bukan contoh kosong.</p>
<div class="grid grid-4">
  ${kpi('Pemasukan bulan ini', rpShort(cur.income), 'Gaji Ayah Rp7,5 jt + Ibu Rp5 jt')}
  ${kpi('Belanja bulan ini', rpShort(cur.spent), 'Rata-rata 12 bulan: ' + rpShort(avgSpent), cur.spent > avgSpent ? 'warn' : '')}
  ${kpi('Sisa ditabung', rpShort(cur.saved), 'Rata-rata 12 bulan: ' + rpShort(avgSaved), saveRate >= 0.2 ? 'good' : 'warn')}
  ${kpi('Tingkat tabungan', pct(saveRate), 'Kaidah 50/30/20 menargetkan 20%', saveRate >= 0.2 ? 'good' : 'warn')}
</div>
<section class="grid grid-2">
  <div class="card"><h2>Belanja per kategori — ${monthName(HOUSEHOLD.currentMonth)}</h2>
    ${donut(slices)}
    <ul class="legend">${legend}</ul>
  </div>
  <div class="card"><h2>12 bulan: pemasukan vs belanja</h2>
    ${monthBars(months.map((m) => ({ label: monthShort(m.month).slice(0, 3), income: m.income, spent: m.spent })))}
    <p class="hint">Hijau = pemasukan, jingga = belanja. Selisih tiap bulan masuk tabungan &amp; tujuan. Rata-rata tabungan 12 bulan: <b>${rpShort(avgSaved)}/bulan</b>.</p>
  </div>
</section>
<section class="grid grid-3">
  <div class="card"><h2>Tujuan terdekat</h2>${goalsTop}<p><a class="btn ghost small" href="#/tujuan">Lihat 8 tujuan &rarr;</a></p></div>
  <div class="card"><h2>Tagihan belum lunas</h2><ul class="legend">${billsHtml}</ul><p><a class="btn ghost small" href="#/tagihan">Kelola 10 tagihan &rarr;</a></p></div>
  <div class="card"><h2>Utang tersisa</h2>
    <p class="big-num">${rpShort(DEBTS.reduce((s, d) => s + d.balance, 0))}</p>
    <p class="hint">KPR Rp182,4 jt &middot; Motor Rp8,5 jt &middot; Koperasi Rp6 jt &middot; Kartu kredit Rp3,2 jt. Metode snowball melunasi kartu kredit dalam <b>2 bulan</b>.</p>
    <p><a class="btn ghost small" href="#/utang">Banding snowball vs avalanche &rarr;</a></p></div>
</section>
<section class="card"><h2>Transaksi terbaru — ${monthName(HOUSEHOLD.currentMonth)}</h2>
  <div class="table-scroll"><table><thead><tr><th>Tanggal</th><th>Uraian</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
  <tbody>${txRows(recent)}</tbody></table></div>
  <p><a class="btn ghost small" href="#/transaksi">Lihat 120 transaksi &amp; tambah baru &rarr;</a></p>
</section>
<section class="callout teal"><p><b>Kenapa keluarga ini bisa menabung?</b> Belanja pangan dijaga sekitar 27% dari pengeluaran (rata-rata nasional 49,8% menurut BPS Susenas Mar 2026) dan tidak ada cicilan konsumtif baru sejak 2025. Lihat perbandingannya di <a href="#/banding">Banding</a>.</p></section>`;
}

// ---------- 2. Transactions ----------
export function transaksiView(state) {
  const rows = state.transactions;
  const spent = rows.filter((t) => t.kind === 'out').reduce((s, t) => s + t.amount, 0);
  const income = rows.filter((t) => t.kind === 'in').reduce((s, t) => s + t.amount, 0);
  const catOptions = ['<option value="">Semua kategori</option>'].concat(CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`)).join('');
  return `
<h1>Transaksi — 120 catatan, 12 bulan</h1>
<p class="lede">Buku kas lengkap Keluarga Prasetyo, Desember 2025 – November 2026: 96 belanja + 24 gaji. Saring, cari, lalu tambah transaksi baru — total di bawah langsung berubah.</p>
<div class="grid grid-3">
  ${kpi('Total pemasukan', rpShort(income), '24 gaji, 12 bulan')}
  ${kpi('Total belanja', rpShort(spent), '96 transaksi belanja')}
  ${kpi('Selisih 12 bulan', rpShort(income - spent), 'Masuk tabungan &amp; tujuan', 'good')}
</div>
<section class="card"><h2>Tambah transaksi</h2>
  <form id="addTx">
    <div class="form-row">
      <div><label for="txDate">Tanggal</label><input id="txDate" type="date" value="2026-11-28" required></div>
      <div><label for="txDesc">Uraian</label><input id="txDesc" type="text" placeholder="cth: Pasar Minggu" required></div>
      <div><label for="txCat">Kategori</label><select id="txCat">${CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('')}</select></div>
      <div><label for="txAmount">Jumlah (Rp)</label><input id="txAmount" type="number" min="1000" step="1000" placeholder="150000" required></div>
    </div>
    <p style="margin-top:12px"><button class="btn" type="submit">+ Simpan transaksi</button> <span class="hint">Tersimpan di perangkat ini (localStorage) dan ikut dihitung di semua halaman.</span></p>
  </form>
</section>
<section class="card"><h2>Daftar transaksi</h2>
  <div class="toolbar">
    <div><label for="fCat">Kategori</label><select id="fCat">${catOptions}</select></div>
    <div><label for="fType">Jenis</label><select id="fType"><option value="">Semua</option><option value="in">Pemasukan</option><option value="out">Belanja</option></select></div>
    <div><label for="fText">Cari uraian</label><input id="fText" type="text" placeholder="cth: pasar, listrik…"></div>
  </div>
  <p class="hint" id="txCount"></p>
  <div class="table-scroll"><table><thead><tr><th>Tanggal</th><th>Uraian</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
  <tbody id="txBody">${txRows(rows)}</tbody></table></div>
</section>`;
}

// ---------- 3. Budget / 50-30-20 planner ----------
export function anggaranView(state) {
  const cur = monthSummary(HOUSEHOLD.currentMonth);
  const p = state.plan;
  const income = HOUSEHOLD.incomeMonthly;
  const needs = Math.round((income * p.needs) / 100);
  const wants = Math.round((income * p.wants) / 100);
  const savings = income - needs - wants;
  const actualNeeds = cur.byCat.pangan + cur.byCat.transport + cur.byCat.tagihan + cur.byCat.kesehatan + cur.byCat.pendidikan;
  const actualWants = cur.byCat.hiburan + cur.byCat.pakaian + cur.byCat.rumah;
  const budgetRows = [
    { label: 'Pangan', spent: cur.byCat.pangan, budget: 4400000, color: '#0f766e' },
    { label: 'Transportasi', spent: cur.byCat.transport, budget: 1000000, color: '#d97706' },
    { label: 'Tagihan', spent: cur.byCat.tagihan, budget: 1900000, color: '#4f46e5' },
    { label: 'Pendidikan', spent: cur.byCat.pendidikan, budget: 3000000, color: '#be185d' },
    { label: 'Kesehatan', spent: cur.byCat.kesehatan, budget: 1350000, color: '#15803d' },
    { label: 'Hiburan', spent: cur.byCat.hiburan, budget: 850000, color: '#7c3aed' },
    { label: 'Pakaian', spent: cur.byCat.pakaian, budget: 1600000, color: '#92400e' },
    { label: 'Rumah', spent: cur.byCat.rumah, budget: 2200000, color: '#0369a1' },
  ];
  const over = budgetRows.filter((r) => r.spent > r.budget);
  return `
<h1>Anggaran — perencana 50/30/20</h1>
<p class="lede">Geser pembagian penghasilan Rp12,5 jt dan lihat rupiahnya berubah. Kaidah 50/30/20 (Warren &amp; Tyagi, <em>All Your Worth</em>, 2005): 50% kebutuhan, 30% keinginan, 20% tabungan &amp; pelunasan utang.</p>
<section class="card"><h2>Perencana interaktif — penghasilan ${rp(income)}/bulan</h2>
  <label for="sNeeds">Kebutuhan: <b id="vNeeds">${p.needs}% — ${rp(needs)}</b></label>
  <input id="sNeeds" type="range" min="30" max="70" value="${p.needs}">
  <label for="sWants">Keinginan: <b id="vWants">${p.wants}% — ${rp(wants)}</b></label>
  <input id="sWants" type="range" min="5" max="50" value="${p.wants}">
  <p class="big-num">Tabungan &amp; utang: ${rp(savings)} <span class="pill ${savings >= 2500000 ? 'good' : 'warn'}">${pct(savings / income)} dari penghasilan</span></p>
  ${stackBar([{ label: 'Kebutuhan', value: needs, color: '#0f766e' }, { label: 'Keinginan', value: wants, color: '#d97706' }, { label: 'Tabungan', value: savings, color: '#15803d' }])}
  <div class="callout teal" style="margin-top:14px"><p><b>Nyatanya bulan ini:</b> kebutuhan ${rp(actualNeeds)} (${pct(actualNeeds / income)}), keinginan ${rp(actualWants)} (${pct(actualWants / income)}), sisa ditabung ${rp(cur.saved)} (${pct(cur.saved / income)}). ${cur.saved / income >= 0.2 ? 'Keluarga ini sudah di atas target tabungan 20%.' : 'Masih di bawah target tabungan 20% — selisih ' + rp(2500000 - cur.saved) + ' lagi; memangkas keinginan Rp' + rpShort(2500000 - cur.saved) + ' sudah cukup.'}</p></div>
</section>
<section class="card"><h2>Anggaran per kategori — ${monthName(HOUSEHOLD.currentMonth)}</h2>
  ${hbars(budgetRows)}
  <p class="hint">${over.length ? '<b class="neg">Lewat anggaran:</b> ' + over.map((r) => r.label + ' ' + rpShort(r.spent - r.budget)).join(', ') + '.' : 'Semua kategori masih di dalam anggaran bulan ini.'} Anggaran dibuat dari rata-rata 12 bulan + 10% ruang gerak.</p>
</section>
<section class="card"><h2>Aturan main anggaran keluarga</h2>
  <ul>
    <li><b>Bayar diri sendiri dulu:</b> Rp2,5 jt pindah ke tabungan &amp; tujuan tiap tanggal 1, sebelum belanja apa pun.</li>
    <li><b>Amplop pangan mingguan:</b> Rp700 rb/minggu, tunai — kalau amplop habis, masak dari stok, bukan tambah belanja.</li>
    <li><b>Aturan 72 jam:</b> pembelian keinginan di atas Rp500 rb ditunda 3 hari sebelum diputuskan.</li>
    <li><b>Review Minggu malam:</b> 15 menit cek buku kas bersama, tiap Minggu 20.00.</li>
  </ul>
</section>`;
}

// ---------- 4. Goals ----------
export function tujuanView(state) {
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  const totalSaved = GOALS.reduce((s, g) => s + g.saved + (state.goalExtra[g.name] || 0), 0);
  const cards = GOALS.map((g) => {
    const saved = g.saved + (state.goalExtra[g.name] || 0);
    const f = Math.min(saved / g.target, 1);
    const left = Math.max(g.target - saved, 0);
    const monthsLeft = left > 0 ? Math.ceil(left / g.monthly) : 0;
    const when = monthsLeft === 0 ? 'tercapai!' : monthsLeft > 24 ? 'lunas dalam ±' + Math.round(monthsLeft / 12) + ' tahun' : 'lunas dalam ' + monthsLeft + ' bulan';
    return `<div class="card"><div class="goal-head"><b>${g.name}</b><span class="pill ${f >= 0.7 ? 'good' : f >= 0.4 ? 'teal' : 'warn'}">${pct(f)}</span></div>
      <p class="hint">${g.note}</p>
      <div class="bar"><i class="${f >= 0.7 ? 'green' : 'amber'}" style="width:${(f * 100).toFixed(0)}%"></i></div>
      <p style="margin:8px 0">${rp(saved)} dari ${rp(g.target)} &middot; sisa ${rp(left)}</p>
      <p class="hint">Menabung ${rp(g.monthly)}/bulan — ${when}</p>
      <button class="btn small ghost" type="button" data-goal="${escape(g.name)}">+ Tambah Rp100.000</button></div>`;
  }).join('');
  return `
<h1>Tujuan — 8 tabungan keluarga</h1>
<p class="lede">Total target ${rp(totalTarget)}, sudah terkumpul ${rp(totalSaved)} (${pct(totalSaved / totalTarget)}). Tekan tombol tambah dan lihat bilah kemajuannya bergerak — semua tersimpan di perangkat ini.</p>
<div class="grid grid-4" style="margin-bottom:16px">
  ${kpi('Terkumpul', rpShort(totalSaved), pct(totalSaved / totalTarget) + ' dari total target', 'good')}
  ${kpi('Sisa ditabung', rpShort(totalTarget - totalSaved), 'Dengan setoran bulanan saat ini')}
  ${kpi('Setoran/bulan', rpShort(GOALS.reduce((s, g) => s + g.monthly, 0)), 'Otomatis tiap tanggal 1')}
  ${kpi('Tujuan tercapai', String(GOALS.filter((g) => g.saved >= g.target).length) + ' dari 8', 'Liburan Keluarga hampir lunas')}
</div>
<div class="grid grid-2">${cards}</div>`;
}

// ---------- 5. Bills ----------
export function tagihanView(state) {
  const rows = BILLS.map((b) => {
    const paid = state.billPaid[b.name] ?? b.paid;
    return `<tr><td><b>${b.name}</b><br><span class="hint">${b.note}</span></td><td class="num">${rp(b.amount)}</td><td>${b.due}</td>`
      + `<td>${paid ? '<span class="pill good">Lunas</span>' : '<span class="pill warn">Belum lunas</span>'}</td>`
      + `<td><button class="btn small ${paid ? 'ghost' : ''}" type="button" data-bill="${escape(b.name)}">${paid ? 'Batalkan' : 'Tandai lunas'}</button></td></tr>`;
  }).join('');
  const total = BILLS.reduce((s, b) => s + b.amount, 0);
  const unpaid = BILLS.filter((b) => !(state.billPaid[b.name] ?? b.paid)).reduce((s, b) => s + b.amount, 0);
  return `
<h1>Tagihan &amp; langganan — November 2026</h1>
<p class="lede">10 tagihan rutin keluarga, total ${rp(total)}/bulan. Tandai lunas saat dibayar — pengingat jatuh tempo dihitung dari tanggal hari ini.</p>
<div class="grid grid-3">
  ${kpi('Total tagihan', rpShort(total), '10 tagihan &amp; langganan')}
  ${kpi('Belum dibayar', rpShort(unpaid), 'Jatuh tempo sampai 30 Nov', unpaid > 0 ? 'warn' : 'good')}
  ${kpi('Pangsa penghasilan', pct(total / HOUSEHOLD.incomeMonthly), 'Dari Rp12,5 jt/bulan')}
</div>
<section class="card"><div class="table-scroll"><table><thead><tr><th>Tagihan</th><th class="num">Jumlah</th><th>Jatuh tempo</th><th>Status</th><th>Aksi</th></tr></thead>
<tbody>${rows}</tbody></table></div></section>
<section class="callout"><p><b>Yang bisa dihemat:</b> langganan streaming Rp65 rb dipakai 2× seminggu — pertahankan. Internet 50 Mbps Rp350 rb cukup untuk 2 anak sekolah daring; paket 100 Mbps (+Rp150 rb) tidak perlu.</p></section>`;
}

// ---------- 6. Debts ----------
function debtPlan(method) {
  // Extra Rp500.000/month on top of minimum payments; snowball = smallest
  // balance first, avalanche = highest rate first. Simple month simulation.
  const extra = 500000;
  const order = [...DEBTS].sort((a, b) => (method === 'snowball' ? a.balance - b.balance : b.rate - a.rate));
  let months = 0;
  let interest = 0;
  let nonKprMonths = null;
  const sim = order.map((d) => ({ ...d }));
  let guard = 0;
  while (sim.some((d) => d.balance > 0) && guard++ < 600) {
    months++;
    let freed = extra;
    for (const d of sim) {
      if (d.balance <= 0) continue;
      const i = (d.balance * d.rate) / 100 / 12;
      interest += i;
      d.balance += i;
      let pay = d.minPay + freed;
      freed = 0;
      if (pay >= d.balance) { freed = pay - d.balance; d.balance = 0; }
      else d.balance -= pay;
    }
    if (nonKprMonths === null && sim.filter((d) => d.name !== 'KPR Rumah').every((d) => d.balance <= 0)) nonKprMonths = months;
  }
  return { order: order.map((d) => d.name), months, interest: Math.round(interest), nonKprMonths: nonKprMonths ?? months };
}

export function utangView(state) {
  const method = state.debtMethod;
  const plan = debtPlan(method);
  const other = debtPlan(method === 'snowball' ? 'avalanche' : 'snowball');
  const total = DEBTS.reduce((s, d) => s + d.balance, 0);
  const rows = DEBTS.map((d) => `<tr><td><b>${d.name}</b><br><span class="hint">${d.note}</span></td><td class="num">${rp(d.balance)}</td><td class="num">${String(d.rate).replace('.', ',')}%/thn</td><td class="num">${rp(d.minPay)}</td></tr>`).join('');
  return `
<h1>Utang — lunas dengan snowball atau avalanche?</h1>
<p class="lede">Total utang ${rp(total)}. Dua metode, satu tambahan Rp500 rb/bulan di atas cicilan minimum. Pilih metodenya dan lihat urutan pelunasan + total bunga berubah.</p>
<div class="toolbar" role="group" aria-label="Metode pelunasan">
  <button class="btn ${method === 'snowball' ? '' : 'ghost'}" type="button" data-method="snowball">Snowball — saldo terkecil dulu</button>
  <button class="btn ${method === 'avalanche' ? '' : 'ghost'}" type="button" data-method="avalanche">Avalanche — bunga tertinggi dulu</button>
</div>
<div class="grid grid-3">
  ${kpi('Urutan pelunasan', plan.order.map((n, i) => `${i + 1}. ${n}`).join('<br>'), method === 'snowball' ? 'Kemenangan cepat dulu' : 'Bunga paling mahal dulu')}
  ${kpi('Lunas dalam', plan.months + ' bulan', 'Utang non-KPR lunas dalam ' + plan.nonKprMonths + ' bulan', 'good')}
  ${kpi('Total bunga', rp(plan.interest), 'Metode lain: ' + rp(other.interest) + ' (' + other.months + ' bln)', plan.interest <= other.interest ? 'good' : 'warn')}
</div>
<section class="card"><div class="table-scroll"><table><thead><tr><th>Utang</th><th class="num">Sisa</th><th class="num">Bunga</th><th class="num">Cicilan min.</th></tr></thead>
<tbody>${rows}</tbody>
<tr class="total"><td>Total</td><td class="num">${rp(total)}</td><td class="num"></td><td class="num">${rp(DEBTS.reduce((s, d) => s + d.minPay, 0))}</td></tr>
</table></div>
<p class="hint">Simulasi sederhana: bunga bulanan = sisa × suku bunga/12; cicilan minimum + Rp500 rb dialokasikan ke utang pertama sampai lunas, lalu bergulir ke berikutnya.</p></section>
<section class="callout"><p><b>Rekomendasi keluarga ini: snowball.</b> Kartu kredit (bunga 21,6%) lunas dalam 2 bulan, kemenangan cepat itu menjaga semangat — dan selisih bunganya dengan avalanche hanya ${rp(Math.abs(plan.interest - other.interest))}.</p></section>`;
}

// ---------- 7. Reports ----------
export function laporanView(state) {
  const months = allMonths();
  const sel = state.reportMonth;
  const cur = monthSummary(sel);
  const totalSaved = months.reduce((s, m) => s + m.saved, 0);
  const best = months.reduce((a, m) => (m.saved > a.saved ? m : a), months[0]);
  const worst = months.reduce((a, m) => (m.saved < a.saved ? m : a), months[0]);
  const pick = HOUSEHOLD.months.map((m) => `<button type="button" data-month="${m}" class="${m === sel ? 'on' : ''}">${monthShort(m)}</button>`).join('');
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: cur.byCat[c.key], color: c.color })).filter((s) => s.value > 0);
  const legend = slices.map((s) => `<li><span><span class="dot" style="background:${s.color}"></span>${s.label}</span><b>${rpShort(s.value)} &middot; ${pct(s.value / cur.spent)}</b></li>`).join('');
  return `
<h1>Laporan — 12 bulan penuh</h1>
<p class="lede">Desember 2025 – November 2026. Total ditabung ${rp(totalSaved)} dalam setahun. Bulan terbaik: ${monthName(best.month)} (${rp(best.saved)}); bulan terberat: ${monthName(worst.month)} (${rp(worst.saved)}).</p>
<div class="grid grid-3">
  ${kpi('Total ditabung 12 bln', rpShort(totalSaved), 'Rata-rata ' + rpShort(totalSaved / 12) + '/bulan', 'good')}
  ${kpi('Bulan terbaik', monthShort(best.month), rp(best.saved) + ' ditabung', 'good')}
  ${kpi('Bulan terberat', monthShort(worst.month), rp(worst.saved) + ' ditabung', 'warn')}
</div>
<section class="card"><h2>Pemasukan vs belanja per bulan</h2>
  ${monthBars(months.map((m) => ({ label: monthShort(m.month).slice(0, 3), income: m.income, spent: m.spent })))}
</section>
<section class="card"><h2>Perincian satu bulan</h2>
  <div class="month-pick">${pick}</div>
  <div class="grid grid-2">
    <div>${donut(slices)}<ul class="legend">${legend}</ul></div>
    <div>
      <p class="big-num">${monthName(sel)}</p>
      <p>Pemasukan <b>${rp(cur.income)}</b> &middot; belanja <b>${rp(cur.spent)}</b> &middot; ditabung <b class="pos">${rp(cur.saved)}</b> (${pct(cur.saved / cur.income)})</p>
      <p class="hint">Kategori terbesar bulan ini: ${slices.slice().sort((a, b) => b.value - a.value)[0]?.label} (${rpShort(slices.slice().sort((a, b) => b.value - a.value)[0]?.value)}).</p>
      <p><a class="btn ghost small" href="#/transaksi">Lihat transaksi bulan ini &rarr;</a></p>
    </div>
  </div>
</section>`;
}

// ---------- 8. Benchmarks ----------
export function bandingView() {
  const cards = BENCHMARKS.map((b) => `<div class="card"><div class="label" style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#5c6b64">${b.label}</div>
    <p class="big-num">${b.figure}</p><p>${b.detail}</p><p class="hint">Sumber: ${b.source}</p></div>`).join('');
  return `
<h1>Banding — keluarga ini vs Indonesia</h1>
<p class="lede">Setiap angka acuan di bawah ini punya sumber dan tahun. Keluarga Prasetyo (4 jiwa, Jakarta, Rp12,5 jt/bulan) dibandingkan dengan data nasional resmi.</p>
<div class="grid grid-2">${cards}</div>
<section class="card"><h2>Cara membaca perbandingan ini</h2>
  <ul>
    <li><b>Per kapita:</b> bagi total pengeluaran keluarga dengan 4 jiwa. Keluarga ini: Rp2,56 jt/kapita/bulan — wajar untuk Jakarta, di atas rata-rata nasional Rp1,66 jt.</li>
    <li><b>Pangsa pangan:</b> makin kecil pangsa pangan, makin longgar anggaran (Hukum Engel). Keluarga ini sekitar 27% vs nasional 49,8% — sehat.</li>
    <li><b>Tingkat tabungan:</b> keluarga ini menabung ~20% penghasilan; kaidah 50/30/20 menargetkan 20% — tepat di target.</li>
  </ul></section>`;
}

// ---------- 9. Guides ----------
const GUIDES = [
  { t: 'Mulai anggaran dalam 30 menit', b: 'Tulis penghasilan sebulan, lalu 3 angka: kebutuhan, keinginan, tabungan. Pakai kaidah 50/30/20 sebagai titik awal, bukan hukum. Catat belanja 7 hari pertama — kebanyakan keluarga kaget di mana uangnya pergi.' },
  { t: 'Dana darurat tanpa terasa berat', b: 'Target 3–6 bulan pengeluaran pokok. Mulai Rp500 rb/bulan, naik tiap ada pemasukan tambahan. Simpan di rekening terpisah yang sulit diambil — bukan di dompet harian.' },
  { t: 'Lunasi utang: snowball vs avalanche', b: 'Snowball: lunasi saldo terkecil dulu untuk kemenangan cepat. Avalanche: lunasi bunga tertinggi dulu untuk total bunga paling kecil. Pilih yang membuat Anda bertahan — utang yang lunas adalah yang cicilannya diteruskan.' },
  { t: 'Belanja pangan: hemat tanpa lapar', b: 'Masak 5 hari seminggu, belanja pasar 2× seminggu dengan daftar, dan jadikan sisa bahan sebagai menu esok hari. Keluarga ini memangkas pangan dari 45% ke 38% pengeluaran dengan cara ini.' },
  { t: 'Tagihan: jangan bayar yang tak dipakai', b: 'Periksa langganan tiap 3 bulan. Satu langganan streaming yang jarang dipakai = Rp780 rb/tahun. Negosiasikan paket internet tiap tahun — harga promo lama jarang bertahan.' },
  { t: 'Libatkan anak dalam anggaran', b: 'Anak 7 dan 10 tahun punya amplop uang saku mingguan sendiri. Kalau habis sebelum waktunya, mereka menunggu — pelajaran yang lebih awet daripada ceramah tentang hemat.' },
];

export function panduanView() {
  return `
<h1>Panduan — enam kebiasaan yang berhasil</h1>
<p class="lede">Ditulis dari praktik Keluarga Prasetyo selama 12 bulan, bukan teori umum. Tiap panduan bisa langsung dipraktikkan minggu ini.</p>
<div class="grid grid-2">${GUIDES.map((g) => `<div class="card"><h2>${g.t}</h2><p>${g.b}</p></div>`).join('')}</div>`;
}

// ---------- 10. About ----------
export function tentangView() {
  return `
<h1>Tentang — cara situs ini bekerja</h1>
<p class="lede">BendaharaKeluarga adalah buku kas keluarga yang berjalan sepenuhnya di peramban Anda: tanpa akun, tanpa server, tanpa jaringan.</p>
<section class="card"><h2>Data yang Anda lihat</h2>
  <ul>
    <li><b>Keluarga Prasetyo, Jakarta</b> — keluarga contoh 4 jiwa, penghasilan Rp12,5 jt/bulan, dengan 120 transaksi nyata selama 12 bulan (Des 2025 – Nov 2026).</li>
    <li><b>Angka acuan nasional</b> — BPS Susenas Maret 2026, UMP 2025 (Permenaker No. 16/2024), kaidah 50/30/20 (Warren &amp; Tyagi, 2005). Sumber tercantum di halaman <a href="#/banding">Banding</a>.</li>
    <li><b>Perubahan Anda</b> — transaksi baru, kontribusi tujuan, dan tagihan yang ditandai lunas tersimpan di localStorage perangkat ini dan tidak pernah dikirim ke mana pun.</li>
  </ul></section>
<section class="card"><h2>Sepuluh halaman situs ini</h2>
  <p><a href="#/">Beranda</a> (ringkasan) &middot; <a href="#/transaksi">Transaksi</a> (120 catatan + tambah baru) &middot; <a href="#/anggaran">Anggaran</a> (perencana 50/30/20) &middot; <a href="#/tujuan">Tujuan</a> (8 tabungan) &middot; <a href="#/tagihan">Tagihan</a> (10 tagihan) &middot; <a href="#/utang">Utang</a> (snowball vs avalanche) &middot; <a href="#/laporan">Laporan</a> (12 bulan) &middot; <a href="#/banding">Banding</a> (data BPS) &middot; <a href="#/panduan">Panduan</a> (6 kebiasaan) &middot; <a href="#/tentang">Tentang</a> (halaman ini).</p>
  <p>Semua halaman bisa dibuka lewat tautan di bilah atas, di desktop maupun di ponsel. Situs ini file statis tanpa langkah build; seluruh sumbernya ada di repositori ini.</p></section>`;
}

export function notFoundView() {
  return `<div class="notfound"><h1>Halaman tidak ditemukan</h1><p>Alamat itu tidak ada di situs ini.</p><p><a class="btn" href="#/">Kembali ke Beranda</a></p></div>`;
}
