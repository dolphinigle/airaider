// GUI check (D-1103 point 1968): the picked interface sounds in play. A box sounds each find's rarity tune as it
// turns, the best last; a tune cuts the one before; taking a merc out of the squad and putting it back sound apart; a Back or Cancel
// steps back; opening a slot hammers (the hold from hold-build-save.ts). The AI stays off. No screenshots. Exits 1 on a failed check or a console error.
// Point 1972: a merc onto a Job, a relic given, a ticket's card by its rarity. Point 1980: captives, hiring, stars, the board, the week's end, the report's news.
//   the saves: npx tsx test/gui/{quest-player,hold-build,hold,pull}-save.ts <dir> (quest-player: <dir> 7 medium), relic-menu-save.ts <dir>/relics.json,
//   pens-save.ts <dir>/pens.json, popups-save.ts <dir>
//   npx vite --port 5193 --strictPort &; node test/gui/ui-sounds.mjs --dir <dir> --url http://localhost:5193/
import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5193/'), DIR = arg('--dir', '.'), game = f => JSON.parse(readFileSync(join(DIR, f), 'utf8')), save = game('quest-player.json');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: shell }); }
const errors = []; let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
let last = null; // one game open at a time: several animating holds starve the sounds
async function open(state) {
  await last?.close();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); last = ctx;
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
  await ctx.addInitScript(s => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.save', s); } catch { /* */ } }, JSON.stringify(state));
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await p.goto(URL); await p.locator('button:has-text("Continue")').first().click(); await p.waitForTimeout(1500);
  return p;
}
const heard = p => p.evaluate(() => window.__audio.state().heard.filter(x => !/^(loop:|step-|hover$)/.test(x))); // the hold's walkers and the hover tick aside
const after = async (p, f, ms = 500) => { const n = (await heard(p)).length; await f(); await p.waitForTimeout(ms); for (let i = 0; i < 10 && (await heard(p)).length === n; i++) await p.waitForTimeout(250); /* a slow machine */ return (await heard(p)).slice(n); };

