// GUI check (D-0326): Retreat pressed while a fight plays cuts that fight at its current second.
//   npx vite --port 5199 --strictPort &   (then)   node test/gui/retreat.mjs [--url http://localhost:5199] [--seed 7]
// Seed 7's medium quest opens on a fight; the check presses Retreat mid-fight and reads the save: the run's log must say the
// fight was cut at a second inside it, and no fight was cleared. The AI stays off (the proxy is blocked). Exits 1 on a failure.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SEED = arg('--seed', '7');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const click = (sel, opts) => page.locator(sel).first().click(opts);
const fail = msg => { console.error(`FAIL: ${msg}`); process.exit(1); };

await page.goto(URL);
await page.evaluate(() => localStorage.removeItem('airaider.v5.save'));
await page.reload();
await click('[data-testid="options-btn"]'); // the seed is in the ⚙ Options drawer
await page.fill('input.seed', SEED);
await page.keyboard.press('Escape');
await click('[data-testid="new-game"]'); // New company
await page.waitForSelector('[data-testid="poster"]');
await click('[data-testid="poster"] >> nth=1');
await click('[data-testid="squad-fill"]');
await click('[data-testid="squad-send"]');
await page.waitForSelector('.tile');
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
await page.waitForSelector('.qstage');
await page.waitForSelector('.dmg', { timeout: 20000 }); // the first hits are on screen
await page.waitForTimeout(900);
await click('button:has-text("Retreat")');
await page.waitForSelector('button:has-text("See the reward")', { timeout: 60000 });
await page.screenshot({ path: join(OUT, 'retreat-cut.png') });
const save = await page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save') ?? 'null'));
const run = save?.quest?.run;
if (!run) fail('no run in the save');
const cut = run.log.map(l => /Fight 1 cut at ([\d.]+)s/.exec(l)).find(Boolean);
if (!cut) fail(`the fight was not cut: ${run.log.join(' | ')}`);
if (run.fightsWon !== 0 || run.result !== 'retreat') fail(`fights won ${run.fightsWon}, result ${run.result}`);
const at = Number(cut[1]);
if (!(at > 0 && at < 39)) fail(`cut at ${at}s, not inside the fight`);
await browser.close();
if (errors.length) { console.error('console errors:\n' + errors.join('\n')); process.exit(1); }
console.log(`ok: Retreat mid-fight cut fight 1 at ${at}s`);
