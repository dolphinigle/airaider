// GUI check, automatic level-ups (D-0544): loads the save `npx tsx test/gui/autolv-save.ts <dir>` writes, presses End week (no
// quest) and checks the Base report's 'XP this week' strip: the levelled merc's glowing '⤒ Lv 1 → 2' chip and the '⤒ 1 levelled up'
// headline; then phone width.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/autolv.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async (name, full = true) => { const f = join(OUT, `al${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(join(DIR, 'autolv.json'), 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="hold"]');
await page.locator('button:has-text("End week")').first().click();
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
const ok = page.locator('[data-testid="end-ok"] button, button:has-text("End week anyway")');
if (await ok.count()) await ok.first().click();
await page.waitForSelector('[data-testid="result-tiles"]', { timeout: 30000 });
const strip = page.locator('[data-testid="xp-strip"]');
// D-1180: the level-up is written out in the Level ups section, its key number the count
const lvs = page.locator('[data-testid="report-topic"][data-topic="level"]'), facts = lvs.locator('[data-testid="topic-fact"]');
check((await facts.count()) >= 1 && /Lv 1 → 2/.test(await facts.first().innerText()), "the Level ups section says 'Lv 1 → 2'");
check((await lvs.locator('[data-testid="topic-key"]').count()) === 1 && (await lvs.locator('[data-testid="topic-key"]').innerText()).trim() === '1', "the Level ups section's key number is 1");
await page.locator('[data-testid="wr-tab"][data-tab="xp"]').click(); // D-1184: the XP is the report's third page
check((await strip.locator('figure.ready').count()) === 1, 'the levelled face glows (the ready marker)');
await strip.scrollIntoViewIfNeeded();
await shot('report-levelled', false);
await page.setViewportSize({ width: 390, height: 844 });
await strip.scrollIntoViewIfNeeded();
await shot('report-levelled-phone', false);
await browser.close();
for (const e of errors) console.log(`console error: ${e}`);
if (errors.length || fails.length) process.exit(1);
console.log('autolv: ok');
