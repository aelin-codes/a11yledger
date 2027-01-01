/* Shared client helpers, icons and UI primitives. */
export const state = {
  bootstrap: null,
  site: null,
  filters: { diff: 'all', severity: 'all', status: 'all' },
  drawer: null,
  landingScanning: false,
};

export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  clients: '<path d="M3 21h18M5 21V8l7-4 7 4v13M9 10h1M14 10h1M9 14h1M14 14h1M10 21v-3h4v3"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M7 7h10v10"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.36L3 16M3 12a9 9 0 0 1 15.5-6.36L21 8M3 16v-5h5M21 8V3h-5"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  alert: '<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
  flag: '<path d="M4 22V4M4 4h12l-2 4 2 4H4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  spark: '<path d="m12 3 1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
};

export function icon(name, size = 18, cls = '') {
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.info}</svg>`;
}

export function logoMark(size = 34) {
  return `<span class="brand-mark" style="width:${size}px;height:${size}px" aria-hidden="true"><svg viewBox="0 0 32 32" width="${size}" height="${size}"><rect width="32" height="32" rx="9" fill="#D8F26B"/><path d="M8.5 10.5h9M8.5 15h6" stroke="#15211D" stroke-width="2.4" stroke-linecap="round"/><path d="m12.5 21 3.1 3.1 6.6-6.6" stroke="#15211D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span>`;
}

export function fmtDate(iso, style = 'short') {
  if (!iso) return '—';
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return '—';
  if (style === 'long') return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  if (style === 'datetime') return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function relTime(iso) {
  if (!iso) return '—';
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms)) return '—';
  if (ms < 0) return fmtDate(iso);
  const m = Math.floor(ms / 60000); if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); if (d < 30) return `${d}d ago`;
  return fmtDate(iso);
}

export function hostOf(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } }
export function pathOf(url) { try { const u = new URL(url); return (u.pathname === '/' ? '/' : u.pathname) + u.search; } catch { return url; } }
export function scoreClass(n) { return n >= 80 ? 'good' : n >= 60 ? 'mid' : 'low'; }
export function deltaHtml(n, { suffix = '' } = {}) {
  if (n === null || n === undefined) return '<span class="delta delta-flat">baseline</span>';
  if (n === 0) return '<span class="delta delta-flat">no change</span>';
  return `<span class="delta ${n > 0 ? 'delta-up' : 'delta-down'}">${n > 0 ? '▲' : '▼'} ${Math.abs(n)}${suffix}</span>`;
}
export function severityBadge(sev, small = false) {
  const s = ['critical', 'serious', 'moderate', 'minor'].includes(sev) ? sev : 'moderate';
  return `<span class="sev sev-${s}${small ? ' sev-sm' : ''}"><span class="sev-dot"></span>${esc(s)}</span>`;
}
export function statusLabel(s) {
  return { open: 'Open', resolved: 'Resolved', accepted: 'Accepted risk', false_positive: 'False positive' }[s] || esc(s);
}
export function statusBadge(s) {
  return `<span class="status-pill st-${esc(s)}">${esc(statusLabel(s))}</span>`;
}
export function diffTag(tag) {
  if (tag === 'new') return '<span class="diff-tag tag-new">New</span>';
  if (tag === 'resolved') return '<span class="diff-tag tag-resolved">Resolved</span>';
  if (tag === 'baseline') return '<span class="diff-tag tag-baseline">Baseline</span>';
  return '<span class="diff-tag tag-persistent">Persistent</span>';
}
export function guideFor(ruleId) {
  const g = (window.A11Y_GUIDES && window.A11Y_GUIDES[ruleId]) || window.A11Y_GUIDE_FALLBACK || { who: '', effort: 'Review needed', fix: [] };
  return g;
}

export function toast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `${icon(type === 'error' ? 'alert' : type === 'success' ? 'check' : 'info', 17)}<span>${esc(message)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 250); }, 4200);
}

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(path, { method, headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch { throw new Error('Could not reach the server. Is it running?'); }
  let data = {};
  try { data = await res.json(); } catch {}
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function openModal(html, { wide = false, onMount } = {}) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-backdrop" data-close-modal><div class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  document.body.classList.add('modal-open');
  const input = root.querySelector('input, select, textarea'); if (input) setTimeout(() => input.focus(), 60);
  root.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', e => { if (e.target === el) closeModal(); }));
  if (onMount) onMount(root.querySelector('.modal'));
}
export function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
  document.body.classList.remove('modal-open');
}

export function copyText(text, message = 'Copied to clipboard') {
  const done = () => toast(message, 'success');
  if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done)); }
  else fallbackCopy(text, done);
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); done(); } catch { toast('Could not copy automatically — select the link and copy it.', 'error'); }
  ta.remove();
}

export function navigate(to, { replace = false } = {}) {
  if (replace) history.replaceState({}, '', to); else history.pushState({}, '', to);
  window.dispatchEvent(new CustomEvent('app:navigate'));
}

export function scanningModal(url) {
  const steps = ['Fetching the page', 'Loading and rendering the page', 'Running automated WCAG 2.2 AA checks', 'Crawling one more internal page', 'Scoring, deduplicating and saving evidence'];
  const html = `<div class="scanning-modal">
    <div class="scanner-anim"><span></span><span></span><span></span></div>
    <p class="eyebrow">Live accessibility scan</p>
    <h3>Checking <span class="scan-url">${esc(hostOf(url))}</span></h3>
    <p class="muted">We load the page like a real browser, run automated WCAG checks and capture evidence. This usually takes 15–45 seconds.</p>
    <ul class="scan-steps">${steps.map((s, i) => `<li data-step="${i}"><span class="step-dot"></span>${esc(s)}</li>`).join('')}</ul>
    <p class="scan-note">${icon('shield', 15)} Only scan sites you own or have permission to test.</p>
  </div>`;
  openModal(html);
  let i = 0;
  const tick = () => {
    const items = document.querySelectorAll('.scanning-modal [data-step]');
    items.forEach((el, idx) => { el.classList.toggle('active', idx === i); el.classList.toggle('done', idx < i); });
    i = Math.min(i + 1, steps.length - 1);
  };
  tick();
  const timer = setInterval(tick, 5200);
  return () => { clearInterval(timer); closeModal(); };
}

export function pageHead(title, subtitle = '') {
  return `<div class="page-head"><div><h1>${esc(title)}</h1>${subtitle ? `<p class="page-sub">${esc(subtitle)}</p>` : ''}</div></div>`;
}

export function emptyState({ iconName = 'info', title, text, cta = '' }) {
  return `<div class="empty-state"><div class="empty-icon">${icon(iconName, 24)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${cta}</div>`;
}
