// Render a matched encounter with the v5 stage, entirely offline.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import esbuild from '../../v5/node_modules/esbuild/lib/main.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const sheets='raw/cuts'
const mercs='../'+fs.readdirSync('..').find(d=>d.startsWith('E-0586-'))+'/raw/cuts'
const out='raw/review'
fs.mkdirSync(out,{recursive:true})
const roles=['idle','idle-b','hurt','cry','kneel','windup','attack','corpse','cast-windup','cast']
const bundle=await esbuild.build({
 entryPoints:['../../v5/src/web/stage/stage.ts'],bundle:true,write:false,format:'iife',globalName:'Demo',
 define:{'process.env.NODE_ENV':'"production"','import.meta.env.DEV':'false'},logLevel:'silent'
})
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try{
for(const style of ['Bandits','Insects']){
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',err=>errors.push(String(err)))
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url()), name=url.pathname.slice(1)
  if(url.host!=='mock.invalid'||name.startsWith('ai/'))return route.abort()
  if(!name)return route.fulfill({contentType:'text/html',body:'<style>body{margin:0}canvas{width:1280px;height:720px}</style><canvas></canvas>'})
  if(name.endsWith('.fx.json'))return route.fulfill({status:404,body:''})
  let file
  if(name.startsWith('loc/ruins/bandits/cut/room-bell-tower-yard.')) file='../../v5/public/'+name
  const m=/^merc([145])-(.*)\.webp$/.exec(name)
  if(m)file=mercs+'/0'+m[1]+'F/u-'+m[2]+'.webp'
  const f=/^foe([123])-(.*)\.webp$/.exec(name)
  if(f)file=sheets+'/'+(Number(f[1])+(style==='Insects'?3:0))+'/'+(1+roles.indexOf(f[2]))+'.png'
  if(!file||!fs.existsSync(file)){errors.push(name);return route.abort()}
  return route.fulfill({path:file})
 })
 await page.goto('http://mock.invalid/')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const result=await page.evaluate(async()=>{
   let seed=87
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const canvas=document.querySelector('canvas')
   const stage=new Demo.Stage(canvas,{quality:'high'})
   cancelAnimationFrame(stage.raf)
   const room='bell-tower-yard'
   stage.setPlace({location:{dir:'ruins/bandits',rooms:[{slug:room,name:'Bell Tower Yard',cover:'outdoor'}]},hour:15,weather:'clear'})
   const squad=[1,4,5].map((n,i)=>({id:'m'+n,side:'squad',slot:i,sheet:{base:'merc'+n,kind:'merc',cm:180},hp:90,max:90}))
   const foes=[1,2,3].map((n,i)=>({id:'e'+n,side:'foe',slot:i,sheet:{base:'foe'+n,kind:'foe',cm:[173,175,202][i]},hp:100,max:100,boss:n===3,status:n===2?{aura:'elite'}:{}}))
   const actors=squad.concat(foes)
   await stage.preload({rooms:[room],sheets:actors.map(a=>a.sheet)})
   stage.play([{t:'room',room},{t:'spawn',actors},{t:'wait',ms:600},
    {t:'attack',actor:'m1',hits:[{target:'e1',dmg:31,hp:69}],el:'Physical',weight:'heavy'},
    {t:'wait',ms:260},{t:'attack',actor:'e2',hits:[{target:'m1',dmg:23,hp:67}],el:'Physical'},
    {t:'wait',ms:200},{t:'attack',actor:'m4',hits:[{target:'e1',dmg:42,hp:27}],el:'Fire',weight:'heavy'},
    {t:'wait',ms:480}])
   const snaps=[],seen=new Set()
   for(let i=0;i<350;i++){
     if(stage.waiting)await stage.run.ready
     stage.step(1/30)
     const front=stage.actors.get('m1')
     if(!front)continue
     if(!stage.room?.img||stage.actors.size!==6)throw Error('Missing actor or room')
     for(const [id,u] of stage.actors)seen.add(id+' '+u.role)
     if(i%3===0){
       stage.draw()
       snaps.push({jpeg:canvas.toDataURL('image/jpeg',.93).split(',')[1],role:front.role})
     }
     if(!stage.run&&!stage.queue.length&&!stage.beat)break
   }
   stage.destroy()
   return {snaps,seen:[...seen]}
 })
 if(errors.length||!result.seen.includes('m1 attack'))throw Error(JSON.stringify({errors,seen:result.seen}))
 console.log(style,result.snaps.length,result.seen)
 const prefix='raw/battle'+style
 fs.mkdirSync(prefix,{recursive:true})
 result.snaps.forEach(({jpeg},j)=>fs.writeFileSync(prefix+'/'+j+'.jpg',Buffer.from(jpeg,'base64')))
 fs.copyFileSync(prefix+'/1.jpg',out+'/idle-'+style+'.jpg')
 fs.copyFileSync(prefix+'/'+result.snaps.findIndex(f=>f.role==='attack')+'.jpg',out+'/strike-'+style+'.jpg')
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','10','-i',prefix+'/%d.jpg','-frames:v',String(result.snaps.length),'-filter_complex','scale=822:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',out+'/battle'+style+'.gif'])
 await page.close()
}
}finally{await browser.close()}
