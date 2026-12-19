import { chromium } from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const url='http://127.0.0.1:5199/'
const save=fs.readFileSync('raw/state.json','utf8'),worker=fs.readFileSync('raw/worker.txt','utf8')
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
const ctx=await browser.newContext({viewport:{width:1920,height:1080}})
const errors=[]
await ctx.route(u=>u.pathname.startsWith('/ai/'),r=>r.abort())
await ctx.addInitScript(()=>localStorage.setItem('airaider.v5.ai','off'))
await ctx.route('**/mock-art/*.png',r=>r.fulfill({path:'raw/pics/'+r.request().url().split('/').pop(),contentType:'image/png'}))
const page=await ctx.newPage()
page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
const image=async name=>page.screenshot({path:'samples/'+name+'.jpg',quality:94})
const world='.hworld[data-testid=hold-world]'
const settled=async()=>{
 await page.waitForSelector(world+' .hroom')
 await page.waitForTimeout(650)
 await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('.hworld img')].map(i=>i.decode().catch(()=>{})));await document.fonts.ready})
}
try {
 await page.goto(url)
 await page.evaluate(x=>{localStorage.setItem('airaider.v5.save',x);localStorage.removeItem('airaider.v5.prefs')},save)
 await page.reload()
 await page.getByRole('button',{name:/Continue/}).first().click()
 await page.waitForSelector('[data-testid=paper],[data-testid=hold]')
 await page.waitForTimeout(600)
 const begin=page.locator('.k-modal-layer button:has-text("Begin")')
 if(await begin.count())await begin.first().click()
 if(await page.locator('[data-testid=paper]').count())await page.locator('.shead button:has-text("←")').first().click()
 await settled()
 const state=await page.evaluate(()=>({
  actors:[...document.querySelectorAll('.hworld .hmerc')].map(e=>[e.dataset.unit,e.dataset.pose,e.querySelector('img')?.naturalHeight]),
  slots:[...document.querySelectorAll('.hroom')].map(e=>[e.dataset.cell,e.dataset.building,e.getBoundingClientRect().y,e.querySelector('img')?.naturalHeight]),
  modal:document.querySelector('[aria-modal=true]')?.innerText.slice(0,100), missing:[...document.querySelectorAll('.hworld img')].filter(i=>!i.naturalWidth).map(i=>i.src).slice(0,4)}))
 console.log(state)
 await image('baseline')
 assert.equal(state.actors.length,8)
 assert(state.actors.every(e=>e[2]>0))
 assert(!state.modal)
 assert(!errors.length)
 const readyArt=async()=>{
  await page.evaluate(()=>window.installRoomArt())
  await page.waitForFunction(()=>document.querySelectorAll('.demoFront').length===2)
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.demoFront,[data-demo] > img')].map(i=>i.decode())))
  await page.waitForTimeout(240)
 }
 // One zoom step out leaves the two outer rooms clear of the resource and merc panels.
 await page.locator('[data-testid=zoom-out]').first().click()
 await page.mouse.move(3,4);await page.waitForTimeout(720)
 await image('baseline')
 await page.addScriptTag({path:'layers.js'})
 await readyArt()
 const checks=await page.evaluate(()=>({
   changed:[...document.querySelectorAll('[data-demo]')].map(e=>e.dataset.demo),
   bounds:[...document.querySelectorAll('.demoFront')].map(e=>e.getBoundingClientRect().toJSON()),
   count:document.querySelectorAll('.hmerc.post').length
 }))
 console.log(checks)
 assert.equal(checks.changed.length,5);assert.equal(checks.count,8)
 await image('modular')
 await page.locator('[data-testid=hold-labels] button[data-v=off]').click(); await page.mouse.move(2,4); await page.waitForTimeout(300); await image('no-labels')
 await page.evaluate(()=>document.body.classList.add('preview'))
 await page.addStyleTag({content:`
  body.preview .hworld[data-testid=hold-world]{transition:none!important;transform:translate(-378px,-211px) scale(1.2)!important;--s:1.2!important;--inv:.83333!important}
  body.preview .hworld .hlab,body.preview .hworld .hfx,body.preview .hworld .hwx{visibility:hidden}
  body.noFront .demoFront,body.noPeople .hmerc{visibility:hidden}
 `})
 // Crop the stage, never the screen-space controls.
 await page.waitForTimeout(600)
 const box=await page.locator('.hroom[data-building="Mess Hall"]').first().boundingBox()
 const clip={x:Math.floor(box.x),y:Math.floor(box.y),width:1152,height:648}
 console.log('clip',clip)
 const close=async name=>page.screenshot({path:'samples/'+name+'.jpg',quality:94,clip})
 await page.evaluate(()=>document.body.classList.add('noFront','noPeople'));await close('rooms')
 await page.evaluate(()=>document.body.classList.remove('noPeople'));await close('workers')
 await page.evaluate(()=>document.body.classList.remove('noFront'));await close('foreground')
 const frame=async()=>page.screenshot({clip,type:'jpeg',quality:86})
 const frames=Array(6).fill(await frame())
 const crew='.hmerc[data-unit="'+worker+'"]'
 const source=await page.locator(crew).getAttribute('data-pose')
 assert.equal(source,'work')
 await page.locator('[data-door="jobs"] button').first().click()
 await page.locator('[data-testid="job-worker"][data-unit="'+worker+'"]').first().click()
 await page.locator('[data-testid="jobs-bench"]').click()
 await page.waitForTimeout(300)
 await page.locator('.shead button:has-text("←")').first().click()
 await page.waitForSelector(world+' .hroom')
 await page.waitForSelector(crew+'.walker',{state:'attached',timeout:3000})
 await readyArt()
 await page.mouse.move(5,5)
 let climbed=false
 for(let n=0;n<90;n++){
   const [walking,stairs]=await page.evaluate(sel=>[!!document.querySelector(sel+'.walker'),!!document.querySelector('.hstair.inuse')],crew)
   if(!walking)break
   if(stairs)climbed=true
   frames.push(await frame())
   await page.waitForTimeout(185)
 }
 console.log('frames',frames.length,'stairs',climbed)
 const target=await page.locator(crew+'.post').getAttribute('data-pose',{timeout:3500})
 assert.equal(target,'leisure');assert(climbed)
 const pos=await page.locator(crew+'.post').boundingBox()
 console.log('destination',pos)
 const dest=await page.locator('.hroom[data-building="Mess Hall"]').first().boundingBox()
 console.log('room at both ends',box,dest)
 assert(Math.abs(dest.y-box.y)<1&&Math.abs(dest.x-box.x)<1)
 assert(pos.x>=box.x&&pos.x<=box.x+576&&Math.abs(pos.y+pos.height*.985-(box.y+264))<2)
 await close('arrival')
 for(let i=0;i<5;i++){frames.push(await frame());await page.waitForTimeout(160)}
 fs.mkdirSync('raw/walk',{recursive:true})
 frames.forEach((bytes,i)=>fs.writeFileSync('raw/walk/'+String(i).padStart(3,'0')+'.jpg',bytes))
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','8','-i','raw/walk/%03d.jpg','-frames:v',String(frames.length),'-filter_complex','scale=768:432:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0','samples/walk.gif'])
 console.log('GIF',fs.statSync('samples/walk.gif').size)
 assert(!errors.length)
}finally{await browser.close()}
