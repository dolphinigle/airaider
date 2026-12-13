// GUI check, the unit art (stage 8, D-0327): from a mid-game save (the auto-player's, made with the CLI into --save, as screens.mjs),
// the Roster (faces), a Merc card (splash and pose gallery), a battle mid-fight (an attack pose, and a bolt when the squad shoots
// or casts), the Reward and the week's Report (work poses). Fails if any <img> on those screens did not load (naturalWidth 0).
// Seed 3 at week 30 fields a squad of 3 with two archers and a fire caster. Screenshots: roster, merc, battle, reward, report.png.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/art.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--seed 3] [--weeks 30] [--out DIR] [--save PATH]
// The save defaults to <out>/gui-art-<seed>-<weeks>.json (never saves/) and is reused when it already exists.
// The AI stays off (the proxy is blocked): no model calls, no key. Exits 1 on a broken image or a console error.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SEED = arg('--seed', '3'), WEEKS = arg('--weeks', '30');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = resolve(arg('--out', join(ROOT, 'test', 'screens', 'art'))), SAVE = resolve(arg('--save', join(OUT, `gui-art-${SEED}-${WEEKS}.json`)));
mkdirSync(OUT, { recursive: true });
mkdirSync(dirname(SAVE), { recursive: true });
if (!existsSync(SAVE)) {
  const cli = (...a) => execFileSync('npx', ['tsx', 'src/cli/main.ts', ...a, '--save', SAVE], { cwd: ROOT, stdio: 'pipe' });
  cli('new', '--seed', SEED);
  cli('auto', '--weeks', WEEKS); // D-1199: auto stops on the base at a week's start
}
const save = readFileSync(SAVE, 'utf8');

const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], broken = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const click = (sel, opts) => page.locator(sel).first().click(opts);

/** waits for the screen's images, records any that failed (naturalWidth 0), then saves the screenshot */
const shot = async (name, full = true, wait = true) => {
  if (!wait) await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: full }); // the moment first, the image check after
  await page.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
  const bad = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')));
  for (const b of bad) broken.push(`${name}: ${b}`);
  const f = join(OUT, `${name}.png`);
  if (wait) await page.screenshot({ path: f, fullPage: full });
  console.log(`${f}  (${await page.evaluate(() => document.images.length)} images${bad.length ? `, ${bad.length} broken` : ''})`);
};

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="hold"]');
await click('[data-door="roster"]'); await page.waitForSelector('[data-testid="roster-cards"]');
await shot('roster');
await click('[data-testid="roster-card"] .k-pc.press'); await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); await page.waitForSelector('.mcard');
await shot('merc');
await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]');

await click('[data-door="board"]'); await page.waitForSelector('[data-testid="poster"]');
await click('[data-testid="poster"][data-diff="hard"], [data-testid="poster"][data-diff="medium"]'); await click('[data-testid="squad-fill"]'); // a longer fight
await click('[data-testid="squad-send"]'); await page.waitForSelector('[data-testid="hold"]');
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click(); // D-0628: End week asks first
await page.waitForSelector('.qstage .actor.foe', { timeout: 30000 });
// catch a merc mid-attack with a bolt in flight (else any attack pose), and shoot at once: the pose lasts a quarter second
const caught = sel => page.waitForFunction(q => !!document.querySelector(q), sel, { polling: 'raf', timeout: 20000 }).then(() => true, () => false);
const got = (await caught('.qstage .bolt')) ? 'attack+bolt' : (await caught('.actor.merc.pose-attack')) ? 'attack' : '';
await shot('battle', false, false);
console.log(`battle caught: ${got || 'no attack pose'}`);
await click('[data-testid="run-speed"] button:has-text("4×")');
await page.waitForSelector('button:has-text("See the reward")', { timeout: 180000 });
await click('button:has-text("See the reward")');
const reward = await page.waitForSelector('.victory2', { timeout: 10000 }).catch(() => null);
if (reward) await shot('reward'); else console.log('reward: not reached');
await click('button:has-text("Continue ▸")');
await page.waitForSelector('[data-testid="result-tiles"]');
await shot('report');

await browser.close();
if (broken.length) console.error('broken images:\n' + broken.join('\n'));
if (errors.length) console.error('console errors:\n' + errors.join('\n'));
if (broken.length || errors.length) process.exit(1);
console.log('ok: roster, merc, battle, reward and report art all loaded');
