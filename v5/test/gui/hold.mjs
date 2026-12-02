// GUI check, the hold screen (WP3; D-1193..D-1207). The save from `npx tsx test/gui/hold-save.ts <dir>`: a 5 x 4 hold over tiers 1-5
// with stairs, two open foundations and four decorations. At 1920 x 1080 it measures the scene's DOM boxes against each floor's floor
// line F (corridor top F-48 and 60 high, the stair's bottom step and top tread on the walking lines F-32, decorations' base F-16, pillars
// from the room's top to the corridor), checks there is no sideways page scroll, cycles every switch of the bottom bar, zooms (buttons,
// wheel, drag), flies into a room and back (the button and Esc), opens a room's door, and keeps the switches over a reload. With
// --haiku it sends two screenshots to Haiku (cheap vision) for "nothing floats, labels readable".
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/hold.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/] [--haiku]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a check that failed.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const SAVE = readFileSync(join(DIR, 'hold.json'), 'utf8'), G = JSON.parse(SAVE);
const browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const near = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;
let n = 0;
const shot = async (name) => { const f = join(OUT, `hold-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); return f; };

const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
// the particle read (particles.json) is the art set's; here one stand-in source on the Dormitory's picture, so its canvas shows
const DORM = `rooms/dormitory-above-t${G.base.buildings.Dormitory.tier}`;
await ctx.route('**/img/hold/particles.json', r => r.fulfill({ json: { [DORM]: [{ type: 'flame', x: 0.5, y: 0.5, w: 0.06, h: 0.08 }, { type: 'smoke', x: 0.5, y: 0.4, w: 0.06, h: 0.06 }] } }));
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(URL);
await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.prefs'); }, SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"] .hroom');
const begin = page.locator('.k-modal-layer button:has-text("Begin")');
if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); }
await page.waitForTimeout(800); // pictures load

// ------------------------------------------------------------------ the geometry, in screen pixels
const scaleOf = () => page.evaluate(() => Number(/scale\(([\d.e-]+)\)/.exec(document.querySelector('[data-testid="hold-world"]').style.transform)[1]));
const geo = await page.evaluate(() => {
  const box = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right }; };
  const all = sel => [...document.querySelectorAll(sel)].map(e => ({ k: e.dataset.k, cell: e.dataset.cell, ...box(e), op: Number(getComputedStyle(e).opacity) }));
  return { rooms: all('.hroom[data-cell]'), corr: all('.hcorr[data-k]'), pillars: all('.hpillar'), stairs: all('.hstair'), decor: all('.hdecor'), ends: all('.hcap'), dirt: all('.hdirt'),
    plates: all('.hplate'), page: [document.documentElement.scrollWidth, document.documentElement.clientWidth] };
});
const S = await scaleOf(), F = {}, TOP = {};
for (const r of geo.rooms) { const f = Number(r.cell.split(',')[1]); F[f] = r.b; TOP[f] = r.y; }
console.log(`scale ${S.toFixed(4)}; floors ${Object.keys(F).sort((a, b) => b - a).join(' ')}; rooms ${geo.rooms.length}, corridor segments ${geo.corr.length}, pillars ${geo.pillars.length}, stairs ${geo.stairs.length}, decorations ${geo.decor.length}`);
check(geo.rooms.every(r => near(r.h, 270 * S, 1) && near(r.w, 480 * S, 1)), 'every room is a 16:9 cell, 480 x 270 room units');
check(geo.rooms.length === Object.keys(G.base.hold.slots).length, `one cell per slot (${geo.rooms.length})`);
const floorOf = k => Number(k.split(',').at(-1));
check(geo.corr.length > 0 && geo.corr.every(c => near(c.y, F[floorOf(c.k)] - 48 * S) && near(c.h, 60 * S)), 'each corridor segment tops 48 over its floor line and is 60 high');
check(geo.pillars.length > 0 && geo.pillars.every(p => { const f = floorOf(p.k); return near(p.y, TOP[f] - 4 * S) && near(p.b, F[f] - 48 * S); }), 'each pillar runs from the room top to the corridor top');
const perFloor = f => geo.pillars.filter(p => floorOf(p.k) === f).length;
check(perFloor(0) === 6 && perFloor(2) === 3, `pillars: seams + 2 a floor (ground ${perFloor(0)}, floor 2 ${perFloor(2)})`);
const anchors = await page.evaluate(async () => { try { return await (await fetch('img/hold/anchors.json')).json(); } catch { return {}; } });
let stairOk = geo.stairs.length === Object.keys(G.base.hold.stairs).length;
for (const st of geo.stairs) {
  const lower = Number(st.k.split(':')[1]), src = await page.locator(`[data-k="${st.k}"]`).getAttribute('src');
  const a = anchors[src.replace(/^img\/hold\//, '').replace(/\.webp$/, '')] ?? { top: 0.005, bot: 0.994 };
  const bot = st.y + a.bot * st.h, top = st.y + a.top * st.h;
  if (!near(bot, F[lower] - 32 * S) || !near(top, F[lower + 1] - 32 * S)) { stairOk = false; console.log(`  stair ${lower}: bottom ${bot.toFixed(1)} vs ${(F[lower] - 32 * S).toFixed(1)}, top ${top.toFixed(1)} vs ${(F[lower + 1] - 32 * S).toFixed(1)}`); }
}
check(stairOk, 'each stair: bottom step on the lower walking line (F-32), top tread on the upper one');
check(geo.decor.length === G.base.hold.decor.length && geo.decor.every(d => near(d.b, F[G.base.hold.decor[Number(d.k.split(':')[1])].floor] - 16 * S)), 'each decoration stands 16 over its floor line');
const world = await page.locator('[data-testid="hold-world"]').boundingBox();
check(geo.dirt.length === 2 && near(geo.dirt[0].x, world.x) && near(geo.dirt[1].r, world.x + world.width), 'the dirt walk runs from the world edges to the ground floor');
check(geo.ends.some(e => /end:roof/.test(e.k)) && geo.ends.some(e => /end:upper/.test(e.k)) && geo.ends.some(e => /end:ground/.test(e.k)) && geo.ends.some(e => /end:below/.test(e.k)), 'end pieces of all four kinds');
check(geo.page[0] <= geo.page[1], `no sideways page scroll at 1920 x 1080 (${geo.page[0]} <= ${geo.page[1]})`);
const stage = await page.locator('.hstage').boundingBox();
// D-1103 point 913: the base is full screen, the five rooms span it, the stock panel and the hero list float over it with a border
const lay = await page.evaluate(() => {
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom, pos: c.position, bw: parseFloat(c.borderTopWidth) }; };
  const ground = [...document.querySelectorAll('.hroom[data-cell$=",0"]')].map(e => e.getBoundingClientRect());
  return { win: [innerWidth, innerHeight], bar: box(document.querySelector('[data-testid="topbar"]')), res: box(document.querySelector('[data-testid="respanel"]')), tray: box(document.querySelector('[data-testid="tray"]')),
    rows: ground.length ? [Math.min(...ground.map(r => r.left)), Math.max(...ground.map(r => r.right))] : null };
});
console.log('layout', JSON.stringify({ win: lay.win, stage: [stage.x, stage.y, stage.width, stage.height], world: [world.x, world.width], res: lay.res, tray: lay.tray, rooms: lay.rows }));
check(near(stage.x, 0, 1) && near(stage.width, lay.win[0], 1) && near(stage.y, lay.bar.b, 2), `the stage takes the window's width, under the top bar (${Math.round(stage.width)} of ${lay.win[0]})`);
check(lay.rows && near(lay.rows[0], stage.x, 2) && near(lay.rows[1], stage.x + stage.width, 2), `at zoom 1 the room columns span the stage (${lay.rows?.map(Math.round).join('..')})`);
check(world.height > stage.height ? world.y <= stage.y + 1 && world.y + world.height >= stage.y + stage.height - 1 : near(world.y + world.height, stage.y + stage.height, 3),
  'at zoom 1 the world fills the stage\'s height (a taller hold is panned), or a lower one has its ground at the bottom');
for (const [k, b] of [['stock panel', lay.res], ['hero list', lay.tray]])
  check(b && b.pos === 'absolute' && b.bw >= 2 && b.x >= stage.x && b.r <= stage.x + stage.width + 0.5 && b.y >= stage.y && b.b <= stage.y + stage.height + 0.5, `the ${k} floats over the stage with a border (${b && [Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h)].join(',')})`);
const plateSize = await page.locator('.hplate').first().evaluate(e => parseFloat(getComputedStyle(e).fontSize) * (e.getBoundingClientRect().height / e.offsetHeight));
check(plateSize >= 12, `name plates read at ${plateSize.toFixed(1)} px on screen`);
const cutP = await page.evaluate(() => [...document.querySelectorAll('.hlab .hplate > span')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.closest('.hlab').getBoundingClientRect().right + 1).map(e => e.textContent));
check(cutP.length === 0, `every room name shows whole inside its room${cutP.length ? ` (cut: ${cutP.join(', ')})` : ''}`);
const fx = await page.evaluate(() => { const cs = [...document.querySelectorAll('.hfx')]; return { n: cs.length, lit: cs.map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let a = 0; for (let i = 3; i < d.length; i += 4) a += d[i]; return a; }) }; });
check(fx.n === 1 && fx.lit[0] > 0, `a room with particle sources gets its canvas, and it draws (${fx.n} canvas, alpha ${fx.lit.join(',')})`);
const painted = await shot('painted');

