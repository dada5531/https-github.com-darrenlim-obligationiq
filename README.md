# ObligationIQ — Legal Obligation & Spend Intelligence Platform

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdada5531%2Fhttps-github.com-darrenlim-obligationiq&env=DATABASE_URL,DIRECT_URL,ANTHROPIC_API_KEY,DEMO_MODE,DEMO_PASSWORD)

A demo MVP that unifies legal spend management, IP renewals, regulatory obligations, and debt
covenant tracking on a single **Obligation engine** — the same pipeline that routes an
overcharged invoice also routes a missed trademark renewal or an at-risk leverage covenant.

Built for Meridian Technologies, a fictional $3B enterprise with a 47-matter portfolio across six
outside counsel firms.

---

## Live demo

Visit the hosted instance to explore the platform without cloning:

- **Landing:** `/`
- **Dashboard:** `/dashboard`
- **Agent Console:** `/agent`

The live URL is set when the project is deployed — update this section after your first push.

---

## Why it exists

Most legal-ops tools solve one narrow problem: invoice review, or matter management, or IP
renewals. ObligationIQ's thesis is that these are the same problem — a **due date attached to a
workflow attached to a dollar amount**. Unifying them lets a GC see, in one view:

- Which firms are over-billing and on which matters
- Which matters are burning through budget faster than planned
- Which IP assets are about to lapse and how much that would cost to replace
- Which regulatory filings are due in the next 30 days
- Which debt covenants are trending toward breach

All of those are just `Obligation` rows with different `type` values.

---

## Privacy

The hosted demo can be gated behind a single shared password. Set
`DEMO_PASSWORD` in your environment and every app route plus its API redirect
unauthenticated visitors to `/login`. The landing page at `/` stays public so
the pitch can still be shared. Leaving `DEMO_PASSWORD` unset disables the gate
entirely — useful for local dev.

Cookie is HMAC-signed with the password (HttpOnly, Secure in prod, 7-day
expiry), and rotating `DEMO_PASSWORD` invalidates every outstanding session.

---

## Modules

| Module        | Route            | What it does                                                            |
|---------------|------------------|-------------------------------------------------------------------------|
| Landing       | `/`              | Public marketing page with hero, feature grid, and agent teaser         |
| Login         | `/login`         | Password gate when `DEMO_PASSWORD` is set                               |
| Dashboard     | `/dashboard`     | 6 KPIs, monthly spend by firm, matter-type mix, budget alerts, upcoming obligations |
| Invoices      | `/invoices`      | Filterable e-bill list, CSV export, line-item AI analysis on drill-in    |
| Matters       | `/matters`       | Card grid sorted by utilization, per-matter spend curves and timekeeper mix |
| Firms         | `/firms`         | Firm ratings, blended rate trends, cross-firm benchmarking radar         |
| IP Renewals   | `/ip-renewals`   | Portfolio value, 12-month renewal timeline, per-asset lifecycle and replacement cost |
| Regulatory    | `/regulatory`    | Filing calendar backed by the same `Obligation` records                  |
| Covenants     | `/covenants`     | Facility agreements, covenant tests, compliance status                   |
| Agent Console | `/agent`         | Paste a Claude API key, pick a task, watch the agent hit the obligation graph |
| Settings      | `/settings`      | No-code billing-guideline editor + reset-demo-data button                |

The sidebar is the map — every item above is live.

---

## Agent integrations

ObligationIQ is designed so an autonomous worker (Manus, Claude, or anything else that speaks
HTTP) can plug straight into a legal-ops workflow. Three integration patterns ship today:

### 1. Agent Console (in-app)

The `/agent` page is a working demo of the tool-use loop. Paste a Claude API key, pick a
preset task, and watch Server-Sent Events stream tool calls, tool results, and the final answer.
The key is used per-request, never stored, never logged.

### 2. REST API (point-to-point)

Every module exposes JSON REST handlers under `src/app/api/`. A Manus flow can:

```http
POST /api/invoices/:id/analyze    # Run Claude line-item analysis on an invoice
POST /api/demo/reset              # Wipe and re-seed the demo database
GET  /api/covenants               # List covenants and test results
```

### 3. Tool catalog (MCP-ready)

The 8 read-only tools surfaced in the Agent Console live in `src/lib/agentTools.ts`. Each tool is
declared with an `input_schema` (JSON Schema) and a Prisma-backed `run()` function — the same
shape expected by the Model Context Protocol (MCP). Wrapping them in an MCP server is a short
exercise; the contract is identical.

**Read-only tool catalog:**

- `list_flagged_invoices(limit?)`
- `get_invoice(id)`
- `list_matters_at_risk(threshold?)`
- `list_covenants_by_status(status)`
- `list_upcoming_obligations(days)`
- `list_ip_renewals_due(days)`
- `get_firm_performance(firmId)`
- `search_companies(query)`

Write-capable tools (flag invoice, record covenant test, mark renewal paid) are a short
follow-up — the underlying Prisma mutations already exist as route handlers.

---

## Tech stack

- **Next.js 14** App Router with server components, route groups for public vs app shell, and
  Server-Sent Events for the agent stream
- **TypeScript** throughout
- **Prisma 5** ORM targeting **PostgreSQL** (Neon recommended for free-tier hosting)
- **Tailwind CSS** with a custom navy / teal palette and shadcn/ui-style primitives
- **Recharts** for all visualizations (bar, line, donut, radar, composed)
- **Anthropic Claude** for invoice line-item analysis and the agent tool-use loop — with a
  deterministic demo-mode fallback when no API key is configured
