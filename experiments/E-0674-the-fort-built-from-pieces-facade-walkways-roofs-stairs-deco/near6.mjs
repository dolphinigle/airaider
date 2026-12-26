// node near6.mjs <page> <out>   round 10: the fort in both room shapes, whole and near
import { createRequire } from 'module'; const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }); p.on('pageerror', e => console.log(e.message)); await p.goto('file://' + process.argv[2], { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500); const W = 1660;
for (const t of [0, 1]) { const S = t ? 1024 : 784; await p.evaluate(t => FORTDEMO.tall(t), t);
 for (const [n, i, v] of [['fort', 1], ['hall', 0], ['up', 1, [.4, 2 * W, -S]], ['down', 1, [.4, 2.5 * W, 1.4 * S]]]) { await p.evaluate(([i, v]) => { FORTDEMO.outline(FORTDEMO.shapes()[i][1]); v ? FORTDEMO.set(...v) : FORTDEMO.view('fort') }, [i, v]); await p.waitForTimeout(500); for (let k = 0; k < 60 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(100); await p.waitForTimeout(400); await p.screenshot({ path: `${process.argv[3]}/${t ? 't' : 'w'}-${n}.png`, clip: await p.locator('#wrap').boundingBox() }) } }
console.log('missing', await p.evaluate(() => [FORTDEMO.bad(), FORTDEMO.unknown()])); await b.close();
