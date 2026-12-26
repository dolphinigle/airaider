// The first and last moment of each animation, put together from E-0674's pieces, for the artist: node mock/stages.mjs -> raw/stage/<id>-{a,b}.png
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const H = path.dirname(fileURLToPath(import.meta.url)), X = path.join(H, '../..'), E = n => path.join(X, fs.readdirSync(X).find(d => d.startsWith(`E-${n}-`))), { chromium } = await import(E('0674') + '/browser.mjs');
const R = fs.realpathSync(E('0648') + '/raw/final'), K = fs.realpathSync(E('0674') + '/raw/page/k'), O = path.join(H, '../raw/stage'); fs.mkdirSync(O, { recursive: true });
const F = { '0,0': 'farm', '1,0': 'gate', '2,0': 'work-yard', '3,0': 'hunter-s-hut', '0,1': 'dormitory', '1,1': 'mess-hall', '2,1': 'reading-room', '3,1': 'map-room', '1,2': 'taproom', '1,-1': 'prison-below', '2,-1': 'quarry-below' };
// middle of the view [column, floor], how many columns wide
const ST = {
  roof: { at: [2.15, 2.05], wide: 3.0, a: F, b: { ...F, '2,2': '' } },
  move: { at: [1.5, 1.75], wide: 2.5, a: { ...F, '1,1': 'smithy', '2,2': '' }, b: { ...F, '1,1': '', '2,2': 'smithy' } },
  build: { at: [2, 1], wide: 1.55, a: { ...F, '2,1': '' }, b: { ...F, '2,1': 'smithy' } },
  dig: { at: [2.5, -.62], wide: 2.6, a: F, b: { ...F, '3,-1': '' } } };
const VW = 1114, VH = 940;
const b = await chromium.launch({ args: ['--allow-file-access-from-files'], executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: VW, height: VH } }), er = []; p.on('pageerror', e => er.push(e.message)); p.on('requestfailed', r => er.push(r.url().slice(-60)));
await p.goto('file://' + fs.realpathSync(E('0674') + '/raw/page') + '/index3.html'); await p.waitForTimeout(2500);
await p.addStyleTag({ content: `#wrap{position:fixed!important;inset:0;z-index:99999;border:0!important;border-radius:0!important}#c{width:${VW}px!important;height:${VH}px!important}body{overflow:hidden}` });
for (const [id, s] of Object.entries(ST)) for (const m of ['a', 'b']) {
  await p.evaluate(({ s, rooms, R, K, VW }) => { window.KN ??= Object.values(FORT); for (const k in FORT) delete FORT[k]; let i = 0; for (const k in rooms) { FORT[k] = k === '1,0' ? 'gate' : KN[i++ % KN.length]; MY[k] = rooms[k] ? `file://${R}/${rooms[k]}.webp` : `file://${K}/${k.includes('-') ? 'empty-down' : 'empty-up'}.webp` }
    crew = 1; layout(); setWalk(); life = false; walkers.length = 0; for (const k in on) on[k] = !['people', 'walkers', 'decor', 'hang', 'kind', 'stairs'].includes(k);
    Z = VW / (s.wide * W); X = s.at[0] * W + GP / 2 + RW / 2; Y = -s.at[1] * S - RH / 2; dirty = true }, { s, rooms: s[m], R, K, VW });
  await p.waitForTimeout(1800); await p.evaluate(() => { dirty = true }); await p.waitForTimeout(500); await p.screenshot({ path: `${O}/${id}-${m}.png` }) }
console.log(er); await b.close();
