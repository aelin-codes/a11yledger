import { makeKey } from './scanner.js';

const RULES = {
  'image-alt': { impact: 'critical', help: 'Images must have alternate text', description: 'Ensure <img> elements have alternative text or a role of none or presentation.', wcag: '1.1.1', snippet: '<img src="/hero.jpg" class="hero__image">', summary: 'Fix any of the following: Element does not have an alt attribute, aria-label, or aria-labelledby.' },
  'color-contrast': { impact: 'serious', help: 'Elements must meet minimum color contrast ratio thresholds', description: 'Ensure the contrast between foreground and background colors meets WCAG 2 AA minimum contrast ratio thresholds.', wcag: '1.4.3', snippet: '<span class="hero__eyebrow">Autumn collection</span>', summary: 'Fix any of the following: Element has insufficient color contrast of 2.9 (foreground color: #b9b2a4, background color: #f7f1e5, font size: 12pt, font weight: normal). Expected contrast ratio of 4.5:1.' },
  'label': { impact: 'critical', help: 'Form elements must have labels', description: 'Ensure every form element has a label.', wcag: '4.1.2, 3.3.2', snippet: '<input id="promo-code" name="promo" placeholder="Promo code">', summary: 'Fix any of the following: Form element does not have an implicit (wrapped) <label>; does not have an explicit <label>; has no aria-label or aria-labelledby.' },
  'link-name': { impact: 'serious', help: 'Links must have discernible text', description: 'Ensure links have discernible text.', wcag: '2.4.4, 4.1.2', snippet: '<a class="social" href="https://instagram.com/…"><svg …></svg></a>', summary: 'Fix any of the following: Element has no text content; has no aria-label, aria-labelledby, or title.' },
  'button-name': { impact: 'critical', help: 'Buttons must have discernible text', description: 'Ensure buttons have discernible text.', wcag: '4.1.2', snippet: '<button class="quick-add" type="button"><svg …></svg></button>', summary: 'Fix any of the following: Element has no text content; has no aria-label, aria-labelledby, or title.' },
  'html-has-lang': { impact: 'serious', help: 'html element must have a lang attribute', description: 'Ensure every HTML document has a lang attribute.', wcag: '3.1.1', snippet: '<html>', summary: 'Fix any of the following: The <html> element does not have a lang attribute.' },
  'aria-dialog-name': { impact: 'serious', help: 'ARIA dialog and alertdialog nodes should have an accessible name', description: 'Ensure elements with role dialog or alertdialog have an accessible name.', wcag: '4.1.2', snippet: '<div id="booking-modal" role="dialog" aria-modal="true">', summary: 'Fix any of the following: aria-dialog-name: Element does not have a name available to an accessibility API.' },
  'frame-title': { impact: 'moderate', help: 'Frames must have an accessible name', description: 'Ensure iframe and frame elements have a title attribute.', wcag: '4.1.2', snippet: '<iframe src="https://deli.example/order" class="deli-embed"></iframe>', summary: 'Fix any of the following: iframe element has no title attribute, aria-label, or aria-labelledby.' },
  'heading-order': { impact: 'moderate', help: 'Heading levels should only increase by one', description: 'Ensure headings are in a logical order without skipping levels.', wcag: '1.3.1', snippet: '<h3 class="booking-step__title">Choose your dates</h3>', summary: 'Fix any of the following: Heading order invalid — an h2 is followed by an h3 before any h2 section.' },
  'target-size': { impact: 'serious', help: 'All touch targets must be 24px large, or leave sufficient space', description: 'Ensure touch targets have sufficient size and spacing.', wcag: '2.5.8', snippet: '<button class="quantity-dot" aria-label="Add one guest">+</button>', summary: 'Fix any of the following: Target has insufficient size (18px by 18px, should be at least 24px by 24px); Target has insufficient spacing.' },
  'aria-hidden-focus': { impact: 'serious', help: 'ARIA hidden element must not be focusable or contain focusable elements', description: 'Ensure aria-hidden elements are not focusable nor contain focusable elements.', wcag: '1.3.1, 4.1.2', snippet: '<div id="seat-map" aria-hidden="true"><button class="seat">A12</button></div>', summary: 'Fix any of the following: Focusable content should have tabindex="-1" or be removed from the DOM; aria-hidden="true" must not be set on a focusable element.' },
  'nested-interactive': { impact: 'serious', help: 'Interactive controls must not be nested', description: 'Ensure interactive controls are not nested.', wcag: '4.1.2', snippet: '<a class="event-card" href="/events/aurora"><button class="event-card__cta">Get tickets</button></a>', summary: 'Fix any of the following: Element has focusable descendants.' },
};

