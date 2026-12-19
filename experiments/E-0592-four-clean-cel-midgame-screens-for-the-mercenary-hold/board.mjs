import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try {
 const page=await browser.newPage({viewport:{width:2440,height:1510}})
 const names=['The long table','Homecoming','The breakthrough','Training day']
 const items=[...'ABCD'].map((key,i)=>'<section><b>'+key+'</b>'+names[i]+'<img src="data:image/jpeg;base64,'+fs.readFileSync('samples/'+key+'.jpg').toString('base64')+'"></section>')
 await page.setContent('<style>body{background:#171922;color:#fff3cf;font:700 33px Lato,sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin:0 16px}section{line-height:68px}b{color:#efb969;margin-right:24px}img{display:block;width:1196px;height:673px;object-fit:contain}</style>'+items.join(''))
 await page.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())))
 await page.screenshot({path:'samples/index.jpg',quality:94})
} finally {await browser.close()}
