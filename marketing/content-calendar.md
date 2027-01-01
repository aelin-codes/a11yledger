# Content Calendar & Post Library

**Status: plan only.** No social accounts, scheduler, email list, or hosted blog are connected. Nothing below has been published. Dates assume a **4-week window starting after the launch gate** in `launch-pack.md` is met (hosted URL + safe demo; links below use `{PUBLIC_URL}`). Do not post broken links or claim live functionality that is not live.

**Goal:** become the calm, honest voice on *proving accessibility work over time* for web agencies. Traffic and followers are vanity; **qualified conversations and pilot agencies** are the target.

---

## 1. Cadence at a glance

| Channel | Frequency | Format | Primary job |
| --- | --- | --- | --- |
| LinkedIn (founder) | 3–4×/week | Plain-text posts, 1 carousel/document, 1 screen recording | Reach agency owners/technical directors; start conversations |
| X / Bluesky / Threads | 3×/week | Short threads, one-liners, visual | Build in public, connect with a11y/indie community |
| Blog / SEO (own site) | 1×/week | 900–1,500-word practical article | Capture "accessibility report template", "regression testing" searches |
| Email newsletter | 1×/week (once list exists) | Short note + 1 useful checklist/template | Nurture leads toward a pilot |
| Communities (select) | 2×/week | Value answers, no links unless allowed | Learn from practitioners, earn trust |
| Short video | 1–2×/week | 60–120s screen capture of report/diff | Make the product concrete |

**Rule of thirds:** 1/3 useful even if they never buy (templates, checklists), 1/3 point of view (overlays, compliance claims, scoring), 1/3 product/build proof (demos, honest build log). Never more than 1 in 5 posts is a direct pitch.

---

## 2. Four-week calendar

### Week 1 — "The work needs proof"

| Day | Channel | Format | Working title / hook | Notes & CTA |
| --- | --- | --- | --- | --- |
| Mon | LinkedIn | Text + checklist image | **10 things an automated accessibility scan can't tell you** | Value-first. End with "Want the 10-point manual QA checklist as a one-page doc? Comment 'checklist'." No link needed. |
| Tue | X/Bluesky | 5-post thread | **A plugin update looked fine... until we rescanned** (use demo data, label it) | Show a new/resolved snapshot from the fixture/demo. CTA: sample report `{PUBLIC_URL}/r/preview`. |
| Wed | Blog | Article (1,100 words) | **What to send a care-plan client every month: an accessibility evidence report (with template)** | SEO target: "accessibility report template". CTA: sample report + manual checklist. |
| Thu | LinkedIn | Text | **Our score is not a compliance percentage. Here's why that matters** | Explain issue-density 0–100 and why direction over time is the signal. |
| Fri | LinkedIn + newsletter | Short script | **How to answer "Are we compliant with the EAA?" without lying or overpromising** | 3-sentence client-safe reply + disclaimer "not legal advice; verify scope by member state". |

### Week 2 — "Between the audits"

| Day | Channel | Format | Working title / hook | Notes & CTA |
| --- | --- | --- | --- | --- |
| Mon | LinkedIn | Document / carousel (6 slides) | **EAA in practice since 28 June 2025: 5 questions agencies are hearing from clients** | Facts with caveats (scope/exemptions vary; not legal advice). Ask: "What are your clients asking?" |
| Tue | X/Bluesky | 60–90s screen video | **Scan → diff → white-label report in 60 seconds** | Screen recording of demo workspace; fictional data; captions. |
| Wed | LinkedIn | Text | **Overlay or evidence? What actually changes when you fix the site** | Criticise category, not named vendors. No compliance guarantees. |
| Thu | X/Bluesky | Thread | **The 10-point manual QA ledger (one post per check? 5 posts with 2 each)** | Pure usefulness; no pitch until final post. |
| Fri | Blog | Article (1,200 words) | **What belongs in a monthly accessibility client report — and what should never be in it** | SEO target: "accessibility client report". Include report anatomy + banned claims. |

### Week 3 — "Inside the workflow"

