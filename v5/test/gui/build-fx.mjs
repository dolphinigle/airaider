// GUI check, FT-057 (D-1190): construction is animated. The save from `npx tsx test/gui/build-fx-save.ts <dir>`. On the hold, the build
// menu's Library is built: its room plays the construction (data-phase build: scaffold, dust, hammer), then the
// celebration (party: "Built!"), then nothing. A tier step bought on Research plays "Tier 2" when the hold shows the room again. With
// reduced motion the room has only the calm highlight. (The sounds are not checked here: the headless page has no audio.)
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/build-fx.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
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
const SAVE = readFileSync(join(DIR, 'build-fx.json'), 'utf8');
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
let n = 0;

async function open(reduced) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.research'); }, SAVE);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
  if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  await page.waitForSelector('[data-testid="hold"]');
  const begin = page.locator('.k-modal-layer button:has-text("Begin")');
  if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); await page.waitForTimeout(300); }
  return { ctx, page };
}
const shot = async (page, name) => { const f = join(OUT, `buildfx-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const phase = (page, b) => page.locator(`.hlab[data-building="${b}"] [data-testid="raise-fx"]`).first().getAttribute('data-phase', { timeout: 500 }).catch(() => null);

// 1. build the Library from the build menu (it takes the first open slot)
{
  const { ctx, page } = await open(false);
  await page.locator('[data-testid="build-open"]').click();
  await page.locator('[data-testid="build-Library"]').first().click(); await page.locator('[data-testid="build-picked"] .bm-btn').click();
  await page.waitForSelector('.hroom[data-building="Library"]');
  await page.waitForTimeout(250);
  check(await phase(page, 'Library') === 'build', 'a fresh build plays the construction first');
  check(await page.locator('.hroom[data-building="Library"].raise-build').count() === 1, 'the tile shakes under scaffold (raise-build)');
  { const bb = await page.locator('.hroom[data-building="Library"]').boundingBox(); // a clip of the page: an element shot waits for the shake to stop
    await page.screenshot({ path: join(OUT, `buildfx-${String(++n).padStart(2, '0')}-construct.png`), clip: { x: bb.x - 8, y: bb.y - 8, width: bb.width + 16, height: bb.height + 16 } }); }
  const party = await page.waitForSelector('.hlab[data-building="Library"] [data-testid="raise-fx"][data-phase="party"]', { timeout: 2000 }).then(() => true, () => false);
  check(party, 'then the celebration');
  check((await page.locator('.hlab[data-building="Library"] .braise-tag').innerText().catch(() => '')).trim() === 'Built!', 'its tag says Built!');
  await page.waitForTimeout(150);
  await shot(page, 'celebrate');
  await page.waitForTimeout(1600);
  check(await page.locator('.hlab[data-building="Library"] [data-testid="raise-fx"]').count() === 0, 'then it is gone');

  // 2. a tier step bought on the Library's own screen (D-1192) plays when the grid shows the tile again
  await page.locator('[data-testid="build-open"]').first().click(); // D-1192: the build menu, then the Library's own screen
  await page.locator('[data-testid="built-Library"]').first().click(); await page.locator('[data-testid="bm-open"]').click();
  await page.waitForSelector('[data-testid="rs-tree"][data-building="Library"]');
  await page.locator('[data-testid="rs-tree"] [data-node="t2"]').first().click();
  const buy = page.locator('[data-testid="rs-side"] .rs-buy').first();
  check(await buy.count() === 1, 'its screen offers the Library\'s second step');
  if (await buy.count()) {
    await buy.click(); await page.waitForTimeout(200);
    const tier = await page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')).base.buildings.Library.tier);
    check(tier === 2, 'the step is bought (Library at Tier 2)');
    await page.locator('.shead button:has-text("Back"), .shead button:has-text("←")').first().click();
    await page.waitForSelector('.hroom[data-building="Library"]');
    await page.waitForTimeout(150);
    check(await phase(page, 'Library') === 'build', 'back on the base, the tile plays the construction');
    await page.waitForTimeout(1100);
    check((await page.locator('.hlab[data-building="Library"] .braise-tag').innerText().catch(() => '')).trim() === 'Tier 2', 'its tag says Tier 2');
    await page.locator('.hroom[data-building="Library"]').scrollIntoViewIfNeeded();
    await shot(page, 'tier');
    await page.waitForTimeout(1500);
    await page.locator('[data-testid="build-open"]').first().click();
    await page.locator('[data-testid="built-Library"]').first().click(); await page.locator('[data-testid="bm-open"]').click();
    await page.waitForSelector('.research');
    await page.locator('.shead button:has-text("Back"), .shead button:has-text("←")').first().click();
    await page.waitForSelector('.hroom[data-building="Library"]');
    await page.waitForTimeout(150);
    check(await page.locator('.hlab[data-building="Library"] [data-testid="raise-fx"]').count() === 0, 'it plays once: a later visit shows nothing');
  }
  await ctx.close();
}

// 3. reduced motion: the calm highlight only
{
  const { ctx, page } = await open(true);
  await page.locator('[data-testid="build-open"]').click();
  await page.locator('[data-testid="build-Library"]').first().click(); await page.locator('[data-testid="build-picked"] .bm-btn').click();
  await page.waitForSelector('.hroom[data-building="Library"]');
  await page.waitForTimeout(250);
  check(await phase(page, 'Library') === 'calm', 'reduced motion: the calm highlight');
  check(await page.locator('.hlab[data-building="Library"] .braise-scaf, .hlab[data-building="Library"] .braise-ham').count() === 0, 'no scaffold or hammer');
  await shot(page, 'calm');
  await ctx.close();
}

await browser.close();
check(errors.length === 0, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
process.exit(fails.length ? 1 : 0);
