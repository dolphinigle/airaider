// GUI check, the left bar's Goods (designer feedback: "resources should be on left bar like in rimworld with the arrow you can click to
// expand", "goods i meant"): loads the saves `npx tsx test/gui/goods-save.ts <dir>` writes. Under the Rations, the Goods groups
// (goodsView's: the stock beyond the rations) are headers with an arrow, collapsed by default; one opens to its goods (count, this week's net, weeks left), a ration's
// good is never listed twice, the open state survives a reload, Enter on a focused header toggles it, a good opens the Stock screen lit
// on that good (from the base, from a sub-screen, on the Stock itself), a short good shows under its closed group (D-1103 point 1072), the board's rows are
// plain, then phone width (420 px, no page-wide scroll). The panel's width never changes on a press (the designer: "it shouldnt change
// width"): asserted after every press, and the head's details show on a second line, no wide table.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/goods.mjs --dir <dir> --short <good> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens')), SHORT = arg('--short', '');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `g${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const goods = page.locator('[data-testid="goods"]');
const load = async (file, wait = '[data-testid="hold"]') => {
  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); localStorage.removeItem('airaider.v5.goodsgroups'); localStorage.removeItem('airaider.v5.respanel'); }, readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await click('button:has-text("Continue")');
  await settle(wait);
};
// after Continue: the week's paper put away (it opens by itself, D-1126) and any popup the week opens with closed (a find, an event)
async function settle(wait = '[data-testid="hold"]') {
  await page.waitForTimeout(400);
  for (let i = 0; i < 6; i++) {
    if (await page.locator('.k-modal-layer').count()) await page.locator('.k-modal-layer button:has-text("×")').first().click(); // the week's opening card
    else if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")'); // the week's paper
    else break;
    await page.waitForTimeout(300);
  }
  await page.waitForSelector(wait);
}
const heads = () => page.locator('[data-testid="goods"] .rp-ghead[aria-expanded]');
const goodsOf = g => page.locator(`[data-testid="group-${g}"] .rp-good`);
const width = async () => { const b = await page.locator('[data-testid="respanel"]').boundingBox(), c = await page.locator('.stagecol').boundingBox(); return `${Math.round(b.width)}/${Math.round(c.x)}`; };
// the designer: "when i click any of the food it becomes really wide. it shouldnt change width": the panel's width and the screen's
// left edge must be the same before and after every press
const sameWidth = async (w0, what) => { await page.waitForTimeout(120); const w1 = await width(); check(w0 === w1, `${what}: the panel keeps its width (panel/stage x ${w0} → ${w1})`); };
const groupName = async h => (await h.locator('xpath=ancestor::div[starts-with(@data-testid,"group-")][1]').getAttribute('data-testid')).replace(/^group-/, '');

// 1. the base at week 31: the Goods under the Rations, each group collapsed, a header with its total
await load('goods-base.json');
const W = await width();
check((await goods.count()) === 1 && /goods/i.test(await goods.innerText()), 'the left bar has its Goods list');
const nHeads = await heads().count();
check(nHeads >= 3, `the Goods list has its groups as headers with an arrow (${nHeads})`);
const closed = await page.locator('[data-testid="goods"] .rp-ghead[aria-expanded="false"]').count();
check(closed === nHeads, `nothing is short, so every group starts collapsed (${closed}/${nHeads})`);
check((await page.locator('[data-testid="goods"] .rp-good:not(.out):not(.short)').count()) === 0, 'collapsed, only out or short goods show');
await shot('base-collapsed', false);

