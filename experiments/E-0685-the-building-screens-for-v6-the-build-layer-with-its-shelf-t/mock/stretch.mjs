// The pieces for the squash-and-stretch animations, from E-0674's fort, 1920 x 1080: node mock/stretch.mjs [roof|move|build|dig] -> raw/stretch/*.png + raw/stretch/roofs.json; then python3 mock/stretch.py
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const H = path.dirname(fileURLToPath(import.meta.url)), X = path.join(H, '../..'), E = n => path.join(X, fs.readdirSync(X).find(d => d.startsWith(`E-${n}-`))), { chromium } = await import(E('0674') + '/browser.mjs');
const R = fs.realpathSync(E('0648') + '/raw/final'), K = fs.realpathSync(E('0674') + '/raw/page/k'), O = path.join(H, '../raw/stretch'); fs.mkdirSync(O, { recursive: true });
const F = { '0,0': 'farm', '1,0': 'gate', '2,0': 'work-yard', '3,0': 'hunter-s-hut', '0,1': 'dormitory', '1,1': 'mess-hall', '2,1': 'reading-room', '3,1': 'map-room', '1,2': 'taproom', '1,-1': 'prison-below', '2,-1': 'quarry-below' };
const M = { ...F, '1,1': 'smithy', '2,2': '' };
const ST = { // the view's middle [column, floor] and its width in columns; the forts it needs
  roof: { at: [1.7, 2.4], wide: 3.9, s: { a: F, b: { ...F, '2,2': '' } } },
  move: { at: [1.5, 1.6], wide: 3.9, s: { a: M, b: { ...M, '1,1': '', '2,2': 'smithy' }, n: { ...M, '1,1': '', '2,2': '' } } },
  build: { at: [2, 1], wide: 3, s: { a: { ...F, '2,1': '' }, b: { ...F, '2,1': 'smithy' } } },
  dig: { at: [2.4, -.35], wide: 3.6, s: { a: F, b: { ...F, '3,-1': '' } } } };
const b = await chromium.launch({ args: ['--allow-file-access-from-files'], executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), er = []; p.on('pageerror', e => er.push(e.message)); p.on('requestfailed', r => er.push(r.url().slice(-60)));
await p.goto('file://' + fs.realpathSync(E('0674') + '/raw/page') + '/index3.html'); await p.waitForTimeout(2000);
await p.addStyleTag({ content: '#wrap{position:fixed!important;inset:0;z-index:99999;border:0!important;border-radius:0!important}#c{width:1920px!important;height:1080px!important}body{overflow:hidden}' });
await p.evaluate(() => { const o = g.fillRect.bind(g); g.fillRect = (...a) => { if (window.BG && !a[0] && !a[1] && a[2] === cv.clientWidth) g.fillStyle = BG; o(...a) }; window.KN = Object.values(FORT); window.key = o => [o.u, Math.round(o.x), Math.round(o.y), !!o.flip].join('|') });
// sets a fort; drop = roofs left out; only = nothing but this one roof, before a flat ground
const shot = async (f, s, rooms, { drop = [], only, bg } = {}) => { const got = await p.evaluate(({ s, rooms, R, K, drop, only, bg }) => { window.BG = bg; for (const k in FORT) delete FORT[k]; let i = 0; for (const k in rooms) { FORT[k] = k === '1,0' ? 'gate' : KN[i++ % KN.length]; MY[k] = rooms[k] ? `file://${R}/${rooms[k]}.webp` : `file://${K}/${k.includes('-') ? 'empty-down' : 'empty-up'}.webp` }
    crew = 1; layout(); setWalk(); life = false; walkers.length = 0; for (const k in on) on[k] = only ? k === 'roof' : !['people', 'walkers', 'decor', 'hang', 'kind', 'stairs', 'flags'].includes(k);
    const all = items.filter(o => o.l === 'roof').map(key); items = items.filter(o => o.l !== 'roof' || (only ? key(o) === only : !drop.includes(key(o)))); Z = 1920 / (s.wide * W); X = s.at[0] * W + GP / 2 + RW / 2; Y = -s.at[1] * S - RH / 2; dirty = true; return { all, z: Z, x: X, y: Y, W, S, RW, RH, GP } }, { s, rooms, R, K, drop, only, bg });
  if (f) { await p.waitForTimeout(only ? 500 : 1300); await p.evaluate(() => { dirty = true }); await p.waitForTimeout(250); await p.screenshot({ path: `${O}/${f}.png` }) } return got };
const ask = process.argv.slice(2), out = ask.length ? JSON.parse(fs.readFileSync(O + '/out.json')) : {}; for (const [id, s] of Object.entries(ST)) { if (ask.length && !ask.includes(id)) continue; const L = {}; for (const [n, r] of Object.entries(s.s)) L[n] = await shot(`${id}-${n}`, s, r); const { z, x, y, W, S, RW, RH, GP } = L.a, cell = q => { const [c, f] = q.split(',').map(Number); return [(c * W + GP / 2 - x) * z + 960, (-f * S - RH - y) * z + 540, RW * z, RH * z].map(v => Math.round(v * 10) / 10) };
  out[id] = { cell: Object.fromEntries(['1,1', '2,1', '2,2', '3,-1'].map(q => [q, cell(q)])) };
  if (id === 'roof') { const A = L.a.all, B = L.b.all, gone = A.filter(k => !B.includes(k)), come = B.filter(k => !A.includes(k)); out.roof.gone = gone; out.roof.come = come; await shot('roof-an', s, s.s.a, { drop: gone }); await shot('roof-bn', s, s.s.b, { drop: come });
    for (const [n, l, r] of [['old', gone, s.s.a], ['new', come, s.s.b]]) for (const [i, k] of l.entries()) for (const [m, bg] of [['w', '#ffffff'], ['k', '#000000']]) await shot(`roof-${n}${i}-${m}`, s, r, { only: k, bg }) } }
fs.writeFileSync(O + '/out.json', JSON.stringify(out, null, 1)); console.log(er, JSON.stringify(out)); await b.close();
