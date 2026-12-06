// GUI check, the quest board's fetch quests (D-1103 point 1139): loads a save with the Contracts Office and the Broker's Hall (made with
// `npx tsx test/gui/fetch-save.ts <path>`), opens the quest board, screenshots the fetch strip, delivers a Supply, sells a captive to a
// request, picks a quest (the fetch tab beside it), opens All quests from the tab; screenshots to test/screens/ (f-*.png).
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/fetch.mjs --save <path> [--url ...] [--w 1366 --h 768]
// The AI stays off (the proxy is blocked). Prints console errors; exits 1 on any.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), W = +arg('--w', '1366'), H = +arg('--h', '768');
const OUT = arg('--out', join(dirname(fileURLToPath(import.meta.url)), '..', 'screens'));
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async (name, full = false) => { const f = join(OUT, `f${String(++n).padStart(2, '0')}-${name}-${W}x${H}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const count = sel => page.locator(sel).count();

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
await page.waitForTimeout(400);
if (await count('.k-modal-layer button:has-text("Begin")')) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
if (await count('[data-testid="paper"]')) await page.locator('.shead button:has-text("←")').first().click();
await page.locator('[data-door="board"] button').first().click();
await page.waitForSelector('[data-testid="fetch-strip"]');
await page.waitForTimeout(800);
const cards = await count('[data-testid="fetch"]');
console.log(`fetch cards ${cards}: ${(await page.locator('[data-testid="fetch"]').evaluateAll(es => es.map(e => `${e.dataset.kind}/${e.dataset.status}`))).join(' ')}`);
const pageH = await page.evaluate(() => document.documentElement.scrollHeight);
console.log(`page height ${pageH} (window ${H})`);
await shot('board');
const strip = page.locator('[data-testid="fetch-strip"]');
await strip.screenshot({ path: join(OUT, `f-strip-${W}x${H}.png`) }); console.log(join(OUT, `f-strip-${W}x${H}.png`));
// a Supply delivered from the board
const deliver = page.locator('[data-testid="fetch-deliver"] button:not([disabled])').first();
if (await deliver.count()) { await deliver.click(); await page.waitForTimeout(500); console.log(`done after Deliver: ${await count('[data-testid="fetch-done"]')}`); }
// a captive sold to a request from the board
const sell = page.locator('[data-testid="fetch-sell"]').first();
if (await sell.count()) { await sell.click(); await page.waitForTimeout(500); console.log(`fetch cards after the sale: ${await count('[data-testid="fetch"]')}`); }
await strip.screenshot({ path: join(OUT, `f-strip-after-${W}x${H}.png`) }); console.log(join(OUT, `f-strip-after-${W}x${H}.png`));
// a quest picked: the fetch tab beside it; a press shows the whole board again
await page.locator('[data-testid="poster"]').first().click();
await page.waitForSelector('[data-testid="squad-bar"]');
await page.waitForTimeout(600);
console.log(`fetch tab: ${await count('[data-testid="fetch-tab"]')}`);
await shot('picked');
await page.locator('[data-testid="fetch-tab"]').first().click();
await page.waitForSelector('[data-testid="fetch-strip"]');
await shot('overview');
await browser.close();
if (errors.length) { console.log('CONSOLE ERRORS:\n' + errors.join('\n')); process.exit(1); }
console.log('ok: no console errors');