// 2. one group opened: its goods with a count; the ration goods stay in the Rations rows only
let target = null;
for (let i = 0; i < nHeads; i++) { const h = heads().nth(i); if (/\d/.test(await h.innerText())) { await h.click(); const g = await groupName(h); if (await goodsOf(g).count()) { target = g; break; } await h.click(); } }
check(!!target, `a group opens to its goods (${target})`);
await sameWidth(W, 'a group opened');
const rows = goodsOf(target);
const first = await rows.first().innerText();
check(/\d/.test(first), `a good row shows its count (${first.replace(/\s+/g, ' ')})`);
check(/[−+▲▼]\d|\b0\b/.test(`${first} ${await rows.first().getAttribute('data-tip')}`), "a good row shows this week's net"); // ▲/▼ on the chip, 0 in its tip
// D-1103 point 1105: no rations block on the wide bar; every good sits under the building that makes it, names only in the tips
check((await page.locator('[data-testid^="ration-"]').count()) === 0, 'no ration rows on the wide bar (point 1105)');
check((await page.locator('[data-testid="goods"] .rp-name').count()) === 0, 'no names on the bar (point 1105: icons only)');
await shot('base-group-open', false);
// every group open: the panel stays narrow and scrolls inside itself
for (let i = 0; i < nHeads; i++) { const h = heads().nth(i); if ((await h.getAttribute('aria-expanded')) === 'false') await h.click(); }
for (const g of ['water', 'vegetables']) check((await page.locator(`[data-testid="good-${g}"]`).count()) === 1, `${g} (a ration's good) is listed once, under its maker (point 1105)`);
// D-0484: a header is its own goods' (no group of ration goods alone): every open group lists a good of its own
const bare = await page.locator('[data-testid="goods"] .rp-group').evaluateAll(gs => gs.filter(g => !g.querySelector('.rp-good')).map(g => g.getAttribute('data-testid')));
check(bare.length === 0, `every group holds a good beyond the rations (${bare.join(', ') || 'none bare'})`);
const pw = (await page.locator('[data-testid="respanel"]').boundingBox()).width;
check(pw <= 260, `with every group open the panel stays narrow (${Math.round(pw)} px)`);
await sameWidth(W, 'every group open');
await shot('base-all-open', false);
// the head shows each row's details (made, used, after, where it is made) on a second line, in the same width
await click('[data-testid="respanel"] .rp-head');
await page.waitForSelector('[data-testid="goods-table"] .rp-more'); // the per-good table opens in a drawer
check((await page.locator('[data-testid="goods-table"] .rp-more').count()) > 0 && /made .* used .* after/.test(await page.locator('[data-testid="goods-table"] .rp-more').first().innerText()), 'the head shows each row\'s made, used and after on a second line');
check((await page.locator('[data-testid="respanel"] table').count()) === 0, 'no wide table opens in the panel');
await sameWidth(W, 'the details shown');
await shot('base-details', false);
await page.keyboard.press('Escape'); // the drawer closes
check((await page.locator('[data-testid="goods-table"] .rp-more').count()) === 0, 'pressed again, the details hide');
await shot('base-all-open-full');

// 3. remembered: a reload keeps the open and closed groups
await page.reload();
await click('button:has-text("Continue")');
await settle();
check((await page.locator(`[data-testid="group-${target}"] .rp-ghead[aria-expanded="true"]`).count()) === 1, 'after a reload the opened group is still open (localStorage)');
for (let i = 0; i < nHeads; i++) { const h = heads().nth(i); if ((await h.getAttribute('aria-expanded')) === 'true') await h.click(); }
await page.reload();
await click('button:has-text("Continue")');
await settle();
check((await page.locator('[data-testid="goods"] .rp-ghead[aria-expanded="true"]').count()) === 0, 'closed again, they stay closed after a reload');

// 4. the keyboard: Enter on a focused header opens it
const h0 = page.locator(`[data-testid="group-${target}"] .rp-ghead`);
await h0.focus();
await page.keyboard.press('Enter');
check((await h0.getAttribute('aria-expanded')) === 'true', 'Enter on a focused group header opens it');

// 5. D-1103 point 1419: a good opens its card (what makes it, what uses it, its week); the card's Stock ▸ opens the Stock lit on that good
const viaCard = async sel => {
  await page.locator(sel).first().click();
  await page.waitForSelector('[data-testid="good-card"]');
  await click('[data-testid="good-card-stock"]');
};
const good = (await goodsOf(target).first().getAttribute('data-testid')).replace(/^good-/, '');
await goodsOf(target).first().click();
await page.waitForSelector('[data-testid="good-card"]');
check((await page.locator(`[data-testid="good-card"][data-good="${good}"]`).count()) === 1, `the good opens its card (${good})`);
check((await page.locator('[data-testid="good-made"] li, [data-testid="good-made"] .gc-none').count()) > 0 && (await page.locator('[data-testid="good-used"]').count()) === 1, 'the card says where it is made and what uses it');
await page.waitForTimeout(900); await shot('good-card', false);
await click('[data-testid="good-card-stock"]');
await page.waitForSelector('[data-testid="stock-good"][data-good]');
await page.waitForTimeout(400);
check((await page.locator(`[data-testid="stock-good"].lit[data-good="${good}"]`).count()) === 1, `the good opens the Stock screen with its row lit (${good})`);
await sameWidth(W, 'a good pressed');
await shot('stock-focus', false);
// on the Stock itself: another good moves the light
for (let i = 0; i < await heads().count(); i++) { const h = heads().nth(i); if ((await h.getAttribute('aria-expanded')) === 'false') await h.click(); }
const others = await page.locator('[data-testid="goods"] .rp-good').evaluateAll(es => es.map(e => e.getAttribute('data-testid').replace(/^good-/, '')));
const other = others.find(g => g !== good);
check(!!other, 'a second good is listed to move the light to');
if (other) {
  await viaCard(`[data-testid="good-${other}"]`);
  await page.waitForTimeout(300);
  check((await page.locator(`[data-testid="stock-good"].lit[data-good="${other}"]`).count()) === 1 && (await page.locator('[data-testid="stock-good"].lit').count()) === 1, `on the Stock, another good moves the light (${other})`);
}
// a ration's good opens the Stock on itself too (point 1105: under its maker)
await viaCard('[data-testid="good-water"]');
await page.waitForTimeout(300);
check((await page.locator('[data-testid="stock-good"].lit[data-good="water"]').count()) === 1, "a ration's good opens the Stock on itself");
await sameWidth(W, 'water pressed');
await shot('stock-food', false);
// from a sub-screen (the Roster): back to the base, then the Stock
await click('.shead button:has-text("←")');
await page.waitForSelector('[data-testid="hold"]');
await click('[data-door="roster"]');
await page.waitForSelector('[data-testid="roster-card"]');
await viaCard(`[data-testid="good-${good}"]`);
await page.waitForSelector('[data-testid="stock-good"].lit');
check((await page.locator(`[data-testid="stock-good"].lit[data-good="${good}"]`).count()) === 1, 'from the Roster, a good opens the Stock on it');

