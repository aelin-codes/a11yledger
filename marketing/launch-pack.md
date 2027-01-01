# A11yLedger — Launch Pack

**Status:** ready-to-use copy and launch plan for a **local prototype**. Public launch has **not** happened. No accounts, payment links, email provider, or hosted URL are connected. Actual sales: **$0** (see `REVENUE_REALITY.md`).

Use placeholders like `{PUBLIC_URL}` only after a real URL exists and has been checked in an incognito window. Never publish a `localhost` link, a fake checkout, or a testimonial that does not exist.

---

## 1. Asset map

| Asset | Location | State |
| --- | --- | --- |
| Landing page (copy, pricing, FAQ, quick scan, lead form) | `public/landing.js`, `/` | Working locally |
| Demo workspace (4 fictional clients, manual QA, history, reports) | `/app` | Working locally |
| Sample report (frozen, demo data) | `/r/preview` | Working locally |
| White-label branding (agency name, email, accent) | Settings in `/app/settings` | Working locally |
| Screenshots for social/landing | `data/screenshots/` (`landing-desktop.png`, `client-*.png`, `report-full.png`, `e2e-report-full.png`, etc.) | Generated from local app; fictional data only |
| Positioning, ICP, objections, voice | `marketing/positioning.md` | Ready |
| Outreach sequences | `marketing/outreach-sequences.md` | Ready copy; sending not connected |
| Content calendar | `marketing/content-calendar.md` | Plan only; nothing scheduled/posted |
| Revenue math + reality | `marketing/REVENUE_REALITY.md` | Source of truth for honest claims |
| Product docs | `README.md` | Ready |
| Tests | `npm test`, `npm run smoke`, `npm run e2e`, `npm run visual` | Passing (11 tests, 78 browser E2E checks) |

**Screenshot honesty:** every screenshot comes from the seeded demo workspace or isolated E2E fixture. Captions must say "demo data" or "fictional sample clients". Do not crop them to imply real customers.

---

## 2. Launch gate — do these before any public post

Do **not** announce "now live" until every box is true. A soft "building in public / looking for pilot agencies" post is allowed earlier, if it clearly says it is an early prototype and has no broken link.

### Must-have before asking anyone for a signup or money
- [ ] Hosted HTTPS URL with persistent storage; `/`, `/app`, `/r/preview` load correctly on desktop and mobile.
- [ ] **Authentication** on the workspace/settings APIs; demo workspace clearly separated or reset-safe; lead list protected.
- [ ] **Stripe checkout** (or payment links) wired for Studio and Founding Agency, with trial terms written accurately. Pricing buttons must do what the copy says.
- [ ] **Email** working from your domain (SPF/DKIM/DMARC pass) and a real reply-to inbox monitored daily.
- [ ] Legal pages live: Terms, Privacy, DPA/sub-processors, acceptable-use (authorisation to scan client sites). Claims reviewed against the banned-words list.
- [ ] Remove/repair **unbuilt promises** on the landing page: "Scheduled scans & API access" on Network; "Priority email support" only if you will answer within a stated time. Fix or clearly label as roadmap.
- [ ] Real agency name/logo in new workspaces; demo data does not leak into a real customer's account; ability to delete sites/reports/account data.
- [ ] Backup/restore tested; scan timeouts and per-IP/global quotas in place; scanner egress restricted; `ALLOW_PRIVATE_SCANS` and `QUICK_SCAN_LIMIT=0` **not** set in production.
- [ ] Support process: one inbox, 1-business-day reply target, onboarding checklist.

### Must-have before asking for a paid subscription
- [ ] All of the above, plus pricing clearly states what is included, what is not (certification/legal advice), trial-to-paid terms, cancellation/refund policy, taxes handled by Stripe Tax or manually.
- [ ] Billing entitlement actually matches plan limits and can be changed/cancelled by the customer.
- [ ] At least 3 pilot agencies have used it on real client sites and given feedback; at least 1 has sent a report to a client (or you understand why not).