const toHold = async g => { const x = await open(g); if (await x.locator('[data-testid="paper"]').count()) await x.locator('.shead button:has-text("←")').first().click(); const b = x.locator('.k-modal-layer button:has-text("Begin")'); if (await b.count()) await b.first().click(); await x.waitForTimeout(600); return x; };
let h;
const part = arg('--part', ''); // 1, 2 or 3: a third of it. One browser at a time (4 cores): run the thirds one after another
if (!part || part === '1') {
const good = (good, tier) => ({ kind: 'goods', good, qty: 1, value: 1, tier });
const p = await open({ ...save, opened: [{ star: 3, worth: 10, contents: [good('wood', 8), good('stone', 0), good('ore', 4)], gold: 12, best: 8, prestige: { at: 5, standing: 'Known' } }] });
await p.waitForSelector('[data-testid="box-reveal"]');
check(!(await heard(p)).includes('prestige'), `a small Prestige rung's box opens without the march (heard: ${(await heard(p)).join(' ')})`);
h = await after(p, () => p.click('[data-testid="box-open"]'), 5500);
const tunes = h.filter(x => x.startsWith('loot-') || x === 'coins-few');
check(tunes.join(' ') === 'coins-few loot-common loot-rare loot-legendary', `gold, then each find by rarity, the best last (heard: ${h.join(' ')})`);
await p.keyboard.press('Escape'); await p.waitForTimeout(400);

const q = await open(save); // the week's paper opens first (point 1558); its Back returns to the quest board
h = await after(q, () => q.locator('.shead button:has-text("←")').first().click()); check(h.includes('back') && !h.includes('click'), `the paper's Back steps back (heard: ${h.join(' ')})`);
await q.waitForSelector('[data-testid="squad-send"]');
const inSquad = q.locator('[data-testid="tray-card"].squad').first(), u = await inSquad.getAttribute('data-u');
h = await after(q, () => inSquad.click()); check(h.includes('unassign') && !h.includes('drop'), `out of the squad (heard: ${h.join(' ')})`);
h = await after(q, () => q.locator(`[data-testid="tray-card"][data-u="${u}"]`).click()); check(h.includes('squad') && !h.includes('drop'), `into the squad (heard: ${h.join(' ')})`);
await q.evaluate(() => { for (const [id, t] of [['b1', '← Back'], ['b2', 'Cancel'], ['b3', 'Close']]) { const x = document.createElement('button'); x.id = id; x.textContent = t; x.style.cssText = 'position:fixed;left:300px;top:' + (200 + 50 * +id[1]) + 'px;z-index:99999'; document.body.append(x); } });
for (const [id, want] of [['b1', 'back'], ['b2', 'back'], ['b3', 'click']]) { h = await after(q, () => q.click('#' + id), 300); check(h.join() === want, `${id} plays ${want} (heard: ${h.join(' ')})`); }

const r = await open(game('hold-build.json'));
const begin = r.locator('.k-modal-layer button:has-text("Begin")'); if (await begin.count()) { await begin.first().click(); await r.waitForTimeout(600); }
if (await r.locator('[data-testid="paper"]').count()) await r.locator('.shead button:has-text("←")').first().click();
await r.waitForSelector('[data-testid="hold"] .hroom'); await r.click('[data-testid="hold-layer"] button[data-v="build"]'); await r.waitForTimeout(500);
h = await after(r, () => r.locator('[data-open]').first().click()); check(h.includes('build') && h.includes('spend') && !h.includes('click'), `opening a slot hammers, and its gold sounds (heard: ${h.join(' ')})`);

const t = await toHold(game('pull-one.json'));
await t.locator('[data-door="unknowns"]').first().click(); await t.waitForTimeout(400);
await t.locator('[data-testid="shelf"] [data-testid^="rv"] button').first().click(); await t.waitForTimeout(500);
h = await after(t, () => t.locator('.cbox button:has-text("Skip")').click()); check(h.filter(x => x.startsWith('loot-')).length === 1, `a ticket's card sounds its rarity, once (heard: ${h.join(' ')})`);
const m = await toHold(game('pull-unknowns.json'));
await m.locator('[data-door="unknowns"]').first().click(); await m.waitForTimeout(400);
h = await after(m, () => m.click('[data-testid="rvall"] button'), 7500); { const l = h.filter(x => x.startsWith('loot-')); const c = await m.locator('.rcard').count(); check(l.length === c && l.at(-1) !== 'loot-common', `${c} tickets, each by its rarity (heard: ${l.join(' ')})`); }
const e = await open(game('relics.json')); if (await e.locator('[data-testid="paper"]').count()) await e.locator('.shead button:has-text("←")').first().click();
await e.locator('[data-testid="relic-stock"] [data-testid="relic-offer"]').nth(1).locator('.rl-thead').click(); await e.waitForSelector('[data-testid="relic-gains"]');
h = await after(e, () => e.locator('[data-testid="relic-give"]').first().click()); check(h.includes('relic') && !h.includes('drop'), `a relic given (heard: ${h.join(' ')})`);
const o = await toHold(game('hold.json'));
await o.click('[data-testid="hold-layer"] button[data-v="jobs"]'); await o.waitForSelector('.jc.hold'); await o.waitForTimeout(500);
h = await after(o, async () => {
  const a = await o.locator('[data-testid="tray-card"]').first().boundingBox();
  await o.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await o.mouse.down(); await o.mouse.move(a.x + a.width / 2 + 30, a.y + a.height / 2 + 30, { steps: 4 }); await o.waitForTimeout(300);
  const g = await o.locator('[data-testid="hold"] .jc.best, [data-testid="hold"] .jc.can').first().boundingBox();
  await o.mouse.move(g.x + g.width / 2, g.y + 20, { steps: 8 }); await o.waitForTimeout(150); await o.mouse.up();
});
check(h.includes('assign') && !h.includes('drop'), `someone dragged onto a Job (heard: ${h.join(' ')})`);
}
if (!part || part === '2') { // point 1980
const c = await toHold(game('pens.json'));
const pens = async () => { await c.locator('.hroom[data-door="cells"]').first().dispatchEvent('click'); await c.click('[data-testid="cells-pens"]'); await c.waitForSelector('[data-testid="pens"]'); };
await pens();
h = await after(c, () => c.locator('[data-testid="convert-thrall"]:enabled').first().click()); check(h.includes('thrall') && !h.includes('click'), `making a thrall starts (heard: ${h.join(' ')})`);
const win = c.locator('[data-testid="convert-merc"]:enabled'); if (await win.count()) { h = await after(c, () => win.first().click()); check(h.includes('win-over'), `winning a captive over starts (heard: ${h.join(' ')})`); } else console.log('skip: no captive here can be won over');
const met = game('pens.json'); met.roster.pens = met.roster.pens.slice(1); // room for one more
const k = await toHold(met);
await k.locator('[data-door="unknowns"]').first().click(); await k.waitForSelector('[data-testid="met-card"]');
h = await after(k, () => k.click('button:has-text("Keep in pen")')); check(h.includes('captive'), `a captive into the pens (heard: ${h.join(' ')})`);
const free = game('pens.json'); free.roster.met = free.roster.met.map(({ captive, ...m }) => m); // the same person, met free
const f = await toHold(free);
await f.locator('[data-door="unknowns"]').first().click(); await f.waitForSelector('[data-testid="met-card"]');
const hireB = f.locator('[data-testid="met-card"] button:has-text("Hire")'); if (await hireB.count()) { h = await after(f, () => hireB.first().click()); check(h.includes('hire'), `someone hired (heard: ${h.join(' ')})`); } else check(false, 'no Hire button');
const g = await open({ ...game('popups-merc.json'), gold: 99999 });
if (await g.locator('[data-testid="paper"]').count()) await g.locator('.shead button:has-text("←")').first().click();
const up = g.locator('[data-testid="starup"] button:enabled'); if (await up.count()) { await up.first().click(); h = await after(g, () => g.click('[data-testid="starup-ok"] button')); check(h.includes('star-up'), `a skill's star raised (heard: ${h.join(' ')})`); } else console.log('skip: no star to raise here');
const b = await toHold(game('pull-one.json'));
await b.locator('[data-door="board"]').first().click(); await b.waitForSelector('[data-testid="poster"]');
const other = b.locator('button[data-testid="poster"]:not(.mine)'); h = await after(b, () => other.first().click()); check(h.includes('poster') && !h.includes('click'), `a quest off the board (heard: ${h.join(' ')})`);
}
if (!part || part === '3') {
const mk = await open({ ...game('pull-one.json'), screen: { name: 'market', from: 'base' } });
if (await mk.locator('[data-testid="paper"]').count()) await mk.locator('.shead button:has-text("←")').first().click();
if (!(await mk.locator('[data-testid="market-stall"]').count())) await mk.locator('[data-door="market"], button:has-text("Market")').first().click();
await mk.locator('[data-testid="mk-rail-building"]:not(.locked)').first().click();
await mk.locator('[data-testid="stall-good"] [data-testid="stall-qty"]').first().fill('2'); await mk.waitForTimeout(200);
h = await after(mk, () => mk.click('[data-testid="mk-buy-all"]')); check(h.join() === 'spend', `the market's Buy all is coins, once (heard: ${h.join(' ')})`);
const w = await toHold(game('hold.json'));
await w.locator('button:has-text("End week")').first().click(); await w.waitForSelector('[data-testid="endweek-confirm"]');
h = await after(w, () => w.keyboard.press('Enter')); check(h.includes('week-end'), `the week ends (heard: ${h.join(' ')})`);
// the report: its popups first, then the news, once; a rung opens no popup
const rep = game('popups-report.json'), entry = (kind, ref) => ({ ...rep.chronicle.at(-1), week: rep.report.week, kind, about: ref ? { ref } : undefined });
for (const [es, want] of [[[entry('enthralled')], 'thrall'], [[entry('enthralled'), entry('left', 'hunger')], 'farewell']]) {
  const n = await open({ ...rep, opened: [], chronicle: [...rep.chronicle, ...es] });
  check(!(await heard(n)).includes(want), `${want}: waits for the popups`);
  check(await n.locator('[data-testid="rung-popup"]').count() === 0, 'a small Prestige rung opens no popup');
  for (let i = 0; i < 4 && await n.locator('.rwp').count(); i++) { await n.keyboard.press('Escape'); await n.waitForTimeout(500); }
  await n.waitForTimeout(1000); const all = await heard(n);
  check(all.filter(x => x === want).length === 1 && !all.includes('prestige'), `the report's news: ${want} (heard: ${all.join(' ')})`);
}
}
await browser.close(); check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`); process.exit(failed ? 1 : 0);
