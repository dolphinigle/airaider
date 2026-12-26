// node try.mjs <page>   the controls work: rooms added and removed, layers, tabs, no sideways scroll at 400 and 720
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(800);
const n = () => p.evaluate(() => Object.keys(FORT).length), spot = add => p.evaluate(a => { const s = spots().find(s => !!s.add === a), r = cv.getBoundingClientRect(); return [(s.x - X) * Z + r.left + r.width / 2, (s.y - Y) * Z + r.top + r.height / 2] }, add);
await p.click('#build'); const a = await n(); await p.mouse.click(...await spot(true)); const c = await n(); await p.mouse.click(...await spot(false)); console.log('rooms', a, 'after add', c, 'after remove', await n()); await p.click('#build');
const d = await p.evaluate(() => { const o = items.find(o => o.dec === 1), r = cv.getBoundingClientRect(); return [(o.x + o.w / 2 - X) * Z + r.left + r.width / 2, (o.y + o.h / 2 - Y) * Z + r.top + r.height / 2, decor[1][2]] });
await p.mouse.move(d[0], d[1]); await p.mouse.down(); await p.mouse.move(d[0] + 60, d[1]); await p.mouse.up(); console.log('decoration moved', d[2], '->', await p.evaluate(() => decor[1][2]));
for (const w of [1400, 720, 400]) { await p.setViewportSize({ width: w, height: 900 }); for (const t of ['demo', 'how', 'kit']) { await p.click(`[data-t=${t}]`); await p.waitForTimeout(150); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log('sideways', w, t, o) } }
console.log('broken', await p.evaluate(async () => { const r = []; for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; try { await i.decode() } catch { r.push(i.src) } } return r }), 'errors', er); await b.close();
