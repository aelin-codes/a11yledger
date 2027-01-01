import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import net from 'node:net';
import crypto from 'node:crypto';
import * as cheerio from 'cheerio';
import axe from 'axe-core';
import { chromium } from 'playwright-core';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const UA = 'Mozilla/5.0 (compatible; A11yLedgerBot/1.0; +https://a11yledger.example) AppleWebKit/537.36 Chrome/131 Safari/537.36';

const WCAG = {
  '111': '1.1.1', '121': '1.2.1', '122': '1.2.2', '123': '1.2.3', '124': '1.2.4', '125': '1.2.5',
  '131': '1.3.1', '132': '1.3.2', '133': '1.3.3', '134': '1.3.4', '135': '1.3.5',
  '141': '1.4.1', '142': '1.4.2', '143': '1.4.3', '144': '1.4.4', '145': '1.4.5',
  '1410': '1.4.10', '1411': '1.4.11', '1412': '1.4.12', '1413': '1.4.13',
  '211': '2.1.1', '212': '2.1.2', '214': '2.1.4', '221': '2.2.1', '222': '2.2.2', '231': '2.3.1',
  '241': '2.4.1', '242': '2.4.2', '243': '2.4.3', '244': '2.4.4', '245': '2.4.5', '246': '2.4.6', '247': '2.4.7', '2411': '2.4.11',
  '251': '2.5.1', '252': '2.5.2', '253': '2.5.3', '254': '2.5.4', '257': '2.5.7', '258': '2.5.8',
  '311': '3.1.1', '312': '3.1.2', '321': '3.2.1', '322': '3.2.2', '323': '3.2.3', '324': '3.2.4', '326': '3.2.6',
  '331': '3.3.1', '332': '3.3.2', '333': '3.3.3', '334': '3.3.4', '337': '3.3.7', '338': '3.3.8',
  '411': '4.1.1', '412': '4.1.2', '413': '4.1.3',
};

const IMPACT_WEIGHT = { critical: 10, serious: 6, moderate: 3, minor: 1 };
const IMPACT_ORDER = { critical: 0, serious: 1, moderate: 2, minor: 3 };
const MAX_NODES_PER_RULE = 20;
const MAX_FINDINGS_PER_PAGE = 90;
const SKIP_EXT = /\.(pdf|jpe?g|png|gif|svg|webp|avif|ico|zip|rar|7z|mp[34]|m4a|wav|ogg|mov|avi|css|js|mjs|json|xml|rss|woff2?|ttf|eot|otf|docx?|xlsx?|pptx?|csv|ics)$/i;
const SKIP_PATH = /(logout|log-out|signout|sign-out|wp-login|wp-json|\/feed\/?$|replytocom=|\/cart\/add|\/checkout\/?$.*add|\/search\?)/i;
const TRACKING_PARAMS = /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$)/i;
const BLOCK_HOSTS = /(google-analytics|googletagmanager|doubleclick|googlesyndication|hotjar|clarity\.ms|segment\.(io|com)|connect\.facebook|facebook\.net|bat\.bing\.com|fullstory|mixpanel|amplitude|intercom|hubspot|drift\.com|tiktok|linkedin\.com\/px)/i;

export function makeKey(ruleId, pageUrl, selector) {
  return crypto.createHash('sha1').update(`${ruleId}|${pageUrl}|${selector}`).digest('hex').slice(0, 24);
}

export function normalizeUrl(input, base) {
  let raw = String(input || '').trim();
  if (!raw) throw new Error('Enter a website address.');
  const isRelative = base && /^(\/|\.\/|\.\.\/|\?)/.test(raw);
  if (!isRelative && !/^[a-z][a-z0-9+.-]*:/i.test(raw)) raw = `https://${raw}`;
  let u;
  try { u = new URL(raw, base); } catch { throw new Error('That does not look like a valid web address.'); }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('Only http and https addresses can be scanned.');
  u.hash = '';
  for (const k of [...u.searchParams.keys()]) if (TRACKING_PARAMS.test(k)) u.searchParams.delete(k);
  if (u.pathname.length > 1 && u.pathname.endsWith('/')) u.pathname = u.pathname.replace(/\/+$/, '');
  return u.href;
}