### Today's honest state
- Hosted URL: ❌
- Auth: ❌
- Stripe: ❌
- Email: ❌
- Legal pages: ❌ (marked "demo workspace / prototype" in product)
- Real pilots: ❌ (0)
- **Therefore: paid public launch is blocked.** Soft launch / research conversations can proceed once a safe demo is hosted.

---

## 3. Offer and message for the first cohort

**Founding pilot (first 5 agencies):**
- 14 days free on up to **3 client sites**, no card.
- White-glove onboarding: you send the 3 URLs, we run baselines and a walkthrough call.
- The agency gets a branded report it can send to a client.
- No obligation to continue; feedback interview requested either way.
- After the pilot: Founding Agency $149/mo (up to 20 sites, 10 pages/scan), or Studio $79/mo (5 sites, 5 pages/scan) — **only charge once billing is live**.

**What we say we are:** automated accessibility monitoring, regression diffs, a manual QA ledger and white-label evidence reports for web agencies.

**What we refuse to say:** "compliant", "certified", "EAA-approved", "guaranteed", "catches everything", "replaces an auditor", "scheduled monitoring" (until built).

**Core proof line:** "Shows what changed, what was fixed, what's still open — and what automation can't see."

---

## 4. Launch posts (use only when gate above is met)

### 4.1 Founder launch post — LinkedIn (long form)

> **I built an accessibility tool that refuses to promise compliance. Here's why.**
>
> Agencies keep asking me a version of the same question: "A client wants to know we're doing accessibility work on their care plan. What do we send them?"
>
> Today the options are: an expensive audit that goes stale at the next plugin update, a screenshot spreadsheet nobody wants to maintain, or an overlay widget with a promise nobody technical believes.
>
> I've spent the last while building **A11yLedger** — a different shape of tool for agency care plans:
>
> • **Baseline each client site** — headless Chrome + axe-core, up to 10 pages per site.
> • **Rescan after releases** — see new regressions, resolved issues and persistent issues, with a score delta over time.
> • **Triage and record** — accepted risk with notes, false positives, fixes. A 10-point manual QA ledger covers keyboard, focus, screen reader, zoom, motion and more that automation misses.
> • **Generate a white-label report** — your agency name, colour and contact; summary, changes, priority fixes, findings register, manual evidence, method and limitations, homepage capture. Share a link or print to PDF.
>
> Deliberately built into every report:
> – It is **not** a certificate of conformity or legal advice.
> – axe-core finds a meaningful share of issues, not all of them (Deque, its maker, cites roughly 57% on average). Meaningful alt text, focus order, screen-reader output and cognitive load need humans. Reports say so.
> – No overlay magic. No "one-line compliance".
>
> It's an early prototype, built and tested end to end (78 browser checks in an isolated end-to-end run). I'm looking for **3–5 agencies with care plans** to try a free 14-day pilot on three client sites, with me doing the setup. You'll get a report you can send to a real client. If it's not useful, I want to know why.
>
> Demo and sample report: {PUBLIC_URL}/app and {PUBLIC_URL}/r/preview (sample data is fictional and labelled).
> Or comment "pilot" / DM me and I'll send the details.
>
> #accessibility #webdesign #wordpress #digitalagencies #EAA

**Don't:** say "we're live on Product Hunt", add fake "trusted by", or imply paying customers.

### 4.2 Founder launch post — short form (LinkedIn / Mastodon / Bluesky / Threads)

> Built a prototype called A11yLedger for web agencies with care plans: browser scans of client sites, accessibility regressions compared scan-to-scan, a 10-point manual QA ledger, and white-label evidence reports with the limits spelled out.
>
> No overlay. No "instant compliance" claim. An audit snapshot goes stale; a retainer needs evidence over time.
>
> Looking for 3–5 agencies to try a free 14-day pilot on three client sites. Demo: {PUBLIC_URL}/app · sample report: {PUBLIC_URL}/r/preview
>
> (Demo data is fictional. Early prototype.)

