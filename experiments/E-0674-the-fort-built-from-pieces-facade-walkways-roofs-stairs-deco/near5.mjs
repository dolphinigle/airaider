// node near5.mjs <page> <out>   round 9: the walls between rooms from near
import { createRequire } from 'module'; const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }); p.on('pageerror', e => console.log(e.message)); await p.goto('file://' + process.argv[2], { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
const W = 1660, S = 784, V = [['w-up', 0, .42, 2 * W, -S], ['w-end', 0, .5, .3 * W, -600], ['w-down', 1, .42, 2.5 * W, 1100], ['w-roof', 0, .4, .5 * W, -1700]];
for (const [n, i, z, x, y] of V) { await p.evaluate(([i, z, x, y]) => { FORTDEMO.outline(FORTDEMO.shapes()[i][1]); FORTDEMO.set(z, x, y) }, [i, z, x, y]); for (let k = 0; k < 40 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(100); await p.waitForTimeout(400); await p.screenshot({ path: `${process.argv[3]}/${n}.png`, clip: await p.locator('#wrap').boundingBox() }) }
await b.close();
