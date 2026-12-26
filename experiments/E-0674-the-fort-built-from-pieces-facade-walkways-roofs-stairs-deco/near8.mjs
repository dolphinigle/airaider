// node near8.mjs <page> <out> [shape,shape...]   round 12: every outline whole, then its roofs from near
import { createRequire } from 'module'; const { chromium } = await import('./browser.mjs');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 900 } }); p.on('pageerror', e => console.log(e.message)); await p.goto('file://' + process.argv[2], { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500); if (process.argv[5]) await p.evaluate(v => FORTDEMO.roof(v), +process.argv[5]);
const N = await p.evaluate(() => FORTDEMO.shapes().map(s => s[0])), W = 1660, want = (process.argv[4] || [...N.keys()].join()).split(',').map(Number), box = await p.locator('#wrap').boundingBox();
const shot = async n => { for (let k = 0; k < 60 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(80); await p.waitForTimeout(350); await p.screenshot({ path: `${process.argv[3]}/${n}.png`, clip: box }) };
for (const i of want) { const v = await p.evaluate(i => { const s = FORTDEMO.shapes()[i][1]; FORTDEMO.outline(s); FORTDEMO.view('fort'); return s }, i); await shot(`s${i}${process.argv[5] ? 'b' : ''}`);
  const t = v.map(q => q[0]), a = t.findIndex(q => q), n = t.filter(q => q).length, y = -(Math.min(...t.filter(q => q)) + Math.max(...t)) / 2 * 784; await p.evaluate(q => FORTDEMO.set(...q), [Math.min(.34, 1400 / (n * W + 900)), (a + n / 2) * W, y - 60]); await shot(`s${i}${process.argv[5] ? 'b' : ''}-roof`) }
console.log(N.map((n, i) => i + ' ' + n).join(' | '), 'missing', await p.evaluate(() => [FORTDEMO.bad(), FORTDEMO.unknown()])); await b.close();
