// GUI check, the Inn's notices (D-0939): loads a save with the Inn's Wanted, Race and Gender notices bought (made with
// `npx tsx test/gui/inn-save.ts <path>`), opens the Inn's card, names a skill, a race and a gender from their pickers, checks the
// panel says each in the open (no hover-only fact), stops the race, then phone width; screenshots to --out (default test/screens/).
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/inn.mjs --save <path> [--out <dir>] [--url http://localhost:5199/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', 'http://localhost:5199/'), SAVE = arg('--save'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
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
const shot = async name => { const f = join(OUT, `inn${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save') ?? '{}'));
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const panel = () => page.locator('[data-testid="inn-seek"]').innerText();

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('.tile');
await click('.tile[data-building="Inn"] .pic');
await page.waitForSelector('[data-testid="inn-seek"]');
await page.locator('[data-testid="inn-seek"]').scrollIntoViewIfNeeded();
await shot('notices-off');
let txt = await panel();
check(/Skill:\s*any/.test(txt) && /Race:\s*any/.test(txt) && /Gender:\s*any/.test(txt), 'three rows, each "any" before a pick');
check(/75%/.test(txt) && /Free/.test(txt), 'the odds and "free" are written on the panel');

const pick = async (key, name) => {
  await click(`[data-testid="inn-seek-pick-${key}"]`);
  await page.waitForSelector(`[data-testid="inn-seek-pop-${key}"]`);
  await page.locator(`[data-testid="inn-seek-pop-${key}"] .jb-pick:has-text("${name}")`).first().click();
  await page.waitForTimeout(200);
};
await pick('skill', 'Alchemy');
await pick('race', 'Wolfkin');
await pick('gender', 'Women');
let st = await state();
const b = st.base.buildings.Inn;
check(b.seek === 'Alchemy' && b.seekRace === 'wolfkin' && b.seekGender === 'woman', 'skill, race and gender named from the pickers (Alchemy, a 3★-minimum skill, too)');
txt = await panel();
check(/Alchemy/.test(txt) && /Wolfkin/.test(txt) && /Women/.test(txt), 'the panel shows what it looks for in the open');
await shot('notices-named');
await page.locator('[data-testid="inn-seek-race"] button:has-text("Stop")').click();
await page.waitForTimeout(200);
st = await state();
check(!st.base.buildings.Inn.seekRace && st.base.buildings.Inn.seek === 'Alchemy', 'Stop clears the race only');
await page.setViewportSize({ width: 390, height: 844 });
await page.locator('[data-testid="inn-seek"]').scrollIntoViewIfNeeded();
// the notice panel itself fits the phone width (whatever else on the card is wide)
const wide = await page.evaluate(() => [...document.querySelectorAll('[data-testid="inn-seek"], [data-testid="inn-seek"] *')].filter(el => el.getBoundingClientRect().right > window.innerWidth + 1).map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`));
const page0 = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth, ...[...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 6).map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`)].join(' '));
console.log(`page width at phone: ${page0}`);
check(!wide.length, `phone width: the notice panel fits${wide.length ? ` (${wide.slice(0, 4).join(', ')})` : ''}`);
await shot('notices-phone');
check(!errors.length, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
if (fails.length) { console.log(`${fails.length} failed`); process.exit(1); }
console.log('all ok');
