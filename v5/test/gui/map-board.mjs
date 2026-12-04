// GUI check (D-1146, D-1150; D-1103 points 615, 627-628): the quest board on the world map. Loads map-board-save.ts's game (a week on
// the board, nothing picked) and checks: the quests come first and the map lies behind the whole board, its places framed in the window
// the cards leave open; one pin a card with the same number (the card names its place, direction and distance in words), a leader line a
// card on a wide screen; no page scrolling at 1366x768 and 1920x1080 (nothing picked and picked: Send in view), no sideways scroll at
// 1024 and 390; then picks a card (its pin and route light up), sends it (the squad walks on the map as sprites, in view between the
// cards, while the board stays usable, no overlay; the base opens after the send-off), and plays the week to the reward (--home).
//   npx tsx test/gui/map-board-save.ts <dir> 1   (then)   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   node test/gui/map-board.mjs [--url ...] [--save <dir>/map-board.json] [--home]
// The AI stays off (the proxy is blocked): no model calls. Exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', join(tmpdir(), 'map-board.json'));
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });

const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const errors = [];
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

async function open(width, height) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(`${width}: ${m.text().slice(0, 300)}`); });
  page.on('pageerror', e => errors.push(`${width}: ${e}`));
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForTimeout(600);
  const begin = page.locator('.k-modal-layer button:has-text("Begin the week")');
  if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }
  if (!(await page.locator('[data-testid="poster"]').count())) await page.locator('button:has-text("Back")').first().click(); // the week's paper opens first
  await page.waitForSelector('[data-testid="board-band"] [data-testid="map-pin"]');
  await page.waitForTimeout(500);
  return { ctx, page };
}
/** Cards' numbers and the pins' numbers on the board's band. */
const numbers = page => page.evaluate(() => ({
  cards: [...document.querySelectorAll('[data-testid="card-place"]')].map(e => e.getAttribute('data-n')),
  pins: [...document.querySelectorAll('[data-testid="board-band"] [data-testid="map-pin"]')].map(e => e.getAttribute('data-n')),
  words: [...document.querySelectorAll('[data-testid="card-place"]')].map(e => e.textContent ?? ''),
  leaders: document.querySelectorAll('[data-testid="leaders"] line').length,
  sideways: document.documentElement.scrollWidth - window.innerWidth,
  scroll: document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight,
}));
/** D-1150: the layout: the first card's and the map window's boxes, the band against the board, the pins inside the window. */
const layout = page => page.evaluate(() => {
  const r = e => { const b = e?.getBoundingClientRect(); return b ? { l: b.left, t: b.top, r: b.right, b: b.bottom } : null; };
  const world = r(document.querySelector('[data-testid="board-map"]')), band = r(document.querySelector('[data-testid="board-band"]')), hole = r(document.querySelector('[data-testid="map-window"]'));
  const card = r(document.querySelector('[data-testid="poster"]')), send = r(document.querySelector('[data-testid="squad-send"]'));
  const pins = [...document.querySelectorAll('[data-testid="board-band"] [data-testid="map-pin"] .wm-ring')].map(r);
  const inHole = hole && pins.every(p => { const x = (p.l + p.r) / 2, y = (p.t + p.b) / 2; return x >= hole.l - 2 && x <= hole.r + 2 && y >= hole.t - 2 && y <= hole.b + 2; });
  return { world, band, hole, card, send, inHole, vh: window.innerHeight };
});
const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

