import { chromium } from '/home/irvan/airaider/4/v5/node_modules/playwright/index.mjs';
const D = '/tmp/claude-1000/-home-irvan-airaider-1/8f3b2ebd-0084-4106-a6ee-1689b2d2aa51/scratchpad/ev';
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
for (const [w, n] of [[1100, 'wide'], [400, 'narrow']]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + D + '/index.html');
  for (let y = 0; y < 9000; y += 500) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(120); }
  await p.waitForTimeout(5500);
  console.log(n, 'errors', errs, 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth));
  if (n === 'wide') {
    const arts = await p.$$('#cards2 .ev'); let i = 0; for (const a of arts) await a.screenshot({ path: `${D}/c2-${i++}.png` });
    await (await p.$$('.ver'))[0].screenshot({ path: `${D}/ver-0.png` });
    await p.evaluate(() => location.hash = 'mocks'); await p.waitForTimeout(400);
    console.log('tab4 cards', await p.$$eval('#cards .ev', x => x.length), 'shown', await p.evaluate(() => !document.getElementById('s-mocks').hidden));
  }
}
await b.close();