// ------------------------------------------------------------------ the switches
const seg = (g, v) => page.locator(`[data-testid="hold-${g}"] button[data-v="${v}"]`);
const attr = k => page.locator('[data-testid="hold"]').getAttribute(k);
const opOf = sel => page.locator(sel).first().evaluate(e => Number(getComputedStyle(e).opacity));
for (const [fg, want] of [['stairs', [0.2, 1]], ['faded', [0.3, 0.3]], ['hidden', [0, 0]], ['full', [1, 1]]]) {
  await seg('fg', fg).click(); await page.waitForTimeout(350);
  const got = [await opOf('.hstair'), await opOf('.hdecor')];
  check(await attr('data-fg') === fg && near(got[0], want[0], 0.02) && near(got[1], want[1], 0.02), `Front ${fg}: stairs ${got[0]}, decorations ${got[1]}`);
}
await seg('labels', 'titles').click();
check(await page.locator('.hplate').first().isVisible() && !(await page.locator('.hix').first().isVisible()), 'Labels Titles: plates only');
await seg('labels', 'off').click();
check(!(await page.locator('.hplate').first().isVisible()), 'Labels Off: no plates');
await seg('labels', 'all').click();
check(await page.locator('.hix').first().isVisible(), 'Labels All: the room labels show');
check(!(await seg('layer', 'jobs').isDisabled()) && !(await seg('layer', 'build').isDisabled()) && await attr('data-layer') === 'rooms', 'Layer: Rooms on, Build and Jobs on offer (test/gui/hold-build.mjs, test/gui/jobs-board.mjs)');
await seg('art', 'chibi').click(); await page.waitForTimeout(300);
const chibi = await page.evaluate(() => ({ cells: document.querySelectorAll('.hroom.chibi').length, gone: document.querySelectorAll('.hstair, .hdecor, .hpano, .hpillar, .hroof, .hcap, .hdirt, .wx, .hfx').length, flat: document.querySelectorAll('.hcorr.hflat').length }));
const cut = await page.evaluate(() => [...document.querySelectorAll('.hlab .hplate > span')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.closest('.hlab').getBoundingClientRect().right + 1).map(e => e.textContent));
check(cut.length === 0, `Chibi: every name shows whole inside its cell${cut.length ? ` (cut: ${cut.join(', ')})` : ''}`);
check(chibi.cells > 0 && chibi.gone === 0 && chibi.flat === 5, `Chibi: ${chibi.cells} cells, flat strips ${chibi.flat}, no stairs, decorations or scenery (${chibi.gone})`);
const chibiShot = await shot('chibi');
await page.reload();
await page.locator('button:has-text("Continue")').first().click().catch(() => {});
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"] .hroom');
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"] .hroom');
check(await attr('data-art') === 'chibi', 'the switches are kept over a reload (prefs)');
await seg('art', 'painted').click(); await page.waitForTimeout(300);

