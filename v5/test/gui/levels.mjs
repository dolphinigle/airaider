// GUI check (E-0368, D-0931): a good's spending level on the Needs screen: − and + beside a bar of steps. Loads a CLI save (any
// auto-played week with a need's portions node bought), opens the Food tab, screenshots the drawer, presses + on the first open bar.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/levels.mjs --save <cli save.json> [--out <dir>] [--need Food]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a missing bar.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', ''), OUT = arg('--out', join(ROOT, 'test', 'screens')), NEED = arg('--need', 'Food');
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
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const g = JSON.parse(readFileSync(SAVE, 'utf8'));
g.phase = 'plan'; g.screen = { name: 'needs', id: NEED };
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), JSON.stringify(g));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
const begin = page.locator('button:has-text("Begin the week")');
if (await begin.count()) await begin.first().click();
const bars = page.locator('[data-testid^="level-"]');
await bars.first().waitFor({ timeout: 15000 });
console.log(`bars: ${await bars.count()}`);
await page.screenshot({ path: join(OUT, 'lv1-needs.png') });
const plus = page.locator('[data-testid^="level-"] button[aria-label^="raise"]:not([disabled])').first();
if (await plus.count()) { await plus.click(); await page.waitForTimeout(400); }
await page.screenshot({ path: join(OUT, 'lv2-raised.png') });
await page.locator('[data-testid^="level-"]').first().screenshot({ path: join(OUT, 'lv3-bar.png') });
await ctx.close(); await browser.close();
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
console.log('ok');
