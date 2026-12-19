// Side-by-side splash comparisons with corresponding Idle A and Attack cutouts.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const old='../'+fs.readdirSync('..').find(d=>d.startsWith('E-0578-'))+'/raw'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try{
 const page=await browser.newPage()
 await page.exposeFunction('png',src=>'data:image/png;base64,'+fs.readFileSync(src,'base64'))
 for(let n=1;n<=6;n++){
   const data=await page.evaluate(async({old,n})=>{
    const canvas=document.createElement('canvas')
    canvas.width=2024
    canvas.height=1484
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.fillStyle='#101826'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    const load=async src=>{const img=new Image();img.src=await png(src);await img.decode();return img}
    ctx.textAlign='center'
    ctx.font='bold 40px "Liberation Sans",sans-serif'
    for(const [i,root] of [old,'raw'].entries()){
      const x=i*1024
      ctx.fillStyle=i?'#ffda89':'#d0def2'
      ctx.fillText(i?'Current Clean Cel':'Earlier Clean Cel',x+500,51)
      ctx.drawImage(await load(root+'/pics/'+n+'.png'),x,76,1000,1000)
      ctx.fillStyle='#2c3c50'
      ctx.fillRect(x,1076,1000,340)
      const frames=await Promise.all([1,7].map(j=>load(root+'/cuts/'+n+'/'+j+'.png')))
      const k=Math.min(302/Math.max(...frames.map(im=>im.height)), 920/(frames[0].width+frames[1].width))
      const gap=(1000-k*(frames[0].width+frames[1].width))/3
      let start=x+gap
      for(const f of frames){
       ctx.drawImage(f,start,1397-k*f.height,k*f.width,k*f.height)
       start+=k*f.width+gap
      }
      ctx.fillStyle=i?'#ffda89':'#d0def2'
      ctx.fillText(i?'Shaded Mini F':'Chunky Mini',x+500,1463)
    }
    return canvas.toDataURL('image/jpeg',.96).split(',')[1]
   },{old,n})
   fs.writeFileSync('raw/review/pair'+n+'.jpg',Buffer.from(data,'base64'))
 }
}finally{await browser.close()}
