// node near7.mjs <page> <out>   round 11: the three stairs in place, near
import { createRequire } from 'module'; const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1100, height: 1050 } }); p.on('pageerror', e => console.log(e.message)); await p.goto('file://' + process.argv[2], { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
for (const n of [0, 1, 2]) { await p.evaluate(n => { FORTDEMO.outline(FORTDEMO.shapes()[1][1]); FORTDEMO.stair(n); FORTDEMO.set(.75, 1660, -440) }, n); await p.waitForTimeout(500); for (let k = 0; k < 60 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(100); await p.waitForTimeout(400); await p.screenshot({ path: `${process.argv[3]}/stair-${n}.png`, clip: await p.locator('#wrap').boundingBox() }) }
await b.close();