### 4.3 X / Twitter thread (7 posts)

1. An accessibility audit is a snapshot. A care plan is ongoing. I built A11yLedger so agencies can show the difference: scan → diff → manual checks → white-label report. Early prototype, looking for 3 pilot agencies. {LINK}
2. Every scan is compared to the last: new regressions, resolved, persistent, score delta. If a plugin update breaks something, you see it before a client does.
3. Automated checks are useful and incomplete. axe-core (Deque) cites ~57% average detection. So A11yLedger has a 10-point manual QA ledger: keyboard, focus, screen reader, zoom/reflow, text spacing, motion, forms… Reports say what automation can't cover.
4. The report is yours: agency name, accent colour, contact. Five-number cover, change grid, priority fixes, findings register, manual evidence, activity, limitations. Print to PDF or share a private link.
5. What it isn't: an overlay, a "one-click compliance" fix, a certificate, or legal advice. If a vendor promises those, run.
6. Pricing, when billing is switched on: $79/mo for 5 sites, $149/mo founding for 20. Pilot first: 14 days free, 3 sites, no card, hands-on setup. Billing isn't live yet, so today it's just free pilots and feedback.
7. Try the demo or sample report: {PUBLIC_URL}/app · {PUBLIC_URL}/r/preview. Or reply "pilot" and I'll reach out. Fictional demo data, clearly labelled. Feedback very welcome — especially "I wouldn't use this because…"

### 4.4 Show HN draft (read HN rules first; Show HN needs a real URL/demo)

**Title:** Show HN: A11yLedger – accessibility regression diffs and evidence reports

> Hi HN — I built A11yLedger, an early prototype for web agencies that maintain client sites on care plans. It scans a site in headless Chrome with axe-core, compares each scan to the previous one, and produces a white-label evidence report including a manual QA ledger.
>
> Things I deliberately did differently:
> – It doesn't claim compliance. Scores are weighted issue density, not percentages, and every report states that automated checks are incomplete (axe-core vendor cites ~57% average coverage) and that the report is not legal advice.
> – Findings are keyed by rule|page|selector so diffs survive rescanning; resolved issues reopen if they reappear.
> – Reports are frozen snapshots; the manual checklist exists because automation can't judge focus order, meaningful alt text, or screen reader output.
>
> Stack: Node 24, node:sqlite, zero web framework, vanilla JS ES modules, playwright-core + system Chrome + axe-core + cheerio.
>
> Early prototype caveats: single workspace, no auth, no billing, scans run on click (no scheduler). It is seeking feedback on the workflow, not signups. Demo: {LINK} (fictional data). Source: {REPO_LINK}.
>
> I'd value blunt feedback from anyone who has sent accessibility reports to clients: is a regression + manual-ledger report something you'd actually use?

*(Only post if a public URL and public repo exist. If no public repo, omit that line and say so rather than linking a 404.)*

### 4.5 Indie Hackers / community "building in public" post

**Title:** Building an honest accessibility monitoring tool for agencies — no overlays, no compliance promises

> I'm building A11yLedger: scans client sites with Chrome + axe-core, diffs findings between scans, keeps a manual QA checklist, generates white-label evidence reports for agencies.
> What's done: working local prototype (landing, demo workspace, scans, diffs, triage, reports, print), 78 browser E2E checks, sample report.
> What's not done: hosted, auth, payments, email, scheduling. Revenue: $0. Looking for 3–5 agencies to shape the pilot; would love feedback on positioning and the report itself. {LINK if real}
> I'll share numbers (including zeros) as I go.

### 4.6 Community posting rules (important)

- **Reddit** (r/web_design, r/agency, r/WordPress, r/accessibility): most subs restrict promotion. Read rules, participate first, ask mods, or stick to weekly promo threads. Never drop links disguised as questions.
- **Hacker News:** Show HN must be the product/demo itself; no landing-page-only submissions; be present in comments and transparent about being the builder. Don't ask for upvotes anywhere.
- **Slack/Discord communities:** no cold link drops in general channels; use designated #promo or ask moderators. Build rapport first.
- **LinkedIn/Facebook groups:** check group rules; value-first posts (e.g. the manual QA checklist) perform better than launch links.
- **Product Hunt:** wait until hosted, auth, checkout and 3 real testimonials exist. Launching an unhosted prototype gets a one-shot launch wasted.

