// GUI check (D-1146, D-1103 point 615): the quest board sits on the world map. Loads map-board-save.ts's game (a week on the board,
// nothing picked) and checks, at 1366 wide and at phone widths 390 and 700: the map band behind the cards, one pin a card with the
// same number (the card names its place, direction and distance in words), a leader line a card on the wide screen, no sideways
// scroll; then picks a card (its pin and route light up), sends it (the squad's faces walk on the map while the board stays usable,
// no overlay; the base opens after the send-off), and plays the week to the reward (the walk home on the map strip, its words).
//   npx tsx test/gui/map-board-save.ts <dir> 1   (then)   npx vite --port 5199 --strictPort &   node test/gui/map-board.mjs [--url ...] [--save <dir>/map-board.json]
// The AI stays off (the proxy is blocked): no model calls. Exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SAVE = arg('--save', join(tmpdir(), 'map-board.json'));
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
}));
const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

// ---------------------------------------------------------------- wide
{
  const { ctx, page } = await open(1366, 900);
  const n = await numbers(page);
  check(n.cards.length >= 3 && sameSet(n.cards, n.pins), `one pin a card, matched by number (cards ${n.cards.join(',')} · pins ${n.pins.join(',')})`);
  check(n.words.every(w => /leagues|beside the base/.test(w) && /of the base|beside/.test(w)), `each card names its place, direction and distance (${n.words[0]})`);
  check(n.leaders === n.cards.length, `a leader line a card (${n.leaders})`);
  check(n.sideways <= 0, `no sideways scroll (${n.sideways})`);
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
  await page.screenshot({ path: join(OUT, 'map-board-picked.png'), fullPage: true });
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
  check(live.walkers.length > 0 && live.band >= 0, `the walkers are on screen, the map in view (top ${Math.round(live.band)})`);
  await page.screenshot({ path: join(OUT, 'map-board-walk.png') });
  const t0 = Date.now();
  await page.waitForSelector('.tile', { timeout: 15000 });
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
    check(/Back from .+(leagues|beside)/.test(await page.locator('[data-testid="home-where"]').innerText()), 'the walk home in words');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: join(OUT, 'map-board-home.png') });
  }
  await ctx.close();
}

// ---------------------------------------------------------------- phone widths: stacked cards, numbers match, no sideways scroll
for (const w of [390, 700]) {
  const { ctx, page } = await open(w, 844);
  const n = await numbers(page);
  check(sameSet(n.cards, n.pins), `${w} px: pins and cards match by number`);
  check(n.sideways <= 0, `${w} px: no sideways scroll (${n.sideways})`);
  const band = await page.locator('[data-testid="board-band"]').boundingBox();
  check(!!band && band.width <= w, `${w} px: the map band fits the width (${Math.round(band?.width ?? 0)})`);
  if (w === 390) await page.screenshot({ path: join(OUT, 'map-board-390.png'), fullPage: true });
  await page.locator('[data-testid="poster"]').first().click();
  await page.waitForTimeout(500);
  check((await numbers(page)).sideways <= 0, `${w} px picked: no sideways scroll`);
  await ctx.close();
}

check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed ? 1 : 0);
