// GUI check, the save slots (FT-060, the designer: "also add save slots to v5"): loads the week-12 game `npx tsx test/gui/saves-save.ts <file>`
// writes as the autosave, saves it to slot 1 by name from the ⚙ Settings drawer, starts a new company (week 1), loads slot 1 back (it asks
// first) and checks the week and gold came back; then the title screen's Load game lists the slot and loads it, a save over a filled
// slot and a delete ask first, and a full store shows the clear message and leaves the slot empty.
//   AI_PROXY_PORT=1 npx vite --port 5197 --strictPort &   (then)   npx tsx test/gui/saves-save.ts /tmp/saves12.json && node test/gui/saves.mjs --save /tmp/saves12.json [--out <dir>] [--url http://localhost:5197/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save', ''), OUT = arg('--out', join(ROOT, 'test', 'screens'));
if (!SAVE) { console.log('usage: node test/gui/saves.mjs --save <file from saves-save.ts>'); process.exit(2); }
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
const shot = async (name, full = false) => { const f = join(OUT, `s${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
// after Continue or a load: the week's paper put away (it opens by itself, D-1126) and any popup the week opens with closed
async function settle(wait = '[data-testid="hold"]') {
  await page.waitForTimeout(400);
  for (let i = 0; i < 6; i++) {
    if (await page.locator('.k-modal-layer').count()) await page.locator('.k-modal-layer button:has-text("×")').first().click();
    else if (await page.locator('[data-testid="paper"]').count()) await click('.shead button:has-text("←")');
    else break;
    await page.waitForTimeout(300);
  }
  await page.waitForSelector(wait);
}
const barWeek = async () => Number(await page.locator('[data-testid="calendar"] .tb-med b').first().textContent());
const autoWeek = () => page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save') ?? 'null')?.week ?? null);
const settings = async () => { await click('[data-testid="settings-btn"] button'); await page.waitForSelector('[data-testid="save-slots"]'); };

// the week-12 game as the autosave, no slots
await page.goto(URL);
await page.evaluate(s => { for (const k of Object.keys(localStorage)) if (k.startsWith('airaider.v5.slot.')) localStorage.removeItem(k); localStorage.setItem('airaider.v5.save', s); }, readFileSync(SAVE, 'utf8'));
await page.reload();
await page.waitForSelector('[data-testid="continue"]', { timeout: 5000 }).catch(() => {}); // the saves' store opens first (point 1515)
check(await page.locator('[data-testid="continue"]').count() === 1, 'the title screen shows the autosave (Continue)');
await click('button:has-text("Continue")');
await settle();
check(await barWeek() === 12, `the game opens on week 12 (${await barWeek()})`);

// save to slot 1 by name
await settings();
await page.fill('[data-testid="slot-name"]', 'Week twelve run');
await click('[data-testid="slot-save-1"]');
await page.waitForTimeout(200);
const row1 = await page.locator('[data-testid="slot-1"]').innerText();
check(/Week twelve run/.test(row1) && /12/.test(row1) && /777/.test(row1), `slot 1 shows its name, week and gold (${row1.replace(/\s+/g, ' ')})`);
await shot('settings-slots');
// a save over the filled slot asks first; No keeps it
await click('[data-testid="slot-save-1"]');
check(/Overwrite Week twelve run\?/.test(await page.locator('[data-testid="slot-1"]').innerText()), 'saving over slot 1 asks first');
await click('[data-testid="slot-1"] button:has-text("No")');

// a new company: week 1
await page.keyboard.press('Escape');
await settings();
await click('[data-testid="settings"] button:has-text("Title screen")');
await click('[data-testid="new-game"]');
await click('[data-testid="diff-begin"]');
await settle();
check(await barWeek() === 1, `a new company is on week 1 (${await barWeek()})`);

// load slot 1 back from the game: it asks first
await settings();
await click('[data-testid="slot-load-1"]');
check(/Load it\?/.test(await page.locator('[data-testid="slot-1"]').innerText()), 'loading over the game in play asks first');
await shot('settings-load-ask');
await click('[data-testid="slot-yes-1"]');
await settle();
check(await barWeek() === 12, `slot 1 loaded back: week 12 (${await barWeek()})`);
check(await autoWeek() === 12, 'the loaded game is the autosave now');
check(/777/.test(await page.locator('[data-testid="topbar"]').innerText()), 'its gold came back (777)');

// the title screen's Load game: lists slot 1 and loads it (no ask: no game in play)
await settings();
await click('[data-testid="settings"] button:has-text("Title screen")');
await page.evaluate(() => { const g = JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')); g.week = 3; localStorage.setItem('airaider.v5.save', JSON.stringify(g)); });
await page.reload();
await page.waitForSelector('[data-testid="load-game"]');
await shot('title');
await click('[data-testid="load-game"]');
await page.waitForSelector('[data-testid="slots"] [data-testid="save-slots"]');
check(await page.locator('[data-testid="slots"] [data-testid="slot-save-1"]').count() === 0, 'the title screen saves nothing (no game in play)');
await shot('title-load-game');
await click('[data-testid="slots"] [data-testid="slot-load-1"]');
await settle();
check(await barWeek() === 12, `the title screen's Load game loads slot 1: week 12 (${await barWeek()})`);

// D-1103 point 1515: the saves live in IndexedDB: localStorage full, a slot still saves, and a reload still finds it (and the live game)
await settings();
const filled = await page.evaluate(() => {
  const chunk = 'x'.repeat(256 * 1024); let i = 0;
  try { for (; i < 400; i++) localStorage.setItem(`zz.fill.${i}`, chunk); } catch { /* full */ }
  let small = 'x'.repeat(1024); try { for (let j = 0; j < 4000; j++) localStorage.setItem(`zz.fill.s${j}`, small); } catch { /* full */ }
  return i;
});
await click('[data-testid="slot-save-2"]');
await page.waitForTimeout(300);
const msg = await page.locator('[data-testid="slot-msg"]').count() ? await page.locator('[data-testid="slot-msg"]').innerText() : '';
check(!/Not enough storage/.test(msg) && !/Empty/.test(await page.locator('[data-testid="slot-2"]').innerText()), `localStorage full (${filled} chunks), slot 2 still saves ("${msg}")`);
await shot('full-local');
await page.reload(); await page.waitForTimeout(800);
check(await page.evaluate(() => window.__airaiderSaves.getItem('airaider.v5.slot.2') !== null && window.__airaiderSaves.getItem('airaider.v5.save') !== null), 'after a reload slot 2 and the live game are still there');
check(await page.evaluate(() => localStorage.getItem('airaider.v5.save') === null), 'no save is left in localStorage');
await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('zz.fill.')) localStorage.removeItem(k); });
await page.reload(); await page.waitForSelector('[data-testid="continue"]');
await click('button:has-text("Continue")'); await settle();
await settings();

// delete asks first; Yes empties the slot
await click('[data-testid="slot-del-1"]');
check(/Delete Week twelve run\?/.test(await page.locator('[data-testid="slot-1"]').innerText()), 'delete asks first');
await click('[data-testid="slot-yes-1"]');
check(/Empty/.test(await page.locator('[data-testid="slot-1"]').innerText()), 'slot 1 deleted');
check(await page.evaluate(() => window.__airaiderSaves.getItem('airaider.v5.slot.1') === null && window.__airaiderSaves.getItem('airaider.v5.slot.1.meta') === null), 'its keys are gone');

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
