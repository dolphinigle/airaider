// node shot-reveal.cjs <out> <way>: frames of one way of the packed page's reveal
const path = require('path'), { chromium } = require('/home/irvan/airaider/1/v5/node_modules/playwright');
(async () => { const [out, w] = process.argv.slice(2), b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1000, height: 760 } }), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('fs').realpathSync(path.join(__dirname, '../raw/page/index.html')), { timeout: 20000 }); await p.waitForTimeout(400); const s = n => p.locator('#rvb').screenshot({ path: `${out}/rv-${w}-${n}.png` });
  await p.click('#rvs'); await p.click(`[data-w=${w}]`); const t0 = Date.now(), at = async (ms, n) => { await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); await s(n); };
  await at(300, '1-wait'); const k = w === 'rise' ? 2160 : 0; if (k) { await at(3900, '2-up'); await at(5400, '2b-grip'); } await at(3600 + k + 450, '3-throw'); await at(3600 + k + 1250, '4-air'); await at(3600 + k + 3200, '5-lands'); await at(3600 + k + 7200, '6-picture');
  console.log(w, 'errors', errs, await p.textContent('#rvp')); await b.close(); })();
