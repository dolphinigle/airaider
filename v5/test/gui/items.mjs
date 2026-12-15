// GUI check (the quest rework, D-0991, D-0993, D-0996): the quest board's battle-item picker (one a merc, greyed with the reason when the
// stock is short), the elite mod and the consumable drop on the cards, the Arsenal's card, the rarity-coloured frames and Unknown borders.
//   npx tsx test/gui/items-save.ts <dir>; AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &; node test/gui/items.mjs --save <dir>/items.json
// The AI stays off (the proxy is blocked). Screenshots to test/screens/items-*.png; exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', 'items.json');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const shot = async name => { const f = join(OUT, `items-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
const cont = async () => {
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForTimeout(600);
  if (await page.locator('[data-testid="paper"]').count()) { await page.locator('.shead button:has-text("←")').first().click(); await page.waitForTimeout(300); } // D-1103 point 1558: the week's paper opens first
  const begin = page.locator('.k-modal-layer button:has-text("Begin the week")'); // the week's event banner
  if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }
};
await cont();
await page.waitForSelector('[data-testid="squad-bar"]');
check(await page.locator('[data-testid="item-picker"]').count() > 0, 'each squad slot carries an item slot');
// the designer 2026-11-20: nothing packed by default; an empty slot is a square with a +, a packed one the item's icon and name
const slots = page.locator('[data-testid="item-open"]');
check((await slots.nth(1).locator('.qb-iplus').count()) === 1, 'the second merc\'s slot starts empty (+)');
check((await slots.first().locator('.qb-iic').count()) === 1, 'the first merc\'s packed item shows its icon');
await slots.first().click();
await page.waitForSelector('[data-testid="item-list"]');
const opts = page.locator('[data-testid="item-opt"]');
check(await opts.count() > 0, `the picker lists the unlocked items (${await opts.count()})`);
check(await page.locator('[data-testid="item-list"] [data-testid="item-clear"]').count() === 1, 'the picker offers None');
check(await page.locator('[data-testid="item-list"] [data-testid="item-opt"] .qb-iic').count() === await opts.count(), 'every item tile has its icon');
const greyed = page.locator('[data-testid="item-opt"][data-item="rope"]');
check(await greyed.count() === 1 && await greyed.isDisabled() && /needs .* rope/.test(await greyed.innerText()), 'the Climbing rope greyed, the rope shortfall written on it');
check(/→ \d+%/.test(await page.locator('[data-testid="item-list"]').innerText()), 'a pickable item shows the odds it would read');
await page.waitForTimeout(300); // the picker's fade-in
await shot('board-picker');
// pick a lit item for the second merc and see it packed
const second = slots.nth(1);
if (await second.count()) {
  await page.keyboard.press('Escape'); // close the first merc's picker
  await page.waitForTimeout(100);
  await second.click();
  await page.waitForSelector('[data-testid="item-list"]');
  const lit = page.locator('[data-testid="item-list"] [data-testid="item-opt"]:not([disabled])').first();
  const name = (await lit.locator('.qb-iname').innerText()).trim();
  await lit.click();
  await page.waitForTimeout(150);
  check((await slots.nth(1).innerText()).includes(name.replace(' ✓', '')), `the second merc packs ${name}`);
  check(await page.locator('[data-testid="item-list"]').count() === 0, 'a pick closes the picker');
  await shot('board-packed');
  await slots.nth(1).click(); // None empties it again
  await page.locator('[data-testid="item-list"] [data-testid="item-clear"]').click();
  await page.waitForTimeout(150);
  check((await slots.nth(1).locator('.qb-iplus').count()) === 1, 'None empties the slot');
}
// phone width: the slots and the picker (a bottom sheet there) fit with no sideways scroll
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(250);
await slots.first().scrollIntoViewIfNeeded();
await slots.first().click();
await page.waitForSelector('[data-testid="item-list"]');
await page.waitForTimeout(250);
// (the squad bar and the picker; the shell's top bar and goods strip are checked by their own scripts)
const pw = await page.evaluate(() => { const b = document.querySelector('[data-testid="item-list"] .k-obody'), q = document.querySelector('[data-testid="squad-bar"]'); return [Math.round(q?.getBoundingClientRect().right ?? 0), q?.scrollWidth ?? 0, q?.clientWidth ?? 0, b?.scrollWidth ?? 0, b?.clientWidth ?? 0]; });
check(pw[0] <= 390 && pw[1] <= pw[2] + 1 && pw[3] <= pw[4] + 1, `phone: the squad bar and the picker fit with no sideways scroll (bar right ${pw[0]}, bar ${pw[1]}/${pw[2]}, picker ${pw[3]}/${pw[4]})`);
await page.screenshot({ path: join(OUT, 'items-board-picker-phone.png') });
await page.keyboard.press('Escape');
await page.waitForTimeout(150);
await page.setViewportSize({ width: 1366, height: 900 });
await page.waitForTimeout(250);
// the posters: back to the board's list (another quest's tab), the nightmare's elite line
const tabs = page.locator('[data-testid="quest-tab"][data-diff="nightmare"]');
if (await tabs.count()) { await tabs.first().click(); await page.waitForTimeout(150); check(await page.locator('[data-testid="elite"]').count() > 0, 'the nightmare card shows its elite mod and softener'); await shot('board-nightmare'); }
// rarity frames: the squad faces carry an rc- class
const rc = await page.locator('.k-pc').evaluateAll(es => es.map(e => [...e.classList].find(c => c.startsWith('rc-')) ?? ''));
check(rc.length > 0 && rc.every(Boolean), `every portrait frame takes a rarity colour (${[...new Set(rc)].join(', ')})`);
// the Arsenal's card
await page.evaluate(() => { const s = JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')); s.screen = { name: 'building', id: 'Arsenal', from: 'base' }; localStorage.setItem('airaider.v5.save', JSON.stringify(s)); });
await page.reload();
await cont();
await page.waitForSelector('[data-testid="arsenal"]');
check(await page.locator('[data-testid="arsenal-item"]').count() > 5, 'the Arsenal card lists its unlocked items');
const aw = await page.evaluate(() => document.documentElement.scrollWidth);
check(aw <= 1366 + 1, `the Arsenal card fits the width (${aw})`);
await shot('arsenal');
// the Unknowns shelf: rarity borders on tickets
await page.evaluate(() => { const s = JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')); s.screen = { name: 'roster', from: 'base' }; localStorage.setItem('airaider.v5.save', JSON.stringify(s)); });
await page.reload();
await cont();
await page.waitForTimeout(400);
await shot('roster');
const docW = await page.evaluate(() => document.documentElement.scrollWidth);
check(docW <= 1366 + 1, `no sideways scroll (${docW})`);
check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed || errors.length ? 1 : 0);