export function isPrivateHost(host) {
  const h = String(host || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!h) return true;
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.home.arpa')) return true;
  if (h === 'metadata.google.internal' || h === 'metadata') return true;
  if (net.isIPv4(h)) {
    const p = h.split('.').map(Number);
    return p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] >= 224 ||
      (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
      (p[0] === 198 && (p[1] === 18 || p[1] === 19)) || (p[0] === 192 && p[1] === 0 && p[2] === 0) ||
      (p[0] === 198 && p[1] === 51 && p[2] === 100) || (p[0] === 203 && p[1] === 0 && p[2] === 113);
  }
  if (net.isIPv6(h)) {
    if (h === '::' || h === '::1') return true;
    if (h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80')) return true;
    const mapped = h.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateHost(mapped[1]);
  }
  return false;
}

export async function assertPublicUrl(url, { allowPrivate = process.env.ALLOW_PRIVATE_SCANS === '1' } = {}) {
  let u;
  try { u = new URL(url); } catch { throw new Error('Invalid URL.'); }
  if (allowPrivate) return true;
  if (isPrivateHost(u.hostname)) throw new Error('Please scan a publicly reachable website. Local and private network addresses are blocked.');
  let addrs;
  try { addrs = await dns.lookup(u.hostname, { all: true, verbatim: true }); }
  catch { throw new Error(`We could not resolve ${u.hostname}. Check the address and try again.`); }
  if (!addrs.length || addrs.some(a => isPrivateHost(a.address))) throw new Error('That hostname resolves to a private network address, so it cannot be scanned.');
  return true;
}

function wcagFromTags(tags = []) {
  const out = [];
  for (const t of tags) {
    const m = /^wcag(\d+)$/i.exec(t);
    if (m && WCAG[m[1]] && !out.includes(WCAG[m[1]])) out.push(WCAG[m[1]]);
  }
  return out.slice(0, 4).join(', ');
}

function normImpact(v) {
  return ['critical', 'serious', 'moderate', 'minor'].includes(v) ? v : 'moderate';
}

function scoreForCounts(counts) {
  const weighted = counts.critical * IMPACT_WEIGHT.critical + counts.serious * IMPACT_WEIGHT.serious + counts.moderate * IMPACT_WEIGHT.moderate + counts.minor * IMPACT_WEIGHT.minor;
  return Math.max(0, Math.round(100 * Math.exp(-weighted / 38)));
}

export function computeScores(counts) {
  const weighted = counts.critical * IMPACT_WEIGHT.critical + counts.serious * IMPACT_WEIGHT.serious + counts.moderate * IMPACT_WEIGHT.moderate + counts.minor * IMPACT_WEIGHT.minor;
  return Math.max(0, Math.round(100 * Math.exp(-weighted / 38)));
}

function emptyCounts() { return { critical: 0, serious: 0, moderate: 0, minor: 0 }; }

function findingFrom({ pageUrl, ruleId, impact, help, description, wcag, selector, snippet, summary, html }) {
  const imp = normImpact(impact);
  return {
    key: makeKey(ruleId, pageUrl, selector),
    pageUrl, ruleId, impact: imp, help: String(help || ruleId).slice(0, 240),
    description: String(description || '').slice(0, 600), wcag: wcag || '',
    selector: String(selector || '').slice(0, 300), snippet: String(snippet || '').slice(0, 500),
    summary: String(summary || '').slice(0, 700), html: String(html || '').slice(0, 500),
  };
}

export function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean);
  for (const p of candidates) { try { if (fs.existsSync(p)) return p; } catch {} }
  try {
    const bundled = chromium.executablePath();
    if (bundled && fs.existsSync(bundled)) return bundled;
  } catch {}
  return null;
}

export function browserAvailable() { return Boolean(findBrowser()); }

function canonicalPageUrl(href, base) {
  try {
    const u = new URL(href, base);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    u.hash = '';
    for (const k of [...u.searchParams.keys()]) if (TRACKING_PARAMS.test(k)) u.searchParams.delete(k);
    if (u.pathname.length > 1 && u.pathname.endsWith('/')) u.pathname = u.pathname.replace(/\/+$/, '');
    return u.href;
  } catch { return null; }
}

