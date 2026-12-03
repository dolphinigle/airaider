// GUI check, every screen (stage 7, part 2): loads a mid-game save (the auto-player's, made with the CLI) and visits every
// screen of docs/ui-mock.html: the base screens (Job board, Building cards, Dormitory, Prison, Roster, Merc card,
// Unknowns, Needs and a need's tab, Stock's tabs, Market, Research's outline, a building and its card), then one week (board, run, reward, report).
// Screenshots go to --out (default test/screens/, gitignored), named NN-screen.png; one phone-width pass at the end. The save the CLI
// makes goes to --save (default <out>/gui-mid-<seed>-<weeks>.json), never saves/, and is reused when it already exists.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/screens.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--seed 7] [--weeks 40] [--out DIR] [--save PATH]
// The AI stays off (the proxy is blocked): no model calls, no key. Prints console errors; exits 1 on any.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SEED = arg('--seed', '7'), WEEKS = arg('--weeks', '40');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = resolve(arg('--out', join(ROOT, 'test', 'screens'))), SAVE = resolve(arg('--save', join(OUT, `gui-mid-${SEED}-${WEEKS}.json`)));
mkdirSync(OUT, { recursive: true });
mkdirSync(dirname(SAVE), { recursive: true });

// a mid-game save from the auto-player, standing on the base at a week's start (D-1199: auto stops there, no quest picked yet)
if (!existsSync(SAVE)) {
  const cli = (...a) => execFileSync('npx', ['tsx', 'src/cli/main.ts', ...a, '--save', SAVE], { cwd: ROOT, stdio: 'pipe' });
  cli('new', '--seed', SEED);
  cli('auto', '--weeks', WEEKS);
}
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
const shot = async (name, full = true) => { const f = join(OUT, `s${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = (sel, opts) => page.locator(sel).first().click(opts);
const back = async () => { await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); };
const DOOR = { 'Job board': 'jobs', Dormitory: 'dorm', 'Prison': 'cells', Pens: 'pens', Roster: 'roster', Unknowns: 'unknowns', Needs: 'needs', Stock: 'stock', Market: 'market' };
const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const POP = '[data-testid="unit-popup"]';
/** D-0545: a face opens the unit card popup over the screen; Esc closes it and the screen stays. `how`: 'click' or 'right' (a face with its own press). */
const popup = async (sel, where, how = 'click', force = false) => {
  const at = await page.evaluate(() => location.hash + document.querySelector('h2')?.textContent);
  await page.locator(sel).first().click({ ...(how === 'right' ? { button: 'right' } : {}), force });
  await page.waitForSelector(POP, { timeout: 3000 }).catch(() => undefined);
  const shown = await page.locator(`${POP} [data-testid="inspect"]`).count();
  check(shown === 1, `${where}: a face ${how === 'right' ? 'right-clicked' : 'clicked'} opens the unit card popup`);
  if (!shown) return;
  await page.keyboard.press('Escape');
  check(await page.locator(POP).count() === 0 && at === await page.evaluate(() => location.hash + document.querySelector('h2')?.textContent), `${where}: Esc closes it and the screen stays`);
};
const door = async (label, wait) => { // a door, or a room that owns the screen (it flies in; its panel's Open)
  const room = page.locator(`.hroom[data-door="${DOOR[label]}"]`);
  if (await room.count()) { await room.first().dispatchEvent('click'); await click('[data-testid="room-open"]'); } else await click(`[data-door="${DOOR[label]}"]`);
  await page.waitForSelector(wait);
};

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]'); // a save of a week with no headline opens straight on the paper (D-1126)
await page.waitForTimeout(1200); // the week's events modal opens a moment after the hold: Begin
{ const begin = page.locator('.k-modal-layer button:has-text("Begin")'); if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); } }
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"] .hroom'); // Begin opens the week's paper (D-1126): put it away
if (await page.locator('[data-testid="paper"]').count()) await back();
await shot('base');
check(await page.locator('[data-testid="tray"] [data-testid="tray-card"]').count() >= 1 && await page.locator('[data-testid="bench"], [data-testid="enddock"]').count() === 0, 'Base: the unit tray, no bench or second bottom bar');
await page.locator('.hroom[data-building="Work Yard"]').first().dispatchEvent('click'); await popup('[data-testid="room-panel"] .k-pc', 'Hold room panel'); await page.keyboard.press('Escape'); // the flown-in room's faces open the card

await door('Job board', '[data-testid="job-tile"]'); await shot('jobs'); await back();
for (const b of ['Work Yard', 'Mess Hall', 'War Room', 'Dormitory']) {
  const room = page.locator(`.hroom[data-building="${b}"]`).first();
  if (!(await room.count())) continue;
  await room.dispatchEvent('click'); await click('[data-testid="room-open"]'); // the hold: the room flies in; Open
  await page.waitForSelector('[data-testid="building-card"], .grid.rooms');
  await shot(`building-${b.toLowerCase().replace(/\W+/g, '-')}`);
  await back();
}
await door('Dormitory', '.grid.rooms'); await shot('dorm'); await back();
if (await page.locator('[data-door="cells"]').count()) { await door('Prison', '.grid.rooms'); await shot('cells'); await back(); }
if (await page.locator('[data-door="pens"]').count()) { await door('Pens', '.k-stitle:text-is("Pens")'); await shot('pens'); await back(); } // D-0428, D-1063: once the Prison stands
await door('Roster', '[data-testid="roster-cards"]'); await shot('roster');
await popup('[data-testid="roster-card"] .k-pc.press', 'Roster');
await click('[data-testid="roster-card"] .k-pc.press'); await page.waitForSelector(POP); await page.waitForTimeout(500); await shot('unit-popup', false);
await page.mouse.click(5, 5); check(await page.locator(POP).count() === 0, 'Roster: a click outside closes the popup');
await click('[data-testid="roster-card"] .k-pc.press'); await click(`${POP} [data-testid="inspect-open"]`); await page.waitForSelector('.mcard'); await shot('merc');
check(await page.locator(POP).count() === 0, 'Open card ▸ goes to the full card and closes the popup');
await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]');
await door('Roster', '[data-testid="roster-cards"]');
const thTab = page.locator('[role="tab"]:has-text("Thralls")'), cap = page.locator('[data-testid="roster-card"] .k-pc.press').first();
if (await thTab.count()) { await thTab.click(); await cap.click(); await click(`${POP} [data-testid="inspect-open"]`); await page.waitForSelector('.mcard'); await shot('merc-thrall'); await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); } else await back();
await door('Unknowns', 'h2:has-text("Unknowns")'); await shot('unknowns'); await back();
await door('Needs', 'h2:has-text("Needs")'); await shot('needs');
await click('[data-testid="need-Food"]'); await page.waitForSelector('[data-testid="need-drawer"]'); await shot('needs-tab'); await page.keyboard.press('Escape'); await back(); // a need's dial opens its Drawer
await door('Stock', 'h2:has-text("Stock")'); await shot('stock');
await click('[role="tab"]:has-text("Relics")'); await shot('stock-relics');
await click('[role="tab"]:has-text("Materials")'); await shot('stock-materials'); await back();
await door('Market', 'h2:has-text("Market")'); await shot('market'); await back();
await click('[data-testid="build-open"]'); await page.waitForSelector('[data-testid="build"]'); await shot('build-menu'); // D-1192: the build menu (research-screen.md)
await click('.bt-node.built'); await click('[data-testid="bm-open"]'); await page.waitForSelector('.research'); await shot('upgrades'); // a building's own board
const card = page.locator('[data-testid="rs-card"] button').first();
if (await card.count()) { await card.click(); await page.waitForSelector('[data-testid="building-card"]'); await shot('research-card'); await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); } else await back();

// the weekly path from here: board, run, reward, report
await click('[data-door="board"]'); await page.waitForSelector('[data-testid="poster"]');
await click('[data-testid="poster"] >> nth=0'); await click('[data-testid="squad-fill"]'); await shot('board');
{ // D-0700: the mercs are the unit tray's cards; on the board a click adds one to the squad or takes it out, a right-click is the popup
  const card = page.locator('[data-testid="tray"] [data-testid="tray-card"]:not([data-thrall])').first(), was = await card.getAttribute('aria-pressed');
  await card.click(); const now = await card.getAttribute('aria-pressed');
  check(now !== was && await page.locator(POP).count() === 0, 'Board: a tray card click toggles the squad (no popup)');
  await card.click(); check(await card.getAttribute('aria-pressed') === was, 'Board: a second click toggles it back');
  check(await page.locator('[data-testid="squad-bar"] [data-testid="squad-slot"]').count() >= 1, 'Board: the squad panel shows its slots');
  await popup('[data-testid="tray"] [data-testid="tray-card"]:not([data-thrall])', 'Board', 'right');
  check(await card.getAttribute('aria-pressed') === was, 'Board: the right-click left the squad as it was');
}
await click('[data-testid="squad-send"]'); await page.waitForSelector('[data-testid="hold"]');
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
await page.waitForSelector('.qstage'); await page.waitForTimeout(3000); await shot('run', false);
await popup('.actor.merc[data-card]', 'Run', 'click', true); // the actors walk: no stability wait
await click('[data-testid="run-speed"] button:has-text("4×")'); await click('button:has-text("Skip")');
// Skip quest plays every node and goes straight to the reward (c253f60b); a run that ends on its own pauses on "See the reward"
await page.waitForSelector('.victory2, button:has-text("See the reward")', { timeout: 180000 });
if (!(await page.locator('.victory2').count())) await click('button:has-text("See the reward")');
await page.waitForSelector('.victory2'); await shot('reward');
await popup('[data-testid="victor"][data-card]', 'Reward'); // a squad member's splash card
await click('button:has-text("Continue ▸")'); await page.waitForSelector('[data-testid="result-tiles"]'); await shot('report');
await popup('.k-pc.press[data-card]', 'Report');

// phone width: the densest screens
await click('button:has-text("Next week ▸")');
// D-1199: the week opens on the hold (the week's paper or its headline over it first); the quest board is its Quests door
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
await page.waitForTimeout(400);
if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.locator('[data-door="board"] button').first().click();
await page.waitForSelector('[data-testid="poster"]');
await click('[data-testid="skip"]'); await page.waitForSelector('[data-testid="hold"]');
await page.setViewportSize({ width: 390, height: 844 });
await door('Job board', '[data-testid="job-tile"]'); await shot('phone-jobs'); await back();
await door('Roster', '[data-testid="roster-cards"]'); await click('[data-testid="roster-card"] .k-pc.press'); await page.waitForSelector(POP); await page.waitForTimeout(500); await shot('phone-unit-popup', false);
const pw = await page.locator(`${POP}`).evaluate(el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth && el.scrollWidth <= el.clientWidth; });
check(pw, 'phone: the popup fits the width');
await click(`${POP} [data-testid="inspect-open"]`); await page.waitForSelector('.mcard'); await shot('phone-merc');
await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]');
await click('[data-testid="build-open"]'); await page.waitForSelector('[data-testid="build"]'); await shot('phone-build-menu'); await page.keyboard.press('Escape'); // D-1192

await browser.close();
if (fails.length) { console.error(`${fails.length} check(s) failed`); process.exit(1); }
if (errors.length) { console.error('console errors:\n' + errors.join('\n')); process.exit(1); }
console.log('ok: every screen visited, no console errors');
