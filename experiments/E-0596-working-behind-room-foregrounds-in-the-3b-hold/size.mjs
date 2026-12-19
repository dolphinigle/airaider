// One painting rendered at two proposed display sizes. No in-game UI.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || '/usr/bin/google-chrome'})
try {
  const page = await browser.newPage({viewport:{width:1096,height:454},deviceScaleFactor:1})
  const src = 'data:image/png;base64,' + readFileSync('raw/pics/C.png').toString('base64')
  const slots = [5,3].map(n=>({n,w:1920/n,h:1920/n*9/16}))
  const cards=slots.map(({n,w,h})=>`<section><header>${n} across <span>${w} × ${h}</span></header><img src="${src}" width="${w}" height="${h}"></section>`)
  await page.setContent(`<style>
    body {background:#131e2d;margin:24px;display:flex;gap:24px;align-items:flex-end;color:#f8ead4;font:700 21px Lato,sans-serif}
    header {display:flex;justify-content:space-between;line-height:46px}
    span {color:#f2be74}
    img {display:block;object-fit:contain}
  </style>`+cards.join(''))
  for(const [i,{w,h}] of slots.entries()) {
    const im=page.locator('img').nth(i)
    await im.evaluate(el=>el.decode())
    const b=await im.boundingBox()
    assert(b.width===w && b.height===h && b.y+h===430 && b.x+w<=1072)
    console.log(b)
  }
  await page.screenshot({path:'samples/size.jpg',quality:95})
} finally {
  await browser.close()
}
