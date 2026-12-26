// node fps.mjs <page>   milliseconds to draw one frame, far and near (software drawing, so slower than a real graphics card)
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1500, height: 1050 } }); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(2500);
for (const v of ['fort', 'three', 'one']) { await p.evaluate(v => FORTDEMO.view(v), v); await p.waitForTimeout(900); console.log(v, await p.evaluate(() => new Promise(ok => { let n = 0; const a = performance.now(), k = () => { n++; performance.now() - a < 3000 ? requestAnimationFrame(k) : ok((n / 3).toFixed(0) + ' frames a second') }; requestAnimationFrame(k) }))) } await b.close();
