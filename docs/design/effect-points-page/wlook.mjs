import { createRequire } from 'module'; const { chromium } = createRequire('/mnt/work/airaider/4/v5/package.json')('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 760, height: 900 } });
p.on('pageerror', e => console.log('ERR', e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(400);
const K = (await p.evaluate(() => weaponKeys)).filter(k => !process.argv[2] || process.argv[2].split(',').includes(k[0]));
for (const [k, t] of K) { await p.evaluate(([k, t]) => weaponAt(k, t, 1, 0), [k, t]); await p.waitForTimeout(80); for (const [i, ms] of [700, 940, 1070, 1250].entries()) { await p.evaluate(([k, t, ms, i]) => weaponAt(k, t, ms, i < 2), [k, t, ms, i]); await p.locator('#wst').screenshot({ path: `${process.env.T}/w-${k}-${i}.jpg`, type: 'jpeg', quality: 85 }) } }
console.log('done', K.length); await b.close();
