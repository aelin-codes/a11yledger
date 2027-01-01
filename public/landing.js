import { icon, logoMark, esc, api, openModal, closeModal, navigate, scanningModal, toast } from './core.js';

const FEATURES = [
  { icon: 'layers', title: 'Regression diffs', text: 'Every scan is compared with the last one. See exactly what broke after a theme, plugin or content change — new, resolved or persistent.' },
  { icon: 'file', title: 'White-label evidence reports', text: 'One click builds a client-ready report with your agency name, accent colour and contact details. Print-safe PDF in a click.' },
  { icon: 'flag', title: 'Fix-first queue', text: 'Findings are ranked by severity and mapped to WCAG criteria, with plain-English remediation steps your devs can action.' },
  { icon: 'shield', title: 'Manual QA ledger', text: 'Automated tools miss a lot. Work through the 10-point keyboard, screen reader, zoom and motion checklist and record the evidence.' },
  { icon: 'clients', title: 'Multi-client portfolio', text: 'One desk for every care plan. Spot which accounts are improving, which are regressing and where your retainer hours should go.' },
  { icon: 'clock', title: 'Proof over time', text: 'Timestamped scan history, status decisions and notes create a defensible trail of what you found, fixed and accepted.' },
];

const FAQS = [
  ['Is A11yLedger a compliance certificate?', 'No — and we will never say it is. A11yLedger is an automated monitoring and evidence workflow. Automated checks (axe-core, mapped to WCAG 2.2 A/AA tags) catch a meaningful share of issues, and your team records the human checks automation cannot make. The report documents your process; it is not legal advice or a certification of conformity.'],
  ['How accurate is the automated scan?', 'We render each page in a real headless Chrome browser and run axe-core 4.14 against WCAG 2.0, 2.1 and 2.2 A/AA tags. If Chrome is not available on the machine running the scan, a limited static HTML fallback runs instead and the report states which mode was used. Deque, the maker of axe-core, reports it finds on average around 57% of WCAG issues. That is why every site has a manual QA ledger built in and why our reports state their limits on the cover.'],
  ['What happens after a client updates their theme or plugins?', 'Run a scan. A11yLedger compares the new findings against the previous scan and separates them into new regressions, resolved issues and persistent issues. The score delta and the regression list flow straight into the next client report.'],
  ['Can I put my agency’s name on the reports?', 'Yes. Your agency name, contact email and accent colour are applied to every shared report. The report URL is unguessable and can be sent directly to a client or printed to PDF for a board pack.'],
  ['Does this replace an accessibility consultant?', 'It replaces the spreadsheet-and-screenshots admin around an audit. A consultant or your trained team still needs to verify keyboard flows, screen reader output, content quality and complex widgets. A11yLedger makes that work visible, repeatable and billable.'],
  ['How do I start?', 'Run a free scan on this page, explore the sample workspace, or request a founding-agency pilot. The founding pilot is 14 days free, no card required, and includes onboarding on your first three client sites.'],
];

function heroMock() {
  return `<div class="hero-visual" aria-label="Sample A11yLedger portfolio view">
    <div class="hv-halo"></div>
    <div class="hv-card hv-main">
      <div class="hv-top"><div class="hv-dots"><span></span><span></span><span></span></div><span class="hv-title">A11yLedger · Portfolio</span><span class="hv-pill">sample data</span></div>
      <div class="hv-head"><div><p class="hv-kicker">Northstar Digital · January</p><h3>4 client sites. One clear view.</h3></div><div class="score-orb mid"><strong>67</strong><span>avg score</span></div></div>
      <div class="hv-stats">
        <div><span>Regressions</span><strong class="coral">9</strong></div>
        <div><span>Open barriers</span><strong>25</strong></div>
        <div><span>Manual checks</span><strong>32<span>/40</span></strong></div>
      </div>
      <div class="hv-alert">${icon('alert', 16)}<div><strong>Harbor &amp; Pine dropped 16 pts</strong><span>3 new regressions after checkout updates</span></div></div>
      <div class="hv-list">
        <div class="hv-row"><span class="hv-dot low"></span><div><strong>Harbor &amp; Pine</strong><small>harborandpine.example</small></div><span class="hv-sev">3 new</span><span class="hv-score low">66</span></div>
        <div class="hv-row"><span class="hv-dot mid"></span><div><strong>Vela Bookings</strong><small>book.vela.example</small></div><span class="hv-sev muted">2 new · 3 fixed</span><span class="hv-score mid">79</span></div>
        <div class="hv-row"><span class="hv-dot low"></span><div><strong>Lumen Tickets</strong><small>tickets.lumen.example</small></div><span class="hv-sev">4 new</span><span class="hv-score low">67</span></div>
      </div>
    </div>
    <div class="hv-float hv-reg">${icon('alert', 16)}<div><small>New regression</small><strong>Promo field lost its label</strong></div></div>
    <div class="hv-float hv-report">${icon('file', 16)}<div><small>Client report</small><strong>Ready to share · white-label</strong></div></div>
  </div>`;
}

