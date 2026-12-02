// GUI check (D-0628): End week asks first. Loads a save (argument 1: a base-screen save JSON, e.g. the auto-player's week 14),
// presses End week: the popup shows the lanes, gold and goods; Esc closes it and nothing ends; pressed again, Enter ends the week.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/endweek.mjs <save.json> [--url http://localhost:$AIRAIDER_TEST_PORT/] [--out dir]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), OUT = arg('--out', 'test/screens'), SAVE = process.argv[2];
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const check = (ok, what) => { if (!ok) fails.push(what); console.log(`${ok ? 'ok' : 'FAIL'}: ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="hold"]');
for (let i = 0; i < 3; i++) { const x = page.locator('.k-modal-layer .k-x'); if (await x.count()) await x.first().click(); else break; } // the week's event card
const pop = page.locator('[data-testid="endweek-confirm"]');
await page.locator('button:has-text("End week")').first().click();
await pop.waitFor();
check((await pop.locator('[data-testid^="ew-lane-"]').count()) > 0, 'the popup shows the lanes');
check((await pop.locator('[data-testid="ew-gold"]').innerText()).includes('→'), 'the popup shows gold before → after');
check((await pop.locator('[data-testid="ew-good"]').count()) > 0, 'the popup lists the goods that change');
await page.waitForTimeout(400);
await page.screenshot({ path: join(OUT, 'endweek-popup.png') });
await page.keyboard.press('Escape');
await pop.waitFor({ state: 'detached' });
check((await page.locator('[data-testid="hold"]').count()) > 0, 'Esc closes it and the week has not ended');
await page.locator('button:has-text("End week")').first().click();
await pop.waitFor();
await page.keyboard.press('Enter');
await page.waitForSelector('.qstage, button:has-text("Next week ▸")', { timeout: 30000 });
check(true, 'Enter ends the week');
check(!errors.length, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
process.exit(fails.length ? 1 : 0);
