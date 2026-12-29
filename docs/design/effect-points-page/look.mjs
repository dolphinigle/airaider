import { createRequire } from 'module'; const { chromium } = createRequire('/mnt/work/airaider/4/v5/package.json')('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
for (const [w, s] of [[1200, 'light'], [390, 'dark']]) { const p = await b.newPage({ viewport: { width: w, height: 900 }, colorScheme: s }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('requestfailed', r => r.url().startsWith('file') && console.log('MISS', r.url())); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.cwd() + '/index.html');
  const o = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth); const n = await p.locator('.card').count(); console.log(w, 'overflow', await o(), 'cards', n);
  if (w === 1200) for (let i = 0; i < n; i++) { const c = p.locator('.card').nth(i); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(1750); await c.screenshot({ path: `${process.env.T}/c${i}.png` }) }
  await p.locator('.tabs button').nth(1).click(); console.log('list: overflow', await o(), 'rows', await p.locator('tbody tr').count(), 'yellow', await p.locator('tr.n').count(), 'left', (await p.content()).includes('{{')); await p.locator('.f').screenshot({ path: `${process.env.T}/f${w}.png` }) }
await b.close();
