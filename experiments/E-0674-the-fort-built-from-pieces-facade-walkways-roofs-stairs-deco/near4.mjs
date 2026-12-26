// node near4.mjs <page> <out>   one close view of each kind of join, each named: shape, zoom, x (columns), y (storeys)
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1000, height: 1000 } }); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1200);
const V = [['walkway-end', 0, .7, 0, 1], ['foot', 0, .7, -.05, 0], ['eave', 0, .7, .1, 1.95], ['roof-at-wall', 0, .6, 1.95, 2.2], ['gable-top', 0, .5, 2.5, 4.2], ['turf-lip', 3, .7, -.05, -.25], ['pit-corner', 3, .6, 0, -1.1], ['flat-roof', 2, .5, 2, 1.1], ['hall-join', 3, .5, 1, 2.1], ['step-down', 1, .5, 2, 2.0], ['no-cellar', 0, .6, 1, 0], ['stub', 0, .6, 2, 3]];
for (const [n, s, z, x, y] of V) { await p.evaluate(([s, z, x, y]) => { FORTDEMO.outline(FORTDEMO.shapes()[s][1]); FORTDEMO.set(z, x * 1440, -y * 784) }, [s, z, x, y]); for (let i = 0; i < 30 && !(await p.evaluate(() => FORTDEMO.ready())); i++) await p.waitForTimeout(80); await p.waitForTimeout(300); await p.screenshot({ path: `${process.argv[3]}/${n}.png`, clip: await p.locator('#wrap').boundingBox() }) }
await b.close();