| Day | Channel | Format | Working title / hook | Notes & CTA |
| --- | --- | --- | --- | --- |
| Mon | LinkedIn | Build log (text + 2 screenshots) | **I built an accessibility tool that refuses to claim compliance. What's done, what's not, and why revenue is $0** | Use real numbers only: 4 fictional demo clients, working local prototype, no checkout/email yet, revenue $0. Link only if hosted; otherwise "DM me for a walkthrough". |
| Tue | Blog / repurpose to LinkedIn | 30-minute checklist | **Accessibility regression checklist after a WordPress, Shopify or Webflow update** | Practical: theme, plugins, forms, modals, navigation, focus, alt text regressions + rescan. |
| Wed | LinkedIn | Text + diagram | **The 30-minute monthly accessibility workflow we designed for agencies** | Add site → scan → triage → manual QA (two checks/week) → generate report → send. CTA: pilot offer (if gate met). |
| Thu | Community (Reddit/Slack where allowed) + LinkedIn | Plain checklist | **Free 10-point manual QA checklist for care plans (no signup)** | Post full text directly; no email gate. Invite feedback. |
| Fri | Blog | Article (1,000 words) | **How to price accessibility inside an existing care plan (3 models)** | Models: included value-add, add-on line item, separate audit+monitoring tier; reference $79/$149 as example, not "guaranteed profit". |

### Week 4 — "Questions and proof"

| Day | Channel | Format | Working title / hook | Notes & CTA |
| --- | --- | --- | --- | --- |
| Mon | LinkedIn | Text | **"We already use free axe DevTools/WAVE" — good. Here's the part they don't do** | Respect free tools; explain portfolio, diffs, manual ledger, client report. |
| Tue | X/Bluesky | Thread | **What's in every report we generate — and what's never in it** | 7-post thread; "not a certificate", "no overlay", "limits on page 1". |
| Wed | LinkedIn | Demo walkthrough (fictional) | **Harbor & Pine: fictional homeware store, real workflow** | Label "fictional demo site" in the first line. Show regression filters + manual QA + report cover. |
| Thu | Blog / SEO | Article (1,400 words) | **Axe-core coverage is about 57% on average — what does that mean for your client's care plan?** | Cite axe-core/Deque vendor statement; explain manual ledger; don't scare. |
| Fri | LinkedIn + newsletter | Month recap | **Four weeks of building in public: numbers, feedback, what changed** | Fill with **real** data only. If 0 pilots, say 0 and what you learned. |

---

## 3. Ready-to-adapt LinkedIn posts

### Post 1 — 10 things automation can't tell you (Week 1, Mon)

> Automated accessibility scans are genuinely useful. I built a product around them. But here's what axe-core (and any automated tool) cannot tell you:
>
> 1. Whether your alt text describes the image meaningfully — or is just accurate words.
> 2. Whether the focus order follows how people actually read the page.
> 3. Whether your menu or booking form traps keyboard users.
> 4. Whether a screen reader announces a form error in a way a person can act on.
> 5. Whether the page still works at 400% zoom, not just "no overflow at one width".
> 6. Whether the motion is distracting or makes someone nauseous.
> 7. Whether your cookie banner hides the keyboard focus ring.
> 8. Whether your link text makes sense read aloud out of context.
> 9. Whether a CAPTCHA or third-party widget blocks assistive tech.
> 10. Whether plain language and consistent help make the task doable at all.
>
> That's why our reports never show an automated score alone. Every A11yLedger site has a 10-point manual QA ledger: what was tested, by whom, what was found, what remains untested. It sits next to the automated findings so nobody — not the agency, not the client — mistakes a clean scan for complete coverage.
>
> Want the one-page checklist I use? Comment "checklist" and I'll send it.
>
> (No. 57% question incoming: Deque, the maker of axe-core, cites around 57% average coverage. Useful, not sufficient. Humans stay in the loop.)

### Post 2 — Score is not a compliance percentage (Week 1, Thu)

> "So is 78 a good score? Are we 78% compliant?"
>
> No. That's not what the number means — and I'd rather lose a sale than let an agency put "78% accessible" in a client report.
>
> A11yLedger's 0–100 number is an **issue-density score**: critical 10, serious 6, moderate 3, minor 1; averaged across the pages scanned and mapped through a decaying curve. Zero things wrong = 100. More severe findings = lower. Same formula every scan, so direction over time means something.
>
> It is not a compliance percentage. There is no honest automated percentage of compliance. The WCAG success criteria aren't equal units, most of the meaningful ones need human judgement, and the rules you scan vary by page state and tool.
>
> How we explain it to clients instead:
> • "The score tracks the health of this site scan-to-scan. It went from 54 to 66 after the fixes."
> • "It is not a legal or compliance judgment. The manual ledger records the checks automation can't make."
> • "The direction is what matters — and the 2 new regressions after the plugin update."
>
> If a vendor tells an agency their automated score proves legal compliance, walk away. That's not evidence; that's marketing.

