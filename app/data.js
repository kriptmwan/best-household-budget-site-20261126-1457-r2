// Household data for BendaharaKeluarga — Keluarga Prasetyo, Jakarta.
// One job: the family's money. Every figure is fixed in this file (or derived
// from it by the code), so the site works fully offline. Nothing is fetched.
//
// Ledger: 120 transactions over 12 months (Des 2025 – Nov 2026): 8 belanja +
// 2 gaji per month, generated deterministically from the templates below, so
// every load shows the same ledger. Amounts are realistic Jakarta figures.

import { mulberry32 } from './format.js';

export const HOUSEHOLD = {
  name: 'Keluarga Prasetyo',
  city: 'Jakarta',
  members: 'Ayah, Ibu, 2 anak (10 & 7 tahun)',
  incomeMonthly: 12500000,
  earners: [
    { who: 'Gaji Ayah (pegawai swasta)', amount: 7500000 },
    { who: 'Gaji Ibu (guru honorer + les privat)', amount: 5000000 },
  ],
  currentMonth: '2026-11',
  months: [
    '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05',
    '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11',
  ],
};

// Category templates: merchant, typical amount range (Rp), share of spending.
// Ranges are realistic Jakarta figures for a family of 4 on Rp12,5 jt/month:
// total spending ≈ Rp10 jt/month, saving ≈ Rp2,3 jt (≈18%).
export const CATEGORIES = [
  { key: 'pangan', label: 'Pangan', color: '#0f766e', merchants: ['Pasar Minggu', 'Supermarket', 'Tukang Sayur Keliling', 'Indomaret', 'Warung Makan Bu Tini'], min: 1200000, max: 4400000 },
  { key: 'transport', label: 'Transportasi', color: '#d97706', merchants: ['Bensin Pertalite', 'KRL Commuterline', 'Ojek Online', 'Tol Jagorawi', 'Parkir & Cuci Motor'], min: 200000, max: 1000000 },
  { key: 'tagihan', label: 'Tagihan Rutin', color: '#4f46e5', merchants: ['Listrik PLN', 'PDAM', 'Internet IndiHome', 'Iuran RT & Keamanan', 'Gas Elpiji'], min: 500000, max: 1900000 },
  { key: 'pendidikan', label: 'Pendidikan', color: '#be185d', merchants: ['SPP Sekolah Anak', 'Les Matematika', 'Buku & Alat Tulis', 'Seragam & Sepatu', 'Kursus Bahasa Inggris'], min: 1000000, max: 3000000 },
  { key: 'kesehatan', label: 'Kesehatan', color: '#15803d', merchants: ['Apotek Kimia Farma', 'Klinik Gigi', 'Puskesmas', 'Vitamin & Suplemen', 'BPJS Kesehatan'], min: 250000, max: 1350000 },
  { key: 'hiburan', label: 'Hiburan', color: '#7c3aed', merchants: ['Bioskop XXI', 'Langganan Streaming', 'Taman Bermain Anak', 'Buku Cerita', 'Karaoke Keluarga'], min: 150000, max: 850000 },
  { key: 'pakaian', label: 'Pakaian', color: '#92400e', merchants: ['Pasar Tanah Abang', 'Toko Baju Anak', 'Sepatu Sekolah', 'Jahit Baju', 'Toko Online'], min: 400000, max: 1600000 },
  { key: 'rumah', label: 'Rumah Tangga', color: '#0369a1', merchants: ['Perabot Rumah', 'Perbaikan Keran', 'Sabun & Deterjen', 'Lampu & Kabel', 'Tanaman & Pot'], min: 500000, max: 2200000 },
];

const SPEND_ORDER = ['pangan', 'transport', 'tagihan', 'pendidikan', 'kesehatan', 'hiburan', 'pakaian', 'rumah'];

