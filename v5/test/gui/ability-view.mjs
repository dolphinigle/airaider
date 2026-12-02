// GUI check (D-1149, D-1103 point 626): the merc card's ability shows its hit ("8 every 2s"), its single-target damage a second, its
// damage type, and its mods as named chips whose tip opens on hover and on a tap (focus). Saves the card's ability block to test/screens/.
//   npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/ability-view.mjs [--url http://localhost:$AIRAIDER_TEST_PORT] [--seed 7]
// The AI stays off (the proxy is blocked): no model calls, no key. Exits 1 on any failure.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SEED = arg('--seed', '7');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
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
const fails = [];
page.on('pageerror', e => fails.push(String(e)));
const click = (sel, opts) => page.locator(sel).first().click(opts);

await page.goto(URL);
await page.evaluate(() => localStorage.removeItem('airaider.v5.save'));
await page.reload();
await click('[data-testid="options-btn"]');
await page.fill('input.seed', SEED);
await page.keyboard.press('Escape');
await click('[data-testid="new-game"]');
await page.waitForSelector('[data-testid="tray-card"]');
// a merc's card: a right click on its tray card opens the unit popup (D-1102 point 2), whose Open card leads to the full card
await page.locator('[data-testid="tray-card"]').first().click({ button: 'right' });
await page.waitForSelector('[data-testid="unit-popup"]');
if (await page.locator('[data-testid="unit-popup"] [data-testid="inspect-open"]').count()) { await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); await page.waitForSelector('.mcard'); }

const ab = page.locator('[data-testid="abilities"]').first();
const hit = (await ab.locator('[data-testid="ability-hit"]').innerText()).replace(/\s+/g, ' ');
console.log(`hit row: ${hit}`);
if (!/\d+(\.\d)? every \d+(\.\d)?s/.test(hit)) fails.push(`no "N every Ns" in the hit row: ${hit}`);
if (!/\d+(\.\d)? a second/.test(hit)) fails.push(`no "N a second" in the hit row: ${hit}`);
if (!/Physical|Fire|Frost|Lightning|Dark|Spirit/.test(hit)) fails.push(`no damage type in the hit row: ${hit}`);
const mods = ab.locator('[data-testid="ability-mod"]'), nm = await mods.count();
console.log(`mods: ${nm} (${(await mods.allInnerTexts()).map(x => x.trim()).join(', ')})`);
if (!nm) fails.push('no mod chips on the first merc');
else {
  const tipShown = async () => page.locator('#tip').evaluate(e => (e.hidden ? '' : e.textContent ?? '')).catch(() => '');
  await mods.first().hover(); await page.waitForTimeout(150);
  const over = await tipShown();
  console.log(`hover tip: ${over}`);
  const name = (await mods.first().innerText()).split('\n').pop().trim(); // the chip: its icon, then its name
  if (!over.startsWith(name) || over.length <= name.length) fails.push(`hover: the mod tip did not open with its name and words (${over})`);
  await page.mouse.move(5, 5); await page.waitForTimeout(100);
  await mods.first().focus(); await page.waitForTimeout(150); // a tap focuses the chip; the tip layer shows a focused tip
  const tapped = await tipShown();
  console.log(`focus tip: ${tapped}`);
  if (!tapped.startsWith(name)) fails.push('focus: the mod tip did not open');
  await mods.first().evaluate(e => e.blur()); await page.mouse.move(5, 5); await page.waitForTimeout(150);
}
const f = join(OUT, 'ability-view-card.png');
await ab.screenshot({ path: f });
console.log(f);
await browser.close();
if (fails.length) { console.error(`FAIL\n${fails.join('\n')}`); process.exit(1); }
console.log('ok');