---

## 5. 10-minute demo script (screen share)

Goal: get agreement to a free pilot (or clear disqualification). Do not narrate every button.

1. **Frame (1 min):** "Most agencies can't prove what accessibility work is happening on a care plan. I'll show you the workflow: baseline, rescan after an update, triage, add manual checks, generate a branded report. Stop me with questions. Everything here is fictional demo data."
2. **Portfolio overview (1 min):** Show 4 sites, average score, open criticals, regressions, manual QA progress. "This is your Monday morning view: which accounts are moving, which need hours."
3. **Open Harbor & Pine → Findings (2 min):** Show new/resolved/persistent filters. Open the drawer: copy evidence, fix guidance, accept risk with a note. Emphasise score is issue density, not compliance.
4. **Rescan if live demo available (2 min):** Use a pre-scanned fixture or reseed a demo; show a new regression and score delta. If live scanning in a call is risky (slow), keep screenshots/video ready and be honest about scan time. Alternatively run Quick scan on a neutral demo site before the call.
5. **Manual QA (1 min):** Show 10 checks; mark one pass / one issue found with note. "This is what automation can't do — and the client report shows it next to findings so nobody mistakes a clean scan for complete coverage."
6. **Generate report (2 min):** Click New report → branded client report. Cover metrics, change grid, priority fixes, register, manual ledger, limitations, screenshot, print. Copy link. "Your name, your colour, frozen snapshot."
7. **Ask (1 min):** "If we baselined three of your client sites this week, would a report like that go to a client or stay internal? What would need to be different for you to use it?" Then propose pilot: 14 days, 3 sites, no card, 20-minute onboarding.

**Demo failure backup:** If Chrome scan stalls, say so plainly, show seeded demo/static screenshots and follow up with a recorded 3-minute walkthrough. Never claim a failed live scan worked.

---

## 6. 15-minute discovery call structure (before demo)

1. (2 min) Their role, agency size, platforms, number of care-plan clients.
2. (3 min) "Walk me through the last monthly report to a care-plan client. What's in it? How long did it take?"
3. (3 min) "Has a client asked about accessibility or EAA/ADA? What did you send? What worried you about answering?"
4. (2 min) "Who does accessibility work today — your team, a contractor, an overlay? What do you think of it?"
5. (3 min) "If you could show a monthly evidence report with regressions and manual checks, whose client would you send it to first? What would make it a no-brainer for the agency?"
6. (2 min) Book demo + ask permission to scan one specific client site (confirm authorization).

**Disqualify quickly if:** no recurring client sites, all content behind login, wants a legal indemnity/certificate, expects overlay-style "compliance for a widget", or is a purchased-list lead with no fit. Bad pilots waste the scarce 14 days.

---

## 7. Pilot onboarding checklist (concierge)

**Before day 1**
- [ ] Confirm agency has authority to scan the three client sites; record it in writing (reply is enough for pilot).
- [ ] Collect 3 URLs, client names (optional), and preferred accent colour/contact email.
- [ ] Create agency workspace (manually today; there is no signup), set branding.
- [ ] Add sites; run baselines; check for scan failures/noise; run again if needed.

**Day 1 — kickoff (20–30 min)**
- [ ] Walk through overview + first client; agree what "useful" would look like.
- [ ] Agree on one upcoming client release/update to rescan.
- [ ] Show manual QA; ask them to complete two checks with the account manager (so the ledger is not empty).
- [ ] Generate first branded report; ask: "Would you send this to {client}? What's missing or embarrassing?"

**Days 2–10**
- [ ] Rescan after their next change; send the diff summary and updated report within 24h.
- [ ] Collect friction log: false positives, confusing labels, missing fields, report wording.
- [ ] Check if they actually shared a report with a client. If not, ask why.

