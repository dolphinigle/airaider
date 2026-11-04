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
await page.getByRole('button', { name: 'Prestige sources', exact: true }).click();
const expected = JSON.parse(readFileSync(new URL('expected.json', raw), 'utf8'));
assert.equal(await page.getByRole('button', { name: /Buildings standing/ }).getAttribute('aria-expanded'), 'true');
const standing = expected.sources.find(x => x.name === 'Buildings standing');
assert.equal(await page.locator('.source-detail').count(), standing.details.length);
for (const group of expected.sources) {
  if (!group.details.length) continue;
  const button = page.getByRole('button', { name: new RegExp(group.name) });
  if (await button.getAttribute('aria-expanded') !== 'true') await button.click();
  for (const d of group.details) {
    const row = page.locator('.source-detail').filter({ has: page.getByRole('cell', { name: d.name, exact: true }) });
    assert.deepEqual(await row.locator('td').allTextContents(), [d.name, d.now == null ? '–' : String(Math.round(d.now * 10) / 10), String(Math.round(d.expected * 10) / 10)]);
  }
}
await page.screenshot({ path: fileURLToPath(new URL('desktop.png', raw)), fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await page.screenshot({ path: fileURLToPath(new URL('mobile.png', raw)), fullPage: true });
await page.getByRole('button', { name: /Buildings standing/ }).click();
assert.equal(await page.getByRole('button', { name: /Buildings standing/ }).getAttribute('aria-expanded'), 'false');
assert.deepEqual(errors, []);
await browser.close();
console.log('GUI: named buildings open by default; expand upgrade/relic/Library components; exact details and collapse; desktop/mobile fit; no errors.');
