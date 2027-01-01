import { icon, logoMark, esc, api, fmtDate, relTime, scoreClass, deltaHtml, severityBadge, toast, copyText, hostOf, emptyState } from './core.js';
import { openAddSiteModal, createReportAndGo, scoreChart } from './actions.js';
import { openLeadModal } from './landing.js';

export function initials(name) {
  return String(name || 'A').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() || 'A';
}
export function avatarClass(name) {
  let h = 0; for (const c of String(name || '')) h = (h * 31 + c.charCodeAt(0)) % 6; return `av-${Math.abs(h)}`;
}
export function siteAvatar(name, extra = '') {
  return `<span class="site-avatar ${avatarClass(name)} ${extra}">${esc(initials(name))}</span>`;
}
export function scoreOrb(score, { size = '', sub = '' } = {}) {
  if (score === null || score === undefined) return `<span class="score-orb ${size} empty"><strong>—</strong><span>no scan</span></span>`;
  return `<span class="score-orb ${scoreClass(score)} ${size}"><strong>${esc(score)}</strong><span>${esc(sub || 'score')}</span></span>`;
}
export function triggerLabel(t) {
  return { baseline: 'Baseline scan', manual: 'Manual rescan', quick_scan: 'Free quick scan', scheduled: 'Scheduled scan' }[t] || esc(t || 'Scan');
}
export function modeLabel(m) {
  return m === 'static' ? 'Static HTML fallback' : 'Chrome + axe-core';
}

export function shellHtml({ active, sites, agency, plan, content, topLabel = '' }) {
  const nav = [
    { id: 'overview', href: '/app', label: 'Overview', ico: 'grid' },
    { id: 'reports', href: '/app/reports', label: 'Client reports', ico: 'file' },
    { id: 'settings', href: '/app/settings', label: 'Settings', ico: 'settings' },
  ];
  return `<div class="app-shell">
    <aside class="sidebar">
      <a class="side-brand" href="/app" data-link>${logoMark(32)}<span class="side-brand-name">A11y<span>Ledger</span></span></a>
      <div class="side-workspace">
        <span class="side-ws-avatar">${esc(initials(agency.name))}</span>
        <div><strong>${esc(agency.name)}</strong><small>${esc(plan?.name || 'Founding Agency')} plan</small></div>
      </div>
      <nav class="side-nav" aria-label="Workspace">
        ${nav.map(n => `<a class="side-link ${active === n.id ? 'active' : ''}" href="${n.href}" data-link>${icon(n.ico, 18)}<span>${esc(n.label)}</span></a>`).join('')}
      </nav>
      <div class="side-clients">
        <div class="side-label"><span>Client sites</span><span class="side-count">${sites.length}</span></div>
        <div class="side-site-list">
          ${sites.map(s => `<a class="side-site ${active === 'client-' + s.id ? 'active' : ''}" href="/app/clients/${s.id}" data-link>
            <span class="side-dot ${s.latest_scan ? scoreClass(s.latest_scan.score) : 'none'}"></span>
            <span class="side-site-name">${esc(s.name)}</span>
            <span class="side-site-score">${s.latest_scan ? esc(s.latest_scan.score) : '—'}</span>
          </a>`).join('')}
        </div>
      </div>
      <div class="side-foot">
        <div class="side-demo">${icon('eye', 14)}<span>Demo workspace · sample data</span></div>
        <a class="side-back" href="/" data-link>${icon('arrowUpRight', 14)}<span>Back to website</span></a>
      </div>
    </aside>
    <div class="main-col">
      <header class="topbar">
        <div class="topbar-left"><span class="demo-chip">${icon('eye', 14)} Demo workspace</span><span class="topbar-sep">/</span><span class="topbar-current">${esc(topLabel || 'Overview')}</span></div>
        <div class="topbar-right">
          <button class="topbar-add" type="button" data-add-site>${icon('plus', 15)} Add client site</button>
          <a class="topbar-link" href="/" data-link>View marketing site ${icon('arrowUpRight', 14)}</a>
        </div>
      </header>
      <main class="page-content">${content}</main>
    </div>
  </div>`;
}

