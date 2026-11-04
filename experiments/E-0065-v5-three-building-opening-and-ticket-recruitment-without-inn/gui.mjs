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
assert((await page.locator('.screen').innerText()).includes('Build the Library next.'));
await page.getByRole('button', { name: 'Skip this week', exact: true }).click();
assert.equal(await page.locator('.tile:not(.add)').count(), 3);
assert((await page.locator('.tile:not(.add)').allTextContents()).every(t => !t.includes('Inn') && !t.includes('Farm')));
await page.screenshot({ path: fileURLToPath(new URL('opening-desktop.png', raw)), fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await page.screenshot({ path: fileURLToPath(new URL('opening-mobile.png', raw)), fullPage: true });
await page.getByRole('button', { name: 'Build Library', exact: true }).click();
assert(!(await page.locator('.screen').innerText()).includes('Build the Library next.'));
await load(new URL('no-inn-reveal.json', raw));
assert.equal(await page.locator('.metcard').count(), 1);
await page.getByRole('button', { name: 'Hire', exact: true }).click();
assert.equal(await page.locator('.metcard').count(), 0);
const hired = await page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save')));
assert.equal(hired.roster.mercs.length, 4);
assert(!hired.base.buildings.Inn);
await load(new URL('inn-staffed.json', raw));
assert((await page.locator('.screen').innerText()).includes('Inn'));
assert(!(await page.locator('.screen').innerText()).includes('slot 1 at T2'));
assert.deepEqual(errors, []);
await browser.close();
console.log('GUI: three starting tiles, Library guidance/build, mobile fit, hire without Inn, staffed T1 Inn, no errors.');
