// GUI look, the Relic menu (D-1179; D-1182 gamified): loads a save with the Reliquary built (`npx tsx test/gui/relics-save.ts <path>`),
// shows the Reliquary's card (D-1181: the craft panel; D-1182: what may carry from the material), opens the Relic menu (the company's
// sockets, the shelf, the material slot, a crafted Unknown), picks a unit (the tiles glow by fit, ⚡ change), drags a stock relic onto a
// unit's socket (mid-drag: every socket shows its change; after: the socket holds it, ⏳ next week), and the phone width; screenshots
// to --out (default test/screens/).
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/relics.mjs --save <path> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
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
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const check = (ok, what) => { if (!ok) fails.push(what); console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `relics${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="artisan-panel"]');
check(await page.locator('[data-testid="material-carry"]').count() === 1, 'the craft panel writes what may carry');
await shot('reliquary-craft');
await page.locator('[data-testid="reliquary-to-menu"]').click();
await page.waitForSelector('[data-testid="relics-screen"]');
check(await page.locator('[data-testid="relic-socket"]').count() >= 3, 'every unit has a socket');
check(await page.locator('[data-testid="relic-ticket"]').count() === 1, 'the crafted Unknown sits on the menu');
await shot('menu');
// pick a unit holding none: the tiles glow by fit and write the ⚡ change
await page.locator('[data-testid="relic-unit"]').nth(2).click();
await page.waitForSelector('[data-testid="relic-picked"]');
check(await page.locator('.rl-tile.fit, .rl-tile.wrong').count() > 0, 'the picked unit lights the tiles');
check(await page.locator('[data-testid="relic-gain"]').count() > 0, 'each tile writes its ⚡ change');
await shot('picked');
await page.locator('[data-testid="relic-filter"]').first().click();
await page.waitForTimeout(150);
await shot('picked-filtered');
await page.locator('[data-testid="relic-filter-all"]').click();
await page.locator('[data-testid="relic-unit"]').nth(2).click(); // press again: every unit
await page.waitForSelector('[data-testid="relic-stock"]');
// drag a stock relic onto the third unit's socket
const tile = page.locator('[data-testid="relic-stock"] [data-testid="relic-offer"]').first(), relic = await tile.getAttribute('data-relic');
const target = page.locator('[data-testid="relic-unit-slot"]').nth(2);
const a = await tile.locator('.rl-art').boundingBox(), b = await target.locator('[data-testid="relic-socket"]').boundingBox();
await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
await page.mouse.down();
await page.mouse.move(a.x + 40, a.y + 20, { steps: 4 });
await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
check(await page.locator('[data-testid="relic-drop-delta"]').count() >= 3, 'mid-drag: every socket writes the relic\'s change');
await shot('dragging', false);
await page.mouse.up();
await page.waitForTimeout(250);
check(await target.locator('[data-testid="relic-works"]').count() === 1, 'after the drop the socket holds it, works from next week');
check(await page.locator(`[data-testid="relic-stock"] [data-relic="${relic}"]`).count() === 0, 'the given relic left the stock');
await shot('dropped', false);
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
const wide = await page.evaluate(() => document.documentElement.scrollWidth);
check(wide <= 390, `phone width: no side scroll (${wide}px)`);
await shot('phone');
console.log(errors.length ? `console errors: ${errors.join(' | ')}` : 'no console errors');
await browser.close();
process.exit(errors.length || fails.length ? 1 : 0);
