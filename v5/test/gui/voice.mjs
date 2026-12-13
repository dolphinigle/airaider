// GUI check, D-0785 merc voices: from test/gui/art-v2-save.ts's game, open each unit's Merc card (its card line's bubble plays the base
// face sound) and the roster's first card popup; every voice clip the page asks for must load (HTTP 200, audio/ogg). Fails on a clip
// that 404s, on no clip asked at all, or on a console error.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/voice.mjs [--url http://localhost:$AIRAIDER_TEST_PORT]
// The AI stays off (the proxy is blocked): no model calls, no key.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'test', 'screens', 'art-v2');
mkdirSync(OUT, { recursive: true });
if (!existsSync(join(OUT, 'art-v2.json'))) execFileSync('npx', ['tsx', 'test/gui/art-v2-save.ts', OUT], { cwd: ROOT, stdio: 'pipe' });
const saveText = readFileSync(join(OUT, 'art-v2.json'), 'utf8'), NAMES = JSON.parse(readFileSync(join(OUT, 'art-v2-names.json'), 'utf8'));

const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], clips = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
page.on('response', r => { const p = new globalThis.URL(r.url()).pathname; if (p.includes('/audio/voice/')) clips.push({ p, status: r.status(), type: r.headers()['content-type'] ?? '' }); });
const click = sel => page.locator(sel).first().click();

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), saveText);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="hold"]');
for (const n of NAMES) {
  await click('[data-door="roster"]'); await page.waitForSelector('[data-testid="roster-cards"]');
  await click(`[data-testid="roster-card"]:has-text("${n}") .k-pc.press`); await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); await page.waitForSelector('.mcard');
  await page.waitForTimeout(800);
  await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]');
}
await browser.close();
for (const c of clips) console.log(c.status, c.type, c.p);
const bad = clips.filter(c => c.status !== 200 || !/ogg|opus|audio/.test(c.type));
if (!clips.length) errors.push('no voice clip was asked for');
for (const b of bad) errors.push(`clip ${b.p}: ${b.status} ${b.type}`);
if (errors.length) { console.log('FAIL\n' + errors.join('\n')); process.exit(1); }
console.log(`ok: ${clips.length} clips loaded`);
