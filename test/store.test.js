import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.js';
import { makeKey } from '../src/scanner.js';
import { seedIfEmpty } from '../src/seed.js';

function finding({ ruleId = 'image-alt', impact = 'critical', selector = '.hero', pageUrl = 'https://client.test/' } = {}) {
  return {
    key: makeKey(ruleId, pageUrl, selector), pageUrl, ruleId, impact,
    help: `Help for ${ruleId}`, description: 'Description', wcag: '1.1.1', selector,
    snippet: `<el class="${selector.replace(/^\./, '')}">`, summary: 'Why it failed', html: '<el>',
  };
}

function scanResult(findings, { score = 70, pageUrl = 'https://client.test/' } = {}) {
  const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  findings.forEach(f => counts[f.impact]++);
  return {
    scannerMode: 'axe-playwright', axeVersion: '4.14.1', durationMs: 1234, createdAt: new Date().toISOString(),
    pages: [{ url: pageUrl, requestedUrl: pageUrl, title: 'Client home', screenshot: 'data:image/jpeg;base64,AAAA', ms: 1200, score, issueCount: findings.length, counts }],
    findings, score, counts, issuesTotal: findings.length,
  };
}

function freshStore() {
  const store = createStore(':memory:');
  store.createAgency({ name: 'Test Agency', contact_email: 'hello@agency.test', accent: '#1D4E89', plan: 'founding' });
  const site = store.createSite({ name: 'Client Site', url: 'https://client.test', contact_name: 'Sam', contact_email: 'sam@client.test' });
  return { store, site };
}

test('seedIfEmpty builds the demo workspace, is idempotent, and seeded report includes resolved rows', () => {
  const store = createStore(':memory:');
  assert.equal(seedIfEmpty(store), true);
  assert.equal(seedIfEmpty(store), false);
  const sites = store.listSites();
  assert.equal(sites.length, 4);
  assert.equal(store.getAgency().name, 'Northstar Digital');
  assert.equal(store.listReports().length, 2);

  const reports = store.listReports();
  const vela = reports.find(r => /Vela/.test(r.title));
  const payload = store.getReportByToken(vela.token).payload;
  assert.equal(payload.diff.isBaseline, false);
  assert.ok(payload.findings.some(f => f.diff === 'new'));
  assert.ok(payload.findings.some(f => f.diff === 'resolved'));
  assert.ok(payload.findings.some(f => f.diff === 'persistent'));
  assert.equal(payload.manual.length, 10);
  assert.ok(payload.findings.every(f => !('html' in f)), 'raw html stripped from report payload');
  const harbor = reports.find(r => /Harbor/.test(r.title));
  const harborPayload = store.getReportByToken(harbor.token).payload;
  assert.equal(harborPayload.diff.isBaseline, false);
  assert.ok(harborPayload.scan.pages[0].screenshot.startsWith('data:image/svg+xml;base64,'), 'mock screenshot stored');
  const svg = Buffer.from(harborPayload.scan.pages[0].screenshot.split(',')[1], 'base64').toString('utf8');
  assert.ok(svg.includes('Harbor &amp; Pine'), 'ampersand escaped inside SVG screenshot');

  // Cedar Market has only a baseline scan in the seed; a fresh report must state that honestly.
  const baselineReport = store.createReport(3, {});
  const basePayload = store.getReportByToken(baselineReport.token).payload;
  assert.equal(basePayload.diff.isBaseline, true);
  assert.equal(basePayload.previousScan, null);
  assert.ok(basePayload.findings.every(f => f.diff === 'baseline'));
  assert.equal(basePayload.scan.score, 54);
  store.close();
});

test('saveScanResult + getDiff: baseline, persistent, resolved, new and reopen semantics', () => {
  const { store, site } = freshStore();
  const page = 'https://client.test/';
  const img = finding({ ruleId: 'image-alt', selector: '.hero' });
  const btn = finding({ ruleId: 'button-name', selector: '.menu-toggle' });
  const link = finding({ ruleId: 'link-name', selector: '.social' });

  // Baseline: three new issues
  const s1 = store.saveScanResult(site.id, scanResult([img, btn, link], { score: 61 }));
  let diff = store.getDiff(site.id, s1.scanId);
  assert.equal(diff.isBaseline, true);
  assert.equal(diff.newCount, 0);
  assert.equal(diff.resolvedCount, 0);
  assert.equal(diff.previousScanId, null);
  assert.equal(store.getScanIssues(site.id, s1.scanId).length, 3);

  // Triage: accept image, note it, then leave it alone
  const imgRow = store.getScanIssues(site.id, s1.scanId).find(i => i.key === img.key);
  store.updateIssue(imgRow.id, { status: 'accepted' });
  store.updateIssue(imgRow.id, { note: 'Decorative hero image accepted by client.' });
  let events = store.getIssueEvents(imgRow.id);
  assert.ok(events.some(e => e.type === 'status' && /accepted/.test(e.detail)));
  assert.ok(events.some(e => e.type === 'note'));
  assert.throws(() => store.updateIssue(imgRow.id, { status: 'bogus' }), /Invalid issue status/);

  // Scan 2: image persists, button disappears (auto-resolved), new form field appears
  const field = finding({ ruleId: 'label', selector: 'input[name="promo"]' });
  const s2 = store.saveScanResult(site.id, scanResult([img, link, field], { score: 55 }));
  diff = store.getDiff(site.id, s2.scanId);
  assert.equal(diff.isBaseline, false);
  assert.equal(diff.previousScanId, s1.scanId);
  assert.deepEqual(diff.newKeys, [field.key]);
  assert.deepEqual(diff.resolvedKeys, [btn.key]);
  assert.equal(diff.newCount, 1);
  assert.equal(diff.resolvedCount, 1);
  assert.equal(diff.persistentCount, 2);
  assert.equal(diff.scoreDelta, -6);
  assert.equal(diff.resolvedRows.length, 1);
  assert.equal(diff.resolvedRows[0].key, btn.key);
  assert.equal(diff.resolvedRows[0].status, 'resolved');

  const scan2Rows = store.getScanIssues(site.id, s2.scanId);
  const imgAfter = scan2Rows.find(i => i.key === img.key);
  assert.equal(imgAfter.status, 'accepted', 'accepted risk survives a rescan');
  const btnRow = store.getScanIssues(site.id, s1.scanId).find(i => i.key === btn.key);
  assert.equal(store.getIssue(btnRow.id).status, 'resolved');
  assert.ok(store.getIssueEvents(btnRow.id).some(e => e.type === 'auto_resolved'));

  // Scan 3: button returns (regression → reopened), image and link absent, new field persists
  const s3 = store.saveScanResult(site.id, scanResult([btn, field], { score: 40 }));
  diff = store.getDiff(site.id, s3.scanId);
  assert.equal(diff.newCount, 1, 'returning issue is new relative to the previous scan');
  assert.ok(diff.newKeys.includes(btn.key));
  assert.ok(diff.resolvedKeys.includes(img.key));
  assert.ok(diff.resolvedKeys.includes(link.key));
  const btnAfter = store.getIssue(btnRow.id);
  assert.equal(btnAfter.status, 'open', 'resolved issue reopens on regression');
  assert.ok(store.getIssueEvents(btnRow.id).some(e => e.type === 'reopened'));
  const linkRow = store.getScanIssues(site.id, s1.scanId).find(i => i.key === link.key);
  assert.equal(store.getIssue(linkRow.id).status, 'resolved');

  // Events are recorded per site, newest first
  const siteEvents = store.getSiteEvents(site.id, 50);
  assert.ok(siteEvents.length >= 8);
  assert.ok(siteEvents.some(e => e.type === 'reopened' && e.rule_id === 'button-name'));
  store.close();
});

