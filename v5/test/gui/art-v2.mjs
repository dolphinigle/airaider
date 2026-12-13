// GUI check, D-0565/D-0569 unit art in the game: from test/gui/art-v2-save.ts's game (a wolfkin Two-handed man and a human Alchemy
// woman, the two units with the new art), the Merc card (splash, the playing corner loop, every act and the four faces in the strip),
// the battle (the walk in, an attack, a hurt), the Reward and the Report. Fails on a broken image or a console error.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/art-v2.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--out DIR]
// The AI stays off (the proxy is blocked): no model calls, no key.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = resolve(arg('--out', join(ROOT, 'test', 'screens', 'art-v2')));
mkdirSync(OUT, { recursive: true });
if (!existsSync(join(OUT, 'art-v2.json'))) execFileSync('npx', ['tsx', 'test/gui/art-v2-save.ts', OUT], { cwd: ROOT, stdio: 'pipe' });
const saveText = readFileSync(join(OUT, 'art-v2.json'), 'utf8'), save = JSON.parse(saveText);
const NAMES = JSON.parse(readFileSync(join(OUT, 'art-v2-names.json'), 'utf8'));

const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], broken = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const click = (sel, opts) => page.locator(sel).first().click(opts);
const shot = async (name, full = true) => {
  await page.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
  const bad = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')));
  for (const b of bad) broken.push(`${name}: ${b}`);
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: full });
  console.log(`${join(OUT, name + '.png')}  (${bad.length} broken)`);
};

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), saveText);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")'); // a week opens on its paper (D-1103 point 919)
await page.waitForSelector('[data-testid="hold"]');
for (const [i, n] of NAMES.entries()) {
  await click('[data-door="roster"]'); await page.waitForSelector('[data-testid="roster-cards"]');
  if (i === 0) await shot('roster');
  await click(`[data-testid="roster-card"]:has-text("${n}") .k-pc.press`); await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); await page.waitForSelector('.mcard');
  // D-0609: a click on the splash opens the zoom popup; the corner loop button shows the strip
  if (i === 0) { await click('.mc-splash'); await page.waitForSelector('[data-testid="splash-zoom"]'); await page.waitForTimeout(300); await shot('zoom'); await page.keyboard.press('Escape'); await page.waitForSelector('[data-testid="splash-zoom"]', { state: 'detached' }); }
  await click('.mc-loop'); await page.waitForSelector('.mc-strip.v2', { timeout: 5000 }).catch(() => console.log('no v2 strip for', n));
  await page.waitForTimeout(300);
  await shot(`merc-${i}`);
  await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]');
}
// the fields: the first production building whose tiles have a worker, its card's tiles playing the work loop (D-0572)
for (const name of ['Farm', 'Work Yard', "Hunter's Lodge", 'Mine', 'Pasture', 'Kitchen', 'Workshop']) {
  const bt = page.locator(`.hroom[data-building="${name}"]`);
  if (!(await bt.count())) continue;
  await bt.first().dispatchEvent('click'); await page.waitForTimeout(600);
  if (await page.locator('.tl-worker').count()) { await page.waitForTimeout(500); await shot('fields'); await page.locator('.tl-map').first().screenshot({ path: join(OUT, 'fields-map.png') }); await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); break; }
  await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]');
}
await page.screenshot({ path: join(OUT, 'base.png') });
await click('[data-door="board"]'); await page.waitForSelector('[data-testid="poster"]'); await shot('board');
// the squad: the two art mercs (a picked quest keeps its poster; tiles toggle a merc in or out)
if (await page.locator('[data-testid="squad-fill"]').count() === 0 && await page.locator('button[data-testid="poster"]').count()) await click('button[data-testid="poster"]');
const ids = Object.fromEntries(save.roster.mercs.map(m => [m.name, m.id]));
const want = NAMES.map(n => ids[n]);
for (let k = 0; k < 8; k++) { // one toggle at a time, reading the grid afresh: out with the others, then in with the art mercs
  const on = await page.evaluate(() => [...document.querySelectorAll('.qb-tile.on')].map(e => e.getAttribute('data-merc')));
  const id = on.find(x => !want.includes(x)) ?? want.find(x => !on.includes(x));
  if (!id) break;
  await page.locator(`.qb-tile[data-merc="${id}"] .k-pc`).first().click(); await page.waitForTimeout(150);
}
await page.waitForTimeout(300);
await shot('squad');
await click('[data-testid="squad-send"]'); await page.waitForSelector('[data-testid="hold"]');
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
const caught = sel => page.waitForFunction(q => !!document.querySelector(q), sel, { polling: 'raf', timeout: 20000 }).then(() => true, () => false);
await page.waitForSelector('.qstage .actor', { timeout: 30000 });
if (await caught('.qspeech .face')) { await page.waitForTimeout(250); await page.screenshot({ path: join(OUT, 'battle-speech.png') }); console.log('speaker pose:', await page.evaluate(() => document.querySelector('.actor:has(.qspeech)')?.className)); } else console.log('no stage speech caught');
await page.waitForTimeout(400); await page.screenshot({ path: join(OUT, 'battle-walk.png') });
await page.waitForSelector('.qstage .actor.foe', { timeout: 30000 });
if (await caught('.actor.merc.pose-attack')) { await page.waitForTimeout(160); await page.screenshot({ path: join(OUT, 'battle-attack.png') }); }
if (await caught('.actor.merc.pose-hurt')) await page.screenshot({ path: join(OUT, 'battle-hurt.png') });
await click('[data-testid="run-speed"] button:has-text("4×")');
await page.waitForSelector('button:has-text("See the reward")', { timeout: 180000 });
await click('button:has-text("See the reward")');
if (await page.waitForSelector('.victory2', { timeout: 10000 }).catch(() => null)) await shot('reward'); else console.log('reward: not reached');
await click('button:has-text("Continue ▸")');
await page.waitForSelector('[data-testid="result-tiles"]');
await shot('report');
await browser.close();
console.log('art mercs:', NAMES.join(', '));
if (broken.length) console.error('broken images:\n' + broken.join('\n'));
if (errors.length) console.error('console errors:\n' + errors.join('\n'));
if (broken.length || errors.length) process.exit(1);
console.log('ok');
