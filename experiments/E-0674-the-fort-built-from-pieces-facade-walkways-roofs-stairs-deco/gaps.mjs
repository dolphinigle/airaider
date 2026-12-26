// node gaps.mjs <page>   every shape with a magenta sky and solid rooms: any patch of magenta closed in by the fort is a gap between pieces
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ args: ['--allow-file-access-from-files'], executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1600, height: 1050 } }); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1200);
const n = await p.evaluate(() => FORTDEMO.shapes().length); let bad = 0;
for (const i of (process.argv[3] || [...Array(n).keys()].join()).split(',').map(Number)) { await p.evaluate(i => { FORTDEMO.test(true); FORTDEMO.outline(FORTDEMO.shapes()[i][1]); FORTDEMO.view('fort') }, i); for (let k = 0; k < 30 && !(await p.evaluate(() => FORTDEMO.ready())); k++) await p.waitForTimeout(80); await p.waitForTimeout(250);
  const o = await p.evaluate(() => { const c = document.getElementById('c'), w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, m = new Uint8Array(w*h); for (let i = 0; i < w*h; i++) m[i] = d[4*i] > 200 && d[4*i+1] < 70 && d[4*i+2] > 200 ? 1 : 0;
    const out = [], st = []; for (let s = 0; s < w*h; s++) if (m[s] === 1) { let n = 0, e = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; st.push(s); m[s] = 2; while (st.length) { const q = st.pop(), x = q % w, y = q / w | 0; n++; if (!x || !y || x === w-1) e = 1; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const r of [q-1, q+1, q-w, q+w]) if (r >= 0 && r < w*h && m[r] === 1) { m[r] = 2; st.push(r) } } if (!e && n > 5) out.push({ n, box: [x0, y0, x1, y1], left: Math.round(100*x0/w), top: Math.round(100*y0/h) }) } return out });
  bad += o.length; console.log('shape', i, o.length ? o.length+' '+o.sort((a, b) => b.n-a.n).slice(0, 14).map(q => `${q.n}px@${q.box}`).join('  ') : 'no gaps') }
console.log(bad, 'gaps'); await b.close();