function shouldFollow(href, startUrl) {
  try {
    const u = new URL(href, startUrl);
    const s = new URL(startUrl);
    if (u.origin !== s.origin) return null;
    if (SKIP_EXT.test(u.pathname) || SKIP_PATH.test(u.pathname + u.search)) return null;
    return canonicalPageUrl(u.href, startUrl);
  } catch { return null; }
}

function computePageScore(findings) {
  const counts = emptyCounts();
  for (const f of findings) counts[normImpact(f.impact)]++;
  return { counts, score: scoreForCounts(counts) };
}

function summarizeResult({ pages, findings, scannerMode, startedAt }) {
  const counts = emptyCounts();
  for (const f of findings) counts[normImpact(f.impact)]++;
  const okPages = pages.filter(p => !p.failed);
  let totalWeight = 0;
  for (const p of pages) {
    if (p.failed) { p.counts = emptyCounts(); p.issueCount = 0; p.score = 0; continue; }
    const pf = findings.filter(f => f.pageUrl === p.url);
    const res = computePageScore(pf);
    p.issueCount = pf.length; p.counts = res.counts; p.score = res.score;
    totalWeight += Object.entries(res.counts).reduce((s, [k, v]) => s + v * IMPACT_WEIGHT[k], 0);
  }
  const weightedAvg = okPages.length ? totalWeight / okPages.length : 0;
  const score = Math.max(0, Math.min(100, Math.round(100 * Math.exp(-weightedAvg / 38))));
  return {
    scannerMode, axeVersion: scannerMode === 'axe-playwright' ? axe.version : null,
    durationMs: Date.now() - startedAt, pages, findings, score, counts,
    critical: counts.critical, serious: counts.serious, moderate: counts.moderate, minor: counts.minor,
    issuesTotal: findings.length,
  };
}

async function scanPageWithBrowser(context, pageUrl, { screenshot = false } = {}) {
  const page = await context.newPage();
  const started = Date.now();
  try {
    page.setDefaultTimeout(24000);
    page.on('dialog', d => d.dismiss().catch(() => {}));
    const resp = await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 24000 });
    if (resp && resp.status() >= 400) throw new Error(`Page returned HTTP ${resp.status()}`);
    await page.waitForTimeout(650);
    const finalUrl = canonicalPageUrl(page.url(), pageUrl) || pageUrl;
    const title = (await page.title().catch(() => '')) || finalUrl;
    const rawLinks = await page.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href')).filter(Boolean)).catch(() => []);
    await page.addScriptTag({ content: axe.source });
    const raw = await page.evaluate(async (tags) => {
      const results = await window.axe.run(document, {
        runOnly: { type: 'tag', values: tags },
        resultTypes: ['violations'],
        elementRef: false,
      });
      return results.violations.map(v => ({
        id: v.id, impact: v.impact, help: v.help, description: v.description, tags: v.tags || [],
        nodes: (v.nodes || []).slice(0, 24).map(n => ({
          target: Array.isArray(n.target) ? n.target.map(t => Array.isArray(t) ? t.join(' ') : String(t)).join(' ') : String(n.target || ''),
          html: String(n.html || '').slice(0, 500),
          impact: n.impact || v.impact,
          failureSummary: String(n.failureSummary || '').slice(0, 650),
        })),
      }));
    }, AXE_TAGS);
    let shot = null;
    if (screenshot) {
      try {
        const buf = await page.screenshot({ type: 'jpeg', quality: 60, fullPage: false, timeout: 9000 });
        shot = `data:image/jpeg;base64,${buf.toString('base64')}`;
      } catch {}
    }
    const findings = [];
    let capped = false;
    for (const v of raw) {
      let n = 0;
      for (const node of v.nodes) {
        if (n >= MAX_NODES_PER_RULE || findings.length >= MAX_FINDINGS_PER_PAGE) { capped = true; break; }
        n++;
        const selector = node.target || v.id;
        findings.push(findingFrom({
          pageUrl: finalUrl, ruleId: v.id, impact: node.impact, help: v.help, description: v.description,
          wcag: wcagFromTags(v.tags), selector, snippet: node.html,
          summary: node.failureSummary, html: node.html,
        }));
      }
    }
    // dedupe identical keys
    const seen = new Set();
    const unique = findings.filter(f => !seen.has(f.key) && seen.add(f.key));
    return {
      page: { url: finalUrl, requestedUrl: pageUrl, title, screenshot: shot, ms: Date.now() - started, capped },
      links: rawLinks, findings: unique,
    };
  } finally {
    await page.close().catch(() => {});
  }
}

