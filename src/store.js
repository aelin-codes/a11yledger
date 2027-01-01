import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { MANUAL_ITEMS, MANUAL_LABELS } from './manual-checklist.js';

const nowIso = () => new Date().toISOString();
const IMPACTS = ['critical', 'serious', 'moderate', 'minor'];
const ISSUE_STATUSES = ['open', 'resolved', 'accepted', 'false_positive'];
export const PLAN_LIMITS = {
  demo: { name: 'Demo workspace', maxSites: 50, maxPages: 8 },
  studio: { name: 'Studio', maxSites: 5, maxPages: 5 },
  founding: { name: 'Founding Agency', maxSites: 20, maxPages: 10 },
};

export function createStore(dbPath) {
  const file = dbPath || process.env.A11YLEDGER_DB || (process.env.VERCEL ? '/tmp/a11yledger.db' : 'data/a11yledger.db');
  if (file !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;');
  if (file !== ':memory:') { try { db.exec('PRAGMA journal_mode = WAL;'); } catch {} }

  db.exec(`
    CREATE TABLE IF NOT EXISTS agencies (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, contact_email TEXT DEFAULT '', accent TEXT DEFAULT '#0E5A43',
      plan TEXT DEFAULT 'founding', created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sites (
      id INTEGER PRIMARY KEY, agency_id INTEGER NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
      name TEXT NOT NULL, url TEXT NOT NULL, contact_name TEXT DEFAULT '', contact_email TEXT DEFAULT '',
      notes TEXT DEFAULT '', monitoring INTEGER DEFAULT 1, cadence TEXT DEFAULT 'monthly',
      created_at TEXT NOT NULL, last_scan_at TEXT, last_score INTEGER
    );
    CREATE TABLE IF NOT EXISTS scans (
      id INTEGER PRIMARY KEY, site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'complete', trigger TEXT DEFAULT 'manual', pages_limit INTEGER DEFAULT 3,
      scanner_mode TEXT DEFAULT 'axe-playwright', axe_version TEXT, score INTEGER DEFAULT 0,
      pages_scanned INTEGER DEFAULT 0, issues_total INTEGER DEFAULT 0, critical INTEGER DEFAULT 0,
      serious INTEGER DEFAULT 0, moderate INTEGER DEFAULT 0, minor INTEGER DEFAULT 0,
      duration_ms INTEGER DEFAULT 0, error TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS scan_pages (
      id INTEGER PRIMARY KEY, scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
      url TEXT NOT NULL, requested_url TEXT, title TEXT, score INTEGER DEFAULT 0, issue_count INTEGER DEFAULT 0,
      critical INTEGER DEFAULT 0, serious INTEGER DEFAULT 0, moderate INTEGER DEFAULT 0, minor INTEGER DEFAULT 0,
      screenshot TEXT, error TEXT, ms INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS issues (
      id INTEGER PRIMARY KEY, site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
      key TEXT NOT NULL, page_url TEXT NOT NULL, rule_id TEXT NOT NULL, impact TEXT NOT NULL,
      help TEXT, description TEXT, wcag TEXT, selector TEXT, snippet TEXT, summary TEXT, html TEXT,
      status TEXT NOT NULL DEFAULT 'open', note TEXT DEFAULT '',
      first_seen_scan INTEGER, last_seen_scan INTEGER, resolved_at TEXT,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, UNIQUE(site_id, key)
    );
    CREATE TABLE IF NOT EXISTS scan_issues (
      scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
      issue_id INTEGER NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
      PRIMARY KEY (scan_id, issue_id)
    );
    CREATE TABLE IF NOT EXISTS issue_events (
      id INTEGER PRIMARY KEY, issue_id INTEGER REFERENCES issues(id) ON DELETE CASCADE,
      site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
      type TEXT NOT NULL, detail TEXT, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS manual_checks (
      site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
      item_id TEXT NOT NULL, status TEXT DEFAULT 'not_started', notes TEXT DEFAULT '',
      updated_at TEXT, PRIMARY KEY (site_id, item_id)
    );
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY, agency_id INTEGER NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
      site_id INTEGER NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
      scan_id INTEGER NOT NULL, token TEXT NOT NULL UNIQUE, title TEXT, payload TEXT NOT NULL, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY, name TEXT, email TEXT NOT NULL, agency TEXT, sites TEXT, plan TEXT, message TEXT,
      source TEXT DEFAULT 'website', created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_scans_site ON scans(site_id, id);
    CREATE INDEX IF NOT EXISTS idx_issues_site ON issues(site_id);
    CREATE INDEX IF NOT EXISTS idx_scan_issues_issue ON scan_issues(issue_id);
    CREATE INDEX IF NOT EXISTS idx_events_site ON issue_events(site_id, id);
  `);

  function tx(fn) {
    db.exec('BEGIN IMMEDIATE');
    try { const r = fn(); db.exec('COMMIT'); return r; }
    catch (e) { try { db.exec('ROLLBACK'); } catch {} throw e; }
  }

  function getAgency() { return db.prepare('SELECT * FROM agencies ORDER BY id LIMIT 1').get(); }
  function updateAgency(fields) {
    const a = getAgency();
    const name = String(fields.name ?? a.name).trim().slice(0, 100) || a.name;
    const email = String(fields.contact_email ?? a.contact_email).trim().slice(0, 160);
    let accent = String(fields.accent ?? a.accent).trim();
    if (!/^#[0-9a-fA-F]{6}$/.test(accent)) accent = a.accent;
    db.prepare('UPDATE agencies SET name=?, contact_email=?, accent=? WHERE id=?').run(name, email, accent, a.id);
    return getAgency();
  }
  function createAgency({ name, contact_email = '', accent = '#0E5A43', plan = 'founding', createdAt = nowIso() }) {
    const r = db.prepare('INSERT INTO agencies (name, contact_email, accent, plan, created_at) VALUES (?,?,?,?,?)').run(name, contact_email, accent, plan, createdAt);
    return db.prepare('SELECT * FROM agencies WHERE id=?').get(Number(r.lastInsertRowid));
  }

  function listSites() {
    return db.prepare(`
      SELECT s.*, 
        (SELECT COUNT(*) FROM scans sc WHERE sc.site_id=s.id AND sc.status='complete') AS scan_count,
        (SELECT COUNT(*) FROM issues i WHERE i.site_id=s.id AND i.status='open') AS open_issues,
        (SELECT COUNT(*) FROM issues i WHERE i.site_id=s.id AND i.status='open' AND i.impact='critical') AS open_critical,
        (SELECT COUNT(*) FROM issues i WHERE i.site_id=s.id AND i.status='open' AND i.impact='serious') AS open_serious
      FROM sites s ORDER BY s.id
    `).all();
  }
  function getSite(id) { return db.prepare('SELECT * FROM sites WHERE id=?').get(Number(id)); }
  function createSite({ name, url, contact_name = '', contact_email = '', notes = '', cadence = 'monthly', monitoring = 1, agency_id, createdAt = nowIso() }) {
    const a = getAgency();
    const r = db.prepare(`INSERT INTO sites (agency_id, name, url, contact_name, contact_email, notes, cadence, monitoring, created_at)
      VALUES (?,?,?,?,?,?,?,?,?)`).run(agency_id || a.id, String(name).slice(0, 120), url, String(contact_name).slice(0, 120), String(contact_email).slice(0, 160), String(notes).slice(0, 1000), cadence, monitoring ? 1 : 0, createdAt);
    return getSite(Number(r.lastInsertRowid));
  }
  function updateSite(id, fields) {
    const s = getSite(id); if (!s) return null;
    const allowed = ['name', 'contact_name', 'contact_email', 'notes', 'cadence', 'monitoring'];
    const next = { ...s };
    for (const k of allowed) if (fields[k] !== undefined) next[k] = k === 'monitoring' ? (fields[k] ? 1 : 0) : String(fields[k]).slice(0, k === 'notes' ? 1000 : 160);
    db.prepare('UPDATE sites SET name=?, contact_name=?, contact_email=?, notes=?, cadence=?, monitoring=? WHERE id=?')
      .run(next.name, next.contact_name, next.contact_email, next.notes, next.cadence, next.monitoring, Number(id));
    return getSite(id);
  }
  function deleteSite(id) {
    const s = getSite(id); if (!s) return false;
    db.prepare('DELETE FROM sites WHERE id=?').run(Number(id));
    return true;
  }

  function listScans(siteId) {
    return db.prepare('SELECT * FROM scans WHERE site_id=? ORDER BY id DESC').all(Number(siteId));
  }
  function getScan(scanId) {
    const scan = db.prepare('SELECT * FROM scans WHERE id=?').get(Number(scanId)); if (!scan) return null;
    scan.pages = db.prepare('SELECT * FROM scan_pages WHERE scan_id=? ORDER BY id').all(Number(scanId));
    return scan;
  }
  function getLatestScan(siteId) {
    return db.prepare("SELECT * FROM scans WHERE site_id=? AND status='complete' ORDER BY id DESC LIMIT 1").get(Number(siteId));
  }
  function getPreviousScan(siteId, scanId) {
    return db.prepare("SELECT * FROM scans WHERE site_id=? AND status='complete' AND id<? ORDER BY id DESC LIMIT 1").get(Number(siteId), Number(scanId));
  }

  function saveScanResult(siteId, result, { trigger = 'manual', pagesLimit = 3, createdAt = nowIso() } = {}) {
    const site = getSite(siteId); if (!site) throw new Error('Site not found');
    const counts = result.counts || { critical: result.critical || 0, serious: result.serious || 0, moderate: result.moderate || 0, minor: result.minor || 0 };
    return tx(() => {
      const scanRes = db.prepare(`INSERT INTO scans (site_id, status, trigger, pages_limit, scanner_mode, axe_version, score, pages_scanned, issues_total, critical, serious, moderate, minor, duration_ms, error, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
        site.id, result.status || 'complete', trigger, pagesLimit, result.scannerMode || 'axe-playwright', result.axeVersion || null,
        result.score ?? 0, (result.pages || []).filter(p => !p.failed && !p.error).length, result.issuesTotal ?? (result.findings || []).length,
        counts.critical || 0, counts.serious || 0, counts.moderate || 0, counts.minor || 0, result.durationMs || 0, result.error || null, createdAt
      );
      const scanId = Number(scanRes.lastInsertRowid);
      const insPage = db.prepare(`INSERT INTO scan_pages (scan_id, url, requested_url, title, score, issue_count, critical, serious, moderate, minor, screenshot, error, ms)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
      for (const p of result.pages || []) {
        const c = p.counts || {};
        insPage.run(scanId, p.url, p.requestedUrl || p.url, p.title || p.url, p.score || 0, p.issueCount || 0, c.critical || 0, c.serious || 0, c.moderate || 0, c.minor || 0, p.screenshot || null, p.error || null, p.ms || 0);
      }
      const existing = db.prepare('SELECT * FROM issues WHERE site_id=?').all(site.id);
      const byKey = new Map(existing.map(i => [i.key, i]));
      const insIssue = db.prepare(`INSERT INTO issues (site_id, key, page_url, rule_id, impact, help, description, wcag, selector, snippet, summary, html, status, note, first_seen_scan, last_seen_scan, created_at, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
      const insEvent = db.prepare('INSERT INTO issue_events (issue_id, site_id, type, detail, created_at) VALUES (?,?,?,?,?)');
      const insLink = db.prepare('INSERT OR IGNORE INTO scan_issues (scan_id, issue_id) VALUES (?,?)');
      const present = new Set();
      const findings = result.findings || [];
      for (const f of findings) {
        if (!f || !f.key) continue;
        if (present.has(f.key)) continue;
        present.add(f.key);
        const prev = byKey.get(f.key);
        if (prev) {
          let status = prev.status, resolvedAt = prev.resolved_at;
          if (prev.status === 'resolved') {
            status = 'open'; resolvedAt = null;
            insEvent.run(prev.id, site.id, 'reopened', `Reappeared in scan #${scanId} — regression`, createdAt);
          }
          db.prepare(`UPDATE issues SET page_url=?, rule_id=?, impact=?, help=?, description=?, wcag=?, selector=?, snippet=?, summary=?, html=?, last_seen_scan=?, status=?, resolved_at=?, updated_at=? WHERE id=?`)
            .run(f.pageUrl, f.ruleId, f.impact, f.help, f.description, f.wcag || '', f.selector, f.snippet || '', f.summary || '', f.html || f.snippet || '', scanId, status, resolvedAt, createdAt, prev.id);
          insLink.run(scanId, prev.id);
        } else {
          const ir = insIssue.run(site.id, f.key, f.pageUrl, f.ruleId, f.impact, f.help, f.description, f.wcag || '', f.selector, f.snippet || '', f.summary || '', f.html || f.snippet || '', 'open', '', scanId, scanId, createdAt, createdAt);
          const issueId = Number(ir.lastInsertRowid);
          byKey.set(f.key, { id: issueId, key: f.key, status: 'open' });
          insLink.run(scanId, issueId);
          insEvent.run(issueId, site.id, 'created', `First detected in scan #${scanId}`, createdAt);
        }
      }
      const presentIds = new Set([...present].map(k => byKey.get(k)?.id).filter(Boolean));
      for (const i of existing) {
        if (presentIds.has(i.id)) continue;
        if (i.status === 'open') {
          db.prepare("UPDATE issues SET status='resolved', resolved_at=?, updated_at=? WHERE id=?").run(createdAt, createdAt, i.id);
          insEvent.run(i.id, site.id, 'auto_resolved', `Not detected in scan #${scanId}`, createdAt);
        }
      }
      db.prepare('UPDATE sites SET last_scan_at=?, last_score=? WHERE id=?').run(createdAt, result.score ?? 0, site.id);
      return { scanId, ...result };
    });
  }

  function getScanIssues(siteId, scanId) {
    return db.prepare(`
      SELECT i.*, si.scan_id AS seen_in_scan
      FROM issues i JOIN scan_issues si ON si.issue_id=i.id AND si.scan_id=?
      WHERE i.site_id=?
      ORDER BY CASE i.impact WHEN 'critical' THEN 0 WHEN 'serious' THEN 1 WHEN 'moderate' THEN 2 ELSE 3 END, i.page_url, i.rule_id, i.id
    `).all(Number(scanId), Number(siteId));
  }

  function getDiff(siteId, scanId) {
    const scan = db.prepare('SELECT * FROM scans WHERE id=?').get(Number(scanId));
    const prev = getPreviousScan(siteId, scanId);
    const curRows = getScanIssues(siteId, scanId);
    const curKeys = new Set(curRows.map(r => r.key));
    let prevRows = [], prevKeys = new Set();
    if (prev) {
      prevRows = getScanIssues(siteId, prev.id);
      prevKeys = new Set(prevRows.map(r => r.key));
    }
    const newKeys = [...curKeys].filter(k => !prevKeys.has(k));
    const resolvedKeys = prev ? [...prevKeys].filter(k => !curKeys.has(k)) : [];
    let resolvedRows = [];
    if (resolvedKeys.length) resolvedRows = db.prepare(`SELECT * FROM issues WHERE site_id=? AND key IN (${resolvedKeys.map(() => '?').join(',')}) ORDER BY id`).all(Number(siteId), ...resolvedKeys);
    return {
      isBaseline: !prev, previousScanId: prev?.id || null, previousScore: prev?.score ?? null, previousCreatedAt: prev?.created_at || null,
      score: scan?.score ?? null, scoreDelta: prev && scan ? (scan.score - prev.score) : null,
      newKeys, resolvedKeys, newCount: prev ? newKeys.length : 0, resolvedCount: resolvedKeys.length,
      persistentCount: prev ? [...curKeys].filter(k => prevKeys.has(k)).length : 0,
      currentCount: curRows.length, previousCount: prevRows.length, resolvedRows,
    };
  }

  function getIssue(id) { return db.prepare('SELECT * FROM issues WHERE id=?').get(Number(id)); }
  function updateIssue(id, { status, note, detail } = {}) {
    const issue = getIssue(id); if (!issue) return null;
    let nextStatus = issue.status, nextNote = issue.note || '';
    if (status !== undefined) { if (!ISSUE_STATUSES.includes(status)) throw new Error('Invalid issue status'); nextStatus = status; }
    if (note !== undefined) nextNote = String(note).slice(0, 1200);
    const now = nowIso();
    const resolvedAt = nextStatus === 'resolved' ? (issue.status === 'resolved' ? issue.resolved_at : now) : null;
    tx(() => {
      db.prepare('UPDATE issues SET status=?, note=?, resolved_at=?, updated_at=? WHERE id=?').run(nextStatus, nextNote, resolvedAt, now, issue.id);
      const insEvent = db.prepare('INSERT INTO issue_events (issue_id, site_id, type, detail, created_at) VALUES (?,?,?,?,?)');
      if (nextStatus !== issue.status) insEvent.run(issue.id, issue.site_id, 'status', `Marked ${nextStatus.replace('_', ' ')}${issue.status !== nextStatus ? ` (was ${issue.status.replace('_', ' ')})` : ''}${detail ? ` — ${String(detail).slice(0, 240)}` : ''}`, now);
      else if (nextNote !== (issue.note || '')) insEvent.run(issue.id, issue.site_id, 'note', 'Note updated', now);
    });
    return getIssue(id);
  }
  function getIssueEvents(issueId) { return db.prepare('SELECT * FROM issue_events WHERE issue_id=? ORDER BY id DESC LIMIT 20').all(Number(issueId)); }
  function getSiteEvents(siteId, limit = 30) {
    return db.prepare(`SELECT e.*, i.rule_id, i.help, i.page_url FROM issue_events e LEFT JOIN issues i ON i.id=e.issue_id WHERE e.site_id=? ORDER BY e.id DESC LIMIT ?`).all(Number(siteId), Number(limit));
  }

  function ensureManualChecks(siteId) {
    const ins = db.prepare('INSERT OR IGNORE INTO manual_checks (site_id, item_id, status, notes, updated_at) VALUES (?,?,?,?,?)');
    for (const it of MANUAL_ITEMS) ins.run(Number(siteId), it.id, 'not_started', '', nowIso());
  }
  function getManualChecks(siteId) {
    ensureManualChecks(siteId);
    const rows = db.prepare('SELECT * FROM manual_checks WHERE site_id=?').all(Number(siteId));
    const map = new Map(rows.map(r => [r.item_id, r]));
    return MANUAL_ITEMS.map(it => ({ ...it, status: map.get(it.id)?.status || 'not_started', notes: map.get(it.id)?.notes || '', updated_at: map.get(it.id)?.updated_at || null, statusLabel: MANUAL_LABELS[map.get(it.id)?.status || 'not_started'] }));
  }
  function updateManualCheck(siteId, itemId, { status, notes } = {}) {
    if (!MANUAL_ITEMS.some(i => i.id === itemId)) throw new Error('Unknown checklist item');
    ensureManualChecks(siteId);
    const cur = db.prepare('SELECT * FROM manual_checks WHERE site_id=? AND item_id=?').get(Number(siteId), itemId);
    const nextStatus = status !== undefined && MANUAL_LABELS[status] ? status : cur.status;
    const nextNotes = notes !== undefined ? String(notes).slice(0, 1500) : cur.notes;
    db.prepare('UPDATE manual_checks SET status=?, notes=?, updated_at=? WHERE site_id=? AND item_id=?').run(nextStatus, nextNotes, nowIso(), Number(siteId), itemId);
    return getManualChecks(siteId).find(i => i.id === itemId);
  }

  function createReport(siteId, { title } = {}) {
    const site = getSite(siteId); if (!site) throw new Error('Site not found');
    const scan = getLatestScan(siteId); if (!scan) throw new Error('Run a scan before creating a report.');
    const scanFull = getScan(scan.id);
    const agency = getAgency();
    const diff = getDiff(siteId, scan.id);
    const issues = getScanIssues(siteId, scan.id).map(i => ({
      ...i,
      diff: diff.isBaseline ? 'baseline' : (diff.newKeys.includes(i.key) ? 'new' : 'persistent'),
    }));
    // omit large html duplicates from payload except snippet, keep payload light
    const resolvedFindings = diff.isBaseline ? [] : (diff.resolvedRows || []).map(r => ({ ...r, diff: 'resolved', status: 'resolved' }));
    const findings = [...issues, ...resolvedFindings].map(({ html, ...rest }) => rest);
    const manual = getManualChecks(siteId);
    const events = getSiteEvents(siteId, 25);
    const payload = {
      version: 1, generatedAt: nowIso(),
      agency: { name: agency.name, contact_email: agency.contact_email, accent: agency.accent },
      site: { id: site.id, name: site.name, url: site.url, contact_name: site.contact_name, contact_email: site.contact_email, notes: site.notes },
      scan: { id: scan.id, score: scan.score, created_at: scan.created_at, trigger: scan.trigger, scanner_mode: scan.scanner_mode, axe_version: scan.axe_version, pages_scanned: scan.pages_scanned, issues_total: scan.issues_total, critical: scan.critical, serious: scan.serious, moderate: scan.moderate, minor: scan.minor, duration_ms: scan.duration_ms, pages: scanFull.pages },
      previousScan: diff.previousScanId ? { id: diff.previousScanId, score: diff.previousScore, created_at: diff.previousCreatedAt } : null,
      diff: { isBaseline: diff.isBaseline, scoreDelta: diff.scoreDelta, newCount: diff.newCount, resolvedCount: diff.resolvedCount, persistentCount: diff.persistentCount, currentCount: diff.currentCount, previousCount: diff.previousCount },
      findings, manual, events,
    };
    const token = crypto.randomBytes(9).toString('base64url');
    const finalTitle = String(title || `${site.name} — Accessibility evidence report`).slice(0, 160);
    const res = db.prepare('INSERT INTO reports (agency_id, site_id, scan_id, token, title, payload, created_at) VALUES (?,?,?,?,?,?,?)').run(agency.id, site.id, scan.id, token, finalTitle, JSON.stringify(payload), nowIso());
    return { id: Number(res.lastInsertRowid), token, title: finalTitle, created_at: nowIso() };
  }
  function listReports() {
    return db.prepare(`SELECT r.id, r.token, r.title, r.site_id, r.scan_id, r.created_at, s.name AS site_name, s.url AS site_url
      FROM reports r JOIN sites s ON s.id=r.site_id ORDER BY r.id DESC`).all();
  }
  function getReportByToken(token) {
    const r = db.prepare('SELECT * FROM reports WHERE token=?').get(String(token));
    if (!r) return null;
    try { return { ...r, payload: JSON.parse(r.payload) }; } catch { return null; }
  }
  function deleteReport(id) { db.prepare('DELETE FROM reports WHERE id=?').run(Number(id)); }

  function createLead({ name = '', email, agency = '', sites = '', plan = '', message = '', source = 'website' }) {
    const cleanEmail = String(email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) || cleanEmail.length > 180) throw new Error('Enter a valid work email.');
    const res = db.prepare('INSERT INTO leads (name, email, agency, sites, plan, message, source, created_at) VALUES (?,?,?,?,?,?,?,?)').run(
      String(name).slice(0, 120), cleanEmail, String(agency).slice(0, 140), String(sites).slice(0, 20), String(plan).slice(0, 60), String(message).slice(0, 1000), String(source).slice(0, 40), nowIso());
    return { id: Number(res.lastInsertRowid) };
  }
  function listLeads(limit = 100) { return db.prepare('SELECT * FROM leads ORDER BY id DESC LIMIT ?').all(Number(limit)); }

  function close() { try { db.close(); } catch {} }

  return {
    db, getAgency, updateAgency, createAgency, listSites, getSite, createSite, updateSite, deleteSite,
    listScans, getScan, getLatestScan, getPreviousScan, saveScanResult, getScanIssues, getDiff,
    getIssue, updateIssue, getIssueEvents, getSiteEvents,
    getManualChecks, updateManualCheck, ensureManualChecks,
    createReport, listReports, getReportByToken, deleteReport,
    createLead, listLeads, close,
  };
}