function buildTransactions() {
  const rand = mulberry32(20261126);
  const rows = [];
  let id = 1;
  for (const ym of HOUSEHOLD.months) {
    const [y, m] = ym.split('-').map(Number);
    // 2 gaji — always on the 1st and 25th.
    rows.push({ id: id++, date: `${ym}-01`, desc: 'Gaji Ayah (pegawai swasta)', cat: 'gaji', kind: 'in', amount: 7500000 });
    rows.push({ id: id++, date: `${ym}-25`, desc: 'Gaji Ibu (guru + les privat)', cat: 'gaji', kind: 'in', amount: 5000000 });
    // 8 belanja — one per category, rotating merchants, realistic amounts.
    SPEND_ORDER.forEach((key, i) => {
      const cat = CATEGORIES.find((c) => c.key === key);
      const merchant = cat.merchants[Math.floor(rand() * cat.merchants.length)];
      const amount = Math.round((cat.min + rand() * (cat.max - cat.min)) / 1000) * 1000;
      const day = 2 + Math.floor(rand() * 26);
      rows.push({
        id: id++,
        date: `${ym}-${String(day).padStart(2, '0')}`,
        desc: merchant,
        cat: key,
        kind: 'out',
        amount,
      });
    });
  }
  rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  return rows;
}

export const TRANSACTIONS = buildTransactions();

// 8 savings goals — target, saved, monthly set-aside. The monthlies sum to
// Rp2.200.000, exactly the family's typical monthly saving, so the plan adds up.
export const GOALS = [
  { name: 'Dana Darurat', target: 30000000, saved: 20400000, monthly: 400000, note: '6 bulan pengeluaran pokok' },
  { name: 'Pendidikan Anak', target: 60000000, saved: 20500000, monthly: 300000, note: 'Kuliah anak sulung' },
  { name: 'Umroh Keluarga', target: 45000000, saved: 5400000, monthly: 300000, note: 'Berangkat berempat' },
  { name: 'Motor Baru', target: 25000000, saved: 8000000, monthly: 250000, note: 'Ganti motor lama' },
  { name: 'Liburan Keluarga', target: 15000000, saved: 10950000, monthly: 200000, note: 'Yogyakarta 5 hari' },
  { name: 'Laptop Anak', target: 12000000, saved: 6960000, monthly: 150000, note: 'Belajar & tugas sekolah' },
  { name: 'Renovasi Dapur', target: 18000000, saved: 4750000, monthly: 200000, note: 'Ganti kompor & wastafel' },
  { name: 'Dana Pensiun Ayah', target: 100000000, saved: 12000000, monthly: 400000, note: 'Jangka panjang, 18 tahun' },
];

// 10 recurring bills & subscriptions for November 2026.
export const BILLS = [
  { name: 'Listrik PLN', amount: 485000, due: '2026-11-20', paid: true, note: 'Token 900 VA' },
  { name: 'PDAM', amount: 165000, due: '2026-11-15', paid: true, note: 'Pemakaian 18 m³' },
  { name: 'Internet IndiHome', amount: 350000, due: '2026-11-10', paid: true, note: '50 Mbps' },
  { name: 'BPJS Kesehatan', amount: 105000, due: '2026-11-10', paid: true, note: 'Kelas 2, 3 jiwa' },
  { name: 'SPP Sekolah Anak', amount: 1200000, due: '2026-11-05', paid: true, note: '2 anak' },
  { name: 'Iuran RT & Keamanan', amount: 75000, due: '2026-11-07', paid: true, note: 'Bulanan' },
  { name: 'Asuransi Jiwa', amount: 420000, due: '2026-11-28', paid: false, note: 'Premi bulanan Ayah' },
  { name: 'Langganan Streaming', amount: 65000, due: '2026-11-22', paid: false, note: 'Paket keluarga' },
  { name: 'Air Galon', amount: 80000, due: '2026-11-30', paid: false, note: '4 galon/bulan' },
  { name: 'Les Matematika', amount: 600000, due: '2026-11-30', paid: false, note: '8 pertemuan' },
];

