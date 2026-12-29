// NICE=10 bash ../E-0674-*/heavy.sh node rules-look.mjs : the rules page, its filters and its width
import { createRequire } from 'module'; const { chromium } = createRequire('/mnt/work/airaider/4/v5/package.json')('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
for (const w of [1200, 390]) { const p = await b.newPage({ viewport: { width: w, height: 900 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.cwd() + '/rules/index.html'); const n = () => p.textContent('#n');
  console.log(w, await n(), 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.check('#c'); console.log('changed', await n()); await p.check('#y'); console.log('both', await n()); await p.uncheck('#c'); console.log('yellow', await n()); await p.uncheck('#y'); await p.fill('#s', 'winter'); console.log('winter', await n()); await p.close() }
await b.close();
