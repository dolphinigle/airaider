// node scaf.mjs <the frame's page, index.html>   the finished frame with blank rooms, for the artist: raw/plan/t<tier>-<l|r>.png (1536 x 1028) and raw/plan/t<tier>-whole.png
// Stairs, rails and lanterns stand in front of a room and are the game's own, so they are left out here and laid back over the painted rooms.
const { chromium } = await import('../E-0674-the-fort-built-from-pieces-facade-walkways-roofs-stairs-deco/browser.mjs');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
p.on('pageerror', e => console.log('ERROR', e.message)); p.setDefaultTimeout(60000); await p.goto('file://' + process.argv[2], { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(600);
const W0 = 1536, H0 = 1028, ZZ = 1536/3720;
await p.evaluate(([w, h]) => { const c = document.getElementById('c'); c.style.cssText = `width:${w}px;height:${h}px;max-width:none`; document.getElementById('wrap').style.cssText = `width:${w}px;height:${h}px;border:0;border-radius:0`; life = false;
  const q = document.createElement('canvas'); q.width = 144; q.height = 72; const k = q.getContext('2d'); k.fillStyle = '#b9b9b9'; k.fillRect(0, 0, 144, 72); window.GREY = q.toDataURL() }, [W0, H0]);
for (const t of [1, 4]) {
  await p.evaluate(t => { FORTDEMO.tier(t); FORTDEMO.depth(0); for (const k of ['people', 'walkers', 'rail', 'stairs', 'hang', 'front', 'kind', 'flags', 'decor']) on[k] = false; MY = {}; for (let c = 0; c < 4; c++) for (let f = -1; f < 2; f++) MY[c + ',' + f] = GREY; FORTDEMO.outline([[2, 1], [2, 1], [2, 1], [2, 1], [0, 0]]) }, t);
  for (const [n, z, x, y] of [['l', ZZ, 1440, -400], ['r', ZZ, 4960, -400], ['whole', .19, 3200, -900]]) {
    await p.evaluate(([z, x, y]) => { FORTDEMO.set(z, x, y); dirty = true }, [z, x, y]); await p.waitForTimeout(300); for (let k = 0; k < 80 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(80); await p.waitForTimeout(400);
    await p.locator('#c').screenshot({ path: `raw/plan/t${t}-${n}.png` });
  }
  console.log(t, await p.evaluate(() => [FORTDEMO.unknown(), FORTDEMO.bad()]));
}
await b.close();
