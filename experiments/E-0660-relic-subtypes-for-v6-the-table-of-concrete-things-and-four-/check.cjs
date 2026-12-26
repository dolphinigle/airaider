// Opens every tab of raw/page/ at two widths; prints each style's relics/broken pictures/sideways overflow, then cards/pictures/overflow a tab, then errors. Usage: node check.cjs
const {chromium} = require('/home/irvan/airaider/1/v5/node_modules/playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, 'raw/page'), mime = {'.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp'};
const s = http.createServer((q, r) => {
  const f = path.join(R, q.url === '/' ? 'index.html' : decodeURIComponent(q.url));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': mime[path.extname(f)]}); fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const b = await chromium.launch({executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell'}), E = [];
  for (const w of [1240, 390]) {
    const p = await b.newPage({viewport: {width: w, height: 900}}), o = [];
    p.on('pageerror', e => E.push(e.message)); p.on('response', r => r.status() >= 400 && !r.url().includes('favicon') && E.push(r.url()));
    await p.goto('http://localhost:' + s.address().port); await p.waitForSelector('.eight img[src]'); await p.waitForTimeout(800); if (process.argv[2]) await p.screenshot({path: `${process.argv[2]}/ic-${w}.png`}); await (await p.$('.ic')).click(); if (process.argv[2]) await p.screenshot({path: `${process.argv[2]}/zoom-${w}.png`}); o.push('zoom ' + await p.evaluate(() => { const r = document.querySelector('.zoom').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(',') })); await p.click('.zoom');
    for (let y = 0, h = await p.evaluate(() => document.body.scrollHeight); y < h; y += 1500) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); } await p.waitForTimeout(1500);
    o.push('icons ' + await p.evaluate(() => { const l = [...document.querySelectorAll('.eight img')]; return [l.length, 'shown ' + l.filter(i => i.naturalWidth).length, 'without ' + document.querySelectorAll('.eight .none').length, document.documentElement.scrollWidth - innerWidth].join('/') }));
    await (await p.$$('nav button'))[1].click(); await p.waitForSelector('.rel > div'); o.push('table ' + await p.evaluate(() => [document.querySelectorAll('.rel > div').length, document.querySelectorAll('#relEffect option').length, document.documentElement.scrollWidth - innerWidth].join('/'))); await p.fill('#relFind', 'sword'); o.push('find ' + await p.evaluate(() => document.querySelectorAll('.rel > div').length)); await (await p.$$('nav button'))[2].click(); await p.waitForSelector('.paper img'); if (process.argv[2]) await p.screenshot({path: `${process.argv[2]}/fx-${w}.png`, fullPage: true});
    for (const t of await p.$$('.pick button')) { await t.click(); await p.waitForTimeout(500); o.push('style ' + await p.evaluate(() => [document.querySelectorAll('.paper img').length, [...document.querySelectorAll('#m img')].filter(i => i.src && !i.naturalWidth).length, document.documentElement.scrollWidth - innerWidth].join('/'))); }
    for (const t of await p.$$('nav button')) { await t.click(); o.push(await p.evaluate(() => [document.querySelectorAll('.c').length, document.querySelectorAll('.c img').length, document.documentElement.scrollWidth - innerWidth].join('/'))); }
    console.log(w, o.join('  '));
  }
  console.log('errors', E); await b.close(); s.close();
});
