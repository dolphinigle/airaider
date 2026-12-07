// E-0469 audit: screenshots of the live quest board (posters) and the side quests under it, from save.ts's save. AI off, /ai/ aborted.
//   node shot.mjs --save raw/board.json --out raw/shots [--url http://localhost:5189/]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SAVE = arg('--save'), OUT = arg('--out', '.'), URL = arg('--url', 'http://localhost:5189/');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(1500);
for (let k = 0; k < 4 && !(await page.locator('[data-testid="poster"]').count()); k++) { // the week's paper and other overlays come first
  for (const b of ['Begin the week', 'Continue', '← Back']) { const x = page.locator(`button:has-text("${b}")`); if (await x.count()) { await x.first().click().catch(() => {}); break; } }
  await page.waitForTimeout(800);
}
await page.screenshot({ path: join(OUT, 'first.png') });
await page.waitForSelector('[data-testid="poster"]', { timeout: 15000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: join(OUT, 'board.png') });
const posters = page.locator('[data-testid="poster"]');
const n = await posters.count();
for (let i = 0; i < n; i++) {
  const p = posters.nth(i), fac = await p.locator('[data-testid="faction-name"]').count();
  await p.screenshot({ path: join(OUT, `poster-${i + 1}${fac ? '-faction' : ''}.png`) });
}
const fetch = page.locator('[data-testid="fetch-strip"]').first();
if (await fetch.count()) await fetch.screenshot({ path: join(OUT, 'side-quests.png') }).catch(e => console.log('side shot failed', String(e).slice(0, 100)));
console.log('posters', n);
await browser.close();
