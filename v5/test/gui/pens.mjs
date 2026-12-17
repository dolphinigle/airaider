// GUI check, the Pens (D-0428): loads a save with the Prison's pens (D-1063) holding three captives, the Training Pit with a Trainer,
// a free cell, the Contracts Office with a Captive buyer a captive fills, and a captive Stranger met (made with
// `npx tsx test/gui/pens-save.ts <path>`). Drives the Pens screen (a lesson from a card's 🎯 Train, a sale (the Captive Market stands), D-1244: Make a thrall on a captive card starts its conversion lesson, a captive's card and back), the buyer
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
const state = () => page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save') ?? '{}'));
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const toBase = async () => { await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); };
// the designer, 2026-12-17: the Pens, the Training Pit and the Broker's Hall each have their own page; the Pens open from the Prison's cells
const toPens = async () => { await page.locator('.hroom[data-door="cells"]').first().dispatchEvent('click'); await click('[data-testid="cells-pens"]'); await page.waitForSelector('[data-testid="pens"]'); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]'); // the week's paper opens by itself (D-1126): put it away
if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")');
await page.waitForSelector('[data-testid="hold"]');
await toPens();
await shot('pens');
let st = await state();
const pens0 = st.roster.pens.length;
check(pens0 === 3 && (await page.locator('[data-testid="captive"]').count()) === 3, 'three captive cards on the Pens screen');

// (no skill lesson for a captive since FT-109, D-1103 point 1661: the Pit only converts it)

// a sale: the fully trained captive's Sell (FT-109)
const gold0 = st.gold;
await click('[data-testid="captive"] button:has-text("Sell")'); // FT-109: the fully trained one
await page.waitForFunction(k => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).roster.pens.length === k, pens0 - 1);
st = await state();
check(st.gold > gold0 && st.roster.pens.length === pens0 - 1, 'a captive sold from the Pens');

// D-1244: Make a thrall on the first remaining captive (the weeks on the button) starts its conversion lesson at the Pit
const mk = page.locator('[data-testid="captive"] [data-testid="convert-thrall"]').first();
check(await mk.isEnabled(), 'Make a thrall is listed with its weeks');
const best = (await mk.getAttribute('data-trainer'))?.split(' ')[0]; // point 1487: the button carries the best Trainer for it
// D-1103 point 1514 (the designer: "say i convert someone to thrall, i cant change the trainer????"): the Trainer beside it opens the others
await click('[data-testid="captive"] >> nth=0 >> [data-testid="convert-trainer-thrall"]');
const opts = page.locator('[data-testid="captive"] >> nth=0 >> [data-testid="convert-trainers-thrall"] .tr-opt');
check(await opts.count() >= 2, `the Trainer picker lists the others who could (${await opts.count()})`);
await shot('pens-convert-pick');
await opts.nth(1).click();
const mkTrainer = (await mk.getAttribute('data-trainer'))?.split(' ')[0];
check(!!mkTrainer && mkTrainer !== best, `a picked Trainer replaces the best on the button (${best} -> ${mkTrainer})`);
await mk.click();
await page.waitForFunction(() => (JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).base.lessons ?? []).some(l => l.convert === 'thrall'));
st = await state();
{ const l = st.base.lessons.find(x => x.convert === 'thrall'), t = [...st.roster.mercs, ...st.roster.thralls].find(u => u.id === l.trainer);
  check(!!mkTrainer && t?.name.split(' ')[0] === mkTrainer, `the conversion lesson takes the Trainer its button names (${mkTrainer}, got ${t?.name})`); }
// the running conversion shows on the Training Pit's own page (its door in the hold)
await toBase();
await page.locator('.hroom[data-door="pit"]').first().dispatchEvent('click');
await page.waitForSelector('[data-testid="pit"]');
check((await page.locator('[data-testid="pit-bench"]').count()) === 0 && (await page.locator('[data-testid="pens"]').count()) === 0, 'the Training Pit is its own page');
await page.waitForSelector('[data-testid="seat-convert"]');
check((await page.locator('[data-testid="seat-convert"]').first().textContent()).includes('make a thrall'), 'the conversion lesson\'s card says make a thrall');
await shot('pens-convert');
// a running conversion: the Trainer picker on its card swaps the Trainer at once
{ const before = (await state()).base.lessons.find(x => x.convert === 'thrall').trainer;
  await click('[data-testid="seat-convert"] >> nth=0 >> [data-testid="convert-trainer-thrall"]');
  await click('[data-testid="seat-convert"] >> nth=0 >> [data-testid="convert-trainers-thrall"] .tr-opt:not(.on)');
  await page.waitForFunction(b => (JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).base.lessons ?? []).some(l => l.convert === 'thrall' && l.trainer !== b), before);
  check(true, 'the running conversion\'s Trainer swapped from its card');
  await shot('pens-convert-swapped'); }
