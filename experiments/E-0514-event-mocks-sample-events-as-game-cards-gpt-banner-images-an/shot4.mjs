// E-0514 round 4: screenshots of tab 6's cards (1100 and 400 px), page errors and sideways scroll
import { chromium } from '/home/irvan/airaider/4/v5/node_modules/playwright/index.mjs';
const D = '/tmp/claude-1000/-home-irvan-airaider-1/8f3b2ebd-0084-4106-a6ee-1689b2d2aa51/scratchpad/ev';
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
for (const [w, n] of [[1100, 'wide'], [400, 'narrow']]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + D + '/index.html');
  for (let y = 0; y < 16000; y += 500) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(100); }
  await p.waitForTimeout(3600);
  console.log(n, 'errors', errs, 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth), 'cards', await p.$$eval('#cards3 .ev', x => x.length), 'tab6 shown', await p.evaluate(() => !document.getElementById('s-samples').hidden));
  if (n === 'wide') { const arts = await p.$$('#cards3 .ev'); let i = 0; for (const a of arts) await a.screenshot({ path: `${D}/c6-${i++}.png` });
    await (await p.$('#s-samples .tw')).screenshot({ path: `${D}/c6-table.png` });
    await p.evaluate(() => location.hash = 'mocks2'); await p.waitForTimeout(800); await (await p.$$('#cards2 .ev'))[2].screenshot({ path: `${D}/c5-kitchen.png` }); }
  else { await p.screenshot({ path: `${D}/c6-narrow.png` }); }
}
await b.close();
