// GUI check, the battle items' Buy chips (D-1103 point 1315, the designer: "should have much much better ui"; point 1479: "should
// immediately buy it there instead of going to market"): loads the save `npx tsx test/gui/item-buy-save.ts <file>` writes, opens the first
// squad merc's item grid, shoots it, presses a short item's Buy chip and checks it bought on the spot (no Market) and packed the item.
//   AI_PROXY_PORT=1 npx vite --port 5199 --strictPort &   (then)   node test/gui/item-buy.mjs --save <file> [--out <dir>]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', 'item-buy.json'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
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
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(700);
for (let i = 0; i < 6; i++) { // the week's popups and paper first
  if (await page.locator('.k-modal-layer, .rwp-layer').count()) await page.locator('.k-modal-layer button, .rwp-layer button').last().click();
  else if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  else break;
  await page.waitForTimeout(300);
}
if (!await page.locator('[data-testid="item-open"]').count()) { await page.locator('[data-door="board"] button').first().click(); await page.waitForTimeout(800); } // the game resumes on the hold
await page.locator('[data-testid="item-open"]').first().click();
await page.waitForTimeout(500);
const list = page.locator('[data-testid="item-list"]');
const chips = list.locator('[data-testid="item-market-buy"]');
check(await chips.count() > 0, `short items show a Buy chip (${await chips.count()})`);
await list.screenshot({ path: join(OUT, 'item-buy-grid.png') }); console.log(join(OUT, 'item-buy-grid.png'));
const item = await chips.first().getAttribute('data-item');
const goldBefore = await page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save') ?? '{}')?.gold ?? null);
await chips.first().click();
await page.waitForTimeout(800);
check(await page.locator('.mk-screen').count() === 0, 'the Market does not open: the board stays');
const label = await page.locator('[data-testid="item-open"]').first().getAttribute('aria-label');
check(/'s item: /.test(label ?? ''), `the item is packed (${label})`);
await page.screenshot({ path: join(OUT, 'item-buy-done.png') }); console.log(join(OUT, 'item-buy-done.png'), item, 'gold before', goldBefore);
check(!errors.length, `no console errors (${errors.join(' | ')})`);
await browser.close();
process.exit(fails.length ? 1 : 0);
