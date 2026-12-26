// node crew.mjs <page>   the crew buttons: two or five workers a room, in every style
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 400, height: 700 } }); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1500);
for (const n of [5, 2]) { await p.click('#crew' + n); for (const s of ['before', 'bold', 'film']) { await p.click(`[data-s=${s}]`); console.log(n, s, await p.evaluate(() => items.filter(o => o.l === 'people').length)) } }
console.log('sideways', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await b.close();
