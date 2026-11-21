// GUI check, the Forge and the relic request (D-0802, D-1096; relics.md): loads a save with the Forge and the Broker's Hall built, three
// Materials, a loose relic and a relic request (made with `npx tsx test/gui/forge-save.ts <path>`); on the Forge screen puts a Material
// on, picks a Type an empty slot takes and reads the Craftsmanship and Value; puts the loose relic on to re-forge; then the requests
// screen shows the relic request and its menu; phone-width shots of both.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/forge.mjs --save <path> [--out <dir>] [--url http://localhost:5199/]
// The AI stays off (the proxy is blocked). Fails (exit 1) on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SAVE = arg('--save');
const OUT = arg('--out', join(dirname(fileURLToPath(import.meta.url)), '..', 'screens'));
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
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
const shot = async name => { const f = join(OUT, `f${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const want = async (sel, what) => { try { await page.waitForSelector(sel, { timeout: 4000 }); } catch { fails.push(`${what}: ${sel} not shown`); } };
const phone = async name => {
  await page.setViewportSize({ width: 420, height: 900 }); await page.waitForTimeout(200);
  await shot(`${name}-phone`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) fails.push(`${name} at phone width scrolls sideways`);
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(200);
};
const home = async () => { while (!(await page.locator('.tile').count())) { await click('.shead button:has-text("←")'); await page.waitForTimeout(150); } };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('.tile');

await click('[data-door="forge"]');
await page.waitForSelector('[data-screen="forge"]');
await shot('forge-shelf');
await click('[data-testid="forge-mat"]');
await want('[data-testid="forge-craft"]', 'the order: the Craftsmanship');
const typeWithSlot = await page.$$eval('[data-testid="forge-type"]', els => els.find(e => Number(e.dataset.open) > 0)?.dataset.type ?? null);
if (typeWithSlot) { await click(`[data-testid="forge-type"][data-type="${typeWithSlot}"]`); await page.waitForSelector(`[data-testid="forge-type"][data-type="${typeWithSlot}"][aria-pressed="true"]`); }
const verdict = await page.locator('[data-testid="forge-verdict"]').innerText();
if (!/will be made/.test(verdict)) fails.push(`the verdict: ${verdict}`);
await shot('forge-draft');
await phone('forge-draft');
await click('[data-testid="forge-reforge"]');
await want('[data-testid="forge-reforge-on"]', 'the re-forge on the Forge');
await shot('forge-reforge');

await home();
await click('[data-door="contracts"]');
await want('[data-testid="relic-request"]', 'the relic request');
await want('[data-testid="relic-offer"]', 'the relic request card');
await click('[data-testid="relic-type"]:not([aria-pressed="true"])');
await page.waitForTimeout(200);
await shot('requests');
await phone('requests');

await browser.close();
if (errors.length) fails.push(...errors.map(e => `console: ${e}`));
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('ok');
