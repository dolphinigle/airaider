// GUI check, the Base screen's drag-and-drop Jobs through the unit tray (the designer: "for the "base" menu need to be able to drag
// workers in/around the fort"; D-0700): loads the saves `npx tsx test/gui/drag-save.ts <dir>` writes. A tray card dragged lights the
// slots the Job board's choices allow; dropped on a free lit slot it takes the Job; dropped on an unlit slot the engine's reason
// shows (the tray's note while over it, a red toast) and nothing changes; a worker dropped on a worker swaps them; a worker dropped
// on the tray gives up the Job; a click, then a click on a slot, does the same as a drag; Esc cancels; the picture still opens the
// building; a touch drag at phone width; no horizontal scroll; at a narrow desktop window a drop on a slot under a tile badge lands;
// on the quest board a face dragged onto a squad slot, or clicked, joins the squad (D-1148).
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/drag.mjs --dir <dir> [--out <dir>] [--url http://localhost:5199/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', 'http://localhost:5199/'), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const errors = [], fails = [];
let n = 0, page;
const shot = async (name, full = true) => { const f = join(OUT, `dr${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const SAVE = readFileSync(join(DIR, 'drag.json'), 'utf8');

async function open(viewport, touch = false, game = SAVE) {
  const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
  await ctx.route(u => new globalThis.URL(String(u)).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), game);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  // the week's paper opens by itself on a week with no headline (D-1126): put it away, back to the Base
  await page.waitForSelector('[data-testid="paper"], .tile');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('.tile');
  return ctx;
}
const center = async loc => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
/** Press a face and nudge it (the drag starts), so the lit slots show; the caller moves on and releases. */
const lift = async loc => { const a = await center(loc); await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 12, a.y + 12, { steps: 3 }); await page.waitForTimeout(150); };
const release = async loc => { const b = await center(loc); await page.mouse.move(b.x, b.y, { steps: 8 }); await page.waitForTimeout(80); await page.mouse.up(); await page.waitForTimeout(250); };
const unitAt = loc => loc.getAttribute('data-u');
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save')));
const jobOf = (s, u) => { for (const b of Object.values(s.base.buildings)) { const k = b.jobs.findIndex(j => j.workers.includes(u)); if (k >= 0) return `${b.name}#${k}`; } return null; };
/** The newest two toasts (the shell keeps up to six for five seconds; the page's own nodes are left alone). */
const toasts = async () => (await page.locator('[data-testid="toasts"] .k-toast').allInnerTexts()).slice(-2).join(' | ');
const clearToasts = async () => {};

// 1. wide: the bench and the slots
await open({ width: 1366, height: 1500 });
const bench = page.locator('[data-testid="tray"]'), note = page.locator('[data-testid="tray-note"]'), ctl = page.locator('[data-testid="tray-ctl"]');
check((await page.locator('[data-testid="bench"], [data-testid="enddock"]').count()) === 0, 'no bench and no second bottom bar');
check((await bench.locator('[data-testid="tray-card"][data-idle]').count()) >= 1 && /[1-9]/.test(await page.locator('[data-testid="tray-f-idle"]').innerText()), 'the tray holds the worker with no Job (the Idle filter counts it)');
check((await page.locator('.tile .k-slot.s-filled').count()) >= 2 && (await page.locator('.tile .k-slot.s-empty').count()) >= 1, 'the tiles show their Job slots: workers\' faces and empty slots');
await shot('base-wide');

// 2. a tray card dragged onto a free lit slot takes the Job (the Job board's assign)
const free = bench.locator('[data-testid="tray-card"][data-idle]').first(), who = await unitAt(free);
await lift(free);
const lit = page.locator('.tile .k-slot.s-empty.lit'), unlit = page.locator('.tile .k-slot.dim');
check((await page.locator('.dragghost').count()) === 1, 'a drag ghost follows the pointer');
check((await lit.count()) >= 1 && (await unlit.count()) >= 1, 'while dragging, the slots the Job board allows are lit and the rest dimmed');
await shot('dragging');
const target = lit.first(), where = await target.evaluate(e => `${e.dataset.b}#${e.dataset.k}`);
await release(target);
let s = await save();
check(jobOf(s, who) === where, `the drop assigns the face to the slot (${where})`);
check(/works as/.test(await toasts()), 'the drop says where they work (the engine\'s line)');
check(s.screen.name === 'base' && (await page.locator('.tile').count()) > 0, 'the screen stays on the Base');
await clearToasts();

// 3. an unlit slot refuses with the engine's reason and nothing changes
const before = JSON.stringify(s.base.buildings);
const mover = page.locator('.tile .k-slot.s-filled').first(), home = await mover.evaluate(e => e.closest('.tile').dataset.building);
await lift(mover);
const no = page.locator(`.tile:not([data-building="${home}"]) .k-slot.dim`).first();
if (await no.count()) {
  const nb = await center(no); await page.mouse.move(nb.x, nb.y, { steps: 8 }); await page.waitForTimeout(120);
  check(/can't|no free slot|student|not/i.test(await note.innerText()) && (await note.evaluate(e => e.classList.contains('bad'))), `the tray's note writes the refusal in red while over it (${await note.innerText()})`);
  await page.mouse.up(); await page.waitForTimeout(250);
  s = await save();
  check(JSON.stringify(s.base.buildings) === before, 'a drop on an unlit slot changes nothing (the face snaps back)');
  check(/can't work as|no free slot|student/.test(await toasts()) && (await page.locator('[data-testid="toasts"] .k-toast').last().evaluate(e => e.classList.contains('t-bad'))), 'the refusal shows the engine\'s reason as a toast');
  await shot('refused', false);
} else { await page.mouse.up(); check(false, 'an unlit slot to refuse on'); }
await clearToasts();

// 4. a worker dropped onto a worker swaps them (both lit moves, the Job board's unassign and assign choices)
let swapped = false;
for (let i = 0; i < (await page.locator('.tile .k-slot.s-filled').count()) && !swapped; i++) {
  const a = page.locator('.tile .k-slot.s-filled').nth(i), ua = await unitAt(a);
  s = await save(); const ja = jobOf(s, ua);
  await lift(a);
  const b = page.locator('.tile .k-slot.s-filled.lit').first();
  if (!(await b.count())) { await page.mouse.up(); await page.waitForTimeout(100); continue; }
  const ub = await unitAt(b); s = await save(); const jb = jobOf(s, ub);
  await release(b);
  s = await save();
  check(jobOf(s, ua) === jb && jobOf(s, ub) === ja, `a worker dropped on a worker swaps their Jobs (${ja} ⇄ ${jb})`);
  swapped = true;
}
check(swapped, 'a lit occupied slot to swap with');
await clearToasts();

// 5. a worker dropped on the tray gives up the Job
const w = page.locator('.tile .k-slot.s-filled').first(), uw = await unitAt(w);
await lift(w);
check(await bench.evaluate(e => e.classList.contains('can')), 'the tray is lit while a worker is dragged');
await release(ctl);
s = await save();
check(jobOf(s, uw) === null && (await bench.locator(`[data-testid="tray-card"][data-u="${uw}"]`).count()) === 1, 'a worker dropped on the tray has no Job (back in the tray)');
check(/has no Job/.test(await toasts()), 'the tray drop says they have no Job');
await clearToasts();

// 6. click, then click: the same move without dragging (keyboard and touch too); Esc cancels
await bench.locator(`[data-testid="tray-card"][data-u="${uw}"]`).click();
check((await page.locator('.tile .k-slot.lit').count()) >= 1 && /Moving/.test(await note.innerText()), 'a click picks the card up and lights where it may go');
await page.keyboard.press('Escape');
await page.waitForTimeout(100);
check((await page.locator('.k-slot.lit').count()) === 0, 'Esc puts it down');
await bench.locator(`[data-testid="tray-card"][data-u="${uw}"]`).click();
const tapTo = page.locator('.tile .k-slot.s-empty.lit').first(), tapWhere = await tapTo.evaluate(e => `${e.dataset.b}#${e.dataset.k}`);
await tapTo.click();
await page.waitForTimeout(200);
s = await save();
check(jobOf(s, uw) === tapWhere, `a click on a lit slot assigns it (${tapWhere})`);
await clearToasts();

// 7. a face dropped nowhere snaps back; the picture still opens the building; the Job board and the Week plan still open
const keep = JSON.stringify((await save()).base.buildings);
await lift(page.locator('.tile .k-slot.s-filled').first());
await release(page.locator('[data-testid="doors"]'));
check(JSON.stringify((await save()).base.buildings) === keep && (await page.locator('.dragghost').count()) === 0, 'a face dropped off any slot snaps back');
{ const pic = page.locator('.tile:has-text("Farm") button.pic').first(), pb = await pic.boundingBox(); await pic.click({ position: { x: pb.width - 10, y: pb.height / 2 } }); } // the faces cover the bottom, the badges the top-left
await page.waitForSelector('[data-testid="building-card"]');
check((await save()).screen.name === 'building', 'the tile\'s picture opens the building card');
await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('.tile');
// an empty slot with nothing held opens the card, also on a building whose picture opens its own screen (base.md, D-0485)
const ownEmpty = page.locator('.tile:has(button.pic[data-door]) .k-slot.s-empty').first();
if (await ownEmpty.count()) {
  const bn = await ownEmpty.evaluate(e => e.closest('.tile')?.getAttribute('data-building'));
  await ownEmpty.click(); await page.waitForTimeout(300);
  const sc = (await save()).screen;
  check(sc.name === 'building', `an empty slot on ${bn} (own screen) opens its card, not the screen (${sc.name})`);
  await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('.tile');
} else console.log('skip: no empty slot on a building with its own screen in this save');
await page.locator('[data-door="jobs"]').click(); await page.waitForSelector('[data-testid="jobs"]');
check((await page.locator('[data-testid="job-tile"]').count()) >= 5, 'the Job board still shows its tiles');
await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('.tile');
await page.locator('[data-door="weekplan"]').click(); await page.waitForTimeout(300);
check((await save()).screen.name === 'weekplan', 'the Week plan still opens');
await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('.tile');
await page.context().close();

// 8. phone width, touch: a touch drag from the tray onto a lit slot (a pull up starts it; sideways scrolls the row)
await open({ width: 420, height: 2400 }, true);
await shot('base-phone');
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
check(!wide, 'no horizontal scroll at phone width');
const tb = page.locator('[data-testid="tray-card"]').first(), tu = await unitAt(tb);
const cdp = await page.context().newCDPSession(page);
const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
const a = await center(tb);
await touch('touchStart', a);
for (let i = 1; i <= 4; i++) await touch('touchMove', { x: a.x, y: a.y - 4 * i });
await page.waitForTimeout(150);
const tt = page.locator('.tile .k-slot.s-empty.lit').first();
check((await tt.count()) === 1, 'a touch drag lights the slots too');
await shot('dragging-phone', false);
const ttw = await tt.evaluate(e => `${e.dataset.b}#${e.dataset.k}`);
const b = await center(tt);
const a2 = await center(tb); // the page may have scrolled the target into view: start from where the finger is now
await touch('touchMove', { x: a2.x, y: a2.y - 20 });
for (let i = 1; i <= 8; i++) await touch('touchMove', { x: a2.x + ((b.x - a2.x) * i) / 8, y: a2.y + ((b.y - a2.y) * i) / 8 });
await touch('touchEnd');
await page.waitForTimeout(300);
s = await save();
check(jobOf(s, tu) === ttw, `a touch drop assigns it (${ttw})`);
await shot('dropped-phone');
await page.context().close();

// 9. a narrow desktop window (D-1148): a tile's ▲N and corner badges come down over its slots; a drop on the part of a slot under
// a badge still lands (the drop reads every layer under the pointer), and while a face is held the badges let a tap through
await open({ width: 900, height: 900 }, false, readFileSync(join(DIR, 'drag-narrow.json'), 'utf8'));
const idle9 = page.locator('[data-testid="tray"]').locator('[data-testid="tray-card"]').first(), who9 = await unitAt(idle9);
const covers = await page.evaluate(() => { // with nothing held: each free slot's points a tile badge is drawn over
  const out = [];
  for (const el of document.querySelectorAll('.tile .k-slot.s-empty')) {
    const r = el.getBoundingClientRect();
    for (let fy = 0.1; fy < 1; fy += 0.1) for (let fx = 0.1; fx < 1; fx += 0.1) {
      const x = r.x + r.width * fx, y = r.y + r.height * fy, top = document.elementFromPoint(x, y);
      if (top && !el.contains(top) && top.closest('.bc-badges, .bc-out')) { out.push({ x, y, where: `${el.dataset.b}#${el.dataset.k}` }); fy = fx = 1; }
    }
  }
  return out;
});
await lift(idle9);
const litNow = await page.locator('.tile .k-slot.s-empty.lit').evaluateAll(es => es.map(e => `${e.dataset.b}#${e.dataset.k}`));
const covered = covers.find(c => litNow.includes(c.where));
if (covered) {
  await page.mouse.move(covered.x, covered.y, { steps: 8 }); await page.waitForTimeout(80); await page.mouse.up(); await page.waitForTimeout(250);
  s = await save();
  check(jobOf(s, who9) === covered.where, `a drop on a slot's part under a tile badge lands (${covered.where})`);
  check((await page.locator('.dragghost').count()) === 0, 'the drop puts the face down');
} else { await page.mouse.up(); check(false, 'a slot under a tile badge at 900 px (the save has one)'); }
await page.context().close();

// 10. the quest board (D-1148): a quest picked, a tray face dragged onto its empty squad slot joins the squad; a click adds the next
const BOARD = readFileSync(join(DIR, 'drag-board.json'), 'utf8');
for (const [vw, vh] of [[1366, 900], [1024, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh } });
  await ctx.route(u => new globalThis.URL(String(u)).pathname.startsWith('/ai/'), r => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.evaluate(v => localStorage.setItem('airaider.v5.save', v), BOARD);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForSelector('[data-testid="paper"], [data-testid="poster"]');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  const big = page.locator('button[data-testid="poster"]').last(); // the largest squad on the board: its slots take a drag and a click
  await big.click(); await page.waitForSelector('[data-drop="squad"]');
  const slots = await page.locator('[data-drop="squad"]').count();
  const c1 = page.locator('[data-testid="tray-card"]').first(), u1 = await unitAt(c1);
  await lift(c1);
  check((await page.locator('[data-drop="squad"].lit').count()) >= 1, `${vw} px: dragging a face lights the squad slots`);
  await release(page.locator('[data-drop="squad"]').first());
  s = await save();
  check(s.quest.plan.squad.includes(u1), `${vw} px: a face dragged onto the squad slot joins the squad (${JSON.stringify(s.quest.plan.squad)})`);
  if (slots > 1) {
    const c2 = page.locator(`[data-testid="tray-card"]:not([data-u="${u1}"])`).first(), u2 = await unitAt(c2);
    await c2.click(); await page.waitForTimeout(250);
    s = await save();
    check(s.quest.plan.squad.includes(u2), `${vw} px: a click on a face adds it to the squad (${JSON.stringify(s.quest.plan.squad)})`);
  }
  await ctx.close();
}

check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
if (fails.length) { console.log(`${fails.length} failed`); process.exit(1); }
console.log('all ok');
