// Run in this experiment after cut.py. This only lays out the saved frames.
import { chromium } from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
const names = ['Toll-Bridge Breaker', 'Bell-Wrecker', 'King of the Gallows Road', 'Needle Mantis', 'Dragonfly Lancer', 'Silk Widow']
const labels = ['Idle A','Idle B','Hurt','Cry','Kneel','Wind-up','Attack','Corpse','Wind-up','Skill']
const ranks = ['Normal','Elite','Boss']
const path = 'raw/review'
fs.mkdirSync(path, {recursive:true})
const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || '/usr/bin/google-chrome',args:['--no-sandbox']})
const page = await browser.newPage()
await page.exposeFunction("png",src=>"data:image/png;base64,"+fs.readFileSync(src,"base64"))
await page.evaluate(async()=>{
 window.load = async src=>{let img=new Image; img.src=await png(src); await img.decode();return img}
 window.poses = await Promise.all(Array.from({length:6},(_,i)=>Promise.all(Array.from({length:10},(_,j)=>load('raw/cuts/'+(i+1)+'/'+(j+1)+'.png')))))
 window.fresh = (w,h)=>{
  let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  let ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high'
  ctx.fillStyle='#101826';ctx.fillRect(0,0,w,h)
  ctx.textAlign='center'
  return ctx
 }
 window.panel = (ctx,x,y,w,h)=>{
  const grad=ctx.createLinearGradient(0,y,0,y+h)
  grad.addColorStop(0,'#344559');grad.addColorStop(1,'#1e2c3d')
  ctx.fillStyle=grad;ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.fill()
 }
 window.title=(ctx,label,x,y,size,color='#fdf7e7')=>{
  ctx.fillStyle=color;ctx.font='bold '+size+'px "Liberation Sans",sans-serif';ctx.fillText(label,x,y)
 }
 window.drawPose=(ctx,img,x,y,scale)=>{
  const w=img.width*scale,h=img.height*scale
  ctx.drawImage(img,x-w/2,y-h,w,h)
 }
 window.save=ctx=>ctx.canvas.toDataURL('image/png').split(',')[1]
})
for(let i=0;i<6;i++){
 const data=await page.evaluate(async({labels,i})=>{
   const ctx=fresh(2518,1080)
   ctx.drawImage(await load('raw/pics/'+(i+1)+'.png'),0,0,1080,1080)
   const frames=poses[i],wide=j=>j==6||j==9
   const scale=Math.min(...frames.map((f,j)=>Math.min((wide(j)?674:319)/f.width,284/f.height)))
   for(let j=0;j<10;j++){
     const row=j<4?0:j<7?1:2,col=j-[0,4,7][row]
     const x=1094+356*col,y=6+356*row,w=wide(j)?702:346
     panel(ctx,x,y,w,346)
     drawPose(ctx,frames[j],x+w/2,y+298,scale)
     title(ctx,labels[j],x+w/2,y+334,34,wide(j)?'#ffda89':'#edf5ff')
   }
   return save(ctx)
 },{labels,i})
 fs.writeFileSync(path+'/enemy'+(i+1)+'.png',Buffer.from(data,'base64'))
}
const beats=[[0,40],[1,40],[0,40],[3,55],[5,45],[6,55],[0,40],[8,45],[9,55],[2,42],[4,55],[7,95]]
for(const j of new Set(beats.map(b=>b[0]))){
 const data=await page.evaluate(({j,names,labels,ranks})=>{
   const ctx=fresh(1110,624)
   title(ctx,['Idle A','Idle B','Hurt','Battle cry','Kneel','Attack wind-up','Attack','Corpse','Skill wind-up','Skill'][j],555,38,28,'#ffda89')
   poses.forEach((frames,i)=>{
     const x=8+366*(i%3),y=54+284*Math.floor(i/3)
     panel(ctx,x,y,360,277)
     title(ctx,ranks[i%3].toUpperCase(),x+180,y+27,17,'#c7dbed')
     const scale=Math.min(...frames.map((f,k)=>Math.min((k===6||k===9?325:230)/f.width,183/f.height)))
     const f=frames[j],wide=j===6||j===9
     drawPose(ctx,f,x+(wide?Math.max(155,14+f.width*scale/2):147),y+222,scale)
     title(ctx,names[i],x+180,y+260,23)
   })
   return save(ctx)
 },{names,labels,j,ranks})
 fs.writeFileSync(path+'/pose'+j+'.png',Buffer.from(data,'base64'))
}
await browser.close()

const inputs=beats.map(([j,t])=>'file pose'+j+'.png\nduration '+(t/100)).join('\n')
fs.writeFileSync(path+'/timing.txt',inputs+'\nfile pose7.png\n')
execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-i','timing.txt','-filter_complex','split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1:dither=bayer:bayer_scale=4','-fps_mode','vfr','-loop','0','combat.gif'],{cwd:path})
