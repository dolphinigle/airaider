// GUI check, the basic rations and the resource panel (D-0449 to D-0452, E-0123): a new game's panel (the five rations and the stock
// groups, collapsed, pressed for each row's details in the same width, pressed again), one week played from the board, then the saves
// `npx tsx test/gui/rations-save.ts <dir>` writes: the opening at week 3, a thirst warning (the Drink row OUT, End week, the Week plan),
// (a no-medicine week removed, D-1047) the Needs screen's Medicine tab with its locked
// goods), then phone width.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/rations.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.removeItem('airaider.v5.respanel'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `r${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const panel = page.locator('[data-testid="respanel"]');
const load = async (file, wait = '[data-testid="hold"]') => {
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await click('button:has-text("Continue")');
  // D-1126: the week's headline, then its paper, open over the screen first: put them away
  await page.waitForTimeout(600);
  if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
  if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")');
  await page.waitForSelector(wait);
};
/** An element's words: its text and every tip in it (the End-week dock's warnings are icon chips with their sentence in the tip). */
const tips = loc => loc.first().evaluate(e => [e.innerText, ...[e, ...e.querySelectorAll('[data-tip]')].map(x => x.getAttribute('data-tip') ?? '')].join(' '));
const toBase = async () => { await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); };

// 1. a new game: the panel at the top left, collapsed, the five rations and the groups, each with this week's change
await page.goto(URL);
await page.evaluate(() => localStorage.removeItem('airaider.v5.save'));
await page.reload();
await click('[data-testid="options-btn"]'); // the seed is in the ⚙ Options drawer
await page.fill('input.seed', '7');
await page.keyboard.press('Escape');
await click('[data-testid="new-game"]');
// D-1199: a new game opens on the hold (the week's paper over it first); the quest board is the hold's Quests door
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]');
await page.waitForTimeout(400);
if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) { await page.locator('.k-modal-layer button:has-text("Begin")').first().click(); await page.waitForTimeout(400); }
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.locator('[data-door="board"] button').first().click();
await page.waitForSelector('[data-testid="poster"]');
check((await panel.count()) === 1 && await panel.isVisible(), 'the resource panel is on the board');
const box = await panel.boundingBox(), stage = await page.locator('.stagecol').boundingBox();
check(!!box && !!stage && box.x < 40 && box.x + box.width <= stage.x + 1, 'the panel is at the top left, beside the screen, not over it');
for (const need of ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine']) check((await page.locator(`[data-testid="ration-${need}"]`).count()) === 1, `the panel has the ${need} ration row`);
const txt = `${await panel.innerText()} ${(await panel.locator('[data-tip]').evaluateAll(es => es.map(e => e.getAttribute('data-tip')))).join(' ')}`; // the names and weeks are in the tips
check(/Food/.test(txt) && /Water/.test(txt) && /Herbs/.test(txt) && /Linen/.test(txt) && /Wood/.test(txt), 'the rows name Food, Water, Herbs, Linen and Wood');
check(/[−+▲▼]\d/.test(txt) && /wk/.test(txt), "the rows show this week's change and the weeks of stock left");
await shot('board-panel');
await click('[data-testid="skip"]');
await page.waitForSelector('[data-testid="hold"]');
await shot('base-panel');

// 2. pressed: each row's details (made, used, after, where it is made) on a second line, the panel's width unchanged; pressed again: hidden
const w1 = (await panel.boundingBox()).width;
await click('[data-testid="respanel"] .rp-head');
await page.waitForSelector('[data-testid="goods-table"] .rp-more'); // the per-good table opens in a drawer
const open = await page.locator('[data-testid="goods-table"]').innerText();
check(/made/.test(open) && /used/.test(open) && /Work Yard/.test(open), 'pressed, the rows show their details (made, used, after, where it is made)');
const box2 = await panel.boundingBox(), stage2 = await page.locator('.stagecol').boundingBox();
check(!!box2 && Math.abs(box2.width - w1) < 1 && !!stage2 && box2.x + box2.width <= stage2.x + 1, `the details keep the panel's width (${Math.round(w1)} → ${Math.round(box2?.width ?? 0)} px), never over the screen`);
await shot('base-panel-open');
await page.keyboard.press('Escape'); // the drawer closes
check((await page.locator('[data-testid="goods-table"] .rp-more').count()) === 0, 'pressed again, the details hide');

// 3. one week from the base (nobody away): the stock moves
const before = await page.locator('[data-testid="ration-Drink"]').innerText();
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
await page.waitForSelector('button:has-text("Next week ▸")');
await shot('report-panel');
await click('button:has-text("Next week ▸")');
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]'); // D-1199: the next week opens on the hold (its paper over it)
const after = await page.locator('[data-testid="ration-Drink"]').innerText();
check(before !== after, `the Drink row moved after a week (${before.replace(/\s+/g, ' ')} → ${after.replace(/\s+/g, ' ')})`);

// 4. the opening at week 3 (the auto-player's game)
await load('rations-week3.json', '[data-testid="poster"]');
await shot('week3-board');

// 5. a thirst warning
await load('rations-thirst.json');
check(/OUT/.test(await page.locator('[data-testid="ration-Drink"]').innerText()) && (await page.locator('[data-testid="ration-Drink"].low').count()) === 1, 'the Drink row says OUT, in red');
const leave = page.locator('[data-testid="leaving"]');
check((await leave.count()) === 1 && /WILL LEAVE if Drink is short this week/.test(await tips(leave)), 'End week warns the merc will leave over Drink');
check(/Thirsty: /.test(await tips(page.locator('.endbar'))), 'End week lists the thirsty merc');
await shot('thirst-base');
await click('[data-door="weekplan"]');
await page.waitForSelector('[data-testid="weekplan-alerts"]');
check(/Thirsty \(Drink short last week\)/.test(await tips(page.locator('[data-testid="weekplan-screen"]'))), 'the Week plan lists the thirsty');
await shot('thirst-weekplan');
await toBase();
await click('[data-door="needs"]');
await page.waitForSelector('[data-testid="need-Food"]');
check(/Ration only/i.test(await tips(page.locator('[data-testid="need-dials"]'))), 'the Needs screen says the needs draw a ration with no Morale before their buildings'); // the locked dial's tip
await click('[data-testid="need-Drink"]');
await page.waitForSelector('[data-testid="need-drawer"]');
const lockedTab = page.locator('[data-testid="need-drawer"] [role="tab"]:has-text("custom")'); // custom shows each merc's face
if (!(await page.locator('[data-testid="need-drawer"] [data-testid="locked-good"]').count())) await lockedTab.first().click();
const locked = page.locator('[data-testid="need-drawer"] [data-testid="locked-good"]');
check((await locked.count()) >= 1 && /last Drink good/.test(await tips(locked)), 'the last good of a basic need is greyed with its reason (D-0450)');
await shot('needs-locked');

// 6. (removed, D-1047: no herbs-heal mechanic, so no no-medicine week)

// 7. phone width: the panel above the screen, its rows as chips
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
const pb = await panel.boundingBox(), sb = await page.locator('.stagecol').boundingBox();
check(!!pb && !!sb && pb.y + pb.height <= sb.y + 1 && pb.width <= 390, 'at phone width the panel sits above the screen');
await shot('phone-panel');
await click('[data-testid="respanel"] .rp-head');
await page.waitForSelector('[data-testid="goods-table"] .rp-more');
const docW = await page.evaluate(() => document.documentElement.scrollWidth);
check(docW <= 391, `the details stay inside the panel, no page-wide scroll (page ${docW}px)`);
await shot('phone-panel-open');

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
