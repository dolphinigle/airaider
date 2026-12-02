// GUI check (D-1116): the quest player, full screen on the stage. Loads the save test/gui/quest-player-save.ts writes, sends the squad,
// and watches the run: the stage fills the window, the path bar and the bag show, a check opens its panel with the odds and the needle,
// a fight plays, the boss's intro shows, the bag fills, the run ends with "See the reward". Reads the stage's frame times (window.__stage).
//   npx tsx test/gui/quest-player-save.ts <dir> 7 medium (a run the squad wins); AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &; node test/gui/quest-player.mjs --save <dir>/quest-player.json [--out dir] [--q medium]
// The AI stays off (the /ai/ requests are aborted and the AI set off). A few screenshots only. Exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', 'quest-player.json'), Q = arg('--q', 'medium');
const OUT = arg('--out', join(dirname(fileURLToPath(import.meta.url)), '..', 'screens', 'quest-player'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only
await ctx.addInitScript(q => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.gfx', q); } catch { /* */ } }, Q);
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const shot = async name => { const f = join(OUT, `${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const seen = sel => page.waitForSelector(sel, { timeout: 240000 }).then(() => true, () => false);

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(600);
const begin = page.locator('.k-modal-layer button:has-text("Begin the week")');
if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }
await page.waitForSelector('[data-testid="squad-send"]');
await page.locator('[data-testid="squad-send"]').click();
await page.waitForSelector('[data-testid="hold"]');
await page.locator('button:has-text("End week")').first().click();
await page.locator('[data-testid="ew-confirm"]').click();
check(await seen('[data-testid="run-stage"]'), 'the quest player opens');
const box = await page.locator('[data-testid="run-stage"]').boundingBox();
check(!!box && box.width >= 1590 && box.height >= 890, `it fills the window (${Math.round(box?.width ?? 0)} x ${Math.round(box?.height ?? 0)})`);
check(await page.locator('[data-testid="run-path"] .k-nchip').count() > 1, 'the path bar shows the stops');
check(/Gained so far/i.test(await page.locator('[data-testid="run-loot"]').innerText()), 'the bag shows');
check((await page.locator('[data-testid="run-speed"] [aria-selected="true"]').innerText()).trim() === '2×', 'the speed is 2× by default');
await page.waitForTimeout(5000);
await shot('1-walk');
// frame times while it plays (the stage's own step + draw per frame, a second's average)
const stats = [];
const sample = async () => { const s = await page.evaluate(() => window.__stage?.stats()); if (s) stats.push(s); };
const ck = seen('[data-testid="run-check"]');
for (let i = 0; i < 6; i++) { await page.waitForTimeout(1000); await sample(); }
if (await ck) {
  await page.waitForTimeout(250);
  const t = await page.locator('[data-testid="run-check"]').innerText();
  check(/to pass/.test(t) && /At stake/i.test(t) && /against a Lv/.test(t), 'the check panel shows the odds, the stake and the level against the quest\'s');
  await shot('2-check');
  check(await seen('[data-testid="run-check-result"]'), 'the needle lands and the result shows');
} else check(false, 'a check panel opens');
const bossSeen = await seen('[data-testid="run-boss"]');
check(bossSeen, 'the boss\'s full-screen intro shows');
if (bossSeen) { await page.waitForTimeout(400); await shot('3-boss'); }
for (let i = 0; i < 6; i++) { await page.waitForTimeout(1000); await sample(); }
await shot('4-fight');
const ended = await seen('[data-testid="run-end"]');
check(ended, 'the run ends with "See the reward"');
const gold = ended ? await page.evaluate(() => Number((document.querySelector('[data-testid="run-loot-gold"]')?.textContent ?? '').replace(/\D/g, '') || 0)) : 0;
check(gold > 0, `the bag holds gold (${gold})`);
const pieces = ended ? await page.locator('[data-testid="run-loot"] [data-testid="run-loot-item"]').count() : 0;
console.log(`the bag: ${gold} gold, ${pieces} pieces`);
if (ended) await shot('5-end');
if (stats.length) {
  const avg = stats.reduce((a, s) => a + s.frameMs, 0) / stats.length, worst = Math.max(...stats.map(s => s.frameMs)), fps = stats.reduce((a, s) => a + s.fps, 0) / stats.length;
  console.log(`frame (${Q}): ${avg.toFixed(1)} ms average, ${worst.toFixed(1)} ms worst second, ${fps.toFixed(0)} fps over ${stats.length} s`);
}
check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed || errors.length ? 1 : 0);
