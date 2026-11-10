// GUI check, Skill Star-up (D-0474, D-0308, D-0468): loads the save `npx tsx test/gui/starup-save.ts <dir>` writes. Opens the first
// merc's card from the Roster: the Skill Star-up box shows each skill's next star and cost, a dear step waits (short of gold or
// goods), a cheap one is bought (its toast, the gold drops); then phone width.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/starup.mjs --dir <dir> [--out <dir>] [--url http://localhost:5199/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', 'http://localhost:5199/'), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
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
const shot = async (name, full = true) => { const f = join(OUT, `su${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(join(DIR, 'starup.json'), 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('.tile');
await page.locator('[data-door="roster"]').first().click();
await page.locator('[data-testid="roster-card"] .k-pc.press').first().click(); // the Roster's cards open the merc card
await page.waitForSelector('[data-testid="skills"] [data-testid="starup"]');
const box = page.locator('[data-testid="skills"]');
const rows = box.locator('[data-testid="starup"]'); // the ⬆ at each skill bar's end
check((await rows.count()) >= 3, 'the Skill Star-up box lists each skill below 5★');
const enabled = box.locator('button:not([disabled])');
const disabled = box.locator('button[disabled]');
check((await enabled.count()) >= 1 && /Raise .* to/.test((await enabled.first().getAttribute('data-tip')) ?? ''), 'a cheap step can be bought ("Raise <skill> to <star>: cost")');
check((await disabled.count()) >= 1 && /short of/.test((await disabled.first().getAttribute('data-tip')) ?? ''), 'a dear step waits and says what is short');
await shot('merc-starup');
const goldBefore = await page.locator('header.gamebar').innerText();
await enabled.first().click();
await page.locator('[data-testid="starup-ok"] button').click(); // the confirm with its Cost
await page.waitForTimeout(300);
const goldAfter = await page.locator('header.gamebar').innerText();
check(goldBefore !== goldAfter, 'buying a step spends gold (the top bar changes)');
check(/rises to/.test(await page.locator('body').innerText()), 'the step lands (its toast)');
await shot('merc-starup-bought');
await page.setViewportSize({ width: 390, height: 844 });
await shot('merc-starup-phone');
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
check(!wide, 'no horizontal scroll at phone width');

await browser.close();
for (const e of errors) console.log(`console error: ${e}`);
if (errors.length || fails.length) process.exit(1);
