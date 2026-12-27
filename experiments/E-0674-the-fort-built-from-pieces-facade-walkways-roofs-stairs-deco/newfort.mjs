// node newfort.mjs <page> <out> [tiers] [crew]   the forts of drawn rooms (E-0691 infort.py), whole and close, one picture each
const { chromium } = await import('./browser.mjs'); const [, , page, out, T = '1,2,3,4', crew = '2'] = process.argv;
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 }); p.setDefaultTimeout(60000); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto('file://' + page, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(500);
const ready = async () => { for (let k = 0; k < 120 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(80); await p.waitForTimeout(500) };
if (crew !== '2') await p.click('#crew' + crew);
for (const t of T.split(',')) { await p.click('#tier' + t); await ready(); console.log(t, await p.evaluate(() => JSON.stringify({ rooms: items.filter(i => i.l === 'rooms').map(i => i.u), people: items.filter(i => i.sp !== undefined).length, missing: FORTDEMO.unknown(), bad: FORTDEMO.bad() })));
  await p.locator('#c').screenshot({ path: `${out}/fort${t}-${crew}.png` });
  await p.evaluate(() => { const c = Object.keys(FORT).map(k => k.split(',').map(Number)), a = Math.min(...c.map(q => q[0])), z = Math.max(...c.map(q => q[0])); X = (a + z + 1) / 2 * W; Y = -S; Z = cv.clientWidth / (3.2 * W); dirty = true }); await ready(); await p.locator('#c').screenshot({ path: `${out}/near${t}-${crew}.png` }) }
await b.close();