### Post 3 — Answering "Are we EAA compliant?" (Week 1, Fri)

> Your client emails: "Are we compliant with the European Accessibility Act?"
>
> Three bad replies:
> 1. "Yes, we ran a scan and you're compliant." (False assurance.)
> 2. "You need an overlay widget." (Doesn't change the underlying site or create evidence.)
> 3. Silence. (Client feels avoided; procurement assumes the worst.)
>
> A better reply — adapt, don't copy blindly:
>
> "We're monitoring your site's accessibility after every update and fixing the issues our tools and manual checks find. Here's the evidence report for this month: what was tested, what changed, what's been fixed and what's still open. This isn't a legal opinion or a certificate of conformity — compliance also depends on legal scope and human testing — but it shows exactly what we're doing about accessibility and where the gaps are. If you'd like a formal audit or legal review, we can set that up with a specialist."
>
> Then attach the evidence report.
>
> That does three things: answers honestly, demonstrates real work, and positions you as a partner rather than a liability.
>
> Not legal advice. The EAA has applied since 28 June 2025 for in-scope products and services; scope and exemptions vary by country and business. You and your client's counsel should decide what applies.
>
> How are your clients phrasing the question? I'm comparing notes.

### Post 4 — Overlay or evidence (Week 2, Wed)

> An overlay widget and a fixing workflow are not competitors. They're trying to do different things — and only one produces evidence.
>
> I understand why agencies look at overlays: a script tag, a low monthly fee, "accessibility sorted" on the proposal.
>
> But when a client (or their lawyer) asks "what changed in our site to help disabled users?", an overlay audit log doesn't show fixes to underlying HTML, focus order, forms or content. Accessibility practitioners have criticised these tools for years; regulators and courts continue to look at real user experience.
>
> A11yLedger does none of that magic and makes no such promise. It does: rendered scans, regression diffs after updates, a manual QA ledger for keyboard/screen reader/zoom checks, and a report whose limits are written on it.
>
> Less "we handle it", more "here's the work, here's what changed, here's what's still open". That's what a retainer should be able to prove.
>
> If you use an overlay, I'm not going to shame you — but I'd rather you see what honest evidence looks like. Demo in comments if you want to poke at it. (Fictional data.)

### Post 5 — The 30-minute monthly workflow (Week 3, Wed)

> A monthly accessibility workflow that fits inside a care plan instead of becoming another project:
>
> 0:00–0:03 — Check the portfolio. One screen shows scores, deltas, open criticals and regressions across every client. Pick the two accounts needing attention this week.
> 0:03–0:08 — Rescan after releases. Compare with the previous scan: new regressions first, then persistent. Accept risk with a note only where the client has agreed.
> 0:08–0:15 — Fix-first. Send devs the drawer: rule, WCAG reference, selector, snippet, plain-English fix, effort hint. No 80-page report dump.
> 0:15–0:25 — Manual ledger. Do a keyboard pass and one screen-reader spot check on the page that changed; record pass, issue found, N/A, or not tested. Notes matter more than scores.
> 0:25–0:30 — Generate the report. Your agency name and colour; summary, what changed, priority actions, full register, manual evidence, limits, screenshot. Copy link or save PDF for the monthly update.
>
> The point isn't that a tool "does accessibility for you". It's that the admin stops eating a day you can't bill, and the client sees the work you actually did.
>
> Six accounts or sixty, the rhythm is the same. If you want to try it on three client sites with me doing setup, pilot details are in the comments / DM me "pilot". (14 days free, no card, no compliance claims.)

### Post 6 — Build log (Week 3, Mon; update with real numbers)

> Honest build log for A11yLedger, an accessibility regression + evidence tool for web agencies:
>
> Done: landing page, demo workspace with 4 fictional clients, real headless-Chrome + axe-core scanning, diffing (new/resolved/persistent/reopened), triage drawer, 10-point manual QA ledger, white-label report with print-to-PDF, quick scan, local lead capture. Verified by 11 tests and 78 browser E2E checks against an isolated fixture.
>
> Not done: hosted URL, logins, multi-agency isolation, payments, email delivery, scheduled scans. Marketing accounts: none. Revenue: $0. Real pilot requests: 0.
>
> I'm building in public precisely because the accessibility space has enough inflated claims. What I want to know from agencies with care plans: if you could send a report like the one in the sample, would it help renew or upsell a retainer? And what would make you not trust it?
>
> Sample report from fictional demo data: {link only if hosted}. If it isn't hosted yet, I'll share a walkthrough video and run a free scan personally for the first few agencies.
>
> Next: getting a safe hosted demo in front of 10 agency owners, then reporting back what they said — including if they say it's useless.

---

## 4. X / Bluesky / Threads short posts

- **One-liner:** "An accessibility audit is a snapshot. A retainer needs evidence over time. Building A11yLedger: scan → diff → manual checks → white-label report. No overlay, no compliance fairy tales."
- **One-liner:** "Our accessibility score is issue density, not a compliance percentage. Anyone showing you '98% compliant' from an automated scan is selling confidence, not evidence."
- **One-liner:** "Manual checks in every report because automation can't tell whether focus order makes sense or whether your alt text is meaningful. 57% average coverage is useful. It isn't done."
- **One-liner:** "If a plugin update can silently break accessibility, you need a rescan — not a PDF from last year."
- **Thread hook:** "What's in every accessibility evidence report we generate — and what's never in it. 🧵 (1/7)"
- **Thread hook:** "10 manual checks automation can't do, a checklist you can use with any tool. 🧵 (1/6)"
- **Poll (optional):** "When a care-plan client asks about accessibility, what do you send today? (a) Audit PDF from ages ago (b) Nothing yet (c) Overlay dashboard (d) Our own checklist/report" — discuss results honestly; not a sales poll.

*(Emojis sparingly; avoid "🚀" hype. If sharing images, include alt text. Label AI-ish renders or mockups clearly; don't fake screenshots.)*

---

## 5. Blog / SEO briefs (5 articles)

### Article 1 — What to send a care-plan client every month: an accessibility evidence report (with template)
- **URL slug:** `/blog/accessibility-evidence-report-for-care-plans`
- **Search intent:** agency account managers/owners looking for a monthly report format.
- **H1:** What to send a care-plan client every month: an accessibility evidence report
- **Outline:** Why a PDF audit goes stale; 7 sections of an evidence report (cover summary, what changed, priority actions, findings register, manual QA ledger, activity trail, method & limitations); what to leave out ("compliant", "certified", legal conclusions); how to explain the score; email template to accompany the report; downloadable outline (text).
- **CTA:** View sample report (`/r/preview` once hosted) / free scan.
- **Links:** README, sample report, EAA disclaimer source (official EU page).

### Article 2 — What belongs in a monthly accessibility client report — and what should never be in it
- **URL slug:** `/blog/accessibility-client-report-what-belongs`
- **Intent:** agencies reviewing their report template; procurement-adjacent.
- **Outline:** Anatomy compared; banned claims table (word → why → say instead); evidence vs. certification; how much raw axe output to include; tone for non-technical clients; manual QA disclosure; worked example from fictional demo data.
- **CTA:** checklist / pilot.

### Article 3 — Accessibility regression checklist after a WordPress, Shopify or Webflow update
- **URL slug:** `/blog/accessibility-regression-checklist-after-website-update`
- **Intent:** maintenance developers searching for post-update QA steps.
- **Outline:** Why updates regress (theme templates, plugin forms, modal libraries, cookie banners, design tokens/contrast); 15-step rescan checklist; what automated tools catch vs miss; 10-minute smoke test + 20-minute manual pass; how to prove the fix next scan.
- **CTA:** manual QA checklist; sample report.

### Article 4 — How to price accessibility inside an existing care plan (3 models)
- **URL slug:** `/blog/pricing-accessibility-care-plan`
- **Intent:** agency owners building or repricing maintenance plans.
- **Outline:** Why "we'll do accessibility" free is a margin trap; Model 1 included value-add (retention play); Model 2 add-on line item ($X/mo per client site); Model 3 audit + ongoing monitoring tier; how to describe deliverables; sample client email; risks of promising compliance; example software cost vs billable line item (label as example). **No invented market rates or "agencies charge $5k" stats.**
- **CTA:** calculate your care-plan margin / pilot.

### Article 5 — Axe-core coverage is about 57% on average — what does that mean for your client's care plan?
- **URL slug:** `/blog/axe-core-coverage-what-it-means`
- **Intent:** people asking "is an automated accessibility scan enough?"
- **Outline:** What axe-core does; what the vendor's 57% average figure means (and doesn't — it's an average across audits, not a guarantee for any site); categories of issues missed (semantics, meaningful text, focus logic, SR output, cognitive load); why manual QA ledger changes the conversation; how to explain this to clients honestly.
- **CTA:** manual checklist; sample report.
- **Citation needed:** Deque's own published statement/accessibility conformance report; link to source, not screenshots of social posts.

---

## 6. Email newsletter template (once list exists)

**Subject:** `The 10-point manual QA checklist for care plans`  
**Preview:** `Plus: what changed after an update, and how to explain the score.`

> Hi {FirstName},
>
> This week's useful thing: the 10 manual checks we put in every A11yLedger report. Use them even if you never touch our product:
>
> 1. Keyboard-only walkthrough (no traps) · 2. Visible focus + logical order · 3. Screen reader spot check · 4. 200% zoom and 400% mobile reflow · 5. Text spacing overrides · 6. Motion, animation and timing · 7. Form errors and instructions · 8. Non-colour contrast cues · 9. Consistent help and plain language · 10. Touch target and pointer gestures.
>
> Why: automated tools catch a slice of WCAG issues. Deque, the maker of axe-core, cites around 57% average coverage. Manual evidence is the other half of the story.
>
> If you want to see how the checklist sits next to automated findings and a white-label report: {sample report link}.
>
> — {Name}
>
> P.S. We're running a free 14-day founding pilot for a handful of agencies, on up to three client sites, setup done with you. Reply "pilot" for details. No card; no compliance claims.

---

## 7. Repurposing matrix

| Source | → LinkedIn | → X thread | → Blog | → Newsletter | → Video |
| --- | --- | --- | --- | --- | --- |
| Blog article | 3 key takeaways as text post | 5-post summary | Original | Excerpt + link | 90s narration over screen |
| LinkedIn post that performs | Reference in next post | Quote visual (with alt text) | Expand into article | Lead item | Talking-head/voiceover |
| Demo recording | Post raw clip with captions | Native upload | Embed in report article | Link only | Cut 3 clips (scan, diff, report) |
| Customer question (real, anonymised with permission) | "Agencies keep asking…" | One-liner question | FAQ/SEO piece | Q&A | Short answer video |

---

## 8. Publishing checklist (per post)

- [ ] The claim is true today. If it says "we're live", hosted URL works; if it mentions scheduled scans, they exist; if it mentions customers, they consented.
- [ ] No banned words: compliant/certified/guaranteed/instant/ADA-approved/EAA-certified/100%.
- [ ] Demo/fictional data labelled as such; alt text on images; captions on video; no flashing content; readable hashtag capitalisation (#AccessibilityMatters, not #accessibilitymatters).
- [ ] One clear CTA — value first; link only if it works.
- [ ] Reply plan: who monitors comments/DMs for the next 2 hours? Log every conversation.
- [ ] Compliance: disclosures (#ad for any paid partnership), no fake giveaways, community rules followed, no automated engagement pods.

---

## 9. Metrics to watch weekly

| Metric | Why | Realistic early signal |
| --- | --- | --- |
| Profile → website clicks | Actual interest, not likes | 10–40/week from a small account |
| Sample report opens | Proof of content-product fit | 30–50% of clicks, once hosted |
| Inbound DMs/comments asking real questions | Conversation quality | 1–5/week; reply to every one |
| Discovery calls booked | Main conversion | 1–3/week after 4 weeks of consistent posting |
| Pilots started | Revenue precursor | 0–2/month early |
| Email subscribers (if using a list) | Owned audience | 10–30/month from value posts |
| Paying agencies | The only revenue number | 0 until checkout is live |

**Do not** obsess over impressions. A post with 800 impressions and 3 agency-owner questions is better than 50,000 impressions and likes from bots.

---

## 10. 30-day review: keep / kill

After four weeks, answer in writing:
1. Which three posts produced the most **qualified** conversations? Double down on those formats.
2. Which claims or questions came up repeatedly in DMs? Turn them into FAQ content or product fixes.
3. Did any content actually lead to a pilot? If not, is it the offer, the landing page, or the audience?
4. What did practitioners with accessibility/agency expertise criticise? Fix or answer publicly.
5. What should be deleted or rewritten because it overpromised? Delete or rewrite it today.

**Kill rules:** If after 60 days of consistent value-first posting (3×/week) there are no qualified conversations, stop posting for reach and go back to 1:1 sales conversations/interviews. Content compounds slowly; it is not a substitute for talking to agencies.
