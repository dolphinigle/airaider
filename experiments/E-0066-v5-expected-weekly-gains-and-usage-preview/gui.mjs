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
await load(new URL('base.json', raw));
const expected = JSON.parse(readFileSync(new URL('expected.json', raw), 'utf8'));
const panel = () => page.getByRole('heading', { name: 'Expected this week', exact: true }).locator('..');
const rows = await panel().locator('tbody tr').allTextContents();
assert.equal(rows.length, expected.goods.length);
assert.match(await panel().innerText(), /Prestige held 9 →\s*35\s*\(\+26\)/);
assert.match(await panel().innerText(), /Gold 60 →\s*54\s*· wages −6/);
assert.deepEqual(await panel().locator('thead th').allTextContents(), ['Good', 'Gain', 'Use', 'Net', 'After']);
assert.deepEqual(await panel().locator('tbody tr').first().locator('td').allTextContents(), ['🪵 wood', '+1', '−1', '0', '10']);
await page.screenshot({ path: fileURLToPath(new URL('desktop.png', raw)), fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await panel().scrollIntoViewIfNeeded();
await panel().screenshot({ path: fileURLToPath(new URL('mobile-panel.png', raw)) });
await page.getByRole('button', { name: /Job board/ }).click();
await page.locator('.jcard').filter({ has: page.locator('.jhead b', { hasText: 'Work Yard' }) }).getByRole('button', { name: 'Remove', exact: true }).click();
await page.getByRole('button', { name: /← base/ }).click();
const wood = panel().locator('tbody tr').filter({ has: page.locator('td', { hasText: /wood$/ }) });
assert.deepEqual(await wood.locator('td').allTextContents(), ['🪵 wood', '0', '−1', '-1', '9']);
assert.deepEqual(errors, []);
await browser.close();
console.log('GUI expected results: exact gain/use/net/after, Prestige/wages, live staffing update, desktop/mobile fit, no errors.');