function pricingCard({ name, price, suffix, blurb, features, cta, plan, featured = false, badge = '' }) {
  return `<article class="price-card ${featured ? 'featured' : ''}">
    ${badge ? `<div class="price-badge">${esc(badge)}</div>` : ''}
    <h3>${esc(name)}</h3>
    <p class="price-blurb">${esc(blurb)}</p>
    <div class="price-amount">${price === 'Custom' ? '<span class="custom-price">Custom</span>' : `<span class="currency">$</span><span class="num">${esc(price)}</span><span class="per">${esc(suffix)}</span>`}</div>
    <ul class="price-list">${features.map(f => `<li>${icon('check', 16)}<span>${esc(f)}</span></li>`).join('')}</ul>
    <button class="btn ${featured ? 'btn-lime' : 'btn-outline-dark'} btn-block" type="button" data-open-lead="${esc(plan)}">${esc(cta)} ${icon('arrowRight', 17)}</button>
  </article>`;
}

export function landingHtml() {
  return `<div class="landing">
    <div class="announce"><span class="pulse-dot"></span><span>EAA enforcement is live. Agencies are turning accessibility from a scare into a recurring care-plan line.</span><a href="#pricing" class="announce-link">Founding pilot →</a></div>
    <header class="site-nav">
      <a class="brand" href="#top" aria-label="A11yLedger home">${logoMark(34)}<span class="brand-name">A11y<span>Ledger</span></span></a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#product">Product</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
      </nav>
      <div class="nav-actions">
        <a class="nav-demo" href="/app" data-link>Demo workspace</a>
        <a class="btn btn-dark btn-sm" href="#scan">Run a free scan ${icon('arrowDown', 15)}</a>
      </div>
    </header>

    <main id="top">
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow-row"><span class="eyebrow-chip">${icon('spark', 14)} For web agencies &amp; care-plan teams</span></div>
          <h1>Turn accessibility risk into a retainer you can <span class="mark">prove.</span></h1>
          <p class="hero-lead">A11yLedger watches every client site you manage. It catches WCAG regressions after theme updates, turns findings into a fix-first queue, and hands you white-label evidence clients actually understand.</p>
          <form class="scan-box" id="landing-scan-form" novalidate>
            <label for="landing-url">Scan a public page free</label>
            <div class="scan-input-row">
              <span class="scan-globe">${icon('link', 18)}</span>
              <input id="landing-url" name="url" type="text" inputmode="url" autocomplete="url" placeholder="yourclient.com" aria-describedby="scan-help" required>
              <button class="btn btn-lime" type="submit" id="landing-scan-btn">Scan my site ${icon('arrowRight', 17)}</button>
            </div>
            <div class="scan-meta"><span id="scan-help">2 pages · about 30 seconds · no signup</span><span class="scan-safe">${icon('shield', 14)} Permission required</span></div>
            <p class="form-error" id="landing-scan-error" role="alert" hidden></p>
          </form>
          <ul class="trust-list">
            <li>${icon('check', 16)} No overlay snake oil</li>
            <li>${icon('check', 16)} Automated checks + human checklist</li>
            <li>${icon('check', 16)} Reports your client can read</li>
          </ul>
        </div>
        ${heroMock()}
      </section>

      <section class="stats-band" aria-label="Why accessibility evidence matters">
        <div class="container stats-grid">
          <div class="stat"><strong>95.9<span>%</span></strong><p>of the top one million home pages had detected WCAG 2 failures in WebAIM’s 2026 Million.</p></div>
          <div class="stat"><strong>57<span>%</span></strong><p>is the average share of WCAG issues axe-core can detect, according to its maker, Deque.</p></div>
          <div class="stat"><strong>28 <span>Jun</span> 2025</strong><p>the European Accessibility Act began applying to covered e-commerce, banking, e-book and other services.</p></div>
        </div>
      </section>

      <section class="section problem-section" id="product">
        <div class="container">
          <div class="section-kicker">The gap after the scan</div>
          <div class="problem-head">
            <h2>A scanner gives you 143 findings.<br>Your client asks a simpler question.</h2>
            <p>“What broke, what did you fix, and what should we do next?” A raw export cannot answer that. A11yLedger turns noise into a decision trail your agency can stand behind.</p>
          </div>
          <div class="before-after">
            <div class="ba-card before">
              <div class="ba-top"><span class="ba-tag">Before</span><h3>Monday morning’s scanner export</h3></div>
              <div class="ba-file"><div class="ba-file-head">${icon('file', 15)} homepage-audit-final-v3.html <span>143 issues</span></div>
                <div class="ba-lines"><span style="width:92%"></span><span style="width:71%"></span><span style="width:84%"></span><span style="width:46%"></span><span style="width:78%"></span><span style="width:62%"></span><span style="width:88%"></span><span style="width:39%"></span></div>
                <div class="ba-chaos"><span>contrast</span><span>aria-valid-attr-value</span><span>color-contrast</span><span>duplicate-id-aria</span><span>region</span><span>list</span></div>
              </div>
              <p class="ba-foot">No priority. No history. No idea what changed after last week’s theme release.</p>
            </div>
            <div class="ba-arrow" aria-hidden="true">${icon('arrowRight', 28)}</div>
            <div class="ba-card after">
              <div class="ba-top"><span class="ba-tag">After</span><h3>What your client sees in A11yLedger</h3></div>
              <div class="ba-report">
                <div class="ba-report-top"><div><small>Accessibility evidence report</small><strong>Harbor &amp; Pine</strong></div><div class="score-orb low small"><strong>66</strong><span>−16</span></div></div>
                <div class="ba-alert">${icon('alert', 15)} <span><strong>3 new regressions</strong> since the last scan — 1 critical, 2 serious</span></div>
                <div class="ba-issue"><span class="sev sev-critical sev-sm"><span class="sev-dot"></span>critical</span><div><strong>Promo code field has no programmatic label</strong><small>Checkout · WCAG 4.1.2 · New</small></div></div>
                <div class="ba-issue"><span class="sev sev-serious sev-sm"><span class="sev-dot"></span>serious</span><div><strong>Order-summary note contrast is 2.7:1</strong><small>Checkout · WCAG 1.4.3 · New</small></div></div>
                <div class="ba-fixed">${icon('check', 15)} 3 findings resolved since the previous scan</div>
              </div>
              <p class="ba-foot">A ranked fix queue, an honest score and a report a client can forward to their board.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section features-section" id="features">
        <div class="container">
          <div class="section-kicker">The agency desk</div>
          <div class="section-head">
            <h2>Everything between “we ran a scan” and “here’s the proof.”</h2>
            <p>Built around the weekly reality of care plans: themes update, content editors paste things, plugins ship regressions, and clients want reassurance without a 40-page PDF.</p>
          </div>
          <div class="bento">
            ${FEATURES.map((f, i) => `<article class="bento-card bento-${i + 1}">
              <div class="bento-icon">${icon(f.icon, 21)}</div>
              <h3>${esc(f.title)}</h3><p>${esc(f.text)}</p>
              ${i === 0 ? `<div class="mini-diff"><span class="diff-tag tag-new">New</span><span>Promo label missing</span><span class="mini-page">/checkout</span><i></i><span class="diff-tag tag-resolved">Resolved</span><span>Footer social link name</span><span class="mini-page">/</span></div>` : ''}
              ${i === 1 ? `<div class="mini-report"><div class="mini-report-bar"></div><div><strong>Evidence report</strong><small>Prepared by Northstar Digital · 12 pages</small></div><span>${icon('arrowUpRight', 15)}</span></div>` : ''}
            </article>`).join('')}
          </div>
        </div>
      </section>

      <section class="section how-section" id="how">
        <div class="container">
          <div class="section-kicker light">How it works</div>
          <div class="section-head light-head">
            <h2>From client site to client-ready proof in three moves.</h2>
            <p>No implementation project. No browser extension for every stakeholder. A workflow your account team can run on Monday and bill for on Tuesday.</p>
          </div>
          <div class="steps">
            <article class="step"><div class="step-no">01</div><div class="step-body"><h3>Add each client site</h3><p>Name the client, paste their URL and run a first scan. A11yLedger renders the homepage and up to nine internal pages in a real browser, then runs axe-core against WCAG 2.2 A/AA rules.</p><span class="step-note">${icon('clock', 14)} First baseline in under a minute</span></div></article>
            <article class="step"><div class="step-no">02</div><div class="step-body"><h3>Scan, triage and record</h3><p>After every release, rescan. New regressions rise to the top; resolved findings are crossed off automatically. Mark accepted risks with a note, and work the manual QA checklist for what automation cannot see.</p><span class="step-note">${icon('layers', 14)} Diffs, notes and timestamps kept per issue</span></div></article>
            <article class="step"><div class="step-no">03</div><div class="step-body"><h3>Share the proof</h3><p>Generate a white-label evidence report with your agency’s name and accent colour. Share the private link or print it to PDF for the monthly care-plan email, a procurement pack or counsel.</p><span class="step-note">${icon('file', 14)} Client-ready in one click</span></div></article>
          </div>
        </div>
      </section>

      <section class="section honesty-section">
        <div class="container">
          <div class="honesty-panel">
            <div class="honesty-copy">
              <div class="section-kicker light">Our position</div>
              <h2>We’d rather be useful than make a bold claim.</h2>
              <p>Overlays that promise “one-line compliance” have been fined for a reason. Automated tools cannot understand whether your alt text is meaningful, whether a focus order makes sense, or whether a form error helps someone recover. We built A11yLedger to make that reality visible — not to hide it behind a badge.</p>
              <a class="text-link light-link" href="/app" data-link>See the honest workflow in the demo workspace ${icon('arrowRight', 16)}</a>
            </div>
            <div class="honesty-compare">
              <div class="hc-col yes"><h4>${icon('check', 18)} What A11yLedger is</h4><ul><li>A regression monitor for agency portfolios</li><li>A prioritised remediation queue with WCAG mapping</li><li>A manual QA ledger and evidence trail</li><li>A white-label reporting workflow for care plans</li></ul></div>
              <div class="hc-col no"><h4>${icon('x', 18)} What it is not</h4><ul><li>A magic overlay or one-line “compliance” fix</li><li>A legal opinion or certificate of conformity</li><li>A replacement for human accessibility testing</li><li>A guarantee against complaints or enforcement</li></ul></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section pricing-section" id="pricing">
        <div class="container">
          <div class="section-kicker">Pricing</div>
          <div class="section-head">
            <h2>Priced to be a line item, not a budget meeting.</h2>
            <p>Start with a free scan or a 14-day founding pilot. No card required, and your founding rate stays locked for twelve months.</p>
          </div>
          <div class="pricing-grid">
            ${pricingCard({ name: 'Studio', price: '79', suffix: '/ month', blurb: 'For freelancers and small shops keeping a handful of care plans healthy.', plan: 'Studio', cta: 'Start with Studio', features: ['5 client sites', 'Up to 5 pages per scan', 'Prioritised fix queue & WCAG mapping', 'Manual QA checklist per site', 'Shareable client reports', 'Email support'] })}
            ${pricingCard({ name: 'Founding Agency', price: '149', suffix: '/ month', blurb: 'For care-plan teams who want one desk for every client and a report they are proud to send.', plan: 'Founding Agency', cta: 'Claim founding rate', featured: true, badge: 'Most popular · normally $249', features: ['20 client sites', 'Up to 10 pages per scan', 'Everything in Studio', 'White-label branding & accent colour', 'Regression diffs and scan timeline', 'Founding rate locked for 12 months', 'Priority email support'] })}
            ${pricingCard({ name: 'Network', price: 'Custom', suffix: '', blurb: 'For larger groups, franchise networks and agencies with dozens of care plans.', plan: 'Network', cta: 'Talk to us about Network', features: ['Unlimited client sites', 'Scheduled scans & API access', 'Template-level grouping', 'Onboarding and migration help', 'Shared inbox & invoicing', 'Custom report cover'] })}
          </div>
          <p class="pricing-note">${icon('info', 15)} Prices in USD, billed monthly. A11yLedger provides automated checks and a manual evidence workflow. It is not legal advice or a certification of compliance.</p>
        </div>
      </section>

      <section class="section demo-band">
        <div class="container demo-grid">
          <div>
            <div class="section-kicker light">Try it without signing up</div>
            <h2>Kick the tyres of a real agency workspace.</h2>
            <p>The sample workspace is loaded with four fictional client sites, 13 scans, two client reports and a worked manual QA ledger. Change a status, add a note, generate a report — it all works.</p>
          </div>
          <div class="demo-actions">
            <a class="btn btn-lime btn-lg" href="/app" data-link>Open demo workspace ${icon('arrowRight', 18)}</a>
            <a class="btn btn-ghost-light btn-lg" href="/r/preview" data-link>${icon('file', 18)} Preview a client report</a>
            <small>No email required. Clearly labelled sample data.</small>
          </div>
        </div>
      </section>

      <section class="section faq-section" id="faq">
        <div class="container faq-wrap">
          <div class="faq-intro"><div class="section-kicker">Questions, answered plainly</div><h2>The things your client — and your lawyer — will ask.</h2><p>If something is missing, ask us in the pilot. We would rather have the hard conversation before you promise something to a client.</p></div>
          <div class="faq-list">
            ${FAQS.map(([q, a], i) => `<details class="faq-item" ${i === 0 ? 'open' : ''}><summary>${esc(q)}<span class="faq-plus">${icon('plus', 18)}</span></summary><div class="faq-a"><p>${esc(a)}</p></div></details>`).join('')}
          </div>
        </div>
      </section>

      <section class="cta-band">
        <div class="container cta-inner">
          <div><div class="section-kicker">Your next client conversation</div><h2>Start it with evidence.</h2><p>Run a free scan on a client site, or explore the full workflow with sample data first.</p></div>
          <div class="cta-actions"><a class="btn btn-dark btn-lg" href="#scan">${icon('eye', 18)} Run a free scan</a><a class="btn btn-outline-dark btn-lg" href="/app" data-link>Explore the workspace ${icon('arrowRight', 18)}</a></div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">${logoMark(34)}<div><strong>A11y<span>Ledger</span></strong><p>Accessibility evidence for web agencies that would rather fix it than hide it.</p></div></div>
        <div class="footer-col"><h5>Product</h5><a href="#product">Why A11yLedger</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="/app" data-link>Demo workspace</a></div>
        <div class="footer-col"><h5>Sample &amp; proof</h5><a href="/r/preview" data-link>Sample client report</a><a href="/app/clients/1" data-link>Harbor &amp; Pine case</a><a href="/app/clients/4" data-link>Lumen Tickets case</a></div>
        <div class="footer-col"><h5>Honest small print</h5><p class="footer-small">Automated checks are run with axe-core 4.14 against WCAG 2.0/2.1/2.2 A/AA tags in headless Chrome. Results are indicative, not exhaustive. A11yLedger is not a law firm and does not provide legal advice.</p></div>
      </div>
      <div class="container footer-bottom"><span>© 2027 A11yLedger. Built for agencies who measure what they fix.</span><span>Sample data is fictional. Your scans are yours.</span></div>
    </footer>
  </div>`;
}

