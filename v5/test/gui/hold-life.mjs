// GUI check, the hold's life (WP6; D-1200, D-1205, D-1199). The save from `npx tsx test/gui/hold-life-save.ts <dir>`: the Dormitory and
// a Mess Hall upstairs, a worker in the Work Yard, a reader in the Library, a farmer. At 1920 x 1080 it checks the workers stand
// at their posts (feet 50 above their room's floor line), unassigns the Work Yard worker on the Jobs screen and comes back: a walker
// starts, the stair shows solid (.inuse) while it climbs, and it reaches its lounge upstairs (its post's box inside that room). Then
// End week (point 919): the report opens at once; past its popups (lootboxes, the level-up card) and Next week, back on the hold the
// Morale pops, then the level-up pill. Last, a new game opens on the hold, not the quest board.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/hold-life.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a check that failed.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const SAVE = readFileSync(join(DIR, 'hold-life.json'), 'utf8'), META = JSON.parse(readFileSync(join(DIR, 'hold-life.meta.json'), 'utf8'));
const browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
let n = 0;
const shot = async (name) => { const f = join(OUT, `hold-life-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); return f; };

const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
/** past the week's headline and paper to the hold */
const settle = async () => {
  await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
  await page.waitForTimeout(500);
  const begin = page.locator('.k-modal-layer button:has-text("Begin")');
  if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(400); }
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('[data-testid="hold"] .hroom');
  await page.waitForTimeout(500);
};
await page.goto(URL);
await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.prefs'); }, SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await settle();

const scale = () => page.evaluate(() => Number(/scale\(([\d.e-]+)\)/.exec(document.querySelector('[data-testid="hold-world"]').style.transform)[1]));
const box = async sel => page.locator(sel).first().boundingBox();
/** a merc's drawn box (its shown frame) */
const mercBox = unit => page.evaluate(u => {
  const el = document.querySelector(`.hmerc.post[data-unit="${u}"]`);
  const img = el && [...el.querySelectorAll('img')].find(i => getComputedStyle(i).visibility !== 'hidden');
  const r = img?.getBoundingClientRect();
  return r ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
}, unit);
/** the feet (the frame's bottom less its 1.5% margin) against the room's floor line (its bottom): 50 world units above it */
const onPost = async (unit, cell) => {
  const S = await scale(), m = await mercBox(unit), r = await box(`.hroom[data-cell="${cell}"]`);
  if (!m || !r) return { ok: false, why: `no box (${unit} ${!!m}, room ${cell} ${!!r})` };
  const feet = m.y + m.height * 0.985, want = r.y + r.height - 50 * S, cx = m.x + m.width / 2;
  return { ok: Math.abs(feet - want) <= 2 && cx >= r.x && cx <= r.x + r.width, why: `feet ${feet.toFixed(1)} vs ${want.toFixed(1)}, x ${cx.toFixed(0)} in ${r.x.toFixed(0)}-${(r.x + r.width).toFixed(0)}` };
};

// 1. the workers at their posts, the idle merc lounging, in the room's own floor
check(await page.locator('.hmerc.post').count() === 3, `three mercs drawn at their posts (${await page.locator('.hmerc.post').count()})`);
const wy = await onPost(META.walker, '1,0'); check(wy.ok, `the Work Yard worker stands at its post, feet on F-50 (${wy.why})`);
const rd = await onPost(META.reader, '0,0'); check(rd.ok, `the Library reader stands at its post (${rd.why})`);
check(await page.locator(`.hmerc.post[data-unit="${META.walker}"]`).getAttribute('data-pose') === 'work', 'the worker plays the work pose');
await shot('posts');

// 2. unassigned on the Jobs screen: back on the hold it walks to its lounge upstairs, the stair solid while it climbs
await page.locator('[data-door="jobs"] button').first().click();
await page.waitForSelector(`[data-testid="job-worker"][data-unit="${META.walker}"]`);
await page.locator(`[data-testid="job-worker"][data-unit="${META.walker}"]`).first().click(); // the jobs board (point 917): pick the face, then To the bench
await page.locator('[data-testid="jobs-bench"]').click();
await page.waitForTimeout(300);
await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"] .hroom');
const spawned = await page.waitForSelector(`[data-testid="walker"][data-unit="${META.walker}"]`, { state: 'attached', timeout: 3000 }).then(() => true, () => false);
check(spawned, 'the unassigned merc walks (a walker spawns)');
if (spawned) { // on its own floor's walking line first: feet 32 above the Work Yard's floor line
  const S = await scale(), r = await box('.hroom[data-cell="1,0"]');
  const w = await page.evaluate(u => { const img = [...document.querySelectorAll(`[data-testid="walker"][data-unit="${u}"] img`)].find(i => getComputedStyle(i).visibility !== 'hidden'); const b = img?.getBoundingClientRect(); return b ? { y: b.y, h: b.height } : null; }, META.walker);
  const feet = w ? w.y + w.h * 0.985 : NaN, want = r.y + r.height - 32 * S;
  check(Math.abs(feet - want) <= 2, `the walker's feet are on the walking line, F-32 (${feet.toFixed(1)} vs ${want.toFixed(1)})`);
}
const before = await page.locator('.hstair.inuse').count();
const inuse = await page.waitForSelector('.hstair.inuse', { timeout: 30000 }).then(() => true, () => false);
check(before === 0 && inuse, 'the stair is solid (.inuse) while the walker is on it');
if (inuse) {
  const op = await page.locator('.hstair.inuse').first().evaluate(e => getComputedStyle(e).opacity);
  check(Number(op) === 1, `the stair in use shows at full opacity (${op})`);
  await shot('on-the-stair');
}
const arrived = spawned && await page.waitForSelector(`[data-testid="walker"][data-unit="${META.walker}"]`, { state: 'detached', timeout: 45000 }).then(() => true, () => false);
check(arrived, 'the walker arrives (it leaves the walkers)');
await page.waitForTimeout(300);
check(await page.locator('.hstair.inuse').count() === 0, 'no stair stays solid after the walk');
const lg = await onPost(META.walker, META.cell); check(lg.ok, `it now stands in its lounge, the ${META.lounge} upstairs (${lg.why})`);
check(await page.locator(`.hmerc.post[data-unit="${META.walker}"]`).getAttribute('data-pose') === (META.lounge === 'Dormitory' ? 'rest' : 'leisure'), 'in the lounge pose');
await shot('lounging');

// 3. End week (point 919): the week turns at once (the report, no beats first); back on the hold, Morale pops, then a level-up pill
await page.evaluate(() => {
  const t0 = performance.now(), seen = {};
  window.__beats = seen;
  const vis = sel => [...document.querySelectorAll(sel)].some(e => { const s = getComputedStyle(e.matches('.hpop') ? e.firstElementChild : e); return Number(s.opacity) > 0.5; });
  const tick = () => {
    for (const [k, sel] of [['morale', '[data-testid="beat-morale"]'], ['level', '[data-testid="beat-level"]'], ['report', '.screen.wr']]) if (seen[k] == null && vis(sel)) seen[k] = Math.round(performance.now() - t0);
    if (seen.level == null && performance.now() - t0 < 60000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
await page.locator('[data-testid="end"] button, button:has-text("End week")').first().click();
await page.locator('[data-testid="ew-confirm"]').click();
await page.waitForSelector('.screen.wr', { timeout: 20000 }).catch(() => {});
const early = await page.evaluate(() => ({ ...window.__beats }));
check(early.report != null && early.report < 1500 && early.morale == null, `the report opens at once, no beats before it (${early.report} ms)`);
await page.waitForSelector('[data-testid="box-reveal"]', { timeout: 3000 }).catch(() => {});
const popups = [];
for (let i = 0; i < 30 && await page.locator('[data-testid="box-reveal"], .rwp-layer').count(); i++) { // the report's popups: lootboxes (Open, Skip, Nice!), reward cards
  for (const sel of ['[data-testid="box-open"]', '[data-testid="box-reveal-skip"]:not([disabled])', '[data-testid="box-reveal-ok"]', '.rwp-layer .rwp-btn']) {
    const b = page.locator(sel);
    if (await b.count()) { if (sel.startsWith('.rwp')) popups.push(await page.locator('.rwp-title').first().innerText()); await b.first().click(); break; }
  }
  await page.waitForTimeout(400);
}
console.log('popups on the report:', JSON.stringify(popups));
await page.locator('.screen.wr button:has-text("Continue"), .screen.wr button:has-text("Next week")').first().click();
await settle();
await page.waitForSelector('[data-testid="beat-level"]', { state: 'attached', timeout: 5000 }).catch(() => {});
await page.waitForTimeout(900);
await shot('week-end');
const t = await page.evaluate(() => window.__beats);
console.log('beats (ms after the confirm):', JSON.stringify(t));
check(t.morale != null && t.level != null, 'back on the hold, the two beats show (Morale, a level-up)');
check(t.report < t.morale && t.morale <= t.level, 'after the report: Morale, then the level-up');

// 4. a new game opens on the hold
await page.goto(URL);
await page.evaluate(() => localStorage.removeItem('airaider.v5.save'));
await page.reload();
await page.locator('[data-testid="options-btn"]').first().click();
await page.fill('input.seed', '7');
await page.keyboard.press('Escape');
await page.locator('[data-testid="new-game"]').first().click();
await settle();
const scr = await page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).screen);
check(await page.locator('[data-testid="hold"]').count() === 1 && await page.locator('[data-testid="poster"]').count() === 0 && scr.name === 'base', `a new game opens on the hold (${JSON.stringify(scr)})`);
check(await page.locator('[data-door="board"] button').count() === 1, 'the quest board is one door away');
await shot('new-game');

await browser.close();
console.log(errors.length ? `console errors:\n${errors.join('\n')}` : 'no console errors');
if (errors.length || fails.length) process.exit(1);
