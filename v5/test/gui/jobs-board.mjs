// GUI check, the jobs module (D-1198, E-0427 v6; D-1103 point 917): the Jobs screen as the board and the hold's Jobs layer. Loads a save
// (`npx tsx test/gui/hold-save.ts <dir>` writes hold.json: a 5 x 4 hold, many buildings, workers placed). At 1920 x 1080 it measures
// the board (cards grouped, every card inside the window, no sideways scroll, the zoom's cards across), picks a unit up from the tray
// (cards light green, one gold, the rest dim; the best seat shows "+work" and the number "→ total"; the panel on the right shows the
// unit and where it fits), places it from the panel and checks the save, opens a building's page, then the hold's Jobs layer (a merc dragged on the Rooms layer switches
// to it, point 921): a card on each room with a Job, a seat dragged onto another room's card moves the worker. Screenshots for a cheap vision read.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/jobs-board.mjs --dir <dir> [--out <dir>]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a check that failed.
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
const shot = async name => { const f = join(OUT, `jobs-${name}.png`); await page.screenshot({ path: f }); console.log(f); return f; };
const save = () => page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')));
const jobOf = (s, u) => { for (const b of Object.values(s.base.buildings)) { const k = b.jobs.findIndex(j => j.workers.includes(u)); if (k >= 0) return `${b.name}#${k}`; } return null; };
await page.goto(URL);
await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.prefs'); localStorage.removeItem('airaider.v5.jobzoom'); }, SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"] .hroom');
const begin = page.locator('.k-modal-layer button:has-text("Begin")');
if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); }

// ------------------------------------------------------------------ the board
await page.locator('[data-door="jobs"] button').first().click();
await page.waitForSelector('[data-testid="jobs"] [data-testid="job-tile"]');
await page.waitForTimeout(800);
const board = () => page.evaluate(() => {
  const r = e => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, r: b.right, b: b.bottom }; };
  const cards = [...document.querySelectorAll('[data-testid="jobs"] [data-testid="job-tile"]')].map(e => ({ name: e.dataset.building, cls: e.className, ...r(e) }));
  const bd = r(document.querySelector('.jb-board')), res = r(document.querySelector('[data-testid="respanel"]')), tray = r(document.querySelector('[data-testid="tray"]'));
  const spill = [...document.querySelectorAll('.jb-board .jc')].filter(c => [...c.querySelectorAll('.jc-top, .jc-key, .jc-seats')].some(x => { const a = x.getBoundingClientRect(), b = c.getBoundingClientRect(); return a.right > b.right + 1 || a.bottom > b.bottom + 1; })).map(c => c.dataset.building);
  const rows = new Set(cards.map(c => Math.round(c.y))).size;
  return { cards, bd, res, tray, spill, groups: [...document.querySelectorAll('.jb-grp')].map(g => g.dataset.testid), scrollW: document.documentElement.scrollWidth, win: innerWidth, rows };
});
const b0 = await board();
console.log('cards', JSON.stringify(b0.cards.map(c => [c.name, Math.round(c.x), Math.round(c.y), Math.round(c.w)])));
console.log('board', JSON.stringify({ cards: b0.cards.length, groups: b0.groups, board: b0.bd, res: b0.res, tray: b0.tray, card: b0.cards[0] && [Math.round(b0.cards[0].w), Math.round(b0.cards[0].h)], rows: b0.rows }));
check(b0.cards.length > 10, `every building with a Job is a card (${b0.cards.length})`);
check(b0.groups.length >= 3 && b0.groups[0] === 'job-grp-gather', `grouped by function (${b0.groups.join(', ')})`);
const gtops = await page.evaluate(() => [...document.querySelectorAll('.jb-grp')].map(g => { const r = g.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }));
check(gtops.every((g, i) => i === 0 || g[0] >= gtops[i - 1][1] - 1), 'each group starts its own row, below the one before (point 918)');
check(b0.scrollW <= b0.win, 'no sideways page scroll');
check(b0.spill.length === 0, `nothing spills past its card${b0.spill.length ? ` (${b0.spill.join(', ')})` : ''}`);
check(b0.cards.every(c => c.x >= b0.res.r - 1 && c.r <= b0.tray.x + 1), 'the cards sit between the floating stock panel and the company list');
const across = async () => Math.round((await board()).cards[0].w);
const a7 = await across();
await page.locator('[data-testid="jobs-zin"]').click(); await page.waitForTimeout(200);
const a6 = await across();
await page.locator('[data-testid="jobs-zout"]').click(); await page.locator('[data-testid="jobs-zout"]').click(); await page.waitForTimeout(200);
const a8 = await across();
console.log(`card width: 7 across ${a7}, 6 across ${a6}, 8 across ${a8}`);
check(a6 > a7 && a7 > a8, `− and + change the cards across (card ${a6} px at 6, ${a7} at 7, ${a8} at 8)`);
await page.locator('[data-testid="jobs-zin"]').click(); await page.waitForTimeout(200);
await shot('board');

