// GUI check, D-1157 (D-1103 point 643): "Buy & upgrade (N g)" beside a buy short only of goods the stall sells. The save from
// `npx tsx test/gui/buy-up-save.ts <dir>` (the Library and the Market standing, no wood, stone or clay, a build researched). Research:
// the Work Yard's Tier 2 is short, its side panel shows the reasons and the Buy & upgrade button (its tip the goods and their price);
// a press buys the goods and the step, the gold falls by both. The Work Yard's card: its short place buy has the button too. The Base's
// Build palette: the short build has Buy & build, which asks for a plot and builds there.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/buy-up.mjs --dir <dir> [--out <dir>] [--url http://localhost:5199/]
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
const SAVE = readFileSync(join(DIR, 'buy-up.json'), 'utf8');
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async name => { const f = join(OUT, `buyup-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save')));
const load = async () => {
  await page.goto(URL);
  await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.research'); }, SAVE);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForSelector('[data-testid="paper"], .tile');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('.tile');
  const begin = page.locator('.k-modal-layer button:has-text("Begin")');
  if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); await page.waitForTimeout(300); }
};

// 1. the Work Yard's own screen (D-1192): its second step, short of wood and stone (both on the stall)
await load();
await page.locator('[data-testid="plot"]').first().click(); // D-1192: the build menu, then the Work Yard's own screen
await page.locator('[data-testid="built-Work Yard"]').first().click(); await page.locator('[data-testid="bm-open"]').click();
await page.waitForSelector('[data-testid="rs-tree"][data-building="Work Yard"]');
await page.locator('[data-testid="rs-tree"] [data-node="t2"]').first().click();
const side = page.locator('[data-testid="rs-side"]');
const btn = side.locator('[data-testid="topup"] button');
check((await side.locator('[data-testid="rs-why"]').count()) === 1, 'the short step still lists what it is short of');
check((await btn.count()) === 1, 'the side panel shows Buy & upgrade');
const label = (await btn.count()) ? await btn.innerText() : '';
check(/^Buy & upgrade \(\d+ g\)$/.test(label.trim()), `its label names the stall's gold ("${label.trim()}")`);
await btn.hover(); await page.waitForTimeout(400);
await shot('research-side');
const before = await save(), gold = Number(label.match(/\((\d+) g\)/)?.[1] ?? NaN);
await btn.click(); await page.waitForTimeout(300);
const after = await save();
check(after.base.buildings['Work Yard'].tier === 2, 'a press buys the step (the Work Yard at Tier 2)');
check(before.gold - after.gold === gold + 26, `the gold falls by the stall's ${gold} g and the step's 26 g (${before.gold} → ${after.gold})`);
check(Math.abs(after.stock.stone ?? 0) < 1e-6 && Math.abs(after.stock.wood ?? 0) < 1e-6, 'exactly the shortfall was bought: no stone or wood left over');
await shot('research-bought');

// 2. the Work Yard's card: its short place buy (a Laborer place, short of clay) has the button too
await page.locator('.shead button:has-text("Back"), .shead button:has-text("←")').first().click();
await page.waitForSelector('.tile');
{ const pic = page.locator('.tile:has-text("Work Yard") button.pic').first(), pb = await pic.boundingBox(); await pic.click({ position: { x: pb.width - 10, y: pb.height / 2 } }); }
await page.waitForSelector('[data-testid="building-card"]');
const pbtn = page.locator('[data-testid="place-buy"] [data-testid="topup"] button');
check((await pbtn.count()) >= 1, 'the card\'s short place buy shows Buy & upgrade');
if (await pbtn.count()) {
  await pbtn.first().scrollIntoViewIfNeeded();
  await shot('card');
  const g0 = (await save()).gold, slots0 = (await save()).base.buildings['Work Yard'].jobs[0].slots;
  await pbtn.first().click(); await page.waitForTimeout(300);
  const s1 = await save();
  check(s1.base.buildings['Work Yard'].jobs[0].slots === slots0 + 1 && s1.gold < g0, `a press buys the place (${slots0} → ${s1.base.buildings['Work Yard'].jobs[0].slots} places, gold ${g0} → ${s1.gold})`);
}

// 3. the Base's build menu (D-1192): the researched build short of stall goods has Buy & build; it asks for a plot, then builds there
await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('.tile');
const built0 = Object.keys((await save()).base.buildings).length;
await page.locator('[data-testid="plot"]').click();
await page.locator('[data-testid="build"] .bt-node[data-state="short"]').first().click(); // D-1103 point 797: pick the short node in the tree
const bb = page.locator('[data-testid="build-picked"] .topup-btn'); // D-1192: its bar's 🛒 Buy & build
check((await bb.count()) === 1, 'the build menu shows Buy & build for the short build');
if (await bb.count()) {
  await shot('palette');
  await bb.first().click(); await page.waitForTimeout(200);
  check((await page.locator('[data-testid="placing"]').count()) === 1, 'Buy & build asks for a plot');
  await page.locator('[data-testid="map"] [data-testid="empty-plot"]').first().click(); await page.waitForTimeout(300);
  check(Object.keys((await save()).base.buildings).length === built0 + 1, 'the plot pressed buys the goods and builds');
  await shot('built');
}

check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(fails.length ? 1 : 0);
