import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore, PLAN_LIMITS } from './store.js';
import { seedIfEmpty } from './seed.js';
import { scanSite, normalizeUrl, browserAvailable, assertPublicUrl } from './scanner.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2',
};

class AppError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  res.end(body);
}

async function readJson(req) {
  if (req.body !== undefined) {
    if (req.body === null || req.body === '') return {};
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
    try { return JSON.parse(String(req.body)); } catch { throw new AppError('Invalid JSON body.'); }
  }
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 1_000_000) { reject(new AppError('Request body too large.', 413)); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!size) return resolve({});
      try { const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); resolve(parsed && typeof parsed === 'object' ? parsed : {}); }
      catch { reject(new AppError('Invalid JSON body.')); }
    });
    req.on('error', reject);
  });
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  return String((Array.isArray(fwd) ? fwd[0] : fwd) || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

function timeAgo(iso) {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return 'just now';
  const m = Math.floor(ms / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function enrichSite(store, s) {
  const scans = store.listScans(s.id);
  const latest = scans.find(x => x.status === 'complete') || scans[0] || null;
  const prev = latest ? store.getPreviousScan(s.id, latest.id) : null;
  let diff = null;
  if (latest && latest.status === 'complete') {
    try { diff = store.getDiff(s.id, latest.id); } catch {}
  }
  let manual = { total: 0, done: 0, pass: 0, fail: 0, na: 0, notStarted: 0 };
  try {
    const items = store.getManualChecks(s.id);
    manual = {
      total: items.length,
      pass: items.filter(i => i.status === 'pass').length, fail: items.filter(i => i.status === 'fail').length,
      na: items.filter(i => i.status === 'na').length, notStarted: items.filter(i => i.status === 'not_started').length,
      done: items.filter(i => i.status !== 'not_started').length,
    };
  } catch {}
  return {
    ...s, scan_count: scans.filter(x => x.status === 'complete').length || s.scan_count || 0,
    latest_scan: latest ? { id: latest.id, score: latest.score, created_at: latest.created_at, critical: latest.critical, serious: latest.serious, moderate: latest.moderate, minor: latest.minor, issues_total: latest.issues_total, scanner_mode: latest.scanner_mode, pages_scanned: latest.pages_scanned, trigger: latest.trigger } : null,
    previous_scan: prev ? { id: prev.id, score: prev.score, created_at: prev.created_at } : null,
    score_delta: latest && prev ? latest.score - prev.score : null,
    diff: diff ? { isBaseline: diff.isBaseline, newCount: diff.newCount, resolvedCount: diff.resolvedCount, persistentCount: diff.persistentCount, scoreDelta: diff.scoreDelta } : null,
    manual,
  };
}

export function createApp({ store: providedStore, dbPath } = {}) {
  const store = providedStore || createStore(dbPath);
  seedIfEmpty(store);
  const rate = new Map();
  const RATE_LIMIT = Number(process.env.QUICK_SCAN_LIMIT || 6);
  const RATE_WINDOW = 10 * 60 * 1000;

  function checkRate(ip) {
    if (process.env.QUICK_SCAN_LIMIT === '0') return true;
    const now = Date.now();
    const arr = (rate.get(ip) || []).filter(t => now - t < RATE_WINDOW);
    if (arr.length >= RATE_LIMIT) { rate.set(ip, arr); return false; }
    arr.push(now); rate.set(ip, arr); return true;
  }

  async function handler(req, res) {
    const url = new URL(req.url, 'http://localhost');
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { pathname = url.pathname; }
    const method = req.method || 'GET';
    try {
      if (pathname.startsWith('/api/')) {
        await handleApi(req, res, method, pathname, url);
      } else {
        serveStatic(req, res, pathname);
      }
    } catch (err) {
      const status = err instanceof AppError ? err.status : 500;
      if (status >= 500) console.error(`[api] ${method} ${pathname}:`, err?.stack || err);
      if (!res.headersSent) sendJson(res, status, { error: status >= 500 ? 'Something went wrong on our side. Please try again.' : String(err.message || 'Request failed') });
      else { try { res.end(); } catch {} }
    }
  }

  async function handleApi(req, res, method, pathname, url) {
    if (method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, name: 'A11yLedger', browserScanner: browserAvailable(), node: process.version, time: new Date().toISOString() });
    }

    if (method === 'GET' && pathname === '/api/bootstrap') {
      const agency = store.getAgency();
      const sites = store.listSites().map(s => enrichSite(store, s));
      const scored = sites.filter(s => s.latest_scan);
      const totals = {
        sites: sites.length, scoredSites: scored.length,
        avgScore: scored.length ? Math.round(scored.reduce((n, s) => n + s.latest_scan.score, 0) / scored.length) : null,
        openIssues: sites.reduce((n, s) => n + (s.open_issues || 0), 0),
        openCritical: sites.reduce((n, s) => n + (s.open_critical || 0), 0),
        regressions: sites.reduce((n, s) => n + (s.diff && !s.diff.isBaseline ? s.diff.newCount : 0), 0),
        sitesWithRegressions: sites.filter(s => s.diff && !s.diff.isBaseline && s.diff.newCount > 0).length,
        manualDone: sites.reduce((n, s) => n + s.manual.done, 0), manualTotal: sites.reduce((n, s) => n + s.manual.total, 0),
        manualFail: sites.reduce((n, s) => n + s.manual.fail, 0),
      };
      const reports = store.listReports().slice(0, 50);
      return sendJson(res, 200, { agency, plan: PLAN_LIMITS[agency.plan] || PLAN_LIMITS.demo, totals, sites, reports, leadsCount: store.listLeads(500).length });
    }

    if (method === 'PATCH' && pathname === '/api/agency') {
      const body = await readJson(req);
      return sendJson(res, 200, { agency: store.updateAgency(body) });
    }

    if (method === 'POST' && pathname === '/api/leads') {
      const body = await readJson(req);
      try {
        const lead = store.createLead(body);
        return sendJson(res, 201, { ok: true, ...lead });
      } catch (e) { throw new AppError(e.message, 400); }
    }

    if (method === 'GET' && pathname === '/api/leads') {
      return sendJson(res, 200, { leads: store.listLeads(200) });
    }

    if (method === 'GET' && pathname === '/api/launch-status') {
      return sendJson(res, 200, {
        browserScanner: browserAvailable(),
        paymentLinks: {
          studio: Boolean(process.env.STRIPE_LINK_STUDIO), founding: Boolean(process.env.STRIPE_LINK_FOUNDING), network: Boolean(process.env.STRIPE_LINK_NETWORK),
        },
        emailProvider: Boolean(process.env.RESEND_API_KEY || process.env.SMTP_URL),
        appUrl: process.env.APP_URL || null,
        scheduler: Boolean(process.env.CRON_SECRET),
        demoWorkspace: store.getAgency()?.name === 'Northstar Digital' && store.listSites().some(s => /\.example$/.test(new URL(s.url).hostname)),
      });
    }

    if (method === 'GET' && pathname === '/api/reports') {
      return sendJson(res, 200, { reports: store.listReports().map(r => ({ ...r, public_url: `/r/${r.token}` })) });
    }

    if (method === 'POST' && pathname === '/api/quick-scan') {
      const ip = clientIp(req);
      if (!checkRate(ip)) throw new AppError('Too many scans from this connection. Wait a few minutes or book a walkthrough instead.', 429);
      const body = await readJson(req);
      const pages = Math.max(1, Math.min(3, Number(body.pages) || 2));
      let startUrl;
      try { startUrl = normalizeUrl(body.url); } catch (e) { throw new AppError(e.message, 400); }
      const agency = store.getAgency();
      const plan = PLAN_LIMITS[agency.plan] || PLAN_LIMITS.demo;
      let site = store.listSites().find(s => s.url === startUrl);
      if (!site) {
        const host = new URL(startUrl).hostname.replace(/^www\./, '');
        site = store.createSite({ name: host, url: startUrl, notes: 'Added via free homepage scan.', cadence: 'monthly', monitoring: 0 });
      }
      let result;
      try { result = await scanSite({ url: startUrl, maxPages: Math.min(pages, plan.maxPages) }); }
      catch (e) { throw new AppError(String(e.message || e), 422); }
      const saved = store.saveScanResult(site.id, result, { trigger: 'quick_scan', pagesLimit: Math.min(pages, plan.maxPages) });
      const diff = store.getDiff(site.id, saved.scanId);
      return sendJson(res, 200, { ok: true, siteId: site.id, scanId: saved.scanId, score: result.score, pages: result.pages.filter(p => !p.failed).length, findings: result.findings.length, diff: { isBaseline: diff.isBaseline, newCount: diff.newCount } });
    }

    const quickReport = /^\/api\/reports\/public\/([A-Za-z0-9_-]+)$/.exec(pathname);
    if (method === 'GET' && quickReport) {
      const report = store.getReportByToken(quickReport[1]);
      if (!report) throw new AppError('This report link is no longer available.', 404);
      return sendJson(res, 200, { report: { id: report.id, token: report.token, title: report.title, created_at: report.created_at, payload: report.payload } });
    }

    const reportDel = /^\/api\/reports\/(\d+)$/.exec(pathname);
    if (method === 'DELETE' && reportDel) {
      store.deleteReport(Number(reportDel[1]));
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/sites') {
      const body = await readJson(req);
      const agency = store.getAgency();
      const plan = PLAN_LIMITS[agency.plan] || PLAN_LIMITS.studio;
      const sites = store.listSites();
      if (sites.length >= plan.maxSites) throw new AppError(`Your ${plan.name} plan includes ${plan.maxSites} client sites. Remove a site or upgrade to add more.`, 402);
      let siteUrl;
      try { siteUrl = normalizeUrl(body.url); } catch (e) { throw new AppError(e.message, 400); }
      const dup = sites.find(s => s.url === siteUrl);
      if (dup) throw new AppError(`That site is already in your workspace as “${dup.name}”.`, 409);
      const host = new URL(siteUrl).hostname.replace(/^www\./, '');
      const site = store.createSite({
        name: String(body.name || host).trim().slice(0, 120) || host, url: siteUrl,
        contact_name: body.contact_name || '', contact_email: body.contact_email || '', notes: body.notes || '', cadence: body.cadence || 'monthly', monitoring: body.monitoring === 0 ? 0 : 1,
      });
      return sendJson(res, 201, { site: enrichSite(store, site) });
    }

    const siteMatch = /^\/api\/sites\/(\d+)$/.exec(pathname);
    if (siteMatch) {
      const id = Number(siteMatch[1]);
      if (method === 'GET') {
        const site = store.getSite(id); if (!site) throw new AppError('Client site not found.', 404);
        const scans = store.listScans(id);
        const latest = scans.find(s => s.status === 'complete') || null;
        const previous = latest ? store.getPreviousScan(id, latest.id) : null;
        let scan = null, issues = [], diff = null;
        if (latest) {
          scan = store.getScan(latest.id);
          diff = store.getDiff(id, latest.id);
          issues = store.getScanIssues(id, latest.id).map(i => ({
            ...i,
            diff: diff.isBaseline ? 'baseline' : (diff.newKeys.includes(i.key) ? 'new' : 'persistent'),
          }));
        }
        const SEPARATE_SCREENSHOTS = process.env.A11Y_OMIT_SCREENSHOTS_IN_DETAIL !== '1';
        if (scan && !SEPARATE_SCREENSHOTS) scan.pages.forEach(p => { p.screenshot = null; });
        return sendJson(res, 200, {
          site, agency: store.getAgency(), plan: PLAN_LIMITS[store.getAgency().plan] || PLAN_LIMITS.demo,
          scans: scans.map(s => ({ ...s, pages: undefined })), latestScan: scan, previousScan: previous ? { id: previous.id, score: previous.score, created_at: previous.created_at } : null,
          issues, diff, manual: store.getManualChecks(id), reports: store.listReports().filter(r => r.site_id === id),
          events: store.getSiteEvents(id, 25),
        });
      }
      if (method === 'PATCH') {
        const body = await readJson(req);
        const site = store.updateSite(id, body); if (!site) throw new AppError('Client site not found.', 404);
        return sendJson(res, 200, { site: enrichSite(store, site) });
      }
      if (method === 'DELETE') {
        const ok = store.deleteSite(id); if (!ok) throw new AppError('Client site not found.', 404);
        return sendJson(res, 200, { ok: true });
      }
    }

    const scanMatch = /^\/api\/sites\/(\d+)\/scan$/.exec(pathname);
    if (method === 'POST' && scanMatch) {
      const id = Number(scanMatch[1]);
      const site = store.getSite(id); if (!site) throw new AppError('Client site not found.', 404);
      const body = await readJson(req);
      const agency = store.getAgency(); const plan = PLAN_LIMITS[agency.plan] || PLAN_LIMITS.studio;
      const pagesLimit = Math.max(1, Math.min(plan.maxPages, Number(body.pages_limit || body.pages || 3)));
      let result;
      try { result = await scanSite({ url: site.url, maxPages: pagesLimit }); }
      catch (e) { throw new AppError(String(e.message || e), 422); }
      const trigger = body.trigger === 'baseline' || !store.getLatestScan(id) ? 'baseline' : 'manual';
      const saved = store.saveScanResult(id, result, { trigger, pagesLimit });
      const diff = store.getDiff(id, saved.scanId);
      return sendJson(res, 200, {
        ok: true, scanId: saved.scanId, score: result.score, scannerMode: result.scannerMode, durationMs: result.durationMs,
        pages: result.pages.filter(p => !p.failed).length, findings: result.findings.length,
        diff: { isBaseline: diff.isBaseline, newCount: diff.newCount, resolvedCount: diff.resolvedCount, scoreDelta: diff.scoreDelta },
      });
    }

    const manualMatch = /^\/api\/sites\/(\d+)\/manual\/([a-z-]+)$/.exec(pathname);
    if (method === 'PATCH' && manualMatch) {
      const id = Number(manualMatch[1]);
      if (!store.getSite(id)) throw new AppError('Client site not found.', 404);
      const body = await readJson(req);
      try { return sendJson(res, 200, { item: store.updateManualCheck(id, manualMatch[2], body) }); }
      catch (e) { throw new AppError(e.message, 400); }
    }

    const siteReportsMatch = /^\/api\/sites\/(\d+)\/reports$/.exec(pathname);
    if (method === 'POST' && siteReportsMatch) {
      const id = Number(siteReportsMatch[1]);
      const body = await readJson(req);
      try {
        const report = store.createReport(id, { title: body.title });
        return sendJson(res, 201, { report: { ...report, public_url: `/r/${report.token}` } });
      } catch (e) { throw new AppError(e.message, 400); }
    }

    const issueMatch = /^\/api\/issues\/(\d+)$/.exec(pathname);
    if (issueMatch) {
      const id = Number(issueMatch[1]);
      if (method === 'GET') {
        const issue = store.getIssue(id); if (!issue) throw new AppError('Finding not found.', 404);
        return sendJson(res, 200, { issue, events: store.getIssueEvents(id) });
      }
      if (method === 'PATCH') {
        const body = await readJson(req);
        try {
          const issue = store.updateIssue(id, { status: body.status, note: body.note });
          if (!issue) throw new AppError('Finding not found.', 404);
          return sendJson(res, 200, { issue, events: store.getIssueEvents(id) });
        } catch (e) { throw new AppError(e.message, e.status || 400); }
      }
    }

    throw new AppError('API route not found.', 404);
  }

  function serveStatic(req, res, pathname) {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { 'Content-Type': 'text/plain' }); return res.end('Method not allowed'); }
    let rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    let file = path.resolve(PUBLIC_DIR, rel);
    if (!file.startsWith(PUBLIC_DIR + path.sep) && file !== PUBLIC_DIR) { res.writeHead(403); return res.end('Forbidden'); }
    let exists = false; try { exists = fs.statSync(file).isFile(); } catch {}
    if (!exists) {
      if (path.extname(rel)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
      file = path.join(PUBLIC_DIR, 'index.html');
    }
    let data; try { data = fs.readFileSync(file); } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    const ext = path.extname(file).toLowerCase();
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': data.length, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
    if (rel === 'index.html' || ext === '.html') headers['Cache-Control'] = 'no-cache';
    else headers['Cache-Control'] = 'public, max-age=300';
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : data);
  }

  return { handler, store };
}

export { AppError };