test('manual QA ledger: defaults, updates, validation', () => {
  const { store, site } = freshStore();
  const checks = store.getManualChecks(site.id);
  assert.equal(checks.length, 10);
  assert.ok(checks.every(c => c.status === 'not_started' && c.notes === ''));
  const updated = store.updateManualCheck(site.id, 'keyboard', { status: 'fail', notes: 'Focus jumps past the promo field.' });
  assert.equal(updated.status, 'fail');
  assert.equal(updated.notes, 'Focus jumps past the promo field.');
  assert.ok(updated.updated_at);
  const notesOnly = store.updateManualCheck(site.id, 'keyboard', { notes: 'Updated note' });
  assert.equal(notesOnly.status, 'fail', 'notes-only update keeps status');
  assert.throws(() => store.updateManualCheck(site.id, 'not-real', { status: 'pass' }), /Unknown checklist item/);
  store.close();
});

test('createReport freezes snapshot, includes resolved findings and agency branding', () => {
  const { store, site } = freshStore();
  assert.throws(() => store.createReport(site.id), /Run a scan before creating a report/);
  const page = 'https://client.test/';
  const img = finding({ pageUrl: page });
  store.updateAgency({ name: 'Branded Studio', accent: '#8A3B2E' });
  store.saveScanResult(site.id, scanResult([img], { score: 72, pageUrl: page }));
  const btn = finding({ ruleId: 'button-name', selector: '.menu-toggle', pageUrl: page });
  store.saveScanResult(site.id, scanResult([btn], { score: 66, pageUrl: page }));

  const report = store.createReport(site.id, { title: 'Client Site — Q1 evidence' });
  assert.ok(report.token.length >= 10);
  const pub = store.getReportByToken(report.token);
  assert.equal(pub.payload.agency.name, 'Branded Studio');
  assert.equal(pub.payload.agency.accent, '#8A3B2E');
  assert.equal(pub.payload.scan.score, 66);
  assert.equal(pub.payload.previousScan.score, 72);
  assert.equal(pub.payload.diff.newCount, 1);
  assert.equal(pub.payload.diff.resolvedCount, 1);
  assert.equal(pub.payload.diff.scoreDelta, -6);
  const resolved = pub.payload.findings.find(f => f.diff === 'resolved');
  assert.ok(resolved && resolved.status === 'resolved' && resolved.rule_id === 'image-alt');
  assert.ok(pub.payload.findings.some(f => f.diff === 'new' && f.rule_id === 'button-name'));
  assert.equal(pub.payload.findings.length, 2);

  // Report is frozen: later triage/scan does not mutate payload
  const newIssue = store.getScanIssues(site.id, store.getLatestScan(site.id).id)[0];
  store.updateIssue(newIssue.id, { status: 'accepted', note: 'Changed after report was sent.' });
  const again = store.getReportByToken(report.token);
  assert.equal(again.payload.findings.find(f => f.diff === 'new').status, 'open');
  assert.equal(again.payload.events.length, pub.payload.events.length);

  // Deleting removes the public lookup
  store.deleteReport(report.id);
  assert.equal(store.getReportByToken(report.token), null);
  store.close();
});

test('leads validate email and list newest first', () => {
  const { store } = freshStore();
  assert.throws(() => store.createLead({ email: 'nope' }), /valid work email/);
  assert.throws(() => store.createLead({ email: 'a@b' }), /valid work email/);
  const a = store.createLead({ name: 'A', email: 'a@agency.test', plan: 'Studio' });
  const b = store.createLead({ name: 'B', email: 'b@agency.test', plan: 'Founding Agency' });
  const leads = store.listLeads();
  assert.equal(leads.length, 2);
  assert.equal(leads[0].id, b.id);
  assert.equal(leads[1].id, a.id);
  store.close();
});
