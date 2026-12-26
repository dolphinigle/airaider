// node shots4.mjs <page> <out> [shape,...|all]   the whole fort in each shape, then close views of what round 7 changed; one browser, a few pages
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1500);
const ready = async () => { for (let i = 0; i < 40 && !(await p.evaluate(() => FORTDEMO.ready())); i++) await p.waitForTimeout(100); await p.waitForTimeout(350) }, W = 1440, S = 784;
const snap = async n => { await ready(); await p.screenshot({ path: `${process.argv[3]}/${n}.png`, clip: await p.locator('#wrap').boundingBox() }) };
const n = await p.evaluate(() => FORTDEMO.shapes().length), want = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',').map(Number) : [...Array(n).keys()];
for (const i of want) { await p.evaluate(i => { FORTDEMO.outline(FORTDEMO.shapes()[i][1]); FORTDEMO.view('fort') }, i); await snap('shape-' + i) }
await p.evaluate(() => FORTDEMO.outline(FORTDEMO.shapes()[0][1]));
for (const [k, z, x, y] of [['corner', .55, 0, -500], ['tower', .4, 1.5 * W, -3 * S - 200], ['pit', .5, 1 * W + 200, S * 1.1], ['eave', .5, 0, -2 * S + 40]]) { await p.evaluate(q => FORTDEMO.set(...q), [z, x, y]); await snap('near-' + k) }
console.log('errors', er, 'missing', await p.evaluate(() => FORTDEMO.bad())); await b.close();
