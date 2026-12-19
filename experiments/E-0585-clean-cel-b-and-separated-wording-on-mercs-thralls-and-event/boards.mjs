import fs from 'node:fs'
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
const ids=process.argv.slice(2)
fs.mkdirSync('raw/boards',{recursive:true})
try{
 const page=await browser.newPage()
 for(const id of ids){
  const unit=Number(id)<8
  const files=['B','N'].flatMap(tag=>unit?['splash','face','face-happy','face-serious','face-shocked'].map(f=>'raw/cuts/'+id+tag+'/u-'+f+'.webp'):['raw/pics/'+id+tag+'.png'])
  const urls=files.map(f=>'data:image/'+f.split('.').at(-1)+';base64,'+fs.readFileSync(f,'base64'))
  const data=await page.evaluate(async({urls,unit})=>{
   const images=await Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
   const w=unit?932:1536,h=unit?1254:1024,gap=12,top=unit?94:134,fw=(w-3*4)/4
   const canvas=document.createElement('canvas')
   canvas.width=2*w+gap;canvas.height=top+h+(unit?fw+6:0)
   const g=canvas.getContext('2d');g.imageSmoothingQuality='high'
   const panel=(x,y,width,height,c)=>{g.fillStyle=c;g.fillRect(x,y,width,height)}
   panel(0,0,canvas.width,canvas.height,'#152231')
   g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.round(top*.49)+'px "Liberation Sans",sans-serif'
   for(let i=0;i<2;i++){
     const x=i*(w+gap), im=images[unit?5*i:i],s=Math.min(w/im.width,h/im.height)
     g.fillStyle=i?'#a6efce':'#ffdfac'
     g.fillText(i?'Proposed wording':'Previous Clean Cel B',x+w/2,top*.53)
     g.drawImage(im,x+(w-im.width*s)/2,top+(h-im.height*s)/2,im.width*s,im.height*s)
     if(unit)for(let f=0;f<4;f++){
       panel(x+f*(fw+4),top+h+6,fw,fw,'#a7b8c5')
       g.drawImage(images[5*i+1+f],x+f*(fw+4),top+h+6,fw,fw)
     }
   }
   return canvas.toDataURL('image/jpeg',.965).split(',')[1]
  },{urls,unit})
  fs.writeFileSync('raw/boards/'+id+'.jpg',Buffer.from(data,'base64'))
  console.log(id,fs.statSync('raw/boards/'+id+'.jpg').size)
 }
}finally{await browser.close()}
