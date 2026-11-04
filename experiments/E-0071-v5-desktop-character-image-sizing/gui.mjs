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
const measure = selector => page.locator(selector).first().evaluate(el => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height }));
for (const [width, height] of [[1920, 1080], [1366, 900]]) {
  await page.setViewportSize({ width, height });
  await load(new URL('board.json', raw));
  assert.equal((await measure('.pickhead .face')).width, 128);
  await page.screenshot({ path: fileURLToPath(new URL(`board-${width}.png`, raw)), fullPage: true });
  await load(new URL('base.json', raw));
  assert.equal((await measure('.tile .face')).width, 56);
  await page.getByRole('button', { name: /Job board/ }).click();
  assert.equal((await measure('.jslot .face')).width, 56);
  await page.screenshot({ path: fileURLToPath(new URL(`jobs-${width}.png`, raw)), fullPage: true });
  await load(new URL('run.json', raw));
  await page.locator('.actor.foe img').first().waitFor();
  assert((await measure('.qstage')).height >= 420);
  assert((await measure('.actor.merc .spr')).height >= 200);
  await page.screenshot({ path: fileURLToPath(new URL(`quest-${width}.png`, raw)), fullPage: true });
  await load(new URL('reward.json', raw));
  assert((await measure('.vsplash')).width >= 290);
  await page.screenshot({ path: fileURLToPath(new URL(`reward-${width}.png`, raw)), fullPage: true });
  await load(new URL('report.json', raw));
  assert.equal((await measure('.mrow img.work')).height, 192);
  assert.equal((await measure('.mrow img.work')).width, 256);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: fileURLToPath(new URL(`report-${width}.png`, raw)), fullPage: true });
}
await page.setViewportSize({ width: 390, height: 844 });
for (const file of ['board.json', 'base.json', 'report.json']) {
  await load(new URL(file, raw));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), file);
}
assert.deepEqual(errors, []);
await browser.close();
console.log('GUI desktop/Full HD: 128px card faces, 56px shared faces, 200px+ quest sprites, 256×192 work poses and larger rewards; narrow fallback fits; no errors.');
