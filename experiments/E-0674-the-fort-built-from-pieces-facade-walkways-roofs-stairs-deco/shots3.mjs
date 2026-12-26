// node shots3.mjs <page> <out>   both room shapes: the whole fort (small view), four rooms, one room; then the controls and phone widths
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1200);
for (const n of [720, 800]) for (const v of ['fort', 'three', 'one']) { await p.evaluate(([n, v]) => { FORTDEMO.shape(n); FORTDEMO.view(v) }, [n, v]); await p.waitForTimeout(700); await p.screenshot({ path: `${process.argv[3]}/${n}-${v}.png`, clip: await p.locator('#wrap').boundingBox() }) }
for (const [n, z, x, y] of [['ends', .42, 400, -500], ['top', .36, 3600, -2700], ['deep', .36, 3300, 900]]) { await p.evaluate(a => FORTDEMO.set(...a), [z, x, y]); await p.waitForTimeout(600); await p.screenshot({ path: `${process.argv[3]}/800-${n}.png`, clip: await p.locator('#wrap').boundingBox() }) }
console.log('errors', er, 'missing', await p.evaluate(() => FORTDEMO.bad())); await b.close();
