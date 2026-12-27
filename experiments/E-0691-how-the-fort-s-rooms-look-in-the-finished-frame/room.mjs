// node room.mjs <the frame's page, index.html>   one blank room in its finished frame, tiers 1 to 4, at the size a room is drawn: raw/plan/one-t<tier>.png (1774 x 887; the room inside is 1506 x 753)
const { chromium } = await import('../E-0674-the-fort-built-from-pieces-facade-walkways-roofs-stairs-deco/browser.mjs');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1800, height: 1000 } });
p.on('pageerror', e => console.log('ERROR', e.message)); p.setDefaultTimeout(60000); await p.goto('file://' + process.argv[2], { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(600);
await p.evaluate(() => { const c = document.getElementById('c'); c.style.cssText = 'width:1774px;height:887px;max-width:none'; document.getElementById('wrap').style.cssText = 'width:1774px;height:887px;border:0;border-radius:0'; life = false;
  const q = document.createElement('canvas'); q.width = 144; q.height = 72; const k = q.getContext('2d'); k.fillStyle = '#b9b9b9'; k.fillRect(0, 0, 144, 72); window.GREY = q.toDataURL() });
for (const t of [1, 2, 3, 4]) {
  await p.evaluate(t => { FORTDEMO.tier(t); FORTDEMO.depth(0); for (const k of ['people', 'walkers', 'rail', 'stairs', 'hang', 'front', 'kind', 'flags', 'decor']) on[k] = false; MY = {}; for (let c = 0; c < 4; c++) for (let f = -1; f < 2; f++) MY[c + ',' + f] = GREY; FORTDEMO.outline([[2, 1], [2, 1], [2, 1], [2, 1], [0, 0]]); FORTDEMO.set(1774/1696, 2400, -360); dirty = true }, t);
  await p.waitForTimeout(400); for (let k = 0; k < 80 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(80); await p.waitForTimeout(400);
  await p.locator('#c').screenshot({ path: `raw/plan/one-t${t}.png` }); console.log(t, await p.evaluate(() => [FORTDEMO.unknown(), FORTDEMO.bad()]));
}
await b.close();
