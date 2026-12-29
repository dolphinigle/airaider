// node look.mjs PAGE_DIR: the page at 1400 and 390 px into raw/shots, with overflow and missing pictures counted
import { createRequire } from 'node:module'; import fs from 'node:fs'
const { chromium } = createRequire('/home/irvan/airaider/1/v5/')('playwright'), O = process.argv[2]; fs.mkdirSync('raw/shots', { recursive: true })
const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' })
for (const w of [1400, 390]) { const p = await b.newPage({ viewport: { width: w, height: 900 } }); await p.goto(`file://${O}/index.html`); await p.waitForTimeout(500)
  console.log(w, await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, missing: [...document.images].filter(i => !i.naturalWidth).length, spill: [...document.querySelectorAll('.on')].filter(e => e.scrollHeight > e.clientHeight + 1).length })))
  await p.screenshot({ path: `raw/shots/page-${w}.png`, fullPage: true }); if (w == 1400) { let n = 0; for (const e of await p.$$('.paper')) await e.screenshot({ path: `raw/shots/paper-${++n}.png` }) } }
await b.close()
