// GUI check, D-1138: the Market's stall by family (open shelves with an amount box and Buy, locked ones with their upgrade). Loads a save
// with the Market built, opened on the market screen (any save; the script sets the screen), buys 3 of the first open good.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/market.mjs --save <path> [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on any console error or failed check.
import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), s = JSON.parse(readFileSync(arg('--save'), 'utf8'));
s.phase = 'plan'; s.screen = { name: 'market', from: 'base' }; s.gold = Math.max(s.gold, 500);
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage(), errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(URL);
await page.evaluate(x => localStorage.setItem('airaider.v5.save', x), JSON.stringify(s));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
// the week's headlines popup (D-1126) and any other modal: close them first
for (let i = 0; i < 8 && await page.locator('.k-modal-layer').count(); i++) {
  const btn = page.locator('[role="dialog"] button:has-text("▸"), [role="dialog"] button:has-text("Close"), [role="dialog"] button:has-text("OK")').last();
  if (await btn.count()) await btn.click().catch(() => {}); else await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
}
if (!(await page.locator('[data-testid="market-stall"]').count())) await page.locator('button:has-text("Market")').first().click().catch(() => {});
await page.waitForSelector('[data-testid="mk-rail"]', { timeout: 15000 }).catch(() => fails.push('no building rail')); // point 1340: it opens on Running short when a good is short
// D-1103 point 1340: every production building is in view in the rail, none past the window's bottom, no sideways scroll
const rail = await page.evaluate(() => { const bs = [...document.querySelectorAll('[data-testid="mk-rail-building"]')], h = innerHeight;
  return { n: bs.length, below: bs.filter(b => b.getBoundingClientRect().bottom > h + 1).map(b => b.dataset.building), bottom: Math.round(Math.max(0, ...bs.map(b => b.getBoundingClientRect().bottom))), h, wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
console.log(`rail: ${rail.n} buildings, its bottom at ${rail.bottom}px of ${rail.h}px`);
if (!rail.n) fails.push('no production building rail'); if (rail.below.length) fails.push(`buildings past the window's bottom: ${rail.below.join(', ')}`); if (rail.wide) fails.push('the page scrolls sideways');
const shortRail = await page.locator('[data-testid="mk-rail-short"]').count() ? Number((await page.locator('[data-testid="mk-rail-short"] .mk-rn').innerText()).trim()) : 0;
console.log(`running short (the rail's first entry): ${shortRail}`);
if (shortRail) { await page.locator('[data-testid="mk-rail-short"]').click(); const rows = await page.locator('[data-testid="mk-short-row"]').count(); if (rows !== shortRail) fails.push(`Running short lists ${rows} rows, its rail entry says ${shortRail}`); }
// a building with a locked tier (the stall shows the picked building's tiers), then the first building with goods on sale
let shut = 0;
for (const b of await page.locator('[data-testid="mk-rail-building"]').all()) { await b.click(); if ((shut = await page.locator('[data-testid="stall-family"][data-open="no"]').count())) break; }
const pick = page.locator('[data-testid="mk-rail-building"]:not(.locked)').first();
if (await pick.count()) await pick.click();
if (!(await page.locator('[data-testid="market-stall"]').count())) fails.push('no stall after picking a building');
const fams = page.locator('[data-testid="stall-family"]');
const open = await page.locator('[data-testid="stall-family"][data-open="yes"]').count();
console.log(`families: ${await fams.count()} (${open} open, ${shut} locked); goods cards: ${await page.locator('[data-testid="stall-good"]').count()}`);
if (!open) fails.push('no open family'); if (!shut) fails.push('no locked family');
const card = page.locator('[data-testid="stall-good"]').first(), good = await card.getAttribute('data-good');
// D-1103 point 978: a card adds to the order; Buy all buys it
await card.locator('[data-testid="stall-qty"]').fill('3');
await page.waitForTimeout(200);
const line = await page.locator(`[data-testid="mk-order-line"][data-good="${good}"]`).innerText().catch(() => '');
if (!/× 3/.test(line)) fails.push(`the order does not show 3 ${good} (${line})`);
const goldBefore = Number((await page.locator('[data-testid="mk-gold"]').innerText()).replace(/\D/g, ''));
await page.locator('[data-testid="mk-buy-all"]').click();
await page.waitForTimeout(500);
const goldAfter = Number((await page.locator('[data-testid="mk-gold"]').innerText()).replace(/\D/g, ''));
console.log(`bought 3 ${good}: gold ${goldBefore} -> ${goldAfter}`);
if (!(goldAfter < goldBefore)) fails.push('Buy all spent no gold');
if (await page.locator('[data-testid="mk-order-line"]').count()) fails.push('the order did not clear after Buy all');
const spill = await page.evaluate(() => [...document.querySelectorAll('[data-testid="stall-good"]')].filter(c => { const r = c.getBoundingClientRect(); return [...c.querySelectorAll('button, input')].some(b => b.getBoundingClientRect().right > r.right + 1); }).length);
if (spill) fails.push(`${spill} goods cards with a box or button past their edge`);
const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
if (over > 0) fails.push(`horizontal overflow ${over}px`);
await page.screenshot({ path: join(process.cwd(), 'test', 'screens', 'market-stall.png') }); // point 1340: the window as the player sees it
await browser.close();
for (const e of errors) console.log('console error:', e);
for (const f of fails) console.log('FAIL:', f);
process.exit(errors.length || fails.length ? 1 : 0);
