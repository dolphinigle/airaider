// GUI check (D-1103 point 999): in the End week popup, idle units and work no tile takes are loud red banners at the top (as the missing
// quest), each with its button; the tile one buys every missing tile at once, the popup staying open (D-1103 point 2165). Loads `npx tsx test/gui/endweek-loud-save.ts <path>`.
// The AI is off and /ai/ aborted (Vite forwards /ai/ to the live proxy).
//   AI_PROXY_PORT=1 npx vite --port 5199 --strictPort &   (then)   node test/gui/endweek-loud.mjs --save <path> [--out <dir>]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), OUT = arg('--out', 'test/screens'), SAVE = readFileSync(arg('--save'), 'utf8');
mkdirSync(OUT, { recursive: true });
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const check = (ok, what) => { if (!ok) fails.push(what); console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"]');
for (let i = 0; i < 3; i++) { const x = page.locator('.k-modal-layer .k-x'); if (await x.count()) await x.first().click(); else break; }
const pop = page.locator('[data-testid="endweek-confirm"]');
await page.locator('button:has-text("End week")').first().click();
await pop.waitFor();
const idle = pop.locator('[data-testid="ew-loud-idle"]'), tiles = pop.locator('[data-testid="ew-loud-tiles"]');
check(await idle.count() === 1, 'the idle banner');
check(await tiles.count() === 1, 'the wasted-work banner');
check(await pop.locator('[data-testid="ew-alerts"] [data-testid="alert-idle"], [data-testid="ew-alerts"] [data-testid="alert-tiles"]').count() === 0, 'no small card repeats them');
const louds = await pop.locator('[data-testid="ew-louds"]').boundingBox(), lanes = await pop.locator('[data-testid="ew-lanes"]').boundingBox();
check(louds && lanes && louds.y < lanes.y, 'the banners sit above the lanes');
check(await idle.locator('[data-testid="ew-fix-idle"]').count() === 1 && await tiles.locator('[data-testid="ew-buy-tiles"]').count() === 1, 'each has its button');
const gold = async () => Number(/🪙\s*([\d.,]+)/.exec(await pop.locator('[data-testid="ew-gold"]').innerText())[1].replace(/,/g, '')), buy = tiles.locator('[data-testid="ew-buy-tiles"]'), g0 = await gold();
console.log('button:', await buy.innerText());
await page.waitForTimeout(400);
await page.screenshot({ path: join(OUT, 'endweek-loud.png') });
await buy.click();
await page.waitForTimeout(700);
check(await pop.count() === 1, 'the popup stays open');
check(await buy.count() === 0, 'nothing left to buy');
check(await gold() < g0, `the gold is paid (${g0} -> ${await gold()})`);
await page.screenshot({ path: join(OUT, 'endweek-loud-fix.png') });
check(!errors.length, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
process.exit(fails.length ? 1 : 0);
