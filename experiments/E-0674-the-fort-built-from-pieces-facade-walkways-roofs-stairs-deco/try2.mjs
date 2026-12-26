// node try2.mjs <packed page>   every style loads, nothing missing
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 700, height: 600 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(6000);
for (const s of await p.$$eval('#sets button', b => b.map(x => x.dataset.s))) { await p.evaluate(s => use(s), s); await p.waitForTimeout(700); console.log(s, await p.evaluate(() => [items.filter(o => o.l === 'rooms').length, items.filter(o => o.l === 'rooms' && !im(o.u).naturalWidth).map(o => o.u)])) }
await p.click('[data-t=kit]'); await p.waitForTimeout(500); console.log('kit empty', await p.evaluate(() => [...document.querySelectorAll('[data-k]')].filter(c => c.width === 300 && c.height === 150).map(c => c.dataset.k)), 'errors', er, 'missing', await p.evaluate(() => FORTDEMO.bad())); await b.close();
