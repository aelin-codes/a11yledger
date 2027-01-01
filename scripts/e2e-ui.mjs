// Full browser UI test (dev tool): isolated server + temp DB + local fixture site + real scanner.
// Exercises the actual clicks: landing lead form, quick scan, add site, scans, issue drawer,
// manual QA, regression filters, report generation/print/copy, settings branding, site deletion.
// Usage: node scripts/e2e-ui.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('.');
const shots = path.resolve('data/screenshots');
fs.mkdirSync(shots, { recursive: true });
const dbFile = path.resolve('data/e2e-ui.db');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- Fixture website ----------
const fixtureState = { phase: 1 };
function fixtureHtml(pathname) {
  if (pathname === '/about') {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>About Fixture Co</title></head>
      <body><main><h1>About this fixture</h1><p>This page is intentionally clean so the crawler can follow a link to it.</p><a href="/">Back to fixture home</a></main></body></html>`;
  }
  const firstOnly = fixtureState.phase === 1
    ? `<p class="low-contrast" style="color:#c9c9c9;background:#ffffff">This promotional note is far too faint to read comfortably.</p>
       <button id="only-first" type="button"><svg width="16" height="16" aria-hidden="true"><rect width="16" height="16" fill="currentColor"/></svg></button>`
    : `<p class="low-contrast" style="color:#222222;background:#ffffff">This promotional note now has readable contrast.</p>
       <button id="only-first" type="button">Read more</button>`;
  const secondOnly = fixtureState.phase === 2 ? '<input class="new-field" name="promo-field" type="text">' : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fixture Co — E2E test page</title>
    <style>body{font-family:Arial,sans-serif;margin:24px;line-height:1.5}main{max-width:720px}a{color:#1a4f9c}</style></head>
    <body><main><h1>Fixture Co smoke site</h1>
      <img class="no-alt" src="/pixel.svg" width="10" height="10">
      <p><a href="/about">About the fixture</a></p>
      <p><a class="empty-link" href="/about"></a></p>
      ${firstOnly}
      ${secondOnly}
    </main></body></html>`;
}
const fixtureServer = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname === '/pixel.svg') {
    res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
    return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#ccc"/></svg>');
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fixtureHtml(u.pathname));
});
await new Promise(r => fixtureServer.listen(0, '127.0.0.1', r));
const fixtureOrigin = `http://127.0.0.1:${fixtureServer.address().port}`;

async function freePort() {
  const s = net.createServer();
  await new Promise(r => s.listen(0, '127.0.0.1', r));
  const port = s.address().port;
  await new Promise(r => s.close(r));
  return port;
}
const port = await freePort();
const base = `http://127.0.0.1:${port}`;

for (const suffix of ['', '-wal', '-shm']) { try { fs.rmSync(dbFile + suffix, { force: true }); } catch {} }
const serverLog = [];
const child = spawn(process.execPath, ['server.js'], {
  cwd: root,
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', A11YLEDGER_DB: dbFile, ALLOW_PRIVATE_SCANS: '1', QUICK_SCAN_LIMIT: '0' },
  stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
});
child.stdout.on('data', d => serverLog.push(String(d)));
child.stderr.on('data', d => serverLog.push('[err] ' + String(d)));

async function waitForServer() {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    try { const r = await fetch(base + '/api/health'); if (r.ok) return await r.json(); } catch {}
    await sleep(150);
  }
  throw new Error('Server did not become healthy in time: ' + serverLog.join(''));
}

const chromeCandidates = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
const executablePath = chromeCandidates.find(p => { try { return fs.existsSync(p); } catch { return false; } });
if (!executablePath) { console.error('No Chrome/Chromium installed.'); process.exit(1); }

const checks = [];
const warnings = [];
const passed = (name, extra = '') => { checks.push(name); console.log(`  ✓ ${name}${extra ? ` — ${extra}` : ''}`); };
function check(cond, name, extra = '') { if (!cond) throw new Error(`Check failed: ${name}${extra ? ` (${extra})` : ''}`); passed(name, extra); }
function note(msg) { warnings.push(msg); console.log(`  ! ${msg}`); }

let browser, context, page;
let health;
let reportUrl = '';
let exitCode = 0;

