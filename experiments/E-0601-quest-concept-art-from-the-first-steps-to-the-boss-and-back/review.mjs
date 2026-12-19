import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
const names=['Chain bridge','Storm rod','Brood-spear','The Red Colossus','Rimefall','The hoard','Homecoming']
const shots=[...'ABCDEFG']
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try {
 const page=await browser.newPage({viewport:{width:1660,height:4*520+10}})
 const seen=new Set()
 const sections=shots.map((id,i)=>{
   const data=fs.readFileSync('raw/pics/'+id+'.png')
   seen.add(createHash('sha256').update(data).digest('hex'))
   return '<section><h2><span>'+id+'</span>'+names[i]+'</h2><img src="data:image/png;base64,'+data.toString('base64')+'"></section>'
 })
 assert.equal(seen.size,7)
 await page.setContent(`<style>
   body{background:#101928;color:#fff4de;font:26px Arial;margin:0 20px;display:grid;grid-template-columns:1fr 1fr;gap:0 20px}
   section{height:520px} h2{font:bold 30px/62px Arial;margin:0}
   span{color:#f8bf67;margin-right:14px}
   img{display:block;width:800px;height:450px;object-fit:contain}
   footer{align-self:center;padding-left:54px}strong{font:bold 60px Georgia}
   p{color:#f8bf67;font-size:30px}
 </style>`+sections.join('')+'<footer><strong>The Sky Isles</strong><p>Quest concept art</p>Clean Cel scenery · Shaded Mini F fighters</footer>')
 for(const [i,id] of shots.entries()){
   const el=page.locator('img').nth(i)
   const {w,h,alpha,jpg}=await el.evaluate(async im=>{
     await im.decode()
     const c=document.createElement('canvas')
     const w=c.width=im.naturalWidth,h=c.height=im.naturalHeight
     const g=c.getContext('2d')
     g.drawImage(im,0,0)
     const data=g.getImageData(0,0,w,h).data
     let alpha=0
     for(let j=3;j<data.length;j+=4)if(data[j]!==255)alpha++
     return {w,h,alpha,jpg:c.toDataURL('image/jpeg',.92).split(',')[1]}
   })
   console.log(id,w,h,alpha)
   assert(w>=1280&&w/h>1.6&&w/h<1.95&&!alpha)
   const box=await el.boundingBox()
   assert(box.x>=0&&box.y>=0&&box.x+box.width<=1660&&box.y+box.height<=2090)
   fs.writeFileSync('samples/'+id+'.jpg',Buffer.from(jpg,'base64'))
 }
 await page.screenshot({path:'samples/index.jpg',quality:86})
} finally {await browser.close()}