// ---------------------------------------------------------------- wide
{
  const { ctx, page } = await open(1366, 768);
  const n = await numbers(page), L = await layout(page);
  check(n.cards.length >= 3 && sameSet(n.cards, n.pins), `one pin a card, matched by number (cards ${n.cards.join(',')} · pins ${n.pins.join(',')})`);
  check(n.words.every(w => /leagues|beside the base/.test(w) && /north|south|east|west|beside/i.test(w)), `each card names its direction and distance (${n.words[0]}; point 969: the title names the place)`);
  check(n.leaders === n.cards.length, `a leader line a card (${n.leaders})`);
  check(n.sideways <= 0, `no sideways scroll (${n.sideways})`);
  check(n.scroll <= 0, `1366x768: the board fits the window, no page scrolling (${n.scroll})`);
  check(!!L.card && !!L.world && L.card.t - L.world.t < 24, 'the quests come first, at the top of the board');
  check(!!L.band && !!L.world && Math.abs(L.band.t - L.world.t) < 2 && Math.abs(L.band.b - L.world.b) < 2, 'the map lies behind the whole board');
  check(!!L.hole && L.hole.b - L.hole.t >= 100 && L.inHole, `the base and the pins sit in the map's open window (${L.hole ? Math.round(L.hole.b - L.hole.t) : 0} px tall)`);
  await page.screenshot({ path: join(OUT, 'map-board-wide.png') });
  // the standalone World map is drawn by the same code
  await page.locator('[data-testid="map-open"]').click();
  await page.waitForSelector('[data-testid="world-map"] [data-testid="map-pin"]');
  check(await page.locator('[data-testid="world-map"] [data-testid="map-pin"]').count() === n.cards.length, 'the World map screen shows the same pins');
  await page.locator('button:has-text("Back")').first().click();
  await page.waitForSelector('[data-testid="board-band"] [data-testid="map-pin"]');
  await page.locator('[data-testid="poster"]').first().click();
  await page.locator('[data-testid="squad-fill"]').click();
  await page.waitForTimeout(800);
  const lit = await page.evaluate(() => ({ pin: document.querySelector('[data-testid="board-band"] .wm-pin.lit')?.getAttribute('data-n'),
    card: document.querySelector('[data-testid="poster"].wide [data-testid="card-place"]')?.getAttribute('data-n'),
    route: document.querySelectorAll('[data-testid="board-band"] [data-testid="map-route"]').length, litLeader: document.querySelectorAll('[data-testid="leaders"] line.lit').length }));
  check(!!lit.pin && lit.pin === lit.card, `the picked card's pin lights up (pin ${lit.pin}, card ${lit.card})`);
  check(lit.route === 1 && lit.litLeader === 1, 'its route from the base and its leader line are lit');
  const P = await layout(page), np = await numbers(page);
  check(np.scroll <= 0 && !!P.send && P.send.b <= P.vh, `1366x768 picked: no page scrolling, Send in view (${np.scroll})`);
  await page.screenshot({ path: join(OUT, 'map-board-picked.png') });
  // Send: the faces walk on the map at once, no overlay; the board stays live until the send-off ends
  await page.locator('[data-testid="squad-send"]').click();
  const walking = await page.waitForSelector('[data-testid="board-band"] [data-testid="map-walk"]', { timeout: 1500 }).then(() => true, () => false);
  check(walking, 'Send: the squad walks on the map behind the board');
  await page.waitForTimeout(900);
  const live = await page.evaluate(() => {
    const tab = document.querySelector('[data-testid="quest-tab"]'), r = tab?.getBoundingClientRect();
    const hit = r && r.top > 0 && r.bottom < window.innerHeight ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
    const walkers = [...document.querySelectorAll('.wm-walker')].map(e => e.style.transform);
    return { overlay: !!document.querySelector('.wm-walk, [data-testid="map-walk"].fixed'), tabFree: !r || !hit || !!hit.closest('[data-testid="quest-tab"]'), walkers, band: document.querySelector('[data-testid="board-band"]')?.getBoundingClientRect().top ?? -1 };
  });
  check(!live.overlay && live.tabFree, 'nothing covers the board while they walk (no overlay)');
  check(live.walkers.length > 0, `the walkers are on the map (${live.walkers.length})`);
  const seen = await page.evaluate(() => [...document.querySelectorAll('[data-testid="map-walker"]')].map(e => {
    const b = e.getBoundingClientRect(), img = e.querySelector('img'), x = (b.left + b.right) / 2, y = b.top + b.height * 0.6;
    const hit = x > 0 && y > 0 && x < window.innerWidth && y < window.innerHeight ? document.elementFromPoint(x, y) : null;
    return { sprite: e.classList.contains('sprite') && /-(walk|walk-b|idle|idle-b)\.webp$/.test(img?.getAttribute('src') ?? ''), shown: !!hit?.closest('[data-testid="board-band"]') };
  }));
  check(seen.length > 0 && seen.every(w => w.sprite), `the squad walks as its sprites, not faces (${seen.length})`);
  check(seen.length > 0 && seen.every(w => w.shown), 'the walkers are in view and no card covers them');
  await page.screenshot({ path: join(OUT, 'map-board-walk.png') });
  const t0 = Date.now();
  await page.waitForSelector('[data-testid="hold"]', { timeout: 15000 });
  check(Date.now() - t0 < 9000, `the base opens after the send-off (${Date.now() - t0 + 1600} ms after Send)`);
  // the week to its reward: the walk home on the map strip
  if (process.argv.includes('--home')) {
    await page.locator('button:has-text("End week")').first().click();
    await page.locator('[data-testid="ew-confirm"]').click();
    await page.waitForSelector('[data-testid="run-skip"]', { timeout: 60000 });
    await page.waitForTimeout(800);
    await page.locator('[data-testid="run-skip"]').click();
    await page.waitForSelector('[data-testid="run-end"], [data-testid="walk-home"]', { timeout: 60000 });
    if (await page.locator('[data-testid="run-end"]').count()) await page.locator('[data-testid="run-end"]').click();
    const home = await page.waitForSelector('[data-testid="walk-home"] [data-testid="map-walk"]', { timeout: 10000 }).then(() => true, () => false);
    check(home, 'the reward: the squad walks home on the map strip');
    check(await page.locator('[data-testid="walk-home"] [data-testid="map-walker"].sprite').count() > 0, 'the walk home shows the sprites');
    check(/Back from .+(leagues|beside)/.test(await page.locator('[data-testid="home-where"]').innerText()), 'the walk home in words');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: join(OUT, 'map-board-home.png') });
  }
  await ctx.close();
}

