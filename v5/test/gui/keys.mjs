// GUI check, D-0603 key events, D-0605 the met timer, D-0609 the splash zoom: loads the saves `npx tsx test/gui/keys-save.ts <dir>`
// writes and screenshots each at 1366 and 400 px.
//   AI_PROXY_PORT=5198 npx vite --port 5192 --strictPort &   (then)   node test/gui/keys.mjs --dir <dir> [--out <dir>] [--url http://localhost:5192/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', 'http://localhost:5192/'), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.setDefaultTimeout(30000);
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const shot = async name => { const f = join(OUT, `${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const load = async (file, w, h) => {
  await page.setViewportSize({ width: w, height: h });
  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); localStorage.removeItem('airaider.v5.keySeen'); localStorage.removeItem('airaider.v5.banner'); }, readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
};

// D-0603: the Inn's key event: its popup first, then the week's card, then the board's banner with it
for (const [w, h, tag] of [[1366, 900, 'desk'], [400, 800, 'phone']]) {
  await load('keys-inn.json', w, h);
  const pop = page.locator('[data-testid="key-popup"]');
  await pop.waitFor();
  await page.waitForTimeout(1300);
  check(/The Inn Opens/.test(await pop.innerText()), 'the key popup names The Inn Opens');
  check(await page.locator('[data-testid="event-intro"]').count() === 0, 'the week card waits for the key popup');
  await shot(`key-inn-popup-${tag}`);
  const label = await page.locator('[data-testid="key-popup-ok"]').innerText();
  console.log('button:', label);
  await page.keyboard.press('Escape');
  await pop.waitFor({ state: 'detached' });
  const intro = page.locator('[data-testid="event-intro"]');
  await intro.waitFor();
  check(!/The Inn Opens/.test(await intro.innerText()), 'the week card lists the other events only');
  await page.locator('[data-testid="event-intro-go"]').click();
  await page.waitForSelector('[data-testid="event-banner"]');
  check(/The Inn Opens/.test(await page.locator('[data-testid="event-banner"]').innerText()), 'the banner shows The Inn Opens');
  await shot(`key-inn-banner-${tag}`);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForTimeout(800);
  check(await page.locator('[data-testid="key-popup"]').count() === 0, 'a reload does not replay the key popup');
}

// D-0603: Market Day on the base: its button goes to the Market
await load('keys-market.json', 1366, 900);
await page.locator('[data-testid="key-popup"]').waitFor();
await page.waitForTimeout(1300);
await shot('key-market-popup-desk');
const mlabel = await page.locator('[data-testid="key-popup-ok"]').innerText();
console.log('button:', mlabel);
check(/Market/.test(mlabel), 'the button is To the Market');
await page.locator('[data-testid="key-popup-ok"]').click();
await page.waitForFunction(() => /market/i.test(document.querySelector('.k-stitle')?.textContent ?? ''));
check(true, 'the Go leads to the Market');
await page.waitForTimeout(600);
await shot('key-market-after-desk');

// D-0605: the timer chips on the just-met cards
for (const [w, h, tag] of [[1366, 900, 'desk'], [400, 800, 'phone']]) {
  await load('keys-met.json', w, h);
  await page.waitForSelector('[data-testid="met-card"]');
  const t = await page.locator('[data-testid="met-timer"]').allInnerTexts();
  console.log('timers:', t);
  check(t.some(x => /2 wk/.test(x)) && t.some(x => /leaves this week/.test(x)), 'one card shows 2 wk, one leaves this week');
  await page.locator('[data-testid="met-card"]').first().scrollIntoViewIfNeeded();
  await shot(`met-timer-${tag}`);
  await page.locator('[data-testid="met-card"]').nth(1).scrollIntoViewIfNeeded();
  await shot(`met-timer-last-${tag}`);
  // the just-met card's splash zooms too
  await page.locator('[data-testid="met-card"] .splash.zoomable').first().click();
  await page.locator('[data-testid="splash-zoom"]').waitFor();
  check(true, 'the met card splash opens the zoom');
  await page.keyboard.press('Escape');
  await page.locator('[data-testid="splash-zoom"]').waitFor({ state: 'detached' });
}

// D-0609: the merc card's splash zoom
for (const [w, h, tag] of [[1366, 900, 'desk'], [400, 800, 'phone']]) {
  await load('keys-merc.json', w, h);
  const sp = page.locator('.mc-splash .splash.zoomable');
  await sp.waitFor();
  await sp.click();
  const z = page.locator('[data-testid="splash-zoom"]');
  await z.waitFor();
  await page.waitForTimeout(500);
  const img = await page.evaluate(() => { const i = document.querySelector('.sz-art img'); return i ? { w: i.clientWidth, h: i.clientHeight, nw: i.naturalWidth, nh: i.naturalHeight } : null; });
  console.log('zoom img', JSON.stringify(img));
  check(img && img.h <= img.nh + 0.5 && img.w <= img.nw + 0.5, 'the art is never upscaled');
  check(img && Math.abs(img.w / img.h - img.nw / img.nh) < 0.02, 'the art keeps its shape (not cropped)');
  check(await z.locator('[data-testid="inspect"]').count() === 1, 'the unit card is in the zoom');
  check(await page.locator('.mc-strip').count() === 0, 'the zoom click did not toggle the poses strip');
  await shot(`zoom-${tag}`);
  if (tag === 'phone') { await z.evaluate(e => { e.scrollTop = e.scrollHeight; }); await page.waitForTimeout(200); await shot(`zoom-${tag}-scrolled`); }
  await page.locator('.sz-backdrop').click({ position: { x: 3, y: 3 }, force: true });
  await z.waitFor({ state: 'detached' });
  check(true, 'the backdrop closes it');
}

await browser.close();
for (const e of errors) console.log(`console error: ${e}`);
if (errors.length || fails.length) process.exit(1);
console.log('keys: ok');
