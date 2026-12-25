// look.cjs DIR: screenshots and overflow of the page's four tabs -> raw/look/
const p = require('/mnt/work/airaider/4/v5/node_modules/playwright');
(async () => { const b = await p.chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
  for (const w of [1200, 400]) { const g = await b.newPage({ viewport: { width: w, height: 900 } }); g.on('pageerror', e => console.log('ERR', e.message));
    for (const h of ['icons', 'play-size', 'buildings', 'tiles']) { await g.goto('file://' + process.argv[2] + '/index.html#' + h); await g.reload(); await g.evaluate(() => document.querySelectorAll('img').forEach(i => i.loading = 'eager')); await g.waitForTimeout(700);
      console.log(w, h, await g.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight, [...document.images].filter(i => i.getAttribute('src') && !i.naturalWidth).length])); if (w > 1000) await g.screenshot({ path: `raw/look/${h}.png`, fullPage: true }); } }
  await b.close(); })();