// ------------------------------------------------------------------ zoom, pan, fly in
const s0 = await scaleOf();
await page.locator('[data-testid="zoom-in"]').click(); await page.waitForTimeout(600);
const s1 = await scaleOf();
check(near(s1 / s0, 1.25, 0.01), `+ zooms in (x${(s1 / s0).toFixed(3)})`);
await page.mouse.move(stage.x + stage.width / 2, stage.y + stage.height / 2);
await page.mouse.wheel(0, -400); await page.waitForTimeout(200);
const s2 = await scaleOf();
check(s2 > s1, `the wheel zooms in (x${(s2 / s1).toFixed(2)})`);
// the world's transition has landed: its computed scale is the scale it was set to
const settle = () => page.waitForFunction(() => { const w = document.querySelector('[data-testid="hold-world"]'), m = /scale\(([\d.e-]+)\)/.exec(w.style.transform);
  return !!m && Math.abs(new DOMMatrix(getComputedStyle(w).transform).a - Number(m[1])) < 1e-4; }, null, { timeout: 3000 }).catch(() => {});
const tr = () => page.evaluate(() => document.querySelector('[data-testid="hold-world"]').style.transform);
const before = await tr();
await page.mouse.move(stage.x + 400, stage.y + 300); await page.mouse.down(); await page.mouse.move(stage.x + 600, stage.y + 380, { steps: 6 }); await page.mouse.up();
check(await tr() !== before && await page.locator('[data-testid="room-panel"]').count() === 0, 'a drag pans (and is not a click)');
for (let i = 0; i < 8; i++) await page.locator('[data-testid="zoom-out"]').click({ force: true }).catch(() => {});
await page.waitForTimeout(600);
check(near(await scaleOf(), s0 * 0.5, 0.0005), 'zoom out goes past the fit, to half of it (point 913: to see under the floating panels)');
const out = await page.locator('[data-testid="hold-world"]').boundingBox();
check(out.width < stage.width, `zoomed out, the whole world shows (${Math.round(out.width)} < ${Math.round(stage.width)})`);
await page.locator('.hroom[data-building="Library"]').click(); await page.waitForTimeout(100); await settle();
const lib = await page.locator('.hroom[data-building="Library"]').boundingBox();
check(await page.locator('[data-testid="room-panel"]').isVisible() && (lib.width >= stage.width * 0.9 || lib.height >= (stage.height - 132) * 0.9), `a click flies into the room (${Math.round(lib.width)} x ${Math.round(lib.height)}) with its panel`);
check((await page.locator('[data-testid="room-panel"]').innerText()).includes('Library'), 'the panel names the room');
await page.keyboard.press('Escape'); await page.waitForTimeout(100); await settle();
// a hold taller than the stage is panned (point 913): the view comes back where it flew from, so zoom out to reach any room
const whole = async () => { for (let i = 0; i < 4; i++) await page.locator('[data-testid="zoom-out"]').click({ force: true }).catch(() => {}); await page.waitForTimeout(600); };
await whole();
await page.locator('.hroom[data-building="Dormitory"]').click(); await page.waitForTimeout(100); await settle(); // a room with its 16:9 picture (the placeholder pack's)
const flown = await shot('flown');
await page.keyboard.press('Escape'); await page.waitForTimeout(700);
check(await page.locator('[data-testid="room-panel"]').count() === 0 && near(await scaleOf(), s0, 0.0005), 'Esc flies back to the hold');
await page.locator('.hroom[data-building="Library"]').click(); await page.waitForTimeout(600);
await page.locator('[data-testid="room-back"]').click(); await page.waitForTimeout(600);
check(await page.locator('[data-testid="room-panel"]').count() === 0, '"← the hold" flies back');
await whole();
await page.locator('.hroom[data-building="Market"]').click(); await page.waitForTimeout(600);
await page.locator('[data-testid="room-open"]').click();
await page.waitForFunction(() => !document.querySelector('[data-testid="hold"]'));
const scr = await page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save')).screen.name);
check(scr === 'market', `Open goes to the room's own screen (${scr})`);
await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('[data-testid="hold"] .hroom');
await page.locator('[data-testid="build-open"]').click();
check(await page.locator('[data-testid="build"]').isVisible(), 'New building opens the build menu');
await page.keyboard.press('Escape');

