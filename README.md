# ObligationIQ — Legal Obligation & Spend Intelligence Platform

A demo MVP that unifies legal spend management, IP renewals, and regulatory obligations on a
single **Obligation engine** — the same pipeline that routes an overcharged invoice also routes a
missed trademark renewal.

Built for Meridian Technologies, a fictional $3B enterprise with a 47-matter portfolio across six
outside counsel firms.

---

## Why it exists

Most legal-ops tools solve one narrow problem: invoice review, or matter management, or IP
renewals. ObligationIQ's thesis is that these are the same problem — a **due date attached to a
workflow attached to a dollar amount**. Unifying them lets a GC see, in one view:

- Which firms are over-billing and on which matters
- Which matters are burning through budget faster than planned
- Which IP assets are about to lapse and how much that would cost to replace
- Which regulatory filings are due in the next 30 days

All of those are just `Obligation` rows with different `type` values.

---

## Modules

| Module        | Route            | What it does                                                            |
|---------------|------------------|-------------------------------------------------------------------------|
| Dashboard     | `/dashboard`     | 6 KPIs, monthly spend by firm, matter-type mix, budget alerts, upcoming obligations |
| Invoices      | `/invoices`      | Filterable e-bill list, CSV export, line-item AI analysis on drill-in    |
| Matters       | `/matters`       | Card grid sorted by utilization, per-matter spend curves and timekeeper mix |
| Firms         | `/firms`         | Firm ratings, blended rate trends, cross-firm benchmarking radar         |
| IP Renewals   | `/ip-renewals`   | Portfolio value, 12-month renewal timeline, per-asset lifecycle and replacement cost |
| Regulatory    | `/regulatory`    | Filing calendar backed by the same `Obligation` records                  |
| Settings      | `/settings`      | No-code billing-guideline editor + reset-demo-data button                |

The sidebar is the map — every item above is live.

---

## Tech stack

- **Next.js 14** App Router with server components and streamed data-fetching
- **TypeScript** throughout
- **Prisma 5** ORM targeting **SQLite** (file-based, zero-config for demos)
- **Tailwind CSS** with a custom navy / teal palette and shadcn/ui-style primitives built in-tree
- **Recharts** for all visualizations (bar, line, donut, radar, composed)
- **Anthropic Claude Sonnet 4** for invoice line-item analysis — with a deterministic demo-mode
  fallback when no API key is configured
- **Lucide** icons, **class-variance-authority** for component variants

No database server, no seed orchestration — just `npm install && npm run db:reset && npm run dev`.

---

## Getting started

Prereqs: Node 18+ and npm.

```bash
# 1. Install dependencies (runs `prisma generate` automatically)
npm install

# 2. Copy the example env — defaults work out of the box for demo mode
cp .env.example .env

# 3. Create the SQLite database and seed it
npm run db:reset

# 4. Start the dev server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). You will be redirected to
`/dashboard`.

### Enabling real AI analysis

By default the app runs in **demo mode** (`DEMO_MODE=true`), which uses pre-seeded AI flag data
so the UI works offline. To use the real Claude API:

1. Set `ANTHROPIC_API_KEY` in `.env` to a valid key
2. Set `DEMO_MODE=false`
3. Restart the dev server
4. Open any invoice and click **Run AI Analysis**

The analysis route is at `src/app/api/invoices/[id]/analyze/route.ts`. It feeds the rate card
and active billing guidelines into the system prompt, then parses a structured JSON response.

---

## Project layout

```
prisma/
  schema.prisma          Unified schema — Obligation is the spine
  seed.ts                Generates Meridian + 6 firms + 20 matters + ~60 invoices + 15 IP assets
src/
  app/
    api/                 REST handlers: obligations, alerts, invoices, ip-renewals, demo/reset
    dashboard/           KPI cards, monthly spend chart, AI insights, walkthrough
    invoices/            List + detail with line-item analysis
    matters/             Card grid + 3-tab detail (spend, timekeepers, docs)
    firms/               Overview + Rate/Compliance/Matter/Benchmark tabs
    ip-renewals/         Portfolio view + asset lifecycle + renew action
    regulatory/          Filing calendar
    settings/            Billing guideline editor + reset demo data
  components/
    ui/                  card, button, badge, progress, input, select, skeleton, tabs, sheet
    layout/              Sidebar, TopBar with alerts sheet, MobileNav, DemoBanner
    dashboard/           KPI, charts, obligation timeline, AI insights, walkthrough
    invoices/            filters, line-item table, summary, analyze button
    matters/             spend chart, timekeeper bars, staffing donut
    firms/               blended-rate chart, compliance donut, cross-firm radar, print button
    ip/                  donut, renew button
    settings/            guidelines editor, reset demo card
  lib/
    prisma.ts            Prisma client singleton
    queries.ts           Company, dashboard metrics, obligations queries
    firmStats.ts         Firm overview + detail computations
    obligationEngine.ts  createObligation, emitAlert, domain events, escalation sweep
    ai.ts                Anthropic client + demo-mode guard
    utils.ts             cn, formatCurrency, daysUntil, etc.
```

---

## Seed data

`npm run db:reset` produces a deterministic synthetic dataset:

- **1 company**: Meridian Technologies, $3B revenue, tech
- **3 users**: Sarah Chen (ADMIN), James Park (LEGAL_OPS), Maria Santos (VIEWER)
- **6 law firms**: Kirkland & Sterling, Baker & Associates, Chen IP Group, Whitmore Defense LLP,
  Pacific Regulatory Partners, GlobalCounsel LLP
- **20 matters**: 8 Litigation, 5 Transactional, 4 IP, 3 Regulatory — with budget "leak" flags so
  ~5 are over budget, ~3 near cap, the rest healthy
- **~60 invoices**: with embedded anomalies (block billing, rate violations, over-staffing,
  vague descriptions, excessive charges, duplicates)
- **8 billing guidelines**: RATE_CAP, BLOCK_BILLING, TRAVEL, STAFFING, CUSTOM
- **15 IP assets**: 8 patents, 5 trademarks, 2 designs, each with a renewal window
- **Obligations + alerts**: auto-generated from the invoices and IP renewal windows so the
  alert bell, dashboard timeline, and regulatory filing calendar all share the same records

---

## Scripts

```bash
npm run dev          # Next.js dev server on :3000
npm run build        # Production build (runs `prisma generate` first)
npm run start        # Start production build
npm run lint         # Next.js ESLint
npm run db:push      # Push schema changes to SQLite without reseeding
npm run db:seed      # Re-run seed only
npm run db:reset     # Drop + recreate + seed (safe — SQLite file is synthetic)
```

---

## Demo checklist

1. Land on `/dashboard` — the guided walkthrough explains the story
2. Open a flagged invoice — inspect line-item AI flags
3. Visit `/matters` and drill into a red card — see the spend curve
4. Visit `/firms/:id` — cross-firm benchmarking radar + blended rate trend
5. Visit `/ip-renewals/:id` — click **Renew Now**; watch the linked obligation complete
6. Click the bell icon top-right — see unified alerts, click **Sweep overdue**
7. Settings → **Reset Demo Data** between demos

---

## License

Demo project. Synthetic data only. Not for production use.