function ago(days, extraHours = 0) { return new Date(Date.now() - days * 86400000 - extraHours * 3600000).toISOString(); }

function xmlEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function mockShot({ name, tagline, ink, paper, accent, layout = 'shop' }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <rect width="1280" height="800" fill="${paper}"/>
  <rect x="0" y="0" width="1280" height="72" fill="${paper}"/>
  <circle cx="70" cy="36" r="16" fill="${ink}"/>
  <text x="98" y="44" font-family="Georgia,serif" font-size="23" font-weight="700" fill="${ink}">${xmlEsc(name)}</text>
  <g font-family="Arial,sans-serif" font-size="16" fill="${ink}" opacity="0.72"><text x="760" y="43">Shop</text><text x="840" y="43">Journal</text><text x="925" y="43">About</text><text x="1000" y="43">Account</text></g>
  <rect x="1100" y="20" width="120" height="36" rx="18" fill="${ink}"/><text x="1132" y="44" font-family="Arial,sans-serif" font-size="14" fill="${paper}">Basket (2)</text>
  <rect x="48" y="108" width="1184" height="330" rx="18" fill="${accent}"/>
  <text x="96" y="196" font-family="Arial,sans-serif" font-size="15" letter-spacing="3" fill="${ink}" opacity="0.74">${xmlEsc(tagline)}</text>
  <text x="96" y="268" font-family="Georgia,serif" font-size="54" font-weight="700" fill="${ink}">${layout === 'tickets' ? 'Live nights,' : layout === 'booking' ? 'Stay somewhere' : 'Made for slower'}</text>
  <text x="96" y="330" font-family="Georgia,serif" font-size="54" font-weight="700" fill="${ink}">${layout === 'tickets' ? 'close to home.' : layout === 'booking' ? 'quieter.' : 'mornings.'}</text>
  <rect x="96" y="362" width="172" height="44" rx="22" fill="${ink}"/><text x="132" y="390" font-family="Arial,sans-serif" font-size="15" fill="${paper}">${layout === 'tickets' ? 'Find events' : layout === 'booking' ? 'Check dates' : 'Shop the edit'}</text>
  <circle cx="1020" cy="286" r="122" fill="${paper}" opacity="0.55"/><circle cx="1092" cy="238" r="72" fill="${ink}" opacity="0.14"/>
  <rect x="48" y="474" width="370" height="270" rx="16" fill="#ffffff"/><rect x="68" y="494" width="330" height="164" rx="10" fill="${accent}" opacity="0.8"/><rect x="68" y="676" width="190" height="14" rx="7" fill="${ink}" opacity="0.72"/><rect x="68" y="702" width="90" height="12" rx="6" fill="${ink}" opacity="0.4"/>
  <rect x="455" y="474" width="370" height="270" rx="16" fill="#ffffff"/><rect x="475" y="494" width="330" height="164" rx="10" fill="${ink}" opacity="0.16"/><rect x="475" y="676" width="220" height="14" rx="7" fill="${ink}" opacity="0.72"/><rect x="475" y="702" width="90" height="12" rx="6" fill="${ink}" opacity="0.4"/>
  <rect x="862" y="474" width="370" height="270" rx="16" fill="#ffffff"/><rect x="882" y="494" width="330" height="164" rx="10" fill="${accent}" opacity="0.5"/><rect x="882" y="676" width="170" height="14" rx="7" fill="${ink}" opacity="0.72"/><rect x="882" y="702" width="90" height="12" rx="6" fill="${ink}" opacity="0.4"/>
  <rect x="0" y="772" width="1280" height="28" fill="${ink}" opacity="0.08"/>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

const WEIGHTS = { critical: 10, serious: 6, moderate: 3, minor: 1 };

function buildScan({ pages, findings, createdAt, trigger = 'manual', durationMs = 18400, pagesLimit = 3 }) {
  const outPages = pages.map((p, i) => ({
    url: p.url, requestedUrl: p.url, title: p.title, screenshot: i === 0 ? p.screenshot : null, ms: 4200 + i * 1300,
    counts: { critical: 0, serious: 0, moderate: 0, minor: 0 }, issueCount: 0, score: 100,
  }));
  const outFindings = [];
  for (const f of findings) {
    const rule = RULES[f.rule];
    const imp = f.impact || rule.impact;
    const pageUrl = pages[f.p].url;
    const selector = f.sel || rule.snippet;
    outFindings.push({
      key: makeKey(f.rule, pageUrl, selector), pageUrl, ruleId: f.rule, impact: imp, help: f.help || rule.help,
      description: rule.description, wcag: rule.wcag, selector, snippet: f.snippet || rule.snippet,
      summary: f.summary || rule.summary, html: f.snippet || rule.snippet,
    });
  }
  let totalWeighted = 0;
  for (const p of outPages) {
    const pf = outFindings.filter(f => f.pageUrl === p.url);
    for (const f of pf) p.counts[f.impact]++;
    p.issueCount = pf.length;
    const w = Object.entries(p.counts).reduce((s, [k, v]) => s + v * WEIGHTS[k], 0);
    p.score = Math.max(0, Math.round(100 * Math.exp(-w / 38)));
    totalWeighted += w;
  }
  const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const f of outFindings) counts[f.impact]++;
  const score = Math.max(0, Math.min(100, Math.round(100 * Math.exp(-(totalWeighted / outPages.length) / 38))));
  return {
    scannerMode: 'axe-playwright', axeVersion: '4.14.1', durationMs, pages: outPages, findings: outFindings, score, counts,
    issuesTotal: outFindings.length, ...counts, createdAt, trigger, pagesLimit,
  };
}