// ------------------------------------------------------------------ hold a unit: lit, best, dim; the panel; place from the panel
const idleCard = page.locator('[data-testid="tray-card"][data-idle]').first();
const pickCard = (await idleCard.count()) ? idleCard : page.locator('[data-testid="tray-card"]').first();
const unit = await pickCard.getAttribute('data-u');
await pickCard.click(); await page.waitForTimeout(400);
const lit = await page.evaluate(() => ({ can: document.querySelectorAll('.jb-board .jc.can').length, best: document.querySelectorAll('.jb-board .jc.best').length, dim: document.querySelectorAll('.jb-board .jc.dim').length,
  plus: document.querySelector('.jb-board [data-testid="job-gain"]')?.textContent, to: document.querySelector('.jb-board .jc.best [data-testid="job-to"]')?.textContent,
  side: document.querySelector('[data-testid="jobs-side"]')?.dataset.unit, fits: document.querySelectorAll('[data-testid="jobs-fit"]').length }));
console.log('held', unit, JSON.stringify(lit));
check(lit.can + lit.best > 0 && lit.dim > 0, `a held unit lights where it fits and dims the rest (${lit.can} green, ${lit.best} gold, ${lit.dim} dim)`);
check(lit.best === 1 && /^\+\d/.test(lit.plus ?? '') && /^→ \d/.test(lit.to ?? ''), `one gold best, its seat "+work" (${lit.plus}), its number "→ total" (${lit.to})`);
check(lit.side === unit && lit.fits > 0, `the right panel shows the unit and where it fits (${lit.fits} places)`);
const hb = await board();
check(hb.cards.every(c => c.r <= hb.tray.x + 1), `no card sits under the jobs panel (panel at x ${Math.round(hb.tray.x)}, ${Math.round(hb.tray.w)} wide)`);
await shot('held');
const target = await page.locator('[data-testid="jobs-fit"]').first().getAttribute('data-building');
await page.locator('[data-testid="jobs-fit"]').first().click(); await page.waitForTimeout(500);
check((jobOf(await save(), unit) ?? '').startsWith(target), `a row in the panel places the unit (${jobOf(await save(), unit)})`);
check(await page.locator('[data-testid="jobs-side"]').count() === 0 && await page.locator('[data-testid="tray-cards"]').count() === 1, 'then the panel is the company again');
// a refusal: hold someone, press a dim card
await pickCard.click(); await page.waitForTimeout(300);
const whys = await page.locator('.jb-board .jc.dim [data-testid="job-why"]').allInnerTexts();
console.log(`refusals: ${[...new Set(whys)].slice(0, 4).join(' | ')}`);
check(whys.length > 0 && whys.length === await page.locator('.jb-board .jc.dim').count(), `each dim card says why on it, in the engine's words (${whys.length})`);
await page.keyboard.press('Escape'); await page.waitForTimeout(200);
// a building's page
const bname = b0.cards.find(c => /Work Yard|Farm|Mine/.test(c.name))?.name ?? b0.cards[0].name;
await page.locator(`.jb-board .jc[data-building="${bname}"] .jc-top`).click(); await page.waitForTimeout(300);
const pg = await page.evaluate(() => ({ b: document.querySelector('[data-testid="jobs-side"]')?.dataset.building, here: document.querySelectorAll('[data-testid="jobs-here"]').length, who: document.querySelectorAll('[data-testid="jobs-who"]').length }));
check(pg.b === bname, `a card's click opens its page on the right (${pg.b}: ${pg.here} work here, ${pg.who} fit)`);
await shot('page');
await page.keyboard.press('Escape'); await page.waitForTimeout(200);

