// End-to-end smoke test: in-memory demo DB, local fixture site, real scanner + full API flow.
// Run: npm run smoke   (no network access needed; uses ALLOW_PRIVATE_SCANS=1 for the fixture only)
import http from 'node:http';
import { createApp } from '../src/app.js';

process.env.ALLOW_PRIVATE_SCANS = '1';
process.env.QUICK_SCAN_LIMIT = '0';

const passed = [];
function assert(cond, message) { if (!cond) throw new Error(`Assertion failed: ${message}`); }
function ok(name) { passed.push(name); console.log(`  ✓ ${name}`); }

// ---------- Fixture site ----------
const fixtureState = { phase: 1 };
function fixtureHtml(pathname) {
  if (pathname === '/about') {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>About the fixture</title></head>
      <body><main><h1>About this fixture</h1><p>This page is intentionally clean so the crawler can follow a link to it.</p><a href="/">Back to fixture home</a></main></body></html>`;
  }
  if (pathname === '/pixel.svg') return '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#ccc"/></svg>';
  const firstOnly = fixtureState.phase === 1
    ? `<p class="low-contrast" style="color:#c9c9c9;background:#ffffff">This promotional note is far too faint to read comfortably.</p>
       <button id="only-first" type="button"><svg width="16" height="16" aria-hidden="true"><rect width="16" height="16" fill="currentColor"/></svg></button>`
    : `<p class="low-contrast" style="color:#222222;background:#ffffff">This promotional note now has readable contrast.</p>
       <button id="only-first" type="button">Read more</button>`;
  const secondOnly = fixtureState.phase === 2 ? '<input class="new-field" name="promo-field" type="text">' : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fixture home</title></head>
    <body><main><h1>Smoke test fixture</h1>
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
    return res.end(fixtureHtml('/pixel.svg'));
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fixtureHtml(u.pathname));
});
await new Promise(r => fixtureServer.listen(0, '127.0.0.1', r));
const fixtureOrigin = `http://127.0.0.1:${fixtureServer.address().port}`;

// ---------- App server (in-memory) ----------
const { handler, store } = createApp({ dbPath: ':memory:' });
const server = http.createServer((req, res) => { handler(req, res).catch(err => { console.error(err); try { res.writeHead(500); res.end('error'); } catch {} }); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

async function call(path, { method = 'GET', body, raw = false } = {}) {
  const res = await fetch(base + path, { method, headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined, body: body !== undefined ? JSON.stringify(body) : undefined });
  const type = res.headers.get('content-type') || '';
  const data = raw ? await res.text() : (type.includes('json') ? await res.json().catch(() => ({})) : await res.text());
  return { status: res.status, data };
}

try {
  console.log('\nA11yLedger smoke test');

  // 1. Static + health
  {
    const home = await call('/', { raw: true });
    assert(home.status === 200 && home.data.includes('A11yLedger') && home.data.includes('/app.js'), 'GET / serves index.html');
    const appRoute = await call('/app/clients/1?tab=findings', { raw: true });
    assert(appRoute.status === 200 && appRoute.data.includes('id="app"'), 'SPA deep link serves index.html');
    const css = await call('/css/app.css', { raw: true });
    assert(css.status === 200 && css.data.includes('.app-shell'), 'static CSS served');
    const missing = await call('/nope.js', { raw: true });
    assert(missing.status === 404, 'missing asset returns 404');
    ok('static routes');
    const health = await call('/api/health');
    assert(health.status === 200 && health.data.ok === true && typeof health.data.browserScanner === 'boolean', 'health endpoint');
    ok(`health (browser scanner: ${health.data.browserScanner ? 'available' : 'static fallback'})`);
  }

  // 2. Seeded workspace
  {
    const boot = await call('/api/bootstrap');
    assert(boot.status === 200 && boot.data.sites.length === 4 && boot.data.reports.length === 2, 'seeded bootstrap');
    assert(boot.data.agency.name === 'Northstar Digital' && boot.data.totals.regressions === 9, 'seeded totals');
    assert(boot.data.sites[0].latest_scan && boot.data.sites[0].diff && boot.data.sites[0].manual.total === 10, 'enriched site shape');
    ok('seeded demo workspace (4 sites, 2 reports, totals match)');
    const launch = await call('/api/launch-status');
    assert(launch.status === 200 && launch.data.paymentLinks && launch.data.scheduler === false, 'launch status shape');
    ok('launch status reports missing credentials honestly');
  }

  // 3. Leads
  {
    const bad = await call('/api/leads', { method: 'POST', body: { email: 'not-an-email' } });
    assert(bad.status === 400 && /valid work email/i.test(bad.data.error), 'invalid lead rejected');
    const created = await call('/api/leads', { method: 'POST', body: { name: 'Smoke Tester', email: 'smoke@agency.example', agency: 'Smoke Agency', sites: '6-15', plan: 'Founding Agency', message: 'Pilot request from smoke test.' } });
    assert(created.status === 201 && created.data.ok === true, 'lead created');
    const list = await call('/api/leads');
    assert(list.data.leads.length === 1 && list.data.leads[0].email === 'smoke@agency.example', 'lead listed');
    ok('pilot lead capture + validation');
  }

  // 4. Agency branding
  {
    const upd = await call('/api/agency', { method: 'PATCH', body: { name: 'Smoke Agency', contact_email: 'hello@smoke.example', accent: '#1D4E89' } });
    assert(upd.status === 200 && upd.data.agency.name === 'Smoke Agency' && upd.data.agency.accent === '#1D4E89', 'agency updated');
    ok('agency branding update');
  }

  // 5. Sites
  let siteId;
  {
    const create = await call('/api/sites', { method: 'POST', body: { name: 'Fixture Store', url: fixtureOrigin, contact_name: 'Test Contact', contact_email: 'test@fixture.example', notes: 'Smoke fixture site.' } });
    assert(create.status === 201 && create.data.site.id, 'site created');
    siteId = create.data.site.id;
    assert(create.data.site.manual.total === 10 && create.data.site.latest_scan === null, 'new site shape');
    const dup = await call('/api/sites', { method: 'POST', body: { name: 'Duplicate', url: fixtureOrigin + '/' } });
    assert(dup.status === 409, 'duplicate site rejected');
    const blocked = await call('/api/sites', { method: 'POST', body: { name: 'Bad scheme', url: 'ftp://example.com' } });
    assert(blocked.status === 400, 'unsupported scheme rejected');
    ok('add client site, duplicate + URL validation');
  }

  // 6. Baseline scan (real scanner)
  let scan1;
  {
    const started = Date.now();
    const res = await call(`/api/sites/${siteId}/scan`, { method: 'POST', body: { pages_limit: 2 } });
    assert(res.status === 200 && res.data.ok === true, `baseline scan completed (${res.status}: ${res.data.error || ''})`);
    scan1 = res.data;
    assert(scan1.pages === 2, `scanned 2 pages (got ${scan1.pages})`);
    assert(scan1.findings >= 3, `found >=3 findings (got ${scan1.findings})`);
    assert(scan1.score < 100, 'score below 100');
    assert(scan1.diff.isBaseline === true && scan1.diff.newCount === 0 && scan1.diff.resolvedCount === 0, 'first scan is baseline');
    const detail = await call(`/api/sites/${siteId}`);
    assert(detail.status === 200 && detail.data.latestScan && detail.data.issues.length === scan1.findings, 'site detail has latest scan + issues');
    assert(detail.data.latestScan.trigger === 'baseline', 'first scan is recorded as the baseline trigger');
    const rules = detail.data.issues.map(i => i.rule_id);
    for (const rule of ['image-alt', 'button-name', 'link-name']) assert(rules.includes(rule), `expected rule ${rule} in baseline (got ${rules.join(', ')})`);
    assert(detail.data.issues.every(i => i.diff === 'baseline'), 'all baseline issues tagged baseline');
    assert(detail.data.events.some(e => e.type === 'created'), 'created events recorded');
    const mode = scan1.scannerMode === 'static' ? 'static HTML fallback' : `Chrome + axe-core (${detail.data.latestScan.axe_version || '4.x'})`;
    ok(`baseline scan via ${mode}: score ${scan1.score}, ${scan1.findings} findings, ${((Date.now() - started) / 1000).toFixed(1)}s`);
  }

  // 7. Triage + manual QA
  {
    const detail = await call(`/api/sites/${siteId}`);
    const issue = detail.data.issues.find(i => i.rule_id === 'image-alt');
    const patched = await call(`/api/issues/${issue.id}`, { method: 'PATCH', body: { status: 'accepted' } });
    assert(patched.status === 200 && patched.data.issue.status === 'accepted', 'issue status saved');
    const noted = await call(`/api/issues/${issue.id}`, { method: 'PATCH', body: { note: 'Smoke triage note: decorative image, client accepted.' } });
    assert(noted.status === 200 && noted.data.issue.note.includes('Smoke triage'), 'issue note saved');
    assert(noted.data.events.some(e => e.type === 'status') && noted.data.events.some(e => e.type === 'note'), 'triage events recorded');
    const badStatus = await call(`/api/issues/${issue.id}`, { method: 'PATCH', body: { status: 'ignored' } });
    assert(badStatus.status === 400, 'invalid status rejected');
    const manual = await call(`/api/sites/${siteId}/manual/keyboard`, { method: 'PATCH', body: { status: 'pass', notes: 'Tab through menu, form and footer — no traps.' } });
    assert(manual.status === 200 && manual.data.item.status === 'pass' && manual.data.item.notes.includes('Tab through'), 'manual check saved');
    const badManual = await call(`/api/sites/${siteId}/manual/nope`, { method: 'PATCH', body: { status: 'pass' } });
    assert(badManual.status === 400, 'unknown manual check rejected');
    ok('finding triage + manual QA ledger');
  }

  // 8. Second scan: mutation → regression + resolution
  fixtureState.phase = 2;
  let scan2;
  {
    const res = await call(`/api/sites/${siteId}/scan`, { method: 'POST', body: { pages_limit: 2 } });
    assert(res.status === 200 && res.data.ok === true, `second scan completed (${res.status}: ${res.data.error || ''})`);
    scan2 = res.data;
    assert(scan2.diff.isBaseline === false, 'second scan is not baseline');
    assert(scan2.diff.newCount >= 1, `new regression detected (got ${scan2.diff.newCount})`);
    assert(scan2.diff.resolvedCount >= 1, `resolved finding detected (got ${scan2.diff.resolvedCount})`);
    const detail = await call(`/api/sites/${siteId}`);
    assert(detail.data.latestScan.trigger === 'manual', 'later scans are recorded as manual rescans');
    assert(detail.data.diff.newKeys.length === scan2.diff.newCount && detail.data.diff.resolvedRows.length === scan2.diff.resolvedCount, 'diff keys + resolved rows consistent');
    assert(detail.data.issues.some(i => i.diff === 'new'), 'new issue tagged new');
    assert(detail.data.issues.some(i => i.diff === 'persistent'), 'persistent issue tagged persistent');
    const resolvedRow = detail.data.diff.resolvedRows[0];
    assert(resolvedRow && resolvedRow.status === 'resolved', 'resolved issue auto-closed');
    const events = await call(`/api/issues/${resolvedRow.id}`);
    assert(events.data.events.some(e => e.type === 'auto_resolved'), 'auto_resolved event recorded');
    ok(`regression diff: +${scan2.diff.newCount} new, ${scan2.diff.resolvedCount} resolved, score ${scan1.score} → ${scan2.score}`);
  }

  // 9. Report lifecycle
  let report;
  {
    const created = await call(`/api/sites/${siteId}/reports`, { method: 'POST', body: {} });
    assert(created.status === 201 && created.data.report.token, 'report created');
    report = created.data.report;
    const pub = await call(`/api/reports/public/${report.token}`);
    assert(pub.status === 200 && pub.data.report.payload, 'public report fetched');
    const p = pub.data.report.payload;
    assert(p.agency.name === 'Smoke Agency' && p.agency.accent === '#1D4E89', 'report uses agency branding');
    assert(p.scan.score === scan2.score && p.diff.newCount === scan2.diff.newCount && p.diff.resolvedCount === scan2.diff.resolvedCount, 'report snapshot matches scan + diff');
    assert(p.findings.some(f => f.diff === 'new') && p.findings.some(f => f.diff === 'resolved') && p.findings.some(f => f.diff === 'persistent'), 'report includes new, resolved and persistent findings');
    assert(p.manual.length === 10 && p.manual.find(m => m.id === 'keyboard').status === 'pass', 'report includes manual ledger');
    assert(p.events.length > 0 && p.findings.every(f => !('html' in f)), 'report includes activity, strips raw html');
    assert(Array.isArray(p.scan.pages) && p.scan.pages.length === 2, 'report includes scanned pages');
    const boot = await call('/api/bootstrap');
    assert(boot.data.reports.some(r => r.token === report.token), 'report listed in workspace');
    const del = await call(`/api/reports/${report.id}`, { method: 'DELETE' });
    assert(del.status === 200, 'report deleted');
    const gone = await call(`/api/reports/public/${report.token}`);
    assert(gone.status === 404, 'deleted report link returns 404');
    ok('frozen white-label report create → public view → delete');
  }

  // 10. Quick scan endpoint (reuses site, rate limit disabled for smoke)
  {
    const quick = await call('/api/quick-scan', { method: 'POST', body: { url: fixtureOrigin, pages: 1 } });
    assert(quick.status === 200 && quick.data.ok === true && quick.data.siteId === siteId, `quick scan ok (${quick.status}: ${quick.data.error || ''})`);
    assert(quick.data.pages === 1 && quick.data.findings >= 1, 'quick scan result shape');
    const bad = await call('/api/quick-scan', { method: 'POST', body: { url: 'file:///etc/passwd' } });
    assert(bad.status === 400, 'quick scan rejects file:// URL');
    ok('free quick scan reuses site + returns diff');
  }

  // 11. Missing-resource behaviour
  {
    const nf = await call('/api/sites/99999');
    assert(nf.status === 404, 'missing site 404');
    const badJson = await fetch(base + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' });
    assert(badJson.status === 400, 'invalid JSON rejected');
    ok('404 + malformed JSON error handling');
  }

  console.log(`\nSmoke test passed: ${passed.length} checks.\n`);
} catch (err) {
  console.error(`\n✗ Smoke test failed: ${err.message}\n`);
  process.exitCode = 1;
} finally {
  await new Promise(r => server.close(r));
  await new Promise(r => fixtureServer.close(r));
  store.close();
}
