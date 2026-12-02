// D-1103 point 918: the hold opens one floor under the ground; a click on a room flies in, a double click opens its details (the building
// card, its picture the room as the hold draws it) and a double click on an open slot opens the build menu for it.
// Run (a save from test/gui/hold-save.ts):  AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   node test/gui/hold-clicks.mjs --dir <dir> [--out <dir>]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const SAVE = readFileSync(join(DIR, 'hold.json'), 'utf8');
const browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const shot = async name => { const f = join(OUT, `hold-${name}.png`); await page.screenshot({ path: f }); console.log(f); return f; };
const toHold = async () => {
  await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('[data-testid="hold"] .hroom');
  const begin = page.locator('.k-modal-layer button:has-text("Begin")');
  if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); }
};
await page.goto(URL);
await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.prefs'); }, SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await toHold();
await page.waitForTimeout(900);

// the opening view: the stage's bottom one room under the ground line
const v = await page.evaluate(() => {
  const st = document.querySelector('.hstage').getBoundingClientRect();
  const under = [...document.querySelectorAll('.hworld > .hroom[data-cell]')].filter(e => Number(e.dataset.cell.split(',')[1]) === -1).map(e => e.getBoundingClientRect());
  const ground = [...document.querySelectorAll('.hworld > .hroom[data-cell]')].filter(e => Number(e.dataset.cell.split(',')[1]) === 0).map(e => e.getBoundingClientRect());
  return { stB: st.bottom, g: ground[0] && ground[0].bottom, u: under[0] && { t: under[0].top, b: under[0].bottom } };
});
console.log('view', JSON.stringify(v));
await shot('open-view');
check(v.g != null && v.g < v.stB - 50, 'the ground floor sits above the stage bottom, the ground under it in view');
if (v.u) check(Math.abs(v.u.b - v.stB) < 40, `the first floor underground ends at the stage's bottom (${Math.round(v.u.b)} vs ${Math.round(v.stB)})`);

// a click flies in (the panel), a double click opens the card
const BUSY = await page.evaluate(() => { // the room a worker stands in (its sprite's feet inside the room)
  const rooms = [...document.querySelectorAll('.hworld > .hroom[data-building]')].map(e => ({ n: e.dataset.building, r: e.getBoundingClientRect() }));
  for (const im of document.querySelectorAll('.hmerc.post img')) { const b = im.getBoundingClientRect(), x = b.left + b.width / 2, y = b.bottom - 4; const h = rooms.find(o => x > o.r.left && x < o.r.right && y > o.r.top && y < o.r.bottom); if (h) return h.n; }
  return 'Work Yard';
});
console.log('room', BUSY);
const room = page.locator(`.hworld > .hroom[data-building="${BUSY}"]`).first();
await room.click(); await page.waitForTimeout(700);
check(await page.locator('[data-testid="room-panel"]').count() === 1, 'a click on a room flies in to it');
await page.keyboard.press('Escape'); await page.waitForTimeout(600);
await room.dblclick(); await page.waitForTimeout(900);
check(await page.locator('[data-testid="building-card"]').count() === 1, 'a double click opens the room\'s card');
await page.waitForSelector('[data-testid="room-view"] .hworld .hroom', { timeout: 5000 }).catch(() => {});
await page.waitForTimeout(1500);
const rv = await page.evaluate(() => {
  const b = document.querySelector('[data-testid="room-view"]')?.getBoundingClientRect();
  const inside = [...document.querySelectorAll('[data-testid="room-view"] .hmerc img')].filter(i => getComputedStyle(i).visibility !== 'hidden').map(i => i.getBoundingClientRect()).filter(r => r.width > 0 && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top);
  return { w: b?.width, h: b?.height, rooms: document.querySelectorAll('[data-testid="room-view"] .hroom').length, workers: document.querySelectorAll('[data-testid="workers"] [data-unit], [data-testid="workers"] .js-face, [data-testid="workers"] img').length, inside: inside.length };
});
console.log('room view', JSON.stringify(rv));
check(rv.w > 300 && rv.rooms > 0, `the card's picture is the room as the hold draws it (${Math.round(rv.w)}x${Math.round(rv.h)})`);
check(rv.inside >= 1, `a worker stands in the picture (${rv.inside} sprites in view)`);
await shot('card-room');

// a double click on an open slot opens the build menu for it
await page.locator('.shead button:has-text("←")').first().click();
await toHold(); await page.waitForTimeout(700);
const open = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('airaider.v5.save')); return Object.entries(s.base?.hold?.slots ?? s.state?.base?.hold?.slots ?? {}).filter(([, v]) => v === '').map(([k]) => k); });
console.log('open slots', JSON.stringify(open));
if (open.length) {
  await page.locator(`.hworld > .hroom[data-cell="${open[0]}"]`).first().dblclick(); await page.waitForTimeout(700);
  check(await page.locator('[data-testid="build-tree"]').count() > 0, `a double click on an open slot opens the build menu (${open[0]})`);
  await shot('slot-menu');
} else console.log('skip: no open slot in this save');
// point 931: the Jobs layer: a double click on a room's card opens the room's card too, and the Rooms layer's "+ Tile" warnings show on the cards
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
if (await page.locator('[data-testid="building-card"]').count()) { await page.locator('.shead button:has-text("←")').first().click(); await toHold(); }
const tilesRooms = await page.locator('[data-testid="tile-need"]').count();
await page.locator('[data-testid="hold-layer"] button[data-v="jobs"]').click(); await page.waitForTimeout(600);
const tilesJobs = await page.locator('[data-testid="job-tile-need"]').count();
check(tilesJobs === tilesRooms, `the Jobs layer's cards carry the + Tile warnings (${tilesJobs} on Jobs, ${tilesRooms} on Rooms)`);
await shot('jobs-layer-tiles');
await page.locator(`[data-testid="hold"] .jc.hold[data-building="${BUSY}"] .jc-name`).first().dblclick(); await page.waitForTimeout(900);
check(await page.locator('[data-testid="building-card"]').count() === 1, 'a double click on a room\'s card on the Jobs layer opens the room\'s card');
check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
console.log(fails.length ? `${fails.length} failed` : 'all ok');
process.exit(fails.length ? 1 : 0);
