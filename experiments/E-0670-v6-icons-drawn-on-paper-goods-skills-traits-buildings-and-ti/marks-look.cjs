// marks-look.cjs DIR: the marks page's screenshots -> raw/look/mk-*.png, neutral names
const p = require('/mnt/work/airaider/4/v5/node_modules/playwright');
(async () => { const b = await p.chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
  for (const w of [400, 1200]) { const g = await b.newPage({ viewport: { width: w, height: 900 } }); await g.goto('file://' + process.argv[2] + '/index.html');
    console.log(w, await g.evaluate(() => [document.documentElement.scrollWidth, [...document.images].filter(i => !i.naturalWidth).length]));
    if (w > 1000) for (const c of ['pen', 'sm', 'big', 'em']) { await g.evaluate(c => { document.body.innerHTML = '<div id=s style="display:inline-flex;gap:20px;padding:10px">' + [...document.querySelectorAll('.' + c)].map(e => e.outerHTML).filter((e, i) => c !== 'em' || i % 2 === 0).join('') + '</div>'; }, c); await (await g.$('#s')).screenshot({ path: `raw/look/mk-${c}.png` }); await g.goto('file://' + process.argv[2] + '/index.html'); } }
  await b.close(); })();
