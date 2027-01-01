import { icon, logoMark, esc, fmtDate, scoreClass, deltaHtml, severityBadge, statusLabel, pathOf, guideFor, copyText, toast } from './core.js';

const SEV_ORDER = { critical: 0, serious: 1, moderate: 2, minor: 3 };
const MANUAL_LABEL = { pass: 'Passed', fail: 'Issue found', na: 'N/A', not_started: 'Not tested' };
const EVENT_LABEL = { created: 'First detected', auto_resolved: 'Auto-resolved', reopened: 'Regression reopened', status: 'Status changed', note: 'Note updated' };
const TRIGGER = { baseline: 'Baseline scan', manual: 'Manual rescan', quick_scan: 'Free quick scan', scheduled: 'Scheduled scan' };

function statusChip(status) {
  return { open: 'Open', resolved: 'Resolved', accepted: 'Accepted risk', false_positive: 'False positive' }[status] || status;
}

function summaryText(p) {
  const { site, scan, previousScan, diff, manual, findings } = p;
  const manualFails = manual.filter(m => m.status === 'fail').length;
  const openCount = findings.filter(f => f.status === 'open').length;
  const how = scan.scanner_mode === 'static'
    ? 'using the static HTML fallback (a limited rule subset without JavaScript rendering or colour-contrast checks)'
    : `in a headless Chrome browser using axe-core ${scan.axe_version || '4.14'} against WCAG 2.0, 2.1 and 2.2 A/AA tags`;
  const base = `On ${fmtDate(scan.created_at, 'long')}, A11yLedger scanned ${scan.pages_scanned} page${scan.pages_scanned === 1 ? '' : 's'} of ${site.name} ${how}. The scan returned ${scan.issues_total} automated finding${scan.issues_total === 1 ? '' : 's'} and a weighted issue-density score of ${scan.score}/100.`;
  if (diff.isBaseline) {
    return `${base} This is the baseline report for ${site.name}: there is no previous scan to compare against, so no regression or improvement is claimed yet. Of the findings, ${openCount} remain open after triage. The human QA ledger currently records ${manualFails} issue${manualFails === 1 ? '' : 's'} across ${manual.filter(m => m.status !== 'not_started').length} completed check${manual.filter(m => m.status !== 'not_started').length === 1 ? '' : 's'}.`;
  }
  const dir = diff.scoreDelta > 0 ? 'up' : diff.scoreDelta < 0 ? 'down' : 'flat';
  const move = diff.scoreDelta === 0 ? 'unchanged from' : `${Math.abs(diff.scoreDelta)} point${Math.abs(diff.scoreDelta) === 1 ? '' : 's'} ${dir} on`;
  return `${base} That is ${move} the previous scan on ${fmtDate(previousScan.created_at, 'long')} (${previousScan.score}/100). Since that scan, ${diff.newCount} finding${diff.newCount === 1 ? '' : 's'} appeared as new regression${diff.newCount === 1 ? '' : 's'}, ${diff.resolvedCount} resolved, and ${diff.persistentCount} persisted. ${openCount} of the current findings remain open after triage, and the human QA ledger records ${manualFails} issue${manualFails === 1 ? '' : 's'} across ${manual.filter(m => m.status !== 'not_started').length} completed check${manual.filter(m => m.status !== 'not_started').length === 1 ? '' : 's'}.`;
}

