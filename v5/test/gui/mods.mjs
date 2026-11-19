// GUI check (D-1000 to D-1003, D-1002): each quest card's starred mod chips (the star row in its rarity colour), the item picker's
// "counters" / "helps" tags, and the run screen's big "Gained so far" tally ticking up as the run banks.
//   npx tsx test/gui/mods-save.ts <dir>; AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &; node test/gui/mods.mjs --save <dir>/mods.json
// The AI stays off (the proxy is blocked). Screenshots to test/screens/mods-*.png; exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SAVE = arg('--save', 'mods.json');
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
const shot = async (name, full = true) => { const f = join(OUT, `mods-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(600);
const begin = page.locator('.k-modal-layer button:has-text("Begin the week")');
if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }
await page.waitForSelector('[data-testid="squad-bar"]');
// the cards' mod chips: each starred mod with its star row, coloured by rarity (rc-...)
const chips = page.locator('[data-testid="mod-chip"]');
check(await chips.count() > 0, `the cards show mod chips (${await chips.count()})`);
const stars = await page.locator('[data-testid="mod-chip"] .sr').evaluateAll(es => es.map(e => [...e.classList].find(c => c.startsWith('rc-')) ?? ''));
check(stars.length > 0 && stars.every(Boolean), `every starred chip has a rarity-coloured star row (${[...new Set(stars)].join(', ')})`);
check(new Set(stars).size > 1, 'stars of two rarities show (1★ grey, 1½★ sage)');
await shot('board');
// the picker: counters and helps tags for the card's mods (Ambush, Evasive)
await page.locator('[data-testid="item-open"]').first().click();
await page.waitForSelector('[data-testid="item-list"]');
const helps = await page.locator('[data-testid="item-list"] [data-testid="item-helps"]').count(), counters = await page.locator('[data-testid="item-list"] [data-testid="item-counters"]').count();
check(helps > 0, `the first merc's picker tags items that help (${helps})`);
let anyCounters = counters;
for (let k = 1; k < await page.locator('[data-testid="item-open"]').count() && !anyCounters; k++) {
  await page.keyboard.press('Escape'); // close merc k-1's picker
  await page.waitForTimeout(100);
  await page.locator('[data-testid="item-open"]').nth(k).click();
  await page.waitForTimeout(100);
  anyCounters = await page.locator('[data-testid="item-list"] [data-testid="item-counters"]').count();
}
check(anyCounters > 0, `some merc's picker tags an item that counters a card mod (${anyCounters})`);
await shot('picker');
await page.keyboard.press('Escape');
// send the squad and watch the tally
await page.locator('[data-testid="squad-send"]').click();
await page.waitForSelector('.tile');
await page.locator('button:has-text("End week")').first().click();
await page.locator('[data-testid="ew-confirm"]').click();
await page.waitForSelector('[data-testid="run-loot"]', { timeout: 30000 });
check(/Gained so far/i.test(await page.locator('[data-testid="run-loot"]').innerText()), 'the run screen shows "Gained so far"');
await page.waitForFunction(() => Number((document.querySelector('[data-testid="run-loot-gold"]')?.textContent ?? '0').match(/\d+/)?.[0] ?? 0) > 0, null, { timeout: 120000 });
await page.waitForTimeout(900); // the count-up settles
const gold = Number((await page.locator('[data-testid="run-loot-gold"]').innerText()).match(/\d+/)?.[0] ?? 0);
check(gold > 0, `the tally's gold ticked up after the first fight (${gold})`);
const size = await page.locator('[data-testid="run-loot-gold"]').evaluate(e => parseFloat(getComputedStyle(e).fontSize));
check(size >= 30, `the gold is big (${size}px)`);
await shot('run-tally', false);
// a drop lands in the tally as the run banks it (the card's drops sit on its nodes)
const drop = await page.waitForSelector('[data-testid="run-loot"] .r-ld', { timeout: 120000 }).then(() => true, () => false);
check(drop, 'a drop shows in the tally once banked');
if (drop) { await page.waitForTimeout(500); await shot('run-tally-drop', false); }
check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed || errors.length ? 1 : 0);
