// look.cjs DIR: screenshots and overflow of the page's four tabs -> raw/look/
const p = require('/mnt/work/airaider/4/v5/node_modules/playwright');
(async () => { const b = await p.chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
  for (const w of process.argv[3].split(',').map(Number)) { const g = await b.newPage({ viewport: { width: w, height: 900 } }); g.on('pageerror', e => console.log('ERR', e.message));
    for (const h of ['personality', 'factions', 'samples', 'list', 'on-the-papers', 'icons', 'play-size', 'buildings', 'tiles']) { await g.goto('file://' + process.argv[2] + '/index.html#' + h); await g.reload(); await g.evaluate(() => document.querySelectorAll('img').forEach(i => i.loading = 'eager')); await g.waitForTimeout(700);
      console.log(w, h, await g.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight, [...document.images].filter(i => i.getAttribute('src') && !i.naturalWidth).length])); if (w > 1000) await g.screenshot({ path: `raw/look/${h}.png`, fullPage: true }); } }
  if (process.argv[3] !== '1200') return b.close(); const g = await b.newPage({ viewport: { width: 1280, height: 1100 } }); await g.goto('file://' + process.argv[2] + '/index.html#on-the-papers');
  for (const k of ['a', 'b', 'c']) { await g.click(`[data-k=ic-${k}]`); await g.waitForTimeout(300); await (await g.$('#s')).screenshot({ path: `raw/look/pap-${k}.png` }); }
  console.log('over', await g.evaluate(() => [...document.querySelectorAll('.pp')].map(p => [p.scrollHeight - p.clientHeight, p.scrollWidth - p.clientWidth].join()).join(' '))); await b.close(); })();
