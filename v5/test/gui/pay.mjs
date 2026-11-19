// GUI check (the designer, 2026-11-20: "i thought quests explicitly say that in the reward ... eg a quest says 50 gold, 3 wood"): the
// poster, the tab and the squad panel show the card's whole reward as gold + materials chips (the squad panel with its CHA factor written),
// and the Reward screen pays the same chips, scaled. A card pays all gold, or gold and its tier's build materials.
//   npx tsx test/gui/pay-save.ts <dir>; AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &; node test/gui/pay.mjs --dir <dir>
// The AI stays off (the proxy is blocked). Screenshots to test/screens/pay-*.png; exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), DIR = arg('--dir', '.');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screens');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const shot = async (name, full = true) => { const f = join(OUT, `pay-${name}.png`); await page.screenshot({ path: f, fullPage: full }); console.log(f); };
const load = async (file, wait) => {
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(join(DIR, file), 'utf8'));
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForTimeout(600);
  const begin = page.locator('.k-modal-layer button:has-text("Begin the week")');
  if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }
  await page.waitForSelector(wait);
};
const r1 = n => Math.round(n * 10) / 10;

// the board: the picked poster's reward chips are the card's, the squad panel's the card's × the squad's CHA
const board = JSON.parse(readFileSync(join(DIR, 'pay-board.json'), 'utf8'));
const q = board.quest.board.find(x => x.id === board.quest.plan.quest), p = q.pay;
await load('pay-board.json', '[data-testid="squad-bar"]');
const poster = page.locator('[data-testid="poster"][aria-current="true"]');
const gold = Number((await poster.locator('[data-testid="pay-gold"]').innerText()).match(/\d+/)?.[0] ?? -1);
check(gold === p.gold, `the poster's gold is the card's gold part (${gold} = ${p.gold})`);
const goods = await poster.locator('[data-testid="pay-good"]').evaluateAll(es => es.map(e => [e.dataset.good, e.innerText.trim()]));
const want = Object.entries(p.materials).map(([g, n]) => [g, String(r1(n))]);
check(JSON.stringify(goods) === JSON.stringify(want), `the poster lists the card's materials with units, written (${goods.map(x => `${x[0]} ${x[1]}`).join(', ')})`);
check(p.kind === 'materials' && want.length > 0, 'the picked card is a materials card (gold and materials)');
const kinds = board.quest.board.map(x => x.pay.kind);
const allGold = board.quest.board.find(x => x.pay.kind === 'gold');
if (allGold) check(Object.keys(allGold.pay.materials).length === 0, `an all-gold card on the board pays only gold (kinds: ${kinds.join(', ')})`);
const cha = await page.locator('[data-testid="squad-cha"]').innerText();
const mult = Number(cha.match(/[\d.]+/)?.[0] ?? NaN);
check(/CHA × \d\.\d\d/.test(cha), `the squad panel writes the CHA factor (${cha.trim()})`);
const sgold = Number((await page.locator('[data-testid="squad-gold"]').innerText()).match(/\d+/)?.[0] ?? -1);
check(sgold === Math.round(p.gold * mult), `the squad panel's gold is the card's × CHA (${sgold} = ${p.gold} × ${mult})`);
const sgoods = await page.locator('[data-testid="squad-bar"] [data-testid="pay-good"]').count();
check(sgoods === want.length, `the squad panel shows the materials too (${sgoods})`);
// the tab of another card shows its reward with goods
const tab = await page.locator('[data-testid="tab-pay"]').first().innerText();
check(/\d/.test(tab), `a quest tab shows its reward (${tab.replace(/\s+/g, ' ').trim()})`);
// the tip on a goods chip says what the goods are
await poster.locator('[data-testid="pay-good"] .k-chip').first().hover();
await page.waitForTimeout(400);
const tipText = await page.locator('[role="tooltip"], .k-tip').allInnerTexts().then(x => x.join(' '));
check(/build materials/.test(tipText), `the goods chip's tip says what it is (${tipText.replace(/\s+/g, ' ').slice(0, 80)})`);
await shot('board');

// the Reward screen: the same chips, the card's × the share banked × the squad's CHA
const rw = JSON.parse(readFileSync(join(DIR, 'pay-reward.json'), 'utf8')), po = rw.quest.run.payout;
await load('pay-reward.json', '[data-testid="loot"]');
await page.waitForTimeout(1500); // the gold counts up
const rgold = Number((await page.locator('[data-testid="reward-gold"]').innerText()).match(/\d+/)?.[0] ?? -1);
check(rgold === po.gold && po.gold === rw.quest.run.paid, `the Reward screen's gold is the paid gold (${rgold} = ${po.gold})`);
const rgoods = await page.locator('[data-testid="reward-pay-good"]').evaluateAll(es => es.map(e => [e.dataset.good, e.innerText.trim()]));
const rwant = Object.entries(po.materials).map(([g, n]) => [g, String(r1(n))]);
check(rwant.length > 0 && JSON.stringify(rgoods) === JSON.stringify(rwant), `the Reward screen lists the reward's materials (${rgoods.map(x => `${x[0]} ${x[1]}`).join(', ')})`);
const k = po.share * po.cha;
check(Object.entries(rw.quest.run.quest.pay.materials).every(([g, n]) => Math.abs((po.materials[g] ?? 0) - Math.round(n * k * 100) / 100) < 1e-9), `the paid materials are the card's × ${k.toFixed(3)} (share ${po.share.toFixed(3)} × CHA ${po.cha.toFixed(2)})`);
await shot('reward');
await page.setViewportSize({ width: 390, height: 844 });
await shot('reward-phone');
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
check(!wide, 'no horizontal scroll at phone width');

check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed ? 1 : 0);
