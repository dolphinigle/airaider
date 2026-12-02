// GUI look, the gamified week report (D-1184): loads a save on the report (`npx tsx test/gui/week-report-save.ts <path>`), closes the
// week's popups, then shots each page of the report at 1366x768 (the view, not the full page) and at a 420 phone, and measures: the
// page's height against the view (scrolling is the prototype's allowance, not the aim), no sideways scroll, no overlapping cards.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/week-report.mjs --save <path> [--out <dir>] [--tag name]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), OUT = arg('--out', join(ROOT, 'test', 'screens')), TAG = arg('--tag', 'week-report');
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: arg('--motion') === 'on' ? 'no-preference' : 'reduce' });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const shot = async (name, full) => { const f = join(OUT, `${TAG}-${name}.png`); await page.screenshot({ path: f, fullPage: !!full }); console.log(f); };
const measure = async label => {
  const m = await page.evaluate(() => {
    const d = document.documentElement, sc = document.querySelector('.screen.wr');
    return { h: d.scrollHeight, vh: innerHeight, w: d.scrollWidth, vw: innerWidth, chars: (sc?.innerText ?? '').replace(/\s+/g, ' ').length };
  });
  console.log(`${label}: page ${m.h}px tall in a ${m.vh}px view (${(m.h / m.vh).toFixed(2)} views), ${m.chars} chars${m.w > m.vw ? `, SIDEWAYS ${m.w} > ${m.vw}` : ''}`);
  if (m.w > m.vw) errors.push(`${label}: sideways scroll`);
};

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
await page.waitForTimeout(500);
const tabs = page.locator('[data-testid="wr-tab"]');
const nTabs = await tabs.count();
const views = [['desk', 1366, 768], ['phone', 420, 860]];
for (const [v, w, h] of views) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(300);
  if (!nTabs) { await measure(v); await shot(`${v}-view`); await shot(`${v}-full`, true); continue; }
  for (let i = 0; i < nTabs; i++) {
    const t = tabs.nth(i), k = await t.getAttribute('data-tab');
    await t.click();
    await page.waitForTimeout(350);
    await page.evaluate(() => scrollTo(0, 0));
    await measure(`${v} ${k}`);
    await shot(`${v}-${i + 1}-${k}`, true);
  }
}
const cards = await page.locator('[data-testid="report-topic"]:visible').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { t: e.getAttribute('data-topic'), x: r.x, y: r.y, w: r.width, h: r.height }; }));
const hit = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) if (hit(cards[i], cards[j])) errors.push(`cards overlap: ${cards[i].t} and ${cards[j].t}`);
console.log(errors.length ? `errors: ${errors.join(' | ')}` : 'no errors');
await browser.close();
process.exit(errors.length ? 1 : 0);