export function reportHtml(payload) {
  const p = payload;
  const accent = /^#[0-9a-fA-F]{6}$/.test(p.agency.accent) ? p.agency.accent : '#0E5A43';
  const scan = p.scan, site = p.site, diff = p.diff;
  const findings = (p.findings || []).slice().sort((a, b) => (SEV_ORDER[a.impact] ?? 9) - (SEV_ORDER[b.impact] ?? 9) || (a.page_url || '').localeCompare(b.page_url || '') || (a.rule_id || '').localeCompare(b.rule_id || ''));
  const manual = p.manual || [];
  const manualCounts = { pass: 0, fail: 0, na: 0, not_started: 0 }; manual.forEach(m => { manualCounts[m.status] = (manualCounts[m.status] || 0) + 1; });
  const newOnes = findings.filter(f => f.diff === 'new');
  const resolved = findings.filter(f => f.diff === 'resolved');
  const persistent = findings.filter(f => f.diff === 'persistent');
  const priorities = findings.filter(f => f.status === 'open').sort((a, b) => (SEV_ORDER[a.impact] ?? 9) - (SEV_ORDER[b.impact] ?? 9)).slice(0, 3);
  const openCount = findings.filter(f => f.status === 'open').length;
  const shot = (scan.pages || []).find(pg => pg.screenshot);
  const events = (p.events || []).slice(0, 8);
  const completeManual = manual.filter(m => m.status === 'pass' || m.status === 'fail' || m.status === 'na');

  const findingRow = (f, withChange = true) => {
    const g = guideFor(f.rule_id);
    return `<tr class="rep-finding sev-row-${esc(f.impact)}">
      <td>${severityBadge(f.impact, true)}</td>
      <td><strong>${esc(f.help)}</strong><div class="rep-fmeta"><span class="wcag-chip">WCAG ${esc(f.wcag || 'review')}</span><code>${esc(f.rule_id)}</code></div>${f.note ? `<div class="rep-note">${icon('info', 12)} ${esc(f.note)}</div>` : ''}</td>
      <td><span class="page-pill">${esc(pathOf(f.page_url))}</span></td>
      ${withChange ? `<td>${f.diff === 'new' ? '<span class="diff-tag tag-new">New</span>' : f.diff === 'resolved' ? '<span class="diff-tag tag-resolved">Resolved</span>' : f.diff === 'baseline' ? '<span class="diff-tag tag-baseline">Baseline</span>' : '<span class="diff-tag tag-persistent">Persistent</span>'}</td>` : ''}
      <td><span class="status-pill st-${esc(f.status)}">${esc(statusLabel(f.status))}</span></td>
      <td class="rep-effort">${esc(g.effort)}</td>
    </tr>`;
  };

  return `<div class="report-page" style="--ra:${esc(accent)}">
    <header class="rep-cover">
      <div class="rep-topline">
        <div class="rep-brand">${logoMark(34)}<div><strong>${esc(p.agency.name)}</strong><span>${esc(p.agency.contact_email || 'Accessibility evidence report')}</span></div></div>
        <div class="rep-doc-meta"><span>Evidence report</span><strong>${esc(fmtDate(p.generatedAt, 'long'))}</strong></div>
      </div>
      <div class="rep-rule"></div>
      <div class="rep-cover-main">
        <div>
          <span class="rep-eyebrow">Accessibility evidence report${diff.isBaseline ? ' · baseline' : ''}</span>
          <h1>${esc(site.name)}</h1>
          <a class="rep-site-link" href="${esc(site.url)}" target="_blank" rel="noopener noreferrer">${esc(site.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))} ${icon('external', 14)}</a>
          <p class="rep-cover-lede">Prepared for ${esc(site.contact_name || site.name)}${site.contact_email ? ` · ${esc(site.contact_email)}` : ''}<br>Scan #${scan.id} · ${esc(fmtDate(scan.created_at, 'long'))}</p>
        </div>
        <div class="rep-score-block">
          <div class="rep-score ${scoreClass(scan.score)}"><strong>${scan.score}</strong><span>issue-density score / 100</span></div>
          ${diff.isBaseline ? '<span class="delta delta-flat">baseline scan</span>' : deltaHtml(diff.scoreDelta, { suffix: ' pts' }) + `<small>vs ${p.previousScan.score} on ${esc(fmtDate(p.previousScan.created_at))}</small>`}
        </div>
      </div>
      <div class="rep-metrics">
        <div><span>Automated findings</span><strong>${scan.issues_total}</strong><small>${scan.critical} critical · ${scan.serious} serious · ${scan.moderate} moderate · ${scan.minor} minor</small></div>
        <div><span>New regressions</span><strong class="${diff.newCount ? 'coral' : ''}">${diff.isBaseline ? '—' : diff.newCount}</strong><small>${diff.isBaseline ? 'baseline report' : 'not in previous scan'}</small></div>
        <div><span>Resolved</span><strong>${diff.isBaseline ? '—' : diff.resolvedCount}</strong><small>${diff.isBaseline ? 'first scan' : 'no longer detected'}</small></div>
        <div><span>Still open</span><strong>${openCount}</strong><small>${findings.length - openCount} accepted, false positive or resolved</small></div>
        <div><span>Manual QA issues</span><strong>${manualCounts.fail}</strong><small>${completeManual.length} of ${manual.length} checks recorded</small></div>
      </div>
    </header>

    <section class="rep-section">
      <div class="rep-sec-head"><span class="rep-sec-num">01</span><h2>Executive summary</h2></div>
      <p class="rep-lede">${esc(summaryText(p))}</p>
      ${p.site.notes ? `<p class="rep-context"><strong>Context from ${esc(p.agency.name)}:</strong> ${esc(p.site.notes)}</p>` : ''}
      ${diff.isBaseline ? `<div class="rep-callout neutral">${icon('info', 18)}<div><strong>Baseline report.</strong> Change tracking begins with the next scan. Use this report to agree the fix order and complete the manual QA ledger.</div></div>` : (diff.newCount > 0 ? `<div class="rep-callout warn">${icon('alert', 18)}<div><strong>Regressions detected.</strong> ${diff.newCount} finding${diff.newCount === 1 ? '' : 's'} appeared that were not present in the previous scan. ${newOnes.filter(f => f.impact === 'critical' || f.impact === 'serious').length} of these are critical or serious and should be triaged before the next release.</div></div>` : `<div class="rep-callout good">${icon('check', 18)}<div><strong>No new regressions.</strong> Nothing appeared that was absent from the previous scan${diff.resolvedCount ? `, and ${diff.resolvedCount} finding${diff.resolvedCount === 1 ? '' : 's'} resolved` : ''}.</div></div>`)}
    </section>

    ${!diff.isBaseline ? `<section class="rep-section">
      <div class="rep-sec-head"><span class="rep-sec-num">02</span><h2>What changed since ${esc(fmtDate(p.previousScan.created_at))}</h2></div>
      <div class="rep-change-grid">
        <div class="rep-change-col new-col">
          <div class="rep-change-head"><span class="diff-tag tag-new">New</span><strong>${diff.newCount} regression${diff.newCount === 1 ? '' : 's'}</strong></div>
          ${newOnes.length ? newOnes.map(f => `<div class="rep-change-item">${severityBadge(f.impact, true)}<div><strong>${esc(f.help)}</strong><small>${esc(pathOf(f.page_url))} · WCAG ${esc(f.wcag || 'review')}</small></div></div>`).join('') : '<p class="rep-none">No new findings in this scan.</p>'}
        </div>
        <div class="rep-change-col resolved-col">
          <div class="rep-change-head"><span class="diff-tag tag-resolved">Resolved</span><strong>${diff.resolvedCount} cleared</strong></div>
          ${resolved.length ? resolved.map(f => `<div class="rep-change-item">${severityBadge(f.impact, true)}<div><strong>${esc(f.help)}</strong><small>${esc(pathOf(f.page_url))} · WCAG ${esc(f.wcag || 'review')}</small></div></div>`).join('') : '<p class="rep-none">Nothing resolved in this cycle.</p>'}
        </div>
      </div>
      ${persistent.length ? `<p class="rep-persist">${icon('layers', 14)} ${persistent.length} finding${persistent.length === 1 ? '' : 's'} carried over from the previous scan (persistent).</p>` : ''}
    </section>` : ''}

    <section class="rep-section">
      <div class="rep-sec-head"><span class="rep-sec-num">${diff.isBaseline ? '02' : '03'}</span><h2>Priority actions</h2></div>
      ${priorities.length ? `<div class="rep-priorities">${priorities.map((f, i) => {
        const g = guideFor(f.rule_id);
        return `<div class="rep-priority"><div class="rp-num">${i + 1}</div><div class="rp-body"><div class="rp-head">${severityBadge(f.impact, true)}<strong>${esc(f.help)}</strong><span class="wcag-chip">WCAG ${esc(f.wcag || 'review')}</span></div><span class="rp-page">${esc(pathOf(f.page_url))} · ${esc(g.effort)}</span><p>${esc(g.fix[0] || 'Review the element in context and re-test after fixing.')}</p></div></div>`;
      }).join('')}</div>` : `<div class="rep-callout good">${icon('check', 18)}<div><strong>No open automated findings to prioritise.</strong> Keep the manual QA ledger up to date and rescan after the next release.</div></div>`}
    </section>

    <section class="rep-section">
      <div class="rep-sec-head"><span class="rep-sec-num">${diff.isBaseline ? '03' : '04'}</span><h2>Findings register</h2><span class="rep-count">${findings.length} finding${findings.length === 1 ? '' : 's'}</span></div>
      <div class="table-scroll"><table class="rep-table rep-findings-table">
        <thead><tr><th>Severity</th><th>Finding &amp; WCAG</th><th>Page</th>${!diff.isBaseline ? '<th>Change</th>' : ''}<th>Status</th><th>Effort</th></tr></thead>
        <tbody>${findings.length ? findings.map(f => findingRow(f, !diff.isBaseline)).join('') : `<tr><td colspan="${diff.isBaseline ? 5 : 6}" class="rep-empty">No automated findings were detected in this scan. Automated checks are not exhaustive — see the manual QA ledger and method notes below.</td></tr>`}</tbody>
      </table></div>
    </section>

    <section class="rep-section">
      <div class="rep-sec-head"><span class="rep-sec-num">${diff.isBaseline ? '04' : '05'}</span><h2>Manual QA ledger</h2><span class="rep-count">${completeManual.length} of ${manual.length} checks recorded</span></div>
      <p class="rep-section-intro">Automated tools cannot judge whether alt text is meaningful, whether focus order makes sense, or whether a form error helps someone recover. These checks were carried out by ${esc(p.agency.name)} and are recorded here as part of the evidence trail.</p>
      <div class="rep-manual-stats">
        <span><b>${manualCounts.pass}</b> passed</span><span class="${manualCounts.fail ? 'coral' : ''}"><b>${manualCounts.fail}</b> issue${manualCounts.fail === 1 ? '' : 's'} found</span><span><b>${manualCounts.na}</b> N/A</span><span><b>${manualCounts.not_started}</b> not tested</span>
      </div>
      <div class="rep-manual-list">
        ${manual.map(m => `<div class="rep-manual-item rm-${esc(m.status)}">
          <div class="rm-top"><span class="rm-status">${esc(MANUAL_LABEL[m.status] || m.status)}</span><strong>${esc(m.title)}</strong><span class="wcag-chip">WCAG ${esc(m.wcag)}</span></div>
          ${m.notes ? `<p class="rm-note">${esc(m.notes)}</p>` : `<p class="rm-note muted">${m.status === 'not_started' ? 'Not tested in this cycle.' : 'No note recorded.'}</p>`}
        </div>`).join('')}
      </div>
    </section>

    ${events.length ? `<section class="rep-section">
      <div class="rep-sec-head"><span class="rep-sec-num">${diff.isBaseline ? '05' : '06'}</span><h2>Remediation activity</h2><span class="rep-count">latest ${events.length}</span></div>
      <div class="rep-activity">${events.map(e => `<div class="rep-act-row"><span class="rep-act-dot"></span><div><strong>${esc(EVENT_LABEL[e.type] || e.type)}</strong>${e.rule_id ? `<code>${esc(e.rule_id)}</code>` : ''}<span>${esc(e.detail || '')}</span></div><time>${esc(fmtDate(e.created_at))}</time></div>`).join('')}</div>
    </section>` : ''}

    <section class="rep-section rep-method-section">
      <div class="rep-sec-head"><span class="rep-sec-num">${diff.isBaseline ? '06' : '07'}</span><h2>Scope, method &amp; limitations</h2></div>
      <div class="rep-method-grid">
        <div>
          <h4>What we scanned</h4>
          <ul class="rep-plain-list">
            ${(scan.pages || []).map(pg => `<li><strong>${esc(pg.title || pg.url)}</strong><span>${esc(pg.url)}</span>${pg.error ? `<em>Could not scan: ${esc(pg.error)}</em>` : `<em>Score ${pg.score} · ${pg.issue_count} finding${pg.issue_count === 1 ? '' : 's'} (${pg.critical} critical, ${pg.serious} serious)</em>`}</li>`).join('')}
          </ul>
          <h4>How the scan ran</h4>
          <ul class="rep-plain-list compact">
            <li><strong>Mode:</strong> ${scan.scanner_mode === 'static' ? 'Static HTML fallback (limited rule set; no rendered screenshot)' : `Headless Chrome render + axe-core ${esc(scan.axe_version || '4.14')}`}</li>
            <li><strong>Rules:</strong> WCAG 2.0, 2.1 and 2.2 A/AA tags</li>
            <li><strong>Trigger:</strong> ${esc(TRIGGER[scan.trigger] || scan.trigger)} · ${(scan.duration_ms / 1000).toFixed(1)}s</li>
            <li><strong>Score:</strong> weighted issue density (critical 10, serious 6, moderate 3, minor 1), averaged per scanned page and mapped exponentially to 0–100. Direction over time is the useful signal — it is not a compliance percentage.</li>
          </ul>
        </div>
        <div>
          <h4>What this report does not cover</h4>
          <ul class="rep-limits">
            <li>Meaningfulness and quality of alt text, link text and headings</li>
            <li>Real screen reader output and reading order across combinations</li>
            <li>Keyboard traps, focus logic, cognitive load and plain language</li>
            <li>Dynamic states, logged-in areas, PDFs, native apps and third-party embeds</li>
            <li>Every WCAG success criterion — axe-core detects on average around 57% of WCAG issues</li>
          </ul>
          <h4>Important notice</h4>
          <p class="rep-disclaimer">This report records the results of automated checks and a documented manual QA workflow on the date shown. It is not a legal opinion, a certificate of conformity, or a guarantee that the site complies with the European Accessibility Act, the ADA, Section 508 or any other law. Accessibility requires ongoing human testing and maintenance.</p>
        </div>
      </div>
      ${shot ? `<figure class="rep-shot"><div class="shot-bar"><span class="shot-dots"><span></span><span></span><span></span></span><span class="shot-url">${icon('lock', 11)} ${esc(shot.url)}</span></div><img src="${esc(shot.screenshot)}" alt="Homepage capture from the latest scan"><figcaption>Evidence capture from scan #${scan.id}, ${esc(fmtDate(scan.created_at, 'datetime'))}</figcaption></figure>` : ''}
    </section>

    <section class="rep-next">
      <div><span class="rep-eyebrow">Recommended next steps</span><h2>Keep the loop tight.</h2></div>
      <ol>
        <li><strong>Triage and fix.</strong> Start with new critical and serious regressions, then work down the register.</li>
        <li><strong>Close the manual gaps.</strong> ${manualCounts.not_started ? `${manualCounts.not_started} manual check${manualCounts.not_started === 1 ? '' : 's'} ${manualCounts.not_started === 1 ? 'is' : 'are'} still untested. ` : ''}${manualCounts.fail ? `Resolve or document the ${manualCounts.fail} manual issue${manualCounts.fail === 1 ? '' : 's'} found.` : 'Keep the manual ledger current after each release.'}</li>
        <li><strong>Rescan after the next release.</strong> ${esc(p.agency.name)} will issue a fresh report so you can see what changed, what was fixed and what remains.</li>
      </ol>
      <div class="rep-contact"><strong>Questions about this report?</strong><span>${esc(p.agency.name)}${p.agency.contact_email ? ` · <a href="mailto:${esc(p.agency.contact_email)}">${esc(p.agency.contact_email)}</a>` : ''}</span></div>
    </section>

    <footer class="rep-footer">
      <div>${logoMark(26)}<span>Evidence generated with <strong>A11yLedger</strong></span></div>
      <div>Report ${esc(p.reportToken || '')} · ${esc(fmtDate(p.generatedAt, 'datetime'))} · Prepared by ${esc(p.agency.name)}</div>
    </footer>
  </div>`;
}

export async function renderPublicReport(app, token) {
  app.innerHTML = `<div class="page-loading report-loading"><span class="spinner"></span><p>Opening evidence report…</p></div>`;
  window.scrollTo({ top: 0 });
  let res;
  try { res = await fetch(`/api/reports/public/${encodeURIComponent(token)}`).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Report not found'); return j; }); }
  catch (ex) {
    app.innerHTML = `<div class="fatal"><div class="fatal-ico">${icon('file', 28)}</div><h1>This report link isn’t available</h1><p>${esc(ex.message || 'It may have been removed, or the link is incomplete.')}</p><a class="btn btn-dark" href="/" data-link>Back to A11yLedger ${icon('arrowRight', 16)}</a></div>`;
    return;
  }
  const report = res.report;
  const p = { ...report.payload, reportToken: report.token };
  document.body.classList.add('report-open');
  app.innerHTML = `<div class="report-shell">
    <div class="report-toolbar no-print">
      <a class="btn btn-outline btn-sm" href="/app/clients/${esc(p.site.id)}?tab=reports" data-link>${icon('arrowRight', 15, 'flip')} Back to workspace</a>
      <div class="rt-title">${icon('file', 15)} <span>Client view · ${esc(report.title)}</span></div>
      <div class="rt-actions">
        <button class="btn btn-outline btn-sm" type="button" id="btn-copy-report-link">${icon('copy', 15)} Copy client link</button>
        <button class="btn btn-dark btn-sm" type="button" id="btn-print-report">${icon('printer', 15)} Print / save PDF</button>
      </div>
    </div>
    ${reportHtml(p)}
    <div class="report-footnote no-print">${icon('shield', 14)} This link is a frozen snapshot. To refresh the evidence, rescan and generate a new report in the workspace. <a href="/" data-link>Powered by A11yLedger</a></div>
  </div>`;
  app.querySelector('#btn-print-report')?.addEventListener('click', () => window.print());
  app.querySelector('#btn-copy-report-link')?.addEventListener('click', () => copyText(location.href, 'Report link copied to clipboard'));
  // Add global data-link handling for report toolbar links (the router delegate covers clicks, but ensure the back link works after swapping app HTML).
}
