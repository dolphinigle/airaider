// GUI check, the Prestige ladder (the designer, 2026-11-20: "need a dedicated ui for prestige tiers", "and make it clear when you
// can get new manpower"): loads a save with some rungs paid (e.g. `npx tsx src/cli/main.ts auto --weeks 60` on seed 1), presses
// the top bar's manpower figure, expects the Prestige screen scrolled to the ladder with its summary line, the new-manpower line,
// manpower badges, the held marker and the next rung; opens the earlier rungs; reads the manpower figure's tip; shoots it at
// desktop and phone width (no sideways scroll).
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/ladder.mjs --save <path> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Fails (exit 1) on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save');
const OUT = arg('--out', join(dirname(fileURLToPath(import.meta.url)), '..', 'screens'));
mkdirSync(OUT, { recursive: true });
const state = JSON.parse(readFileSync(SAVE, 'utf8'));
state.phase = 'plan'; state.screen = { name: 'base' };
const save = JSON.stringify(state);
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `l${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const text = async sel => (await page.locator(sel).first().innerText()).trim();

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="manpower"]');
// a week's key event or banner modal may open first: begin the week / close it
for (let i = 0; i < 4 && await page.locator('.k-modal-layer').count(); i++) {
  const go = page.locator('.k-modal-layer button:has-text("Begin the week")');
  if (await go.count()) await go.first().click(); else if (await page.locator('.k-modal-layer .k-x').count()) await page.locator('.k-modal-layer .k-x').first().click(); else await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
}

const mtip = await page.locator('[data-testid="manpower"]').first().getAttribute('data-tip');
console.log('manpower tip:', JSON.stringify(mtip));
if (!/next \+[\d.]+ at ◆\d+ \(limit → [\d.]+\)/.test(mtip ?? '')) fails.push('the manpower tip does not name the next manpower rung');

await page.locator('[data-testid="manpower"]').first().click();
try { await page.waitForSelector('[data-testid="ladder"]', { timeout: 4000 }); } catch { fails.push('the manpower figure did not open the ladder'); }
await page.waitForTimeout(700);
const inView = await page.evaluate(() => { const r = document.querySelector('[data-testid="ladder"]').getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; });
if (!inView) fails.push('the ladder is not scrolled into view');
await shot('ladder-view', false);
const sum = await text('[data-testid="ladder-summary"]');
console.log('summary:', sum);
if (!/^Prestige held ◆[\d.]+ · next rung ◆\d+ \([\d.]+ to go\) · (next manpower: \+[\d.]+ at ◆\d+ \(limit → [\d.]+\)|no more manpower)/.test(sum)) fails.push(`summary "${sum}"`);
console.log('manpower line:', await text('[data-testid="ladder-manpower"]'));
console.log('rows:', await page.locator('[data-testid="ladder-rung"]').count(), 'badges:', await page.locator('[data-testid="ladder-manpower-badge"]').count());
if (!(await page.locator('[data-testid="ladder-manpower-badge"]').count())) fails.push('no manpower badge on any rung');
if (!(await page.locator('[data-testid="ladder-held"]').count())) fails.push('no held marker');
if (!(await page.locator('.ld-row.next').count())) fails.push('no next rung');
for (const sel of ['.ld-row.paid', '.ld-row.next', '.ld-row.ahead']) if (await page.locator(sel).count()) console.log(`${sel}:`, (await text(sel)).replace(/\n/g, ' | '));
if (await page.locator('[data-testid="ladder-earlier"]').count()) {
  const before = await page.locator('.ld-row.paid').count();
  await page.locator('[data-testid="ladder-earlier"]').click();
  const after = await page.locator('.ld-row.paid').count();
  console.log(`paid rows ${before} → ${after}`);
  if (after <= before) fails.push('"show earlier" showed nothing more');
}
await shot('prestige-full');
await page.setViewportSize({ width: 420, height: 900 }); await page.waitForTimeout(250);
await page.locator('[data-testid="ladder"]').scrollIntoViewIfNeeded();
await shot('ladder-phone', false);
await shot('prestige-phone-full');
if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) fails.push('the Prestige screen at phone width scrolls sideways');

await browser.close();
if (errors.length) console.log('console errors:', errors);
if (fails.length) console.log('FAILS:', fails);
process.exit(errors.length || fails.length ? 1 : 0);