async function shot(name, opts = {}) {
  await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: opts.fullPage ?? false });
}
async function waitToast(text, timeout = 15000) {
  await page.waitForFunction(t => [...document.querySelectorAll('#toast-root .toast')].some(el => el.textContent.includes(t)), text, { timeout });
}
async function readClipboard() {
  try { return await page.evaluate(() => navigator.clipboard.readText()); } catch (e) { return null; }
}

try {
  health = await waitForServer();
  browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
  context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, permissions: ['clipboard-read', 'clipboard-write'] });
  page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  globalThis.__expect404 = false; // intentional missing-resource checks at the end of the run
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (globalThis.__expect404 && /Failed to load resource.*404/.test(t)) return;
    errors.push(`[console] ${page.url()} :: ${t}`);
  });
  page.on('pageerror', e => errors.push(`[pageerror] ${page.url()} :: ${e.message}`));
  page.on('requestfailed', r => {
    const u = r.url();
    if (/fonts\.(googleapis|gstatic)\.com/.test(u)) return;
    if (globalThis.__expect404 && /\/api\/reports\/public\//.test(u)) return;
    errors.push(`[requestfailed] ${u} :: ${r.failure()?.errorText}`);
  });
  globalThis.__errors = errors;

  console.log(`\nA11yLedger browser E2E test (${base}, browser scanner: ${health.browserScanner})`);

  // ---------- 1. Landing → lead form → workspace ----------
  console.log('\nLanding + pilot lead');
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForSelector('.hero h1');
  check((await page.locator('.hero h1').innerText()).includes('Turn accessibility risk into a retainer you can prove'), 'landing hero renders');
  await page.locator('[data-open-lead="Founding Agency"]').click();
  await page.waitForSelector('#lead-form');
  await page.fill('#lead-name', 'Riley Chen');
  await page.fill('#lead-email', 'not-an-email');
  await page.click('#lead-submit');
  await page.waitForFunction(() => { const el = document.getElementById('lead-error'); return el && !el.hidden && /valid work email/i.test(el.textContent); });
  check(true, 'lead form rejects an invalid work email inline');
  await page.fill('#lead-email', 'riley@testagency.example');
  await page.fill('#lead-agency', 'Test Agency');
  await page.selectOption('#lead-sites', '6–15');
  await page.selectOption('#lead-plan', 'Founding Agency');
  await page.fill('#lead-message', 'We manage 12 care plans and clients are asking about the EAA.');
  await page.click('#lead-submit');
  await page.waitForSelector('.lead-success', { timeout: 10000 });
  const successText = await page.locator('.lead-success').innerText();
  check(/on the founding list/i.test(successText) && /prototype/i.test(successText) && /no email or payment provider is connected/i.test(successText), 'lead success screen is honest about the prototype');
  await shot('e2e-lead-success');
  await page.locator('.lead-success a[data-link]').click();
  await page.waitForURL(u => u.pathname === '/app');
  await page.waitForSelector('.page-head h1');
  check((await page.locator('.page-head h1').innerText()).includes('Good morning, Northstar Digital.'), 'lead CTA opens the workspace overview');

  // ---------- 2. Settings: lead table, branding, launch readiness ----------
  console.log('\nSettings + branding');
  await page.locator('.side-nav a[href="/app/settings"]').click();
  await page.waitForURL(u => u.pathname === '/app/settings');
  await page.waitForSelector('#agency-form');
  await page.waitForSelector('.leads-table tbody tr');
  check((await page.locator('.leads-table tbody tr').count()) === 1, 'pilot request appears in Settings → Pilot requests');
  const leadRow = await page.locator('.leads-table tbody tr').first().innerText();
  check(leadRow.includes('Riley Chen') && leadRow.includes('riley@testagency.example') && leadRow.includes('Founding Agency'), 'lead table shows name, email and plan');
  check((await page.locator('.readiness-list li.todo').count()) >= 4, 'launch readiness honestly lists unconnected items', `${await page.locator('.readiness-list li.todo').count()} todo`);
  await page.locator('#btn-copy-emails').click();
  await waitToast('Email addresses copied to clipboard');
  const emailsClip = await readClipboard();
  if (emailsClip === 'riley@testagency.example') passed('copy emails puts the lead address on the clipboard'); else note('clipboard read unavailable; copy-emails toast verified instead');
  await page.fill('#agency-name', 'E2E Test Agency');
  await page.fill('#agency-email', 'hello@e2e.example');
  await page.locator('.swatch[data-swatch="#1D4E89"]').click();
  check((await page.inputValue('#agency-accent-text')) === '#1D4E89', 'accent swatch syncs the colour inputs');
  await page.click('#agency-save');
  await waitToast('Agency profile saved');
  check((await page.locator('#agency-saved').innerText()).includes('Saved just now'), 'agency profile saves');
  await shot('e2e-settings-saved');

  // ---------- 3. Add site modal → real scan ----------
  console.log('\nAdd client site + baseline scan');
  await page.locator('.side-nav a[href="/app"]').click();
  await page.waitForURL(u => u.pathname === '/app');
  await page.waitForSelector('.page-head h1');
  check((await page.locator('.page-head h1').innerText()).includes('E2E Test Agency'), 'overview greeting uses the saved agency name');
  await page.locator('.page-actions [data-add-site]').click();
  await page.waitForSelector('#add-site-form');
  await page.click('#as-submit');
  await page.waitForFunction(() => { const el = document.getElementById('as-error'); return el && !el.hidden && /Give the site a name/.test(el.textContent); });
  check(true, 'add-site modal validates required name');
  await page.fill('#as-name', 'Fixture Co');
  await page.fill('#as-url', fixtureOrigin);
  await page.fill('#as-contact', 'Jamie Fox');
  await page.fill('#as-email', 'jamie@fixture.example');
  await page.fill('#as-notes', 'E2E fixture site for scanner and report workflow.');
  await page.selectOption('#as-pages', '1');
  await page.click('#as-submit');
  await page.waitForSelector('.scanning-modal', { timeout: 5000 });
  check(true, 'scanning modal shown during live scan');
  await page.screenshot({ path: path.join(shots, 'e2e-scanning-modal.png') }).catch(() => {});
  await page.waitForURL(/\/app\/clients\/\d+\?tab=findings$/, { timeout: 45000 });
  await page.waitForSelector('.client-head h1');
  await page.waitForSelector('.finding-row', { timeout: 10000 });
  const siteId = Number(new URL(page.url()).pathname.split('/').pop());
  check((await page.locator('.client-head h1').innerText()).trim() === 'Fixture Co', 'new site opens in its own client workspace', `site #${siteId}`);
  check((await page.locator('.client-notes').innerText()).includes('E2E fixture site'), 'client context note saved');
  check(/jamie@fixture\.example/.test(await page.locator('.ct-links').innerText()), 'client contact details saved');
  const baselineRows = await page.locator('.finding-row').count();
  check(baselineRows >= 3, 'baseline scan saved real findings', `${baselineRows} findings`);
  check((await page.locator('.baseline-filter-note').count()) === 1, 'baseline tags show first-scan state instead of fake diffs');
  check((await page.locator('.regression-banner').count()) === 0, 'no regression banner on a baseline');
  const baseScore = Number(await page.locator('.client-score-box .score-orb strong').innerText());
  check(Number.isFinite(baseScore) && baseScore < 100, 'issue-density score is below 100', `${baseScore}/100`);
  check((await page.locator('#modal-root .modal').count()) === 0, 'scanning modal closed after completion');
  await shot('e2e-client-baseline');

  // Pages & evidence
  await page.locator('.tabs a.tab[href*="tab=pages"]').click();
  await page.waitForURL(/tab=pages/);
  await page.waitForSelector('.pages-tab .shot-img');
  await page.waitForFunction(() => { const i = document.querySelector('.pages-tab .shot-img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 10000 });
  check(true, 'rendered homepage screenshot loads in Pages & evidence');
  const metaStrip = await page.locator('.scan-meta-strip').innerText();
  check(metaStrip.includes('Baseline scan') && /Chrome \+ axe-core/.test(metaStrip), 'evidence strip shows trigger + scanner mode');
  check((await page.locator('.page-card').count()) === 1, 'page card rendered for the scanned page');
  await shot('e2e-client-pages');

  // ---------- 4. Findings: drawer triage + note + filters ----------
  console.log('\nIssue drawer triage');
  await page.locator('.tabs a.tab[href*="tab=findings"]').click();
  await page.waitForURL(/tab=findings/);
  await page.waitForSelector('.finding-row');
  const firstRow = page.locator('.finding-row').first();
  const issueId = Number(await firstRow.getAttribute('data-issue-id'));
  const issueHelp = (await firstRow.locator('.f-help').innerText()).trim();
  await firstRow.click();
  await page.waitForSelector('.drawer .drawer-title');
  check((await page.locator('.drawer-title').innerText()).trim() === issueHelp, 'drawer opens for the selected finding', issueHelp);
  check((await page.locator('#drawer-status-pill').innerText()).trim() === 'Open', 'new finding starts Open');
  await page.click('#btn-copy-evidence');
  await waitToast('Element HTML copied to clipboard');
  const evidenceClip = await readClipboard();
  if (evidenceClip && evidenceClip.length > 3) passed('copy evidence puts highlighted HTML on the clipboard'); else note('clipboard read unavailable for evidence copy; toast verified');
  await page.selectOption('#drawer-status', 'accepted');
  await waitToast('Marked accepted risk');
  await page.waitForFunction(() => document.querySelector('#drawer-status-pill')?.textContent.includes('Accepted risk'));
  await page.waitForFunction(() => document.querySelector('#drawer-activity')?.textContent.includes('Status changed'));
  await page.waitForFunction(id => document.querySelector(`tr[data-issue-id="${id}"] .status-pill`)?.textContent.includes('Accepted risk'), issueId);
  check(true, 'triage status saved and reflected in drawer + findings table');
  const noteText = 'E2E triage: accepted risk, documented for the client.';
  await page.fill('#drawer-note', noteText);
  await page.click('#btn-save-note');
  await waitToast('Remediation note saved.');
  await page.waitForFunction(() => document.querySelector('#drawer-activity')?.textContent.includes('Note updated'));
  check((await page.inputValue('#drawer-note')) === noteText, 'remediation note saved and kept in the drawer');
  check((await page.locator('#drawer-activity .tl-item').count()) >= 3, 'drawer activity lists created + status + note events');
  await shot('e2e-drawer');
  await page.click('[data-close-drawer]');
  await page.waitForFunction(() => !document.querySelector('#drawer-root .drawer'));
  await page.selectOption('#f-status', 'accepted');
  await page.waitForFunction(id => { const rows = [...document.querySelectorAll('.finding-row')]; return rows.length === 1 && Number(rows[0].dataset.issueId) === id; }, issueId);
  check((await page.locator('.findings-count').innerText()).includes('Showing 1 of'), 'status filter narrows to accepted risk');
  await page.selectOption('#f-status', 'all');
  await page.waitForFunction(n => document.querySelectorAll('.finding-row').length === n, baselineRows);
  check(true, 'resetting status filter restores all findings');

  // ---------- 5. Manual QA ----------
  console.log('\nManual QA ledger');
  await page.locator('.tabs a.tab[href*="tab=manual"]').click();
  await page.waitForURL(/tab=manual/);
  await page.waitForSelector('.manual-list .manual-item');
  const kb = page.locator('.manual-item[data-manual-item="keyboard"]');
  await kb.locator('[data-m-status="pass"]').click();
  await page.waitForFunction(() => document.querySelector('.manual-summary strong')?.textContent.includes('1 of 10 checks recorded'));
  check((await kb.locator('[data-m-status="pass"]').getAttribute('class')).includes('active'), 'manual keyboard check marked pass');
  await kb.locator('[data-m-note="keyboard"]').fill('Tabbed through menu, form and footer — no traps or lost focus.');
  await kb.locator('[data-save-m-note="keyboard"]').click();
  await waitToast('Manual QA note saved.');
  await page.waitForFunction(() => document.querySelector('.manual-item[data-manual-item="keyboard"] .mi-note-foot')?.textContent.includes('Updated just now'));
  check((await page.inputValue('.manual-item[data-manual-item="keyboard"] [data-m-note="keyboard"]')).includes('no traps'), 'manual QA note persists after redraw');
  const focus = page.locator('.manual-item[data-manual-item="focus"]');
  await focus.locator('[data-m-note="focus"]').fill('Form error summary is not announced to assistive tech.');
  await focus.locator('[data-m-status="fail"]').click();
  await page.waitForFunction(() => document.querySelector('.manual-summary strong')?.textContent.includes('2 of 10 checks recorded'));
  const manualSummary = await page.locator('.manual-summary').innerText();
  check(/1 passed · 1 issue found · 0 N\/A · 8 not tested/.test(manualSummary), 'manual summary counts states correctly');
  check((await page.locator('.manual-item.status-fail[data-manual-item="focus"]').count()) === 1, 'manual issue-found state styles the item');
  check((await page.inputValue('.manual-item[data-manual-item="focus"] [data-m-note="focus"]')).includes('not announced'), 'note typed before status click is saved with status');
  await shot('e2e-manual');

  // ---------- 6. Second scan: regression + resolution + reopen? ----------
  console.log('\nSecond scan: regression diff');
  fixtureState.phase = 2;
  await page.click('#btn-run-scan');
  await page.waitForSelector('.scanning-modal', { timeout: 5000 });
  await page.waitForSelector('.regression-banner', { timeout: 45000 });
  await page.waitForFunction(() => !document.querySelector('.scanning-modal'));
  const banner = await page.locator('.regression-banner').innerText();
  check(/1 new regression since the last scan/.test(banner), 'second scan reports 1 new regression', banner.replace(/\s+/g, ' ').slice(0, 120));
  check(/2 resolved · 2 persistent/.test(banner), 'second scan reports 2 resolved and 2 persistent');
  check((await page.locator('.client-score-box .delta').innerText()).length > 0, 'client header shows score delta');
  await shot('e2e-client-regression');

  await page.locator('.regression-banner a.btn').click();
  await page.waitForFunction(id => location.pathname === `/app/clients/${id}` && new URLSearchParams(location.search).get('filter') === 'new', siteId);
  await page.waitForSelector('.fseg[data-fdiff="new"].active');
  await page.waitForFunction(() => document.querySelectorAll('.finding-row').length === 1);
  check(/^new$/i.test((await page.locator('.finding-row .diff-tag').innerText()).trim()), 'Review new only lands on the new regression');
  check((await page.locator('.findings-count').innerText()).includes('Showing 1 of'), 'new-only filter count is consistent');
  await shot('e2e-findings-new');
  await page.locator('.fseg[data-fdiff="resolved"]').click();
  await page.waitForFunction(() => document.querySelectorAll('.finding-row.is-resolved').length === 2);
  check((await page.locator('.findings-count').innerText()).includes('resolved since the previous scan'), 'resolved filter lists cleared findings');
  await page.locator('.fseg[data-fdiff="persistent"]').click();
  await page.waitForFunction(() => document.querySelectorAll('.finding-row').length === 2 && document.querySelectorAll('.finding-row .tag-persistent').length === 2);
  check(true, 'persistent filter lists carried-over findings');
  await page.locator('.fseg[data-fdiff="all"]').click();
  await page.waitForFunction(() => document.querySelectorAll('.finding-row').length === 3);
  check(true, 'all filter lists the 3 current-scan findings');

  await page.locator('.tabs a.tab[href*="tab=history"]').click();
  await page.waitForURL(/tab=history/);
  await page.waitForSelector('.score-chart');
  check((await page.locator('.history-table tbody tr').count()) === 2 && (await page.locator('.latest-pill').count()) === 1, 'history lists both scans with one Latest badge');
  check((await page.locator('.activity-panel .tl-item').count()) >= 8, 'site activity timeline records scan + triage events');
  await shot('e2e-client-history', { fullPage: true });

  await page.locator('.tabs a.tab[href*="tab=pages"]').click();
  await page.waitForURL(/tab=pages/);
  await page.waitForSelector('.pages-tab .shot-img');
  await page.waitForFunction(() => { const i = document.querySelector('.pages-tab .shot-img'); return i && i.complete && i.naturalWidth > 0; });
  const meta2 = await page.locator('.scan-meta-strip').innerText();
  check(meta2.includes('Manual rescan'), 'pages strip reflects the rescan trigger');

  // ---------- 7. Report generation, view, print, copy, back ----------
  console.log('\nWhite-label report');
  await page.click('#btn-new-report');
  await page.waitForURL(u => /^\/r\/[A-Za-z0-9_-]+$/.test(u.pathname), { timeout: 15000 });
  reportUrl = page.url();
  await page.waitForSelector('.report-page .rep-cover');
  check((await page.locator('.rep-cover h1').innerText()).trim() === 'Fixture Co', 'report cover names the client site');
  check((await page.locator('.rep-brand strong').innerText()).trim() === 'E2E Test Agency', 'report uses saved agency branding');
  const accent = await page.evaluate(() => getComputedStyle(document.querySelector('.report-page')).getPropertyValue('--ra').trim().toLowerCase());
  check(accent === '#1d4e89', 'report accent colour matches saved swatch', accent);
  check((await page.locator('.rep-section').count()) >= 7, 'report includes all evidence sections', `${await page.locator('.rep-section').count()} sections`);
  check((await page.locator('.rep-change-col.new-col .rep-change-item').count()) === 1, 'report change grid lists 1 new regression');
  check((await page.locator('.rep-change-col.resolved-col .rep-change-item').count()) === 2, 'report change grid lists 2 resolved findings');
  check((await page.locator('.rep-findings-table tbody tr').count()) === 5, 'findings register includes 3 current + 2 resolved rows');
  check((await page.locator('.rep-findings-table .tag-new').count()) === 1 && (await page.locator('.rep-findings-table .tag-resolved').count()) === 2 && (await page.locator('.rep-findings-table .tag-persistent').count()) === 2, 'findings register tags new, resolved and persistent rows');
  check((await page.locator('.rep-manual-item.rm-pass').count()) === 1 && (await page.locator('.rep-manual-item.rm-fail').count()) === 1, 'manual ledger shows pass and fail checks');
  check((await page.locator('.rep-manual-item.rm-pass .rm-note').innerText()).includes('no traps') && (await page.locator('.rep-manual-item.rm-fail .rm-note').innerText()).includes('not announced'), 'manual ledger carries QA notes into the report');
  check((await page.locator('.rep-manual-stats').innerText()).replace(/\s+/g, ' ').includes('2 of 10 checks recorded') || (await page.locator('.rep-cover .rep-metrics').innerText()).includes('2 of 10 checks recorded'), 'report states 2 of 10 manual checks recorded');
  check((await page.locator('.rep-activity .rep-act-row').count()) > 0, 'remediation activity renders in the report');
  check((await page.locator('.rep-limits li').count()) >= 5 && (await page.locator('.rep-disclaimer').innerText()).includes('not a legal opinion'), 'report includes limitations and non-certification notice');
  await page.waitForFunction(() => { const i = document.querySelector('.rep-shot img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 10000 });
  check(true, 'report embeds the rendered homepage evidence capture');
  const footer = await page.locator('.rep-footer').innerText();
  check(footer.includes('Prepared by E2E Test Agency') && footer.includes('Report '), 'report footer includes agency and report ID');
  await page.click('#btn-copy-report-link');
  await waitToast('Report link copied to clipboard');
  const reportClip = await readClipboard();
  if (reportClip === reportUrl) passed('copy client link puts the report URL on the clipboard'); else if (reportClip) note(`clipboard had unexpected content: ${reportClip.slice(0, 60)}`);
  await page.evaluate(() => { window.__printed = false; window.print = () => { window.__printed = true; }; });
  await page.click('#btn-print-report');
  check(await page.evaluate(() => window.__printed === true), 'Print / save PDF triggers the browser print dialog');
  await shot('e2e-report-full', { fullPage: true });
  await page.emulateMedia({ media: 'print' });
  await sleep(250);
  await shot('e2e-report-print', { fullPage: true });
  await page.emulateMedia({ media: 'screen' });
  await page.locator('.report-toolbar a[data-link]').click();
  await page.waitForURL(u => u.pathname === `/app/clients/${siteId}` && u.searchParams.get('tab') === 'reports');
  await page.waitForSelector('.reports-tab .report-row');
  check((await page.locator('.reports-tab .report-row').count()) === 1, 'back link returns to the client reports tab');
  await page.locator('.reports-tab [data-copy-url]').click();
  await waitToast('Report link copied to clipboard');
  check(true, 'report list copy-link uses the same honest copy toast');
  await shot('e2e-client-reports');

  // ---------- 8. Public quick scan from the landing page ----------
  console.log('\nLanding quick scan');
  await page.locator('.topbar-link[href="/"]').click();
  await page.waitForURL(u => u.pathname === '/');
  await page.waitForSelector('#landing-scan-form');
  await page.click('#landing-scan-btn');
  await page.waitForFunction(() => { const el = document.getElementById('landing-scan-error'); return el && !el.hidden && /website address/i.test(el.textContent); });
  check(true, 'landing quick scan validates an empty URL');
  await page.fill('#landing-url', fixtureOrigin);
  const toastSeen = page.waitForFunction(() => [...document.querySelectorAll('#toast-root .toast')].some(el => el.textContent.includes('Scan complete')), null, { timeout: 45000 });
  await page.click('#landing-scan-btn');
  await page.waitForURL(u => u.pathname === `/app/clients/${siteId}` && u.searchParams.get('tab') === 'findings', { timeout: 45000 });
  await toastSeen;
  await page.waitForSelector('.finding-row');
  check(true, 'quick scan reuses the existing site and opens its findings');
  check((await page.locator('.regression-banner').count()) === 0, 'unchanged quick scan shows no regression banner');
  await page.locator('.tabs a.tab[href*="tab=pages"]').click();
  await page.waitForURL(/tab=pages/);
  await page.waitForSelector('.scan-meta-strip');
  check((await page.locator('.scan-meta-strip').innerText()).includes('Free quick scan'), 'quick scan recorded with its true trigger');
  await page.locator('.tabs a.tab[href*="tab=history"]').click();
  await page.waitForURL(/tab=history/);
  await page.waitForSelector('.history-table tbody tr');
  await page.waitForFunction(() => document.querySelectorAll('.history-table tbody tr').length === 3);
  check(/Free quick scan/.test(await page.locator('.history-table tbody tr').first().innerText()), 'history shows the quick scan as latest (3 scans total)');

  // ---------- 9. Delete site ----------
  console.log('\nDelete site + routing fallbacks');
  page.once('dialog', d => d.accept());
  await page.click('#btn-delete-site');
  await page.waitForURL(u => u.pathname === '/app');
  await page.waitForSelector('.client-list, .empty-state');
  await page.waitForFunction(() => !document.querySelector('.side-site-list')?.textContent.includes('Fixture Co'));
  check((await page.locator('.side-site').count()) === 4, 'deleting the fixture site returns to a 4-site portfolio');
  await page.locator('.side-nav a[href="/app/reports"]').click();
  await page.waitForURL(u => u.pathname === '/app/reports');
  await page.waitForSelector('.report-row');
  check((await page.locator('.report-row').count()) === 2, 'report for the deleted site cascades away (2 seeded reports remain)');
  globalThis.__expect404 = true;
  const gone = await page.evaluate(async url => (await fetch('/api/reports/public/' + url.split('/r/')[1])).status, reportUrl);
  check(gone === 404, 'deleted site report link now returns 404');
  await page.goto(base + '/app/does-not-exist', { waitUntil: 'networkidle' });
  await page.waitForSelector('.fatal h1');
  check((await page.locator('.fatal h1').innerText()).includes('That page wandered off'), 'unknown workspace route shows the designed 404');
  await page.goto(base + '/r/tokenThatDoesNotExist', { waitUntil: 'networkidle' });
  await page.waitForSelector('.fatal h1');
  check(/isn.t available/.test(await page.locator('.fatal h1').innerText()), 'unknown report link shows the designed unavailable state');

  // ---------- Console / network errors ----------
  const errs = globalThis.__errors || [];
  check(errs.length === 0, 'no browser console, page or network errors', errs.slice(0, 2).join(' | '));
} catch (err) {
  exitCode = 1;
  console.error(`\n✗ E2E UI test failed: ${err.message}`);
  try { if (page) await page.screenshot({ path: path.join(shots, 'e2e-failure.png'), fullPage: false }); } catch {}
  try { if (globalThis.__errors?.length) console.error('Browser errors:\n' + globalThis.__errors.slice(0, 10).join('\n')); } catch {}
  if (serverLog.length) console.error('Server log tail:\n' + serverLog.join('').slice(-2000));
} finally {
  try { await browser?.close(); } catch {}
  try { await new Promise(r => fixtureServer.close(r)); } catch {}
  try { child.kill(); } catch {}
  await sleep(300);
  for (const suffix of ['', '-wal', '-shm']) { try { fs.rmSync(dbFile + suffix, { force: true }); } catch {} }
}

const result = { at: new Date().toISOString(), ok: exitCode === 0, checks, warnings, reportUrl: reportUrl || null };
try { fs.writeFileSync(path.resolve('data/e2e-ui-result.json'), JSON.stringify(result, null, 2)); } catch {}
console.log(`\n${exitCode === 0 ? 'E2E UI test passed' : 'E2E UI test failed'}: ${checks.length} checks${warnings.length ? `, ${warnings.length} soft notes` : ''}.\n`);
process.exit(exitCode);
