// GUI check, the Research screen (D-0462, E-0122): a real late base (seed 3 played by the auto-player; `npx tsx
// test/gui/research-save.ts <dir> [--weeks 120]` writes it). At 1280, 1024 and 420 px wide: every group closed on the first visit;
// open a group and a building (its boost strip and tree); buy an upgrade from the tree and a boost from the Gold sinks dock (the
// dock keeps its scroll and flashes the bought row); a dock row's good opens and lights its boost in the outline; no label cut
// short (no text-overflow ellipsis, no clipped scrollWidth); no sideways page scroll; the building card has no upgrade list and
// its "Upgrades on Research" opens Research on that building; the Dormitory's room tile links there too.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/research.mjs --dir <dir> [--out <dir>] [--url http://localhost:5199/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a check that failed.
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
const SAVE = readFileSync(join(DIR, 'research-late.json'), 'utf8');
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

for (const width of [1280, 1024, 420]) {
  console.log(`--- ${width} px`);
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  let n = 0;
  const shot = async (name, full = false) => { const f = join(OUT, `rs${width}-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
  const click = sel => page.locator(sel).first().click();
  const noSideScroll = async what => check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${what}: no sideways page scroll`);
  /** every element of the screen: no text-overflow ellipsis, and no block whose content is wider than its box (a clipped label) */
  const noClip = async what => {
    const bad = await page.evaluate(() => [...document.querySelectorAll('.research *')].filter(el => {
      const cs = getComputedStyle(el);
      if (cs.textOverflow === 'ellipsis') return true;
      return cs.display !== 'inline' && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
    }).slice(0, 8).map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${(el.textContent ?? '').slice(0, 50)}" ${el.scrollWidth}>${el.clientWidth}`));
    check(!bad.length, `${what}: no label cut short${bad.length ? ` (${bad.join(' | ')})` : ''}`);
  };

  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); localStorage.removeItem('airaider.v5.research'); }, SAVE);
  await page.reload();
  await click('button:has-text("Continue")');
  await page.waitForSelector('.tile');
  await click('[data-door="research"]');
  await page.waitForSelector('.research');

  // 1. first visit: every group closed; the toolbar holds the meter, gold, the projection and the buttons
  check((await page.locator('.rgroup > button[aria-expanded="true"]').count()) === 0, 'first visit: every group is closed');
  check((await page.locator('.rgroup').count()) === 7, 'six groups and the Prestige in use row');
  const tool = await page.locator('[data-testid="rtool"]').innerText();
  check(/held/.test(tool) && /in use/.test(tool) && /free/.test(tool) && /Gold/i.test(tool) && /Next week/i.test(tool) && /Hide bought/.test(tool), 'the toolbar: Prestige held · in use · free, gold, next week, Open all, Close all, Hide bought');
  check(/Prestige buildings/.test(await page.locator('[data-testid="outline"]').innerText()), 'the Prestige group reads "Prestige buildings"');
  await noSideScroll('closed outline');
  await shot('closed');

  // 2. open a group and a building: its boost strip (gold, endless) and its tree; children under "Unlocks"
  await click('[data-group="Gatherers"] > button');
  await click('[data-building="Farm"] button.rname');
  const panel = page.locator('[data-panel="Farm"]');
  await panel.waitFor();
  const ptxt = await panel.innerText();
  check(/Output boosts · endless · gold only/i.test(ptxt) && /\+20% vegetables/.test(ptxt) && /no ◆/i.test(ptxt), 'the open Farm shows its boost strip, full good names, no ◆');
  check(/Opened by Build/i.test(ptxt), 'the open Farm shows its tree by tier');
  check((await page.locator('[data-building="Farm"] + .rkids.panel ~ .rkids .uh.unl').count()) === 1 && (await page.locator('[data-building="Pasture"]').count()) === 1, 'its child building sits last, under "Unlocks"');
  await noClip('an open building');
  await noSideScroll('an open building');
  await shot('farm-open', true);

  // 3. buy an upgrade from the tree (the engine's ru choice): the node is bought afterwards
  const nodeBuy = panel.locator('.rnode.st-buy .btn').first();
  if (await nodeBuy.count()) {
    const label = await panel.locator('.rnode.st-buy b').first().innerText();
    await nodeBuy.scrollIntoViewIfNeeded();
    // the bought node keeps its place on screen (the page may scroll to hold it, as a new boost row grows the strip above)
    const at = () => panel.locator('.rnode', { hasText: label }).first().evaluate(el => Math.round(el.getBoundingClientRect().top));
    const y0 = await at(), sy0 = await page.evaluate(() => window.scrollY);
    await nodeBuy.evaluate(b => b.click()); // a DOM click: Playwright's own scroll-into-view would move the page
    await page.waitForTimeout(250);
    check(await panel.locator('.rnode.st-bought b', { hasText: label }).count() > 0, `bought the upgrade "${label}" from the tree`);
    const y1 = await at(), sy1 = await page.evaluate(() => window.scrollY);
    // kept: the page did not move, or it moved only to hold the bought node in place (the browser's scroll anchoring)
    check(Math.abs(sy1 - sy0) < 5 || Math.abs(y1 - y0) < 60, `the outline keeps its scroll after a buy (page ${sy0} → ${sy1}, the node at ${y0} → ${y1} px)`);
    check((await page.locator('[data-panel="Farm"]').count()) === 1, 'the outline keeps its open state after a buy');
  } else check(false, 'an upgrade can be bought on the Farm');

  // 4. buy a boost from the dock: the dock keeps its scroll, the bought row flashes
  const list = page.locator('[data-testid="sinks"]');
  await list.scrollIntoViewIfNeeded();
  const scrollable = await list.evaluate(el => el.scrollHeight > el.clientHeight + 20);
  check(scrollable, 'the dock list scrolls inside');
  await list.evaluate(el => { el.scrollTop = Math.min(140, el.scrollHeight - el.clientHeight); });
  await page.waitForTimeout(100);
  const before = await list.evaluate(el => el.scrollTop);
  const buyRow = await list.evaluate(el => {
    const box = el.getBoundingClientRect();
    const li = [...el.querySelectorAll('li[data-sink]')].find(x => { const r = x.getBoundingClientRect(); return r.top >= box.top && r.bottom <= box.bottom && !x.querySelector('.btn:disabled'); });
    return li?.getAttribute('data-sink') ?? null;
  });
  check(!!buyRow, 'an affordable boost is in view in the dock');
  if (buyRow) {
    const gold0 = await page.locator('.rtool .stat b').first().innerText();
    await list.locator(`li[data-sink="${buyRow}"] .btn`).evaluate(b => b.click()); // a DOM click: Playwright's scroll-into-view would move the list
    await page.waitForTimeout(200);
    const after = await list.evaluate(el => el.scrollTop);
    check(Math.abs(after - before) <= 1, `the dock keeps its scroll after a buy (${before} → ${after})`);
    check((await list.locator(`li[data-sink="${buyRow}"].flash`).count()) === 1, 'the bought row flashes in its new place');
    check(gold0 !== await page.locator('.rtool .stat b').first().innerText(), 'the boost cost gold');
    await shot('dock-bought');
  }

  // 5. a dock row's good: its group and building open, its boost row in view and lit
  await click('.rtool button:has-text("Close all")');
  const target = await list.evaluate(el => [...el.querySelectorAll('li[data-sink]')].map(x => x.getAttribute('data-sink')).find(Boolean));
  await list.locator(`li[data-sink="${target}"] button.nm`).click();
  await page.waitForTimeout(300);
  const row = page.locator(`.rboost[data-boost="${target}"]`);
  check((await row.count()) === 1, 'the sink click opens its group and building');
  check((await row.evaluate(el => el.classList.contains('hi'))), 'the boost row is lit');
  check(await row.evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; }), 'the boost row is scrolled into view');
  await shot('sink-found');

  // 6. everything open: no clipped label anywhere, no sideways scroll; Hide bought folds the bought nodes
  await click('.rtool button:has-text("Open all")');
  await page.waitForTimeout(300);
  await noClip('every group and building open');
  await noSideScroll('every group and building open');
  await click('.rtool button:has-text("Hide bought")');
  await page.waitForTimeout(200);
  check((await page.locator('.rbought').count()) > 0, 'Hide bought folds the bought nodes into "k bought" lines');
  await noClip('Hide bought');
  await shot('all-open-hidden', true);
  await click('.rtool button:has-text("Hide bought")');
  await click('.rtool button:has-text("Close all")');

  // 7. the building card: no upgrade list; "Upgrades on Research" opens Research on it
  await click('[data-group="Gatherers"] > button');
  await click('[data-building="Mine"] .lnk:has-text("card")');
  await page.waitForSelector('[data-testid="card-upgrades"]');
  check((await page.locator('.unode, .rnode, .utree').count()) === 0, 'the building card has no upgrade list');
  check(/can buy · ∞ \d+ boost/.test(await page.locator('[data-testid="card-upgrades"] button').getAttribute('data-tip')), 'the card sums up "k can buy · ∞ m boosts" (the 🌳 Upgrades tip)');
  await noSideScroll('the building card');
  await shot('card');
  await click('[data-testid="card-upgrades"] button'); // 🌳 Upgrades
  await page.waitForSelector('[data-panel="Mine"]');
  await page.waitForTimeout(200);
  check(await page.locator('[data-building="Mine"]').evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; }), '"Upgrades on Research" opens Research with the Mine open and in view');
  await shot('card-to-research');

  // 8. the Dormitory's room tile: the next room's cost and the link to Research
  await click('.shead button:has-text("←")');
  await page.waitForSelector('.tile');
  const dorm = page.locator('[data-door="dorm"]');
  if (await dorm.count()) {
    await dorm.first().click();
    await page.waitForSelector('[data-testid="room-next"]');
    await click('[data-testid="room-next"] button:has-text("Upgrades on Research")');
    await page.waitForSelector('.research');
    await page.waitForTimeout(200);
    check((await page.locator('[data-building="Dormitory"] button.rname[aria-expanded="true"]').count()) === 1, 'the Dormitory tile opens Research with the Dormitory open');
  }
  await ctx.close();
}

await browser.close();
if (errors.length) console.log('console errors:', errors);
console.log(fails.length || errors.length ? `${fails.length} check(s) failed` : 'all checks passed');
process.exit(fails.length || errors.length ? 1 : 0);
