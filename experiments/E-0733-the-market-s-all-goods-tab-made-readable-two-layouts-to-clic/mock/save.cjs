// node mock/save.cjs [names]: the accepted pictures, 1920 x 1080 -> docs/img/concept-art/screens/
const { chromium } = require('/home/irvan/airaider/1/v5/node_modules/playwright'), path = require('path');
const P = { 'market-1-short': ['menu.html#4'], 'market-2-basket': ['menu.html#4-basket'], 'market-3-all-goods': ['menu.html#4-all'], 'market-4-tier-iii': ['menu.html#3-basket'], 'market-5-closing': ['menu.html#3-closing'], 'market-6-closed': ['menu.html#3-shut'], 'market-7-winter-stall': ['menu.html#4-winter'], 'market-8-tiers-off': ['menu.html#4', '[data-tier="3"]', '[data-tier="4"]'], 'fort-7-goods-bar': ['fort.html#3'], 'fort-8-goods-bar-late': ['fort.html#4'], 'fort-9-goods-bar-all-open': ['fort.html#4', '[data-all="open"]'] };
(async () => {
  const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message));
  for (const n of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(P)) {
    const [u, ...press] = P[n]; await p.goto('about:blank'); await p.goto('file://' + __dirname + '/play/' + u); await p.waitForSelector('#tp,.rw'); await p.evaluate(() => document.fonts.ready);
    for (const s of press) await p.click(s); await p.mouse.move(700, 1075); await p.waitForTimeout(300);
    const out = await p.evaluate(() => { const o = []; for (const e of document.querySelectorAll('#m *,#o *')) { const r = e.getBoundingClientRect(); if (r.width && e.id !== 'em' && e.id !== 'rw' && (r.bottom > 1078 || r.right > 1915 || (e.closest('#m') && r.right > 1456))) o.push(e.className || e.tagName); } return [...new Set(o)].slice(0, 5); });
    await p.screenshot({ path: path.join(__dirname, '../../../docs/img/concept-art/screens/' + n + '.jpg'), type: 'jpeg', quality: 92 }); console.log(n, out.join(' ') || 'ok');
  }
  await b.close();
})();
