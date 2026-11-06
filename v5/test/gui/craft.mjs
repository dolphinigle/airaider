// GUI check, the Crafting desk (D-0419, Job 6b): loads a save with the Hall built (made with `npx tsx test/gui/craft-save.ts <path>`), opens the
// desk from the base, picks a fillable request, uses Suggest a set, crafts it, ends the week and finds the delivery in the report. Screenshots
// to test/screens/. The AI stays off (the /ai/ proxy is blocked). Prints console errors; exits 1 on any failed step.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/craft.mjs --save <path> [--url http://localhost:5199/]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SAVE = arg('--save');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), OUT = join(ROOT, 'test', 'screens');
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async name => { const f = join(OUT, `k${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const fail = msg => { errors.push(msg); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('.tile');
await click('.door:has-text("Crafting desk")');
await page.waitForSelector('text=Client requests');
await shot('desk');
// the locked tabs show their upgrade; Identify is offered for the unidentified drop
if (!(await page.locator('button:has-text("🔒 Goods")').count())) fail('Goods tab is not shown as locked');
await click('button:has-text("Identify 1 Material")');
// pick a request the shelf can fill
const card = page.locator('.creq', { has: page.locator('text=your shelf can fill it') }).first();
if (!(await card.count())) fail('no fillable request on the board');
else {
  await card.locator('button:has-text("Work on this")').click();
  await click('button:has-text("Suggest a set")');
  await page.waitForSelector('.cslot.full');
  await shot('bench');
  await click('button.go:has-text("Craft it")');
  await page.waitForSelector('text=Craft queue (1/');
  await shot('queued');
}
await click('.shead button:has-text("←")');
await page.waitForSelector('.tile');
await click('.door:has-text("Week plan")');
await page.waitForSelector('text=Units');
if (!(await page.locator('.chip:has-text("crafting")').count())) fail('the Week plan does not show the Artisan as crafting');
await shot('weekplan');
await click('.shead button:has-text("←")');
await page.waitForSelector('.tile');
await click('button:has-text("End week")');
await page.waitForSelector('text=Delivered', { timeout: 8000 }).catch(() => fail('no delivery line in the report'));
await shot('report');
await page.setViewportSize({ width: 390, height: 800 });
await browser.close();
if (errors.length) { console.log('FAILED:\n' + errors.join('\n')); process.exit(1); }
console.log('ok: craft -> deliver, no console errors');
