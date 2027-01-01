// Visual + console smoke test for the running app (dev tool).
// Usage: node scripts/visual-check.mjs [baseUrl]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] || 'http://127.0.0.1:3000';
const shots = path.resolve('data/screenshots');
fs.mkdirSync(shots, { recursive: true });
const chromeCandidates = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean);
const executablePath = chromeCandidates.find(p => { try { return fs.existsSync(p); } catch { return false; } });
if (!executablePath) { console.error('No browser found'); process.exit(1); }

const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const errors = [];
async function shot(page, name, opts = {}) {
  await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: opts.fullPage ?? false });
}
async function newPage(viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(`[console] ${page.url()} :: ${m.text()}`); });
  page.on('pageerror', e => errors.push(`[pageerror] ${page.url()} :: ${e.message}`));
  page.on('requestfailed', r => { const u = r.url(); if (!u.includes('fonts.googleapis') && !u.includes('fonts.gstatic')) errors.push(`[requestfailed] ${u} :: ${r.failure()?.errorText}`); });
  return page;
}
const wait = ms => new Promise(r => setTimeout(r, ms));

// 1. Landing
{
  const page = await newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await wait(600);
  await shot(page, 'landing-desktop');
  await shot(page, 'landing-desktop-full', { fullPage: true });
  const h1 = await page.locator('h1').first().innerText();
  console.log('landing h1:', h1.replace(/\n/g, ' '));
  console.log('landing sections:', await page.locator('.landing section, .landing footer, .landing header').count());
  // open pricing lead modal
  await page.locator('[data-plan="founding"], [data-plan="Founding"], button:has-text("Claim founding rate")').first().click().catch(async () => { await page.locator('button:has-text("Founding")').first().click(); });
  await wait(400);
  const modalVisible = await page.locator('#modal-root .modal').isVisible().catch(() => false);
  console.log('lead modal visible:', modalVisible);
  if (modalVisible) await shot(page, 'landing-lead-modal');
  await page.keyboard.press('Escape');
  await page.context().close();
}

// 2. App overview
{
  const page = await newPage();
  await page.goto(base + '/app', { waitUntil: 'networkidle' });
  await page.waitForSelector('.page-head h1', { timeout: 8000 }).catch(() => {});
  await wait(500);
  await shot(page, 'app-overview');
  await shot(page, 'app-overview-full', { fullPage: true });
  console.log('overview h1:', await page.locator('.page-head h1').first().innerText().catch(() => 'MISSING'));
  await page.context().close();
}

// 3. Client tabs
{
  const page = await newPage();
  for (const tab of ['findings', 'pages', 'manual', 'history', 'reports']) {
    await page.goto(`${base}/app/clients/1?tab=${tab}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.tabs .tab.active', { timeout: 8000 }).catch(() => {});
    await wait(450);
    await shot(page, `client-${tab}`);
    if (tab === 'findings') await shot(page, 'client-findings-full', { fullPage: true });
  }
  // drawer
  await page.goto(`${base}/app/clients/1?tab=findings`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.finding-row', { timeout: 8000 }).catch(() => {});
  const row = page.locator('.finding-row').first();
  if (await row.count()) {
    await row.click();
    await page.waitForSelector('.drawer .drawer-title', { timeout: 8000 }).catch(() => {});
    await wait(350);
    await shot(page, 'client-drawer');
    console.log('drawer title:', await page.locator('.drawer-title').innerText().catch(() => 'MISSING'));
    await page.keyboard.press('Escape');
    await wait(200);
  } else { console.log('NO finding rows on client 1'); }
  await page.context().close();
}

// 4. Reports index + settings + public report
{
  const page = await newPage();
  await page.goto(base + '/app/reports', { waitUntil: 'networkidle' });
  await page.waitForSelector('.page-head h1', { timeout: 8000 }).catch(() => {});
  await wait(400);
  await shot(page, 'app-reports');
  await page.goto(base + '/app/settings', { waitUntil: 'networkidle' });
  await page.waitForSelector('.page-head h1', { timeout: 8000 }).catch(() => {});
  await wait(400);
  await shot(page, 'app-settings');
  await shot(page, 'app-settings-full', { fullPage: true });
  await page.goto(base + '/r/preview', { waitUntil: 'networkidle' });
  await page.waitForSelector('.report-page', { timeout: 10000 }).catch(() => {});
  await wait(600);
  console.log('report url:', page.url());
  await shot(page, 'report-top');
  await shot(page, 'report-full', { fullPage: true });
  await page.emulateMedia({ media: 'print' });
  await wait(300);
  await shot(page, 'report-print', { fullPage: true });
  await page.emulateMedia({ media: 'screen' });
  await page.context().close();
}

// 5. Mobile landing/app/report
{
  const page = await newPage({ width: 390, height: 844 });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await wait(500);
  await shot(page, 'mobile-landing');
  await shot(page, 'mobile-landing-full', { fullPage: true });
  await page.goto(base + '/app', { waitUntil: 'networkidle' });
  await page.waitForSelector('.page-head h1', { timeout: 8000 }).catch(() => {});
  await wait(400);
  await shot(page, 'mobile-overview');
  await page.goto(base + '/app/clients/1?tab=findings', { waitUntil: 'networkidle' });
  await page.waitForSelector('.tabs .tab.active', { timeout: 8000 }).catch(() => {});
  await wait(400);
  await shot(page, 'mobile-client-findings');
  await page.goto(base + '/r/preview', { waitUntil: 'networkidle' });
  await page.waitForSelector('.report-page', { timeout: 10000 }).catch(() => {});
  await wait(500);
  await shot(page, 'mobile-report-top');
  await shot(page, 'mobile-report-full', { fullPage: true });
  await page.context().close();
}

await browser.close();
console.log('\nConsole/page errors:', errors.length);
errors.slice(0, 30).forEach(e => console.log(' -', e));
process.exit(errors.length ? 2 : 0);
