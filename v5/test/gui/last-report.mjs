// GUI check, the Last week door (D-1103 point 1312, the designer: "i still dont see it from the menu above, ie the world map, news, etc",
// "its also kinda broken" / "the screne size"): loads the save `npx tsx test/gui/last-report-save.ts <file>` writes, presses the hold's
// Last week door and measures the report: it takes the width the report phase gives it (no merc tray beside it). Shoots it at 1366x900.
//   AI_PROXY_PORT=1 npx vite --port 5199 --strictPort &   (then)   node test/gui/last-report.mjs --save <file> [--out <dir>]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a failed check.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', 'last-report.json'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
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
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(600);
for (let i = 0; i < 6; i++) {
  if (await page.locator('.k-modal-layer').count()) await page.locator('.k-modal-layer button').last().click();
  else if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
  else break;
  await page.waitForTimeout(300);
}
const door = page.locator('[data-testid="door-last-report"] button');
check(await door.count() === 1, 'the hold shows the Last week door beside the other doors');
await door.click();
await page.waitForTimeout(800);
for (let i = 0; i < 4 && await page.locator('.rwp-layer').count(); i++) { await page.locator('.rwp-layer button').last().click(); await page.waitForTimeout(250); }
const col = await page.locator('.stagecol').boundingBox(), tray = await page.locator('[data-testid="tray"], .tray').count();
console.log('report column', JSON.stringify(col), 'tray elements', tray);
check(!!col && col.width > 1366 * 0.6, `the report takes the main width (${Math.round(col?.width ?? 0)} of 1366)`);
check(await page.locator('main.stagewrap.withtray').count() === 0, 'no merc tray beside the report');
const f = join(OUT, 'last-report.png'); await page.screenshot({ path: f }); console.log(f);
check(!errors.length, `no console errors (${errors.join(' | ')})`);
await browser.close();
process.exit(fails.length ? 1 : 0);
