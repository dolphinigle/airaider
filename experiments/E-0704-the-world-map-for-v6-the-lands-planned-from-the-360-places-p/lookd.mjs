// node lookd.mjs: the places' tab: whole map, then every kingdom, names and a tip; pictures to raw/look-r/dm-*.png
import { createRequire } from 'module'; const { chromium } = createRequire(process.env.HOME + '/airaider/1/v5/package.json')('playwright');
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1920, height: 1160 } }), er = []; p.on('pageerror', e => er.push(e.message));
await p.goto('file://' + process.cwd() + '/raw/out/index.html'); await p.waitForTimeout(900); const shot = n => p.locator('#box').screenshot({ path: `raw/look-r/dm-${n}.png` }); await shot('all');
for (const k of ['tribes', 'jarldom', 'woods', 'kingdom', 'throne', 'empire', 'horde', 'isles', 'bazaar']) {
  await p.evaluate(k => document.querySelector(`[data-dk=${k}]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), k); await p.waitForTimeout(650);
  const o = await p.evaluate(() => { const r = [...document.querySelectorAll('.pl')].map(e => [e.textContent, e.getBoundingClientRect()]); let n = []; r.forEach(([t, a], i) => r.slice(i + 1).forEach(([u, c]) => { const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 3 && h > 3) n.push(t + ' / ' + u) })); return [r.length, n] }); console.log(k, o[0], 'names; on each other:', o[1].join(', ') || 'none');
  if (k === 'kingdom') { await p.mouse.move(900, 480); await p.waitForTimeout(150); console.log(await p.locator('#tip').innerText()) } await shot(k); await p.mouse.move(5, 5); await p.locator('#dback').click(); await p.waitForTimeout(200);
}
await p.locator('nav button[data-t=all]').click(); await p.waitForTimeout(300); console.log('errors', er, await p.locator('#g>img').count()); await b.close();