await toBase();
await toPens();

// the captive's card and its way back to the Pens
await click('[data-testid="captive-face"] >> nth=0');
await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); // D-0545: the face opens its card popup; Open card ▸ the full card
await page.waitForSelector('[data-testid="captive-card"]');
await shot('captive-card');
await click('[data-testid="captive-lesson"] button'); // the lesson Slot opens the Pens
await page.waitForSelector('[data-testid="pens"]');
await toBase();

// (the Broker's Hall requests have their own check since D-1264: test/gui/fetch.mjs)
// the Broker's Hall's own page (2026-12-17): its Handler places, the queue, the side quests
await page.locator('.hroom[data-door="broker"]').first().dispatchEvent('click');
await page.waitForSelector('[data-testid="broker-screen"]');
check((await page.locator('[data-testid="broker-screen"] [data-testid="workers"] [data-testid]').count()) > 0 && (await page.locator('[data-testid="contracts"]').count()) === 0, "the Broker's Hall's page shows its Handlers, apart from the Contracts Office");
// the designer, 2026-12-17 ("it should be the main captive menu ... show the training queue, expected weeks, and requests if any")
{ const rows = page.locator('[data-testid="train-queue"] [data-testid="queue-row"]');
  check(await rows.count() >= 1 && /⏳/.test(await page.locator('[data-testid="train-queue"] [data-testid="queue-weeks"]').first().textContent()), `the Hall's page lists the training queue with the weeks (${await rows.count()} rows)`);
  check((await page.locator('[data-testid="not-training"] [data-testid="queue-row"]').count()) >= 1, 'the captive being converted shows under Not training');
  check((await page.locator('[data-testid="side-quests"] [data-testid="request"]').count()) >= 1, "the Hall's page shows the side quests beside the queue");
  await shot('broker-queue');
  const id = await page.locator('[data-testid="train-queue"] .bk-list >> nth=0 >> [data-testid="queue-row"]').first().getAttribute('data-unit');
  await click(`[data-testid="train-queue"] [data-testid="queue-row"][data-unit="${id}"] button:has-text("⏸")`);
  await page.waitForFunction(u => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).roster.pens.find(c => c.id === u)?.mark === 'hold', id);
  check((await page.locator(`[data-testid="not-training"] [data-testid="queue-row"][data-unit="${id}"]`).count()) === 1, 'a captive marked do not train on the Hall\'s page moves to Not training'); }
await shot('broker');
await toBase();

// Unknowns: the met captive Stranger, kept into a pen
await click('[data-door="unknowns"]');
await page.waitForSelector('text=Just met');
await shot('unknowns-met');
await click('button:has-text("Keep in pen")');
await page.waitForFunction(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).roster.met.length === 0);
st = await state();
check(st.roster.pens.length === pens0, 'the met captive kept into a pen'); // one sold, one kept
await toBase();

// the Yard's card opens the Pens; the Pit's card lists the lessons
await page.locator('.hroom[data-building="Prison"]').first().dispatchEvent('contextmenu'); // D-1063: the Prison's room opens the cells; a right-click its card (its Pens panel, point 949)
await page.waitForSelector('[data-testid="yard-pens"]');
await shot('yard-card');
await click('[data-testid="yard-pens"] button:has-text("Open")');
await page.waitForSelector('[data-testid="pens"]');
await toBase();
await page.locator('.hroom[data-building="Training Pit"]').first().dispatchEvent('contextmenu'); // a right-click: its card (its own page is the door above)
await page.waitForSelector('[data-testid="pit-lessons"]');
await shot('pit-card');
await toBase();
await toPens();
// D-1103 point 1710: Let go asks once more, then the captive is gone, no gold
{ const before = await state();
  await click('[data-testid="captive"] >> nth=0 >> [data-testid="let-go"]');
  await click('[data-testid="let-go-sure"] button:has-text("Yes")');
  await page.waitForFunction(k => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).roster.pens.length === k, before.roster.pens.length - 1);
  const after = await state();
  check(after.gold === before.gold && after.roster.fallen.at(-1)?.cause === 'released', 'a captive let go: gone, no gold'); }
await page.setViewportSize({ width: 390, height: 800 });
await shot('pens-phone');
await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
