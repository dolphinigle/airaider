// node shots.mjs <page folder> <out> <season:weather:cam:zoom:night> ...   stills of the sky page, and how fast it runs
import fs from 'fs'; const M = await import('../E-0674-the-fort-built-from-pieces-facade-walkways-roofs-stairs-deco/browser.mjs'); import http from 'http'; import path from 'path';
const [, , dir, out, ...L] = process.argv, TG = process.env.TG, G = TG ? 'TG' : 'SKY';   // TG=1: the Taiga's scene, fort in place of season
 fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) }).listen(0); const port = srv.address().port;
const b = await M.chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1700, height: 1130 } }); p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text())); await p.goto(`http://localhost:${port}/`); await p.click('nav button:has-text("' + (TG ? 'Moving scene' : 'The sky') + '")'); await p.evaluate(g => window.g_ = g, G); await p.waitForFunction(() => window[g_] && window[g_].ready()); console.log('missing', (await p.evaluate(() => window[g_].bad())).length);
if (process.env.LAND) await p.evaluate(v => window.TG.land(v), process.env.LAND);
if (process.env.MID) await p.evaluate(n => window.TG.mid(n), process.env.MID);
if (process.env.NEAR) await p.evaluate(n => window.TG.near(n), process.env.NEAR);
if (process.env.VIEW) await p.evaluate(v => window.TG.view('gate', v), +process.env.VIEW);
if (process.env.SEASON) await p.evaluate(v => window.TG.season(v), process.env.SEASON);
for (const s of L) { const [a, w, c = 0, z = 1, n = 0] = s.split(':'); await p.evaluate(v => window[g_].set(...v), [a, w, +c, +z, +n]); await p.waitForTimeout(900); await p.locator(TG ? '#tg' : '#sky').screenshot({ path: `${out}/${s.replaceAll(':', '_')}.png` }) }
if (process.env.TAB) { await p.click(`nav button:has-text("${process.env.TAB}")`); await p.waitForTimeout(700); await p.screenshot({ path: out + '/tab.png', fullPage: true }) }
console.log('frames a second', await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t > 2000 ? r(Math.round(n / 2)) : requestAnimationFrame(f) }; f() }))); await b.close(); srv.close();