export function seedIfEmpty(store) {
  if (store.getAgency()) return false;
  const now = new Date().toISOString();
  store.createAgency({ name: 'Northstar Digital', contact_email: 'hello@northstardigital.example', accent: '#0E5A43', plan: 'founding', createdAt: ago(40) });
  // Seed sites first so ids 1..4 are stable in the fresh database.
  store.createSite({ name: 'Harbor & Pine', url: 'https://harborandpine.example', createdAt: ago(31), notes: 'EU-facing homeware storefront.' });
  store.createSite({ name: 'Vela Bookings', url: 'https://book.vela.example', createdAt: ago(27), notes: 'Hospitality booking engine.' });
  store.createSite({ name: 'Cedar Market', url: 'https://cedarmarket.example', createdAt: ago(12), notes: 'Neighbourhood grocery with online ordering.' });
  store.createSite({ name: 'Lumen Tickets', url: 'https://tickets.lumen.example', createdAt: ago(25), notes: 'Event ticketing and seat map.' });

  // ---------- Harbor & Pine ----------
  const hpPages = [
    { url: 'https://harborandpine.example/', title: 'Harbor & Pine — Homeware for slower mornings', screenshot: mockShot({ name: 'Harbor & Pine', tagline: 'THE AUTUMN EDIT · 2027', ink: '#22302A', paper: '#F4EFE4', accent: '#D7B36A' }) },
    { url: 'https://harborandpine.example/shop', title: 'Shop all — Harbor & Pine' },
    { url: 'https://harborandpine.example/checkout', title: 'Checkout — Harbor & Pine' },
  ];
  const hp1 = buildScan({ pages: hpPages, createdAt: ago(24, 2), durationMs: 23800, findings: [
    { p: 0, rule: 'image-alt', sel: '#hero img.hero__image', snippet: '<img src="/cdn/shop/autumn-table.jpg" class="hero__image">' },
    { p: 0, rule: 'image-alt', sel: '.press-strip img:nth-child(2)', snippet: '<img src="/cdn/press/design-week.png" class="press-logo">' },
    { p: 0, rule: 'color-contrast', sel: '.hero__eyebrow', snippet: '<span class="hero__eyebrow">Autumn collection</span>', summary: 'Element has insufficient color contrast of 2.4 (foreground #c9c2b6, background #e9e2d2, 11pt). Expected 4.5:1.' },
    { p: 0, rule: 'link-name', sel: '.footer a.social:nth-of-type(1)', snippet: '<a class="social" href="https://instagram.com/harborandpine"><svg width="20" height="20">…</svg></a>' },
    { p: 1, rule: 'color-contrast', sel: '.product-card:nth-of-type(3) .product-card__price', snippet: '<span class="product-card__price">€128.00</span>', summary: 'Element has insufficient color contrast of 3.1 (foreground #a8a093, background #ffffff, 14pt). Expected 4.5:1.' },
    { p: 2, rule: 'label', sel: '#promo-code', snippet: '<input id="promo-code" name="promo" placeholder="Promo code">' },
  ] });
  store.saveScanResult(1, hp1, { trigger: 'baseline', pagesLimit: 3, createdAt: hp1.createdAt });

  const hp2 = buildScan({ pages: hpPages, createdAt: ago(17, 1), durationMs: 21100, findings: [
    { p: 0, rule: 'image-alt', sel: '#hero img.hero__image', snippet: '<img src="/cdn/shop/autumn-table.jpg" class="hero__image">' },
    { p: 0, rule: 'color-contrast', sel: '.hero__eyebrow', snippet: '<span class="hero__eyebrow">Autumn collection</span>', summary: 'Element has insufficient color contrast of 2.4 (foreground #c9c2b6, background #e9e2d2, 11pt). Expected 4.5:1.' },
    { p: 1, rule: 'color-contrast', sel: '.product-card:nth-of-type(3) .product-card__price', snippet: '<span class="product-card__price">€128.00</span>', summary: 'Element has insufficient color contrast of 3.1 (foreground #a8a093, background #ffffff, 14pt). Expected 4.5:1.' },
  ] });
  store.saveScanResult(1, hp2, { trigger: 'manual', pagesLimit: 3, createdAt: hp2.createdAt });

  const hp3 = buildScan({ pages: hpPages, createdAt: ago(2, 3), durationMs: 24650, findings: [
    { p: 0, rule: 'image-alt', sel: '#hero img.hero__image', snippet: '<img src="/cdn/shop/autumn-table.jpg" class="hero__image">' },
    { p: 0, rule: 'color-contrast', sel: '.hero__eyebrow', snippet: '<span class="hero__eyebrow">Autumn collection</span>', summary: 'Element has insufficient color contrast of 2.4 (foreground #c9c2b6, background #e9e2d2, 11pt). Expected 4.5:1.' },
    { p: 1, rule: 'color-contrast', sel: '.product-card:nth-of-type(3) .product-card__price', snippet: '<span class="product-card__price">€128.00</span>', summary: 'Element has insufficient color contrast of 3.1 (foreground #a8a093, background #ffffff, 14pt). Expected 4.5:1.' },
    { p: 1, rule: 'button-name', sel: '.quick-add[data-product="linen-runner"]', snippet: '<button class="quick-add" type="button" data-product="linen-runner"><svg …></svg></button>' },
    { p: 2, rule: 'label', sel: '#promo-code', snippet: '<input id="promo-code" name="promo" placeholder="Promo code">' },
    { p: 2, rule: 'color-contrast', sel: '.order-summary__note', snippet: '<p class="order-summary__note">Duties and taxes calculated at payment.</p>', summary: 'Element has insufficient color contrast of 2.7 (foreground #b3ada2, background #f4f1e9, 11pt). Expected 4.5:1.' },
  ] });
  store.saveScanResult(1, hp3, { trigger: 'manual', pagesLimit: 3, createdAt: hp3.createdAt });

  const hp = store.getSite(1);
  store.updateSite(1, { contact_name: 'Maya Chen', contact_email: 'maya@harborandpine.example', notes: 'EU-facing storefront. EAA scope confirmed by client counsel; checkout is the priority journey. Theme release 4.2 shipped last week.', cadence: 'monthly' });
  const hpIssues = store.getScanIssues(1, store.getLatestScan(1).id);
  const findIssue = (list, rule, selFragment) => list.find(i => i.rule_id === rule && i.selector.includes(selFragment));
  const hpContrast = findIssue(hpIssues, 'color-contrast', 'hero__eyebrow');
  if (hpContrast) store.updateIssue(hpContrast.id, { status: 'accepted', note: 'Campaign creative is locked until 3 Feb. Client counsel approved a temporary exception; fix scheduled with spring refresh.' });
  for (const [id, status, note] of [
    ['keyboard', 'fail', 'Promo code cannot be reached with Tab on checkout; focus jumps from email straight to Place order.'],
    ['focus', 'fail', 'Focus ring on Place order is hidden by the sticky order-summary panel below 900px height.'],
    ['screen-reader', 'fail', 'Promo field is announced only as "edit text, blank" — no label or error relation.'],
    ['forms', 'fail', 'Empty promo code returns a red border with no text error and no aria-describedby.'],
    ['zoom', 'pass', '200% and 320px reflow checked on home, shop and checkout. No clipped content.'],
    ['text-spacing', 'pass', 'Bookmarklet override applied; no clipping in nav or product cards.'],
    ['motion', 'pass', 'Marquee paused on hover and respects prefers-reduced-motion. No flashing content.'],
    ['media', 'pass', 'Product imagery reviewed manually; charts not used on the storefront.'],
    ['content', 'pass', 'Help link sits in the same place across shop and checkout. Error copy is plain.'],
    ['touch', 'pass', 'Primary buttons and quantity selectors meet 24×24px minimum with spacing.'],
  ]) store.updateManualCheck(1, id, { status, notes: note });

  // ---------- Vela Bookings ----------
  const velaPages = [
    { url: 'https://book.vela.example/', title: 'Vela Bookings — Stay somewhere quieter', screenshot: mockShot({ name: 'Vela Bookings', tagline: 'DIRECT BOOKING · GUEST HOUSES', ink: '#18332F', paper: '#F2EFE6', accent: '#A9C7B8', layout: 'booking' }) },
    { url: 'https://book.vela.example/booking', title: 'Book your stay — Vela' },
    { url: 'https://book.vela.example/account', title: 'Your account — Vela' },
  ];
  const vela1 = buildScan({ pages: velaPages, createdAt: ago(20, 4), durationMs: 22400, findings: [
    { p: 0, rule: 'color-contrast', sel: '.site-nav__book-link', snippet: '<a class="site-nav__book-link" href="/booking">Book a stay</a>', summary: 'Element has insufficient color contrast of 3.2 (foreground #f4f0e6, background #9ab7a8, 14pt). Expected 4.5:1.' },
    { p: 1, rule: 'aria-dialog-name', sel: '#booking-modal', snippet: '<div id="booking-modal" role="dialog" aria-modal="true">' },
    { p: 1, rule: 'button-name', sel: '#booking-modal button.modal__close', snippet: '<button class="modal__close" type="button"><svg …></svg></button>' },
    { p: 1, rule: 'color-contrast', sel: '.date-picker__weekday', snippet: '<span class="date-picker__weekday">Mo</span>', summary: 'Element has insufficient color contrast of 2.8 (foreground #b7b1a4, background #ffffff, 11pt). Expected 4.5:1.' },
    { p: 2, rule: 'link-name', sel: '.account-card__menu a:nth-of-type(3)', snippet: '<a href="/account/receipts"><svg …></svg></a>' },
    { p: 2, rule: 'label', sel: '#phone-number', snippet: '<input id="phone-number" type="tel" placeholder="Phone number">' },
  ] });
  store.saveScanResult(2, vela1, { trigger: 'baseline', pagesLimit: 3, createdAt: vela1.createdAt }).scanId;

  const vela2 = buildScan({ pages: velaPages, createdAt: ago(9, 2), durationMs: 20380, findings: [
    { p: 0, rule: 'color-contrast', sel: '.site-nav__book-link', snippet: '<a class="site-nav__book-link" href="/booking">Book a stay</a>', summary: 'Element has insufficient color contrast of 3.2 (foreground #f4f0e6, background #9ab7a8, 14pt). Expected 4.5:1.' },
    { p: 1, rule: 'aria-dialog-name', sel: '#booking-modal', snippet: '<div id="booking-modal" role="dialog" aria-modal="true">' },
    { p: 1, rule: 'button-name', sel: '#booking-modal button.modal__close', snippet: '<button class="modal__close" type="button"><svg …></svg></button>' },
    { p: 1, rule: 'color-contrast', sel: '.date-picker__weekday', snippet: '<span class="date-picker__weekday">Mo</span>', summary: 'Element has insufficient color contrast of 2.8 (foreground #b7b1a4, background #ffffff, 11pt). Expected 4.5:1.' },
    { p: 2, rule: 'link-name', sel: '.account-card__menu a:nth-of-type(3)', snippet: '<a href="/account/receipts"><svg …></svg></a>' },
    { p: 2, rule: 'label', sel: '#phone-number', snippet: '<input id="phone-number" type="tel" placeholder="Phone number">' },
  ] });
  store.saveScanResult(2, vela2, { trigger: 'manual', pagesLimit: 3, createdAt: vela2.createdAt });

  const vela3 = buildScan({ pages: velaPages, createdAt: ago(3, 5), durationMs: 19820, findings: [
    { p: 0, rule: 'color-contrast', sel: '.site-nav__book-link', snippet: '<a class="site-nav__book-link" href="/booking">Book a stay</a>', summary: 'Element has insufficient color contrast of 3.2 (foreground #f4f0e6, background #9ab7a8, 14pt). Expected 4.5:1.' },
    { p: 0, rule: 'target-size', sel: '.guest-stepper button:nth-of-type(2)', snippet: '<button class="quantity-dot" aria-label="Add one guest">+</button>', summary: 'Target has insufficient size (18px by 18px, should be at least 24px by 24px); Target has insufficient spacing.' },
    { p: 1, rule: 'aria-dialog-name', sel: '#booking-modal', snippet: '<div id="booking-modal" role="dialog" aria-modal="true">' },
    { p: 1, rule: 'color-contrast', sel: '.date-picker__weekday', snippet: '<span class="date-picker__weekday">Mo</span>', summary: 'Element has insufficient color contrast of 2.8 (foreground #b7b1a4, background #ffffff, 11pt). Expected 4.5:1.' },
    { p: 1, rule: 'heading-order', sel: '.booking-step:nth-of-type(2) h3', snippet: '<h3 class="booking-step__title">Choose your dates</h3>' },
  ] });
  store.saveScanResult(2, vela3, { trigger: 'manual', pagesLimit: 3, createdAt: vela3.createdAt });

  store.updateSite(2, { contact_name: 'Jonas Weber', contact_email: 'jonas@vela.example', notes: 'Direct booking engine for three guest houses. Booking modal and account area are the key flows. Client designer is working through fixes.', cadence: 'monthly' });
  const velaIssues = store.getScanIssues(2, store.getLatestScan(2).id);
  const velaTarget = findIssue(velaIssues, 'target-size', 'guest-stepper');
  if (velaTarget) store.updateIssue(velaTarget.id, { note: 'Design agreed to enlarge stepper dots to 32px hit area in next sprint (w/c 12 Jan).' });
  const velaDialog = findIssue(velaIssues, 'aria-dialog-name', 'booking-modal');
  if (velaDialog) store.updateIssue(velaDialog.id, { note: 'Modal heading exists visually (#modal-title) — wire aria-labelledby and move focus on open.' });
  for (const [id, status, note] of [
    ['keyboard', 'pass', 'Booking modal and date picker fully operable with keyboard. Escape closes the dialog.'],
    ['focus', 'pass', 'Focus moves into the dialog and returns to "Book a stay" on close. Visible ring on all controls.'],
    ['screen-reader', 'pass', 'VoiceOver on macOS and NVDA on Windows spot-checked. Main headings and form labels announce correctly.'],
    ['zoom', 'fail', 'At 400% the date picker calendar is clipped horizontally and weekdays are cut off. Needs reflow fix.'],
    ['text-spacing', 'pass', 'No clipping observed on home or booking flow.'],
    ['motion', 'pass', 'Hero image carousel pauses and includes all WCAG 2.2.2 controls.'],
    ['forms', 'fail', 'Date validation message appears as red text below the calendar but is not programmatically associated with the date fields.'],
    ['media', 'pass', 'Guest house photography is decorative or has meaningful alt text; virtual tour has captions.'],
    ['content', 'pass', 'Help link and contact options are in a consistent order across pages.'],
    ['touch', 'fail', 'Guest stepper buttons are 18×18px and 6px apart; repeated mis-taps in client session recordings.'],
  ]) store.updateManualCheck(2, id, { status, notes: note });

  // ---------- Cedar Market ----------
  const cedarPages = [
    { url: 'https://cedarmarket.example/', title: 'Cedar Market — Groceries & deli, delivered', screenshot: mockShot({ name: 'Cedar Market', tagline: 'LOCAL GROCER · DELIVERED TODAY', ink: '#1E3224', paper: '#F5F0E2', accent: '#E6B85C' }) },
    { url: 'https://cedarmarket.example/products', title: 'Shop products — Cedar Market' },
    { url: 'https://cedarmarket.example/basket', title: 'Your basket — Cedar Market' },
  ];
  const cedar1 = buildScan({ pages: cedarPages, createdAt: ago(5, 6), durationMs: 17640, findings: [
    { p: 0, rule: 'html-has-lang', sel: 'html', snippet: '<html class="no-js">' },
    { p: 0, rule: 'image-alt', sel: '.promo-banner img', snippet: '<img src="/banners/weekly-specials.jpg" class="promo-banner__img">' },
    { p: 0, rule: 'color-contrast', sel: '.hours-note', snippet: '<p class="hours-note">Deliveries Mon–Sat until 8pm</p>', summary: 'Element has insufficient color contrast of 3.0 (foreground #9ca39a, background #f5f0e2, 12pt). Expected 4.5:1.' },
    { p: 1, rule: 'image-alt', sel: '.product-grid .product-card:nth-of-type(1) img', snippet: '<img src="/products/sourdough.jpg">' },
    { p: 1, rule: 'image-alt', sel: '.product-grid .product-card:nth-of-type(4) img', snippet: '<img src="/products/oat-milk.jpg">' },
    { p: 1, rule: 'label', sel: '#search-input', snippet: '<input id="search-input" type="search" placeholder="Search products">' },
    { p: 1, rule: 'color-contrast', sel: '.badge--sale', snippet: '<span class="badge badge--sale">Save 20%</span>', summary: 'Element has insufficient color contrast of 3.3 (foreground #ffffff, background #e7a73f, 11pt bold). Expected 4.5:1.' },
    { p: 1, rule: 'frame-title', sel: 'iframe.deli-embed', snippet: '<iframe src="https://deli.example/order" class="deli-embed"></iframe>' },
    { p: 2, rule: 'button-name', sel: '.basket-item__remove', snippet: '<button class="basket-item__remove" type="button"><svg …></svg></button>' },
  ] });
  store.saveScanResult(3, cedar1, { trigger: 'baseline', pagesLimit: 3, createdAt: cedar1.createdAt });
  store.updateSite(3, { contact_name: 'Priya Raman', contact_email: 'priya@cedarmarket.example', notes: 'New client. First scan is a baseline; no previous data yet. Deli ordering uses a third-party embed — check iframe title with the vendor.', cadence: 'monthly' });
  const cedarIssues = store.getScanIssues(3, store.getLatestScan(3).id);
  const cedarFrame = findIssue(cedarIssues, 'frame-title', 'iframe');
  if (cedarFrame) store.updateIssue(cedarFrame.id, { note: 'Vendor ticket DEL-114 opened; add title="Deli ordering" to the embed shortcode in the meantime.' });
  for (const [id, status, note] of [
    ['zoom', 'pass', 'Homepage and product grid reflow correctly at 320px.'],
    ['media', 'pass', 'Weekly specials flyer has a text version linked below the banner.'],
  ]) store.updateManualCheck(3, id, { status, notes: note });

  // ---------- Lumen Tickets ----------
  const lumenPages = [
    { url: 'https://tickets.lumen.example/', title: 'Lumen Tickets — Live events in your city', screenshot: mockShot({ name: 'Lumen Tickets', tagline: 'LIVE MUSIC · THEATRE · LATE SHOWS', ink: '#221C36', paper: '#F3EEE9', accent: '#E27D5F', layout: 'tickets' }) },
    { url: 'https://tickets.lumen.example/events', title: 'Events — Lumen Tickets' },
    { url: 'https://tickets.lumen.example/checkout', title: 'Checkout — Lumen Tickets' },
  ];
  const lumen1 = buildScan({ pages: lumenPages, createdAt: ago(18, 3), durationMs: 25200, findings: [
    { p: 0, rule: 'color-contrast', sel: '.hero__subtitle', snippet: '<p class="hero__subtitle">This week: 14 shows across 6 venues</p>', summary: 'Element has insufficient color contrast of 2.6 (foreground #a59f9a, background #efe9e2, 15pt). Expected 4.5:1.' },
    { p: 1, rule: 'link-name', sel: '.event-card:nth-of-type(2) .event-card__cta', snippet: '<a class="event-card__cta" href="/events/aurora"><svg …></svg></a>' },
    { p: 1, rule: 'color-contrast', sel: '.event-card:nth-of-type(1) .event-card__date', snippet: '<span class="event-card__date">Fri 23 Jan · 8pm</span>', summary: 'Element has insufficient color contrast of 3.0 (foreground #847d95, background #ffffff, 12pt). Expected 4.5:1.' },
    { p: 2, rule: 'button-name', sel: '#seat-map-controls button.zoom-out', snippet: '<button class="zoom-out" type="button"><svg …></svg></button>' },
    { p: 2, rule: 'color-contrast', sel: '.order-total__caption', snippet: '<span class="order-total__caption">Includes €3.50 venue fee</span>', summary: 'Element has insufficient color contrast of 2.9 (foreground #9f98a8, background #f5f2ee, 11pt). Expected 4.5:1.' },
    { p: 2, rule: 'label', sel: '#card-expiry', snippet: '<input id="card-expiry" inputmode="numeric" placeholder="MM / YY">' },
  ] });
  store.saveScanResult(4, lumen1, { trigger: 'baseline', pagesLimit: 3, createdAt: lumen1.createdAt });

  const lumen2 = buildScan({ pages: lumenPages, createdAt: ago(8, 4), durationMs: 23900, findings: [
    { p: 0, rule: 'color-contrast', sel: '.hero__subtitle', snippet: '<p class="hero__subtitle">This week: 14 shows across 6 venues</p>', summary: 'Element has insufficient color contrast of 2.6 (foreground #a59f9a, background #efe9e2, 15pt). Expected 4.5:1.' },
    { p: 1, rule: 'link-name', sel: '.event-card:nth-of-type(2) .event-card__cta', snippet: '<a class="event-card__cta" href="/events/aurora"><svg …></svg></a>' },
    { p: 2, rule: 'color-contrast', sel: '.order-total__caption', snippet: '<span class="order-total__caption">Includes €3.50 venue fee</span>', summary: 'Element has insufficient color contrast of 2.9 (foreground #9f98a8, background #f5f2ee, 11pt). Expected 4.5:1.' },
  ] });
  store.saveScanResult(4, lumen2, { trigger: 'manual', pagesLimit: 3, createdAt: lumen2.createdAt });

  const lumen3 = buildScan({ pages: lumenPages, createdAt: ago(1, 2), durationMs: 26110, findings: [
    { p: 0, rule: 'color-contrast', sel: '.hero__subtitle', snippet: '<p class="hero__subtitle">This week: 14 shows across 6 venues</p>', summary: 'Element has insufficient color contrast of 2.6 (foreground #a59f9a, background #efe9e2, 15pt). Expected 4.5:1.' },
    { p: 1, rule: 'link-name', sel: '.event-card:nth-of-type(2) .event-card__cta', snippet: '<a class="event-card__cta" href="/events/aurora"><svg …></svg></a>' },
    { p: 1, rule: 'color-contrast', sel: '.event-card:nth-of-type(1) .event-card__date', snippet: '<span class="event-card__date">Fri 23 Jan · 8pm</span>', summary: 'Element has insufficient color contrast of 3.0 (foreground #847d95, background #ffffff, 12pt). Expected 4.5:1.' },
    { p: 1, rule: 'target-size', sel: '.event-card:nth-of-type(3) .event-card__save', snippet: '<button class="event-card__save" aria-label="Save event"><svg width="16" height="16">…</svg></button>', summary: 'Target has insufficient size (20px by 20px, should be at least 24px by 24px).' },
    { p: 2, rule: 'button-name', sel: '#seat-map-controls button.zoom-out', snippet: '<button class="zoom-out" type="button"><svg …></svg></button>' },
    { p: 2, rule: 'color-contrast', sel: '.order-total__caption', snippet: '<span class="order-total__caption">Includes €3.50 venue fee</span>', summary: 'Element has insufficient color contrast of 2.9 (foreground #9f98a8, background #f5f2ee, 11pt). Expected 4.5:1.' },
    { p: 2, rule: 'aria-hidden-focus', sel: '#seat-map', snippet: '<div id="seat-map" aria-hidden="true"><button class="seat">A12</button></div>' },
  ] });
  store.saveScanResult(4, lumen3, { trigger: 'manual', pagesLimit: 3, createdAt: lumen3.createdAt });

  store.updateSite(4, { contact_name: 'Sam Okafor', contact_email: 'sam@lumen.example', notes: 'Highest-traffic client. Seat map and checkout are revenue-critical. Theme release 5.0 caused new contrast and focus regressions.', cadence: 'weekly' });
  const lumenIssues = store.getScanIssues(4, store.getLatestScan(4).id);
  const lumenTarget = findIssue(lumenIssues, 'target-size', 'event-card__save');
  if (lumenTarget) store.updateIssue(lumenTarget.id, { status: 'accepted', note: 'Compact card layout approved for the spring season; list view provides a larger save control. Revisit at next theme refresh.' });
  const lumenSeat = findIssue(lumenIssues, 'aria-hidden-focus', 'seat-map');
  if (lumenSeat) store.updateIssue(lumenSeat.id, { note: 'Blocking checkout regression from theme 5.0. Engineering notified 8 Jan — seat map should use inert, not aria-hidden.' });
  for (const [id, status, note] of [
    ['keyboard', 'pass', 'Event list, seat selection and payment are reachable by keyboard. Roving tabindex works in the seat map.'],
    ['focus', 'fail', 'Seat map still in tab order while hidden behind the "Mobile view" toggle, so Tab disappears for 40+ stops.'],
    ['screen-reader', 'fail', 'Zoom controls announce as "button" with no name. Seat labels read as raw coordinates, not row/seat.'],
    ['zoom', 'fail', 'At 200% the checkout order summary overlaps the payment fields; at 400% seat map is clipped.'],
    ['text-spacing', 'pass', 'No clipping in event cards or checkout summary.'],
    ['motion', 'pass', 'Hero video is muted, pauses on interaction, and prefers-reduced-motion is respected.'],
    ['forms', 'pass', 'Card fields have visible labels and errors are announced via role="alert" with aria-describedby.'],
    ['media', 'pass', 'Artist images are decorative within linked cards; every event has a text description.'],
    ['content', 'pass', 'Help and contact links stay in the same order across events and checkout.'],
    ['touch', 'fail', 'Save-event icon is 20×20px; seat map zoom controls are 22×22px on mobile.'],
  ]) store.updateManualCheck(4, id, { status, notes: note });

  // ---------- Reports ----------
  store.createReport(1, { title: 'Harbor & Pine — Accessibility evidence report' });
  store.createReport(2, { title: 'Vela Bookings — Accessibility evidence report' });

  return true;
}
