// GUI check, the build menu and a building's own upgrade screen (docs/design/research-screen.md; D-1192, FT-056): a real base (seed 3
// played by the auto-player; `npx tsx test/gui/research-save.ts <dir> [--weeks 30]` writes it). At 1280 x 900 (the game's window)
// and 1024 x 768: the hold's New building button opens the build menu ("which building do you want to build?", a tree from the centre, D-1103 point 797), which fits without a scroll, its nodes apart; a node's
// face opens that building's own screen greyed with Build first; a built building's screen (the one with the most nodes) fits one view;
// picking a node fills the side panel with the engine's before and after; a buy flips it; no "Tier", no sideways scroll.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/research.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a check that failed.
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
const SAVE = readFileSync(join(DIR, 'research-late.json'), 'utf8');
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

for (const [width, height] of [[1280, 900], [1024, 768]]) {
  const gate = width === 1280; // the game's window: every screen fits one view (ui-language.md section 11 rule 8); a smaller window is reported, not failed (the prototype may scroll)
  const fitCheck = (ok, what) => (gate ? check(ok, what) : console.log(`${ok ? 'ok' : 'info'}: ${what}`));
  console.log(`--- ${width} x ${height}`);
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  let n = 0;
  const shot = async name => { const f = join(OUT, `ft056-${width}-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); };
  const click = sel => page.locator(sel).first().click();
  const noSideScroll = async what => fitCheck(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${what}: no sideways page scroll`); // the shell itself is wider than 1024 (the Base too)
  /** the page fits the window: nothing to scroll down to */
  const fits = async what => { const h = await page.evaluate(() => [document.documentElement.scrollHeight, window.innerHeight]); fitCheck(h[0] <= h[1] + 1, `${what}: fits one view (${h[0]} of ${h[1]} px)`); };
  const noTier = async what => check(!/\bTier\b|\bT[1-4]\b|\bseed\b|no ◆|\bWP\b|Effectiveness/.test(await page.locator('.research').innerText()), `${what}: no "Tier", "seed", "no ◆", "WP" or an Effectiveness node`);

  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); }, SAVE);
  await page.reload();
  await click('button:has-text("Continue")');
  await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('[data-testid="hold"]');
  await page.waitForTimeout(1200); // the week's events modal opens a moment after the Base
  const begin = page.locator('.k-modal-layer button:has-text("Begin")');
  if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); await page.waitForTimeout(300); }
  if (await page.locator('[data-testid="paper"]').count()) { await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('[data-testid="hold"]'); }
  check((await page.locator('[data-door="research"]').count()) === 0, 'no Research door on the Base (D-1192: the build menu replaces it)');

  // 1. the build menu
  await click('[data-testid="build-open"]');
  await page.waitForSelector('[data-testid="build-tree"]');
  const lanes = await page.locator('[data-testid="build"] .bt-sector').count();
  check(lanes === 6, `the build tree has its six sectors, each named (${lanes})`); // D-1103 point 797
  check((await page.locator('[data-testid="build"] .bt-lines line').count()) >= 40, 'a line joins each building to the one it needs');
  const cards = await page.locator('[data-testid="build"] .bt-node[data-testid^="build-"]').count();
  check(cards > 0, `it lists the buildings to build (${cards})`);
  const modal = await page.evaluate(() => { const b = document.querySelector('[data-testid="build"] .k-obody'); return b ? [b.scrollHeight, b.clientHeight] : [0, 0]; });
  fitCheck(modal[0] <= modal[1] + 1, `the build menu fits without a scroll (${modal[0]} of ${modal[1]} px)`);
  /** nodes overlap nowhere: each pair of node boxes (picture and name) apart */
  const over = await page.evaluate(() => { const r = [...document.querySelectorAll('.btree .bt-node')].map(e => [e.getAttribute('data-testid'), e.getBoundingClientRect()]); const hit = [];
    for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i][1], b = r[j][1]; if (a.left < b.right - 4 && b.left < a.right - 4 && a.top < b.bottom - 4 && b.top < a.bottom - 4) hit.push(`${r[i][0]}/${r[j][0]}`); } return hit; });
  fitCheck(!over.length, `no node lies over another (${over.slice(0, 4).join(', ')})`);
  await page.locator('[data-testid="build"] .bt-node[data-testid^="build-"]').first().click();
  const prestigeChip = await page.locator('[data-testid="build-picked"]').innerText();
  check(/◆|🪙/.test(prestigeChip), 'a picked node\'s bar shows its one price');
  check(await page.evaluate(() => { const m = document.querySelector('[data-testid="build"]'); return !!m && m.scrollWidth <= m.clientWidth + 1; }), 'the build menu: no sideways scroll inside it');
  await shot('build-menu');

  // 2. a card's face opens its own screen: greyed, Build first, its whole price on the button or its reasons
  const first = await page.locator('[data-testid="build"] .bt-node[data-testid^="build-"]').first().getAttribute('data-testid');
  const name = first.replace(/^build-/, '');
  await page.locator('[data-testid="bm-open"]').click();
  await page.waitForSelector(`[data-testid="rs-tree"][data-building="${name}"]`);
  check(true, `the ${name} card opens the ${name}'s own screen`);
  check((await page.locator('[data-testid="rs-tree"] .ub-step[data-node="build"]').count()) === 1, 'its first column holds Build');
  const side = await page.locator('[data-testid="rs-side"]').innerText();
  check(/Build/.test(side) && /◆/.test(side), `the side panel offers Build with its Prestige and its build (${side.split('\n').slice(0, 2).join(' / ')})`);
  await noTier('unbuilt'); await noSideScroll('unbuilt'); await fits('unbuilt');
  await shot(`unbuilt-${name.replace(/\W+/g, '')}`);
  await click('.shead button:has-text("Back"), .shead button:has-text("←")');
  await page.waitForSelector('[data-testid="hold"]');

  // 3. the built building with the most nodes: its board fits one view
  const big = await page.evaluate(() => [...document.querySelectorAll('.hroom[data-building]')].map(t => t.getAttribute('data-building')));
  await click('[data-testid="build-open"]');
  await page.waitForSelector('[data-testid="build-tree"]');
  let best = null, most = -1, buyable = null;
  for (const b of big) {
    const el = page.locator(`[data-testid="built-${b}"]`);
    if (!(await el.count())) continue;
    await el.first().click(); await page.locator('[data-testid="bm-open"]').click();
    await page.waitForSelector(`[data-testid="rs-tree"][data-building="${b}"]`);
    const k = await page.locator('[data-testid="rs-tree"] .ub-tile, [data-testid="rs-tree"] .ub-step').count();
    const h = await page.evaluate(() => [document.documentElement.scrollHeight, window.innerHeight]);
    if (h[0] > h[1] + 1) fitCheck(false, `${b}'s screen fits one view (${h[0]} of ${h[1]} px, ${k} nodes)`);
    if (k > most) { most = k; best = b; }
    if (!buyable && await page.locator('[data-testid="rs-tree"] [data-state="ready"]:not([data-node^="gold"])').count()) buyable = b;
    await click('.shead button:has-text("Back"), .shead button:has-text("←")');
    await page.waitForSelector('[data-testid="hold"]');
    await click('[data-testid="build-open"]');
    await page.waitForSelector('[data-testid="build-tree"]');
  }
  check(!!best, `a built building opens from the build menu (${best}, ${most} nodes)`);
  await page.locator(`[data-testid="built-${best}"]`).first().click(); await page.locator('[data-testid="bm-open"]').click();
  await page.waitForSelector(`[data-testid="rs-tree"][data-building="${best}"]`);
  await fits(`${best}`); await noTier(`${best}`); await noSideScroll(`${best}`);
  await shot(`built-${best.replace(/\W+/g, '')}`);
  // a building with a buy ready: pick it, buy it, it flips
  check(!!buyable, `a built building has a buy ready (${buyable})`);
  if (buyable && buyable !== best) {
    await click('.shead button:has-text("Back"), .shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]');
    await click('[data-testid="build-open"]'); await page.waitForSelector('[data-testid="build-tree"]');
    await page.locator(`[data-testid="built-${buyable}"]`).first().click(); await page.locator('[data-testid="bm-open"]').click(); await page.waitForSelector(`[data-testid="rs-tree"][data-building="${buyable}"]`);
  }
  const ready = page.locator('[data-testid="rs-tree"] [data-state="ready"]:not([data-node^="gold"])');
  if (await ready.count()) {
    const key = await ready.first().getAttribute('data-node');
    await ready.first().click();
    check((await page.locator('[data-testid="rs-side"] .rs-buy').count()) === 1, `picking ${key} offers its buy`);
    await page.locator('[data-testid="rs-side"] .rs-buy').first().click();
    await page.waitForTimeout(400);
    const now = await page.locator(`[data-testid="rs-tree"] [data-node="${key}"]`).first().getAttribute('data-state');
    check(now !== 'ready' || /gold|slot|room/.test(key), `the buy flips ${key} (${now})`);
    await shot(`bought-${buyable.replace(/\W+/g, '')}`);
  }
  await ctx.close();
}
await browser.close();
if (errors.length) console.log(`console errors:\n${errors.join('\n')}`);
console.log(fails.length || errors.length ? `${fails.length} failed, ${errors.length} console errors` : 'all ok');
process.exit(fails.length || errors.length ? 1 : 0);