export function bindShell(plan) {
  document.querySelectorAll('[data-add-site]').forEach(b => b.addEventListener('click', () => openAddSiteModal(plan)));
}

function regressionsOf(site) {
  return site.diff && !site.diff.isBaseline ? site.diff.newCount : 0;
}

export async function renderOverview(app) {
  let data;
  try { data = await api('/api/bootstrap'); }
  catch (ex) { app.innerHTML = `<div class="fatal"><h1>Workspace unavailable</h1><p>${esc(ex.message)}</p><button class="btn btn-dark" onclick="location.reload()">Try again</button></div>`; return; }
  const { agency, plan, totals, sites, reports } = data;
  const regSites = sites.filter(s => regressionsOf(s) > 0).sort((a, b) => regressionsOf(b) - regressionsOf(a));
  const scoredSites = sites.filter(s => s.latest_scan);
  const manualRemaining = Math.max(0, (totals.manualTotal || 0) - (totals.manualDone || 0));
  const content = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Portfolio overview</p>
        <h1>Good morning, ${esc(agency.name)}.</h1>
        <p class="page-sub">${sites.length} client site${sites.length === 1 ? '' : 's'} on the desk · ${totals.openIssues} open barriers · ${totals.regressions} new regression${totals.regressions === 1 ? '' : 's'} to review.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-dark btn-lg" type="button" data-add-site>${icon('plus', 18)} Add client site</button>
      </div>
    </div>

    <div class="kpi-grid">
      <article class="kpi kpi-score">
        <div class="kpi-head"><span>Portfolio score</span><span class="kpi-ico">${icon('layers', 18)}</span></div>
        <div class="kpi-main"><span class="kpi-num ${totals.avgScore !== null ? scoreClass(totals.avgScore) : ''}">${totals.avgScore ?? '—'}</span><span class="kpi-unit">/ 100</span></div>
        <div class="kpi-foot">Weighted issue density across ${totals.scoredSites} scored site${totals.scoredSites === 1 ? '' : 's'}</div>
      </article>
      <article class="kpi kpi-alert ${regSites.length ? 'has-alert' : ''}">
        <div class="kpi-head"><span>New regressions</span><span class="kpi-ico">${icon('alert', 18)}</span></div>
        <div class="kpi-main"><span class="kpi-num coral">${totals.regressions}</span></div>
        <div class="kpi-foot">${regSites.length ? `Across ${regSites.length} site${regSites.length === 1 ? '' : 's'} since the previous scan` : 'No new regressions in the latest scans'}</div>
      </article>
      <article class="kpi">
        <div class="kpi-head"><span>Open barriers</span><span class="kpi-ico">${icon('flag', 18)}</span></div>
        <div class="kpi-main"><span class="kpi-num">${totals.openIssues}</span></div>
        <div class="kpi-foot">${totals.openCritical ? `${totals.openCritical} critical open — fix or document first` : 'No critical issues open'}</div>
      </article>
      <article class="kpi">
        <div class="kpi-head"><span>Manual QA recorded</span><span class="kpi-ico">${icon('shield', 18)}</span></div>
        <div class="kpi-main"><span class="kpi-num">${totals.manualDone}</span><span class="kpi-unit">/ ${totals.manualTotal}</span></div>
        <div class="kpi-foot">${totals.manualFail} issue${totals.manualFail === 1 ? '' : 's'} found by human checks${manualRemaining ? ` · ${manualRemaining} not tested` : ''}</div>
      </article>
    </div>

    <div class="overview-cols">
      <section class="panel client-panel">
        <div class="panel-head">
          <div><h2>Client portfolio</h2><p>Latest scan health, open barriers and manual QA progress.</p></div>
          <button class="btn btn-outline btn-sm" type="button" data-add-site>${icon('plus', 15)} Add site</button>
        </div>
        ${sites.length ? `<div class="client-list">
          ${sites.map(s => {
            const ls = s.latest_scan;
            const newCount = regressionsOf(s);
            const manualPct = s.manual.total ? Math.round((s.manual.done / s.manual.total) * 100) : 0;
            return `<a class="client-row" href="/app/clients/${s.id}?tab=findings" data-link>
              ${siteAvatar(s.name)}
              <div class="cr-main">
                <div class="cr-title"><strong>${esc(s.name)}</strong><span class="cr-domain">${esc(hostOf(s.url))}</span></div>
                <div class="cr-meta">
                  ${ls ? `${icon('clock', 13)} Scanned ${relTime(ls.created_at)} · ${ls.pages_scanned} page${ls.pages_scanned === 1 ? '' : 's'}` : 'No scan yet'}
                  ${newCount ? `<span class="cr-new">${newCount} new regression${newCount === 1 ? '' : 's'}</span>` : ''}
                </div>
                <div class="cr-stats">
                  <span class="mini-stat">${icon('flag', 12)} ${s.open_issues} open</span>
                  ${s.open_critical ? `<span class="mini-stat coral">${s.open_critical} critical</span>` : ''}
                  <span class="mini-stat">${icon('shield', 12)} QA ${s.manual.done}/${s.manual.total}</span>
                </div>
              </div>
              <div class="cr-score">
                ${scoreOrb(ls ? ls.score : null, { size: 'sm', sub: 'score' })}
                ${ls && s.previous_scan ? deltaHtml(s.score_delta) : '<span class="delta delta-flat">baseline</span>'}
              </div>
              <span class="cr-arrow">${icon('chevronRight', 18)}</span>
            </a>`;
          }).join('')}
        </div>` : emptyState({ iconName: 'clients', title: 'No client sites yet', text: 'Add your first client site and run a baseline scan in under a minute.', cta: `<button class="btn btn-dark" type="button" data-add-site>${icon('plus', 17)} Add your first site</button>` })}
      </section>

      <aside class="overview-side">
        <section class="panel attention-panel">
          <div class="panel-head"><div><h2>Needs attention</h2><p>Regressions since each site’s previous scan.</p></div></div>
          ${regSites.length ? `<div class="attn-list">${regSites.map(s => `<a class="attn-item" href="/app/clients/${s.id}?tab=findings&filter=new" data-link>
            <span class="attn-mark">${icon('alert', 15)}</span>
            <div><strong>${esc(s.name)}</strong><span>${s.diff.newCount} new · score ${s.score_delta > 0 ? '+' : ''}${s.score_delta ?? 0} (${s.latest_scan.score})</span></div>
            ${icon('arrowRight', 15)}
          </a>`).join('')}</div>` : `<div class="calm-note">${icon('check', 18)}<div><strong>Nothing new is broken.</strong><span>Every site with a previous scan has zero new regressions.</span></div></div>`}
          ${sites.filter(s => s.diff && s.diff.isBaseline).length ? `<div class="baseline-note">${icon('info', 14)} Baseline only: ${sites.filter(s => s.diff && s.diff.isBaseline).map(s => esc(s.name)).join(', ')}. Run a second scan to unlock diffs.</div>` : ''}
        </section>

        <section class="panel reports-mini">
          <div class="panel-head"><div><h2>Recent reports</h2><p>White-label evidence snapshots.</p></div><a class="text-link" href="/app/reports" data-link>All reports ${icon('arrowRight', 14)}</a></div>
          ${reports.length ? `<div class="mini-report-list">${reports.slice(0, 3).map(r => `<a class="mini-report-row" href="/r/${esc(r.token)}" data-link>
            <span class="mr-ico">${icon('file', 16)}</span>
            <div><strong>${esc(r.title)}</strong><span>${esc(r.site_name)} · ${relTime(r.created_at)}</span></div>
            ${icon('arrowUpRight', 15)}
          </a>`).join('')}</div>` : `<div class="calm-note">${icon('file', 18)}<div><strong>No reports yet.</strong><span>Open a client site and choose “New report”.</span></div></div>`}
        </section>

        <section class="method-card">
          <div class="method-ico">${icon('shield', 19)}</div>
          <div><strong>A note on the numbers</strong><p>Scores reflect weighted issue density from automated axe-core checks, not a percentage of WCAG compliance. Manual QA records what automation cannot see.</p></div>
        </section>
      </aside>
    </div>`;
  app.innerHTML = shellHtml({ active: 'overview', sites, agency, plan, content, topLabel: 'Overview' });
  bindShell(plan);
  if (totals.regressions === 0 && sites.length === 0) { /* empty state covered */ }
}

export async function renderReportsIndex(app) {
  let data;
  try { data = await api('/api/bootstrap'); }
  catch (ex) { app.innerHTML = `<div class="fatal"><h1>Reports unavailable</h1><p>${esc(ex.message)}</p></div>`; return; }
  const { agency, plan, sites, reports } = data;
  const content = `
    <div class="page-head">
      <div><p class="eyebrow">Evidence library</p><h1>Client reports</h1><p class="page-sub">Every report is a frozen snapshot of a scan, its diff, your triage notes and the manual QA ledger. Re-scan and generate a fresh one when things change.</p></div>
      <div class="page-actions"><a class="btn btn-outline btn-lg" href="/app" data-link>${icon('grid', 17)} Choose a client</a></div>
    </div>
    <div class="reports-summary">
      <div class="rs-card"><span class="rs-num">${reports.length}</span><span>reports generated</span></div>
      <div class="rs-card"><span class="rs-num">${new Set(reports.map(r => r.site_id)).size}</span><span>clients covered</span></div>
      <div class="rs-card rs-brand"><span class="rs-swatch" style="background:${esc(agency.accent)}"></span><span>Reports are white-labelled as <strong>${esc(agency.name)}</strong>. <a href="/app/settings" data-link>Edit branding</a></span></div>
    </div>
    <section class="panel reports-panel">
      <div class="panel-head"><div><h2>All reports</h2><p>Share links are unguessable. Anyone with the link can view the report; treat it like a client deliverable.</p></div></div>
      ${reports.length ? `<div class="report-list">${reports.map(r => `<article class="report-row">
        <div class="report-ico">${icon('file', 20)}</div>
        <div class="report-main"><strong>${esc(r.title)}</strong><span>${esc(r.site_name)} · ${esc(hostOf(r.site_url))} · Generated ${fmtDate(r.created_at)} (${relTime(r.created_at)})</span></div>
        <div class="report-actions">
          <button class="btn btn-outline btn-sm" type="button" data-copy-url="/r/${esc(r.token)}">${icon('copy', 15)} Copy link</button>
          <a class="btn btn-dark btn-sm" href="/r/${esc(r.token)}" data-link>Open report ${icon('arrowUpRight', 15)}</a>
        </div>
      </article>`).join('')}</div>` : emptyState({ iconName: 'file', title: 'No reports yet', text: 'Open a client site with at least one scan and choose “New report” to create your first evidence snapshot.', cta: `<a class="btn btn-dark" href="/app" data-link>Go to portfolio ${icon('arrowRight', 16)}</a>` })}
    </section>`;
  app.innerHTML = shellHtml({ active: 'reports', sites, agency, plan, content, topLabel: 'Client reports' });
  bindShell(plan);
}

export async function renderSettings(app) {
  let boot, leadData, launch;
  try { [boot, leadData, launch] = await Promise.all([api('/api/bootstrap'), api('/api/leads'), api('/api/launch-status')]); }
  catch (ex) { app.innerHTML = `<div class="fatal"><h1>Settings unavailable</h1><p>${esc(ex.message)}</p></div>`; return; }
  const { agency, plan, sites, reports, leadsCount } = boot;
  const leads = leadData.leads || [];
  const accent = /^#[0-9a-fA-F]{6}$/.test(agency.accent) ? agency.accent : '#0E5A43';
  const swatches = ['#0E5A43', '#1D4E89', '#8A3B2E', '#5B3E7A', '#7A5A12', '#15211D'];
  const readiness = [
    { ok: launch.browserScanner, label: 'Browser scanner', detail: launch.browserScanner ? 'Headless Chrome + axe-core 4.14 detected' : 'Chrome not found — scans fall back to static HTML checks' },
    { ok: true, label: 'Demo workspace', detail: 'Fictional sample data, labelled throughout the app' },
    { ok: false, label: 'Payments', detail: 'Not connected — pricing CTAs save a local pilot request only; no card can be charged' },
    { ok: false, label: 'Email delivery', detail: 'Not connected — nothing is emailed; pilot requests stay in the table below and report links are copied manually' },
    { ok: Boolean(launch.appUrl), label: 'Public URL', detail: launch.appUrl || 'APP_URL not set — links use the current host' },
    { ok: false, label: 'Scheduled rescans', detail: 'Not implemented — scans run only when someone clicks Run scan or a free quick scan' },
  ];
  const content = `
    <div class="page-head">
      <div><p class="eyebrow">Workspace</p><h1>Agency settings</h1><p class="page-sub">Branding for client reports, plan usage, and the honest launch-readiness checklist for this prototype.</p></div>
    </div>
    <div class="settings-grid">
      <section class="panel settings-panel">
        <div class="panel-head"><div><h2>Agency profile</h2><p>Applied to every shared report and PDF.</p></div></div>
        <form id="agency-form" class="form-grid" novalidate>
          <div class="field field-full"><label for="agency-name">Agency name</label><input id="agency-name" name="name" type="text" value="${esc(agency.name)}" required></div>
          <div class="field field-full"><label for="agency-email">Report contact email</label><input id="agency-email" name="contact_email" type="email" value="${esc(agency.contact_email)}" placeholder="hello@youragency.com"></div>
          <div class="field field-full"><label for="agency-accent-text">Report accent colour</label>
            <div class="accent-row">
              <input type="color" id="agency-accent-picker" value="${esc(accent)}" aria-label="Pick accent colour">
              <input id="agency-accent-text" name="accent" type="text" value="${esc(accent)}" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false">
              <div class="swatches">${swatches.map(c => `<button class="swatch ${c.toLowerCase() === accent.toLowerCase() ? 'active' : ''}" type="button" style="background:${c}" data-swatch="${c}" aria-label="Use colour ${c}"></button>`).join('')}</div>
            </div>
            <p class="field-hint">Used on report covers, section rules and the footer. Keep it dark enough to read on cream.</p>
          </div>
          <p class="form-error field-full" id="agency-error" role="alert" hidden></p>
          <div class="field-full form-actions"><button class="btn btn-dark" type="submit" id="agency-save">${icon('check', 16)} Save agency profile</button><span class="muted" id="agency-saved"></span></div>
        </form>
      </section>

      <div class="settings-side">
        <section class="panel plan-card">
          <div class="plan-top"><div><span class="eyebrow">Current plan</span><h2>${esc(plan.name)}</h2></div><span class="plan-pill">Founding</span></div>
          <div class="plan-usage"><div><strong>${sites.length}</strong><span>of ${plan.maxSites} client sites</span></div><div><strong>${plan.maxPages}</strong><span>pages per scan</span></div></div>
          <div class="usage-bar"><span style="width:${Math.min(100, Math.round((sites.length / plan.maxSites) * 100))}%"></span></div>
          <p class="plan-note">${icon('info', 14)} Demo workspace uses the Founding Agency limits. Upgrades and billing are not connected in this prototype.</p>
          <button class="btn btn-outline btn-block" type="button" id="btn-network">${icon('spark', 16)} Ask about the Network plan</button>
        </section>
        <section class="panel readiness-panel">
          <div class="panel-head"><div><h2>Launch readiness</h2><p>What this prototype does — and what still needs credentials.</p></div></div>
          <ul class="readiness-list">
            ${readiness.map(r => `<li class="${r.ok ? 'ok' : 'todo'}"><span class="rd-ico">${icon(r.ok ? 'check' : 'x', 14)}</span><div><strong>${esc(r.label)}</strong><span>${esc(r.detail)}</span></div></li>`).join('')}
          </ul>
          <p class="plan-note">${icon('info', 14)} No emails are sent and no cards are charged until these are connected. See <code>README.md</code> for environment variables.</p>
        </section>
      </div>
    </div>

    <section class="panel leads-panel">
      <div class="panel-head"><div><h2>Pilot requests <span class="count-pill">${leads.length}</span></h2><p>Requests submitted through the pricing and pilot forms on the marketing page. They live in this workspace only.</p></div>${leads.length ? `<button class="btn btn-outline btn-sm" type="button" id="btn-copy-emails">${icon('copy', 15)} Copy emails</button>` : ''}</div>
      ${leads.length ? `<div class="table-scroll"><table class="data-table leads-table"><thead><tr><th>Received</th><th>Name</th><th>Email</th><th>Agency</th><th>Sites</th><th>Plan</th><th>Message</th></tr></thead><tbody>
        ${leads.map(l => `<tr><td class="nowrap">${esc(fmtDate(l.created_at, 'datetime'))}</td><td><strong>${esc(l.name || '—')}</strong></td><td><a href="mailto:${esc(l.email)}">${esc(l.email)}</a></td><td>${esc(l.agency || '—')}</td><td>${esc(l.sites || '—')}</td><td><span class="plan-chip">${esc(l.plan || '—')}</span></td><td class="lead-msg">${esc(l.message || '—')}</td></tr>`).join('')}
      </tbody></table></div>` : emptyState({ iconName: 'mail', title: 'No pilot requests yet', text: 'Use “Claim founding rate” on the marketing page to submit a request and watch it appear here.' })}
    </section>`;
  app.innerHTML = shellHtml({ active: 'settings', sites, agency, plan, content, topLabel: 'Settings' });
  bindShell(plan);

  const form = app.querySelector('#agency-form');
  const picker = app.querySelector('#agency-accent-picker');
  const text = app.querySelector('#agency-accent-text');
  const sync = val => { if (/^#[0-9a-fA-F]{6}$/.test(val)) { picker.value = val; text.value = val; app.querySelectorAll('.swatch').forEach(s => s.classList.toggle('active', s.dataset.swatch.toLowerCase() === val.toLowerCase())); } };
  picker.addEventListener('input', () => sync(picker.value));
  text.addEventListener('input', () => sync(text.value));
  app.querySelectorAll('.swatch').forEach(s => s.addEventListener('click', () => sync(s.dataset.swatch)));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = app.querySelector('#agency-error'); errEl.hidden = true;
    const payload = { name: app.querySelector('#agency-name').value.trim(), contact_email: app.querySelector('#agency-email').value.trim(), accent: text.value.trim() };
    if (!payload.name) { errEl.textContent = 'Agency name cannot be empty.'; errEl.hidden = false; return; }
    if (!/^#[0-9a-fA-F]{6}$/.test(payload.accent)) { errEl.textContent = 'Accent colour must be a six-digit hex value like #0E5A43.'; errEl.hidden = false; return; }
    const btn = app.querySelector('#agency-save'); btn.disabled = true; btn.textContent = 'Saving…';
    try {
      await api('/api/agency', { method: 'PATCH', body: payload });
      toast('Agency profile saved. New reports will use this branding.', 'success');
      app.querySelector('#agency-saved').textContent = 'Saved just now';
      btn.disabled = false; btn.innerHTML = `${icon('check', 16)} Save agency profile`;
    } catch (ex) { errEl.textContent = ex.message; errEl.hidden = false; btn.disabled = false; btn.innerHTML = `${icon('check', 16)} Save agency profile`; }
  });
  app.querySelector('#btn-network')?.addEventListener('click', () => openLeadModal('Network'));
  app.querySelector('#btn-copy-emails')?.addEventListener('click', () => copyText(leads.map(l => l.email).join(', '), 'Email addresses copied to clipboard'));
}
