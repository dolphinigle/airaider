// GUI check (the quest rework, D-0991, D-0993, D-0996): the quest board's battle-item picker (one a merc, greyed with the reason when the
// stock is short), the elite mod and the consumable drop on the cards, the Arsenal's card, the rarity-coloured frames and Unknown borders.
//   npx tsx test/gui/items-save.ts <dir>; AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &; node test/gui/items.mjs --save <dir>/items.json
// The AI stays off (the proxy is blocked). Screenshots to test/screens/items-*.png; exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SAVE = arg('--save', 'items.json');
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
  const begin = page.locator('.k-modal-layer button:has-text("Begin the week")'); // the week's event banner
  if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }
};
await cont();
await page.waitForSelector('[data-testid="squad-bar"]');
check(await page.locator('[data-testid="item-picker"]').count() > 0, 'each squad slot carries an item picker');
await page.locator('[data-testid="item-open"]').first().click();
await page.waitForSelector('[data-testid="item-list"]');
const opts = page.locator('[data-testid="item-opt"]');
check(await opts.count() > 0, `the picker lists the unlocked items (${await opts.count()})`);
const greyed = page.locator('[data-testid="item-opt"][data-item="bandages"]');
check(await greyed.count() === 1 && await greyed.isDisabled() && /needs .* honey/.test(await greyed.innerText()), 'Bandages greyed, the honey shortfall written on it');
check(/→ \d+%/.test(await page.locator('[data-testid="item-list"]').innerText()), 'a pickable item shows the odds it would read');
await shot('board-picker');
// pick a lit item for the second merc and see it packed
const second = page.locator('[data-testid="item-open"]').nth(1);
if (await second.count()) {
  await page.locator('[data-testid="item-open"]').first().click(); // close the first merc's list
  await second.click();
  const lit = page.locator('[data-testid="item-picker"]').nth(1).locator('[data-testid="item-opt"]:not([disabled])').first();
  const name = (await lit.locator('.qb-iname').innerText()).trim();
  await lit.click();
  await page.waitForTimeout(150);
  check((await page.locator('[data-testid="item-open"]').nth(1).innerText()).includes(name.replace(' ✓', '')), `the second merc packs ${name}`);
}
await shot('board-packed');
// the posters: back to the board's list (another quest's tab), the nightmare's elite line
const tabs = page.locator('[data-testid="quest-tab"][data-diff="nightmare"]');
if (await tabs.count()) { await tabs.first().click(); await page.waitForTimeout(150); check(await page.locator('[data-testid="elite"]').count() > 0, 'the nightmare card shows its elite mod and softener'); await shot('board-nightmare'); }
// rarity frames: the squad faces carry an rc- class
const rc = await page.locator('.k-pc').evaluateAll(es => es.map(e => [...e.classList].find(c => c.startsWith('rc-')) ?? ''));
check(rc.length > 0 && rc.every(Boolean), `every portrait frame takes a rarity colour (${[...new Set(rc)].join(', ')})`);
// the Arsenal's card
await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('airaider.v5.save')); s.screen = { name: 'building', id: 'Arsenal', from: 'base' }; localStorage.setItem('airaider.v5.save', JSON.stringify(s)); });
await page.reload();
await cont();
await page.waitForSelector('[data-testid="arsenal"]');
check(await page.locator('[data-testid="arsenal-item"]').count() > 5, 'the Arsenal card lists its unlocked items');
const aw = await page.evaluate(() => document.documentElement.scrollWidth);
check(aw <= 1366 + 1, `the Arsenal card fits the width (${aw})`);
await shot('arsenal');
// the Unknowns shelf: rarity borders on tickets
await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('airaider.v5.save')); s.screen = { name: 'roster', from: 'base' }; localStorage.setItem('airaider.v5.save', JSON.stringify(s)); });
await page.reload();
await cont();
await page.waitForTimeout(400);
await shot('roster');
const docW = await page.evaluate(() => document.documentElement.scrollWidth);
check(docW <= 1366 + 1, `no sideways scroll (${docW})`);
check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed || errors.length ? 1 : 0);
