// E-0583 layout, with B, E and F side by side.
import { chromium } from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const styles=['B','E','F'], units=[1], dir='raw/review'
fs.mkdirSync(dir,{recursive:true})
const frames=['idle','idle-b','leisure','rest','rest-b','serious','hurt','celebrate','work','work-b','walk','walk-b','windup','attack']
const unique=new Set()
for (const letter of styles) for(const id of units){
 const root='raw/cuts/'+letter+id
 const {checks:c}=JSON.parse(fs.readFileSync(root+'/report.json'))
 if(c.cells_found!==14||c.canvas_clip?.length) throw Error('Missing or clipped frame '+root)
 console.log(letter+id,c.frames_pass, c.flags)
 for(const f of frames){
  const data=fs.readFileSync(root+'/u-'+f+'.webp')
  unique.add(createHash('sha256').update(data).digest('hex'))
 }
}
console.log(unique.size,'different frames')
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try{
 const page=await browser.newPage()
 await page.exposeFunction('src',key=>'data:image/webp;base64,'+fs.readFileSync('raw/cuts/'+key,'base64'))
 await page.evaluate(async({frames,styles,units})=>{
   window.labels=['B   Shaded Mini','E   Short','F   Super-deformed']
   window.headers=['Idle A','Idle B','Leisure','Rest A','Rest B','Serious','Hurt','Victory','Work A','Work B','Walk A','Walk B','Wind-up','Attack']
   window.sheet=(w,h)=>{
    const cv=document.createElement('canvas'); cv.width=w;cv.height=h
    const g=cv.getContext('2d',{willReadFrequently:true})
    g.imageSmoothingQuality='high'
    g.panel=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    g.txt=(t,x,y,size,c='#f8f2e7')=>{g.font='bold '+size+'px "Liberation Sans",sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(t,x,y)}
    g.panel(0,0,w,h,'#111c28')
    g.png=()=>cv.toDataURL().split(',')[1]
    return g
   }
   window.sets=[]
   for(const id of units)for(const letter of styles){
     const set=[]
     for(const frame of frames){
       const img=new Image()
       img.src=await src(letter+id+'/u-'+frame+'.webp');await img.decode()
       const g=sheet(img.width,img.height)
       g.clearRect(0,0,img.width,img.height);g.drawImage(img,0,0)
       const data=g.getImageData(0,0,img.width,img.height).data
       let left=img.width,right=0,top=img.height,bottom=0,count=0
       for(let j=3;j<data.length;j+=4)if(data[j]>80){
         const p=j>>2,x=p%img.width,y=Math.floor(p/img.width)
         left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++
       }
       if(count<1000)throw Error('empty '+letter+id+frame)
       set.push({img,left,right,top,bottom,w:right-left+1,h:bottom-top+1})
     }
     sets.push(set)
   }
   window.paint=(g,f,cx,base,s)=>{
     const x=cx-(f.right+f.left)*s/2,y=base-f.bottom*s
     g.drawImage(f.img,x,y,f.img.width*s,f.img.height*s)
   }
   // Compare silhouette overlap on the game canvases without registration.
   window.overlap=set=>{
     const masks=set.slice(0,2).map(({img})=>{
       const g=sheet(img.width,img.height)
       g.clearRect(0,0,img.width,img.height);g.drawImage(img,0,0)
       return g.getImageData(0,0,img.width,img.height).data
     })
     let shared=0,union=0
     for(let p=3;p<masks[0].length;p+=4){
       const a=masks[0][p]>80,b=masks[1][p]>80
       if(a&&b)shared++
       if(a||b)union++
     }
     return shared/union
   }
   window.grid=(cols,rows,w,h,mode)=>{
     const motion=mode==='motion', idle=mode==='idle'
     const pad=motion?45:66, side=motion||idle?0:147
     const g=sheet(side+w*cols.length,pad+h*rows.length)
     for(const [xIndex,i] of cols.entries()){
       const set=sets[i],cx=side+w*(xIndex+.5)
       g.txt(labels[i],cx,pad*.67,motion?21:30,i===2?'#8fe7c7':i===0?'#ffda99':'#deebef')
       // Same idle height in the close-up. One scale per full sheet for all other views.
       const scale=idle?Math.min((h-34)/set[0].h,(w-28)/set[0].w):Math.min(...set.map(f=>Math.min((w-14)/f.w,(h-20)/f.h)))
       rows.forEach((j,k)=>{
         const y=pad+k*h
         g.panel(cx-w/2+2,y+2,w-4,h-4,k%2?'#a9bdc6':'#d0d9d5')
         if(side&&xIndex===0)g.txt(headers[j],side/2,y+h/2,28)
         paint(g,set[j],cx,y+h-(idle?17:10),scale)
       })
     }
     return g.png()
   }
 },{frames,styles,units})
 console.log("Idle A bounds",await page.evaluate(()=>sets.map(set=>[set[0].w,set[0].h])))
 console.log('idle overlap',await page.evaluate(()=>sets.map(overlap)))
 const save=(name,data)=>fs.writeFileSync(dir+'/'+name+'.png',Buffer.from(data,'base64'))
 save('idle',await page.evaluate(()=>grid([0,1,2],[0],460,510,'idle')))
 for(let n=0;n<2;n++)save('poses'+n,await page.evaluate(n=>grid([0,1,2],Array.from({length:7},(_,j)=>7*n+j),355,267),n))
 for(let j=0;j<14;j++)save('anim'+j,await page.evaluate(j=>grid([0,1,2],[j],320,250,'motion'),j))
}finally{await browser.close()}
const beats=[[0,55],[1,50],[0,50],[10,22],[11,22],[10,22],[11,22],[5,40],[12,38],[13,50],[6,45],[7,55],[2,50],[3,45],[4,45],[8,45],[9,45]]
fs.writeFileSync(dir+'/timings.txt',beats.map(([f,t])=>'file anim'+f+'.png\nduration '+t/100).join('\n')+'\nfile anim9.png\n')
execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-i','timings.txt','-filter_complex','split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1:dither=bayer:bayer_scale=4','-fps_mode','vfr','-loop','0','motion.gif'],{cwd:dir})