export async function scanSite({ url, maxPages = 3, onProgress } = {}) {
  const startedAt = Date.now();
  const startUrl = normalizeUrl(url);
  await assertPublicUrl(startUrl);
  const limit = Math.max(1, Math.min(12, Number(maxPages) || 3));
  if (findBrowser()) {
    try {
      return await runBrowserScan(startUrl, limit, onProgress, startedAt);
    } catch (err) {
      onProgress?.({ stage: 'fallback', message: 'Browser scanner unavailable, using static HTML checks.' });
      if (process.env.SCANNER_STRICT === '1') throw err;
    }
  }
  return runStaticScan(startUrl, limit, onProgress, startedAt);
}

async function runBrowserScan(startUrl, maxPages, onProgress, startedAt) {
  const exe = findBrowser();
  const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--ignore-certificate-errors'] });
  const pages = [];
  const allFindings = [];
  const seenUrls = new Set();
  const queue = [startUrl];
  const origin = new URL(startUrl).origin;
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1, userAgent: UA,
      ignoreHTTPSErrors: true, javaScriptEnabled: true,
      extraHTTPHeaders: { 'Accept-Language': 'en-US,en;q=0.9' },
    });
    await context.route('**/*', route => {
      try {
        const u = new URL(route.request().url());
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return route.continue();
        if (isPrivateHost(u.hostname) && process.env.ALLOW_PRIVATE_SCANS !== '1') return route.abort();
        if (BLOCK_HOSTS.test(u.href)) return route.abort();
        const rt = route.request().resourceType();
        if (rt === 'media' || rt === 'font') return route.abort();
        return route.continue();
      } catch { return route.continue(); }
    });
    while (queue.length && pages.length < maxPages) {
      const nextUrl = queue.shift();
      const cu = canonicalPageUrl(nextUrl, startUrl);
      if (!cu || seenUrls.has(cu)) continue;
      if (new URL(cu).origin !== origin) continue;
      seenUrls.add(cu);
      onProgress?.({ stage: 'scanning', url: cu, page: pages.length + 1, maxPages });
      try {
        const { page, links, findings } = await scanPageWithBrowser(context, cu, { screenshot: pages.length === 0 });
        seenUrls.add(page.url);
        pages.push(page);
        for (const f of findings) {
          if (allFindings.length < maxPages * MAX_FINDINGS_PER_PAGE) allFindings.push(f);
        }
        for (const href of links) {
          const follow = shouldFollow(href, nextUrl);
          if (follow && new URL(follow).origin === origin && !seenUrls.has(follow) && !queue.includes(follow)) queue.push(follow);
        }
      } catch (err) {
        pages.push({ url: cu, requestedUrl: cu, title: cu, error: String(err.message || err).slice(0, 240), screenshot: null, ms: 0, failed: true });
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }
  if (!pages.some(p => !p.failed && !p.error)) throw new Error('No pages could be scanned.');
  // drop failed pages without findings from aggregates? keep them visible in pages list, excluded from score average
  const okPages = pages.filter(p => !p.failed);
  const findings = allFindings.filter(f => okPages.some(p => p.url === f.pageUrl));
  return summarizeResult({ pages, findings, scannerMode: 'axe-playwright', startedAt });
}

function textOf($el) { return ($el.text().replace(/\s+/g, ' ').trim()); }

