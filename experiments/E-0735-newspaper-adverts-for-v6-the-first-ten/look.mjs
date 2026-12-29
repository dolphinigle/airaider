// node look.mjs PAGE_DIR: every tab at 1400 and 390 px into raw/shots; overflow, missing pictures, lines that spill out of their box on the paper, the dialog
import { createRequire } from 'node:module'; import fs from 'node:fs'
const { chromium } = createRequire('/home/irvan/airaider/1/v5/')('playwright'), O = process.argv[2]; fs.mkdirSync('raw/shots', { recursive: true })
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' })
for (const w of [1400, 390]) { const p = await b.newPage({ viewport: { width: w, height: 900 } }), bad = []; p.on('pageerror', e => bad.push(String(e))); await p.goto(`file://${O}/index.html`)
  for (const t of ['adverts', 'news', 'large', 'paper']) { await p.click(`#t-${t}`); await p.waitForTimeout(500)
    console.log(w, t, JSON.stringify(await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, broken: [...document.images].filter(i => i.src && i.complete && !i.naturalWidth).length, seen: [...document.images].filter(i => i.naturalWidth && i.offsetParent).length, spill: [...document.querySelectorAll('.on')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).length }))))
    await p.screenshot({ path: `raw/shots/${t}-${w}.png` }) }
  await p.click('#t-large'); await p.click('#large .zoom >> nth=0'); await p.waitForTimeout(300); const open = await p.evaluate(() => big.open); await p.click('.shut'); console.log(w, 'dialog', open, 'closed', !(await p.evaluate(() => big.open)), 'errors', bad.length, ...bad) }
await b.close()
