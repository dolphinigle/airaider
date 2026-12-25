// Where the left column's content really ends, against each place's gold moulding
const p = require('/home/irvan/airaider/1/v5/node_modules/playwright'), path = require('path');
(async () => { const b = await p.chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), g = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await g.goto('file://' + path.resolve(__dirname, 'play/menu.html') + (process.argv[2] || '')); await g.waitForTimeout(600);
  console.log(JSON.stringify(await g.evaluate(() => [...document.querySelectorAll('#side, #side > *')].map(e => { const r = e.getBoundingClientRect(); return [e.id || e.className || e.tagName, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; })))); await b.close(); })();
