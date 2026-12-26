// node crew.mjs <page>   the crew buttons: two or five workers a room, in every style
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 400, height: 700 } }); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1500);
for (const n of [1, 5, 2]) { await p.click('#crew' + n); for (const s of ['bold']) { console.log(n, s, await p.evaluate(() => items.filter(o => o.l === 'people').length)) } }
await p.setViewportSize({ width: 1400, height: 1000 }); await p.click('#crew1'); for (const v of ['fort', 'three']) { await p.evaluate(v => FORTDEMO.view(v), v); await p.waitForTimeout(900); await p.screenshot({ path: `raw/shots3/crew1-${v}.png`, clip: await p.locator('#wrap').boundingBox() }) } await p.setViewportSize({ width: 400, height: 700 });
console.log('sideways', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await b.close();
