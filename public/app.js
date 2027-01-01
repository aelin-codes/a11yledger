import { state, api, esc, icon, toast, closeModal, copyText, navigate } from './core.js';
import { renderLanding } from './landing.js';
import { renderOverview, renderReportsIndex, renderSettings } from './dashboard.js';
import { renderClient, closeDrawer } from './client.js';
import { renderPublicReport } from './report.js';

const app = document.getElementById('app');

function loadingHtml(label = 'Loading workspace…') {
  return `<div class="page-loading"><span class="spinner"></span><p>${esc(label)}</p></div>`;
}

function notFoundHtml() {
  return `<div class="fatal"><div class="fatal-ico">${icon('info', 28)}</div><h1>That page wandered off</h1><p>The address doesn’t match anything in this workspace. Try the portfolio or head back to the marketing site.</p><div class="fatal-actions"><a class="btn btn-dark" href="/app" data-link>Open workspace ${icon('arrowRight', 16)}</a><a class="btn btn-outline" href="/" data-link>Back to home</a></div></div>`;
}

async function renderPreview(appEl) {
  appEl.innerHTML = loadingHtml('Opening a client report…');
  try {
    const data = await api('/api/reports');
    if (!data.reports.length) {
      appEl.innerHTML = `<div class="fatal"><div class="fatal-ico">${icon('file', 28)}</div><h1>No reports yet</h1><p>Open the demo workspace, choose a client site and generate the first evidence report.</p><a class="btn btn-dark" href="/app" data-link>Open workspace ${icon('arrowRight', 16)}</a></div>`;
      return;
    }
    const token = data.reports[0].token;
    history.replaceState({}, '', `/r/${token}`);
    await renderPublicReport(appEl, token);
  } catch (ex) {
    appEl.innerHTML = `<div class="fatal"><h1>Report unavailable</h1><p>${esc(ex.message)}</p><a class="btn btn-dark" href="/app" data-link>Open workspace</a></div>`;
  }
}

async function route() {
  closeDrawer();
  const path = (location.pathname.replace(/\/+$/, '') || '/');
  document.body.classList.remove('report-open');
  if (path === '/') {
    document.title = 'A11yLedger — Accessibility evidence for web agencies';
    renderLanding(app);
    return;
  }
  if (path === '/app' || path === '/app/overview') {
    document.title = 'Portfolio overview — A11yLedger';
    app.innerHTML = loadingHtml('Loading portfolio…');
    window.scrollTo({ top: 0 });
    await renderOverview(app);
    return;
  }
  if (path === '/app/reports') {
    document.title = 'Client reports — A11yLedger';
    app.innerHTML = loadingHtml('Loading reports…');
    window.scrollTo({ top: 0 });
    await renderReportsIndex(app);
    return;
  }
  if (path === '/app/settings') {
    document.title = 'Agency settings — A11yLedger';
    app.innerHTML = loadingHtml('Loading settings…');
    window.scrollTo({ top: 0 });
    await renderSettings(app);
    return;
  }
  const clientMatch = /^\/app\/clients\/(\d+)$/.exec(path);
  if (clientMatch) {
    document.title = 'Client workspace — A11yLedger';
    await renderClient(app, Number(clientMatch[1]));
    return;
  }
  if (path === '/r/preview') {
    document.title = 'Evidence report preview — A11yLedger';
    await renderPreview(app);
    return;
  }
  const reportMatch = /^\/r\/([A-Za-z0-9_-]+)$/.exec(path);
  if (reportMatch) {
    document.title = 'Accessibility evidence report — A11yLedger';
    await renderPublicReport(app, reportMatch[1]);
    return;
  }
  document.title = 'Page not found — A11yLedger';
  app.innerHTML = notFoundHtml();
}

// Global link + copy delegation.
document.addEventListener('click', e => {
  const link = e.target.closest('a[data-link]');
  if (link && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) {
    e.preventDefault();
    const href = link.getAttribute('href');
    if (!href) return;
    closeModal();
    // If we're already on the landing page and the link is an in-page hash, let the browser scroll.
    if (href.startsWith('#')) { const el = document.querySelector(href); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
    navigate(href);
    return;
  }
  const copyBtn = e.target.closest('[data-copy-url]');
  if (copyBtn) {
    e.preventDefault();
    copyText(location.origin + copyBtn.dataset.copyUrl, 'Report link copied to clipboard');
    return;
  }
  const closer = e.target.closest('[data-close-modal]');
  if (closer) {
    if (closer.tagName === 'BUTTON' || e.target === closer) { e.preventDefault(); closeModal(); }
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.querySelector('#modal-root .modal-backdrop')) { closeModal(); return; }
    if (document.body.classList.contains('drawer-open')) closeDrawer();
  }
});

window.addEventListener('popstate', route);
window.addEventListener('app:navigate', route);
window.addEventListener('unhandledrejection', e => {
  console.error('Unhandled rejection:', e.reason);
  toast('Something went wrong. Please try again.', 'error');
});

route();
