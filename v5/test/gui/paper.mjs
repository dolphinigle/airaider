// GUI look, the gamified week paper (D-1187): loads a save planning a week (`npx tsx test/gui/paper-save.ts <path> [seed] [from] [to]`),
// opens the paper (the headlines popup closed first, else the paper's button), then shots each page of the paper at 1366x768 and at a
// 420 phone and measures: each page's height against the view (scrolling is the prototype's allowance, not the aim), the characters on
// screen, no sideways scroll, no overlapping cards, every headline's comment shown as a face with a bubble, no console errors.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/paper.mjs --save <path> [--out <dir>] [--tag name]
// The AI stays off (every /ai/ request is aborted). Exits 1 on any error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), OUT = arg('--out', join(ROOT, 'test', 'screens')), TAG = arg('--tag', 'paper');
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
    const d = document.documentElement, sc = document.querySelector('[data-testid="paper"]');
    return { h: d.scrollHeight, vh: innerHeight, w: d.scrollWidth, vw: innerWidth, chars: (sc?.innerText ?? '').replace(/\s+/g, ' ').length };
  });
  console.log(`${label}: page ${m.h}px tall in a ${m.vh}px view (${(m.h / m.vh).toFixed(2)} views), ${m.chars} chars${m.w > m.vw ? `, SIDEWAYS ${m.w} > ${m.vw}` : ''}`);
  if (m.w > m.vw) errors.push(`${label}: sideways scroll`);
};

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
for (let i = 0; i < 10; i++) { // the week's headlines popup first; the paper opens after it
  if (await page.locator('[data-testid="paper"]').count()) break;
  const btn = page.locator('[role="dialog"] button:has-text("▸")').last();
  if (await btn.count()) await btn.click().catch(() => {});
  await page.waitForTimeout(350);
}
if (!(await page.locator('[data-testid="paper"]').count())) {
  await page.locator('button:has-text("paper")').first().click();
  await page.waitForSelector('[data-testid="paper"]');
}
await page.waitForTimeout(500);
const tabs = page.locator('[data-testid="pp-tab"]');
const nTabs = await tabs.count();
for (const [v, w, h] of [['desk', 1366, 768], ['phone', 420, 860]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(300);
  if (!nTabs) { await page.evaluate(() => scrollTo(0, 0)); await measure(v); await shot(`${v}-view`); await shot(`${v}-full`, true); continue; }
  for (let i = 0; i < nTabs; i++) {
    const t = tabs.nth(i), k = await t.getAttribute('data-tab');
    await t.click();
    await page.waitForTimeout(350);
    await page.evaluate(() => scrollTo(0, 0));
    await measure(`${v} ${k}`);
    await shot(`${v}-${i + 1}-${k}`, true);
  }
}
// every headline with a comment shows the speaker's face and the line (the front page)
if (nTabs) await tabs.first().click();
const heads = await page.locator('[data-testid="pp-headline"]').count(), says = await page.locator('[data-testid="paper-says"]').count();
console.log(`headlines ${heads}, comment bubbles ${says}`);
const cards = await page.locator('[data-testid="pp-card"]:visible').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { t: e.getAttribute('data-card'), x: r.x, y: r.y, w: r.width, h: r.height }; }));
const hit = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) if (hit(cards[i], cards[j])) errors.push(`cards overlap: ${cards[i].t} and ${cards[j].t}`);
console.log(errors.length ? `errors: ${errors.join(' | ')}` : 'no errors');
await browser.close();
process.exit(errors.length ? 1 : 0);
