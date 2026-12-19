// The four screens are whole paintings. Only the review board has extra labels.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try{
 const page=await browser.newPage({viewport:{width:2552,height:1620}})
 const names=['The Hearth','The Hidden Street','The Deep Hold','The Company Banner']
 const hashes=new Set()
 const cards=[...'ABCD'].map((key,i)=>{
    const bytes=fs.readFileSync('raw/pics/'+key+'.png')
    hashes.add(createHash('sha256').update(bytes).digest('hex'))
    return '<section><header><b>'+key+'</b>'+names[i]+'</header><img src="data:image/png;base64,'+bytes.toString('base64')+'"></section>'
 })
 assert.equal(hashes.size,4)
 await page.setContent('<style>body{background:#101623;color:#fff1d5;font:700 38px Lato,sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:0 24px;margin:0 24px}header{line-height:92px}b{color:#eab96c;margin-right:22px}img{display:block;width:1240px;height:698px;object-fit:contain}</style>'+cards.join(''))
 const result=await page.evaluate(async()=>Promise.all([...document.images].map(async im=>{
   await im.decode()
   const c=document.createElement('canvas')
   c.width=im.naturalWidth;c.height=im.naturalHeight
   const g=c.getContext('2d');g.drawImage(im,0,0)
   const p=g.getImageData(0,0,c.width,c.height).data
   let transparent=0
   for(let i=3;i<p.length;i+=4)if(p[i]!==255)transparent++
   return [c.width,c.height,transparent,im.getBoundingClientRect().bottom]
 })))
 console.log(result)
 assert(result.every(([w,h,t,y])=>w>=1024&&w>h&&t===0&&y<=1620))
 await page.screenshot({path:'samples/index.jpg',quality:96})
 for(let i=0;i<4;i++)await page.locator('img').nth(i).screenshot({path:'samples/'+'ABCD'[i]+'.jpg',quality:95})
} finally{await browser.close()}
