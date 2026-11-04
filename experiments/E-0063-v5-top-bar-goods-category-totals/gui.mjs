// Copy the GUI test safety header: AI off and every /ai/ request aborted.
import assert from 'node:assert/strict';
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raw = new URL('./raw/', import.meta.url);
mkdirSync(raw, { recursive: true });
const cache = join(homedir(), '.cache/ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { localStorage.setItem('airaider.v5.ai', 'off'); });
const page = await ctx.newPage(), errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto('http://127.0.0.1:5199/');
const load = async url => {
  const fixture = readFileSync(url, 'utf8');
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), fixture);
  await page.reload();
  await page.getByRole('button', { name: /^Continue/ }).click();
  await page.locator('.goodsbar').waitFor();
};
await load(new URL('../E-0062-v5-tier-two-recruiter-slot/raw/inn-t1.json', import.meta.url));
assert((await page.locator('.jcard').innerText()).includes('0/0'));
assert((await page.locator('.jcard').innerText()).includes('slot 1 at T2'));
assert.equal(await page.locator('.jcard select').count(), 0);
await page.screenshot({ path: fileURLToPath(new URL('desktop-inn-t1.png', raw)), fullPage: true });
await load(new URL('../E-0062-v5-tier-two-recruiter-slot/raw/inn-t2.json', import.meta.url));
assert((await page.locator('.jcard').innerText()).includes('1/1'));
await page.screenshot({ path: fileURLToPath(new URL('desktop-inn-t2.png', raw)), fullPage: true });
await load(new URL('gui-full.json', raw));
const full = JSON.parse(readFileSync(new URL('gui-full.json', raw), 'utf8'));
const totals = await page.locator('.goods-total').evaluateAll(els => els.map(el => ({ name: el.querySelector('span').textContent, total: el.querySelector('b').textContent, detail: el.title })));
const food = totals.find(t => t.name === 'Food'), yard = totals.find(t => t.name === 'Work Yard');
assert.equal(food.total, '16.3'); // 13 food goods × 1.25, rounded after summing
assert.equal(yard.total, '3.8'); // wood + water + sand
assert(yard.detail.includes('wood: 1.3') && yard.detail.includes('water: 1.3') && yard.detail.includes('sand: 1.3'));
assert(!food.detail.includes('woodenware'));
await page.screenshot({ path: fileURLToPath(new URL('desktop-all-goods.png', raw)), fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: fileURLToPath(new URL('mobile-all-goods.png', raw)), fullPage: true });
const mobile = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
assert(await page.locator('.goodsbar').evaluate(el => el.scrollWidth <= el.clientWidth));
assert.deepEqual(errors, []);
writeFileSync(new URL('gui-results.json', raw), JSON.stringify({ totals, stockUnits: Object.values(full.stock).reduce((a, b) => a + b, 0), mobile, errors }, null, 2));
await browser.close();
console.log('GUI: T1 closed/T2 staffed Recruiter; summed goods and breakdowns; 1366px/390px; no overflow or browser errors.');
