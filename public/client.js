import { icon, esc, api, fmtDate, relTime, scoreClass, deltaHtml, severityBadge, statusBadge, statusLabel, diffTag, guideFor, toast, copyText, pathOf, hostOf, emptyState, state, navigate } from './core.js';
import { shellHtml, bindShell, siteAvatar, scoreOrb, triggerLabel, modeLabel } from './dashboard.js';
import { runScanFlow, createReportAndGo, scoreChart } from './actions.js';

const TAB_IDS = ['findings', 'pages', 'manual', 'history', 'reports'];
const MANUAL_BTN = [['pass', 'Passed'], ['fail', 'Issue found'], ['na', 'N/A'], ['not_started', 'Not tested']];

export function closeDrawer() {
  const root = document.getElementById('drawer-root');
  if (root) root.innerHTML = '';
  document.body.classList.remove('drawer-open');
  state.drawer = null;
}

function pageOptions(plan, current) {
  const max = plan?.maxPages || 5;
  const opts = [1, 3, 5, 10].filter(n => n <= max);
  if (!opts.includes(max)) opts.push(max);
  const cur = opts.includes(Number(current)) ? Number(current) : (opts.includes(3) ? 3 : opts[0]);
  return opts.map(n => `<option value="${n}" ${n === cur ? 'selected' : ''}>${n} page${n === 1 ? '' : 's'}</option>`).join('');
}

