// node shots.mjs <page> <out folder>   the fort, near views and pulled apart as pictures; errors and missing pictures printed
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]);
const S = [['fort', d => d.view('fort')], ['flat', d => { d.view('three'); d.depth(0) }], ['three', d => { d.view('three'); d.depth(1) }], ['edge', d => d.set(.42, 300, -300)], ['top', d => d.set(.36, 3200, -2300)], ['deep', d => d.set(.36, 2500, 900)], ['apart', d => { d.view('fort'); d.apart(.6) }]];
await p.waitForTimeout(1500); for (const [n, f] of S) { await p.evaluate(`(${f})(FORTDEMO)`); for (let i = 0; i < 20 && !(await p.evaluate(() => FORTDEMO.ready())); i++) await p.waitForTimeout(200); await p.waitForTimeout(400); await p.locator('#wrap').screenshot({ path: `${process.argv[3]}/${n}.png` }) }
console.log('errors', er, 'missing', await p.evaluate(() => FORTDEMO.bad())); await b.close();
