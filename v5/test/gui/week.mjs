// GUI check (stage 7): drives a seeded game through one full week in a headless browser and saves screenshots to test/screens/.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/week.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--seed 7]
// The AI stays off (the proxy is blocked): no model calls, no key. Prints console errors; exits 1 on any.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SEED = arg('--seed', '7');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });

// Playwright's own browser when installed, else the newest headless shell already in the cache (no download needed)
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = (sel, opts) => page.locator(sel).first().click(opts);
// X2: a reveal opens the pull screen (one ticket: the careful reveal); Skip to the end, then Keep
const closePull = async () => {
  const ov = page.locator('[data-testid="pull"]');
  if (!(await ov.count())) return;
  const skip = ov.locator('button:has-text("Skip")');
  if (await skip.count() && await skip.isEnabled()) await skip.click();
  await ov.locator('[data-testid="pull-close"]').click(); // 'Meet them ▸' or 'Continue ▸' (the UI pass)
  await ov.waitFor({ state: 'detached' });
};

await page.goto(URL);
await page.evaluate(() => localStorage.removeItem('airaider.v5.save'));
await page.reload();
await shot('start');
await click('[data-testid="options-btn"]'); // the seed is in the ⚙ Options drawer
await page.fill('input.seed', SEED);
await page.keyboard.press('Escape');
await click('[data-testid="new-game"]'); // New company
// D-1199: the week opens on the hold (the week's paper or its headline over it first); the quest board is its Quests door
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
await page.waitForTimeout(400);
if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.locator('[data-door="board"] button').first().click();
await page.waitForSelector('[data-testid="poster"]');
await shot('board');
await click('[data-testid="poster"] >> nth=0');
await click('[data-testid="squad-fill"]');
await shot('board-squad');
await click('[data-testid="squad-send"]');
await page.waitForSelector('[data-testid="hold"]');
// staff two Jobs on the Jobs board (D-1103 point 917): an idle face picked up from the company list, then the gold card (its best place)
await click('[data-door="jobs"]');
await page.waitForSelector('[data-testid="job-tile"]');
for (let i = 0; i < 2; i++) {
  const idle = page.locator('[data-testid="tray-card"][data-idle]').first();
  if (!(await idle.count())) break;
  await idle.click();
  const best = page.locator('[data-testid="jobs"] .jc.best').first();
  if (!(await best.count())) { await page.keyboard.press('Escape'); break; }
  await best.click();
  await page.waitForTimeout(150);
}
await click('.shead button:has-text("←")'); // ← Back (its destination in the tip)
await page.waitForSelector('[data-testid="hold"]');
await shot('base');
await click('[data-testid="build-open"]');
await shot('base-build');
await page.keyboard.press('Escape'); // the Build palette is a drawer
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
await page.waitForSelector('.qstage');
await page.waitForTimeout(2600);
await shot('run-travel', false);
await page.waitForTimeout(2500);
await shot('run-fight', false);
await click('[data-testid="run-speed"] button:has-text("4×")');
await page.waitForSelector('button:has-text("See the reward")', { timeout: 180000 });
await shot('run-end', false);
await click('button:has-text("See the reward")');
await page.waitForSelector('.victory2');
await shot('reward');
const meet = page.locator('[data-testid="ticket-card"] button:has-text("Open")').first();
if (await meet.count()) { await meet.click(); await page.waitForTimeout(300); await shot('reward-pull'); await closePull(); await shot('reward-met'); }
await click('button:has-text("Continue ▸")');
await page.waitForSelector('[data-testid="result-tiles"]');
await shot('report');
{ // D-0540: the 'XP this week' strip; D-1180: the topic sections, each its facts then its comments (at most 12 in all)
  await page.locator('[data-testid="wr-tab"][data-tab="xp"]').click(); // D-1184: the XP is the report's third page
  const xpN = await page.locator('[data-testid="xp-unit"]').count();
  await page.locator('[data-testid="wr-tab"][data-tab="week"]').click();
  const sayN = await page.locator('[data-testid="report-say"]').count();
  const secN = await page.locator('[data-testid="report-topic"]').count();
  console.log(`report: ${xpN} XP faces, ${secN} sections, ${sayN} comments`);
  if (!xpN || !secN || sayN < 1 || sayN > 12) errors.push(`report: ${xpN} XP faces, ${secN} sections, ${sayN} comments`);
  // D-1180: a line per skill level-up in the Skill ups section, its key number the same N
  const sk = page.locator('[data-testid="report-topic"][data-topic="skill"]');
  const upN = await sk.locator('[data-testid="topic-fact"]').count(), key = (await sk.count()) ? (await sk.locator('[data-testid="topic-key"]').innerText()).trim() : '';
  console.log(`report: ${upN} skill level-ups${key ? ` (key ${key})` : ''}`);
  if (upN ? key !== String(upN) : key) errors.push(`report skill level-ups: ${upN} lines, key '${key}'`);
}
await click('button:has-text("Next week ▸")');
// D-1199: the week opens on the hold (the week's paper or its headline over it first); the quest board is its Quests door
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
await page.waitForTimeout(400);
if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.locator('[data-door="board"] button').first().click();
await page.waitForSelector('[data-testid="poster"]');
await shot('board-week2');
await click('[data-testid="skip"]');
await page.waitForSelector('[data-testid="hold"]');
await click('[data-door="jobs"]');
await page.waitForSelector('[data-testid="job-tile"]');
await shot('jobs');
await click('.shead button:has-text("←")'); // ← Back (its destination in the tip)
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForSelector('[data-testid="hold"]');
await shot('base-phone');

await browser.close();
if (errors.length) { console.error('console errors:\n' + errors.join('\n')); process.exit(1); }
console.log('ok: one week played, no console errors');