export async function renderClient(app, siteId, { refresh = false } = {}) {
  if (!refresh) {
    app.innerHTML = `<div class="page-loading"><span class="spinner"></span><p>Loading client workspace…</p></div>`;
    window.scrollTo({ top: 0 });
  }
  let boot, data;
  try {
    [boot, data] = await Promise.all([api('/api/bootstrap'), api(`/api/sites/${siteId}`)]);
  } catch (ex) {
    app.innerHTML = `<div class="fatal"><div class="fatal-ico">${icon('alert', 28)}</div><h1>Client workspace not found</h1><p>${esc(ex.message)}</p><a class="btn btn-dark" href="/app" data-link>Back to portfolio ${icon('arrowRight', 16)}</a></div>`;
    const back = app.querySelector('[data-link]'); if (back) back.addEventListener('click', e => { e.preventDefault(); navigate('/app'); });
    return;
  }
  state.bootstrap = boot; state.site = data;
  const site = data.site, agency = data.agency, plan = data.plan;
  const scans = data.scans || [], latest = data.latestScan || null, previous = data.previousScan || null;
  const issues = data.issues || [], diff = data.diff || null, manual = data.manual || [], reports = data.reports || [];
  const sp = new URLSearchParams(location.search);
  const tab = TAB_IDS.includes(sp.get('tab')) ? sp.get('tab') : 'findings';
  const id = Number(site.id);
  if (!refresh || state.clientId !== id) {
    state.filters = { diff: sp.get('filter') === 'new' && diff && !diff.isBaseline ? 'new' : 'all', severity: 'all', status: 'all' };
    state.clientId = id;
  }
  if (!diff || diff.isBaseline) state.filters.diff = 'all';
  const manualDone = manual.filter(m => m.status !== 'not_started').length;

  const tabsHtml = latest ? `<nav class="tabs" aria-label="Client workspace tabs">
    <a class="tab ${tab === 'findings' ? 'active' : ''}" href="/app/clients/${id}?tab=findings" data-link>Findings <span class="tab-count">${issues.length}</span></a>
    <a class="tab ${tab === 'pages' ? 'active' : ''}" href="/app/clients/${id}?tab=pages" data-link>Pages &amp; evidence <span class="tab-count">${latest.pages.filter(p => !p.error).length}</span></a>
    <a class="tab ${tab === 'manual' ? 'active' : ''}" href="/app/clients/${id}?tab=manual" data-link>Manual QA <span class="tab-count">${manualDone}/${manual.length}</span></a>
    <a class="tab ${tab === 'history' ? 'active' : ''}" href="/app/clients/${id}?tab=history" data-link>Scan history <span class="tab-count">${scans.length}</span></a>
    <a class="tab ${tab === 'reports' ? 'active' : ''}" href="/app/clients/${id}?tab=reports" data-link>Reports <span class="tab-count">${reports.length}</span></a>
  </nav>` : '';

  const banner = latest && diff && !diff.isBaseline && diff.newCount > 0 ? `<div class="regression-banner">
    <span class="rb-ico">${icon('alert', 19)}</span>
    <div><strong>${diff.newCount} new regression${diff.newCount === 1 ? '' : 's'} since the last scan</strong><span>Score ${diff.scoreDelta > 0 ? '+' : ''}${diff.scoreDelta} vs ${fmtDate(previous.created_at)} (${previous.score}). ${diff.resolvedCount} resolved · ${diff.persistentCount} persistent.</span></div>
    <a class="btn btn-coral btn-sm" href="/app/clients/${id}?tab=findings&filter=new" data-link>Review new only ${icon('arrowRight', 15)}</a>
  </div>` : '';

  const scoreArea = latest ? `<div class="client-score-box">
      ${scoreOrb(latest.score, { size: 'md', sub: 'score' })}
      <div class="csb-meta"><span class="csb-label">Latest score</span>${diff && !diff.isBaseline ? deltaHtml(diff.scoreDelta) : '<span class="delta delta-flat">baseline scan</span>'}<small>${relTime(latest.created_at)} · scan #${latest.id}</small></div>
    </div>` : '';

  const content = `
    <div class="crumbs"><a href="/app" data-link>Portfolio</a>${icon('chevronRight', 12)}<span>${esc(site.name)}</span></div>
    <div class="client-head">
      <div class="client-id">
        ${siteAvatar(site.name, 'lg')}
        <div class="client-title">
          <div class="ct-name-row"><h1>${esc(site.name)}</h1>
            ${site.monitoring ? `<span class="pill pill-green">${icon('eye', 12)} Monitored</span>` : `<span class="pill pill-muted">One-off scan</span>`}
            <span class="pill pill-outline">${site.cadence === 'weekly' ? 'Weekly cadence' : 'Monthly cadence'}</span>
          </div>
          <div class="ct-links">
            <a href="${esc(site.url)}" target="_blank" rel="noopener noreferrer">${esc(hostOf(site.url))} ${icon('external', 13)}</a>
            ${site.contact_name ? `<span>${icon('user', 13)} ${esc(site.contact_name)}${site.contact_email ? ` · <a href="mailto:${esc(site.contact_email)}">${esc(site.contact_email)}</a>` : ''}</span>` : ''}
          </div>
        </div>
      </div>
      ${scoreArea}
    </div>
    ${site.notes ? `<p class="client-notes">${icon('info', 14)}<span>${esc(site.notes)}</span></p>` : ''}
    ${banner}
    <div class="client-toolbar">
      <div class="scan-controls">
        <label for="scan-pages" class="scan-label">Pages</label>
        <select id="scan-pages" aria-label="Number of pages to scan">${pageOptions(plan, latest?.pages_limit || 3)}</select>
        <button class="btn btn-dark" type="button" id="btn-run-scan">${icon('refresh', 16)} ${latest ? 'Run scan' : 'Run baseline scan'}</button>
      </div>
      <div class="toolbar-right">
        ${latest ? `<button class="btn btn-lime" type="button" id="btn-new-report">${icon('file', 16)} New report</button>` : ''}
        <button class="btn btn-icon-danger" type="button" id="btn-delete-site" title="Remove client site" aria-label="Remove ${esc(site.name)} from workspace">${icon('trash', 17)}</button>
      </div>
    </div>
    ${tabsHtml}
    <div id="tab-content"></div>`;

  app.innerHTML = shellHtml({ active: `client-${id}`, sites: boot.sites, agency, plan, content, topLabel: site.name });
  bindShell(plan);

  const tabContent = app.querySelector('#tab-content');
  const triggerScan = async pages => {
    await runScanFlow({ siteId: id, siteUrl: site.url, pages, onDone: async () => { state.filters = { diff: 'all', severity: 'all', status: 'all' }; await renderClient(app, id, { refresh: true }); } });
  };
  app.querySelector('#btn-run-scan').addEventListener('click', () => triggerScan(Number(app.querySelector('#scan-pages').value) || 3));
  app.querySelector('#btn-new-report')?.addEventListener('click', () => createReportAndGo(id));
  app.querySelector('#btn-delete-site').addEventListener('click', async () => {
    if (!window.confirm(`Remove “${site.name}” from this workspace? Its scans, findings and reports will be deleted.`)) return;
    try { await api(`/api/sites/${id}`, { method: 'DELETE' }); closeDrawer(); toast(`${site.name} removed from the workspace.`, 'success'); navigate('/app'); }
    catch (ex) { toast(ex.message, 'error'); }
  });

  if (!latest) {
    tabContent.innerHTML = emptyState({
      iconName: 'refresh', title: `No scan yet for ${site.name}`, text: 'Choose how many pages to scan above and run a baseline. We render the pages in Chrome, run axe-core WCAG 2.2 A/AA checks and save the evidence here.',
      cta: `<button class="btn btn-dark btn-lg" type="button" id="btn-first-scan">${icon('refresh', 18)} Run baseline scan</button>`,
    });
    tabContent.querySelector('#btn-first-scan').addEventListener('click', () => triggerScan(Number(app.querySelector('#scan-pages').value) || 3));
    return;
  }

  const onIssueChanged = async () => { await renderClient(app, id, { refresh: true }); };

  // ---------- Findings ----------
  function paintFindings() {
    const resolvedAll = (diff?.resolvedRows || []).map(r => ({ ...r, diff: 'resolved', status: 'resolved' }));
    const draw = () => {
      const f = state.filters;
      const isBaseline = Boolean(diff?.isBaseline);
      let source = f.diff === 'resolved' ? resolvedAll : issues;
      if (!isBaseline && f.diff !== 'all' && f.diff !== 'resolved') source = issues.filter(i => i.diff === f.diff);
      let rows = source.filter(i => (f.severity === 'all' || i.impact === f.severity) && (f.status === 'all' || i.status === f.status));
      const totalShown = f.diff === 'resolved' ? resolvedAll.length : issues.length;
      const activeFilter = f.diff !== 'all' || f.severity !== 'all' || f.status !== 'all';
      const segs = isBaseline ? '' : `<div class="filter-seg" role="group" aria-label="Filter by change">
        <button type="button" class="fseg ${f.diff === 'all' ? 'active' : ''}" data-fdiff="all">All <b>${issues.length}</b></button>
        <button type="button" class="fseg ${f.diff === 'new' ? 'active' : ''}" data-fdiff="new">New <b>${diff.newCount}</b></button>
        <button type="button" class="fseg ${f.diff === 'persistent' ? 'active' : ''}" data-fdiff="persistent">Persistent <b>${diff.persistentCount}</b></button>
        <button type="button" class="fseg ${f.diff === 'resolved' ? 'active' : ''}" data-fdiff="resolved">Resolved <b>${diff.resolvedCount}</b></button>
      </div>`;
      const rowsHtml = rows.length ? rows.map(i => `<tr class="finding-row ${i.diff === 'resolved' ? 'is-resolved' : ''}" data-issue-id="${i.id}" tabindex="0">
          <td>${severityBadge(i.impact)}</td>
          <td><div class="f-help">${esc(i.help)}</div><div class="f-meta"><span class="wcag-chip">WCAG ${esc(i.wcag || 'review')}</span><code>${esc(i.rule_id)}</code></div></td>
          <td><span class="page-pill" title="${esc(i.page_url)}">${esc(pathOf(i.page_url))}</span></td>
          <td>${diffTag(i.diff)}</td>
          <td>${statusBadge(i.status)}</td>
          <td class="nowrap muted">${fmtDate(i.created_at)}</td>
        </tr>`).join('') : `<tr><td colspan="6"><div class="table-empty">${icon('search', 22)}<strong>No findings match these filters.</strong><span>Try another severity, status or change filter.</span><button class="btn btn-outline btn-sm" type="button" data-clear-filters>Clear filters</button></div></td></tr>`;
      tabContent.innerHTML = `<div class="findings-panel">
        <div class="findings-toolbar">
          ${segs || `<div class="baseline-filter-note">${icon('info', 15)} Baseline scan — run a second scan to unlock New / Persistent / Resolved comparisons.</div>`}
          <div class="filter-selects">
            <select id="f-severity" aria-label="Filter by severity">
              <option value="all" ${f.severity === 'all' ? 'selected' : ''}>All severities</option>
              ${['critical', 'serious', 'moderate', 'minor'].map(s => `<option value="${s}" ${f.severity === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}
            </select>
            <select id="f-status" aria-label="Filter by status">
              <option value="all" ${f.status === 'all' ? 'selected' : ''}>All statuses</option>
              <option value="open" ${f.status === 'open' ? 'selected' : ''}>Open</option>
              <option value="accepted" ${f.status === 'accepted' ? 'selected' : ''}>Accepted risk</option>
              <option value="false_positive" ${f.status === 'false_positive' ? 'selected' : ''}>False positive</option>
              <option value="resolved" ${f.status === 'resolved' ? 'selected' : ''}>Resolved</option>
            </select>
          </div>
        </div>
        <div class="findings-count"><span>Showing <strong>${rows.length}</strong> of ${totalShown} finding${totalShown === 1 ? '' : 's'}${f.diff === 'resolved' ? ' resolved since the previous scan' : ''}</span><span class="fc-hint">Select a row to see evidence, fix steps and triage.</span></div>
        <div class="table-scroll"><table class="data-table findings-table">
          <thead><tr><th>Severity</th><th>Finding</th><th>Page</th><th>Change</th><th>Status</th><th>First seen</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table></div>
        ${isBaseline ? '' : `<div class="findings-foot">${icon('shield', 14)} <span><strong>New</strong> = not in the previous scan. <strong>Persistent</strong> = present in both. <strong>Resolved</strong> = no longer detected. Open a row to record an accepted risk or false positive with a note.</span></div>`}
      </div>`;
      tabContent.querySelectorAll('[data-fdiff]').forEach(b => b.addEventListener('click', () => { state.filters.diff = b.dataset.fdiff; draw(); }));
      tabContent.querySelector('#f-severity')?.addEventListener('change', e => { state.filters.severity = e.target.value; draw(); });
      tabContent.querySelector('#f-status')?.addEventListener('change', e => { state.filters.status = e.target.value; draw(); });
      tabContent.querySelector('[data-clear-filters]')?.addEventListener('click', () => { state.filters = { diff: 'all', severity: 'all', status: 'all' }; draw(); });
      tabContent.querySelectorAll('tr[data-issue-id]').forEach(tr => {
        const open = () => openIssueDrawer(Number(tr.dataset.issueId), { onChanged: onIssueChanged });
        tr.addEventListener('click', open);
        tr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      });
    };
    draw();
  }

  // ---------- Pages & evidence ----------
  function paintPages() {
    const scan = latest;
    const shot = scan.pages.find(p => p.screenshot);
    const pageCards = scan.pages.map((p, i) => `<article class="page-card ${p.error ? 'failed' : ''}">
      <div class="pc-top">
        <div><span class="pc-kicker">Page ${i + 1}</span><h4>${esc(p.title || p.url)}</h4><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(pathOf(p.url))} ${icon('external', 12)}</a></div>
        ${p.error ? '<span class="pc-failed">Failed</span>' : scoreOrb(p.score, { size: 'sm', sub: 'score' })}
      </div>
      ${p.error ? `<p class="pc-error">${icon('alert', 14)} ${esc(p.error)}</p>` : `<div class="pc-counts">
          ${p.critical ? `<span class="count-chip cc-critical">${p.critical} critical</span>` : ''}
          ${p.serious ? `<span class="count-chip cc-serious">${p.serious} serious</span>` : ''}
          ${p.moderate ? `<span class="count-chip cc-moderate">${p.moderate} moderate</span>` : ''}
          ${p.minor ? `<span class="count-chip cc-minor">${p.minor} minor</span>` : ''}
          ${p.issue_count === 0 ? `<span class="count-chip cc-zero">${icon('check', 12)} No automated violations</span>` : ''}
        </div>
        <div class="pc-bar"><span class="sc-${scoreClass(p.score)}" style="width:${Math.max(4, p.score)}%"></span></div>
        <span class="pc-foot">${p.issue_count} finding${p.issue_count === 1 ? '' : 's'} on this page</span>`}
    </article>`).join('');
    tabContent.innerHTML = `<div class="pages-tab">
      <div class="scan-meta-strip">
        <span class="sms-item"><b>Scan #${scan.id}</b></span>
        <span class="sms-item">${icon('clock', 14)} ${esc(fmtDate(scan.created_at, 'datetime'))}</span>
        <span class="sms-item">${icon('layers', 14)} ${esc(triggerLabel(scan.trigger))}</span>
        <span class="sms-item">${icon('code', 14)} ${scan.scanner_mode === 'static' ? 'Static HTML fallback' : `Chrome + axe-core ${esc(scan.axe_version || '4.14')}`}</span>
        <span class="sms-item">${icon('file', 14)} ${scan.pages_scanned} page${scan.pages_scanned === 1 ? '' : 's'} · ${(scan.duration_ms / 1000).toFixed(1)}s</span>
      </div>
      ${shot ? `<figure class="evidence-shot">
        <div class="shot-bar"><span class="shot-dots"><span></span><span></span><span></span></span><span class="shot-url">${icon('lock', 11)} ${esc(shot.url)}</span></div>
        <img class="shot-img" src="${esc(shot.screenshot)}" alt="Rendered homepage capture of ${esc(site.name)} from scan #${scan.id}">
        <figcaption>${icon('eye', 14)} Captured ${esc(fmtDate(scan.created_at, 'datetime'))}. Automated viewport screenshot of the rendered homepage — handy evidence when a client asks what you actually tested.</figcaption>
      </figure>` : `<div class="method-note">${icon('info', 16)}<span>This scan used the static HTML fallback, so no rendered screenshot is available. ${scan.scanner_mode === 'static' ? 'Only a subset of automated checks (language, alt text, labels, link/button names, iframe titles, viewport and tabindex) ran. Install Chrome and rescan for rendered-DOM checks and colour contrast.' : ''}</span></div>`}
      <div class="page-cards">${pageCards}</div>
      <div class="method-note">${icon('shield', 16)}<span><strong>How the score works.</strong> Each finding carries a weight by impact (critical 10, serious 6, moderate 3, minor 1). We average weighted findings per scanned page and map it to 0–100 with an exponential curve. It is a change-tracking signal, not a compliance percentage. Automated rules cannot judge alt-text quality, focus logic or plain language — that is what Manual QA is for.</span></div>
    </div>`;
  }

  // ---------- Manual QA ----------
  function paintManual() {
    const items = manual;
    const counts = { pass: 0, fail: 0, na: 0, not_started: 0 };
    items.forEach(i => counts[i.status]++);
    const done = items.length - counts.not_started;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    const draw = () => {
      const cs = { pass: 0, fail: 0, na: 0, not_started: 0 }; items.forEach(i => cs[i.status]++);
      const dn = items.length - cs.not_started;
      const p = items.length ? Math.round((dn / items.length) * 100) : 0;
      tabContent.innerHTML = `<div class="manual-wrap">
        <div class="manual-top">
          <div class="manual-summary"><div class="ms-bar"><span style="width:${p}%"></span></div><strong>${dn} of ${items.length} checks recorded</strong><span>${cs.pass} passed · ${cs.fail} issue${cs.fail === 1 ? '' : 's'} found · ${cs.na} N/A · ${cs.not_started} not tested</span></div>
          <div class="method-note compact">${icon('info', 15)}<span>These are human checks. Record what you tested and what you found — the client report shows them next to the automated findings, so nobody mistakes a clean scan for full compliance.</span></div>
        </div>
        <div class="manual-list">${items.map(it => `<article class="manual-item status-${it.status}" data-manual-item="${esc(it.id)}">
          <div class="mi-main">
            <div class="mi-head"><span class="mi-cat">${esc(it.category)}</span><span class="wcag-chip">WCAG ${esc(it.wcag)}</span></div>
            <h4>${esc(it.title)}</h4><p>${esc(it.desc)}</p>
          </div>
          <div class="mi-controls">
            <div class="status-seg" role="group" aria-label="Result for ${esc(it.title)}">
              ${MANUAL_BTN.map(([val, label]) => `<button type="button" class="seg-btn seg-${val} ${it.status === val ? 'active' : ''}" data-m-status="${val}" data-item-id="${esc(it.id)}">${label}</button>`).join('')}
            </div>
            <div class="mi-note">
              <textarea rows="2" data-m-note="${esc(it.id)}" placeholder="What did you test? What did you find?" aria-label="Notes for ${esc(it.title)}">${esc(it.notes || '')}</textarea>
              <div class="mi-note-foot"><span>${it.updated_at ? `Updated ${relTime(it.updated_at)}` : 'No notes yet'}</span><button class="btn btn-outline btn-sm" type="button" data-save-m-note="${esc(it.id)}">Save note</button></div>
            </div>
          </div>
        </article>`).join('')}</div>
      </div>`;
      tabContent.querySelectorAll('[data-m-status]').forEach(btn => btn.addEventListener('click', async () => {
        const itemId = btn.dataset.itemId; const item = items.find(i => i.id === itemId); if (!item) return;
        const ta = tabContent.querySelector(`[data-m-note="${itemId}"]`);
        const notes = ta ? ta.value : item.notes;
        const status = btn.dataset.mStatus;
        btn.disabled = true;
        try {
          const res = await api(`/api/sites/${id}/manual/${itemId}`, { method: 'PATCH', body: { status, notes } });
          Object.assign(item, res.item);
          draw();
        } catch (ex) { toast(ex.message, 'error'); btn.disabled = false; }
      }));
      tabContent.querySelectorAll('[data-save-m-note]').forEach(btn => btn.addEventListener('click', async () => {
        const itemId = btn.dataset.saveMNote; const item = items.find(i => i.id === itemId); if (!item) return;
        const ta = tabContent.querySelector(`[data-m-note="${itemId}"]`);
        btn.disabled = true;
        try {
          const res = await api(`/api/sites/${id}/manual/${itemId}`, { method: 'PATCH', body: { notes: ta.value } });
          Object.assign(item, res.item);
          toast('Manual QA note saved.', 'success');
          draw();
        } catch (ex) { toast(ex.message, 'error'); btn.disabled = false; }
      }));
    };
    draw();
  }

  // ---------- History ----------
  function paintHistory() {
    const chron = scans.slice().sort((a, b) => a.id - b.id);
    const prevScore = new Map();
    let prev = null;
    for (const s of chron) { prevScore.set(s.id, prev); prev = s; }
    const rows = scans.map(s => {
      const p = prevScore.get(s.id);
      const delta = p ? s.score - p.score : null;
      return `<tr>
        <td><strong>#${s.id}</strong>${s.id === latest.id ? ' <span class="latest-pill">Latest</span>' : ''}</td>
        <td class="nowrap">${esc(fmtDate(s.created_at, 'datetime'))}<br><small class="muted">${relTime(s.created_at)}</small></td>
        <td>${esc(triggerLabel(s.trigger))}</td>
        <td><span class="hist-score sc-${scoreClass(s.score)}">${s.score}</span></td>
        <td>${p ? deltaHtml(delta) : '<span class="delta delta-flat">baseline</span>'}</td>
        <td>${s.issues_total} total<br><small class="muted">${s.critical} crit · ${s.serious} serious · ${s.moderate} mod · ${s.minor} minor</small></td>
        <td>${s.pages_scanned}/${s.pages_limit}</td>
        <td class="nowrap">${(s.duration_ms / 1000).toFixed(1)}s</td>
        <td>${esc(modeLabel(s.scanner_mode))}</td>
      </tr>`;
    }).join('');
    tabContent.innerHTML = `<div class="history-tab">
      <section class="panel chart-panel">
        <div class="panel-head"><div><h2>Score over time</h2><p>Automated issue-density score across ${chron.length} scan${chron.length === 1 ? '' : 's'}. Higher is healthier; use the direction, not the absolute number, as your signal.</p></div></div>
        ${chron.length ? scoreChart(scans) : ''}
      </section>
      <section class="panel history-panel">
        <div class="panel-head"><div><h2>All scans</h2><p>Every run is kept, including the diff against the previous scan.</p></div></div>
        <div class="table-scroll"><table class="data-table history-table">
          <thead><tr><th>Scan</th><th>When</th><th>Trigger</th><th>Score</th><th>Change</th><th>Findings</th><th>Pages</th><th>Duration</th><th>Scanner</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </section>
      ${data.events?.length ? `<section class="panel activity-panel">
        <div class="panel-head"><div><h2>Remediation activity</h2><p>Status decisions, notes and automatic reopens across this site, newest first.</p></div></div>
        <div class="timeline">${eventsHtml(data.events, true)}</div>
      </section>` : ''}
    </div>`;
  }

  // ---------- Reports ----------
  function paintReports() {
    tabContent.innerHTML = `<div class="reports-tab">
      <div class="reports-tab-head">
        <div><h2>Client-ready evidence reports</h2><p>Each report freezes the latest scan, the diff, your triage notes and the manual QA ledger into a share-ready page branded as <strong>${esc(agency.name)}</strong>.</p></div>
        <button class="btn btn-lime" type="button" data-create-report>${icon('file', 16)} Generate new report</button>
      </div>
      ${reports.length ? `<div class="report-list">${reports.map(r => `<article class="report-row">
        <div class="report-ico">${icon('file', 20)}</div>
        <div class="report-main"><strong>${esc(r.title)}</strong><span>Generated ${esc(fmtDate(r.created_at, 'datetime'))} · snapshot of scan #${r.scan_id}</span></div>
        <div class="report-actions">
          <button class="btn btn-outline btn-sm" type="button" data-copy-url="/r/${esc(r.token)}">${icon('copy', 15)} Copy link</button>
          <a class="btn btn-dark btn-sm" href="/r/${esc(r.token)}" data-link>Open report ${icon('arrowUpRight', 15)}</a>
        </div>
      </article>`).join('')}</div>` : `<div class="panel">${emptyState({ iconName: 'file', title: 'No report for this site yet', text: 'Generate a report from the latest scan. You can send the private link to your client or print it straight to PDF.', cta: `<button class="btn btn-dark" type="button" data-create-report>${icon('file', 16)} Generate first report</button>` })}</div>`}
      <div class="method-note">${icon('info', 16)}<span><strong>Frozen snapshots.</strong> If you triage more findings or run another scan, generate a new report. Existing report links keep showing exactly what you sent.</span></div>
    </div>`;
    tabContent.querySelectorAll('[data-create-report]').forEach(b => b.addEventListener('click', () => createReportAndGo(id)));
  }

  if (tab === 'findings') paintFindings();
  else if (tab === 'pages') paintPages();
  else if (tab === 'manual') paintManual();
  else if (tab === 'history') paintHistory();
  else paintReports();
}

// ---------- Issue drawer ----------
function eventLabel(type) {
  return { created: 'First detected', auto_resolved: 'Auto-resolved', reopened: 'Regression reopened', status: 'Status changed', note: 'Note updated' }[type] || type;
}
function eventsHtml(events, withRule = false) {
  if (!events || !events.length) return '<span class="muted">No activity recorded yet.</span>';
  return events.map(e => `<div class="tl-item tl-${esc(e.type)}"><span class="tl-dot"></span><div><div class="tl-head"><strong>${esc(eventLabel(e.type))}</strong><span>${esc(fmtDate(e.created_at, 'datetime'))}</span></div>${withRule && e.rule_id ? `<span class="tl-rule">${esc(e.rule_id)} · ${esc(pathOf(e.page_url || ''))}</span>` : ''}<p>${esc(e.detail || '')}</p></div></div>`).join('');
}
function statusHint(s) {
  return { open: 'Still present and waiting for a fix.', resolved: 'Fix confirmed — or you have verified it elsewhere.', accepted: 'Risk understood and accepted by the client. Document why.', false_positive: 'Not a real barrier in this context. Document why so the decision is defensible.' }[s] || '';
}

export async function openIssueDrawer(issueId, { onChanged } = {}) {
  const root = document.getElementById('drawer-root');
  root.innerHTML = `<div class="drawer-backdrop"><aside class="drawer" role="dialog" aria-modal="true" aria-label="Finding details"><div class="drawer-loading"><span class="spinner"></span>Loading evidence…</div></aside></div>`;
  document.body.classList.add('drawer-open');
  const backdrop = root.querySelector('.drawer-backdrop');
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeDrawer(); });
  let res;
  try { res = await api(`/api/issues/${issueId}`); }
  catch (ex) { closeDrawer(); toast(ex.message || 'Could not load this finding.', 'error'); return; }
  let issue = res.issue, events = res.events || [];
  const guide = guideFor(issue.rule_id);
  const drawer = root.querySelector('.drawer');
  drawer.innerHTML = drawerHtml(issue, events, guide);
  bindDrawer();

  function drawerHtml(i, ev, g) {
    return `<div class="drawer-head">
      <div class="drawer-tags">${severityBadge(i.impact)}<span id="drawer-status-pill">${statusBadge(i.status)}</span></div>
      <button class="icon-btn" type="button" data-close-drawer aria-label="Close finding details">${icon('x', 20)}</button>
    </div>
    <h2 class="drawer-title">${esc(i.help)}</h2>
    <p class="drawer-desc">${esc(i.description || '')}</p>
    <div class="drawer-meta-grid">
      <div><span class="meta-label">Page</span><a class="meta-link" href="${esc(i.page_url)}" target="_blank" rel="noopener noreferrer">${esc(pathOf(i.page_url))} ${icon('external', 13)}</a></div>
      <div><span class="meta-label">WCAG criterion</span><span class="wcag-chip">${esc(i.wcag || 'Review manually')}</span></div>
      <div><span class="meta-label">Rule</span><code>${esc(i.rule_id)}</code></div>
      <div><span class="meta-label">Effort estimate</span><span class="effort-pill">${esc(g.effort)}</span></div>
    </div>
    <div class="triage-box">
      <div><label for="drawer-status">Triage status</label><select id="drawer-status">${['open', 'resolved', 'accepted', 'false_positive'].map(s => `<option value="${s}" ${i.status === s ? 'selected' : ''}>${statusLabel(s)}</option>`).join('')}</select></div>
      <p class="triage-hint" id="drawer-status-hint">${esc(statusHint(i.status))}</p>
    </div>
    <section class="drawer-section"><h4>Who this affects</h4><p>${esc(g.who)}</p></section>
    <section class="drawer-section"><h4>How to fix it</h4><ol class="fix-list">${g.fix.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section>
    <section class="drawer-section"><h4>Evidence</h4>
      <div class="code-block"><div class="code-head"><span>Highlighted element</span><button class="copy-mini" type="button" id="btn-copy-evidence">${icon('copy', 13)} Copy</button></div><pre id="evidence-code"><code>${esc(i.snippet || i.html || '—')}</code></pre></div>
      <div class="selector-line"><span>Selector</span><code>${esc(i.selector || '—')}</code></div>
      ${i.summary ? `<div class="failure-summary"><span>Why axe flagged it</span><p>${esc(i.summary)}</p></div>` : ''}
    </section>
    <section class="drawer-section"><h4>Remediation note</h4><textarea id="drawer-note" rows="3" placeholder="e.g. Assigned to the checkout sprint; waiting on theme release 4.3.">${esc(i.note || '')}</textarea><div class="note-actions"><button class="btn btn-dark btn-sm" type="button" id="btn-save-note">Save note</button></div></section>
    <section class="drawer-section"><h4>Activity</h4><div class="timeline" id="drawer-activity">${eventsHtml(ev)}</div></section>`;
  }

  function bindDrawer() {
    drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closeDrawer);
    const sel = drawer.querySelector('#drawer-status');
    sel?.addEventListener('change', async () => {
      const next = sel.value; const prev = issue.status; sel.disabled = true;
      try {
        const r = await api(`/api/issues/${issueId}`, { method: 'PATCH', body: { status: next } });
        issue = r.issue; events = r.events || [];
        drawer.querySelector('#drawer-status-pill').innerHTML = statusBadge(issue.status);
        drawer.querySelector('#drawer-status-hint').textContent = statusHint(issue.status);
        drawer.querySelector('#drawer-activity').innerHTML = eventsHtml(events);
        toast(`Marked ${statusLabel(next).toLowerCase()}${prev === next ? '' : ` (was ${statusLabel(prev).toLowerCase()})`}.`, 'success');
        if (onChanged) await onChanged();
      } catch (ex) { sel.value = prev; toast(ex.message, 'error'); }
      finally { if (document.body.contains(sel)) sel.disabled = false; }
    });
    drawer.querySelector('#btn-save-note')?.addEventListener('click', async () => {
      const btn = drawer.querySelector('#btn-save-note'); const ta = drawer.querySelector('#drawer-note'); btn.disabled = true;
      try {
        const r = await api(`/api/issues/${issueId}`, { method: 'PATCH', body: { note: ta.value } });
        issue = r.issue; events = r.events || [];
        drawer.querySelector('#drawer-activity').innerHTML = eventsHtml(events);
        toast('Remediation note saved.', 'success');
        if (onChanged) await onChanged();
      } catch (ex) { toast(ex.message, 'error'); }
      finally { if (document.body.contains(btn)) btn.disabled = false; }
    });
    drawer.querySelector('#btn-copy-evidence')?.addEventListener('click', () => copyText(drawer.querySelector('#evidence-code').innerText, 'Element HTML copied to clipboard'));
  }
}
