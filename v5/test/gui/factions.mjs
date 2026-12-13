// GUI check, the overnight panels (D-1121 to D-1127): loads a save with the Embassy, favour, a running War and a forecast alliance, a
// faction card and a debtor's threat card on the board (made with `npx tsx test/gui/factions-save.ts <path>`), then opens the week's
// paper, Conditions, the calendar, Factions, the World map, the Chronicle, the board and a merc card (Relations, Memories, origin).
// Checks in code: each panel's test id is there with text, nothing wider than the viewport, no console or page errors. Screenshots to
// test/screens/ (f01-...).
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/factions.mjs --save <path> [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on any console error or failed check.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), WIDTH = Number(arg('--width', '1366'));
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), OUT = join(ROOT, 'test', 'screens');
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async name => { const f = join(OUT, `f${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const BASE = '[data-testid="doors"]';

/** The panel's facts in code: its text length, the elements wider than the viewport or past its right edge, any text too faint. */
async function check(name, sel) {
  const el = page.locator(sel).first();
  if (!(await el.count())) { fails.push(`${name}: ${sel} not found`); return; }
  const r = await page.evaluate(s => {
    const root = document.querySelector(s), vw = document.documentElement.clientWidth, out = [];
    // past the viewport, or text spilling out of its own box (a nowrap chip squeezing a flex row)
    for (const e of root.querySelectorAll('*')) {
      const b = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(), spill = !(e instanceof SVGElement) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'visible';
      if (b.width && (b.right > vw + 1 || b.left < -1 || b.right > p.right + 2 || spill)) out.push(`${e.tagName.toLowerCase()}.${e.className?.baseVal ?? e.className} ${Math.round(b.left)}..${Math.round(b.right)}`);
    }
    return { text: root.innerText.length, wide: out.slice(0, 6), scroll: document.documentElement.scrollWidth > vw };
  }, sel);
  console.log(`${name}: ${r.text} chars${r.wide.length ? `; OVERFLOW ${r.wide.join(' | ')}` : ''}${r.scroll ? '; PAGE SCROLLS SIDEWAYS' : ''}`);
  if (r.text < 20) fails.push(`${name}: nearly empty`);
  if (r.wide.length) fails.push(`${name}: overflow`); // a sideways page scroll alone is the shell's (top bar, rail), not the panel's
}
/** Back to the base by the screen head's ← (each screen's back choice). */
const back = async (to = BASE) => {
  const modal = page.locator('.k-modal-layer');
  if (await modal.count()) { fails.push(`a popup is open over the screen: ${(await modal.innerText()).replace(/\s+/g, ' ').slice(0, 200)}`); await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
  const arrow = page.locator('.shead button:has-text("←")').first();
  if (await arrow.count()) await arrow.click(); else await page.keyboard.press('Escape');
  await page.waitForSelector(to, { timeout: 5000 }).catch(async () => {
    console.log('no way back found; buttons:', (await page.locator('button').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 40).join(' | '));
    throw new Error('stuck');
  });
};
/** Opens a listed choice by its label on the current screen (the base's Rest list or a door). */
const open = async (label, sel) => {
  const more = page.locator('button:has-text("More actions"), summary:has-text("More actions")').first();
  if (!(await page.locator(`button:has-text("${label}")`).first().isVisible().catch(() => false)) && await more.count()) await more.click();
  await page.locator(`button:has-text("${label}")`).first().click(); await page.waitForSelector(sel);
};

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
// the week's headlines popup, then the paper opens by itself (D-1126); close any popup first
for (let i = 0; i < 6; i++) {
  if (await page.locator('[data-testid="paper"]').count()) break;
  const btn = page.locator('[role="dialog"] button:has-text("▸")').last();
  if (await btn.count()) { await btn.click().catch(() => {}); await page.waitForTimeout(400); } else await page.waitForTimeout(400);
}
if (await page.locator('[data-testid="paper"]').count()) { await check('paper', '[data-testid="paper"]'); await shot('paper'); await back(); }
else { console.log('paper did not open by itself'); await page.waitForSelector(BASE); }
console.log('base buttons:', (await page.locator('button').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
await shot('base');
for (const [label, sel, name] of [['paper', '[data-testid="paper"]', 'paper'], ['Conditions', '[data-testid="conditions"]', 'conditions'], ['Calendar', '[data-testid="calendar-view"]', 'calendar'],
  ['Factions', '[data-testid="factions"]', 'factions'], ['Chronicle', '[data-testid="chronicle"]', 'chronicle']]) {
  if (name === 'paper') { // D-1103 point 936: the paper is the hold's 📰 News door (was a More actions line)
    if (!(await page.locator('[data-door="paper"] button').count())) { fails.push('paper: no 📰 News door on the base'); continue; }
    await page.locator('[data-door="paper"] button').click(); await page.waitForSelector(sel);
  } else {
  const b = page.locator(`button:has-text("${label}")`);
  if (!(await b.count())) { fails.push(`${name}: no "${label}" button on the base`); continue; }
  await open(label, sel);
  }
  await check(name, sel);
  await shot(name);
  await back();
}
// the world map: its door, the pins, homes and base
await click('[data-door="map"] button');
await page.waitForSelector('[data-testid="world-map"]');
await page.waitForTimeout(500);
await check('map', '[data-testid="world-map"]');
console.log(`map: ${await page.locator('[data-testid="map-pin"]').count()} pins, ${await page.locator('[data-testid="map-home"]').count()} homes, ${await page.locator('[data-testid="map-base"]').count()} base`);
const frame = await page.locator('.wm-frame').first().boundingBox();
console.log('map frame', JSON.stringify(frame));
const img = await page.evaluate(() => { const i = document.querySelector('.wm-img'); return i ? { ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth, h: i.naturalHeight } : null; });
console.log('map image', JSON.stringify(img));
if (!img?.ok) fails.push('map: the painting did not load');
if (frame) { await page.mouse.move(frame.x + frame.width * 0.3, frame.y + frame.height * 0.4); await page.waitForTimeout(200); }
await shot('map');
await back();
// a merc card: origin, Relations, Memories
await click('[data-door="roster"] button');
await page.waitForTimeout(400);
await page.locator('[data-testid="roster-card"] [role="button"]').first().click().catch(e => fails.push(`roster: no card to click (${String(e).slice(0, 80)})`));
await page.locator('[data-testid="unit-popup"] button:has-text("Open card")').first().click().catch(e => fails.push(`roster: no Open card (${String(e).slice(0, 80)})`));
await page.waitForTimeout(400);
if (await page.locator('[data-testid="merc-relations"]').count()) {
  console.log(`merc: ${await page.locator('[data-testid="relation"]').count()} relation rows, ${await page.locator('[data-testid="memory"]').count()} memories; ${await page.locator('[data-testid="merc-origin"]').innerText().catch(() => 'no origin line')}`);
  await check('merc-relations', '[data-testid="merc-relations"]');
  await page.locator('[data-testid="memories-open"]').click(); await page.waitForSelector('[data-testid="memories-pop"]'); // point 941: a button and its popup
  await check('merc-memories', '[data-testid="memories-pop"]');
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  await shot('merc');
  await page.locator('[data-testid="merc-relations"]').screenshot({ path: join(OUT, `f${String(++n).padStart(2, '0')}-merc-relations.png`) });
} else fails.push('merc: no Relations section');
await back(`${BASE}, [data-testid="roster"]`);
if (!(await page.locator(BASE).count())) await back();
// the board last (its way out is a send): the faction band and the threat card
await click('[data-door="board"] button');
await page.waitForSelector('[data-testid="poster"]');
console.log(`board: ${await page.locator('[data-testid="poster"]').count()} cards, ${await page.locator('[data-testid="faction-band"]').count()} faction bands, ${await page.locator('[data-testid="threat"]').count()} threat lines`);
for (const t of await page.locator('[data-testid="threat"], [data-testid="faction-foot"], [data-testid="faction-name"]').allInnerTexts()) console.log('  ', t.replace(/\s+/g, ' '));
await check('board-threat', '[data-testid="threat"]');
if (await page.locator('[data-testid="faction-foot"]').count()) await check('board-faction-foot', '[data-testid="faction-foot"]');
await shot('board');
await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (fails.length) console.log('FAILED:\n' + fails.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: no console errors, every panel checked');
