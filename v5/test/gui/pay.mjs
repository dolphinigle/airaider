// GUI check (the designer, 2026-11-20: "i can give a quest that deals 80 gold and 10 wood"): the poster, the tab and the squad panel
// show the card's whole reward, its gold and each drop slot as dealt (a material with its count and name, an Unknown with its kind), the
// squad panel the gold x the squad's CHA, written; the Reward screen the gold paid and the materials as dealt.
//   npx tsx test/gui/pay-save.ts <dir>; AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &; node test/gui/pay.mjs --dir <dir>
// The AI stays off (the proxy is blocked). Screenshots to test/screens/pay-*.png; exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.');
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
  // the week opens on its paper first: back to the board when the board is what is waited for
  if (/squad-bar|poster/.test(wait) && !(await page.locator(wait).count())) { const back = page.locator('.shead button:has-text("←")'); if (await back.count()) await back.first().click(); }
  await page.waitForSelector(wait);
};
// the engine's questGold and questDrops (quest/board.ts): the fights', the treasure's and a gold prize, × Favourable Omens; a drop prize and the treasure's drops
const lineGold = q => q.nodes.reduce((a, n) => a + (n.kind === 'check' ? (n.prize?.kind === 'gold' ? n.prize.amount : 0) : (n.gold ?? 0)), 0);
const questGold = q => Math.round(lineGold(q) * (q.goldMult ?? 1));
const questDrops = q => q.nodes.flatMap(n => (n.kind === 'check' ? (n.prize?.kind === 'drop' ? [n.prize.drop] : []) : n.kind === 'treasure' ? n.drops : []));
const dropText = d => (d.kind === 'goods' ? `${d.qty} ${d.good}` : `${d.ticket.kind} Unknown`);

// the board: the picked poster shows its gold and each drop slot as dealt, written; the squad panel the gold × the squad's CHA
const board = JSON.parse(readFileSync(join(DIR, 'pay-board.json'), 'utf8'));
const q = board.quest.board.find(x => x.id === board.quest.plan.quest), drops = questDrops(q);
await load('pay-board.json', '[data-testid="squad-bar"]');
// D-1103 point 964: the picked poster carries the route; its gold and drops sit beside Send in the squad panel, as pictures
const bar = page.locator('[data-testid="squad-bar"]');
const kinds = await bar.locator('[data-testid="reward-drop"]').evaluateAll(es => es.map(e => e.getAttribute('data-good') ?? e.getAttribute('data-kind')));
check(drops.length > 0 && drops.every((d, k) => kinds[k] === (d.kind === 'goods' ? d.good : d.kind)), `the squad panel shows each drop slot as dealt (${kinds.join(' · ')})`);
check(drops.some(d => d.kind === 'goods'), 'the picked card carries a material slot');
const cha = await page.locator('[data-testid="squad-cha"]').innerText();
const mult = Number(cha.match(/[\d.]+/)?.[0] ?? NaN);
check(/×\d\.\d\d charm/.test(cha), `the squad panel writes the charm factor (${cha.replace(/\s+/g, ' ').trim()})`);
const sgold = Number((await page.locator('[data-testid="squad-gold"]').innerText()).match(/\d+/)?.[0] ?? -1);
check(Math.abs(sgold - questGold(q) * mult) <= 1, `the squad panel's gold is the card's × CHA (${sgold} ≈ ${questGold(q)} × ${mult})`);
const tab = await page.locator('[data-testid="tab-pay"]').first().innerText();
check(/\d/.test(tab), `a quest tab shows its reward (${tab.replace(/\s+/g, ' ').trim()})`);
await bar.locator('[data-testid="reward-drop"]').first().hover();
await page.waitForTimeout(400);
const tipText = await page.locator('[role="tooltip"], .k-tip').allInnerTexts().then(x => x.join(' '));
check(/part of the reward/.test(tipText), `a drop's tip says it is part of the reward (${tipText.replace(/\s+/g, ' ').slice(0, 90)})`);
await shot('board');

// the Reward screen: the gold paid (banked × omens × CHA) and the drops as dealt
const rw = JSON.parse(readFileSync(join(DIR, 'pay-reward.json'), 'utf8')), run = rw.quest.run;
await load('pay-reward.json', '[data-testid="loot"]');
await page.waitForTimeout(1500); // the gold counts up
const rgold = Number((await page.locator('.rw-gold').innerText()).match(/\d+/)?.[0] ?? -1);
check(rgold === run.paid && run.paid === Math.round(run.banked.gold * run.payout.omens * run.payout.cha), `the Reward screen's gold is the paid gold, banked × omens × CHA (${rgold})`);
const rgoods = (await page.locator('[data-testid="reward-pay-good"]').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());
const rwant = Object.entries(run.banked.goods).map(([g, n]) => `${n} ${g}`);
check(rwant.length > 0 && JSON.stringify(rgoods) === JSON.stringify(rwant), `the Reward screen lists the materials as dealt (${rgoods.join(', ')})`);
const dealt = questDrops(run.quest).flatMap(d => (d.kind === 'goods' ? [[d.good, d.qty]] : [])), banked = run.banked.goods;
check(run.result !== 'win' || dealt.every(([g]) => banked[g] === dealt.filter(x => x[0] === g).reduce((a, x) => a + x[1], 0)), 'a win brings every material slot home whole');
await shot('reward');
await page.setViewportSize({ width: 390, height: 844 });
await shot('reward-phone');
const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
check(!wide, 'no horizontal scroll at phone width');

check(!errors.length, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed ? 1 : 0);
