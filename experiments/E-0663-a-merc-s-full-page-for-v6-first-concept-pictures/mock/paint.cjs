// share of the screen that is paint, by 40 px columns: page with the paint minus the page without it
const { chromium } = require('/home/irvan/airaider/1/v5/node_modules/playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }); const g = await b.newPage({ viewport: { width: 1920, height: 1080 } });
for (const h of ['Silvan', 'Tala', 'Ruzga', 'Odile']) { await g.goto('about:blank'); await g.goto('file://' + path.resolve('mock/play/merc.html') + '#' + h); await g.waitForTimeout(900);
 await g.addStyleTag({ content: '#g>*:not(.w){visibility:hidden!important}#g{background:#fff!important}.fd{display:none!important}.w .eg{background:#000!important}.ly{filter:none!important}' }); await g.waitForTimeout(200);
 await g.screenshot({ path: `raw/look/paint-${h}.png` }); } await b.close(); })();
