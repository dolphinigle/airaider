// GUI check, the Pens (D-0428): loads a save with the Prison's pens (D-1063) holding three captives, the Training Pit with a Trainer,
// a free cell, the Contracts Office with a Captive buyer a captive fills, and a captive Stranger met (made with
// `npx tsx test/gui/pens-save.ts <path>`). Drives the Pens screen (a lesson, a sale, D-1188: Make a thrall on a captive card starts its converting Obedience lesson, a captive's card and back), the buyer
// on the Contracts screen, the keep on Unknowns, the Yard's and the Pit's cards, then phone width; screenshots to --out (default test/screens/).
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/pens.mjs --save <path> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async name => { const f = join(OUT, `p${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save') ?? '{}'));
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const toBase = async () => { await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]'); // the week's paper opens by itself (D-1126): put it away
if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")');
await page.waitForSelector('[data-testid="hold"]');
await page.locator('.hroom[data-door="pens"]').first().dispatchEvent('click'); await click('[data-testid="room-open"]'); // the hold: the room flies in; Open
await page.waitForSelector('[data-testid="pens"]');
await shot('pens');
let st = await state();
const pens0 = st.roster.pens.length;
check(pens0 === 3 && (await page.locator('[data-testid="captive"]').count()) === 3, 'three captive cards on the Pens screen');

// a lesson: the first card's lesson Slot, its first skill in the picker
await click('[data-testid="captive"] [data-testid="lesson"] .k-slot');
await click('[data-testid="lesson-pop"] .pn-pick');
await page.waitForSelector('[data-testid="lesson"]:not([data-on=""])');
st = await state();
check(st.roster.pens.some(c => c.pitSkill), 'a Pit lesson set from the card');
await shot('pens-lesson');

// a sale: the first card's Sell (the weak 1-star captive)
const gold0 = st.gold;
await click('[data-testid="captive"] >> nth=0 >> button:has-text("Sell")');
await page.waitForFunction(k => JSON.parse(localStorage.getItem('airaider.v5.save')).roster.pens.length === k, pens0 - 1);
st = await state();
check(st.gold > gold0 && st.roster.pens.length === pens0 - 1, 'a captive sold from the Pens');

// D-1188: Make a thrall on the first remaining captive (the weeks on the button) starts its Obedience lesson at the Pit with the tick
const mk = page.locator('[data-testid="captive"] button:has-text("Make a thrall")').first();
check(await mk.isEnabled(), 'Make a thrall is listed with its weeks');
await mk.click();
await page.waitForFunction(() => (JSON.parse(localStorage.getItem('airaider.v5.save')).base.lessons ?? []).some(l => l.convert === 'thrall'));
await page.waitForSelector('[data-testid="seat-convert"]');
check((await page.locator('[data-testid="seat-convert"]').first().textContent()).includes('make a thrall'), 'the lesson card shows the tick');
await shot('pens-convert');

// the captive's card and its way back to the Pens
await click('[data-testid="captive-face"] >> nth=0');
await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); // D-0545: the face opens its card popup; Open card ▸ the full card
await page.waitForSelector('[data-testid="captive-card"]');
await shot('captive-card');
await click('[data-testid="captive-lesson"] button'); // the lesson Slot opens the Pens
await page.waitForSelector('[data-testid="pens"]');
await toBase();

// the Captive buyer on the Contracts screen: sell the captive that fills it
await page.locator('.hroom[data-door="contracts"]').first().dispatchEvent('click'); await click('[data-testid="room-open"]'); // the hold: the room flies in; Open
await page.waitForSelector('[data-testid="offer"][data-kind="captive"]');
await shot('contracts-buyers');
const pick = page.locator('[data-testid="offer"][data-kind="captive"] [data-testid="buyer-fill"]').first();
check(await pick.count() > 0, 'a Captive buyer lists the captive that fills it');
if (await pick.count()) {
  await pick.click();
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem('airaider.v5.save')).contracts.taken.captive ?? 0) === 1);
  st = await state();
  check(st.contracts.taken.captive === 1 && st.roster.pens.length === pens0 - 2, 'a captive sold to a Captive buyer');
  await shot('contracts-sold');
}
await toBase();

// Unknowns: the met captive Stranger, kept into a pen
await click('[data-door="unknowns"]');
await page.waitForSelector('text=Just met');
await shot('unknowns-met');
await click('button:has-text("Keep in pen")');
await page.waitForFunction(() => JSON.parse(localStorage.getItem('airaider.v5.save')).roster.met.length === 0);
st = await state();
check(st.roster.pens.length === pens0 - 1, 'the met captive kept into a pen');
await toBase();

// the Yard's card opens the Pens; the Pit's card lists the lessons
await page.locator('.hroom[data-building="Prison"]').first().dispatchEvent('click'); await click('[data-testid="room-card"]'); // D-1063: the Prison's room opens the cells; its ⋯ Card the card (its Pens panel)
await page.waitForSelector('[data-testid="yard-pens"]');
await shot('yard-card');
await click('[data-testid="yard-pens"] button:has-text("Open")');
await page.waitForSelector('[data-testid="pens"]');
await toBase();
await page.locator('.hroom[data-building="Training Pit"]').first().dispatchEvent('click'); await click('[data-testid="room-card"], [data-testid="room-open"]'); // its card (the Pens screen is the door above)
await page.waitForSelector('[data-testid="pit-lessons"]');
await shot('pit-card');
await toBase();
await page.locator('.hroom[data-door="pens"]').first().dispatchEvent('click'); await click('[data-testid="room-open"]'); // the hold: the room flies in; Open
await page.waitForSelector('[data-testid="pens"]');
await page.setViewportSize({ width: 390, height: 800 });
await shot('pens-phone');
await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
