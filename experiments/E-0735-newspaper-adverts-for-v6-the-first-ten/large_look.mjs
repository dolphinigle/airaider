// node large_look.mjs PAGE_DIR: both tabs at 1400 and 390 px into raw/shots; overflow and missing pictures counted, the dialog opened and closed
import { createRequire } from 'node:module'; import fs from 'node:fs'
const { chromium } = createRequire('/home/irvan/airaider/1/v5/')('playwright'), O = process.argv[2]; fs.mkdirSync('raw/shots', { recursive: true })
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' })
for (const w of [1400, 390]) { const p = await b.newPage({ viewport: { width: w, height: 900 } }), bad = []; p.on('pageerror', e => bad.push(String(e))); await p.goto(`file://${O}/index.html`); await p.waitForTimeout(500)
  for (const t of ['adverts', 'large']) { await p.click(`#t-${t}`); await p.waitForTimeout(400)
    console.log(w, t, await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, missing: [...document.images].filter(i => i.src && !i.naturalWidth).length, shown: [...document.querySelectorAll('main')].filter(m => !m.hidden).map(m => m.id).join() })))
    await p.screenshot({ path: `raw/shots/large-${t}-${w}.png`, fullPage: true }) }
  await p.click('#large .zoom >> nth=3'); await p.waitForTimeout(400); await p.screenshot({ path: `raw/shots/large-dialog-${w}.png` }); const open = await p.evaluate(() => big.open); await p.click('.shut'); console.log(w, 'dialog', open, 'closed', !(await p.evaluate(() => big.open)), 'errors', bad.length, ...bad) }
await b.close()
