// GUI check, dialogue faces (D-1159, D-1103 point 646): loads a save on its week report whose talk lines carry the AI's faces (made with
// `npx tsx test/gui/faces-save.ts <path>`) and checks in code that each talk row's face portrait is the merc's face at its line's
// expression (shocked, serious; a line with no face keeps the report's rule) and that its image loaded. The Paper's comments are checked by
// test/gui/moment.mjs. No console or page errors. Screenshot to test/screens/f01-report-faces.png.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/faces.mjs --save <path> [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on any console error or failed check.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8'), game = JSON.parse(save);
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const errors = [], fails = [];
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="report-talk"]', { timeout: 15000 }).catch(() => fails.push('report: no talk section'));
await page.waitForTimeout(500);
const rows = await page.evaluate(() => [...document.querySelectorAll('[data-testid="report-say"]')].map(d => {
  const img = d.querySelector('.wr-sayface img');
  return { unit: d.getAttribute('data-unit'), src: img?.getAttribute('src') ?? '', loaded: !!img && img.complete && img.naturalWidth > 0, text: d.querySelector('.wr-sayb p')?.textContent ?? '' };
}));
console.log('report rows', JSON.stringify(rows));
for (const b of game.report.bubbles) {
  const r = rows.find(x => x.unit === b.unit);
  if (!r) { fails.push(`report: no row for ${b.unit}`); continue; }
  if (r.text !== b.line) fails.push(`report: ${b.unit} shows "${r.text}", not the AI line "${b.line}"`);
  if (b.face && !r.src.endsWith(`-face-${b.face}.webp`)) fails.push(`report: ${b.unit}'s face ${r.src} is not at its line's face ${b.face}`);
  if (!r.loaded) fails.push(`report: ${b.unit}'s face image did not load (${r.src})`);
}
const f = join(OUT, 'f01-report-faces.png');
await page.locator('[data-testid="report-talk"]').first().screenshot({ path: f }).catch(() => {});
console.log(f);
await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (fails.length) console.log('FAILED:\n' + fails.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: the report talk shows each face at its line\'s face; no console errors');
