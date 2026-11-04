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
await load(new URL('opening.json', raw));
await page.getByRole('button', { name: /\+ Build/ }).click();
const build = page.locator('.box').filter({ has: page.getByRole('heading', { name: /Build: what research/ }) });
assert(!(await build.innerText()).includes('Farm'));
assert(!(await build.innerText()).includes('Inn'));
await load(new URL('research.json', raw));
await page.getByRole('tab', { name: 'Production', exact: true }).click();
await page.getByRole('button', { name: /^Farm / }).click();
assert((await page.locator('.rcard').first().innerText()).includes('Research'));
await page.screenshot({ path: fileURLToPath(new URL('farm-research.png', raw)), fullPage: true });
await page.getByRole('button', { name: /^Research (Farm|Inn)$/ }).click();
await page.getByRole('button', { name: /^Build Farm/ }).click();
await page.getByRole('tab', { name: 'Quest', exact: true }).click();
await page.getByRole('button', { name: /^Inn / }).click();
await page.getByRole('button', { name: /^Research (Farm|Inn)$/ }).click();
await page.getByRole('button', { name: /^Build Inn/ }).click();
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save')));
assert(saved.base.buildings.Farm);
assert.equal(saved.base.buildings.Inn.jobs[0].slots, 1);
assert.deepEqual(errors, []);
await browser.close();
console.log('GUI: Farm/Inn absent from initial Build; research and build both through Library; no errors.');
