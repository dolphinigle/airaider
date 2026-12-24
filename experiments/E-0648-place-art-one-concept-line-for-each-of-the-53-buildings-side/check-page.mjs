// the reading page at three widths, every tab: no sideways scroll, no script errors
import { createRequire } from 'module';
const { chromium } = createRequire('/home/irvan/airaider/3/v5/package.json')('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 720, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2], { waitUntil: 'domcontentloaded', timeout: 25000 });
for (const id of await p.$$eval('[role=tab]', t => t.map(x => x.id))) { await p.click('#' + id);
  for (const w of [390, 720, 1280]) { await p.setViewportSize({ width: w, height: 900 });
    console.log(id, w, 'over', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'shown', await p.$$eval('[role=tabpanel]:not([hidden])', x => x.map(y => y.id).join()), errs.join('; ')); } }
await b.close();
