// GUI check, E-0388 enemy-type sheets: the board's posters (each type's face), then a quest's stage: the foes walking in (base-1), a foe's
// wind-up or blow (the attack or cast pair), a hurt foe, a corpse in its slot. Fails on a broken image or a console error.
// The game: test/gui/art-v2-save.ts's (seed 3, week 6, planning on the Base screen).
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/foes.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--out DIR]
// The AI stays off (the proxy is blocked): no model calls, no key.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = resolve(arg('--out', join(ROOT, 'test', 'screens', 'foes')));
mkdirSync(OUT, { recursive: true });
if (!existsSync(join(OUT, 'art-v2.json'))) execFileSync('npx', ['tsx', 'test/gui/art-v2-save.ts', OUT], { cwd: ROOT, stdio: 'pipe' });
const saveText = readFileSync(join(OUT, 'art-v2.json'), 'utf8');

const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], broken = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const click = (sel, opts) => page.locator(sel).first().click(opts);
const shot = async (name, full = true) => {
  await page.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
  const bad = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.style.visibility !== 'hidden').map(i => i.getAttribute('src')));
  for (const b of bad) broken.push(`${name}: ${b}`);
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: full });
  console.log(`${join(OUT, name + '.png')}  (${bad.length} broken)`);
};
const caught = sel => page.waitForFunction(q => !!document.querySelector(q), sel, { polling: 'raf', timeout: 40000 }).then(() => true, () => false);

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), saveText);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('[data-testid="hold"]');
await click('[data-door="board"]'); await page.waitForSelector('[data-testid="poster"]'); await shot('board');
console.log('poster art:', await page.evaluate(() => [...document.querySelectorAll('.qb-foe')].map(i => i.getAttribute('src')).join(', ')));
if (await page.locator('[data-testid="squad-fill"]').count() === 0 && await page.locator('button[data-testid="poster"]').count()) await click('button[data-testid="poster"]');
await page.waitForTimeout(300);
await click('[data-testid="squad-send"]'); await page.waitForSelector('[data-testid="hold"]');
await click('button:has-text("End week")');
await page.locator('[data-testid="ew-confirm"]').click();
await page.waitForSelector('.qstage .actor', { timeout: 30000 });
if (await caught('.qstage.walking .actor.foe')) { await page.waitForTimeout(300); await page.locator('.qstage').screenshot({ path: join(OUT, 'stage-walk.png') }); }
await page.waitForSelector('.qstage .actor.foe', { timeout: 30000 });
console.log('foe frames:', await page.evaluate(() => [...new Set([...document.querySelectorAll('.actor.foe .fspr img')].map(i => i.getAttribute('src')))].length));
if (await caught('.actor.foe.pose-windup, .actor.foe.pose-blow')) { await page.locator('.qstage').screenshot({ path: join(OUT, 'stage-foe-attack.png') }); }
if (await caught('.actor.foe.pose-hurt:not(.down)')) await page.locator('.qstage').screenshot({ path: join(OUT, 'stage-foe-hurt.png') });
if (await caught('.actor.foe.down.corpse')) { await page.waitForTimeout(450); await page.locator('.qstage').screenshot({ path: join(OUT, 'stage-corpse.png') }); }
await shot('stage');
await browser.close();
if (broken.length) console.error('broken images:\n' + broken.join('\n'));
if (errors.length) console.error('console errors:\n' + errors.join('\n'));
if (broken.length || errors.length) process.exit(1);
console.log('ok');
