// GUI look (D-0556 item 8): the Loop Hero fight stage. Starts a new game (AI off), sends a squad on a quest that opens on a
// fight, and saves screenshots: the fight about 3 s in, a hit with its reason tag, the clock if the fight reaches it, Pause
// holding the fight's clock, the result card, and the stage at a narrow window. Checks the stage's parts are drawn.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/stage.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--seed 7] [--poster 1] [--out dir]
//   a 3-merc fight: npx tsx test/gui/stage-save.ts <dir>, then node test/gui/stage.mjs --save <dir>/stage3.json --out <dir>/three
// The AI stays off (the proxy is blocked). Exits 1 on a failure.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SEED = arg('--seed', '7'), POSTER = arg('--poster', '1'), SAVE = arg('--save', '');
const OUT = arg('--out', join(dirname(fileURLToPath(import.meta.url)), '..', 'screens', 'stage'));
mkdirSync(OUT, { recursive: true });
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
const click = (sel, opts) => page.locator(sel).first().click(opts);
const fail = msg => { console.error(`FAIL: ${msg}`); process.exit(1); };
const shot = name => page.screenshot({ path: join(OUT, `${name}.png`) });
const sec = async () => Number((await page.locator('[data-testid="run-clock"] .r-clab span').first().textContent().catch(() => '0')).replace(/\D+/g, '') || 0);

await page.goto(URL);
await page.evaluate(() => localStorage.removeItem('airaider.v5.save'));
await page.reload();
if (SAVE) { // a written game (test/gui/stage-save.ts: three mercs on a squad of 3)
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
  await page.reload();
  await click('button:has-text("Continue")');
} else {
  await click('[data-testid="options-btn"]'); // the seed is in the ⚙ Options drawer
  await page.fill('input.seed', SEED);
  await page.keyboard.press('Escape');
  await click('[data-testid="new-game"]'); // New company
  // D-1199: a new game opens on the hold (the week's paper over it first); the quest board is the hold's Quests door
  await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
  await page.waitForTimeout(400);
  if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.locator('[data-door="board"] button').first().click();
}
await page.waitForSelector('[data-testid="poster"]');
await click(`[data-testid="poster"] >> nth=${POSTER}`);
await click('[data-testid="squad-fill"]');
await click('[data-testid="squad-send"]');
await page.waitForSelector('[data-testid="hold"]');
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
await page.waitForSelector('.qstage');
await page.waitForSelector('.r-atk', { timeout: 30000 }); // the fight's stage is up
const mercs = await page.locator('.actor.merc').count(), foes = await page.locator('.actor.foe').count();
for (const sel of ['.r-plate', '.r-atk', '[data-testid="run-clock"]']) if (!(await page.locator(sel).count())) fail(`no ${sel} on the stage`);
await page.waitForFunction(() => /^[3-9]/.test(document.querySelector('[data-testid="run-clock"] .r-clab span')?.textContent ?? ''), null, { timeout: 15000 });
await shot('1-fight-3s');
// a hit with a reason tag (Tough, Weak!, Thorns…): screenshot the moment one floats
const tagged = await page.waitForSelector('.dmg .r-tag', { timeout: 25000 }).then(() => true, () => false);
if (tagged) await shot('2-number-and-tag');
// a Magic wave or a Spirit heal, when the squad has one
const wave = await page.waitForSelector('.r-wave', { timeout: 6000 }).then(() => true, () => false);
if (wave) { await page.waitForTimeout(120); await shot('2b-wave'); } // near the wave's peak
const heal = await page.waitForSelector('.dmg.heal, .dmg.ward', { timeout: 6000 }).then(() => true, () => false);
if (heal) await shot('2c-help');
// Pause holds the fight's clock
await page.keyboard.press('Space');
const s0 = await sec();
await page.waitForTimeout(1500);
const s1 = await sec();
if (await page.locator('[data-testid="run-clock"]').count() && s1 !== s0) fail(`paused, but the clock ran ${s0} → ${s1}`);
await shot('3-paused');
await page.keyboard.press('Space');
// the clock, if this fight reaches it; else the result card
const end = await page.waitForSelector('[data-testid="run-clock"].hot, [data-testid="run-result"]', { timeout: 90000 }).catch(() => null);
if (!end) fail('neither the clock nor the result card came');
let clock = false;
if (await page.locator('[data-testid="run-clock"].hot').count()) { clock = true; await shot('4-clock'); await page.waitForSelector('[data-testid="run-result"]', { timeout: 120000 }); }
await page.waitForTimeout(400);
await shot('5-result-card');
const rows = await page.locator('[data-testid="run-result"] .r-rr').count();
if (rows < 1) fail('the result card has no merc rows');
// the card holds about 3 s at 1×, then the quest moves on with no click
const t0 = Date.now();
await page.waitForSelector('[data-testid="run-result"]', { state: 'detached', timeout: 10000 });
const held = (Date.now() - t0) / 1000;
// the next fight (if any) at a narrow window
await page.setViewportSize({ width: 820, height: 900 });
const next = await page.waitForSelector('.r-atk', { timeout: 20000 }).then(() => true, () => false);
if (next) { await page.waitForTimeout(2500); await shot('6-narrow'); }
await browser.close();
if (errors.length) { console.error('console errors:\n' + errors.join('\n')); process.exit(1); }
console.log(`ok: ${mercs} mercs v ${foes} foes; tag seen ${tagged}; wave ${wave}; heal or ward ${heal}; clock reached ${clock}; result rows ${rows}; card held ${held.toFixed(1)} s; narrow shot ${next}; screenshots in ${OUT}`);
