// GUI look, the week report's topic sections (D-1180): loads a save on the report (`npx tsx test/gui/report-topics-save.ts <path>`),
// closes the week's popups, screenshots the sections to --out (default test/screens/), and checks no two section cards overlap.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/report-topics.mjs --save <path> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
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
let n = 0;
const shot = async (name, el) => { const f = join(OUT, `report-topics${String(++n).padStart(2, '0')}-${name}.png`); await (el ?? page).screenshot({ path: f, ...(el ? {} : { fullPage: true }) }); console.log(f); };
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="result-tiles"]');
for (let i = 0; i < 12; i++) { // the week's popups (lootbox reveals, rungs, level-ups) close first
  await page.waitForTimeout(400);
  const b = page.locator('.rwp-btn, [role="dialog"] button:has-text("Nice"), [role="dialog"] button:has-text("Wonderful"), [role="dialog"] button:has-text("Close")');
  if (!(await b.count())) break;
  await b.first().click().catch(() => page.keyboard.press('Escape'));
}
const topics = page.locator('[data-testid="report-topics"]');
await topics.waitFor();
const boxes = await page.locator('[data-testid="report-topic"]').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { t: e.getAttribute('data-topic'), x: r.x, y: r.y, w: r.width, h: r.height }; }));
const hit = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (hit(boxes[i], boxes[j])) errors.push(`sections overlap: ${boxes[i].t} and ${boxes[j].t}`);
console.log(`sections: ${boxes.map(b => `${b.t} ${Math.round(b.w)}x${Math.round(b.h)}`).join(', ')}`);
console.log(`comments: ${await page.locator('[data-testid="report-say"]').count()}, facts: ${await page.locator('[data-testid="topic-fact"]').count()}`);
await topics.scrollIntoViewIfNeeded();
await shot('report'); // the full page: an element shot puts the sticky top bar over the first card
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
await shot('report-phone');
console.log(errors.length ? `errors: ${errors.join(' | ')}` : 'no errors');
await browser.close();
process.exit(errors.length ? 1 : 0);
