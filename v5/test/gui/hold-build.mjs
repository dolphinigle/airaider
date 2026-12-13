// GUI check, the hold's Build and Decorate layers (WP5; D-1200, D-1195; D-1103 point 1223 parted them). The save from `npx tsx
// test/gui/hold-build-save.ts <dir>`: the opening hold with the Library and the Mine built, floor -1 dug at columns 2-3 (one open), a
// ground lot open, three decorations in the chest. At 1920 x 1080 it switches to Build (no chest, no decoration names, decorations
// not draggable), opens a slot (gold drops by its 10 g), builds a Tavern on "+ Build here" in the dug room (a Farm there shows why
// not), drags the Mine to a ground lot (red, refused with the reason), swaps two rooms, slides a stair (it clamps and is kept over a
// reload); then switches to Decorate (the chest, no dig, frame or "+ Build here" marks, rooms not draggable), places a decoration
// from the chest on a walkway (its base on F-16, its name shown) and puts it back.
// With --haiku it sends the Build screenshot to Haiku (cheap vision) for "labels readable, nothing overlaps".
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/hold-build.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/] [--haiku]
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
const SAVE = readFileSync(join(DIR, 'hold-build.json'), 'utf8');
const browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const near = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;
let n = 0;
const shot = async (name) => { const f = join(OUT, `hold-build-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); return f; };

const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const toHold = async () => {
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('[data-testid="hold"] .hroom');
  const begin = page.locator('.k-modal-layer button:has-text("Begin")');
  if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); }
  await page.waitForTimeout(600);
};
await page.goto(URL);
await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.prefs'); }, SAVE);
await page.reload();
await toHold();

const save = () => page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')));
const seg = (g, v) => page.locator(`[data-testid="hold-${g}"] button[data-v="${v}"]`);
const scaleOf = () => page.evaluate(() => Number(/scale\(([\d.e-]+)\)/.exec(document.querySelector('[data-testid="hold-world"]').style.transform)[1]));
const boxOf = async sel => { const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error(`no box: ${sel}`); return b; };
/** a point inside a room clear of the stairs (they stand at column centres) and of the labels */
const inRoom = async cell => { const b = await boxOf(`.hroom[data-cell="${cell}"]`); return { x: b.x + b.width * 0.14, y: b.y + b.height * 0.55 }; };
const mid = b => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
const press = async (from, to, during) => {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 14 });
  if (during) await during();
  await page.mouse.up(); await page.waitForTimeout(300);
};
const toasts = () => page.locator('[data-testid="toasts"]').innerText().catch(() => '');

// ------------------------------------------------------------------ into Build mode
check(!(await seg('layer', 'build').isDisabled()) && !(await seg('layer', 'decor').isDisabled()), 'Layer: Build and Decorate are on offer');
await seg('layer', 'build').click(); await page.waitForTimeout(500);
const marks = await page.evaluate(() => ({ dig: [...document.querySelectorAll('[data-open]')].map(e => [e.dataset.open, e.textContent]), here: [...document.querySelectorAll('[data-empty]')].map(e => e.dataset.empty),
  chest: document.querySelectorAll('[data-testid="chest"]').length, names: document.querySelectorAll('.hdname').length, tray: document.querySelectorAll('[data-testid="build-tray"]').length,
  decorPe: [...document.querySelectorAll('.hdecor')].map(e => getComputedStyle(e).pointerEvents), page: [document.documentElement.scrollWidth, document.documentElement.clientWidth] }));
console.log('  open on offer', JSON.stringify(marks.dig), 'build here', marks.here.join(' '));
check(marks.dig.some(([c, t]) => c === '0,-1' && /dig · 10 g/.test(t)) && marks.dig.some(([c, t]) => c === '0,1' && /frame · 10 g/.test(t)) && marks.dig.some(([c, t]) => c === '1,-2' && /dig · 20 g/.test(t)),
  'the slots to open show ⛏ dig / 🪵 frame with their price (10 g a floor away from the ground, D-1103 point 1059)');
check(marks.dig.some(([c]) => c === '4,1'), 'a frame on offer over an open ground lot (D-1103 point 1001)');
check(marks.here.includes('2,-1') && marks.here.includes('4,0'), '"+ Build here" on each open slot');
check(marks.tray === 1 && marks.chest === 0 && marks.names === 0, `Build shows its own tray, no decorations' chest and no decoration names (tray ${marks.tray}, chest ${marks.chest}, names ${marks.names})`);
check(marks.decorPe.length > 0 && marks.decorPe.every(x => x === 'none'), `Build: the decorations take no pointer (${marks.decorPe.join(',')})`);
check(marks.page[0] <= marks.page[1], `no sideways page scroll (${marks.page[0]} <= ${marks.page[1]})`);
const covered = await page.evaluate(() => {
  const bx = e => e.getBoundingClientRect(), hit = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
  const plates = [...document.querySelectorAll('.hlab .hplate')].map(bx);
  return [...document.querySelectorAll('.hpill')].filter(e => plates.some(c => hit(bx(e), c))).map(e => e.textContent);
});
check(covered.length === 0, `no Build pill covers a room's name plate at the fit${covered.length ? ` (${covered.join(', ')})` : ''}`);
const opStair = await page.locator('.hstair').first().evaluate(e => Number(getComputedStyle(e).opacity));
check(near(opStair, 1, 0.02), `the foreground shows solid in Build (stair ${opStair})`);
const buildShot = await shot('build');

// ------------------------------------------------------------------ open a slot: gold drops by 10
const g0 = (await save()).gold;
await page.locator('[data-open="0,-1"]').click(); await page.waitForTimeout(300);
let sv = await save();
check(sv.gold === g0 - 10 && sv.base.hold.slots['0,-1'] === '', `dig 0,-1: gold ${g0} -> ${sv.gold}, the slot is open`);
check(await page.locator('[data-empty="0,-1"]').count() === 1, 'the new dug room offers "+ Build here"');

// ------------------------------------------------------------------ build here: a Farm can't go below ground; a Tavern can
await page.locator('[data-empty="2,-1"]').click();
await page.locator('[data-testid="build"]').waitFor();
check((await page.locator('[data-testid="build"]').innerText()).includes('Which building goes here?'), 'the build menu opens for that slot');
await page.locator('[data-testid="build-Farm"]').click();
check(await page.locator('[data-testid="build-here-no"]').isDisabled() && (await page.locator('[data-testid="build-here-why"]').innerText()).includes('Farm goes on the ground floor only'),
  'a Farm in a dug room: Build off, with the reason');
await page.locator('[data-testid="build-Tavern"]').click();
await page.locator('[data-testid="build-picked"] button:has-text("Build")').first().click();
await page.waitForTimeout(400);
sv = await save();
check(sv.base.hold.slots['2,-1'] === 'Tavern' && sv.base.hold.slots['4,0'] === '', `the Tavern stands in the chosen slot 2,-1 (the first open lot 4,0 stays open)`);
check(await page.locator('[data-testid="toasts"] .k-toast.t-bad .k-tn').count() > 0, 'its cost shows as a toast, as a build from the menu does');
check(await page.locator('[data-testid="raise-fx"]').count() > 0, 'the new room plays its construction beat');
await page.waitForTimeout(2500); // the beat ends

// ------------------------------------------------------------------ drag the Mine to a ground lot: red with the reason, refused
let why = '', bad = false;
await press(await inRoom('1,-1'), mid(await boxOf('.hroom[data-cell="4,0"]')), async () => {
  bad = await page.locator('[data-testid="move-target"].bad[data-to="4,0"]').count() === 1;
  why = await page.locator('[data-testid="move-why"]').innerText().catch(() => '');
  check(await page.locator('.hghost').count() === 1, 'a dragged room shows its ghost');
});
check(bad && why.includes('Mine: goes below ground only'), `the Mine over a ground lot: the target is red with the reason ("${why}")`);
sv = await save();
check(sv.base.hold.slots['1,-1'] === 'Mine' && sv.base.hold.slots['4,0'] === '', 'the Mine stays below ground');
check((await toasts()).includes('goes below ground only'), 'the refusal shows as a toast with the reason');

// ------------------------------------------------------------------ swap two rooms
let ok = false;
await press(await inRoom('0,0'), mid(await boxOf('.hroom[data-cell="1,0"]')), async () => { ok = await page.locator('[data-testid="move-target"].ok[data-to="1,0"]').count() === 1; });
sv = await save();
check(ok && sv.base.hold.slots['0,0'] === 'Work Yard' && sv.base.hold.slots['1,0'] === 'Dormitory', `the Dormitory and the Work Yard swap (target green: ${ok})`);
check(await page.locator('.hroom[data-cell="1,0"][data-building="Dormitory"]').count() === 1, 'the scene draws the swap');
const chip = await boxOf('.hlab[data-cell="1,0"] .hix-bl [data-tip]'); // a room is taken by its label's chip too (it does not pan the view)
await press(mid(chip), mid(await boxOf('.hroom[data-cell="0,0"]')));
sv = await save();
check(sv.base.hold.slots['0,0'] === 'Dormitory' && sv.base.hold.slots['1,0'] === 'Work Yard', 'a room dragged by its output chip swaps back');

// ------------------------------------------------------------------ slide a stair: it clamps where both floors are; kept over a reload
await seg('layer', 'decor').click(); // D-1103 point 1226: the stairs slide on Decorate
const st0 = await boxOf('.hstair[data-k="stair:-1"]');
await press(mid(st0), { x: mid(st0).x + 900, y: mid(st0).y + 10 });
sv = await save();
const st1 = await boxOf('.hstair[data-k="stair:-1"]'), S = await scaleOf();
check(sv.base.hold.stairs['-1'] === 2.5 && near(st1.x - st0.x, 480 * S, 2), `the stair slides and stops at the end both floors share (x ${sv.base.hold.stairs['-1']}, moved ${Math.round(st1.x - st0.x)} px)`);
await page.reload(); await toHold();
const st2 = await boxOf('.hstair[data-k="stair:-1"]');
check((await save()).base.hold.stairs['-1'] === 2.5 && near(st2.x, st1.x, 1) && await page.locator('[data-testid="hold"]').getAttribute('data-layer') === 'decor', 'the stair (and Decorate) are kept over a reload');

// ------------------------------------------------------------------ the Decorate layer: the chest, no Build marks; a decoration from the chest to a walkway, then back
check(await page.locator('[data-testid="hold-layer"] button[data-v="decor"]').innerText() === '🏆 Decorate', 'Layer: Decorate is its own switch');
await seg('layer', 'decor').click(); await page.waitForTimeout(500);
const dm = await page.evaluate(() => ({ dig: document.querySelectorAll('[data-open], [data-empty], [data-testid="build-tray"]').length,
  chest: [...document.querySelectorAll('[data-testid="chest-item"]')].map(e => e.dataset.n), names: [...document.querySelectorAll('.hdname')].map(e => e.textContent),
  pref: JSON.parse(localStorage.getItem('airaider.v5.prefs') ?? '{}').hold?.layer,
  pe: [...document.querySelectorAll('.hstair')].map(e => getComputedStyle(e).pointerEvents), cur: [...document.querySelectorAll('.hroom[data-building]')].map(e => getComputedStyle(e).cursor),
  decCur: [...document.querySelectorAll('.hdecor')].map(e => getComputedStyle(e).cursor) }));
check(dm.dig === 0, `Decorate shows no dig, frame or "+ Build here" marks and no Build tray (${dm.dig})`);
check(dm.chest.join(',') === '1,2,3', `the chest holds the three decorations (${dm.chest.join(',')})`);
check(dm.names.join(',') === 'Potted palm', `Labels All: the placed decoration shows its name (${dm.names.join(', ')})`);
check(dm.pref === 'decor', `the Decorate layer is kept in the prefs (${dm.pref})`);
check(dm.pe.length > 0 && dm.pe.every(x => x === 'none') && !dm.cur.includes('grab') && dm.decCur.every(x => x === 'grab'), `Decorate: the stairs take no pointer, the rooms show no grab, the decorations do (${dm.decCur.join(',')})`);
await shot('decorate');
const slots0 = JSON.stringify((await save()).base.hold.slots);
await press(await inRoom('0,0'), mid(await boxOf('.hroom[data-cell="1,0"]')));
check(JSON.stringify((await save()).base.hold.slots) === slots0 && await page.locator('[data-testid="move-target"]').count() === 0, 'Decorate: a room does not drag (the press pans the view)');
const ground = await boxOf('.hroom[data-cell="2,0"]'), S2 = await scaleOf();
await press(mid(await boxOf('[data-testid="chest-item"][data-n="1"]')), { x: ground.x + ground.width / 2, y: ground.y + ground.height - 30 * S2 });
sv = await save();
const placed = sv.base.hold.decor.findIndex(d => d.n === 1);
check(placed >= 0 && sv.base.hold.decor[placed].floor === 0 && !sv.base.hold.chest.includes(1), `the Trophy cup stands on the ground floor's walkway (x ${sv.base.hold.decor[placed]?.x?.toFixed(2)})`);
const dec = await boxOf(`.hdecor[data-k="decor:${placed}"]`);
check(near(dec.y + dec.height, ground.y + ground.height - 16 * S2, 1.5), 'its base is on the walkway front edge (F-16)');
const names = await page.locator('.hdname').allInnerTexts();
check(names.includes('Trophy cup') && names.length === sv.base.hold.decor.length, `Labels All: the decorations show their names (${names.join(', ')})`);
await press(mid(dec), mid(await boxOf('.hchest-help')));
sv = await save();
check(sv.base.hold.chest.includes(1) && !sv.base.hold.decor.some(d => d.n === 1), 'dragged back to the chest, it is put away');

// ------------------------------------------------------------------ chibi keeps the slots; Done goes back to the Rooms layer
await seg('art', 'chibi').click(); await page.waitForTimeout(300);
check(await page.locator('[data-testid="chest-item"]').first().isDisabled(), 'Chibi: the chest waits for Painted art');
await seg('layer', 'build').click(); await page.waitForTimeout(300);
check(await page.locator('[data-open]').count() > 0, 'Chibi: the Build layer\'s slots still open');
await seg('art', 'painted').click();
await page.locator('[data-testid="build-done"]').click(); await page.waitForTimeout(300);
check(await page.locator('[data-testid="hold"]').getAttribute('data-layer') === 'rooms' && await page.locator('[data-open], [data-testid="chest"]').count() === 0, 'Done: back to the Rooms layer, the Build marks gone');

// ------------------------------------------------------------------ a cheap vision read (Haiku), on request
if (process.argv.includes('--haiku')) {
  const msg = { type: 'user', message: { role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: readFileSync(buildShot).toString('base64') } },
    { type: 'text', text: 'This is a game screen in its build mode. Judge ONLY the large picture in the middle (a side-on fortress cross-section) and the teal tray under it. Empty slots that can be bought show a dashed teal box with a "dig" or "frame" price button; open rooms show a "+ Build here" button. Answer JSON {"unreadable": [buttons or labels too small, cut off or too low-contrast to read], "overlapping": [buttons or labels that cover each other], "ok": true|false}.' }] } };
  const out = execFileSync('claude', ['-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
    '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game screenshots and answer with JSON only.'], { cwd: tmpdir(), input: JSON.stringify(msg) + '\n', encoding: 'utf8', timeout: 180000, maxBuffer: 1 << 24 });
  const res = out.trim().split('\n').map(l => JSON.parse(l)).filter(o => o.type === 'result').at(-1), a = JSON.parse(String(res.result).match(/\{[\s\S]*\}/)[0]);
  console.log('haiku', JSON.stringify(a)); check(a.ok !== false, 'Haiku: the Build screen reads fine');
}

check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
console.log(fails.length ? `${fails.length} FAILED` : 'all ok');
process.exit(fails.length ? 1 : 0);