// 6. D-1103 point 1072: a short good shows under its closed group's header without a press (only the out or short goods, not the whole
// group), its row and the header marked; pressing the header opens the whole group, and the pick is kept after a reload
await load('goods-short.json');
if (SHORT) {
  const row = page.locator(`[data-testid="good-${SHORT}"]`);
  check((await row.count()) === 1 && (await row.evaluate(e => e.classList.contains('low'))), `the short good (${SHORT}) shows without a press, marked low`);
  const sg = (await row.locator('xpath=ancestor::div[starts-with(@data-testid,"group-")][1]').getAttribute('data-testid')).replace(/^group-/, '');
  const sh = page.locator(`[data-testid="group-${sg}"] .rp-ghead`);
  check((await sh.getAttribute('aria-expanded')) === 'false' && (await sh.evaluate(e => e.classList.contains('low'))) && (await page.locator(`[data-testid="group-${sg}"] .rp-good`).count()) === 1,
    `the closed ${sg} group shows only its short good, its header marked`);
  await shot('short-open', false);
  await click(`[data-testid="group-${sg}"] .rp-ghead`);
  check((await sh.getAttribute('aria-expanded')) === 'true', `pressed, the ${sg} group opens to all its goods`);
  await page.reload();
  await click('button:has-text("Continue")');
  await settle('[data-testid="goods"]');
  check((await page.locator(`[data-testid="group-${sg}"] .rp-ghead`).getAttribute('aria-expanded')) === 'true', `the opened ${sg} group stays open after a reload`);
} else check(false, 'no --short good passed (goods-save.ts prints it)');

// 7. the board: the rows are plain (the Stock is not a step away), and it still renders
await load('goods-base.json');
await page.evaluate(() => { const s = JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')); s.screen = { name: 'board' }; localStorage.setItem('airaider.v5.save', JSON.stringify(s)); });
await page.reload();
await click('button:has-text("Continue")');
await settle('[data-testid="goods"]');
await click(`[data-testid="group-${target}"] .rp-ghead`);
check((await page.locator('[data-testid="goods"] button.rp-good').count()) === 0 && (await page.locator('[data-testid="goods"] .rp-good').count()) > 0, 'on the board the goods show as plain rows');
await shot('board', false);

// 8. phone width: the panel above the screen, the groups as chips, an open group on its own line, no page-wide scroll
await load('goods-short.json');
await page.setViewportSize({ width: 420, height: 900 });
await page.waitForTimeout(250);
const PW = await width();
const pb = await page.locator('[data-testid="respanel"]').boundingBox(), sb = await page.locator('.stagecol').boundingBox();
check(!!pb && !!sb && pb.y + pb.height <= sb.y + 1, 'at 420 px the panel sits above the screen');
await click('[data-testid="goods-btn"] button'); // under 700 px the Goods are behind 📦, in a drawer
await heads().first().click(); // the first group this save shows (a group of ration goods alone is left out, D-0484)
await sameWidth(PW, 'at 420 px, a group pressed');
await page.keyboard.press('Escape');
await click('[data-testid="respanel"] .rp-head');
await sameWidth(PW, 'at 420 px, the details shown');
await shot('phone-details', false);
await page.keyboard.press('Escape');
const docW = await page.evaluate(() => document.documentElement.scrollWidth);
check(docW <= 421, `no page-wide scroll at 420 px (${docW}px)`);
await shot('phone', false);

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