// 4 debts with snowball vs avalanche comparison. Balances and rates are set
// so the two methods genuinely differ: Koperasi (Rp6 jt, 9%) is 2nd-smallest
// but 3rd-highest rate, so snowball and avalanche pay in a different order.
export const DEBTS = [
  { name: 'Kartu Kredit', balance: 3200000, rate: 21.6, minPay: 320000, note: 'Bunga 1,8%/bulan — lunasi dulu' },
  { name: 'Pinjaman Koperasi', balance: 6000000, rate: 9, minPay: 500000, note: 'Sisa 12 bulan' },
  { name: 'Pinjaman Motor', balance: 8500000, rate: 11.5, minPay: 750000, note: 'Sisa 11 bulan' },
  { name: 'KPR Rumah', balance: 182400000, rate: 6.75, minPay: 2350000, note: 'Sisa 14 tahun' },
];

// Budget plan for November 2026 (50/30/20 on Rp12.500.000).
export const PLAN_503020 = { needs: 6250000, wants: 3750000, savings: 2500000 };

// National benchmarks — every figure carries its source and year.
export const BENCHMARKS = [
  { figure: 'Rp1.657.282', label: 'Pengeluaran rata-rata per kapita/bulan, nasional (Mar 2026)', source: 'BPS, Susenas Maret 2026', detail: 'Pangan Rp825.308 + non-pangan Rp831.974; pangsa pangan 49,80%. Keluarga Prasetyo: Rp2.560.000/kapita — di atas rata-rata karena tinggal di Jakarta.' },
  { figure: '49,80%', label: 'Pangsa pangan dari total pengeluaran (Mar 2026)', source: 'BPS, Susenas Maret 2026', detail: 'Kuintil termiskin 64,60%, kuintil terkaya 39,21% (Hukum Engel). Pangan keluarga ini sekitar 27% — sudah di bawah rata-rata nasional.' },
  { figure: 'Rp5.396.761', label: 'UMP 2025 tertinggi — DKI Jakarta', source: 'Kemnaker, Permenaker No. 16/2024', detail: 'UMP 2025 terendah: Jawa Tengah Rp2.169.349. Kenaikan rata-rata 6,5%. Penghasilan keluarga ini (Rp12,5 jt) ≈ 2,3× UMP Jakarta.' },
  { figure: '50 / 30 / 20', label: 'Kaidah alokasi penghasilan setelah pajak', source: 'Warren & Tyagi, All Your Worth (2005)', detail: '50% kebutuhan, 30% keinginan, 20% tabungan & pelunasan utang. Pedoman, bukan hukum — CFPB mencatat tidak semua keluarga bisa mengikutinya persis.' },
  { figure: '3–6 bulan', label: 'Dana darurat yang dianjurkan', source: 'Panduan standar perencana keuangan', detail: '3–6 bulan pengeluaran pokok; Prudential menyebut 6–12 bulan. Dana darurat keluarga ini: Rp20,4 jt dari target Rp30 jt (68%).' },
  { figure: 'Rp1.949.176', label: 'Pengeluaran per kapita/bulan, Kota Medan 2025', source: 'BPS Kota Medan', detail: 'Pangsa pangan 45,12%. Bandingkan Kepahiang Rp1.451.475 (pangan 50,86%) dan Tanah Bumbu (pangan 49,12%).' },
];

// Derived monthly summaries, computed from the ledger (single source of truth).
export function monthSummary(yearMonth) {
  const rows = TRANSACTIONS.filter((t) => t.date.startsWith(yearMonth));
  const income = rows.filter((t) => t.kind === 'in').reduce((s, t) => s + t.amount, 0);
  const spent = rows.filter((t) => t.kind === 'out').reduce((s, t) => s + t.amount, 0);
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.key] = 0;
  for (const t of rows) if (t.kind === 'out') byCat[t.cat] += t.amount;
  return { month: yearMonth, income, spent, saved: income - spent, byCat, count: rows.length };
}

export function allMonths() {
  return HOUSEHOLD.months.map(monthSummary);
}
