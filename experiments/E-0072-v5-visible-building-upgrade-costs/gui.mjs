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
for (const file of ['building.json', 'maxed.json']) {
  await load(new URL(file, raw));
  const nodes = page.locator('button.unode');
  assert(await nodes.count() > 0);
  for (const node of await nodes.all()) {
    assert.equal(await node.locator('.cost').count(), 1);
    const price = await node.locator('.cost').innerText();
    assert(price.includes('◆') && price.includes('g'), price);
    assert(await node.locator('.cost').evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 13));
  }
  await page.screenshot({ path: fileURLToPath(new URL(`${file}.png`, raw)), fullPage: true });
}
const slot = page.locator('button.unode').filter({ has: page.locator('b', { hasText: 'Scribe slot' }) });
assert((await slot.locator('.cost').innerText()).startsWith('Cost:'));
assert.deepEqual(errors, []);
await browser.close();
console.log('GUI: readable costs on every upgrade, including owned/maxed and locked; no errors.');
