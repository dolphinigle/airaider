// E-0384 GUI look: the trait icons on the Roster card and the merc screen (E-0212's gui.mjs, trait pictures in place of skill ones).
// Loads raw/save/goods-base.json (v5/test/gui/goods-save.ts, seed 7 at week 31). AI off, the /ai/ routes aborted; the test Vite only:
//   (cd v5 && npx tsx test/gui/goods-save.ts ../experiments/E-0384-*/raw/save)
//   (cd v5 && AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &)   then   node gui.mjs
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const here = new URL('.', import.meta.url).pathname, OUT = join(here, 'samples');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
const save = readFileSync(join(here, 'raw', 'save', 'goods-base.json'), 'utf8');
await ctx.addInitScript(s => { try { localStorage.setItem('airaider.v5.ai', 'off'); if (!sessionStorage.getItem('e384')) { localStorage.setItem('airaider.v5.save', s); sessionStorage.setItem('e384', '1'); } } catch { /* */ } }, save);
const page = await ctx.newPage(), errors = [], bad = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('response', r => { if (r.url().includes('/img/traits/') && r.status() >= 400) bad.push(r.url()); });
await page.goto('http://localhost:5199/');
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(800);
const begin = page.locator('button:has-text("Begin the week")');
if (await begin.count()) await begin.first().click();
await page.waitForTimeout(500);
await page.locator('[data-door="roster"]').first().click();
await page.waitForSelector('[data-testid="roster-card"]');
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, 'gui-roster.png') });
await page.locator('[data-testid="roster-card"] .k-pc.press').first().click();
await page.locator('[data-testid="unit-popup"] [data-testid="inspect-open"]').click();
await page.waitForSelector('[data-testid="traits-who"]');
await page.waitForTimeout(700);
await page.screenshot({ path: join(OUT, 'gui-merc.png') });
const who = page.locator('[data-testid="traits-who"]');
await who.screenshot({ path: join(OUT, 'gui-merc-traits.png') });
const imgs = await page.evaluate(() => [...document.querySelectorAll('img')].filter(i => i.src.includes('/img/traits/')).map(i => ({ src: i.src.split('/img/traits/')[1], ok: i.complete && i.naturalWidth > 0, w: Math.round(i.getBoundingClientRect().width) })));
const emoji = await who.locator('.gi-emo').allTextContents();
console.log(JSON.stringify({ errors, bad, traitImgs: imgs, emojiLeft: emoji }, null, 1));
await browser.close();
