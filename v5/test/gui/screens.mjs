// GUI check, every screen (stage 7, part 2): loads a mid-game save (the auto-player's, made with the CLI) and visits every
// screen of docs/ui-mock.html: the base screens (Job board, Building cards, Dormitory, Captive Quarters, Roster, Merc card,
// Unknowns, Needs and a need's tab, Stock's tabs, Market, Research's outline, a building and its card), then one week (board, run, reward, report).
// Screenshots go to --out (default test/screens/, gitignored), named NN-screen.png; one phone-width pass at the end. The save the CLI
// makes goes to --save (default <out>/gui-mid-<seed>-<weeks>.json), never saves/, and is reused when it already exists.
//   npx vite --port 5199 --strictPort &   (then)   node test/gui/screens.mjs [--url http://localhost:5199] [--seed 7] [--weeks 40] [--out DIR] [--save PATH]
// The AI stays off (the proxy is blocked): no model calls, no key. Prints console errors; exits 1 on any.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SEED = arg('--seed', '7'), WEEKS = arg('--weeks', '40');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = resolve(arg('--out', join(ROOT, 'test', 'screens'))), SAVE = resolve(arg('--save', join(OUT, `gui-mid-${SEED}-${WEEKS}.json`)));
mkdirSync(OUT, { recursive: true });
mkdirSync(dirname(SAVE), { recursive: true });

// a mid-game save from the auto-player, standing on the base (the week's quest skipped)
if (!existsSync(SAVE)) {
  const cli = (...a) => execFileSync('npx', ['tsx', 'src/cli/main.ts', ...a, '--save', SAVE], { cwd: ROOT, stdio: 'pipe' });
  cli('new', '--seed', SEED);
  cli('auto', '--weeks', WEEKS);
  cli('do', 'skip');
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
const back = async () => { await click('.shead button:has-text("←")'); await page.waitForSelector('.tile'); };
const DOOR = { 'Job board': 'jobs', Dormitory: 'dorm', 'Captive Quarters': 'cells', Pens: 'pens', Roster: 'roster', Unknowns: 'unknowns', Needs: 'needs', Stock: 'stock', Market: 'market', Research: 'research' };
const door = async (label, wait) => { await click(`[data-door="${DOOR[label]}"]`); await page.waitForSelector(wait); }; // a dock door or a cell that opens its screen

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('.tile');
await shot('base');

await door('Job board', '[data-testid="job-tile"]'); await shot('jobs'); await back();
for (const b of ['Work Yard', 'Mess Hall', 'War Room', 'Dormitory']) {
  const tile = page.locator(`.tile:has(b:text-is("${b}"))`).first();
  if (!(await tile.count())) continue;
  await tile.locator(`b:text-is("${b}")`).first().click(); // its name: worker faces on the picture open their own menus
  await page.waitForSelector('[data-testid="building-card"], .grid.rooms');
  await shot(`building-${b.toLowerCase().replace(/\W+/g, '-')}`);
  await back();
}
await door('Dormitory', '.grid.rooms'); await shot('dorm'); await back();
if (await page.locator('[data-door="cells"]').count()) { await door('Captive Quarters', '.grid.rooms'); await shot('cells'); await back(); }
if (await page.locator('[data-door="pens"]').count()) { await door('Pens', '.k-stitle:text-is("Pens")'); await shot('pens'); await back(); } // D-0428: once the Captives' Yard stands
await door('Roster', '[data-testid="roster-cards"]'); await shot('roster');
await click('[data-testid="roster-card"] .k-pc.press'); await page.waitForSelector('.mcard'); await shot('merc');
await click('.shead button:has-text("←")'); await page.waitForSelector('.tile');
await door('Roster', '[data-testid="roster-cards"]');
const thTab = page.locator('[role="tab"]:has-text("Thralls")'), cap = page.locator('[data-testid="roster-card"] .k-pc.press').first();
if (await thTab.count()) { await thTab.click(); await cap.click(); await page.waitForSelector('.mcard'); await shot('merc-thrall'); await click('.shead button:has-text("←")'); await page.waitForSelector('.tile'); } else await back();
await door('Unknowns', 'h2:has-text("Unknowns")'); await shot('unknowns'); await back();
await door('Needs', 'h2:has-text("Needs")'); await shot('needs');
await click('[data-testid="need-Food"]'); await page.waitForSelector('[data-testid="need-drawer"]'); await shot('needs-tab'); await page.keyboard.press('Escape'); await back(); // a need's dial opens its Drawer
await door('Stock', 'h2:has-text("Stock")'); await shot('stock');
await click('[role="tab"]:has-text("Relics")'); await shot('stock-relics');
await click('[role="tab"]:has-text("Materials")'); await shot('stock-materials'); await back();
await door('Market', 'h2:has-text("Market")'); await shot('market'); await back();
await door('Research', '.research'); await shot('research'); // research-screen.md: a building's tree, Ready now, the side panel
await click('.rs-goal[data-goal="Morale"]'); await shot('research-morale'); await click('.rs-goal[data-goal="Morale"]');
await click('[data-testid="rs-maptoggle"]'); await page.waitForSelector('[data-testid="rs-map"]'); await shot('research-map'); await click('[data-testid="rs-maptoggle"]');
const card = page.locator('[data-testid="rs-card"] button').first();
if (await card.count()) { await card.click(); await page.waitForSelector('[data-testid="building-card"]'); await shot('research-card'); await click('.shead button:has-text("←")'); await page.waitForSelector('.tile'); } else await back();

// the weekly path from here: board, run, reward, report
await click('[data-door="board"]'); await page.waitForSelector('[data-testid="poster"]');
await click('[data-testid="poster"] >> nth=0'); await click('[data-testid="squad-fill"]'); await shot('board');
await click('[data-testid="squad-send"]'); await page.waitForSelector('.tile');
await click('button:has-text("End week")');
await page.waitForSelector('.qstage'); await page.waitForTimeout(3000); await shot('run', false);
await click('[data-testid="run-speed"] button:has-text("4×")'); await click('button:has-text("Skip")');
// Skip quest plays every node and goes straight to the reward (c253f60b); a run that ends on its own pauses on "See the reward"
await page.waitForSelector('.victory2, button:has-text("See the reward")', { timeout: 180000 });
if (!(await page.locator('.victory2').count())) await click('button:has-text("See the reward")');
await page.waitForSelector('.victory2'); await shot('reward');
await click('button:has-text("Continue ▸")'); await page.waitForSelector('[data-testid="result-tiles"]'); await shot('report');

// phone width: the densest screens
await click('button:has-text("Next week ▸")'); await page.waitForSelector('[data-testid="poster"]');
await click('[data-testid="skip"]'); await page.waitForSelector('.tile');
await page.setViewportSize({ width: 390, height: 844 });
await door('Job board', '[data-testid="job-tile"]'); await shot('phone-jobs'); await back();
await door('Roster', '[data-testid="roster-cards"]'); await click('[data-testid="roster-card"] .k-pc.press'); await page.waitForSelector('.mcard'); await shot('phone-merc');
await click('.shead button:has-text("←")'); await page.waitForSelector('.tile');
await door('Research', '.research'); await shot('phone-research'); await back();

await browser.close();
if (errors.length) { console.error('console errors:\n' + errors.join('\n')); process.exit(1); }
console.log('ok: every screen visited, no console errors');
