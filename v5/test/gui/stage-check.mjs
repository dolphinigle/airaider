// GUI check of the quest stage with a full squad (up to 3 mercs) at one viewport: from test/gui/art-v2-save.ts's game, the squad filled
// to its cap, a quest sent, and the stage shot every 350 ms through the walk-in and the first fight, plus the merc frame boxes measured
// (every merc's feet on the ground line, no sprite blank). The AI stays off (the proxy is blocked).
//   node test/gui/stage-check.mjs --url http://localhost:$AIRAIDER_TEST_PORT/ --save DIR/art-v2.json --out DIR --w 1366 --h 900
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), OUT = resolve(arg('--out', '.')), W = +arg('--w', 1366), H = +arg('--h', 900);
mkdirSync(OUT, { recursive: true });
const saveText = readFileSync(arg('--save'), 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const click = sel => page.locator(sel).first().click();
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), saveText);
await page.reload();
await click('button:has-text("Continue")'); await page.waitForSelector('[data-testid="hold"]');
await click('[data-door="board"]'); await page.waitForSelector('[data-testid="poster"]');
if (await page.locator('[data-testid="squad-fill"]').count() === 0 && await page.locator('button[data-testid="poster"]').count()) await click('button[data-testid="poster"]');
for (let k = 0; k < 6; k++) { // fill the squad: add tiles until the count stops growing
  const n0 = await page.locator('.qb-tile.on').count();
  const off = page.locator('.qb-tile:not(.on) .k-pc');
  if (!(await off.count()) || /the squad is full/.test(await off.first().getAttribute('data-tip') ?? '')) break;
  await off.first().click(); await page.waitForTimeout(150);
  if ((await page.locator('.qb-tile.on').count()) <= n0) break;
}
await page.screenshot({ path: join(OUT, 'squad.png') });
await click('[data-testid="squad-send"]'); await page.waitForSelector('[data-testid="hold"]');
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
await page.waitForSelector('.qstage .actor', { timeout: 30000 });
const stage = page.locator('.qstage');
const report = [];
for (let i = 0; i < 40; i++) {
  await page.waitForTimeout(350);
  const r = await page.evaluate(() => {
    const st = document.querySelector('.qstage').getBoundingClientRect();
    return [...document.querySelectorAll('.qstage .actor.merc')].map(a => {
      const img = [...a.querySelectorAll('.spr img')].find(x => x.style.visibility !== 'hidden');
      const b = img?.getBoundingClientRect(), sp = a.querySelector('.spr')?.getBoundingClientRect();
      return { pose: [...a.classList].find(c => c.startsWith('pose-')), src: img?.getAttribute('src')?.split('/').slice(-2).join('/'), loaded: !!img && img.complete && img.naturalWidth > 0,
        boxBottom: sp ? Math.round(st.bottom - sp.bottom) : null, imgL: b ? Math.round(b.left - st.left) : null, sprL: sp ? Math.round(sp.left - st.left) : null, sprW: sp ? Math.round(sp.width) : null };
    });
  });
  report.push(r);
  if (i % 3 === 0 || r.some(x => !x.loaded) || r.some(x => x.pose === 'pose-attack' || x.pose === 'pose-hurt')) await stage.screenshot({ path: join(OUT, `stage-${String(i).padStart(2, '0')}.png`) });
}
writeFileSync(join(OUT, 'stage.json'), JSON.stringify(report, null, 1));
const blank = report.flat().filter(x => !x.loaded);
console.log(`${W}x${H}: ${report.length} samples, ${report[0].length} mercs, blank frames: ${blank.length}`, blank.slice(0, 5));
if (errors.length) console.error('console errors:\n' + errors.join('\n'));
await browser.close();
