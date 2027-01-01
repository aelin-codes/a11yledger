# Revenue Reality

**Date:** 1 January 2027  
**Product:** A11yLedger (local prototype)  
**Target given:** $1,000,000 in sales within 10 hours  
**Actual sales to date:** **$0**  
**Actual real pilot requests:** **0** (demo database was reset; no public traffic has been driven to it)  
**Marketing spend:** **$0**

This file exists so nobody — founder, partner, client, or investor — mistakes a well-built prototype and a folder of marketing copy for a business that has sold something. It has not.

---

## 1. What is actually true right now

| Item | Status |
| --- | --- |
| Working product prototype | **Yes** — landing page, demo portfolio, live headless-Chrome + axe-core scanning, regression diffs, triage drawer, 10-point manual QA ledger, white-label reports, print-to-PDF CSS, Settings, quick scan, lead capture into local SQLite. |
| Automated verification | **Yes** — `npm test` (11 unit/store/scanner tests incl. real browser scan), `npm run smoke` (API + live scanner), `npm run e2e` (78 browser checks on isolated server/DB), visual screenshot crawl with zero console errors. |
| Publicly reachable URL | **No** — runs locally at `http://127.0.0.1:3000`. |
| Payment processing | **No** — no Stripe account, keys, checkout or payment link connected. Pricing CTAs save a local pilot request. No card can be charged. |
| Email sending | **No** — no provider connected, no domain mail, no SPF/DKIM/DMARC, no sending code. Pilot requests stay in the local database. |
| Authentication / multi-tenant | **No** — single shared workspace. Not safe to expose as-is. |
| Scheduled / recurring scans | **No** — scans run only on click. No cron worker or endpoint. |
| Marketing / social / ads accounts used | **No** — nothing published, no ads, no email sent, no social posts. |
| Real customer data or testimonials | **None** — all seeded data is fictional `.example` content. |
| Sales collected | **$0** |
| Refunds / chargebacks | N/A ($0 collected) |
| Pipeline value | **$0** — no qualified conversations have happened. |

The deliverable is a **working prototype plus a ready-to-use marketing pack** and a clear go-live plan. It is not a launched business.

---

## 2. Why $1M in 10 hours cannot be met honestly

The target is not "hard". With zero audience, zero checkout, zero email channel and zero deployed URL, it is arithmetically and operationally impossible. Here is the arithmetic.

### 2.1 Unit math

| Path to $1,000,000 | Price | Customers / units needed | Rate required in 10 hours |
| --- | --- | --- | --- |
| One month of Founding Agency collected monthly | $149 | **6,712 agencies** (6,712 × $149 = $1,000,088) | One paying agency every **5.4 seconds**, non-stop, for 10 hours |
| One year prepaid at Founding Agency (12 × $149) | $1,788 | **560 agencies** (560 × $1,788 = $1,001,280) | One prepaid annual customer every **64 seconds** *(assuming no annual discount; a discount raises the count)* |
| Blended at $249 ARPA | $249 | **4,017 agency-months** | One agency-month every **9 seconds** |
| Studio only | $79 | **12,658 agency-months** | One every **2.8 seconds** |

Even if a checkout existed and every visitor converted at a very good **5%**, selling 6,712 monthly subscriptions would require **134,240 checkout visits in 10 hours** — about 3.7 visits per second from a standing start. For 560 prepaid annual subscriptions at 5% conversion, it would require **11,200 visits** (0.31 per second sustained) plus a product, offer and trust level most agencies have never seen.

### 2.2 Funnel math

Using optimistic cold-outbound assumptions (typically far better than reality for a brand nobody has heard of):

- 1,000 highly personalised cold emails → 40–60% open (if deliverability is good) → **1–3% reply** → 0.5–2% book a call → **10–25% of calls close**.
- That is roughly **0.05–0.5 new customers per 1,000 emails**, over **weeks**, not hours.
- For **560 annual prepaid agencies** at 0.25% email-to-customer conversion, you need on the order of **224,000 emails** plus hundreds of demos and onboardings. At 100 emails/day, that is 2,240 working days. At 0.8% conversion it is still ~70,000 emails. Either way it is months of full-time selling, not a morning.
- For **6,712 monthly customers**, the same math becomes 4–27× larger.

