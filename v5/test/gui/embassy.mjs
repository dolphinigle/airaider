// GUI check, the Embassy page (the designer: "embassy shoudl also tell about the decays", "embassy ui in general should be completely
// reworked so the benefits, tiers, decay, everything is noted"; Mock C, Embassy Floor): loads the save `npx tsx test/gui/embassy-save.ts
// <file>` writes and shoots the Embassy's page at 1366x900: its tiles, one row per faction (favour, this week's net with the decay, the
// step and the next), a picked faction's step ladder, the danger lines and its lanes. A row pressed picks that faction.
//   AI_PROXY_PORT=1 npx vite --port 5198 --strictPort &   (then)   node test/gui/embassy.mjs --save <file> [--out <dir>] [--url http://localhost:5198/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', 'embassy.json'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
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
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const shot = async (name, full) => { const f = join(OUT, `embassy-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(500);
for (let i = 0; i < 6; i++) {
  if (await page.locator('.k-modal-layer').count()) await page.locator('.k-modal-layer button:has-text("×")').first().click();
  else if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  else break;
  await page.waitForTimeout(300);
}
await page.waitForSelector('[data-testid="building-card"]');
await page.waitForTimeout(400);
await shot('top', false);
await shot('full', true);
const rows = page.locator('[data-testid="embassy-row"]');
check((await rows.count()) === 9, `one row per faction (${await rows.count()})`);
if (await rows.count()) {
  check(/decay/i.test(await page.locator('[data-testid="embassy-floor"]').innerText()), 'the decay is written on the page');
  await rows.nth(4).click();
  await page.waitForTimeout(250);
  check((await page.locator('[data-testid="embassy-row"].sel').getAttribute('data-faction')) === (await rows.nth(4).getAttribute('data-faction')), 'a row pressed picks its faction');
  check((await page.locator('[data-testid="embassy-step"]').count()) === 8, 'the picked faction\'s ladder has its 8 steps');
  const floor = page.locator('[data-testid="embassy-floor"]');
  await floor.scrollIntoViewIfNeeded();
  await floor.screenshot({ path: join(OUT, 'embassy-floor.png') });
  console.log(join(OUT, 'embassy-floor.png'));
}
await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
