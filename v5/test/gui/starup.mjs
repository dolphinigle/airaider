// GUI check, Skill Star-up (D-0474, D-0308, D-0468): loads the save `npx tsx test/gui/starup-save.ts <dir>` writes. Opens the first
// D-0632: Skill Star-up is switched off (P.starUp.on false); this check needs it turned on in params.ts to find the Raise buttons.
// merc's card from the Roster (each tile and the card's gauge show Morale now → after, D-0542): the Morale gauge opens the Morale list (D-0541, also from the board's pinned card); the Skill Star-up box shows each skill's next star and cost, a dear step waits (short of gold or
// goods), a cheap one is bought (its toast, the gold drops); then phone width.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/starup.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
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
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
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
await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]'); // a week with no headline opens on its paper (D-1126): put it away
await page.waitForTimeout(800);
for (let i = 0; i < 4; i++) { const b = page.locator('.k-modal-layer button:has-text("Begin")'); if (!(await b.count())) break; await b.first().click(); await page.waitForTimeout(400); }
if (await page.locator('[data-testid="paper"]').count()) { await page.locator('.shead button:has-text("←")').first().click(); await page.waitForSelector('[data-testid="hold"]'); }
await page.locator('[data-door="roster"]').first().click();
// D-0542: each Roster tile shows its Morale (Terror) as now → after this week, beside ⚔ Power
await page.waitForSelector('[data-testid="roster-card"]');
const cards = page.locator('[data-testid="roster-card"]'), arrows = page.locator('[data-testid="roster-card"] [data-testid="morale-arrow"]');
check((await cards.count()) > 0 && (await arrows.count()) === (await cards.count()), 'each Roster tile shows its Morale now → after');
console.log(`  roster arrows: ${(await arrows.allInnerTexts()).join(' | ')}`);
await shot('roster-morale-arrow');
await page.locator('[data-testid="roster-card"] .k-pc.press').first().click(); // the Roster's cards open the card popup (D-0545)
await page.locator('[data-testid="unit-popup"] [data-testid="inspect-open"]').click(); // D-0545: the face opens its card popup; Open card ▸ the full card
await page.waitForSelector('[data-testid="skills"] [data-testid="starup"]');
const ga = page.locator('[data-testid="morale-gauge"] [data-testid="morale-arrow"]');
check((await ga.count()) === 1, 'the merc card Morale gauge label shows now → after');
console.log(`  merc gauge label: ${await page.locator('[data-testid="morale-gauge"] .k-glabel').innerText()}`);
// D-0541: the Morale gauge opens the Morale list (RimWorld's mood tab): a row a source, the total, the next level's need
await page.locator('[data-testid="morale-gauge"]').first().click();
const ml = page.locator('[data-testid="morale-list"]');
await ml.waitFor();
check((await ml.locator('[data-testid="morale-row"]').count()) >= 6, 'the Morale list has a row a need');
check(/not built/.test(await ml.innerText()), 'a need with no building shows why it is 0');
check(/Total/.test(await ml.locator('[data-testid="morale-total"]').innerText()), 'the Morale list ends with the total');
check(/Lv \d+ needs|Top level/.test(await ml.locator('[data-testid="morale-need"]').innerText()), "the Morale list names the next level's need");
await page.waitForTimeout(300); // the popover's fade-in
await shot('merc-morale-list', false);
await page.keyboard.press('Escape');
await page.waitForTimeout(150);
check((await ml.count()) === 0, 'Esc closes the Morale list');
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
// the same list from the quest board's pinned inspector card (one component)
await page.evaluate(() => { const s = JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')); s.screen = { name: 'board' }; localStorage.setItem('airaider.v5.save', JSON.stringify(s)); });
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.locator('button[data-testid="poster"]').first().click(); // pick a quest: the squad picker's tiles show
await page.locator('[data-testid="tray-card"]').first().click({ button: 'right' }); // D-0700: a tray card's right-click opens its unit card
const ins = page.locator('[data-testid="unit-popup"] [data-testid="inspect"]');
await ins.waitFor();
await ins.locator('[data-testid="morale-gauge"]').click();
check((await page.locator('[data-testid="morale-list"] [data-testid="morale-row"]').count()) >= 6, 'the unit card popup opens the same Morale list');
await page.waitForTimeout(300);
await shot('board-inspect-morale-list', false);
await page.keyboard.press('Escape');
await page.setViewportSize({ width: 390, height: 844 });
await shot('merc-starup-phone');
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
check(!wide, 'no horizontal scroll at phone width');

await browser.close();
for (const e of errors) console.log(`console error: ${e}`);
if (errors.length || fails.length) process.exit(1);
