// node dark.mjs <page>   the three settings of "Dark": pictures, and how bright each room's middle and rim are against "Off" (page packed with file access allowed)
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ args: ['--allow-file-access-from-files'], executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }), er = []; p.on('pageerror', e => er.push(e.message)); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2500);
const L = {};
for (const n of [0, 1, 2]) { await p.click('#depth' + n); for (const v of ['fort', 'three', 'one']) { await p.evaluate(v => FORTDEMO.view(v), v); await p.waitForTimeout(700); await p.screenshot({ path: `raw/shots3/dark${n}-${v}.png`, clip: await p.locator('#wrap').boundingBox() }) }
  L[n] = await p.evaluate(() => ['0,0', '1,0', '3,1', '1,1', '1,-1'].map(k => { const c = FORTDEMO.cell(k), q = c.getContext('2d'), m = (x, y, w, h) => { const d = q.getImageData(x, y, w, h).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 200) { s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++ } return n ? s / n : 0 }; return [m(420, 220, 600, 330), m(60, 60, 60, 560), m(200, 50, 1000, 50)] })) }
for (const n of [1, 2]) console.log(n === 1 ? 'borders only' : 'whole room', '(share of the drawn light: middle, side, under the beam)', L[n].map((r, i) => r.map((v, j) => (v / L[0][i][j]).toFixed(2)).join(' ')).join(' | '));
console.log('errors', er); await b.close();
