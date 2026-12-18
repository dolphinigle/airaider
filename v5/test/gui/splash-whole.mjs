// GUI check: a generated full illustration shows whole on the unit cards (D-1103 point 1599's splashes; their shapes vary round 3:4, so a
// panel that filled with `cover` cut heads and feet). One drawn picture stands in (an opaque 710 x 1020 PNG, the tallest seen): nothing is
// read from the gen folder. The card screen and the popup at four window sizes; the small card and the met card by their own classes.
//   AI_PROXY_PORT=3299 npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/splash-whole.mjs [--url ...]
// Every /ai/ call is aborted and the AI mode is off. Exits 1 on a cut picture or a page error.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'test', 'screens', 'splash-whole');
mkdirSync(OUT, { recursive: true });
execFileSync('npx', ['tsx', 'test/gui/unit-art-save.ts', join(OUT, 'save.json')], { cwd: ROOT, stdio: 'pipe' });
const { save, merc } = JSON.parse(readFileSync(join(OUT, 'save.json'), 'utf8'));
save.roster.mercs.find(m => m.id === merc.id).artSet = { base: 'img/gen/test-tall/u', drawnCm: 190, week: 0, splashOnly: true, checks: { ok: true, flags: [] }, costUsd: 0 };

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const draw = await ctx.newPage();
const png = Buffer.from((await draw.evaluate(() => {
  const c = document.createElement('canvas'); c.width = 710; c.height = 1020;
  const g = c.getContext('2d'); g.fillStyle = '#c22'; g.fillRect(0, 0, 710, 1020); g.fillStyle = '#2a6'; g.fillRect(20, 20, 670, 980);
  return c.toDataURL('image/png');
})).split(',')[1], 'base64');
await draw.close();
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.route('**/img/gen/test-tall/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: png }));
await ctx.addInitScript(() => { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); });
ctx.setDefaultTimeout(90000); // a cold Vite on a busy machine
const page = await ctx.newPage(), errors = [], fails = [];
page.on('pageerror', e => errors.push(String(e)));

/** The share of the picture's height and width that shows inside its panel. */
const shown = sel => page.locator(sel).first().evaluate(p => {
  const i = p.querySelector('img'), b = i.getBoundingClientRect(), q = p.getBoundingClientRect(), fit = getComputedStyle(i).objectFit;
  const k = (fit === 'cover' ? Math.max : Math.min)(b.width / i.naturalWidth, b.height / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k;
  const x = b.left + (b.width - w) / 2, y = b.top + (b.height - h) / 2;
  const part = (a, l, c, d) => Math.max(0, Math.min(a + l, c + d) - Math.max(a, c)) / l;
  return { full: i.hasAttribute('data-full'), tall: +part(y, h, q.top, q.height).toFixed(3), wide: +part(x, w, q.left, q.width).toFixed(3), panel: [Math.round(q.width), Math.round(q.height)], pic: [Math.round(w), Math.round(h)] };
});
const check = (r, what) => { const ok = r.full && r.tall >= .99 && r.wide >= .99; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${JSON.stringify(r)}`); if (!ok) fails.push(what); };
const SIZES = [[1920, 1080], [1366, 768], [1280, 600], [420, 800]];
const sizes = async (sel, what) => { for (const [width, height] of SIZES) { await page.setViewportSize({ width, height }); check(await shown(sel), `${what} at ${width} x ${height}`); } await page.setViewportSize({ width: 1920, height: 1080 }); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), JSON.stringify(save));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="hold"], button:has-text("← Back")');
if (!(await page.locator('[data-testid="hold"]').count())) await page.locator('button:has-text("← Back")').first().click();
await page.locator('[data-door="roster"]').first().click();
await page.locator(`[data-testid="roster-card"]:has-text("${merc.name}") .k-pc.press`).first().click();
await page.waitForSelector('.unitpop .mc-splashimg img[data-full]');
await sizes('.unitpop .mc-splashimg', 'the popup');
await page.screenshot({ path: join(OUT, 'popup.png') });
// the small card (a captive, a Stranger) and the met card: the same Splash under their classes
for (const [cls, w] of [['mi-art', 340], ['un-splash', 180]]) {
  await page.evaluate(([c, width]) => {
    const d = document.createElement('div'), e = document.querySelector('.unitpop .mc-splashimg').cloneNode(true);
    d.id = `t-${c}`; d.style.cssText = `position:fixed;left:0;top:0;width:${width}px`; e.className = `${c} splash`; d.append(e); document.body.append(d);
  }, [cls, w]);
  await page.waitForFunction(c => document.querySelector(`#t-${c} img`).complete, cls);
  check(await shown(`#t-${cls} .${cls}`), `.${cls}`);
}
await page.locator('[data-testid="unit-popup"] [data-testid="inspect-open"]').first().click();
await page.waitForSelector('.mscreen .mc-splashimg img[data-full]');
await sizes('.mscreen .mc-splashimg', 'the card screen');
await page.screenshot({ path: join(OUT, 'card.png') });
await browser.close();
if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: the whole picture shows everywhere');
