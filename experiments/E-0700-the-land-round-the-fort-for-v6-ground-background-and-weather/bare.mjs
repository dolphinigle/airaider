// node bare.mjs <page folder of E-0674's pack4.py> <out>   the real fort with its finished rooms on flat magenta: no land, no ground, no sky; 1672 x 941; spring and winter
import fs from 'fs'; const { chromium } = await import('../E-0674-the-fort-built-from-pieces-facade-walkways-roofs-stairs-deco/browser.mjs'); const [, , dir, out] = process.argv;
let h = fs.readFileSync(dir + '/index.html', 'utf8'); const sub = (a, b, n = 1) => { const c = h.split(a).length - 1; if (c !== n) throw Error(`${c} of: ${a}`); h = h.split(a).join(b) };
sub("sky.addColorStop(0,'#5fb2ee');sky.addColorStop(1,'#c9e8f8')", "sky.addColorStop(0,'#ff00ff');sky.addColorStop(1,'#ff00ff')");
sub("if(on.land&&!TEST){", "if(false){"); sub("if(l==='land'){ground();if(depth&&!TEST)", "if(l==='land'){if(false)");
sub("if(life&&!apart&&!TEST)petals(t,x0,x1,y0,y1);", ""); sub("for(const o of items){if(o.l!==l||", "for(const o of items){if(o.l!==l||/turf|tuft|rim|clump|bush|heap|pit|rock|floor/.test(o.u||'')||");
sub("if(!nw.f)P1(d,'people');", ""); sub("if(nw.f)P1(d,'front')", "");   // the white bust is a stand-in, the same in every room
fs.writeFileSync(dir + '/bare.html', h);
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1800, height: 1100 }, deviceScaleFactor: 1 }); p.setDefaultTimeout(60000); p.on('pageerror', e => console.log('ERROR', e.message));
await p.goto('file://' + dir + '/bare.html', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
await p.addStyleTag({ content: '#c{position:fixed!important;left:0;top:0;width:1672px!important;height:941px!important;max-width:none!important;max-height:none!important;z-index:9999;border-radius:0!important}' });
const ready = async () => { await p.waitForTimeout(300); for (let k = 0; k < 120 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(80); await p.waitForTimeout(400) };
for (const w of [0, 1]) for (const t of [1, 2, 3, 4]) { await p.evaluate(([t, w]) => { document.getElementById('tier' + t).click(); FORTDEMO.season(!!w) }, [t, w]); await ready();
  await p.evaluate(() => { const cs = Object.keys(FORT).map(k => +k.split(',')[0]), a = Math.min(...cs), z = Math.max(...cs) + 1; Z = Math.min(.17, 1672 / ((z - a) * W + 3400)); X = (a + z) / 2 * W; Y = (941 / 2 - 941 * .69) / Z; dirty = true }); await ready();
  const c = await p.$('#c'); fs.writeFileSync(`${out}/bare-t${t}${w ? '-winter' : ''}.png`, await p.screenshot({ clip: { x: 0, y: 0, width: 1672, height: 941 } }));
  console.log(t, w, await p.evaluate(() => [Z.toFixed(3), [...new Set(items.filter(o => ['yard', 'ends', 'land'].includes(o.l)).map(o => o.u))].join(' ')].join(' | '))) }
await b.close();
