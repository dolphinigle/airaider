// GUI check, the Research screen (docs/design/research-screen.md): a real late base (seed 3 played by the auto-player; `npx tsx
// test/gui/research-save.ts <dir> [--weeks 120]` writes it). At 1280, 1024 and 420 px wide: it opens on a building's tree with the
// Ready now strip, the Prestige gauge and the "I want more" chips; picking a node fills the side panel (a bottom sheet on a phone)
// with the engine's before and after; a buy flips the node and picks the next one; Morale shows the six needs; the map shows the five
// lanes and a card opens its building; the Prestige gauge opens the upkeep drawer with its switches; no "Tier", no label cut short,
// no sideways page scroll; the building card's "Upgrades on Research" and the Dormitory's room tile open Research on that building.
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
  const phone = width <= 700;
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
  /** no text-overflow ellipsis, and no block whose content is wider than its box (a clipped label); the Ready strip scrolls on purpose */
  const noClip = async what => {
    const bad = await page.evaluate(() => [...document.querySelectorAll('.research *')].filter(el => {
      if (el.closest('.rs-rlist, .k-tick')) return false; // the Ready strip scrolls on purpose; a gauge's flag stands proud of its tick
      const cs = getComputedStyle(el);
      if (cs.textOverflow === 'ellipsis') return true;
      return cs.display !== 'inline' && cs.overflowY !== 'auto' && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
    }).slice(0, 8).map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${(el.textContent ?? '').slice(0, 50)}" ${el.scrollWidth}>${el.clientWidth}`));
    check(!bad.length, `${what}: no label cut short${bad.length ? ` (${bad.join(' | ')})` : ''}`);
  };
  const noTier = async what => check(!/\bTier\b|\bT[1-4]\b|\bseed\b|no ◆/.test(await page.locator('.research').innerText()), `${what}: no "Tier", "seed" or "no ◆"`);
  /** open a building's tree: the rail (desktop) or the switcher's drawer (phone) */
  const openBuilding = async b => {
    if (phone) { await click('[data-testid="rs-all"]'); await page.locator(`[data-testid="rs-railsheet"] [data-rail="${b}"]`).first().click(); }
    else await click(`[data-rail="${b}"]`);
    await page.waitForSelector(`[data-testid="rs-tree"][data-building="${b}"]`);
  };
  const gold = () => page.locator('[data-testid="rs-top"] .k-chip .k-n').first().innerText();

  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); localStorage.removeItem('airaider.v5.research'); }, SAVE);
  await page.reload();
  await click('button:has-text("Continue")');
  await page.waitForSelector('.tile');
  await click('[data-door="research"]');
  await page.waitForSelector('.research');

  // 1. the first glance: a building's tree, the Ready strip, the Prestige gauge, the goals
  check((await page.locator('[data-testid="rs-tree"]').count()) === 1, 'opens on a building\'s tree');
  check((await page.locator('[data-testid="rs-ready"] .rs-rcard').count()) >= 3, 'the Ready now strip has cards');
  check((await page.locator('[data-testid="rs-prestige"]').count()) === 1, 'the top bar has the Prestige gauge');
  check((await page.locator('.rs-goal').count()) === 5, 'five "I want more" chips');
  check((await page.locator('[data-testid="rs-tree"] .rs-row').count()) >= 4, 'the tree has the Build row and the named steps');
  await noTier('first glance');
  await noClip('first glance');
  await noSideScroll('first glance');
  await shot('open', true);

  // 2. pick a Ready card: the side panel (a bottom sheet on a phone) shows the engine's before and after and the Buy
  await click('[data-testid="rs-ready"] .rs-rcard .rs-rcpick');
  const side = phone ? '[data-testid="rs-sheet"] [data-testid="rs-side"]' : '[data-testid="rs-side"]';
  await page.waitForSelector(`${side} .rs-shead`);
  check((await page.locator(`${side} [data-testid="rs-preview"]`).count()) === 1 && /→/.test(await page.locator(`${side} [data-testid="rs-preview"]`).innerText()), 'the picked node shows a before → after');
  check((await page.locator(`${side} .rs-buy`).count()) === 1, 'the picked node has its Buy button');
  await shot('picked');

  // 3. buy it: gold or Prestige moves, the node flips, the next one is picked
  const g0 = await gold(), name0 = await page.locator(`${side} .rs-sname`).textContent();
  await click(`${side} .rs-buy`);
  await page.waitForTimeout(400);
  const g1 = await gold();
  check(g0 !== g1, `the buy cost gold (${g0} → ${g1}), ${name0}`);
  if (phone && await page.locator('[data-testid="rs-sheet"]').count()) await page.keyboard.press('Escape');
  if (await page.locator('[data-testid="rs-reveal"]').count()) await click('[data-testid="rs-reveal"]');
  await shot('bought');

  // 4. a tree node: pick a locked node and read its reasons
  const locked = page.locator('[data-testid="rs-tree"] .rs-node.st-locked').first();
  if (await locked.count()) {
    await locked.click();
    await page.waitForSelector(`${side} .rs-shead`);
    check((await page.locator(`${side} [data-testid="rs-why"] li`).count()) >= 1, 'a locked node lists its reasons in words, not a grey button');
    if (phone) await page.keyboard.press('Escape');
  }

  // 5. I want more: Morale shows the six needs
  await click('.rs-goal[data-goal="Morale"]');
  await page.waitForSelector('[data-testid="rs-needsbar"]');
  check((await page.locator('[data-testid="rs-needsbar"] .rs-need').count()) === 6, 'Morale shows the six needs');
  await noSideScroll('the needs bar');
  await shot('morale');
  await click('.rs-goal[data-goal="Morale"]');

  // 6. the map: the five lanes; a card picked, then pressed again, opens its tree
  await click('[data-testid="rs-maptoggle"]');
  await page.waitForSelector('[data-testid="rs-map"]');
  check((await page.locator('.rs-lane').count()) === 5, 'the map has the five lanes');
  await noClip('the map');
  await noSideScroll('the map');
  await shot('map', true);
  await click('.rs-card[data-card="Farm"]');
  if (phone) await click('[data-testid="rs-sheet"] [data-testid="rs-open"]'); // the sheet's Open
  else await click('.rs-card[data-card="Farm"]');
  await page.waitForSelector('[data-testid="rs-tree"][data-building="Farm"]');
  check(true, 'a map card pressed twice (on a phone: its sheet\'s Open) opens its building\'s tree');
  check((await page.locator('[data-row="gold"] .rs-node').count()) > 0, 'the Farm\'s tree has its gold row');
  await noTier('the Farm');

  // 7. the Prestige gauge opens the upkeep drawer with its switches
  await click('[data-testid="rs-prestige"]');
  await page.waitForSelector('[data-testid="rs-upkeep"]');
  check((await page.locator('[data-testid="rs-upkeep"] li button:has-text("Switch off")').count()) > 0, 'the upkeep drawer lists the holdings with Switch off');
  await shot('upkeep');
  await page.keyboard.press('Escape');

  // 8. another building from the rail; the Mess Hall's step pictures
  await openBuilding('Mess Hall');
  check((await page.locator('[data-testid="rs-tree"] .rs-node.lg img').count()) >= 3, 'the Mess Hall\'s steps show their pictures');
  await noClip('the Mess Hall');
  await noSideScroll('the Mess Hall');
  await shot('messhall', true);

  // 9. the tree's ⋯ opens the building card; its "Upgrades on Research" opens Research on that building again
  await click('[data-testid="rs-card"] button');
  await page.waitForSelector('[data-testid="card-upgrades"]');
  check((await page.locator('.unode, .rnode, .utree').count()) === 0, 'the building card has no upgrade list');
  await click('[data-testid="card-upgrades"] button'); // 🌳 Upgrades
  await page.waitForSelector('[data-testid="rs-tree"][data-building="Mess Hall"]');
  check(true, 'the 🌳 Upgrades button on the Mess Hall\'s card opens Research on the Mess Hall');
  await click('.shead button:has-text("Back")');
  await page.waitForSelector('.tile');
  const dorm = page.locator('[data-door="dorm"]');
  if (await dorm.count()) {
    await dorm.first().click();
    await page.waitForSelector('[data-testid="room-next"]');
    await click('[data-testid="room-next"] button:has-text("Upgrades on Research")');
    await page.waitForSelector('[data-testid="rs-tree"][data-building="Dormitory"]');
    check(true, 'the Dormitory tile opens Research on the Dormitory');
  }
  await ctx.close();
}

await browser.close();
if (errors.length) console.log('console errors:', errors);
console.log(fails.length || errors.length ? `${fails.length} check(s) failed` : 'all checks passed');
process.exit(fails.length || errors.length ? 1 : 0);
