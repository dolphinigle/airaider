// E-0361 GUI check: the Alchemy Lab's tiles name their recipe ("Oil ← fish tile"), the picker lists one row per recipe, and a pick paints it.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   then   node ../experiments/E-0361-*/tiles-gui.mjs --save <dir>/tiles.json --out <dir>
import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SAVE = arg('--save'), OUT = arg('--out', '.'), URL = 'http://localhost:5199/';
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage(), errors = [], fails = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
const check = (ok, what) => { (ok ? console.log : (x => { fails.push(x); console.log(`FAIL: ${x}`); }))(ok ? `ok: ${what}` : what); };
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="tiles"]', { timeout: 15000 });
for (const b of ['Begin the week', 'Continue']) { const x = page.locator(`button:has-text("${b}")`); if (await x.count()) await x.first().click().catch(() => {}); } // a week-start event popup
await page.waitForTimeout(300);
const tips = await page.locator('[data-testid="tile"]').evaluateAll(els => els.map(e => e.getAttribute('data-tip') ?? e.getAttribute('title') ?? e.getAttribute('aria-label') ?? ''));
console.log('tile tips:', JSON.stringify(tips.slice(0, 2)));
await page.screenshot({ path: join(OUT, 't1-lab.png'), fullPage: true });
await page.locator('[data-testid="tile"]').first().click();
await page.waitForSelector('[data-testid="tile-picker"]');
const picks = await page.locator('[data-testid="tile-pick"]').allInnerTexts();
console.log('picks:', JSON.stringify(picks));
check(picks.some(p => /Oil ← flowers/.test(p)) && picks.some(p => /Oil ← fish/.test(p)), 'the picker lists oil ← flowers and oil ← fish as two picks');
await page.screenshot({ path: join(OUT, 't2-picker.png'), fullPage: false });
await page.locator('[data-testid="tile-pick"][data-key="oil/flowers"]').click();
await page.waitForTimeout(400);
await page.locator('[data-testid="tile"]').first().click();
await page.waitForSelector('[data-testid="tile-picker"]');
check(await page.locator('[data-testid="tile-pick"][data-key="oil/flowers"].on').count() === 1, 'the pick painted tile 1 oil/flowers');
const ratios = await page.locator('[data-testid="crop-ratio"]').allInnerTexts();
console.log('crop ratios:', JSON.stringify(ratios));
check(ratios.length >= 2, 'the oil crop card gives each recipe its ratio');
check(!errors.length, `no console errors (${errors.join(' | ')})`);
await browser.close();
process.exit(fails.length ? 1 : 0);