**Day 14 — conversion/feedback call**
- [ ] Review score change, issues fixed, manual checks done, time saved.
- [ ] Ask for testimonial permission (specific, written opt-in) and referral to one peer agency.
- [ ] Only if billing is live: offer founding plan ($149/mo) or Studio ($79/mo) based on needs. If billing is not live: be transparent, do not charge, ask if they'd continue in a design-partner relationship when it launches.
- [ ] Log outcome honestly: paid, pilot-not-converted, or lost.

---

## 8. Launch-day / 10-hour execution plan (once legitimate)

Use this to maximize **real conversations**, not to pretend $1M is achievable.

| Hour | Action | Realistic output |
| --- | --- | --- |
| 0 | Verify hosted app, checkout in test mode + live, email, legal pages, demo data reset. | Launch gate signed off or launch delayed (honest). |
| 1 | Publish founder LinkedIn post + short social posts; personal email to 20 warm agency contacts (not a blast). | 20 warm messages, 1–3 replies. |
| 2 | Send Sequence A/B manual outreach to 20–30 well-researched agencies. | 2–4 opens/replies at best; most same-day response unlikely. |
| 3 | Post valuable artifact (manual QA checklist / "what changed after a plugin update" teardown using neutral demo). Host in community where allowed. | Traffic + comments. |
| 4 | Live walkthrough / office hours (optional video link); reply to every comment/message. | 1–2 demos booked. |
| 5 | Follow up with warm leads; run on-the-spot quick scans for people who ask. | 1–2 pilot starts if hosted & safe. |
| 6 | Post in one or two communities where mods allow; engage genuinely in others' threads. | Sporadic visits. |
| 7 | DM 15–20 engaged contacts (not cold DMs) with the report sample. | Low single-digit replies. |
| 8 | Deliver impromptu onboarding to any pilot who says yes. | 0–2 pilots active. |
| 9 | Update metrics sheet with only real numbers; log every pilot/lead source. | Clear picture of what worked. |
| 10 | Write honest recap: cash collected, pilots started, demos, feedback, next 7 days. | Usually **$0 cash**, 0–3 pilots started. |

**What $0 day-one looks like is not failure of the build — it is the starting point of a real business.** Sending the recap with zeros is better than inventing traction.

---

## 9. Metrics and decision gates

Track daily (source-verifiable only):
- Cash collected (net) · active paying agencies · active pilots · demos delivered · discovery calls · outreach sent/replies · reports generated · reports actually shared with a client · client URLs scanned · scan failure rate.

**Gates**
- **Gate 1 (after 15 calendar days):** ≥ 3 pilot agencies onboarded with real sites? If no → offer/ICP/channel problem, not feature problem.
- **Gate 2 (after pilot #1 ends):** did the agency send a report to a real client? If no → report value or trust gap; interview and fix before charging.
- **Gate 3 (after 5 completed pilots):** do ≥ 2 pay $149 (when billing live)? If no → pricing/segment problem. Do not raise prices or add features blindly.
- **Gate 4:** one acquisition channel produces ≥ 3 qualified conversations/week for 3 consecutive weeks. Then scale that channel, not five.

---

## 10. What not to do (learned from a thousand launch mistakes)

- Don't launch "on Product Hunt" with a local build and no URL.
- Don't buy ads to a prototype with no checkout.
- Don't mass-DM or mass-email from a brand-new domain.
- Don't cite fictional demo client names (Harbor & Pine, Vela, Cedar, Lumen) as customers.
- Don't publish internal E2E test counts as if they were testimonials or market proof.
- Don't claim "scheduled monitoring", "PCI/SOC 2", "GDPR certified", or "AI compliance" — none exist.
- Don't call a free pilot a sale.
- Don't hide the limits section on the report when showing it to prospects; that section is the differentiator.
- Don't ask for a credit card before billing is genuinely wired and refundable.
