// The interface tab: every rarity set, box and candidate plays; picks reach the text box; both tabs fit at each width. node check-ui.mjs
import { createRequire } from 'node:module'; import { readdirSync, existsSync } from 'node:fs'; import { homedir } from 'node:os'; import { join } from 'node:path';
const { chromium } = createRequire('/home/irvan/airaider/3/v5/package.json')('playwright');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync);
let b; try { b = await chromium.launch(); } catch { b = await chromium.launch({ executablePath: shell }); }
const errs = [], here = import.meta.dirname, p = await b.newPage({ viewport: { width: 1200, height: 950 } });
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + here + '/raw/page/index.html');
const live = () => p.evaluate(() => __bench.live()); let quiet = [];
for (const [sel, n] of [['.rungs button', 30], ['#tunes button:not(.no), #acts button:not(.no)', 0]]) { const bs = await p.$$(sel); if (n && bs.length !== n) errs.push(`${sel}: ${bs.length}`); let c = 0; for (const x of bs) { await x.click(); let ok = 0; for (let i = 0; i < 12 && !ok; i++) { ok = await live(); if (!ok) await p.waitForTimeout(10); } c += !!ok; if (!ok) quiet.push(await x.textContent()); } console.log(sel, c, 'of', bs.length, 'play'); }
if (quiet.length) console.log('silent:', quiet);
await p.click('[data-lad=C]'); await p.click('[data-s=back][data-l=C]'); await p.click('[data-s=hire][data-l=None]');
await p.click('[data-box=pick]'); await p.waitForTimeout(3300); console.log('box, my pick:', await p.textContent('#boxsay')); await p.click('[data-box=today]'); await p.waitForTimeout(3300); console.log('box, today:', await p.textContent('#boxsay'));
await p.click('[data-all=D]'); await p.waitForTimeout(1300); console.log('all six, lit now:', await p.textContent('.rungs .on')); await p.click('.stopb');
console.log((await p.inputValue('#outui')).split('\n').join(' | '));
for (const w of [1200, 700, 390]) { await p.setViewportSize({ width: w, height: 950 }); for (const t of ['fight', 'ui']) { await p.click('#t-' + t); console.log(w, t, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'small targets', await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.offsetParent && x.offsetHeight < 44).length)); }
  await p.screenshot({ path: `${here}/raw/ui-${w}.png` }); await p.locator('#acts').screenshot({ path: `${here}/raw/acts-${w}.png` }); }
await p.reload(); console.log('after reload:', (await p.inputValue('#outui')).split('\n')[0]); console.log('errors:', errs.length ? errs : 'none'); await b.close();