// ------------------------------------------------------------------ the hold's Jobs layer
await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('[data-testid="hold"] .hroom');
// point 921: a merc dragged from the company list on the Rooms layer switches the hold to the Jobs layer
const lay0 = await page.locator('[data-testid="hold"]').getAttribute('data-layer');
const tcb = await page.locator('[data-testid="tray-card"]').first().boundingBox();
await page.mouse.move(tcb.x + tcb.width / 2, tcb.y + tcb.height / 2); await page.mouse.down();
await page.mouse.move(tcb.x + tcb.width / 2 - 40, tcb.y + tcb.height / 2 + 20, { steps: 5 }); await page.waitForTimeout(400);
const lay1 = await page.locator('[data-testid="hold"]').getAttribute('data-layer');
await page.mouse.move(960, 8, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(300); // dropped nowhere: it snaps back
check(lay0 === 'rooms' && lay1 === 'jobs', `a merc dragged on the Rooms layer switches to the Jobs layer (${lay0} -> ${lay1})`);
await page.locator('[data-testid="hold-layer"] button[data-v="jobs"]').click(); await page.waitForTimeout(500);
const hl = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('[data-testid="hold"] .jc.hold')].map(e => { const r = e.getBoundingClientRect(), room = document.querySelector(`.hroom[data-building="${e.dataset.building}"]`)?.getBoundingClientRect(); return { b: e.dataset.building, in: !!room && r.left >= room.left - 1 && r.right <= room.right + 1 && r.top >= room.top - 1 && r.bottom <= room.bottom + 1 }; });
  return { n: cards.length, inside: cards.filter(c => c.in).length, posts: [...document.querySelectorAll('.hmerc.post')].filter(e => getComputedStyle(e).display !== 'none').length, walkers: document.querySelectorAll('.hmerc:not(.post)').length };
});
console.log('hold jobs layer', JSON.stringify(hl));
check(hl.n > 5 && hl.inside === hl.n, `each room with a Job carries its card, inside the room (${hl.inside}/${hl.n})`);
check(hl.posts > 0, 'the sprites at their posts stay, behind the cards (point 918)');
await shot('hold-layer');
// point 932: a merc picked by a click is put down by a click outside any slot; a pan keeps it held
{
  const st = await page.locator('.hstage').boundingBox();
  const wi = await page.evaluate(() => { const r0 = document.querySelector('.hstage').getBoundingClientRect(); return [...document.querySelectorAll('.jc.hold [data-testid="job-worker"]')].findIndex(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > r0.left + 20 && x < r0.right - 20 && y > r0.top + 80 && y < r0.bottom - 20 && document.elementFromPoint(x, y)?.closest('[data-testid="job-worker"]') === e; }); });
  await page.locator('.jc.hold [data-testid="job-worker"]').nth(Math.max(0, wi)).click(); await page.waitForTimeout(250);
  const held = () => page.locator('.jc-seat.held, [data-testid="tray-card"].held').count();
  const empty = () => page.evaluate(() => { // an empty spot of the stage: no card, seat, door or room label under it
    const r = document.querySelector('.hstage').getBoundingClientRect();
    for (let y = r.top + 40; y < r.bottom - 20; y += 30) for (let x = r.left + 30; x < r.right - 30; x += 40) { const e = document.elementFromPoint(x, y); if (e && e.closest('.hstage') && !e.closest('.jc, .hui, .hlab, button, a, [data-drop]')) return { x, y }; }
    return null;
  });
  const h1 = await held(), gap = await empty();
  await page.mouse.move(gap.x, gap.y); await page.mouse.down(); await page.mouse.move(gap.x - 120, gap.y, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
  const h2 = await held();
  const gap2 = await empty(); await page.mouse.click(gap2.x, gap2.y); await page.waitForTimeout(300);
  const h3 = await held();
  check(h1 === 1 && h2 === 1 && h3 === 0, `a picked merc stays held through a pan, and a click on the hold's empty space puts it down (${h1} ${h2} ${h3})`);
}
// drag a worker from one room's card onto another room's lit card
const free = await page.evaluate(() => [...document.querySelectorAll('[data-testid="hold"] [data-testid="job-worker"]')].findIndex(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[data-testid="job-worker"]') === e; }));
const seat = page.locator('[data-testid="hold"] [data-testid="job-worker"]').nth(Math.max(0, free)), mover = await seat.getAttribute('data-unit');
const from = jobOf(await save(), mover);
const sb = await seat.boundingBox();
await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await page.mouse.down();
await page.mouse.move(sb.x + sb.width / 2 + 30, sb.y + sb.height / 2 + 30, { steps: 4 }); await page.waitForTimeout(300);
const lits = await page.evaluate(() => [...document.querySelectorAll('[data-testid="hold"] .jc.best, [data-testid="hold"] .jc.can')].map(e => e.dataset.building));
console.log(`lit on the hold while dragging: ${lits.join(', ')}`);
const goal = page.locator('[data-testid="hold"] .jc.best, [data-testid="hold"] .jc.can').first();
if (await goal.count()) {
  const gname = await goal.getAttribute('data-building'), gb = await goal.boundingBox();
  await page.mouse.move(gb.x + gb.width / 2, gb.y + 20, { steps: 8 }); await page.waitForTimeout(150); await page.mouse.up(); await page.waitForTimeout(500);
  const to = jobOf(await save(), mover);
  console.log(`hold drag: ${mover} ${from} -> ${to} (aimed at ${gname})`);
  check(to && to !== from && to.startsWith(gname), `a face dragged onto a lit room's card moves there (${from} -> ${to})`);
} else { await page.mouse.up(); check(false, 'a lit room to drag onto'); }

// point 934: a worker moved back and forth leaves no stale face behind: on every card, faces = workers (open places shared one React key)
{
  const stale = await page.evaluate(() => [...document.querySelectorAll('[data-testid="hold"] .jc.hold')].filter(c => c.querySelectorAll('.jc-seat:not(.ghost) img, .jc-seat:not(.ghost) .jc-ini').length !== c.querySelectorAll('[data-testid="job-worker"]').length).map(c => c.dataset.building));
  check(stale.length === 0, `every card shows one face per worker${stale.length ? `: stale on ${stale.join(', ')}` : ''}`);
}
check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
console.log(fails.length ? `${fails.length} FAILED` : 'all ok');
process.exit(fails.length ? 1 : 0);
