// GUI check, rare finds and the Prestige prizes (D-0426 item 4): loads the saves `npx tsx test/gui/finds-save.ts <dir>` writes. On the
// Unknowns save: the top bar's next goal and what it pays, and the next prize; the Unknowns list marks the rare Unknowns; identifying the
// relic Unknown opens its find card (the engine's headline, the relic's name and where it waits) above the screen, which closes;
// meeting the 3★ recruit opens one too; then phone width. On the Reward save: the rare drop's highlighted line.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/finds.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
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
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `n${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = sel => page.locator(sel).first().click();
// X2: a reveal opens the pull screen (one ticket: the careful reveal); Skip to the end, then Keep
const closePull = async () => {
  const ov = page.locator('[data-testid="pull"]');
  if (!(await ov.count())) return;
  const skip = ov.locator('button:has-text("Skip")');
  if (await skip.count() && await skip.isEnabled()) await skip.click();
  await ov.locator('[data-testid="pull-close"]').click(); // 'Meet them ▸' or 'Continue ▸' (the UI pass)
  await ov.waitFor({ state: 'detached' });
};
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const load = async (file, wait) => {
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await click('button:has-text("Continue")');
  await page.waitForSelector(wait);
};

await load('finds-unknowns.json', '[data-testid="hold"]');
const goal = page.locator('[data-testid="prestige"]'); // the Prestige block: the next rung and the prize in its tip, the 🎁 tick on its gauge
// the rungs as D-0478 (c0cffb89) moved them: rung 1 at 70, the first prize at 98 (this check read 72 and 100 since then)
check(/◆70: 10 wood/.test(await goal.getAttribute('data-tip')) && (await goal.locator('.k-tick').count()) === 1, 'the top bar names the next rung and what it pays (◆70: 10 wood), its tick on the gauge');
const prize = goal;
check((await prize.count()) === 1 && /prize ◆98: a 3★ relic/.test(await prize.getAttribute('data-tip')), 'the top bar names the next prize (◆98: a 3★ relic)');
await page.locator('header.gamebar').screenshot({ path: join(OUT, `n${String(++n).padStart(2, '0')}-topbar-prize.png`) });
console.log(join(OUT, `n${String(n).padStart(2, '0')}-topbar-prize.png`));

await click('[data-door="unknowns"]');
await page.waitForSelector('.k-stitle:text-is("Unknowns")'); // the crumb ("8 to reveal") is gone: the title
check((await page.locator('[data-testid="shelf-ticket"][data-rare="1"] .k-badge').count()) === 2, 'the Unknowns shelf marks both rare Unknowns');
check((await page.locator('[data-testid="finds"]').count()) === 0, 'no find card before a reveal');
await click('[data-testid="shelf-ticket"][data-kind="relic"] [data-testid^="rv"] button');
await closePull();
await page.waitForSelector('[data-testid="finds"]');
const card = await page.locator('[data-testid="finds"]').innerText();
check(/A \d(½)?★ relic!/.test(card) && /Stock/.test(card), 'identifying the relic opens its find card (headline, where it waits)');
await shot('find-relic');
await click('[data-testid="finds"] button:has-text("Got it")');
check((await page.locator('[data-testid="finds"]').count()) === 0, 'Got it closes the find card');
await click('[data-testid="shelf-ticket"][data-kind="recruit"] [data-testid^="rv"] button');
await closePull();
await page.waitForSelector('[data-testid="finds"]');
check(/A \d(½)?★ recruit!/.test(await page.locator('[data-testid="finds"]').innerText()) && /just met: hire it or let it go/.test(await page.locator('[data-testid="finds"]').innerText()), 'meeting the Guaranteed 4★ recruit opens its find card');
await page.setViewportSize({ width: 390, height: 844 });
await shot('find-phone');
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
check(!wide, 'no horizontal scroll at phone width');
await page.setViewportSize({ width: 1366, height: 900 });

await load('finds-reward.json', '[data-testid="loot"]');
const drops = page.locator('[data-testid="rare-drop"]');
check((await drops.count()) === 1 && /A rare find: a .*relic Unknown!/.test(await drops.innerText()), 'the Reward screen highlights the rare drop (one, the relic Unknown)');
await shot('reward-rare');

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
