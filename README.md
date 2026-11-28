# BendaharaKeluarga — Household Budget Site

[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/kriptmwan/best-household-budget-site-20261126-1457-r2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/kriptmwan/best-household-budget-site-20261126-1457-r2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![entries](https://make.fun/badge/best-household-budget-site-20261126-1457/kriptmwan/best-household-budget-site-20261126-1457-r2/entries.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**BendaharaKeluarga** is a household budget site for the Prasetyo family of Jakarta — a complete, working budgeting tool that runs entirely in the browser from static files, with no network request, no account, and no build step.

Entry for the [make.fun competition "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457) (round 2 rebuild; the round 1 entry placed #5683 of 5,723).

## What it does

- **Beranda (dashboard)** — monthly KPIs, spending donut by category, 12-month income-vs-spending bars, top goals, unpaid bills, debt summary, latest transactions.
- **Transaksi** — the full 120-transaction ledger over 12 months (96 spending + 24 salaries), with category/type/text filters and a working add-transaction form (saved in localStorage, counted everywhere).
- **Anggaran** — an interactive 50/30/20 planner (sliders recompute rupiah live) plus per-category budgets vs actual spending.
- **Tujuan** — 8 savings goals with progress bars and working top-up buttons.
- **Tagihan** — 10 recurring bills & subscriptions with due dates and mark-as-paid toggles.
- **Utang** — debt payoff simulator comparing snowball vs avalanche (order, months to payoff, total interest).
- **Laporan** — 12-month report with a month picker and per-month breakdown.
- **Banding** — national benchmarks with sources (BPS Susenas Mar 2026, UMP 2025, 50/30/20).
- **Panduan** — six practical budgeting habits. **Tentang** — how the site works.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored `makefun-frontend` library. All source is hand-written in this session; charts are hand-drawn SVG; fonts are system fonts only.

## License

MIT — see [LICENSE](LICENSE).
