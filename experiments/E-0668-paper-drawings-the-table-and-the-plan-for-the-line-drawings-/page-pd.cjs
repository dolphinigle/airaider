// page-pd.cjs: table drawings on the real pages of people of that race (E-0663's mock, strength 2): node page-pd.cjs ID=Name .. -> raw/look/page-ID.jpg
const p = require('/mnt/work/airaider/4/v5/node_modules/playwright'), fs = require('fs'), path = require('path'), M = fs.readdirSync('..').find(f => f.startsWith('E-0663')), S = '../../docs/img/concept-art/merc/strips/', R = ['common', 'common', 'uncommon', 'rare', 'epic', 'legendary'];
const uri = f => 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64');
(async () => { const b = await p.chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
  await Promise.all(process.argv.slice(2).map(async a => { const [id, name] = a.split('='), g = await b.newPage({ viewport: { width: 1920, height: 1080 } }); g.on('pageerror', e => console.log('ERR', id, e.message));
    await g.goto('file://' + path.resolve('..', M, 'mock/play/merc.html') + `#${name},2`); await g.waitForTimeout(1500); const t = id.replace('pd-', '').split('--')[0], A = {};
    for (const k of ['merc', 'thrall', 'captive']) { for (const q of [1, 2, 3]) A[`dc-${t}-${k}-${q}.webp`] = uri(`raw/look/${id}-${q}.webp`); for (let n = 1; n < 6; n++) A[`wb-${k}-${n}.webp`] = uri(S + `${k}-${R[n]}.webp`); }
    await g.evaluate(A => Object.assign(window.ART, A), A); await g.keyboard.press('ArrowRight'); await g.waitForTimeout(400); await g.keyboard.press('ArrowLeft'); await g.waitForTimeout(1500);
    console.log(id, await g.evaluate(() => document.querySelector('h1').textContent)); await g.screenshot({ path: `raw/look/page-${id}.jpg`, type: 'jpeg', quality: 90 }); }));
  await b.close(); })();