- **Lucide** icons, **class-variance-authority** for component variants

---

## Deploy your own

### Option A: Vercel + Neon (recommended — free tier all the way through)

1. **Create a free Postgres database** at [neon.tech](https://neon.tech). Grab the **pooled**
   connection string (for `DATABASE_URL`) and the **direct** connection string (for `DIRECT_URL`).
2. Click the **Deploy with Vercel** button above. Point it at your fork of this repo.
3. In the Vercel env-vars step, paste:
   - `DATABASE_URL` — pooled Neon URL
   - `DIRECT_URL` — direct Neon URL
   - `ANTHROPIC_API_KEY` — optional; required only if you want to disable demo mode
   - `DEMO_MODE` — `"true"` to use pre-seeded AI analysis, `"false"` for live Claude calls
   - `DEMO_PASSWORD` — optional shared password gate. When set, every app route
     (`/dashboard`, `/invoices`, …, `/agent`) and its API require this password
     via `/login`. The public landing at `/` stays open. Leave empty to disable.
4. Deploy. The build runs `prisma db push --accept-data-loss` against Neon. The first visit to
   `/dashboard` (or any `(app)` route) triggers `ensureSeeded()` which populates the database.
5. Share the URL. Done.

### Option B: Local dev

Prereqs: Node 18+ and a Postgres instance (local Docker, Neon, Supabase, anything).

```bash
# 1. Install dependencies (runs `prisma generate` automatically)
npm install

# 2. Copy the example env and fill in your Postgres URLs
cp .env.example .env

# 3. Push schema + seed
npx prisma db push
npm run db:seed

# 4. Start the dev server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) and explore.

### Enabling real AI analysis

By default the dashboard runs in **demo mode** (`DEMO_MODE=true`), which uses pre-seeded AI flag
data so the UI works offline. To use the real Claude API:

1. Set `ANTHROPIC_API_KEY` in `.env` to a valid key
2. Set `DEMO_MODE=false`
3. Restart the dev server
4. Open any invoice and click **Run AI Analysis**

The Agent Console at `/agent` accepts a Claude API key per-session via the UI — no env var
required.

---

## Project layout

```
prisma/
  schema.prisma          Unified schema — Obligation is the spine (Postgres)
  seed.ts                Thin CLI wrapper around src/lib/seed.ts
src/
  app/
    page.tsx             Public landing page (no app shell)
    layout.tsx           Root layout: metadata + <html><body>
    icon.tsx             Dynamic favicon
    opengraph-image.tsx  Dynamic 1200×630 OG image
    (app)/
      layout.tsx         App shell (Sidebar + TopBar + ensureSeeded)
      dashboard/ …       All product routes live here
      agent/             Agent Console
    api/
      agent/run/         SSE endpoint — Claude tool-use loop
      demo/reset/        Serverless-safe reseed
      …                  Per-module REST handlers
  components/
    landing/             Hero, FeatureGrid, HowItWorks, AgentTeaser, Footer
    agent/               AgentConsole, PresetChips, ToolCatalog, EventStream
    ui/ layout/ …        Shared primitives
  lib/
    prisma.ts            Prisma client singleton
    seed.ts              Full seed logic, exported as seedDatabase()
    ensureSeeded.ts      First-request auto-seed guard for serverless cold starts
    agentTools.ts        8 read-only tools exposed to Claude
    queries.ts           Company, dashboard metrics, obligations queries
    firmStats.ts         Firm overview + detail computations
    obligationEngine.ts  createObligation, emitAlert, domain events, escalation sweep
    ai.ts                Anthropic client + demo-mode guard
    utils.ts             cn, formatCurrency, daysUntil, etc.
```

---

## Seed data

`npm run db:seed` (or the first hit on `/dashboard` in a hosted env) produces a deterministic
synthetic dataset:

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
- **3 covenant documents** (JPMorgan $500M facility, BofA $200M revolver, Goldman $150M
  indenture) with **10 covenants** and quarterly test history — leverage trending toward 3.5x,
  fixed charge already breached at 1.05x
- **Obligations + alerts**: auto-generated so the alert bell, dashboard timeline, regulatory
  filing calendar, and covenant page all share the same records

---

## Scripts

```bash
npm run dev          # Next.js dev server on :3000
npm run build        # Production build (runs `prisma generate` first)
npm run start        # Start production build
npm run lint         # Next.js ESLint
npm run db:push      # Push schema changes to Postgres
npm run db:seed      # Re-run seed via prisma/seed.ts → src/lib/seed.ts
npm run db:reset     # Force-reset + reseed (destructive — synthetic data only)
```

---

## Demo checklist

1. Land on `/` — landing page explains the pitch; click **Launch demo**
2. `/dashboard` — guided walkthrough, 6 KPIs, obligation timeline
3. Open a flagged invoice — inspect line-item AI flags
4. `/matters` and drill into a red card — see the spend curve
5. `/firms/:id` — cross-firm benchmarking radar + blended rate trend
6. `/ip-renewals/:id` — click **Renew Now**; watch the linked obligation complete
7. `/covenants` — see the JPMorgan leverage covenant trending at-risk
8. `/agent` — paste a Claude key, run the "board briefing" preset, watch the tool-use loop
9. Bell icon top-right — unified alerts, click **Sweep overdue**
10. `/settings` → **Reset Demo Data** between demos

---

## License

Demo project. Synthetic data only. Not for production use.
