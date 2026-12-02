// GUI check: the AI log (🧾 under the ✍ AI writer, as v4's; in the start screen's ⚙ Options and the top bar's ⚙ drawer) opens on the start screen and in game, lists a faked log, opens a row.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/ailog.mjs [--url http://localhost:$AIRAIDER_TEST_PORT]
// The proxy is faked (route.fulfill): no model calls, no key. Exits 1 on a console error or a missing piece.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`);
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const now = new Date().toISOString();
const recs = [
  { at: now, kind: 'recruit', id: 'm2', provider: 'luna', model: 'gpt-6-luna', ms: 2140, tokensIn: 812, tokensOut: 233, cost: 0.0004, status: 'ok', prompt: { system: 'You name a mercenary.', user: '{"deal":["Mining","Cooking"]}' }, raw: '{"name":"Ines Ashford"}' },
  { at: now, kind: 'abilities', id: 'm2/weak0', provider: 'haiku', model: 'claude-haiku', ms: 1800, tokensIn: 300, tokensOut: 40, status: 'fallback', error: 'timeout', prompt: { system: 'Name a move.', user: '{}' }, raw: '' },
];
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => {
  const p = new globalThis.URL(r.request().url()).pathname;
  if (p === '/ai/log' && r.request().method() === 'GET') return r.fulfill({ json: recs });
  return r.abort();
});
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const fail = m => { console.log('FAIL', m); errors.push(m); };
await page.goto(URL);
await page.locator('[data-testid="options-btn"]').click();
await page.locator('[data-testid="options"] .ai-log-btn').click();
await page.locator('.ailog-panel').waitFor();
if (await page.locator('.al-row').count() !== 2) fail('start screen: expected 2 rows');
if (await page.locator('.k-modal[data-testid="ai-log"] .ailog-panel').count() !== 1) fail('the AI log is not on the kit Modal');
await page.locator('.al-row').first().click();
if (!(await page.locator('.al-detail pre').first().textContent())?.includes('You name a mercenary')) fail('row detail: no SYSTEM text');
await page.screenshot({ path: join(OUT, 'ailog-start.png') });
await page.keyboard.press('Escape');
if (await page.locator('.ailog-panel').count()) fail('Esc did not close the log');
await page.keyboard.press('Escape'); // the Options drawer
await page.getByRole('button', { name: /New company/ }).click();
await page.locator('[data-testid="settings-btn"] button').click();
await page.locator('[data-testid="settings"] .ai-log-btn').click();
await page.locator('.ailog-panel').waitFor();
await page.screenshot({ path: join(OUT, 'ailog-game.png') });
console.log(errors.length ? `errors:\n${errors.join('\n')}` : 'ok: the AI log opens on the start screen and in game');
await browser.close();
process.exit(errors.length ? 1 : 0);
