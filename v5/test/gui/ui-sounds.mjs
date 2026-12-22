// GUI check (D-1103 point 1968): the picked interface sounds in play. A box sounds its Prestige march, then each find's rarity tune as it
// turns, the best last; a tune cuts the one before; taking a merc out of the squad and putting it back sound apart; a Back or Cancel
// steps back; opening a slot hammers (the hold from hold-build-save.ts). The AI stays off. No screenshots. Exits 1 on a failed check or a console error.
//   npx tsx test/gui/quest-player-save.ts <dir> 7 medium; npx vite --port 5193 --strictPort &; node test/gui/ui-sounds.mjs --save <dir>/quest-player.json --hold <dir>/hold-build.json --url http://localhost:5193/
import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5193/'), save = JSON.parse(readFileSync(arg('--save', 'quest-player.json'), 'utf8'));
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: shell }); }
const errors = []; let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
async function open(state) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
  await ctx.addInitScript(s => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.save', s); } catch { /* */ } }, JSON.stringify(state));
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await p.goto(URL); await p.locator('button:has-text("Continue")').first().click(); await p.waitForTimeout(1500);
  return p;
}
const heard = p => p.evaluate(() => window.__audio.state().heard.filter(x => !/^(loop:|step-|hover$)/.test(x))); // the hold's walkers and the hover tick aside
const after = async (p, f, ms = 500) => { const n = (await heard(p)).length; await f(); await p.waitForTimeout(ms); return (await heard(p)).slice(n); };

const good = (good, tier) => ({ kind: 'goods', good, qty: 1, value: 1, tier });
const p = await open({ ...save, opened: [{ star: 3, worth: 10, contents: [good('wood', 8), good('stone', 0), good('ore', 4)], gold: 12, best: 8, prestige: { at: 5, standing: 'Known' } }] });
await p.waitForSelector('[data-testid="box-reveal"]');
check((await heard(p)).includes('prestige'), `a Prestige box plays the march (heard: ${(await heard(p)).join(' ')})`);
let h = await after(p, () => p.click('[data-testid="box-open"]'), 5500);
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

const r = await open(JSON.parse(readFileSync(arg('--hold', 'hold-build.json'), 'utf8')));
const begin = r.locator('.k-modal-layer button:has-text("Begin")'); if (await begin.count()) { await begin.first().click(); await r.waitForTimeout(600); }
if (await r.locator('[data-testid="paper"]').count()) await r.locator('.shead button:has-text("←")').first().click();
await r.waitForSelector('[data-testid="hold"] .hroom'); await r.click('[data-testid="hold-layer"] button[data-v="build"]'); await r.waitForTimeout(500);
h = await after(r, () => r.locator('[data-open]').first().click()); check(h.includes('build') && !h.includes('click'), `opening a slot hammers (heard: ${h.join(' ')})`);
await browser.close(); check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`); process.exit(failed ? 1 : 0);