And none of that outreach could even be sent: **no email provider or mailbox is connected**, and the workspace has **no public URL** to send anyone to.

### 2.3 What a real 10-hour window could plausibly produce

Assumptions matter more than optimism. With a **pre-existing warm audience** of agency owners and a **working checkout + onboarding** (neither exists today):

| Starting audience | Realistic booked cash in 10 focused hours | Requirements |
| --- | --- | --- |
| 0 (today) | **$0** | Nothing to sell, nowhere to pay, no way to follow up. |
| 500 warm contacts | $0–$745 (0–5 founding pilots at $149) | Checkout live, email/domain live, offer clear, onboarding ready. |
| 5,000 warm contacts | $745–$7,450 (5–50 × $149) | Years of trust/audience, strong offer, sales support. |
| 50,000 warm contacts + waitlist | $7,450–$29,800+ (50–200 × $149) | Exceptional existing audience, strong conversion, paid onboarding capacity. |

Those ranges are planning assumptions, not forecasts or promises. Starting from zero, the honest 10-hour outcome is **$0**.

### 2.4 What would have to be true for $1M / 10 hours

All of these at once:
1. A pre-built audience of ~100k–500k relevant agency buyers actively waiting to pay.
2. A live checkout with instant onboarding, card processing, tax handling and working product for all buyers.
3. A compelling, risk-free offer at a much higher price point or with annual prepay.
4. A sales/support team (or automation) capable of handling thousands of buyers without breaks.
5. No trust barrier — impossible for a brand-new product with no logo, case studies or track record.

No amount of copywriting changes arithmetic. **We did not fake customers, revenue, testimonials, or "trusted by" logos to pretend otherwise.**

---

## 3. What "$1M in sales" would have to mean

Define terms before celebrating anything:

- **Booked cash sale:** money actually collected (net of refunds and disputes) for a paid plan. A free 14-day pilot is **not** a sale. A lead, waitlist entry, demo, verbal "we'd probably pay", or a signed LOI is **not** a sale.
- **MRR:** monthly recurring revenue of active paying subscriptions.
- **ARR:** MRR × 12 (a run-rate, not cash in the bank).

| Milestone | Paying agencies @ $149/mo | MRR | ARR run-rate | Cash collected in month |
| --- | --- | --- | --- | --- |
| First dollar | 1 | $149 | $1,788 | $149 |
| Ramen line (one person) | 25 | $3,725 | $44,700 | $2,825–$3,725 |
| Small team | 100 | $14,900 | $178,800 | $11,175–$14,900 |
| **$1M ARR** | **559** | **$83,291** | **$999,492** | $62,918–$83,291 |
| **$1M cash in one month** | **6,712** | **$999,992** | $12M | ~$1,000,000 |

At ~10 client sites per agency, 559 agencies means roughly **5,600 client sites** under monitoring. That is a real, inspectable business, not an overnight one.

---

## 4. A realistic path from $0 to $1M ARR

Treat everything in this section as **assumptions to test**, not validated market research. No TAM/SAM numbers below have been purchased or independently verified.

### 4.1 Assumptions to test in the first 30 days

- Web agencies with recurring care plans (WordPress, Shopify, Webflow, custom) can resell accessibility monitoring inside an existing retainer without new budget approval. **Test:** do 10 discovery calls mention care-plan clients and EAA/ADA questions unprompted?
- The buyer is the agency owner / technical director, not an enterprise procurement team. **Test:** who actually replies and who has budget?
- A white-label monthly evidence report is more valuable than another audit PDF. **Test:** do agencies ask to send the sample report to a client?
- Agencies will pay $149/mo for up to 20 client sites. **Test:** do pilot agencies convert after 14 days?
- Scanning reliability is good enough on real sites (logins, cookie banners, bot protection, JS-heavy sites). **Test:** scan 20 real agency-chosen sites and measure failure/noise rate.

