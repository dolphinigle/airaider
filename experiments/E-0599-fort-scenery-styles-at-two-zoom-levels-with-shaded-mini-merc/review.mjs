// Compare the two full concept paintings and place unchanged game sprites on the central road.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const source='../E-0598-eleven-storeys-of-the-hold-and-a-three-room-zoom/raw/pics/'
const cuts='../E-0586-shaded-mini-f-across-four-mercs-and-two-thralls-before-choos/raw/cuts/'
const names={A:'Clean Cel',B:'Bold Cel',C:'Gouache',D:'Ink Print',E:'Painted Miniature'}
const hashes=new Map()
function load(file,ext) {
  const bytes=fs.readFileSync(file)
  hashes.set(file,createHash('sha256').update(bytes).digest('hex'))
  return 'data:image/'+ext+';base64,'+bytes.toString('base64')
}
const save=(name,data)=>fs.writeFileSync('samples/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'))
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try {
 const page=await browser.newPage()
 const actors=['01','03','05'].map(id=>load(cuts+id+'F/u-walk.webp','webp'))
 const sizes=await page.evaluate(async actors=>{
   window.decode=async url=>{const pic=new Image();pic.src=url;await pic.decode();return pic}
   window.canvas=(w,h)=>{
     const c=document.createElement('canvas');c.width=w;c.height=h
     const g=c.getContext('2d',{willReadFrequently:true})
     g.imageSmoothingQuality='high';g.fillStyle='#111c2c';g.fillRect(0,0,w,h)
     return g
   }
   window.matrix=canvas(1820,5*570)
   window.gates=canvas(1260,3*382)
   window.label=(g,x,y,a,b)=>{
     g.font='bold 29px Arial';g.fillStyle='#ffca78';g.fillText(a,x,y)
     g.fillStyle='#fff6df';g.fillText(b,x+46,y)
   }
   window.actors=await Promise.all(actors.map(async(url,i)=>{
     const pic=await decode(url),w=pic.width,h=pic.height
     const g=canvas(w,h);g.clearRect(0,0,w,h);g.drawImage(pic,0,0)
     const d=g.getImageData(0,0,w,h).data
     let l=w,r=0,t=h,b=0
     for(let j=3;j<d.length;j+=4)if(d[j]>80){
       const x=(j>>2)%w,y=Math.floor((j>>2)/w)
       l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b)
     }
     if(l>=r||t>=b)throw Error('No sprite')
     const scale=Math.min(181/(r-l),[173,151,177][i]/(b-t))
     const cx=109+i*190
     return {pic,x:cx-(l+r)*scale/2,y:271-b*scale,w:w*scale,h:h*scale,cx,
             bounds:[cx-(r-l)*scale/2,271-(b-t)*scale,cx+(r-l)*scale/2,271]}
   }))
   return window.actors.map(a=>a.bounds)
 },actors)
 console.log('Sprite bounds',sizes)
 for(const [i,[l,t,r,b]] of sizes.entries())assert(l>0&&r<600&&t>0&&b<308&&(!i||l>sizes[i-1][2]))
 for(const [i,[key,name]] of Object.entries(names).entries()){
   for(const view of [1,2]){
     const id=key+view
     const url=load(key==='A'?source+(view===1?'A':'B')+'.png':'raw/pics/'+id+'.png','png')
     const {w,h,jpg}=await page.evaluate(async({url,key,name,i,view})=>{
       const im=await decode(url),w=im.width,h=im.height
       const g=canvas(w,h);g.clearRect(0,0,w,h);g.drawImage(im,0,0)
       const rgba=g.getImageData(0,0,w,h).data
       for(let a=3;a<rgba.length;a+=4)if(rgba[a]!==255)throw Error('Transparency')
       if(view===1)label(matrix,18,i*570+38,key,name)
       if(view===2){
         const x=20+(i%2)*620,y=Math.floor(i/2)*382
         label(gates,x,y+39,key,name)
         const crop=canvas(600,310)
         crop.drawImage(im,w*.5-300,Math.round(h*.855)-271,600,310,0,0,600,310)
         for(const a of actors){
           crop.fillStyle='rgba(34,19,28,.24)';crop.beginPath()
           crop.ellipse(a.cx,270,54,8,0,0,Math.PI*2);crop.fill()
           crop.drawImage(a.pic,a.x,a.y,a.w,a.h)
         }
         g.drawImage(crop.canvas,w*.5-300,Math.round(h*.855)-271)
         gates.drawImage(crop.canvas,x,y+55)
       }
       matrix.drawImage(g.canvas,16+(view-1)*900,i*570+52,888,500)
       return {w,h,jpg:g.canvas.toDataURL('image/jpeg',.91)}
     },{url,key,name,i,view})
     console.log(id,w,h);assert(Math.abs(w/h-16/9)<.02&&w>=1440)
     save(id,jpg)
   }
 }
 assert.equal(new Set(hashes.values()).size,13)
 const [index,comparison]=await page.evaluate(()=>{
    gates.fillStyle='#ffca78';gates.font='bold 38px Arial';gates.fillText('Shaded Mini F',674,892)
    gates.fillStyle='#fff6df';gates.font='28px Arial'
    gates.fillText('Blidger, the elf and the dragonkin',674,950)
    gates.fillText('Same three walk frames in every gate',674,998)
    return [matrix,gates].map(g=>g.canvas.toDataURL('image/jpeg',.92))
 })
 save('index',index);save('gates',comparison)
 fs.writeFileSync('sources.sha256',[...hashes].map(([file,hash])=>hash+'  '+file+'\n').join(''))
} finally { await browser.close() }