// ------------------------------------------------------------------ the review switches in the address: ?tier=6 paints every room at tier 6, ?season=4 is winter
await page.goto(`${URL}?tier=6&season=4`);
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"] .hroom');
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"] .hroom');
const dev = await page.evaluate(() => ({ t6: [...document.querySelectorAll('.hroom[data-building] > img')].every(e => /-t6\.webp$|-t4\.jpg$/.test(e.getAttribute('src') ?? '')), snow: document.querySelectorAll('.hsnow').length, flakes: document.querySelectorAll('.wx.flake').length }));
check(dev.t6 && dev.snow > 0 && dev.flakes === 80, `?tier=6&season=4: every room at tier 6 (or its old picture at 4), snow on the roofs (${dev.snow}), 80 flakes (${dev.flakes})`);

// ------------------------------------------------------------------ a cheap vision read (Haiku), on request
if (process.argv.includes('--haiku')) {
  const ask = (img, q) => {
    const msg = { type: 'user', message: { role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: readFileSync(img).toString('base64') } }, { type: 'text', text: q }] } };
    const out = execFileSync('claude', ['-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
      '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game screenshots and answer with JSON only.'], { cwd: tmpdir(), input: JSON.stringify(msg) + '\n', encoding: 'utf8', timeout: 180000, maxBuffer: 1 << 24 });
    const res = out.trim().split('\n').map(l => JSON.parse(l)).filter(o => o.type === 'result').at(-1);
    return JSON.parse(String(res.result).match(/\{[\s\S]*\}/)[0]);
  };
  // judge the hold only (the middle picture and its bottom bar): the side panels are other screens' parts; petals, leaves, motes and
  // snow drifting in the sky are the season's weather; greyed-out buttons are disabled on purpose
  const Q = 'This is a game screen. Judge ONLY the large picture in the middle: a side-on cross-section of a fortress with rooms in rows, walkways along the front of each row, stairs between rows, and small objects standing on the walkways, with name labels on the rooms. Ignore the panels on the left and right and the bar at the top. Small petals, leaves, motes or snowflakes drifting in the sky are weather and belong there. Answer JSON {"floating": [solid things (stairs, walkway pieces, objects, roof pieces) that hang in the air with no support, or stand above or below the walkway they belong on], "unreadable": [room labels too small, cut off or too low-contrast to read], "ok": true|false}.';
  for (const f of [painted, chibiShot, flown]) { const a = ask(f, Q); console.log('haiku', f.split('/').at(-1), JSON.stringify(a)); check(a.ok !== false, `Haiku: ${f.split('/').at(-1)} reads fine`); }
}

check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
console.log(fails.length ? `${fails.length} FAILED` : 'all ok');
process.exit(fails.length ? 1 : 0);
