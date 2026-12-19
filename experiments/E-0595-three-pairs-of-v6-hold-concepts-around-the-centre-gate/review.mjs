// Build a compact comparison and six native-size review copies for the new Page.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const names = {
  '1A':'Footbridge','1B':'Gatehouse',
  '2A':'Wide Mess Hall','2B':'Stacked bunks and forge',
  '3A':'First buildings','3B':'Full company'
}
const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || '/usr/bin/google-chrome'})
try {
  const page = await browser.newPage({viewport:{width:1660,height:1560}})
  const hashes = new Set()
  const sections = Object.entries(names).map(([key,name])=>{
    const bytes = fs.readFileSync('raw/pics/'+key+'.png')
    hashes.add(createHash('sha256').update(bytes).digest('hex'))
    return '<section><header><b>'+key+'</b>'+name+'</header><img src="data:image/png;base64,'+bytes.toString('base64')+'"></section>'
  })
  assert.equal(hashes.size,6)
  await page.setContent(`<style>
    body{background:#101623;color:#fff1d5;font:700 28px Lato,sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:0 20px;margin:0 20px}
    header{line-height:62px}b{color:#eab96c;margin-right:16px}
    img{display:block;width:800px;height:450px;object-fit:contain}
  </style>`+sections.join(''))
  for(const [i,key] of Object.keys(names).entries()) {
    const im = page.locator('img').nth(i)
    const {w,h,t,jpg} = await im.evaluate(async el=>{
      await el.decode()
      const c=document.createElement('canvas')
      const w=c.width=el.naturalWidth, h=c.height=el.naturalHeight
      const g=c.getContext('2d')
      g.drawImage(el,0,0)
      const p=g.getImageData(0,0,w,h).data
      let t=0
      for(let j=3;j<p.length;j+=4) if(p[j]!==255) t++
      return {w,h,t,jpg:c.toDataURL('image/jpeg',0.92).split(',')[1]}
    })
    const box=await im.boundingBox()
    assert(w>=1024 && w>h && !t && box.y+box.height<=1560 && box.x+box.width<=1660)
    console.log(key,w,h,t)
    fs.writeFileSync('samples/'+key+'.jpg',Buffer.from(jpg,'base64'))
  }
  await page.screenshot({path:'samples/index.jpg',quality:88})
} finally {
  await browser.close()
}