// ---------------------------------------------------------------- a big window: still one screen, nothing picked and picked
{
  const { ctx, page } = await open(1920, 1080);
  check((await numbers(page)).scroll <= 0, '1920x1080: the board fits the window');
  await page.locator('[data-testid="poster"]').first().click();
  await page.locator('[data-testid="squad-fill"]').click();
  await page.waitForTimeout(500);
  const P = await layout(page);
  check((await numbers(page)).scroll <= 0 && !!P.send && P.send.b <= P.vh && P.inHole, '1920x1080 picked: one screen, Send in view, the pins in the window');
  await page.screenshot({ path: join(OUT, 'map-board-1920.png') });
  await ctx.close();
}

// ---------------------------------------------------------------- narrower: stacked cards, numbers match, no sideways scroll
for (const w of [390, 1024]) {
  const { ctx, page } = await open(w, w === 1024 ? 768 : 844);
  const n = await numbers(page);
  check(sameSet(n.cards, n.pins), `${w} px: pins and cards match by number`);
  check(n.sideways <= 0, `${w} px: no sideways scroll (${n.sideways})`);
  const band = await page.locator('[data-testid="board-band"]').boundingBox();
  check(!!band && band.width <= w, `${w} px: the map band fits the width (${Math.round(band?.width ?? 0)})`);
  check((await layout(page)).inHole, `${w} px: the pins in the map's window`);
  await page.screenshot({ path: join(OUT, `map-board-${w}.png`), fullPage: true });
  await page.locator('[data-testid="poster"]').first().click();
  await page.waitForTimeout(500);
  check((await numbers(page)).sideways <= 0, `${w} px picked: no sideways scroll`);
  await ctx.close();
}

check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed ? 1 : 0);
