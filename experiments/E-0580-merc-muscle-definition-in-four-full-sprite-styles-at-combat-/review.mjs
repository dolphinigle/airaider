// Build the four-way pose comparisons without requesting a vision read.
import { chromium } from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const styles=['A','B','C','D'], units=[1,4,5,2], dir='raw/review'
fs.mkdirSync(dir,{recursive:true})
const frames=['idle','idle-b','leisure','rest','rest-b','serious','hurt','celebrate','work','work-b','walk','walk-b','windup','attack']
const unique=new Set()
for (const letter of styles) for(const id of units){
 if(letter==='B'&&id===2)continue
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
   window.labels=['A   Chunky Mini','B   Shaded Mini','C   Hero Cel','D   Original Ink']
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
     if(letter==='B'&&id===2){sets.push(null);continue}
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
   window.grid=(j,zoom,small)=>{
     const w=small?296:470,h=small?233:435,margin=small?52:78
     const g=sheet(4*w,3*h+margin)
     labels.forEach((l,i)=>g.txt(l,w*(i+.5),margin*.68,small?25:38,i?'#ffdb97':'#d3e5f8'))
     sets.forEach((set,k)=>{
        if(k>=12)return
        const x=k%4*w,y=margin+Math.floor(k/4)*h
        g.panel(x+2,y+2,w-4,h-4,Math.floor(k/4)%2?'#a3b5be':'#d0d9d5')
        const f=set[j]
        if(zoom){
          g.save();g.beginPath();g.rect(x+3,y+3,w-6,h-6);g.clip()
          const s=h*1.48/set[0].h
          g.drawImage(f.img,x+w/2-(f.left+f.right)*s/2,y+12-f.top*s,f.img.width*s,f.img.height*s)
          g.restore()
        }else{
          const normal=Math.min(...set.map(z=>Math.min((w-14)/z.w,(h-18)/z.h)))
          paint(g,f,x+w/2,y+h-9,small?normal:Math.min((w-30)/f.w,(h-34)/f.h))
        }
     })
     return g.png()
   }
   window.board=(who)=>{
    const w=322,h=337,pad=61
    const g=sheet(w*7,4*(h*2+pad))
    labels.forEach((label,i)=>{
      const set=sets[who*4+i],base=i*(2*h+pad)
      g.txt(label,3.5*w,base+43,39,'#ffdb97')
      if(!set){ g.txt('Sheet unavailable',3.5*w,base+h+pad,46);return }
      const s=Math.min(...set.map(f=>Math.min((w-20)/f.w,(h-63)/f.h)))
      set.forEach((f,j)=>{
        const x=j%7*w,y=base+pad+Math.floor(j/7)*h
        g.panel(x+2,y+2,w-4,h-4,i%2?'#bacbd0':'#d0d9d5')
        paint(g,f,x+w/2,y+h-52,s)
        g.txt(headers[j],x+w/2,y+h-14,32,'#152a3b')
      })
    })
    return g.png()
   }
 },{frames,styles,units})
 const save=(name,data)=>fs.writeFileSync(dir+'/'+name+'.png',Buffer.from(data,'base64'))
 save('idle',await page.evaluate(()=>grid(0,false,false)))
 save('torso',await page.evaluate(()=>grid(0,true,false)))
 for(let i=0;i<4;i++)save('unit'+units[i],await page.evaluate(i=>board(i),i))
 for(let j=0;j<14;j++)save('anim'+j,await page.evaluate(j=>grid(j,false,true),j))
}finally{await browser.close()}
const beats=[[0,55],[1,50],[0,50],[10,22],[11,22],[10,22],[11,22],[5,40],[12,38],[13,50],[6,45],[7,55],[2,50],[3,45],[4,45],[8,45],[9,45]]
fs.writeFileSync(dir+'/timings.txt',beats.map(([f,t])=>'file anim'+f+'.png\nduration '+t/100).join('\n')+'\nfile anim9.png\n')
execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-i','timings.txt','-filter_complex','split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1:dither=bayer:bayer_scale=4','-fps_mode','vfr','-loop','0','motion.gif'],{cwd:dir})
