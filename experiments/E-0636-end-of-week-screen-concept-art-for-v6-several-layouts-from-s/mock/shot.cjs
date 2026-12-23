// node shot.cjs <out dir>: opens the mock, plays weeks, screenshots each layout, and lists overflows and page errors
const path = require('path'), { chromium } = require('/home/irvan/airaider/1/v5/node_modules/playwright');
(async () => { const out = process.argv[2], b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1600, height: 1010 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('failed ' + r.url().slice(-60)));
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(700);
  await p.addStyleTag({ content: '*{animation:none!important}.fort{filter:none!important}' });
  // 100 weeks x 3 layouts inside the page: layout sums only, nothing painted between
  const seen = await p.evaluate(() => { const seen = {}, S = document.getElementById('stage'); for (let w = 0; w < 100; w++) { for (const L of 'ABC') { MOCK.L = L; const B = S.getBoundingClientRect(); for (const e of S.querySelectorAll('.panel,.tr,.tile,.next,.col,.C,.fix,.card')) { const r = e.getBoundingClientRect(), n = e.className.replace(/pop/, '').trim(), add = k => (seen[`${L} ${k} ${n}`] ??= []).push(MOCK.G.s.report.week + (k === 'clip' ? `(${e.scrollHeight - e.clientHeight})` : '')); if (r.bottom > B.bottom + 1 || r.right > B.right + 1 || r.top < B.top + 55) add('out'); if (e.scrollHeight > e.clientHeight + 3 && !e.matches('.next')) add('clip'); } } MOCK.G.auto(); MOCK.G.step(); } return seen; });
  await p.reload(); await p.waitForTimeout(400); await p.addStyleTag({ content: '*{animation:none!important}' });
  const wants = [['busy', "#busy"], ['calm', '#calm']]; for (const [n, b2] of wants) { await p.click(b2); for (const L of 'ABC') { await p.evaluate(l => { MOCK.L = l; }, L); await p.locator('#stage').screenshot({ path: `${out}/${L}-${n}.png` }); } }
  // a real click path: take the first fix, go on a week, and read what the screen says of it
  await p.click('#busy'); await p.evaluate(() => { MOCK.L = 'A'; }); await p.locator('[data-fix]').first().click(); const on = await p.locator('.fix.on').first().innerText(); await p.click('#next'); const m = p.locator('#moment'); if (await m.count()) await m.click();
  console.log('clicked:', on.replace(/\n/g, ' / '), '| next week says:', (await p.locator('.ch').allInnerTexts()).join(' ; ').replace(/\n/g, ' ')); await p.locator('#stage').screenshot({ path: `${out}/A-after.png` });
  for (const [k, v] of Object.entries(seen)) console.log(k, Array.isArray(v) ? `${v.length} weeks, e.g. ${v.slice(0, 6)}` : v); console.log('errors', errs.length, errs.slice(0, 5)); await b.close(); })();