export function openLeadModal(plan = 'Founding Agency') {
  const planOptions = ['Studio', 'Founding Agency', 'Network', 'Not sure yet'];
  const chosen = planOptions.includes(plan) ? plan : 'Founding Agency';
  const html = `<div class="lead-modal">
    <button class="modal-x" type="button" data-close-modal aria-label="Close">${icon('x', 20)}</button>
    <div class="lead-head"><span class="eyebrow-chip">${icon('spark', 14)} Founding agency pilot</span><h2>Let’s put your first three client sites on the desk.</h2><p>14 days free, no card. We will help you baseline three sites, triage the regressions and send your first white-label report.</p></div>
    <form id="lead-form" class="form-grid" novalidate>
      <div class="field"><label for="lead-name">Your name</label><input id="lead-name" name="name" type="text" autocomplete="name" placeholder="Alex Morgan" required></div>
      <div class="field"><label for="lead-email">Work email</label><input id="lead-email" name="email" type="email" autocomplete="email" placeholder="alex@youragency.com" required></div>
      <div class="field"><label for="lead-agency">Agency name</label><input id="lead-agency" name="agency" type="text" autocomplete="organization" placeholder="Northstar Digital"></div>
      <div class="field"><label for="lead-sites">Client sites you maintain</label><select id="lead-sites" name="sites"><option>1–5</option><option selected>6–15</option><option>16–40</option><option>40+</option></select></div>
      <div class="field field-full"><label for="lead-plan">Plan you’re interested in</label><select id="lead-plan" name="plan">${planOptions.map(p => `<option ${p === chosen ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>
      <div class="field field-full"><label for="lead-message">What would make this a no-brainer for your agency? <span class="optional">(optional)</span></label><textarea id="lead-message" name="message" rows="3" placeholder="e.g. We manage 12 WordPress care plans and clients are starting to ask about the EAA."></textarea></div>
      <p class="form-error field-full" id="lead-error" role="alert" hidden></p>
      <div class="field-full lead-actions"><button class="btn btn-dark btn-lg" type="submit" id="lead-submit">Request founding pilot ${icon('arrowRight', 18)}</button><small>${icon('lock', 14)} No spam. No card. The pilot list lives in this workspace while it is a prototype — no email is sent automatically yet.</small></div>
    </form>
  </div>`;
  openModal(html, {
    onMount(modal) {
      const form = modal.querySelector('#lead-form');
      const err = modal.querySelector('#lead-error');
      form.addEventListener('submit', async e => {
        e.preventDefault(); err.hidden = true;
        const fd = new FormData(form);
        const payload = Object.fromEntries(fd.entries());
        payload.source = 'landing_pricing';
        if (!String(payload.name || '').trim()) { err.textContent = 'Add your name so we know who to reply to.'; err.hidden = false; return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(payload.email || ''))) { err.textContent = 'Enter a valid work email.'; err.hidden = false; return; }
        const btn = form.querySelector('#lead-submit'); btn.disabled = true; btn.textContent = 'Saving request…';
        try {
          await api('/api/leads', { method: 'POST', body: payload });
          modal.querySelector('.lead-modal').innerHTML = `<button class="modal-x" type="button" data-close-modal aria-label="Close">${icon('x', 20)}</button>
            <div class="lead-success"><div class="success-ring">${icon('check', 28)}</div><span class="eyebrow-chip">${icon('spark', 14)} Request saved</span><h2>You’re on the founding list.</h2><p>Thanks, ${esc(String(payload.name).split(' ')[0] || 'there')}. Your request for the <strong>${esc(payload.plan)}</strong> pilot is saved in the workspace.</p><div class="prototype-note">${icon('info', 16)}<span>This build is a working prototype: no email or payment provider is connected yet, so nothing was charged or sent externally. The request is visible under <strong>Settings → Pilot requests</strong> in the demo workspace.</span></div><div class="lead-success-actions"><a class="btn btn-dark" href="/app" data-link>Open the workspace ${icon('arrowRight', 17)}</a><button class="btn btn-ghost-dark" type="button" data-close-modal>Close</button></div></div>`;
          modal.querySelectorAll('button[data-close-modal]').forEach(el => el.addEventListener('click', closeModal));
        } catch (ex) { err.textContent = ex.message; err.hidden = false; btn.disabled = false; btn.innerHTML = `Request founding pilot ${icon('arrowRight', 18)}`; }
      });
    },
  });
}

export function renderLanding(app) {
  app.innerHTML = landingHtml();
  const form = app.querySelector('#landing-scan-form');
  const input = app.querySelector('#landing-url');
  const err = app.querySelector('#landing-scan-error');
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true;
    const url = input.value.trim();
    if (!url) { err.textContent = 'Enter a client’s website address to scan.'; err.hidden = false; input.focus(); return; }
    const btn = app.querySelector('#landing-scan-btn');
    btn.disabled = true; btn.innerHTML = 'Scanning…';
    const stop = scanningModal(url);
    try {
      const res = await api('/api/quick-scan', { method: 'POST', body: { url, pages: 2 } });
      stop();
      toast(`Scan complete — ${res.findings} findings across ${res.pages} page${res.pages === 1 ? '' : 's'}.`, 'success');
      navigate(`/app/clients/${res.siteId}?tab=findings`);
    } catch (ex) {
      stop();
      err.textContent = ex.message; err.hidden = false;
      btn.disabled = false; btn.innerHTML = `Scan my site ${icon('arrowRight', 17)}`;
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  app.querySelectorAll('[data-open-lead]').forEach(b => b.addEventListener('click', () => openLeadModal(b.dataset.openLead)));
  if (location.hash) { const el = document.querySelector(location.hash); if (el) setTimeout(() => el.scrollIntoView(), 40); }
}
