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
await page.getByRole('button', { name: 'Prestige sources', exact: true }).click();
assert.equal(await page.getByRole('heading', { name: 'Prestige sources' }).count(), 1);
assert.deepEqual(await page.locator('thead th').allTextContents(), ['Source', 'Held now', 'Expected']);
for (const source of expected.sources) {
  const row = page.locator('tbody tr').filter({ has: page.locator('td', { hasText: source.name }) });
  assert.deepEqual(await row.locator('td').allTextContents(), [source.name, String(Math.round(source.now * 10) / 10), String(Math.round(source.expected * 10) / 10)]);
}
assert.deepEqual(await page.locator('tfoot td').allTextContents(), ['Total held', String(expected.held), String(expected.expected)]);
await page.screenshot({ path: fileURLToPath(new URL('desktop.png', raw)), fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await page.screenshot({ path: fileURLToPath(new URL('mobile.png', raw)), fullPage: true });
await page.getByRole('button', { name: /← base/ }).click();
await page.locator('.doors').getByRole('button', { name: /Prestige/ }).click();
assert.equal(await page.getByRole('heading', { name: 'Prestige sources' }).count(), 1);
assert.deepEqual(errors, []);
await browser.close();
console.log('GUI: clickable top-bar Prestige and Base menu; exact source rows/totals; desktop/mobile fit; Back works; no errors.');