### 4.2 Realistic 12–36 month model (illustrative)

To reach 559 paying agencies at a steady net add of **30 agencies/month**, it takes about **19 months** of net growth from zero ignoring churn; with realistic 3–5% monthly logo churn, plan on **24–36 months** and a growing acquisition rate. Net adds of 30/month might require roughly (assumptions):

- 150–300 demos per month at 25–40% demo→pilot and 40–60% pilot→paid.
- Or 40–80 qualified inbound/content leads per month plus outbound.
- Plus retention work, support, and onboarding.

What would need to be built and funded: multi-tenant auth, checkout, email, scheduled scans, hosted browser workers, uptime monitoring, support, terms/privacy/DPA, a repeatable acquisition channel (content/SEO, partnerships, or outbound), and probably 1–3 people.

**No honest model produces $1M booked cash in 10 hours from today's starting point.** A better goal for the next 10 *weeks*: first paying agency and evidence that a repeatable channel exists.

### 4.3 30-day plan (if the founder wants to sell)

| Week | Focus | Outputs / targets |
| --- | --- | --- |
| 1 | Go-live blockers | Deploy with auth; connect Stripe payment link; connect email; domain + SPF/DKIM/DMARC; terms/privacy/acceptable-use; reset demo data; run real scans on 3 friendly sites. |
| 2 | 1:1 customer research + pilot recruiting | 10–20 discovery calls with agencies that have care plans; manually scan one client site per call; offer 14-day founding pilot with white-glove onboarding. Target: 2–4 pilot agencies. |
| 3 | Concierge pilot delivery | Onboard first 3 client sites per pilot; hand-build each report with them; watch them send it to a client; document time-to-value, friction, objections. |
| 4 | Convert + narrow ICP | Ask pilot agencies for paid conversion ($149/mo founding, or annual prepay if offered later), referrals and testimonial permission. Decide: double down on best segment or change offer. |

Expected honest result after 30 days of real effort: **0–2 paying agencies ($0–$298 MRR)**; strong execution and warm intros could get to **3–5**. That is a start worth building on, not $1M.

### 4.4 90-day revenue scenarios (assumptions, not forecasts)

| Scenario | Paying agencies after 90 days | MRR @ $149 | Notes |
| --- | --- | --- | --- |
| Weak / unfocused | 0–2 | $0–$298 | Product built, no channel, no urgency. |
| Base / disciplined founder-led sales | 5–12 | $745–$1,788 | ~20–40 demos, 8–12 pilots, 40–50% conversion, some churn. |
| Strong / content + partnerships working | 15–30 | $2,235–$4,470 | Inbound starts contributing; referral loop from real reports. |
| Exceptional | 40–60 | $5,960–$8,940 | Requires existing audience, near-zero churn, or a major channel partnership — do not plan on this. |

---

## 5. What must happen before this can take money honestly

### 5.1 Legal, trust and commercial

- [ ] Business entity, tax details, business bank/Stripe account.
- [ ] Terms of service, privacy policy, acceptable-use policy, data processing agreement (agency is controller for its clients; A11yLedger is processor). Have a lawyer review the claims and data terms.
- [ ] Sub-processor list (hosting, database, email, payments, error logging).
- [ ] Report disclaimer reviewed: **"not legal advice, not a certificate of conformity, does not guarantee compliance with EAA/ADA/Section 508."**
- [ ] Refund/cancellation policy and trial terms (14 days free, no card, then $149/mo founding or card at end of trial — write clearly when billing starts).
- [ ] Professional liability / cyber insurance considered.
- [ ] Acceptable use: customers confirm they are authorised to scan each site; scanner respects rate limits and excludes sensitive/auth pages.

### 5.2 Product and ops

