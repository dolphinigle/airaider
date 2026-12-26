// node shots2.mjs <page> <out>   every style: the whole fort (small view), four rooms, one room; then the controls and phone widths
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1200);
const sets = (process.argv[4] || 'bold').split(',');
for (const s of sets) for (const v of ['fort', 'three', 'one']) { await p.evaluate(([s, v]) => { FORTDEMO.use(s); FORTDEMO.view(v) }, [s, v]); for (let i = 0; i < 25 && !(await p.evaluate(() => FORTDEMO.ready())); i++) await p.waitForTimeout(100); await p.waitForTimeout(250); await p.screenshot({ path: `${process.argv[3]}/${s}-${v}.png`, clip: await p.locator('#wrap').boundingBox() }) }
for (const [n, c] of [['norim', ['#rim']], ['flat', ['#depth0']]]) { for (const q of c) await p.click(q); await p.evaluate(() => FORTDEMO.view('three')); await p.waitForTimeout(900); await p.screenshot({ path: `${process.argv[3]}/${n}-three.png`, clip: await p.locator('#wrap').boundingBox() }) }
for (const w of [1400, 720, 400]) { await p.setViewportSize({ width: w, height: 900 }); for (const t of ['how', 'kit', 'demo']) { await p.click(`[data-t=${t}]`); await p.waitForTimeout(80); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log('sideways', w, t, o) } }
console.log('errors', er, 'missing', await p.evaluate(() => FORTDEMO.bad())); await b.close();
