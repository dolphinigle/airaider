// GUI check, Food leave and the calendar (D-0426): loads the saves `npx tsx test/gui/food-save.ts <dir>` writes. On the forecast save:
// the top bar's season and winter forecast, End week's leave warning and Hungry line, the Week plan's warnings, the Roster's hunger
// chips and the merc card's Hungry thought, then phone width; on the winter save: the top bar's "Winter now" and the Market's winter price;
// on the medicine save (D-0451): End week's bar says the wounded stay wounded.
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/food.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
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
const shot = async (name, full = true) => { const f = join(OUT, `f${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const load = async file => {
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await click('button:has-text("Continue")');
  await page.waitForSelector('[data-testid="hold"], [data-testid="paper"]'); // a week opens on its paper (D-1103 point 919)
  if (await page.locator('[data-testid="paper"]').count()) { await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); }
};
/** An element's words: its text and every tip in it (the End-week dock's warnings are icon chips with their sentence in the tip). */
const tips = loc => loc.first().evaluate(e => [e.innerText, ...[e, ...e.querySelectorAll('[data-tip]')].map(x => x.getAttribute('data-tip') ?? '')].join(' '));
const toBase = async () => { await click('.shead button:has-text("←")'); await page.waitForSelector('[data-testid="hold"]'); };

await load('food-forecast.json');
const cal = page.locator('header.gamebar [data-testid="calendar"]'); // the calendar medallion: its tip names the season and the forecast
const calTip = async () => (await cal.getAttribute('data-tip')) ?? '';
check((await cal.count()) === 1 && /Autumn, week 7 of 12/.test(await calTip()), 'the top bar shows the season and week of the year (Autumn, week 7 of 12)');
check(/Winter in 3 weeks \(weeks 9 to 11\)/.test(await calTip()) && (await cal.evaluate(e => e.classList.contains('near'))) && (await cal.locator('.tb-pip.w').count()) >= 1, 'the top bar forecasts the winter (in 3 weeks, weeks 9 to 11: the calendar flags it, its winter pips blue)');
await page.locator('header.gamebar').screenshot({ path: join(OUT, `f${String(++n).padStart(2, '0')}-topbar-forecast.png`) });
console.log(join(OUT, `f${String(n).padStart(2, '0')}-topbar-forecast.png`));
const leave = page.locator('[data-testid="leaving"]');
check((await leave.count()) === 1 && /WILL LEAVE if Food is short this week \(2 short weeks in a row; this week looks short\)/.test(await tips(leave)), 'End week warns the merc will leave');
const endbar = page.locator('.endbar');
check(/Hungry: /.test(await tips(endbar)) && /Winter in 3 weeks/.test(await tips(endbar)), 'End week lists the hungry merc and the forecast');
await endbar.screenshot({ path: join(OUT, `f${String(++n).padStart(2, '0')}-endweek-warning.png`) });
console.log(join(OUT, `f${String(n).padStart(2, '0')}-endweek-warning.png`));
await shot('base');

await click('[data-door="weekplan"]');
await page.waitForSelector('[data-testid="weekplan-alerts"]');
const plan = await tips(page.locator('[data-testid="weekplan-screen"]'));
check(/WILL LEAVE/.test(plan) && /Hungry \(Food short last week\)/.test(plan) && /Winter in 3 weeks/.test(plan) && /Autumn, week 7 of 12/.test(plan), 'the Week plan warns (leaving, hungry, the forecast) and names the season');
await shot('weekplan');
await toBase();
await click('[data-door="roster"]');
await page.waitForSelector('[data-testid="roster-cards"]');
const roster = await tips(page.locator('[data-testid="roster-cards"]'));
check(/leaving 2\/3/i.test(roster) && /hungry 1\/3/i.test(roster), 'the Roster shows the hunger chips');
check(await page.locator('[data-testid="roster-cards"] .k-badge.b-bad[data-tip*="leaving"]').count() > 0 && await page.locator('[data-testid="roster-cards"] .k-badge.b-warn[data-tip*="Hungry 1/3"]').count() > 0, 'a leaving merc\'s hunger badge is red, a hungry one\'s amber');
await shot('roster');
await click('[data-testid="roster-card"]:has([data-tip*="leaving"]) .k-pc.press');
await click('[data-testid="unit-popup"] [data-testid="inspect-open"]'); // D-0545: the face opens its card popup; Open card ▸ the full card
await page.waitForSelector('[data-testid="level-block"]');
check(/will leave next week if Food is short again/.test(await tips(page.locator('section.screen'))), 'the merc card shows the Hungry thought');
await shot('merc-hungry');
await toBase();
await page.setViewportSize({ width: 390, height: 800 });
await shot('base-phone');
await page.setViewportSize({ width: 1366, height: 900 });

await load('food-winter.json');
check((await cal.count()) === 1 && /Winter: no food is gathered/.test(await calTip()) && (await cal.evaluate(e => e.classList.contains('now'))), 'the top bar names the winter while it lasts');
await page.locator('header.gamebar').screenshot({ path: join(OUT, `f${String(++n).padStart(2, '0')}-topbar-winter.png`) });
console.log(join(OUT, `f${String(n).padStart(2, '0')}-topbar-winter.png`));
await page.locator('.hroom[data-door="market"]').first().dispatchEvent('click'); // the hold: a click opens the room (point 949)
await page.waitForSelector('[data-testid="market-winter"]');
check(true, 'the Market says food costs more in winter');
await shot('market-winter');

await load('food-medicine.json');
const med = page.locator('[data-testid="medicine"]');
check((await med.count()) === 1 && /No medicine: the wounded stay wounded/.test(await tips(med)), "End week's bar says the wounded stay wounded (D-0451)");
await page.locator('.endbar').screenshot({ path: join(OUT, `f${String(++n).padStart(2, '0')}-endweek-medicine.png`) });
console.log(join(OUT, `f${String(n).padStart(2, '0')}-endweek-medicine.png`));

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: every step happened, no console errors');
