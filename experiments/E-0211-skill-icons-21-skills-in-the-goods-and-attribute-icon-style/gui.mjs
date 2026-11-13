// E-0211 GUI look: the skill icons on the Roster, the merc card and the base. Loads raw/save/goods-base.json (v5/test/gui/goods-save.ts,
// seed 7 at week 31). AI off, the /ai/ routes aborted; the test Vite only:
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
await ctx.addInitScript(s => { try { localStorage.setItem('airaider.v5.ai', 'off'); if (!sessionStorage.getItem('e211')) { localStorage.setItem('airaider.v5.save', s); sessionStorage.setItem('e211', '1'); } } catch { /* */ } }, save);
const page = await ctx.newPage(), errors = [], bad = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('response', r => { if (r.url().includes('/img/skills/') && r.status() >= 400) bad.push(r.url()); });
await page.goto('http://localhost:5199/');
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(800);
const begin = page.locator('button:has-text("Begin the week")');
if (await begin.count()) await begin.first().click();
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, 'gui-base.png') });
// the fight stage's class picture (look.ts CLASS_IMG) must resolve for all four classes
const classImgs = await page.evaluate(async () => Promise.all(['melee', 'ranged', 'magic', 'spirit'].map(async c => [c, (await fetch(`img/skills/${c}.png`)).headers.get('content-type')])));
console.log('class pictures', JSON.stringify(classImgs));
await page.locator('[data-door="roster"]').first().click();
await page.waitForSelector('[data-testid="roster-card"]');
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, 'gui-roster.png') });
await page.locator('[data-testid="roster-card"]').first().screenshot({ path: join(OUT, 'gui-roster-card.png') });
await page.locator('[data-testid="roster-card"] .k-pc.press').first().click();
await page.locator('[data-testid="unit-popup"] [data-testid="inspect-open"]').click();
await page.waitForSelector('[data-testid="skills"]');
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, 'gui-merc.png') });
await page.locator('[data-testid="skills"]').screenshot({ path: join(OUT, 'gui-merc-skills.png') });
await page.locator('[data-testid="abilities"]').screenshot({ path: join(OUT, 'gui-merc-class.png') });
const imgs = await page.evaluate(() => [...document.querySelectorAll('img')].filter(i => i.src.includes('/img/skills/')).map(i => ({ src: i.src.split('/img/')[1], ok: i.complete && i.naturalWidth > 0, w: Math.round(i.getBoundingClientRect().width) })));
console.log(JSON.stringify({ errors, bad, skillImgsOnCard: imgs }, null, 1));
await browser.close();
