// GUI check, the Contracts Office and the Week plan (D-0405): loads a save with the office built, a Broker at work and a dealt
// board (made with `npx tsx test/gui/contracts-save.ts <path>`), opens both screens and the Pens, accepts an offer, screenshots to test/screens/.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/contracts.mjs --save <path> [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Prints console errors; exits 1 on any.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save');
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
const shot = async name => { const f = join(OUT, `c${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };
const click = sel => page.locator(sel).first().click();

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")'); // a week opens on its paper (D-1103 point 919)
await page.waitForSelector('[data-testid="hold"]');
await shot('base');
await page.locator('.hroom[data-door="contracts"]').first().dispatchEvent('click'); // the hold: a click opens the room (point 949)
await page.waitForSelector('[data-testid="contracts"]');
await shot('contracts');
const accept = page.locator('button:has-text("Deliver")').first();
if (await accept.count() && await accept.isEnabled()) { await accept.click(); await shot('contracts-accepted'); }
await click('.shead button:has-text("←")');
await page.waitForSelector('[data-testid="hold"]');
// D-0428: the Pens door opens the Pens screen (test/gui/pens.mjs drives it)
await page.locator('.hroom[data-door="pens"]').first().dispatchEvent('click'); // the hold: a click opens the room (point 949)
await page.waitForSelector('[data-testid="pens"]');
await shot('pens');
await click('.shead button:has-text("←")');
await page.waitForSelector('[data-testid="hold"]');
await click('[data-door="weekplan"]');
await page.waitForSelector('[data-testid="weekplan-lanes"]');
await shot('weekplan');
const fix = page.locator('[data-testid="weekplan-alerts"] button:has-text("▸")').first();
if (await fix.count()) { await fix.click(); await shot('weekplan-fix'); }
await page.setViewportSize({ width: 390, height: 800 });
await shot('phone');
await browser.close();
if (errors.length) { console.log('CONSOLE ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('ok: no console errors');
