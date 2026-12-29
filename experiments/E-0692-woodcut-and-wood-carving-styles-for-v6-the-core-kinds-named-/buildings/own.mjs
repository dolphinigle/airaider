// node buildings/own.mjs [key ...]: a building's two woodcuts behind the facts of its OWN accepted screen -> raw/shots/own-<key>.png (1920 x 1080) and own-<key>-sheet.png (the sheet at double size, as on a 4K screen)
// needs the mocks' pictures: E-0675 `python3 mock/assets.py`, E-0678 `python3 mock/assets.py`
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'
const X = path.resolve(import.meta.dirname, '../..'), D = n => path.join(X, fs.readdirSync(X).find(d => d.startsWith(n))), R = path.resolve(import.meta.dirname, '../raw'), { chromium } = createRequire(import.meta.url)('/home/irvan/airaider/1/v5/node_modules/playwright')
const AT = { farm: ['E-0675-', 'farm.html'], tavern: ['E-0678-', 'inside.html#tavern/3'], prison: ['E-0678-', 'hall.html#prison/cells-3'], museum: ['E-0678-', 'hall.html#museum'], warroom: ['E-0678-', 'hall.html#warroom'] }
const b = await chromium.launch({ args: ['--allow-file-access-from-files'], executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' })
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(AT)
for (const k of keys) { const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }); p.on('pageerror', e => console.log(k, 'ERR', e.message)); const [e, h] = AT[k], u = s => 'data:image/webp;base64,' + fs.readFileSync(`${R}/ink/${k}-${s}.webp`).toString('base64')
  await p.goto(`file://${D(e)}/mock/play/${h}`); await p.waitForTimeout(700); await p.evaluate(() => document.fonts.ready); await p.mouse.move(600, 400)
  await p.addStyleTag({ content: `#page::before,#page::after{content:""!important;position:absolute!important;pointer-events:none;mix-blend-mode:multiply}
#page::before{inset:auto 0 0 auto!important;width:716px!important;height:477px!important;background:url(${u('br')}) 100% 100%/100% auto no-repeat!important;opacity:.27!important}
#page::after{inset:0 auto auto 0!important;width:540px!important;height:360px!important;background:url(${u('tl')}) 0 0/100% auto no-repeat!important;opacity:.35!important}` })
  await p.waitForTimeout(500); await p.screenshot({ path: `${R}/shots/own-${k}.png`, scale: 'css' }); await p.screenshot({ path: `${R}/shots/own-${k}-sheet.png`, clip: { x: 1204, y: 46, width: 716, height: 1034 } })
  console.log(k, JSON.stringify(await p.evaluate(() => [document.querySelector('#name')?.textContent.trim().slice(0, 40), [...document.images].filter(i => !i.naturalWidth).length + ' missing'])), await p.evaluate(() => location.hash)); await p.close() }
await b.close()
