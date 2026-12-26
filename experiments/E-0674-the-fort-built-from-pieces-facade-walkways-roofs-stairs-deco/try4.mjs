// node try4.mjs <packed index.html> [tier]   the page's own buttons, every shape, forty random clicks on + and -, phone widths
import { createRequire } from 'module';
const { chromium } = await import('./browser.mjs');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1400, height: 950 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); p.setDefaultTimeout(120000); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2500);
console.log('drawn from sheets:', await p.evaluate(() => FORTDEMO.ready()), 'missing', await p.evaluate(() => FORTDEMO.bad()));
for (const q of await p.locator('#shapes button').all()) { await q.click(); await p.waitForTimeout(150) } for (const n of ['#crew1', '#crew5', '#crew2', '#depth0', '#depth1', '#depth2', '#seams', '#seams', '#rim', '#rim']) await p.click(n);
if (process.argv[3]) await p.click('#tier' + process.argv[3]); await p.click('#build'); let n = 0; for (let i = 0; i < 40; i++) n += await p.evaluate(i => FORTDEMO.poke(i*7919), i); console.log('added or removed', n, 'names never drawn:', await p.evaluate(() => FORTDEMO.unknown())); await p.waitForTimeout(400); await p.click('#build');
for (const w of [1400, 720, 400]) { await p.setViewportSize({ width: w, height: 900 }); for (const t of ['how', 'kit', 'demo']) { await p.click(`[data-t=${t}]`); await p.waitForTimeout(80); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log('sideways', w, t, o) } }
console.log('empty pictures in the kit:', await p.evaluate(async () => { document.querySelector('[data-t=kit]').click(); await new Promise(r => setTimeout(r, 600)); return [...document.querySelectorAll('[data-k]')].filter(c => c.width === 300 && c.height === 150).map(c => c.dataset.k) }));
console.log('errors', er); await b.close();
