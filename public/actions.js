import { icon, api, openModal, closeModal, navigate, scanningModal, toast, esc } from './core.js';

export async function runScanFlow({ siteId, siteUrl, pages = 3, onDone }) {
  const stop = scanningModal(siteUrl);
  try {
    const res = await api(`/api/sites/${siteId}/scan`, { method: 'POST', body: { pages_limit: pages } });
    stop();
    const delta = res.diff?.scoreDelta;
    const deltaText = delta === null || delta === undefined ? 'baseline saved' : `${delta >= 0 ? '+' : ''}${delta} pts`;
    toast(`Scan complete: score ${res.score} (${deltaText}), ${res.findings} finding${res.findings === 1 ? '' : 's'}.`, 'success');
    if (onDone) await onDone(res);
    return res;
  } catch (ex) {
    stop();
    toast(ex.message || 'The scan could not be completed.', 'error');
    return null;
  }
}

export function openAddSiteModal(plan) {
  const maxPages = plan?.maxPages || 5;
  const pageOpts = [1, 3, 5, 10].filter(n => n <= maxPages);
  if (!pageOpts.length) pageOpts.push(maxPages);
  const html = `<div class="lead-modal add-site-modal">
    <button class="modal-x" type="button" data-close-modal aria-label="Close">${icon('x', 20)}</button>
    <div class="lead-head"><span class="eyebrow-chip">${icon('plus', 14)} New client site</span><h2>Add a site to your desk.</h2><p>We’ll store it in the workspace and run a browser scan of the homepage plus linked internal pages.</p></div>
    <form id="add-site-form" class="form-grid" novalidate>
      <div class="field"><label for="as-name">Client / site name</label><input id="as-name" name="name" type="text" placeholder="Harbor & Pine" required></div>
      <div class="field"><label for="as-url">Website address</label><input id="as-url" name="url" type="url" inputmode="url" placeholder="https://client-site.com" required></div>
      <div class="field"><label for="as-contact">Main contact <span class="optional">(optional)</span></label><input id="as-contact" name="contact_name" type="text" placeholder="Maya Chen"></div>
      <div class="field"><label for="as-email">Contact email <span class="optional">(optional)</span></label><input id="as-email" name="contact_email" type="email" placeholder="maya@client.com"></div>
      <div class="field field-full"><label for="as-notes">Context for your team <span class="optional">(optional)</span></label><textarea id="as-notes" name="notes" rows="2" placeholder="EU-facing storefront, checkout is the priority journey…"></textarea></div>
      <div class="field"><label for="as-pages">Pages in first scan</label><select id="as-pages" name="pages_limit">${pageOpts.map(n => `<option value="${n}" ${n === Math.min(3, maxPages) ? 'selected' : ''}>${n} page${n === 1 ? '' : 's'}</option>`).join('')}</select></div>
      <div class="field checkbox-field"><label class="checkbox-label"><input type="checkbox" id="as-scan" name="scan_now" checked><span>Run the baseline scan now</span></label></div>
      <p class="form-error field-full" id="as-error" role="alert" hidden></p>
      <div class="field-full lead-actions"><button class="btn btn-dark btn-lg" type="submit" id="as-submit">Add client site ${icon('arrowRight', 18)}</button><small>${icon('shield', 14)} Only scan sites you own or have written permission to test. The scanner blocks private network addresses.</small></div>
    </form>
  </div>`;
  openModal(html, {
    onMount(modal) {
      const form = modal.querySelector('#add-site-form');
      const err = modal.querySelector('#as-error');
      form.addEventListener('submit', async e => {
        e.preventDefault(); err.hidden = true;
        const fd = new FormData(form);
        const url = String(fd.get('url') || '').trim();
        const name = String(fd.get('name') || '').trim();
        if (!name) { err.textContent = 'Give the site a name your team will recognise.'; err.hidden = false; return; }
        if (!url) { err.textContent = 'Add the website address you want to scan.'; err.hidden = false; return; }
        const pages = Number(fd.get('pages_limit')) || 3;
        const scanNow = fd.get('scan_now') === 'on';
        const btn = form.querySelector('#as-submit'); btn.disabled = true; btn.textContent = 'Adding site…';
        let created;
        try {
          const res = await api('/api/sites', { method: 'POST', body: { name, url, contact_name: fd.get('contact_name'), contact_email: fd.get('contact_email'), notes: fd.get('notes'), cadence: 'monthly', monitoring: 1 } });
          created = res.site;
        } catch (ex) {
          err.textContent = ex.message; err.hidden = false; btn.disabled = false; btn.innerHTML = `Add client site ${icon('arrowRight', 18)}`;
          return;
        }
        if (scanNow) {
          const res = await runScanFlow({ siteId: created.id, siteUrl: created.url, pages });
          closeModal();
          navigate(`/app/clients/${created.id}?tab=findings`);
          if (!res) toast('Site added. Run a scan when the URL is ready.', 'info');
        } else {
          closeModal();
          toast(`${created.name} added to your workspace.`, 'success');
          navigate(`/app/clients/${created.id}`);
        }
      });
    },
  });
}

export async function createReportAndGo(siteId) {
  try {
    const res = await api(`/api/sites/${siteId}/reports`, { method: 'POST', body: {} });
    toast('Client report generated — opening the share-ready view.', 'success');
    navigate(res.report.public_url);
    return res.report;
  } catch (ex) {
    toast(ex.message || 'Could not create the report.', 'error');
    return null;
  }
}

export function scoreChart(scans) {
  const complete = scans.filter(s => s.status === 'complete').slice().sort((a, b) => a.id - b.id);
  if (!complete.length) return '';
  const W = 720, H = 170, padL = 42, padR = 24, padT = 20, padB = 34;
  const x = i => complete.length === 1 ? W / 2 : padL + i * ((W - padL - padR) / (complete.length - 1));
  const y = score => padT + (100 - Math.max(0, Math.min(100, score))) * ((H - padT - padB) / 100);
  const pts = complete.map((s, i) => ({ x: x(i), y: y(s.score), s }));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${H - padB} L${pts[0].x.toFixed(1)},${H - padB} Z`;
  return `<svg class="score-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score history across ${complete.length} scans">
    <defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E5A43" stop-opacity="0.18"/><stop offset="1" stop-color="#0E5A43" stop-opacity="0"/></linearGradient></defs>
    ${[0, 50, 100].map(v => `<line x1="${padL}" y1="${y(v)}" x2="${W - padR}" y2="${y(v)}" stroke="#DCD5C5" stroke-dasharray="${v === 0 ? '0' : '4 5'}" stroke-width="1"/><text x="${padL - 10}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#7B857F">${v}</text>`).join('')}
    <path d="${area}" fill="url(#chartFill)"/>
    <path d="${line}" fill="none" stroke="#0E5A43" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="#FFFDF8" stroke="#0E5A43" stroke-width="2.6"/><text x="${p.x.toFixed(1)}" y="${p.y - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#15211D">${p.s.score}</text><text x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#7B857F">${esc(new Date(p.s.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))}</text>`).join('')}
  </svg>`;
}