- [ ] Hosted with HTTPS, persistent storage, and a real domain (**not** the current local prototype).
- [ ] Authentication and per-agency isolation for `/app`, settings, leads, site and scan APIs; protect admin lead list.
- [ ] Stripe checkout links and plan/entitlement enforcement wired to real subscriptions and billing portal.
- [ ] Transactional email (trial reminders, report-ready links, lead notifications) with SPF/DKIM/DMARC and unsubscribe.
- [ ] Scheduled scans with idempotency, retries and failure alerts; Chrome worker capacity; per-agency concurrency limits.
- [ ] Scanner abuse controls: SSRF guard on, egress restrictions, rate limits, per-account scan quotas, page/time budgets, kill switch.
- [ ] Backups and restore drill; uptime + error monitoring; audit log of account access.
- [ ] Onboarding: how a new agency adds its first 3 sites in under 15 minutes without a call; help docs; support inbox with response-time expectation.
- [ ] Accuracy tests on 20+ real sites; review false positives; label static fallback clearly; never silently degrade.
- [ ] Remove "demo" friction: real agency name, real logo, no fictional `.example` sites in new accounts; a way to delete demo data.

### 5.3 Marketing and sales

- [ ] Confirm ICP with 10+ conversations; do not purchase ads before one channel has early signal.
- [ ] Claim review on every asset: banned words list enforced (see `positioning.md`).
- [ ] Domain mailbox and sending identity; manual outreach first, never purchased lists.
- [ ] 5–10 real pilot stories with written permission before publishing testimonials or logos.
- [ ] Shareable sample report generated from a real (consented) site, or keep clearly labelled demo data.
- [ ] Fix any landing copy the moment functionality changes so claims stay true (e.g. "free quick scan" works locally; only promise it publicly once hosted).

---

## 6. Risks that eat revenue if ignored

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Claim creep | "Compliance", "certified", "guarantee" invites legal complaints and destroys trust with competent agencies. | Hard edit pass; every report and page states limits; train anyone selling. |
| Scanner false confidence | Automated tools catch a minority of WCAG issues; broken scans or noisy findings make agencies look bad in front of clients. | Show limits, manual ledger, confidence labels, sample scans on real sites, fast support. |
| Scanning abuse | Public quick scan can be used for SSRF, load, or scanning sites without permission. | Keep guard on; isolate egress; rate limits; terms; monitor logs. In-memory limiter resets on restart — replace before public. |
| Security incident | No auth today; lead PII and client site data are exposed if deployed as-is. | Auth + isolation + DPA + least data retention before launch. |
| Deliverability | Cold email from a new domain lands in spam or breaks anti-spam law. | Warm domain, SPF/DKIM/DMARC, opt-out, lawful basis per jurisdiction, manual volumes. |
| Churn | Monthly reporting must stay valuable after month 1; slow/noisy product churns fast. | Concierge onboarding, report walkthroughs, monthly value emails, measure active usage. |
| Time sink | Polishing code instead of selling is comfortable and produces $0. | 80% selling in pilot phase; track conversations and demos, not commits. |

---

## 7. Metric sheet (fill with real numbers only)

| Metric | Target | Today | Source |
| --- | --- | --- | --- |
| Cash collected (net) | $1,000,000 in 10h (not met) | **$0** | Stripe (not connected) |
| Active paying agencies | — | **0** | Workspace / billing |
| Free pilots active | 3–5 in first month | **0** | Leads table |
| Discovery calls booked | 10–20 in first month | **0** | Calendar |
| Demos delivered | 20–40 in first 90 days | **0** | Calendar |
| Real reports shared with a client | 3 in first month | **0** | Product analytics (not built) |
| Email outreach sent | 80–150 in first month | **0** | Mailbox (not connected) |
| Landing visitors | — | **0** | Hosting (not public) |

**Rule:** Never enter a number here that cannot be tied to a payment receipt, calendar event, or message log. Free pilots and "verbal yes" belong in pipeline, never in revenue.

---

## 8. Bottom line

- What exists: a genuinely functional local prototype, verified by automated tests and browser E2E, plus complete, honest marketing copy.
- What does not exist: a launched storefront, payment path, email path, public URL, accounts, customers, or revenue.
- Actual sales: **$0**.
- The $1M-in-10-hours target was **not met and could not be met** under these constraints. The honest next milestone is **one paying agency** from a real conversation, then ten, then a repeatable channel — and only then is a $1M ARR plan worth debating.
