import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const [,, SAVEF, OUT, W, H] = process.argv;
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: +W, height: +H } });
await ctx.route(u => new URL(String(u)).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch {} });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.goto('http://localhost:5192/');
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVEF, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(1500);
await page.screenshot({ path: join(OUT, `${W}-base.png`) });
const sort = page.locator('[data-testid="tray-sort"]');
if (await sort.count()) { await sort.click(); await page.waitForTimeout(300); await page.screenshot({ path: join(OUT, `${W}-base-power.png`) }); }
const jobs = page.locator('[data-testid="door-jobs"], button:has-text("Jobs")').first();
if (await jobs.count()) { await jobs.click().catch(() => {}); await page.waitForTimeout(800); await page.screenshot({ path: join(OUT, `${W}-jobs.png`) }); }
console.log('errors', errs.length, errs.slice(0, 3).join(' | '));
await browser.close();
