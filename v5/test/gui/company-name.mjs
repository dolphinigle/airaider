// GUI check: the company name (see below). npx vite --port $AIRAIDER_TEST_PORT --strictPort &  (then)  node test/gui/company-name.mjs; the AI stays off.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SEED = arg('--seed', '7');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });

// Playwright's own browser when installed, else the newest headless shell already in the cache (no download needed)
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
// The company's name: picked at a new game (an idea filled in, 🎲 another), shown and renamed on the Prestige screen and in the Settings,
// kept by the autosave. Screenshots to test/screens/company-*.png.
const ok = (c, what) => { if (!c) errors.push(`FAILED: ${what}`); console.log(`${c ? 'ok' : 'FAILED'}  ${what}`); };
const shot = name => page.screenshot({ path: join(OUT, `company-${name}.png`) });
const name = () => page.locator('[data-testid="company-name"]').first().textContent();
await page.goto(URL);
await page.locator('[data-testid="new-game"]').click();
const field = page.locator('[data-testid="company-input"]'), idea = await field.inputValue();
ok(!!idea, `an idea is filled in (${idea})`);
let other = idea;
for (let i = 0; i < 8 && other === idea; i++) { await page.locator('[data-testid="diff-pick"] button:has-text("🎲")').click(); other = await field.inputValue(); }
ok(other !== idea, `the dice deals another (${other})`);
await field.fill('The Grey Owls');
await shot('new');
await page.locator('[data-testid="diff-begin"]').click();
await page.locator('[data-testid="settings-btn"] button').waitFor();
await page.waitForTimeout(500);
await page.locator('[data-testid="settings-btn"] button').click();
ok(await name() === 'The Grey Owls', 'the Settings show the picked name');
await page.locator('[data-testid="settings"] button:has-text("✏️")').first().click();
await shot('settings');
await field.fill('Bastards of the Hill');
await field.press('Enter');
ok(await name() === 'Bastards of the Hill', 'renamed in the Settings with Enter');
await page.locator('[data-testid="settings"] button:has-text("✏️")').first().click();
await field.fill('Nobody');
await field.press('Escape');
ok(await page.locator('[data-testid="settings"]').count() === 1 && await name() === 'Bastards of the Hill', 'Esc cancels the rename and leaves the Settings open');
await page.keyboard.press('Escape');
const prestige = page.locator('[data-testid="topbar"] button', { hasText: '◆' }).first();
if (await prestige.count()) { await prestige.click(); await page.waitForTimeout(400); ok(await name() === 'Bastards of the Hill', 'the Prestige screen shows the name'); await shot('prestige'); }
else console.log('--  no Prestige button in the top bar this week');
await page.waitForTimeout(500);
await page.reload();
await page.locator('[data-testid="continue"]').waitFor();
ok((await page.locator('[data-testid="continue"]').textContent()).includes('Bastards of the Hill'), 'the title screen names the autosave');
await shot('title');
console.log(errors.length ? errors.join('\n') : 'no console errors');
await browser.close();
process.exit(errors.length ? 1 : 0);
