// node shape.mjs <page>   the shape buttons and the Side by side tab, at three widths
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2000);
for (const n of [720, 800]) { await p.click('#h' + n); console.log(n, await p.evaluate(() => [RH, S, items.length, FORTDEMO.bad().length])) }
await p.click('[data-t=side]'); await p.waitForTimeout(500);
for (const w of [1400, 720, 400]) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(200); console.log(w, 'sideways', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'pictures', await p.evaluate(() => [...document.querySelectorAll('img[src*=shape]')].filter(i => i.offsetWidth && i.naturalWidth).length)) }
console.log('errors', er); await b.close();
