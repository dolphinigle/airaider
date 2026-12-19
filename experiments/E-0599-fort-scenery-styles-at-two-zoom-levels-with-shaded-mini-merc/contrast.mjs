// Compare the outside ink against the scenery it sits on at the same street position.
// For each occupied scanline take the first and last opaque pixels, and sample the
// scenery three pixels farther out. Repeat vertically. Report median luma distance.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try {
 const page=await browser.newPage()
 const data=fs.readFileSync('sources.sha256','utf8').trim().split('\n').map(line=>line.split('  ')[1])
 const files=[...data.slice(0,3),...data.filter(f=>f.endsWith('/B.png')||f.endsWith('2.png'))]
 const raw=files.map(f=>'data:image/'+(f.endsWith('png')?'png':'webp')+';base64,'+fs.readFileSync(f).toString('base64'))
 const scores=await page.evaluate(async urls=>{
   const images=await Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
   const c=document.createElement('canvas');c.width=600;c.height=310
   const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high'
   const pixels=()=>g.getImageData(0,0,600,310).data
   const luma=(p,j)=>.2126*p[j]+.7152*p[j+1]+.0722*p[j+2]
   const median=a=>Math.round(a.sort((a,b)=>a-b)[Math.floor(a.length/2)])
   const scenery=images.slice(3).map(im=>{
      g.drawImage(im,im.width/2-300,Math.round(im.height*.855)-271,600,310,0,0,600,310)
      return pixels()
   })
   return images.slice(0,3).map((im,i)=>{
     const d=document.createElement('canvas');d.width=im.width;d.height=im.height
     const ctx=d.getContext('2d');ctx.drawImage(im,0,0)
     const alpha=ctx.getImageData(0,0,im.width,im.height).data
     let l=im.width,r=0,t=im.height,b=0
     for(let j=3;j<alpha.length;j+=4)if(alpha[j]>80){
       const x=(j>>2)%im.width,y=Math.floor((j>>2)/im.width)
       l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b)
     }
     const s=Math.min(181/(r-l),[173,151,177][i]/(b-t))
     g.clearRect(0,0,600,310)
     g.drawImage(im,109+i*190-(l+r)*s/2,271-b*s,im.width*s,im.height*s)
     const fg=pixels(),edge=[]
     for(const [n,m,stride,step] of [[310,600,2400,4],[600,310,4,2400]]){
       for(let a=0;a<n;a++)for(const sign of [-1,1]){
         for(let k=0;k<m;k++){
           const j=a*stride+(sign===1?k:m-1-k)*step
           if(fg[j+3]<220)continue
           const out=j-3*step*sign
           if(out>=0&&out<fg.length&&fg[out+3]<20)edge.push([j,out])
           break
         }
       }
     }
     return {samples:edge.length,medians:scenery.map(bg=>median(edge.map(([j,out])=>Math.abs(luma(fg,j)-luma(bg,out)))))}
   })
 },raw)
 console.log(files,scores)
}finally{await browser.close()}
