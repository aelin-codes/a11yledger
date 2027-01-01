import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { normalizeUrl, isPrivateHost, assertPublicUrl, computeScores, browserAvailable, scanSite, makeKey } from '../src/scanner.js';

test('normalizeUrl: adds scheme, strips fragments/tracking, rejects non-http', () => {
  assert.equal(normalizeUrl('example.com'), 'https://example.com/');
  assert.equal(normalizeUrl('  http://Example.com/path/?utm_source=x&b=2#frag '), 'http://example.com/path?b=2');
  assert.equal(normalizeUrl('https://example.com/a/', 'https://base.test'), 'https://example.com/a');
  assert.equal(normalizeUrl('/about', 'https://example.com'), 'https://example.com/about');
  assert.throws(() => normalizeUrl(''), /Enter a website address/);
  assert.throws(() => normalizeUrl('ftp://example.com'), /Only http and https/);
  assert.throws(() => normalizeUrl('javascript:alert(1)'), /Only http and https/);
  assert.throws(() => normalizeUrl('http://'), /valid web address/);
});

test('isPrivateHost blocks loopback, RFC1918, link-local, metadata, IPv6 local', () => {
  for (const host of ['localhost', 'app.localhost', 'intranet.local', 'api.internal', 'metadata.google.internal', '127.0.0.1', '10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.169.254', '100.64.1.1', '0.0.0.0', '224.0.0.1', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1']) {
    assert.equal(isPrivateHost(host), true, `${host} should be private`);
  }
  for (const host of ['example.com', '8.8.8.8', '172.32.0.1', '172.15.255.255', '192.169.1.1', '203.0.114.10', '2606:4700:4700::1111']) {
    assert.equal(isPrivateHost(host), false, `${host} should be public`);
  }
});

test('assertPublicUrl rejects local/private hosts unless override is explicit', async () => {
  await assert.rejects(() => assertPublicUrl('http://127.0.0.1:3000/', { allowPrivate: false }), /publicly reachable/);
  await assert.rejects(() => assertPublicUrl('http://localhost/', { allowPrivate: false }), /publicly reachable/);
  await assert.rejects(() => assertPublicUrl('http://[::1]/', { allowPrivate: false }), /publicly reachable/);
  assert.equal(await assertPublicUrl('http://127.0.0.1:1234/', { allowPrivate: true }), true);
});

test('computeScores decreases as weighted issue density rises and maps to 0-100', () => {
  assert.equal(computeScores({ critical: 0, serious: 0, moderate: 0, minor: 0 }), 100);
  const minor = computeScores({ critical: 0, serious: 0, moderate: 0, minor: 1 });
  const mod = computeScores({ critical: 0, serious: 0, moderate: 1, minor: 0 });
  const serious = computeScores({ critical: 0, serious: 1, moderate: 0, minor: 0 });
  const critical = computeScores({ critical: 1, serious: 0, moderate: 0, minor: 0 });
  assert.ok(100 > minor && minor > mod && mod > serious && serious > critical && critical >= 0);
  assert.equal(computeScores({ critical: 100, serious: 100, moderate: 100, minor: 100 }), 0);
});

test('makeKey is stable and distinguishes rule, page and selector', () => {
  const a = makeKey('image-alt', 'https://x.test/', '.hero');
  assert.equal(a, makeKey('image-alt', 'https://x.test/', '.hero'));
  assert.equal(a.length, 24);
  assert.notEqual(a, makeKey('button-name', 'https://x.test/', '.hero'));
  assert.notEqual(a, makeKey('image-alt', 'https://x.test/about', '.hero'));
  assert.notEqual(a, makeKey('image-alt', 'https://x.test/', '.other'));
});

test('browser scanner finds real axe violations, crawls same-origin pages and captures a screenshot', { skip: browserAvailable() ? false : 'No Chrome/Chromium available on this machine' }, async () => {
  const prev = process.env.ALLOW_PRIVATE_SCANS;
  process.env.ALLOW_PRIVATE_SCANS = '1';
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (u.pathname === '/about') {
      return res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>About us</title></head><body><main><h1>About</h1><p>Clean second page.</p><a href="/">Home</a></main></body></html>');
    }
    return res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Scanner fixture</title></head><body><main><h1>Fixture</h1>
      <img src="/missing.png">
      <p><a href="/about">About page</a></p>
      <p><a href="/about" class="empty-link"></a></p>
      <button type="button" class="nameless"></button>
      <p style="color:#c8c8c8;background:#fff">Faint text that fails contrast.</p>
    </main></body></html>`);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    const result = await scanSite({ url: origin, maxPages: 2 });
    assert.equal(result.scannerMode, 'axe-playwright');
    assert.equal(result.pages.length, 2, 'crawls the linked same-origin page');
    assert.equal(result.pages.filter(p => !p.error && !p.failed).length, 2);
    assert.ok(result.pages[0].title.includes('Scanner fixture'));
    assert.ok(result.pages[0].screenshot && result.pages[0].screenshot.startsWith('data:image/jpeg;base64,'), 'homepage screenshot captured');
    assert.equal(result.pages[1].screenshot, null, 'only homepage gets a screenshot');
    const rules = new Set(result.findings.map(f => f.ruleId));
    for (const expected of ['image-alt', 'button-name', 'link-name', 'color-contrast']) assert.ok(rules.has(expected), `expected ${expected} finding, got: ${[...rules].join(', ')}`);
    assert.ok(result.score < 100 && result.score >= 0);
    assert.equal(result.issuesTotal, result.findings.length);
    assert.ok(result.findings.every(f => f.key && f.selector && f.pageUrl.startsWith(origin)));
    assert.equal(new Set(result.findings.map(f => f.key)).size, result.findings.length, 'findings deduplicated by key');
    assert.ok(result.durationMs > 0);
  } finally {
    await new Promise(r => server.close(r));
    if (prev === undefined) delete process.env.ALLOW_PRIVATE_SCANS; else process.env.ALLOW_PRIVATE_SCANS = prev;
  }
});
