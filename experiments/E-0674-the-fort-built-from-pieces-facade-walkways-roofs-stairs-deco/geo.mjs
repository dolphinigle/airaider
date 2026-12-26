// node geo.mjs <page>   both room shapes: where each stair starts and ends against its two floors, and how tall the people are
import { createRequire } from 'module';
const { chromium } = createRequire(new URL('../../v5/package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' });
const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1500);
for (const n of [720, 800]) console.log(n, JSON.stringify(await p.evaluate(n => { FORTDEMO.shape(n); return { S, stairs: items.filter(o => o.l === 'stairs' && o.h > 300).map(o => { const f = Math.round(-(o.y + o.h) / S); return { x: +(o.x / W).toFixed(2), foot: Math.round(o.y + o.h + f * S), top: Math.round(o.y + (f + 1) * S), h: Math.round(o.h) } }), people: items.filter(o => o.l === 'people').slice(0, 6).map(o => ({ ...o, u: undefined })) } }, n)));
await b.close();
