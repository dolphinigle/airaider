// the straight line: page with everything but paper and paint hidden, for eight units of each kind; line.py measures it
const { chromium } = require('/home/irvan/airaider/1/v5/node_modules/playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }); const g = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await g.goto('file://' + path.resolve(__dirname, 'play/merc.html')); await g.waitForTimeout(900); await g.addStyleTag({ content: '#g>*:not(.w){visibility:hidden!important}' });
const seen = { merc: 0, thrall: 0, captive: 0 }, base = { merc: 0, thrall: 8, captive: 16 };
for (let k = 0; k < 56; k++) { await g.waitForTimeout(40); const q = await g.evaluate(() => document.getElementById('g').className.split(' ')[0]); if (seen[q] < 8) await g.screenshot({ path: `raw/look/ln-${base[q] + seen[q]++}.png`, clip: { x: 800, y: 0, width: 240, height: 1080 } }); await g.keyboard.press('ArrowRight'); } await b.close(); })();
