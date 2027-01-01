# Outreach Sequences

**Status: copy ready, sending NOT connected.** No mailbox, email provider, or public URL is configured. Use these only manually after you have (a) a working public link / hosted demo, (b) a real sending identity with SPF/DKIM/DMARC, and (c) checked the legal rules for your recipients' countries. Never import a purchased list, never fake a prior conversation, never invent customers or results.

Volumes for a new domain: **10–20 manual, deeply personalised emails per day**, not hundreds. The goal of this first motion is **conversations and 3–5 pilot agencies**, not raw send count. If you cannot name a specific reason you are emailing this agency, do not email them.

---

## 1. Before you send: compliance and hygiene

This is a practical checklist, not legal advice. B2B email rules differ by jurisdiction and can be stricter than "it's a business address".

- **GDPR / ePrivacy (EU/UK):** B2B email laws vary by country (e.g. UK PECR generally permits B2B email to corporate subscribers with opt-out; Germany's UWG is stricter). Rely on a documented legitimate-interest basis only where permitted, keep a legitimate-interest record, send relevant business-to-business mail to published role addresses, include identity, physical address and an easy opt-out, honour unsubscribes immediately, keep a suppression list.
- **US CAN-SPAM:** accurate headers/subjects, identify the sender, a valid physical postal address, clear opt-out honoured within 10 business days.
- **Canada CASL:** generally requires consent (express or implied, e.g. existing business relationship or publicly published business address with relevance) and records of consent. Do not send blind to Canadian lists.
- **Australia Spam Act / others:** consent, identity, unsubscribe. Check local rules.
- **Only scrape/collect what is public and business-related:** agency name, public role email, website, public care-plan page. Avoid personal social profiles or sensitive data. Note the source URL for every contact.
- **Scanning prospect sites:** only scan pages you are authorised to test or that are publicly intended for automated access (check the site's robots.txt and terms). If you mention a specific issue from a scan, do it privately and carefully — never publicly shame a named agency or client.
- **Include a real footer** in every email:

  > Sent by [Your name], [Business legal name], [postal address]. You're receiving this because you publish care/maintenance services for client websites and your address was listed on [source]. Not relevant? Reply "stop" or use [unsubscribe mechanism] and I won't contact you again. A11yLedger is not a law firm and does not provide legal advice or compliance certification.

- **Honesty guardrail:** today A11yLedger is a local prototype. If it is not hosted yet, do **not** link to `localhost` or pretend it is live. Instead say plainly: "I'm building A11yLedger, an early prototype, and I'm looking for 3 agencies to shape the first pilot." Do not ask for payment.

---

## 2. Research table (fill 30–50 rows before sending)

| Field | Example (fictional) |
| --- | --- |
| Agency | Northwind Studio |
| Website | northwind.example |
| Country / market | UK / EU clients |
| Platform | WordPress + WooCommerce |
| Care-plan proof | Public "Care Plans" page, from £120/mo |
| Contact name / role | Sam Rivera, Owner |
| Email + source URL | sam@northwind.example — listed on contact page (saved URL) |
| Personal hook (verified) | Says "monthly support & maintenance for WordPress sites" |
| Likely catalyst | Serves EU retail clients; EAA applies since June 2025 |
| Scan worth mentioning? | Not yet — first email is a question, not a critique |
| Date / status | 2027-01-02 — not contacted |

**Segment the first 50:**
1. **A — EU-facing care-plan agencies** (primary; likely to feel EAA/client questions).
2. **B — WordPress/Shopify/Webflow maintenance shops** (volume; retainer proof angle).
3. **C — Accessibility consultants / small audit shops** (partner/white-label angle, not direct competitor).

---

## 3. Sequence A — EU-facing care-plan agencies (4 emails + optional value follow-up)

Tone: peer, curious, zero fear-mongering. Send max one email every 3–4 business days, and only in a weekday window (not 3am). Stop instantly on any negative reply or unsubscribe.

### A1 (Day 0) — Question + concrete small ask

**Subject options:** `Accessibility evidence for your care plans?` · `A question about [Agency]'s maintenance plans` · `[Client name]?`-free; keep honest.

> Hi {FirstName},
>
> I saw {Agency} offers {specific care plan / maintenance service} for {platform or client type} sites — I'm guessing clients occasionally ask what's included when it comes to accessibility.
>
> I'm building **A11yLedger**: it scans a client site after each update, flags accessibility regressions compared to the last scan, keeps a short manual QA checklist, and turns it into a white-label evidence report. It's early, and I'm looking for 3–5 agencies to try it on a couple of client sites and tell me if it's useful.
>
> Would you be open to a 10-minute call where I run a free baseline scan on one of your client sites and send you the report to keep? No compliance claims and no card — just an honest look.
>
> — {Your name}, founder, A11yLedger  
> {footer: address, source, unsubscribe}

**Notes:** If you name the specific care plan, use their language from their site. Do not say you scanned anything yet. Do not claim they are "at risk".

### A2 (Day 3) — Useful specifics, one example

**Subject:** `Re: {original subject}` (only as a true reply in same thread) or `What the evidence report actually shows`

> Hi {FirstName},
>
> One thing I didn't explain well in my first note: the report isn't a "compliance certificate" — I don't believe in those from automated tools. It shows the automated findings (WCAG 2.0/2.1/2.2 A/AA checks via axe-core in headless Chrome), what changed since the previous scan, the fixes triaged so far, and the manual checks your team recorded. The limits are printed in the report too.
>
> A typical monthly client update would show: 2 new regressions after a plugin update, 3 issues fixed, 4 accepted risks with notes, and which of the 10 manual checks were done.
>
> If that would be useful in your care-plan reports, I can walk through a real sample on a short call next week — or send the demo link if you'd rather look alone.
>
> — {Your name}

### A3 (Day 7) — Pilot offer, low friction, clear terms

**Subject:** `A 14-day pilot on 3 client sites?`

> Hi {FirstName},
>
> Quick offer in case this is useful: I'll set up a free 14-day founding pilot for {Agency} on up to three client sites. I'll run baselines and one rescan with you, show your team the triage and manual QA flow, and you'll get a branded report you can actually send to a client.
>
> No card, no lock-in. It's early software, so I'm doing the onboarding personally, and I'll be honest about where it falls short. If it's valuable after two weeks, the founding rate is $149/month for up to 20 client sites; if billing isn't live yet, I won't ask you for money — I'll just ask for your candid feedback and keep the rate for you.
>
> Worth a 15-minute call?
>
> — {Your name}

### A4 (Day 11) — Polite close the loop

**Subject:** `Closing the loop`

> Hi {FirstName},
>
> I never heard back, which is completely fine — inboxes are brutal. I'll stop here unless something changes on your side.
>
> If accessibility evidence comes up for a client care plan later, reply "pilot" and I'll send the sample report and details. Either way, I hope the next release is a smooth one.
>
> — {Your name}

*(If they reply negatively: thank them, confirm no further contact, add to suppression list immediately. No "last try" after an opt-out.)*

### A5 (only if no reply and still relevant, Day 18+) — Useful artifact, no ask

**Subject:** `No ask — a 10-point manual QA checklist for care plans`

> Hi {FirstName},
>
> No pitch this time — I'm sending the 10 manual checks we put in every A11yLedger report, because they're useful even if you never try the product: keyboard-only walkthrough, visible focus and order, screen reader spot check, 200%/400% zoom and reflow, text spacing overrides, motion/animation, form errors and instructions, non-colour contrast cues beyond automated checks, consistent help, target sizes/marketing copy clarity.
>
> If it's helpful, it's yours to use in your care plans. If you'd like to see how it fits with automated monitoring, the demo is here: {link — only if live}. Either way, don't feel obliged to reply.
>
> — {Your name}

---

## 4. Sequence B — WordPress / Shopify / Webflow maintenance shops

Angle: post-update regression and retainer proof. Shorter, tactical, no policy talk unless they serve EU/US regulated clients.

### B1 (Day 0) — Hook on updates breaking things

**Subject:** `After the next plugin update: accessibility regressions`

> Hi {FirstName},
>
> {Agency} handles ongoing maintenance for {number or "a handful of"} {WordPress/Shopify/Webflow} sites, so you'll know the feeling: a theme or plugin update lands, the site looks fine, and something subtle breaks for keyboard or screen-reader users.
>
> I built a prototype called **A11yLedger** that scans a client site, compares findings with the previous scan, and produces a branded evidence report for the client — automated checks plus a manual QA ledger. Early demo, honest limitations included, no "instant compliance" nonsense.
>
> Would a free scan of one client site before/after a planned update be useful? I'd send you the report either way.
>
> — {Your name}  
> {footer}

### B2 (Day 4) — Show the workflow in 3 bullets

**Subject:** `Scan → diff → branded report`

> Hi {FirstName},
>
> Brief version of how it works for a maintenance shop:
>
> 1. Add each client site (baseline scan, up to 10 pages on the founding plan; 5 on Studio).
> 2. After a release or plugin update, rescan. New regressions rise to the top; resolved ones are marked automatically.
> 3. Generate a report with your agency name and colours; share the link or print to PDF for the monthly update.
>
> 10-minute screen share? I'll use sample data, not your clients, unless you'd rather see one of yours.
>
> — {Your name}

### B3 (Day 8) — Founding pilot terms

**Subject:** `Free 14-day pilot on 3 client sites`

> Hi {FirstName},
>
> If you'd like to try {Agency} as one of 3–5 founding pilot agencies: free for 14 days on three client sites, I do the setup with you, no card. You'll see whether it saves reporting time and whether you'd put your name on the report. Founding rate after that is $149/month for 20 sites (Studio is $79/month for 5).
>
> Hmm — worth a look, or wrong time of year? Either answer helps me.
>
> — {Your name}

### B4 (Day 12) — Break-up

**Subject:** `Should I close this file?`

> Hi {FirstName},
>
> I'll assume it's not a priority right now and stop emailing. If you want the sample report or a free scan later, just reply "send it" and I'll pick it back up.
>
> — {Your name}

---

## 5. Sequence C — Accessibility consultants / audit shops (partner / white-label)

Do not pretend A11yLedger replaces their expertise. Lead with respect for their audit work.

### C1 (Day 0)

**Subject:** `White-label monitoring between accessibility audits?`

> Hi {FirstName},
>
> I've been following {Consultancy}'s work on {specific public thing: an article, talk, service — verified}. I'm building **A11yLedger**, a prototype that keeps accessibility monitoring and evidence reporting running between deeper audits: scheduled-by-hand rescans, regression diffs, a 10-point manual QA ledger, and agency-branded reports with explicit limits and a non-certification notice.
>
> The idea is to support auditors/consultants, not replace them: you keep the audit and judgement, while the monthly monitoring admin runs in the background under your brand.
>
> Would you be open to a short call to see if it complements how you work with retained clients — or tell me why it wouldn't?
>
> — {Your name}  
> {footer}

### C2 (Day 4)

> Hi {FirstName},
>
> One more angle: your retained clients get steady proof between audits, and you get a clean record of what changed so the next audit starts from evidence instead of a blank page. Reports carry the partner's branding and always state the automation's limits.
>
> I'm looking for 2–3 consultants to try it on one retained client for 14 days, free, with white-glove setup. If it's not right for your practice, I'd still value the reasons.
>
> — {Your name}

### C3 (Day 9)

> Hi {FirstName},
>
> Should I close this loop? If ongoing monitoring isn't something you want to offer directly, could you think of one agency or consultant who might test a prototype like this? Either reply is useful.
>
> — {Your name}

---

## 6. LinkedIn / short DM sequence (only where DMs are welcome)

Keep it human, no pitch-slapping, and do not claim to have reviewed their work in depth.

**Touch 1 — connection note (≤ 250 characters):**
> Hi {FirstName} — I work on A11yLedger, an early-stage tool for agencies that want to show accessibility work over time (diffs + white-label evidence reports). Would be glad to connect and learn how {Agency} handles care-plan reporting.

**Touch 2 — after connection accepted, 2+ days later:**
> Thanks for connecting, {FirstName}. Quick question, no pitch: when {Agency} sends monthly maintenance reports, does accessibility currently appear as a line item? I'm trying to learn how care-plan teams actually package it.

**Touch 3 — only if they reply with interest:**
> That's helpful, thank you. If you're open to it, I'd be glad to show you a 10-minute prototype walkthrough and a sample report. No compliance claims — it's evidence of the work, with limits stated. Would a short call next week work?

---

## 7. Subject line bank (honest only)

- Accessibility evidence for your care plans?
- After the next plugin update…
- A question about [Agency]'s maintenance plans
- Free baseline scan + sample report for one client site
- What changed since the last client site update?
- White-label accessibility monitoring between audits?
- Closing the loop
- No ask — a 10-point manual QA checklist for care plans

Never use: "Re:" on a first email, "Fwd:", fake calendar invites, "Your client is non-compliant", "urgent", "final warning", invented case studies, fake mutual contacts, or claims that a legal deadline requires them to buy.

---

## 8. Reply handling quick reference

| Reply | What to do | Suggested reply (short) |
| --- | --- | --- |
| "Not interested / stop" | Suppress immediately; confirm once; never follow up. | "Understood — I've removed you from my list. Take care." |
| "What does it cost?" | Be precise, note billing status honestly. | "Founding Agency is $149/month for up to 20 client sites (Studio $79/mo for 5), 14 days free to start with no card. Billing isn't switched on yet, so the pilot is genuinely free while I onboard the first agencies — I'll be clear when that changes." |
| "Is this compliant with EAA/ADA?" | Do not answer as legal advice; explain evidence vs certification. | "I can't tell you a site is compliant — that needs legal advice and human testing. A11yLedger gives you evidence of checks done, changes over time and manual QA notes, with the limits stated in the report. Many agencies use it to answer 'what are we doing about accessibility?' without overclaiming." |
| "Send info" | Send sample report link (only if live) + 3 bullets + one clear next step. | "Here's the sample report: {link}. It's from fictional demo data, clearly labelled. If it's useful, reply with one client URL and I'll run a free scan and send you the report — no card, no call needed." |
| "Too busy / later" | Accept, ask for a better date or close politely. | "No problem — when's typically quieter? I can follow up in {month}. Or I can send one short email with a sample report you can read whenever." |
| "We already have an overlay" | Don't attack; differentiate with evidence. | "Fair enough. Overlays and a monitoring workflow do different things — we don't change the site or claim compliance. If you ever want to show real underlying fixes and manual checks, I'd be glad to give you a look. If not, no hard feelings." |
| "We use axe/WAVE already" | Position as portfolio/evidence layer. | "Great — keep using them for spot checks. A11yLedger adds portfolio tracking, diffs over time, a manual ledger and a branded report. Happy to show the difference in 10 minutes." |
| Auto-reply / vacation | Pause sequence; resume 2–3 days after their return date, once. | No reply needed. |
| No reply after sequence | Stop; mark closed-no-response. | No further email unless they re-engage. |

---

## 9. Tracking and iteration

Log every contact in a simple sheet (the app's `leads` table is not an outreach CRM):

| Field | Why |
| --- | --- |
| Agency, contact, segment, country, source URL, date | Compliance + segmentation |
| Email touch count + dates, replied?, outcome | Know when to stop |
| Discovery call date, pilot start, sites added | Measure real activation |
| Report shared with client? (Y/N) | Leading indicator of value |
| Paid? (Y/N, MRR, date) | The only true sale |
| Unsubscribe/suppress | Legal hygiene |

**First 100-contact review** (do not skip):
- Which segment replies most? Which objection dominates?
- How many agree to a demo after 3 touches?
- Do pilots actually scan a real client site within 48 hours?
- Do they share a report with a client within 14 days?

**Stop/change rules:** If 100 researched contacts produce **0–1 replies offering a call**, change the segment or offer before sending 500 more. If pilots love the scan but never send the report to clients, the report is not the wedge — interview them and reposition. If everyone only cares about a legal "pass" badge, this ICP may not be willing to pay for honest evidence — a hard but important finding.

**Never** publish reply rates or testimonials from these emails without explicit permission. Never invent them in the meantime.
