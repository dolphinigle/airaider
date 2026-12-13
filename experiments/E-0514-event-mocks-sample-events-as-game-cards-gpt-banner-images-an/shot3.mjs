import { chromium } from '/home/irvan/airaider/4/v5/node_modules/playwright/index.mjs';
const D = '/tmp/claude-1000/-home-irvan-airaider-1/8f3b2ebd-0084-4106-a6ee-1689b2d2aa51/scratchpad/ev';
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + D + '/index.html');
for (let y = 0; y < 3000; y += 400) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(100); }
await p.evaluate(() => scrollTo(0, 0));
await p.waitForTimeout(1300); // first bubble popped (600 + 450 typing)
const arts = await p.$$('#cards2 .art');
for (let i = 0; i < arts.length; i++) await arts[i].screenshot({ path: `${D}/o-light-${i}.png` });
await p.click('.olt button[data-o="dark"]'); await p.waitForTimeout(200);
for (let i = 0; i < 2; i++) await arts[i].screenshot({ path: `${D}/o-dark-${i}.png` });
// bubble timeline on the first card: typing, said, out
const tl = [];
for (const t of [0, 500, 900, 1800, 2700, 3300]) { await p.click('#cards2 .scene'); }
await p.click('#cards2 .scene'); const t0 = Date.now();
for (const t of [300, 800, 1500, 2500, 3000, 3600, 6000, 8000]) { await p.waitForTimeout(t - (Date.now() - t0)); tl.push([t, await p.$$eval('#cards2 .ev:first-child .bb', x => x.map(b => b.className + ':' + b.textContent))]); }
console.log('errors', errs); console.log(JSON.stringify(tl));
await b.close();
