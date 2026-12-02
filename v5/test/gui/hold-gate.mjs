// GUI check, the hold's decorative gatehouse (D-1225, D-1103 point 891): the hold at rest, then panned fully right to the gatehouse,
// in painted mode; then chibi mode panned right (no gatehouse). Screenshots for a Haiku read; the AI proxy is blocked.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   node test/gui/hold-gate.mjs --dir <dir with hold.json> --out <dir>
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', '.'); mkdirSync(OUT, { recursive: true });
const SAVE = readFileSync(join(DIR, 'hold.json'), 'utf8');
const browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage(), errors = [];
page.on('pageerror', e => errors.push(String(e)));
await page.goto(URL);
await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.prefs'); }, SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"] .hroom');
const begin = page.locator('.k-modal-layer button:has-text("Begin")');
if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); }
await page.waitForTimeout(1200);
await page.screenshot({ path: join(OUT, 'gate-1-rest.png') });
const drag = async () => { const b = await page.locator('[data-testid="hold"]').boundingBox(); for (let i = 0; i < 4; i++) { await page.mouse.move(b.x + b.width * 0.8, b.y + b.height * 0.3); await page.mouse.down(); await page.mouse.move(b.x + b.width * 0.1, b.y + b.height * 0.3, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(200); } };
await drag(); await page.waitForTimeout(800);
await page.screenshot({ path: join(OUT, 'gate-2-right.png') });
const gate = await page.evaluate(() => { const e = document.querySelector('[class*="gate"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { cls: e.className, x: r.left, y: r.top, w: r.width, h: r.height }; });
console.log('gatehouse box', JSON.stringify(gate));
const chibi = page.locator('button:has-text("Chibi"), [data-testid*="chibi"]');
if (await chibi.count()) { await chibi.first().click(); await page.waitForTimeout(800); await drag(); await page.waitForTimeout(500); await page.screenshot({ path: join(OUT, 'gate-3-chibi-right.png') });
  console.log('gatehouse in chibi', await page.evaluate(() => document.querySelectorAll('[class*="gate"]').length)); }
console.log('errors', errors.length, errors.slice(0, 3));
await browser.close();
