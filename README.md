# A11yLedger

**Turn accessibility risk into a retainer you can prove.**

A11yLedger is a working local prototype of an accessibility regression monitor and white-label evidence-report workflow for web agencies that maintain client care plans. It scans client sites with headless Chrome + axe-core, tracks new/resolved/persistent findings between scans, records a manual QA ledger, and turns the result into a branded, print-safe client report.

> **Status: prototype, not a launched business.** No payment processor, email provider, authentication layer, or scheduled-scan worker is connected. Pricing buttons save a pilot request in the local database; nothing is charged and no email is sent. See [Launch readiness](#launch-readiness--what-is-not-connected) and [`marketing/REVENUE_REALITY.md`](marketing/REVENUE_REALITY.md).

---

## What is in the box

- **Marketing site** (`/`) — positioning, honest "what this is / is not" section, pricing, FAQ, working free quick-scan form, founding-pilot lead form.
- **Portfolio workspace** (`/app`) — fictional demo agency "Northstar Digital" with four sample client sites, health scores, regressions, manual QA progress.
- **Live scanner** — headless Chrome via `playwright-core` + `axe-core` (tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`), same-origin crawl up to the plan's page limit, homepage JPEG capture, SSRF/private-host guard, and a static HTML fallback if no browser is available.
- **Regression diffs** — every scan is compared with the previous complete scan: new regressions, resolved, persistent, score delta. Issues keyed by `sha1(ruleId|pageUrl|selector)` so they survive across scans.
- **Triage + evidence** — open/accepted risk/false positive/resolved statuses, remediation notes, per-finding activity timeline, copyable selector/snippet/help text.
- **Manual QA ledger** — 10 human checks (keyboard, focus, screen reader, zoom/reflow, text spacing, motion, forms, contrast beyond colour, plain language, targets) with pass/issue found/N/A/not tested + notes.
- **White-label reports** — frozen snapshot payload with agency name, contact email and accent colour; executive summary, change grid, priority actions, findings register, manual ledger, remediation activity, method/limitations, screenshot evidence, print-to-PDF stylesheet, unguessable public link.
- **Settings** — agency profile, plan usage, pilot-request table with copy-emails, and an honest launch-readiness checklist.
- **Demo report preview** — `/r/preview` opens the first seeded report.

> **Score meaning:** the 0–100 number is a weighted **issue-density score**, not a compliance percentage. `critical=10, serious=6, moderate=3, minor=1`; per-page weighted counts are averaged across successfully scanned pages; `score = round(100 × exp(−weightedAvg / 38))`, clamped 0–100. Direction over time is the signal.

---

## Quick start

Requirements: **Node.js ≥ 22.5** (built with Node 24.20, uses `node:sqlite`) and, for full axe scans, **Google Chrome / Chromium / Edge** installed locally. No network setup, accounts, or API keys are needed.

```powershell
npm install
npm start
```

Open:

- Landing page: <http://127.0.0.1:3000/>
- Demo workspace: <http://127.0.0.1:3000/app>
- Sample report: <http://127.0.0.1:3000/r/preview>

On first boot the database (`data/a11yledger.db`) is created and seeded with the fictional demo workspace. No `.env` file is required. `npm start` does not load `.env` automatically; if you use one, copy `.env.example` to `.env` and run `node --env-file=.env server.js`.

### Reset the demo data

Stop the server first, then:

```powershell
npm run reset
npm start
```

`npm run reset` deletes the local SQLite file (plus WAL/SHM) and reseeds four fictional `.example` client sites, sample scans, two frozen reports and zero leads.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the server on `127.0.0.1:3000`. |
| `npm run dev` | Same with `node --watch`. |
| `npm run reset` | Delete and reseed the local demo database (stop the server first). |
| `npm test` | Node test runner: store semantics, diff/reopen/report-freeze, SSRF guard, scoring, URL normalisation and a real browser axe scan (11 tests). |
| `npm run smoke` | In-memory DB + local fixture website + real scanner through the whole API flow (no external network). |
| `npm run e2e` | Full browser E2E (`scripts/e2e-ui.mjs`): starts its own server on a random port with a temp DB and fixture site; drives 78 UI checks including lead form, live scans, triage drawer, manual QA, regression filters, report generation/print/copy, quick scan and delete cascade. |
| `npm run visual` | Screenshot + console-error crawl of a **running** dev server (`http://127.0.0.1:3000` by default) into `data/screenshots/`. |

Notes:

- `npm run smoke` and `npm run e2e` set `ALLOW_PRIVATE_SCANS=1` and `QUICK_SCAN_LIMIT=0` for their local fixtures only. Never run a production server with those values.
- Both browser-driven scripts look for Chrome/Edge in standard locations or use `CHROME_PATH`.
- Screenshots are written to `data/screenshots/` (gitignored).

---

## Environment variables

All are optional. See `.env.example`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port. |
| `HOST` | `127.0.0.1` | Bind address. Use `0.0.0.0` only behind your own auth/reverse proxy. |
| `A11YLEDGER_DB` | `data/a11yledger.db` (`/tmp/a11yledger.db` when `VERCEL` is set) | SQLite file path. `:memory:` works for tests. |
| `CHROME_PATH` / `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` | auto-detect | Browser executable used for axe scans. |
| `ALLOW_PRIVATE_SCANS` | unset | `1` disables the SSRF/private-address guard. **Tests/dev only.** |
| `QUICK_SCAN_LIMIT` | `6` | Public quick scans allowed per IP per 10 minutes. `0` disables the limit. |
| `SCANNER_STRICT` | unset | `1` makes a browser scanner error fail the scan instead of falling back to static HTML checks. |
| `APP_URL` | unset | Shown on the Settings readiness checklist. Does not rewrite report links today. |
| `A11Y_OMIT_SCREENSHOTS_IN_DETAIL` | unset | `1` strips screenshots from `GET /api/sites/:id` responses (smaller payloads). |
| `STRIPE_LINK_STUDIO`, `STRIPE_LINK_FOUNDING`, `STRIPE_LINK_NETWORK`, `RESEND_API_KEY`, `SMTP_URL`, `CRON_SECRET` | unset | **Reserved names only.** They are read as booleans by `/api/launch-status` but no checkout, email, or scheduled job exists. Setting them enables nothing. |

---

## How scanning works

1. **Normalise + validate URL** — only `http`/`https`; leading scheme defaults to `https://`; tracking params and trailing slashes normalised; relative links resolved against the current page base.
2. **Block SSRF** — by default the start URL and its DNS answers are checked against private, loopback, link-local, CGNAT, multicast and metadata hosts; browser requests to private hosts and ad/analytics hosts are aborted. Cross-origin pages are never crawled.
3. **Crawl same-origin pages** — breadth-first from the start URL, following links on the same origin, skipping assets, auth/logout/checkout/search URLs, up to `min(plan.maxPages, requested limit)` pages (hard cap 12). Each page loads for up to 24 s; homepage capture is a 1366×900 JPEG.
4. **Run axe-core** — injected into each rendered page with WCAG 2.0/2.1/2.2 A/AA tags. Up to 20 nodes per rule and 90 findings per page; findings are capped at 90 × pages. Saved with rule, impact, WCAG criteria, selector, highlighted HTML snippet and help text.
5. **Static fallback** — if no browser is found (or launch/scan throws and `SCANNER_STRICT` is not `1`), a Cheerio-based fallback checks a limited subset (language, alt text, form labels, link/button names, iframe titles, viewport, tabindex). Reports and UI label this mode explicitly and it captures no screenshot.
6. **Score + diff** — weighted issue-density score as described above; comparison against the previous complete scan produces `new`, `resolved`, `persistent` sets.
7. **Save** — scans, per-page stats, issues, scan-issue links, and issue events are written transactionally.

Scans run synchronously inside the HTTP request; a scan of a slow site can take tens of seconds. Quick scans are limited to 3 pages (2 by default) and rate-limited per IP.

### Finding lifecycle

- **New issue** → status `open`, event `created`.
- **Absent on next scan** → auto-resolved (`open` → `resolved`, event `auto_resolved`); a previously accepted/false-positive finding keeps its triage status but is absent from the current findings list and appears as **resolved** in the report diff.
- **Reappears later** → `resolved` → reopened as `open`, event `reopened`.
- **Triage** — `open`, `resolved`, `accepted`, `false_positive`; every status change and note update is appended to the issue event log with a timestamp.
- **Reports freeze** their payload at creation time (`reports.payload` JSON): later triage, rescans or deletions do not rewrite an already-shared report. Deleting a site (or its report) removes its reports; the public link then returns 404.
- **Manual QA** has 10 fixed checks per site, stored separately from automated findings and rendered in every report.

---

## HTTP API (prototype, no authentication)

| Method + path | Purpose |
| --- | --- |
| `GET /api/health` | Liveness, Node version, `browserScanner` boolean. |
| `GET /api/bootstrap` | Agency, plan limits, portfolio totals, sites, recent reports, lead count. |
| `PATCH /api/agency` | Update agency `name`, `contact_email`, `accent` (`#RRGGBB`). |
| `POST /api/leads` / `GET /api/leads` | Save / list local pilot requests (name, work email, agency, site count, plan, message). No email is sent. |
| `GET /api/launch-status` | Browser availability and presence flags for the reserved env names. |
| `POST /api/quick-scan` | `{ url, pages? }` → creates a site if new, runs a scan with trigger `quick_scan`, returns score/findings. Public, rate-limited. |
| `GET /api/reports` / `DELETE /api/reports/:id` | List report metadata / delete a report. |
| `POST /api/sites` | Add a client site (subject to plan `maxSites`, duplicate URL rejected with 409). |
| `GET /api/sites/:id` | Site, scans, latest scan (with pages/screenshot), current issues + diff tags, manual checks, reports, site events. |
| `PATCH /api/sites/:id` / `DELETE /api/sites/:id` | Update site metadata/monitoring / cascade-delete site data. |
| `POST /api/sites/:id/scan` | `{ pages_limit?, trigger? }` → run a real scan. First scan on a site is recorded as `baseline`; later ones as `manual`. |
| `PATCH /api/sites/:id/manual/:itemId` | `{ status, notes? }` for a manual check (`pass`, `fail`, `na`, `not_started`). |
| `POST /api/sites/:id/reports` | Create and freeze a report from the latest scan; returns `{ report: { token, public_url, ... } }`. |
| `GET /api/reports/public/:token` | Public frozen report payload used by `/r/:token`. |
| `GET /api/issues/:id` / `PATCH /api/issues/:id` | Get issue + events / update `{ status, note }` (sends one PATCH per change from the UI). |

Plan limits (`src/store.js`): `demo` 50 sites / 8 pages; `studio` 5 sites / 5 pages; `founding` 20 sites / 10 pages. The seeded demo agency is on the `founding` plan with 4 fictional sites; there is no billing code that changes plans.

---

## Launch readiness / what is not connected

The Settings page shows a live readiness checklist. In a stock checkout it reads:

- ✅ **Browser scanner** — headless Chrome + axe-core detected (or a warning that static fallback will be used).
- ✅ **Demo workspace** — fictional sample data, labelled.
- ❌ **Payments** — not connected. Pricing CTAs open the pilot form and save a request locally; there is no Stripe checkout, no card handling, no billing.
- ❌ **Email delivery** — not connected. Pilot requests stay in the local database; report links must be copied manually. No Resend/SMTP sending code exists.
- ⚠️ **Public URL** — `APP_URL` not set; links use the current host.
- ❌ **Scheduled rescans** — not implemented. Scans only run when someone clicks Run scan or submits a free quick scan. There is no cron endpoint or worker.

Also not implemented: user accounts, login/sessions, multi-tenant agency separation, password reset, team roles, API keys, billing plan enforcement beyond the hard-coded seeded plan, template-level grouping, email/report delivery, webhooks, background job queue.

`STRIPE_LINK_*`, `RESEND_API_KEY`, `SMTP_URL` and `CRON_SECRET` are reserved names read only for status booleans — they do **not** turn any of the above on.

**Actual sales to date: $0.** Nothing in this repository can charge a card. See `marketing/REVENUE_REALITY.md` for the honest revenue math and the go-live checklist.

---

## Security and deployment notes

This is a single-user prototype. Before exposing it publicly:

1. **Add authentication** in front of `/app`, all mutating `/api/*` routes except `/api/quick-scan` and `/api/reports/public/:token`, and `/api/leads` (the Settings lead table is currently readable by anyone who can reach the app).
2. **Keep the SSRF guard on** (`ALLOW_PRIVATE_SCANS` unset). The guard is a first line of defence, not a substitute for running scans in an isolated egress environment. DNS rebinding between validation and navigation remains a residual risk.
3. **Set request/scan quotas and timeouts** at the proxy; quick-scan limiting is in-memory per process and resets on restart.
4. **Use persistent storage.** SQLite (`node:sqlite`) needs a writable disk. Vercel/serverless filesystems are ephemeral (`/tmp`); use a VM/container with a volume or migrate to a hosted database.
5. **Provide Chrome in the runtime.** Full axe scans need Chrome/Chromium/Edge; without it scans silently fall back to the limited static checker (set `SCANNER_STRICT=1` to make that fail loudly). Playwright's `chromium.launch` runs with `--no-sandbox` and ignores HTTPS errors — sandbox scans appropriately.
6. **Report links are capability URLs.** The token is unguessable (random), reports are frozen and read-only, and anyone with the link can view them. Do not put secrets in report content.
7. **No PII is preloaded.** The demo uses fictional `.example` domains and names. Pilot requests you collect are real data — handle and delete them accordingly.
8. **No open-source license** has been chosen for this repository yet.

No `Dockerfile`, `vercel.json` or process manager config ships here: the app is a long-running Node HTTP server with a local Chrome dependency, so a small VM/container with a persistent volume is the simplest honest deployment. A serverless file-system deploy would need `/tmp` (data loss on cold start) and Chrome layers that are not configured.

---

## Project layout

```text
a11yledger/
├─ server.js                 # HTTP entry point (PORT/HOST)
├─ src/
│  ├─ app.js                 # Router: static SPA + JSON API, quick-scan rate limit, plan checks
│  ├─ scanner.js             # Browser + axe-core scan, static fallback, SSRF guard, scoring, diff helpers
│  ├─ store.js               # SQLite schema + all queries/diff/reopen/report-freeze/lead logic
│  ├─ seed.js                # Fictional demo workspace (4 sites, scans, reports, manual QA)
│  └─ manual-checklist.js    # 10-point manual QA definition
├─ public/
│  ├─ index.html             # Shell for landing, workspace, public report
│  ├─ core.js, app.js        # Shared helpers/icons/router
│  ├─ landing.js             # Marketing page, lead modal, quick scan
│  ├─ dashboard.js           # Overview, reports index, Settings
│  ├─ client.js, actions.js  # Client workspace, findings drawer, tabs, scan/report actions
│  ├─ report.js              # White-label report renderer (public + print)
│  ├─ guides.js             # Rule-specific fix guidance
│  └─ css/                   # base, landing, app, report styles
├─ scripts/
│  ├─ smoke.js               # API + live-scanner smoke test
│  ├─ e2e-ui.mjs             # Full browser E2E (isolated server/temp DB/fixture)
│  ├─ visual-check.mjs       # Screenshot + console crawl
│  └─ reset-db.js            # Reset + reseed local DB
├─ test/                     # node --test suites (store + scanner)
├─ marketing/                # Launch copy, ICP, outreach, content calendar, revenue reality
├─ data/                     # Runtime DB/logs/screenshots (gitignored; created on run)
├─ .env.example
└─ package.json
```

---

## Product limits and disclaimers

A11yLedger is **not** a compliance certificate, overlay, legal opinion, or guarantee against complaints or enforcement. Automated checks cover only a subset of WCAG; axe-core's own vendor cites roughly 57% average issue detection, and results depend on the rules, page states and content loaded at scan time. Logged-in areas, PDFs, native apps, third-party embeds, meaningful alt text, focus logic, screen-reader output and cognitive load are out of scope for automation and belong in the manual ledger. Reports state these limits and a non-certification notice on every cover. See `marketing/REVENUE_REALITY.md` for what this means commercially.
