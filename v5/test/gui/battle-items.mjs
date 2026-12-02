// GUI check (D-1119): battle items show when they act. Loads the save test/gui/battle-items-save.ts writes (Bandages and a Healing draught
// packed, the draught's carrier at 45% HP), sends the squad and watches the run: each packed item on its merc's card in the squad strip,
// the draught's pop over its carrier in the first fight, the Bandages' pop at the patch-up between the fights, both named in the log.
//   npx tsx test/gui/battle-items-save.ts <dir>; AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port 5196 --strictPort &; node test/gui/battle-items.mjs --url http://localhost:5196/ --save <dir>/battle-items.json [--out dir]
// The AI stays off (the /ai/ requests are aborted and the AI set off). A few screenshots only. Exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5196/'), SAVE = arg('--save', 'battle-items.json');
const OUT = arg('--out', join(dirname(fileURLToPath(import.meta.url)), '..', 'screens', 'battle-items'));
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.gfx', 'medium'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const shot = async name => { const f = join(OUT, `${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const seen = (sel, ms = 240000) => page.waitForSelector(sel, { timeout: ms }).then(() => true, () => false);

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(600);
const begin = page.locator('.k-modal-layer button:has-text("Begin the week")');
if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }
await page.waitForSelector('[data-testid="squad-send"]');
await page.locator('[data-testid="squad-send"]').click();
await page.waitForSelector('[data-testid="hold"]');
await page.locator('button:has-text("End week")').first().click();
await page.locator('[data-testid="ew-confirm"]').click();
check(await seen('[data-testid="run-stage"]'), 'the quest player opens');
// every item pop as it appears (they are transient)
await page.evaluate(() => {
  window.__pops = [];
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n instanceof HTMLElement && n.classList.contains('qp-ipop')) window.__pops.push(n.innerText.replace(/\s+/g, ' ')); })
    .observe(document.body, { childList: true, subtree: true });
});
const cards = await page.locator('[data-testid="run-merc-item"]').allInnerTexts();
check(cards.some(t => /Bandages/.test(t)) && cards.some(t => /Healing draught/.test(t)), `each packed item shows on its merc's card (${cards.join(' | ')})`);
/** an item's moment: pause on its pop (the overlay animations hold), a screenshot, the log read while its line is fresh, then resume */
const moment = async (name, file) => {
  const ok = await seen(`.qp-ipop:has-text("${name}")`, 120000);
  if (!ok) return { ok, log: '' };
  await page.keyboard.press('Space');
  const fx = await page.evaluate(() => { const f = window.__stage?.fx; return f ? { parts: f.parts.filter(x => ['#5fd47a', '#d8ffe0', '#ffd24a', '#fff3c0'].includes(x.color)).length, glows: f.glows.length, rings: f.rings.length } : null; });
  console.log(`the stage at ${name}'s pop: ${JSON.stringify(fx)} (heal / buff motes, glows, rings)`);
  await page.waitForTimeout(200);
  await shot(file);
  await page.locator('[data-testid="run-log-btn"] button').first().click();
  await page.waitForTimeout(300);
  const log = await page.locator('.r-log').innerText().catch(() => '');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.keyboard.press('Space');
  return { ok, log };
};
const draught = await moment('Healing draught', '1-draught');
check(draught.ok, 'the Healing draught pops over its carrier when it fires');
check(/🧪 Healing draught/.test(draught.log), 'the log names the draught');
const bandages = await moment('Bandages', '2-bandages');
check(bandages.ok, 'the Bandages pop at the patch-up between the fights');
check(/🩹 Bandages: .* \+\d+ HP more on the patch-up/.test(bandages.log), 'the log names the Bandages and their part of the heal');
const used = await page.locator('[data-testid="run-merc-item"].used').allInnerTexts();
check(used.some(t => /Healing draught/.test(t)), `the used draught is struck out on the card (${used.join(' | ')})`);
const ended = await seen('[data-testid="run-end"]');
check(ended, 'the run ends');
const pops = await page.evaluate(() => window.__pops);
console.log(`item pops: ${pops.join(' / ')}`);
if (ended) await shot('3-end');
check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed || errors.length ? 1 : 0);
