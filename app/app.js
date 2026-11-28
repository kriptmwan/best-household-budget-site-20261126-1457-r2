// App shell for BendaharaKeluarga. One job: routing + state + wiring the
// controls each view offers. State the user changes (extra transactions,
// goal top-ups, paid bills, planner split, debt method, report month) lives
// in localStorage under one key and is merged over the fixed data in data.js.

import { HOUSEHOLD, TRANSACTIONS, GOALS, BILLS } from './data.js';
import {
  homeView, transaksiView, anggaranView, tujuanView, tagihanView,
  utangView, laporanView, bandingView, panduanView, tentangView, notFoundView,
} from './views.js';

const STORE_KEY = 'bendahara-keluarga-v1';
const app = document.getElementById('app');

function loadState() {
  const fallback = { extraTx: [], goalExtra: {}, billPaid: {}, plan: { needs: 50, wants: 30 }, debtMethod: 'snowball', reportMonth: HOUSEHOLD.currentMonth };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return fallback;
    const saved = JSON.parse(raw);
    return { ...fallback, ...saved, plan: { ...fallback.plan, ...(saved.plan || {}) } };
  } catch {
    return fallback;
  }
}

function saveState(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* storage full/blocked: keep in memory */ }
}

const state = loadState();

// All transactions: fixed ledger + the user's own, newest first.
function allTransactions() {
  const rows = [...TRANSACTIONS, ...state.extraTx];
  rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  return rows;
}

const ROUTES = {
  '/': { view: homeView, nav: 'home', title: 'BendaharaKeluarga — Anggaran Rumah Tangga' },
  '/transaksi': { view: transaksiView, nav: 'transaksi', title: 'Transaksi | BendaharaKeluarga' },
  '/anggaran': { view: anggaranView, nav: 'anggaran', title: 'Anggaran 50/30/20 | BendaharaKeluarga' },
  '/tujuan': { view: tujuanView, nav: 'tujuan', title: 'Tujuan Tabungan | BendaharaKeluarga' },
  '/tagihan': { view: tagihanView, nav: 'tagihan', title: 'Tagihan & Langganan | BendaharaKeluarga' },
  '/utang': { view: utangView, nav: 'utang', title: 'Utang | BendaharaKeluarga' },
  '/laporan': { view: laporanView, nav: 'laporan', title: 'Laporan 12 Bulan | BendaharaKeluarga' },
  '/banding': { view: bandingView, nav: 'banding', title: 'Banding Nasional | BendaharaKeluarga' },
  '/panduan': { view: panduanView, nav: 'panduan', title: 'Panduan | BendaharaKeluarga' },
  '/tentang': { view: tentangView, nav: 'tentang', title: 'Tentang | BendaharaKeluarga' },
};

function viewState() {
  return {
    transactions: allTransactions(),
    goalExtra: state.goalExtra,
    billPaid: state.billPaid,
    plan: state.plan,
    debtMethod: state.debtMethod,
    reportMonth: state.reportMonth,
  };
}

function render() {
  window.__shotReady = false;
  const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
  const route = ROUTES[path];
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', !!route && a.dataset.nav === route.nav));
  if (!route) {
    document.title = 'Tidak ditemukan | BendaharaKeluarga';
    app.innerHTML = notFoundView();
  } else {
    document.title = route.title;
    app.innerHTML = route.view(viewState());
  }
  wire(path);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Filter the transaction table in place (no re-render).
function applyTxFilter() {
  const cat = document.getElementById('fCat')?.value || '';
  const type = document.getElementById('fType')?.value || '';
  const text = (document.getElementById('fText')?.value || '').toLowerCase();
  const body = document.getElementById('txBody');
  if (!body) return;
  const rows = allTransactions().filter((t) =>
    (!cat || t.cat === cat) && (!type || t.kind === type) && (!text || t.desc.toLowerCase().includes(text)));
  body.innerHTML = rows.map((t) => {
    const catName = ({ gaji: 'Gaji', pangan: 'Pangan', transport: 'Transportasi', tagihan: 'Tagihan Rutin', pendidikan: 'Pendidikan', kesehatan: 'Kesehatan', hiburan: 'Hiburan', pakaian: 'Pakaian', rumah: 'Rumah Tangga' })[t.cat] || t.cat;
    return `<tr><td>${t.date}</td><td>${t.desc.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)}</td><td><span class="cat">${catName}</span></td>`
      + `<td class="num ${t.kind === 'in' ? 'pos' : 'neg'}">${t.kind === 'in' ? '+' : '−'} Rp${String(Math.round(t.amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</td></tr>`;
  }).join('');
  const count = document.getElementById('txCount');
  if (count) count.textContent = `Menampilkan ${rows.length} dari ${allTransactions().length} transaksi.`;
}

function wire(path) {
  // Mobile menu.
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('mainNav');
  if (menuBtn && nav && !menuBtn.dataset.wired) {
    menuBtn.dataset.wired = '1';
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  // Add-transaction form.
  const form = document.getElementById('addTx');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const date = document.getElementById('txDate').value || HOUSEHOLD.currentMonth + '-28';
      const desc = document.getElementById('txDesc').value.trim();
      const cat = document.getElementById('txCat').value;
      const amount = Math.round(Number(document.getElementById('txAmount').value));
      if (!desc || !amount || amount <= 0) return;
      state.extraTx.push({ id: 1000 + state.extraTx.length, date, desc, cat, kind: 'out', amount });
      saveState(state);
      render();
    });
    ['fCat', 'fType'].forEach((id) => document.getElementById(id)?.addEventListener('change', applyTxFilter));
    document.getElementById('fText')?.addEventListener('input', applyTxFilter);
    applyTxFilter();
  }

  // 50/30/20 sliders: needs + wants set; savings is the remainder.
  const sNeeds = document.getElementById('sNeeds');
  const sWants = document.getElementById('sWants');
  if (sNeeds && sWants) {
    const update = () => {
      let needs = Number(sNeeds.value);
      let wants = Number(sWants.value);
      if (needs + wants > 95) { wants = 95 - needs; sWants.value = String(wants); }
      state.plan = { needs, wants };
      saveState(state);
      render();
    };
    sNeeds.addEventListener('change', update);
    sWants.addEventListener('change', update);
  }

  // Goal top-up buttons.
  document.querySelectorAll('[data-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.goal;
      state.goalExtra[name] = (state.goalExtra[name] || 0) + 100000;
      saveState(state);
      render();
    });
  });

  // Bill paid toggles.
  document.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.bill;
      const bill = BILLS.find((b) => b.name === name);
      const now = state.billPaid[name] ?? (bill ? bill.paid : false);
      state.billPaid[name] = !now;
      saveState(state);
      render();
    });
  });

  // Debt method switch.
  document.querySelectorAll('[data-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.debtMethod = btn.dataset.method;
      saveState(state);
      render();
    });
  });

  // Report month picker.
  document.querySelectorAll('[data-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.reportMonth = btn.dataset.month;
      saveState(state);
      render();
    });
  });
}

window.addEventListener('hashchange', render);
render();
