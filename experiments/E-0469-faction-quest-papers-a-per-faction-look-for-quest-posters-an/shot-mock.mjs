// E-0469: screenshots of the mock page's tabs (raw/mock/index.html from file://), for the Haiku reads. Run from v5/ (Playwright resolves there):
//   node <this> <mock dir> <out dir>
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const [dir, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('requestfailed', r => errs.push('failed ' + r.url()));
for (const tab of ['A', 'B', 'C', 'nine']) {
  await page.goto(`file://${join(dir, 'index.html')}#${tab}`); await page.reload(); await page.waitForTimeout(600);
  await page.screenshot({ path: join(out, `tab-${tab}.png`), fullPage: true });
  const posters = page.locator(`#view-${tab} .p`); const n = await posters.count();
  for (let i = 0; i < n; i++) await posters.nth(i).screenshot({ path: join(out, `tab-${tab}-poster-${i + 1}.png`) });
  const tickets = page.locator(`#view-${tab} .tickets .t`); const m = await tickets.count();
  for (let i = 0; i < m; i++) await tickets.nth(i).screenshot({ path: join(out, `tab-${tab}-ticket-${i + 1}.png`) });
}
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
