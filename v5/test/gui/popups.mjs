// GUI check, D-0593 reward popups and D-0601 the merc switcher: loads the saves `npx tsx test/gui/popups-save.ts <dir>` writes
// (and pull-save.ts's pull-unknowns.json for the Market's ticket cards, D-0602) and screenshots each at 1366 and 400 px.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port 5194 --strictPort &   (then)   node test/gui/popups.mjs --dir <dir> [--out <dir>] [--url http://localhost:5194/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', 'http://localhost:5194/'), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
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
page.setDefaultTimeout(20000);
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const shot = async name => { const f = join(OUT, `${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const load = async (file, w, h) => {
  await page.setViewportSize({ width: w, height: h });
  await page.goto(URL);
  await page.evaluate(s => { localStorage.setItem('airaider.v5.save', s); localStorage.removeItem('airaider.v5.popSeen'); }, readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
};
const settle = () => page.waitForTimeout(1300); // the pop-in and the burst

for (const [w, h, tag] of [[1366, 900, 'desk'], [400, 800, 'phone']]) {
  await load('popups-report.json', w, h);
  const rung = page.locator('[data-testid="rung-popup"]');
  await rung.waitFor();
  await settle();
  check(/Prestige 84 reached/.test(await rung.innerText()), 'the first popup is the small rung 84');
  await shot(`rung-small-${tag}`);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => /Prestige 98 reached/.test(document.querySelector('[data-testid="rung-popup"]')?.textContent ?? ''));
  await settle();
  check(await page.locator('.rwp.loud').count() === 1, 'the prize rung 98 is the loud one');
  await shot(`rung-prize-${tag}`);
  await page.locator('[data-testid="rung-popup-ok"]').click();
  const lv = page.locator('[data-testid="levelup-popup"]');
  await lv.waitFor();
  await settle();
  check(await lv.locator('[data-testid="levelup-unit"]').count() === 2, 'one level-up popup with two cards');
  await shot(`levelup-${tag}`);
  const box = await lv.boundingBox();
  check(box && box.height <= h && box.y >= 0, `the level-up popup fits the screen (${box && Math.round(box.height)} of ${h})`);
  await page.locator('.rwp-backdrop').click({ position: { x: 5, y: 5 } });
  await lv.waitFor({ state: 'detached' });
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForSelector('[data-testid="result-tiles"]');
  await page.waitForTimeout(600);
  check(await page.locator('.rwp').count() === 0, 'a reload does not replay the popups');
}

await load('popups-ticket.json', 1366, 900);
await page.locator('[data-testid="rung-popup"]').waitFor();
await settle();
await shot('rung-ticket-desk');

for (const [w, h, tag] of [[1366, 900, 'desk'], [400, 800, 'phone']]) {
  await load('popups-merc.json', w, h);
  const sw = page.locator('[data-testid="merc-switch"]');
  await sw.waitFor();
  await page.waitForTimeout(400);
  await shot(`switch-${tag}`);
  const before = await page.locator('.k-stitle').first().innerText();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(b => document.querySelector('.k-stitle')?.textContent !== b, before);
  check(true, 'ArrowRight switches to the next merc');
  await page.locator('[data-testid="merc-switch-face"]').first().locator('.k-pc').click();
  await page.waitForTimeout(300);
  check((await page.locator('[data-testid="merc-switch-face"].on').getAttribute('data-unit')) === (await page.locator('[data-testid="merc-switch-face"]').first().getAttribute('data-unit')), 'a face press switches to that merc');
  await page.locator('button:has-text("← Back")').first().click();
  await page.waitForSelector('[data-testid="hold"]');
  check(true, 'back returns to the base');
}

if (existsSync(join(DIR, 'pull-unknowns.json'))) {
  for (const [w, h, tag] of [[1366, 900, 'desk'], [400, 800, 'phone']]) {
    await load('pull-unknowns.json', w, h);
    await page.waitForSelector('[data-testid="hold"]');
    await page.locator('.hroom[data-door="market"]').first().dispatchEvent('click'); await page.locator('[data-testid="room-open"]').click();
    await page.waitForSelector('[data-testid="market-pull"]');
    const t = page.locator('[data-testid="ware-ticket"]').first();
    await t.scrollIntoViewIfNeeded();
    check(await page.locator('[data-testid="ticket-lv"]').count() > 0, 'the Market ticket cards show Lv');
    await shot(`market-ticket-${tag}`);
    const lvb = await page.locator('[data-testid="ticket-lv"]').first().boundingBox(), card = await page.locator('.mk-back.md').first().boundingBox();
    check(lvb && card && lvb.y + lvb.height <= card.y + card.height + 0.5 && lvb.x >= card.x - 0.5 && lvb.x + lvb.width <= card.x + card.width + 0.5, `the Lv label sits inside its card (${JSON.stringify(lvb)} in ${JSON.stringify(card)})`);
  }
}

await browser.close();
for (const e of errors) console.log(`console error: ${e}`);
if (errors.length || fails.length) process.exit(1);
console.log('popups: ok');