async function fetchHtml(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 18000);
  try {
    const res = await fetch(url, { redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml' } });
    if (!res.ok) throw new Error(`Page returned HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!/html|xhtml/i.test(ct) && ct) throw new Error('Page is not HTML.');
    return { html: (await res.text()).slice(0, 1_500_000), finalUrl: canonicalPageUrl(res.url, url) || url };
  } finally { clearTimeout(timer); }
}

function accessibleName($, el) {
  const $el = $(el);
  const aria = $el.attr('aria-label');
  if (aria && aria.trim()) return aria.trim();
  const labelledby = $el.attr('aria-labelledby');
  if (labelledby) {
    const txt = labelledby.split(/\s+/).map(id => textOf($(`#${id.replace(/[^a-zA-Z0-9_-]/g, '')}`))).join(' ').trim();
    if (txt) return txt;
  }
  const title = $el.attr('title'); if (title && title.trim()) return title.trim();
  const altImg = $el.find('img[alt]').map((_, i) => $(i).attr('alt')).get().join(' ').trim();
  if (altImg) return altImg;
  const text = textOf($el); if (text) return text;
  const value = $el.attr('value'); if (value && $el.is('input')) return value;
  return '';
}

function scanStaticPage(html, pageUrl, titleHint) {
  const $ = cheerio.load(html);
  const findings = [];
  const add = (ruleId, impact, help, description, wcag, selector, snippet, summary, htmlSnippet) => {
    findings.push(findingFrom({ pageUrl, ruleId, impact, help, description, wcag, selector, snippet, summary, html: htmlSnippet || snippet }));
  };
  const title = $('title').first().text().trim() || titleHint || pageUrl;
  const lang = $('html').first().attr('lang');
  if (!lang || !lang.trim()) add('html-has-lang', 'serious', 'html element must have a lang attribute', 'Ensure the page has a valid primary language so screen readers pronounce content correctly.', '3.1.1', 'html', '<html>', 'Fix any of the following: The <html> element does not have a lang attribute', '<html>');
  if (!title) add('document-title', 'serious', 'Documents must have <title> element to aid in navigation', 'Give the page a descriptive, unique title.', '2.4.2', 'head > title', '<head>', 'The document has no title element', '<head></head>');
  const vp = $('meta[name="viewport"]').attr('content') || '';
  if (/user-scalable\s*=\s*no/i.test(vp) || /maximum-scale\s*=\s*(1(\.0)?|0?\.\d+)\b/i.test(vp)) add('meta-viewport', 'serious', 'Zooming and scaling must not be disabled', 'Users with low vision rely on pinch zoom. Do not disable scaling.', '1.4.4', 'meta[name="viewport"]', `<meta name="viewport" content="${vp}">`, 'Fix any of the following: user-scalable="no" or maximum-scale is too low.', `<meta name="viewport" content="${vp}">`);

  $('img').slice(0, 60).each((i, el) => {
    const $el = $(el);
    if ($el.attr('alt') === undefined && $el.attr('role') !== 'presentation' && $el.attr('aria-hidden') !== 'true') {
      const src = $el.attr('src') || '';
      add('image-alt', 'critical', 'Images must have alternate text', 'Informative images need a text alternative; decorative images should use alt="".', '1.1.1', `img:nth-of-type(${i + 1})`, $el.toString().slice(0, 400), 'Fix any of the following: Element does not have an alt attribute, aria-label, or aria-labelledby.', $el.toString().slice(0, 500));
    }
  });

  const labelFor = new Set();
  $('label[for]').each((_, el) => labelFor.add($(el).attr('for')));
  const controls = $('input, select, textarea').slice(0, 80);
  let n = 0;
  controls.each((_, el) => {
    const $el = $(el); const type = ($el.attr('type') || '').toLowerCase();
    if ($el.is('input') && ['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) return;
    if ($el.attr('aria-hidden') === 'true' || $el.attr('tabindex') === '-1') return;
    const id = $el.attr('id');
    const hasLabel = (id && labelFor.has(id)) || $el.closest('label').length > 0 || ($el.attr('aria-label') || '').trim() || ($el.attr('aria-labelledby') || '').trim() || ($el.attr('title') || '').trim();
    if (!hasLabel) {
      n++;
      const tag = $el.is('select') ? 'select-name' : $el.is('textarea') ? 'textarea-name' : 'label';
      const sel = id ? `${el.tagName.toLowerCase()}#${id}` : `${el.tagName.toLowerCase()}[name="${$el.attr('name') || n}"]`;
      add(tag, 'critical', tag === 'label' ? 'Form elements must have labels' : `${tag === 'select-name' ? 'Select' : 'Textarea'} must have an accessible name`, 'Every form control needs a programmatic label so assistive technology can announce its purpose.', '4.1.2, 3.3.2', sel, $el.toString().slice(0, 400), 'Fix any of the following: element has no title attribute, aria-label, or associated label.', $el.toString().slice(0, 500));
    }
  });

  $('a[href]').slice(0, 100).each((i, el) => {
    const $el = $(el);
    if (!accessibleName($, el)) {
      add('link-name', 'serious', 'Links must have discernible text', 'A link needs an accessible name that describes its destination.', '2.4.4, 4.1.2', `a:nth-of-type(${i + 1})`, $el.toString().slice(0, 400), 'Fix any of the following: element has no text content, aria-label, or title.', $el.toString().slice(0, 500));
    }
  });

  $('button').slice(0, 60).each((i, el) => {
    const $el = $(el);
    if (!accessibleName($, el)) add('button-name', 'critical', 'Buttons must have discernible text', 'Icon-only buttons need an accessible name (aria-label or visually hidden text).', '4.1.2', `button:nth-of-type(${i + 1})`, $el.toString().slice(0, 400), 'Fix any of the following: element has no text content, aria-label, or title.', $el.toString().slice(0, 500));
  });

  $('iframe').slice(0, 20).each((i, el) => {
    const $el = $(el);
    if (!($el.attr('title') || '').trim() && !($el.attr('aria-label') || '').trim()) add('frame-title', 'moderate', 'Frames must have an accessible name', 'Give iframes a title that describes their content.', '4.1.2', `iframe:nth-of-type(${i + 1})`, $el.toString().slice(0, 400), 'Fix any of the following: iframe has no title or aria-label.', $el.toString().slice(0, 500));
  });

  if ($('[tabindex]').filter((_, el) => Number($(el).attr('tabindex')) > 0).length) {
    const el = $('[tabindex]').filter((_, e) => Number($(e).attr('tabindex')) > 0).first();
    add('tabindex', 'serious', 'Elements should not have tabindex greater than zero', 'Positive tabindex values disrupt natural focus order. Use 0 or DOM order.', '2.4.3', `${el.prop('tagName').toLowerCase()}[tabindex="${el.attr('tabindex')}"]`, el.toString().slice(0, 400), 'Fix any of the following: tabindex attribute is greater than zero.', el.toString().slice(0, 500));
  }
  return { title, findings, links: $('a[href]').map((_, el) => $(el).attr('href')).get().filter(Boolean) };
}

async function runStaticScan(startUrl, maxPages, onProgress, startedAt) {
  const pages = [];
  const findings = [];
  const seen = new Set();
  const queue = [startUrl];
  const origin = new URL(startUrl).origin;
  while (queue.length && pages.length < maxPages) {
    const cu = canonicalPageUrl(queue.shift(), startUrl);
    if (!cu || seen.has(cu) || new URL(cu).origin !== origin) continue;
    seen.add(cu);
    onProgress?.({ stage: 'scanning', url: cu, page: pages.length + 1, maxPages });
    try {
      const { html, finalUrl } = await fetchHtml(cu);
      const { title, findings: pageFindings, links } = scanStaticPage(html, finalUrl, cu);
      seen.add(finalUrl);
      pages.push({ url: finalUrl, requestedUrl: cu, title, screenshot: null, ms: 0, scannerMode: 'static' });
      for (const f of pageFindings) if (findings.length < maxPages * MAX_FINDINGS_PER_PAGE) findings.push(f);
      for (const href of links) {
        const follow = shouldFollow(href, cu);
        if (follow && new URL(follow).origin === origin && !seen.has(follow) && !queue.includes(follow)) queue.push(follow);
      }
    } catch (err) {
      pages.push({ url: cu, requestedUrl: cu, title: cu, error: String(err.message || err).slice(0, 240), screenshot: null, failed: true });
    }
  }
  if (!pages.some(p => !p.failed)) throw new Error('No pages could be scanned.');
  const okPages = pages.filter(p => !p.failed);
  return summarizeResult({ pages, findings: findings.filter(f => okPages.some(p => p.url === f.pageUrl)), scannerMode: 'static', startedAt });
}
