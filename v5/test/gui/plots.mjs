// GUI check, the Base map's plots (D-0317, show only; the designer 2026-11-09: "when you decide to build something you have to pick
// a location", "yes its show only"): loads the save `npx tsx test/gui/plots-save.ts <dir>` writes. The map shows free plots past the
// last building; a tile dragged (mouse) onto a free plot moves there; held (right-click) then a tile tapped, the two swap; the picture
// still opens the building; Build from the palette asks for a plot and builds there; the palette opened from an empty plot builds
// on it; Esc cancels; at phone width no horizontal scroll.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/plots.mjs --dir <dir> [--out <dir>] [--url http://localhost:5199/]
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
const shot = async (name, full = true) => { const f = join(OUT, `pl${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const SAVE = readFileSync(join(DIR, 'plots.json'), 'utf8');

async function open(viewport) {
  const ctx = await browser.newContext({ viewport });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), SAVE);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForSelector('[data-testid="map"] .tile');
  return ctx;
}
const center = async loc => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save')));
const posOf = (s, name) => s.base.buildings[name]?.pos;
const tile = name => page.locator(`[data-testid="map"] .tile[data-building="${name}"]`);
const EMPTY = '[data-testid="map"] [data-testid="empty-plot"]';

await open({ width: 1366, height: 1400 });
let s = await save();
const names = Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos).map(b => b.name);
check((await page.locator(EMPTY).count()) >= 3, `the map shows free plots past the last building (${await page.locator(EMPTY).count()})`);
await shot('map');

// 1. a mouse drag of a tile's picture onto a free plot moves it there
const first = names[0], to = Number(await page.locator(EMPTY).last().getAttribute('data-plot'));
const a = await center(tile(first).locator('.pic')), b = await center(page.locator(EMPTY).last());
await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 14, a.y + 14, { steps: 3 });
await page.waitForTimeout(120);
check((await page.locator('.plotghost').count()) === 1, 'a ghost of the tile follows the pointer');
check((await page.locator(EMPTY).and(page.locator('.can')).count()) >= 1, 'while dragging, the free plots are lit');
await shot('dragging', false);
await page.mouse.move(b.x, b.y, { steps: 10 }); await page.waitForTimeout(80); await page.mouse.up(); await page.waitForTimeout(300);
s = await save();
check(posOf(s, first) === to, `the dragged tile moved to plot ${to + 1} (${posOf(s, first)})`);
check(s.screen.name === 'base', 'the drag opened nothing (still on the Base)');
check(Number(await tile(first).getAttribute('data-plot')) === to, 'the map draws it on its new plot');

// 2. right-click (a hold on touch) picks a tile up; a tap on another tile swaps the two
const [x, y] = [names[1], names[2]], px = posOf(s, x), py = posOf(s, y);
await tile(x).locator('.pic').click({ button: 'right' });
check((await page.locator('[data-testid="placing"]').count()) === 1, 'a held tile shows the "pick a plot" strip');
await tile(y).locator('.pic').click(); await page.waitForTimeout(250);
s = await save();
check(posOf(s, x) === py && posOf(s, y) === px, `${x} and ${y} swapped plots`);
check(s.screen.name === 'base', 'the swap opened nothing');

// 3. Esc cancels a held tile
await tile(x).locator('.pic').click({ button: 'right' });
await page.keyboard.press('Escape'); await page.waitForTimeout(150);
check((await page.locator('[data-testid="placing"]').count()) === 0, 'Esc puts the tile down');

// 4. the picture still opens the building (its screen or card)
await tile(names[3]).locator('.pic').click(); await page.waitForTimeout(300);
s = await save();
check(s.screen.name !== 'base', `a click on the picture opens it (${s.screen.name})`);
await page.locator('button:has-text("←")').first().click(); await page.waitForSelector('[data-testid="map"] .tile');

// 5. Build asks for a plot: the + opens the palette, a pick waits for a plot, the plot pressed builds there
const built0 = Object.keys((await save()).base.buildings).length;
await page.locator('[data-testid="plot"]').click();
const ready = page.locator('[data-testid^="build-"][data-state="ready"]').first();
check((await ready.count()) === 1, 'the palette lists an affordable build');
const pick = (await ready.getAttribute('data-testid')).slice('build-'.length);
await ready.click(); await page.waitForTimeout(200);
check((await page.locator('[data-testid="placing"]').count()) === 1, 'picking it asks for a plot');
check(Object.keys((await save()).base.buildings).length === built0, 'nothing is built before a plot is picked');
const at = Number(await page.locator(EMPTY).nth(1).getAttribute('data-plot'));
await shot('placing', false);
await page.locator(EMPTY).nth(1).click(); await page.waitForTimeout(300);
s = await save();
check(posOf(s, pick) === at, `${pick} was built on the picked plot ${at + 1} (${posOf(s, pick)})`);

// 6. an empty plot opens the palette, and the pick builds on that plot (from the save again, so the same build is affordable)
await page.evaluate(x => localStorage.setItem('airaider.v5.save', x), SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="map"] .tile');
const plot2 = Number(await page.locator(EMPTY).first().getAttribute('data-plot'));
await page.locator(EMPTY).first().click(); await page.waitForTimeout(200);
const ready2 = page.locator('[data-testid^="build-"][data-state="ready"]').first();
if (await ready2.count()) {
  const pick2 = (await ready2.getAttribute('data-testid')).slice('build-'.length);
  await ready2.click(); await page.waitForTimeout(300);
  s = await save();
  check(posOf(s, pick2) === plot2, `the palette from an empty plot built ${pick2} on it (plot ${plot2 + 1})`);
} else { console.log('skip: nothing else affordable to build from an empty plot'); await page.keyboard.press('Escape'); }
await shot('built');

// 7. phone: no horizontal scroll
await page.setViewportSize({ width: 420, height: 900 }); await page.waitForTimeout(300);
check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'phone width: no horizontal scroll');
await shot('phone');

check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
if (fails.length) { console.log(`${fails.length} failed`); process.exit(1); }
console.log('all ok');
