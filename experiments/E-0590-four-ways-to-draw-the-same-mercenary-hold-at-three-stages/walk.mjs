// Test occlusion on the same v5 rooms, with real E-0586 cutouts. No generated background edits.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const root='../../v5/public/img/hold/'
const cuts='../'+fs.readdirSync('..').find(n=>n.startsWith('E-0586-'))+'/raw/cuts/'
const src={}
function add(id,path){src[id]='data:image/webp;base64,'+fs.readFileSync(path+'.webp').toString('base64')}
for(const id of ['dormitory','warroom','workyard'])add(id,root+'rooms/'+id+'-above-t2')
for(const n of [16,25,23,14,34,18])add(n,root+'decor/decor-'+n)
for(const [id,action] of [['01F','walk'],['03F','idle'],['04F','work'],['05F','idle']]){
  for(let i=0;i<2;i++)add(id+i,cuts+id+'/u-'+action+(i?'-b':''))
}

const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try {
const page=await browser.newPage()
await page.evaluate(async src=>{
  const W=864,H=216
  function layer(w,h){
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    const g=c.getContext('2d',{willReadFrequently:true})
    g.imageSmoothingQuality='high'
    return g
  }
  const g=layer(W,H*3),floor=layer(W,H),walker=layer(W,H),fronts=[0,1,2].map(()=>layer(W,H))
  const images={}
  await Promise.all(Object.entries(src).map(async([key,url])=>{
    const img=new Image()
    img.src=url;await img.decode()
    const a=layer(img.width,img.height)
    a.drawImage(img,0,0)
    const d=a.getImageData(0,0,img.width,img.height).data
    let l=img.width,r=0,t=img.height,b=0
    for(let i=3;i<d.length;i+=4)if(d[i]>95){
      const x=(i>>2)%img.width,y=Math.floor((i>>2)/img.width)
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
    }
    if(l>=r||t>=b)throw Error('empty '+key)
    images[key]={img,l,r,t,b}
  }))
  function paint(ctx,key,x,y,h){
    const {img,l,r,b,t}=images[key],s=h/(b-t+1)
    ctx.drawImage(img,x-(r+l)*s/2,y-b*s,img.width*s,img.height*s)
  }
  const rect=(ctx,x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  rect(floor,0,0,W,H,'#142029')
  rect(floor,0,26,W,162,'#a2c3cf')
  for(const [i,name] of ['dormitory','warroom','workyard'].entries()){
    floor.drawImage(images[name].img,288*i,26,288,162)
    rect(floor,288*i,26,4,162,'#382326')
  }
  rect(floor,0,187,W,21,'#986744')
  for(let y=188;y<=206;y+=6)rect(floor,0,y,W,1,'#ce9967')
  for(let x=0;x<W;x+=44)rect(floor,x,188,2,20,'#6e4730')
  rect(floor,0,207,W,6,'#452c23')
  rect(floor,0,207,W,2,'#d6aa78')
  const slots=[139,411,731]
  for(const [i,x] of slots.entries()){
    paint(fronts[1],[25,16,23][i],x,209,[29,31,34][i])
    paint(fronts[2],[14,34,18][i],x,209,[95,99,108][i])
  }
  const masks=fronts.map(ctx=>ctx.getImageData(0,0,W,H).data)
  const peaks=[0,0,0]
  window.frame=n=>{
    const x=n*12-60
    walker.clearRect(0,0,W,H)
    walker.shadowColor='#191513';walker.shadowBlur=3
    paint(walker,'01F'+(Math.floor(n/2)%2),x,203,88)
    const pixels=walker.getImageData(0,0,W,H).data
    const hidden=[0,0,0]
    let count=0
    for(let j=3;j<pixels.length;j+=4)if(pixels[j]>127){
      count++
      for(let row=1;row<=2;row++)if(masks[row][j]>127)hidden[row]++
    }
    for(let row=0;row<3;row++){
      peaks[row]=Math.max(peaks[row],hidden[row]/(count||1))
      g.save();g.translate(0,row*H)
      g.drawImage(floor.canvas,0,0)
      g.fillStyle='#ffdb99';g.font='bold 16px "Liberation Sans",sans-serif'
      g.fillText(['01    Clear walkway','02    Low decorations','03    Tall decorations'][row],12,19)
      for(const [i,id] of ['03F','05F','04F'].entries()){
        paint(g,id+(Math.floor(n/6+i)%2),[80,518,653][i],182,72)
      }
      g.drawImage(walker.canvas,0,0)
      g.drawImage(fronts[row].canvas,0,0)
      g.restore()
    }
    return {data:g.canvas.toDataURL().split(',')[1],peaks}
  }
},src)
fs.mkdirSync('samples',{recursive:true})
// Frame stream keeps intermediate PNGs off disk.
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','png','-framerate','12','-i','-','-filter_complex','split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0','samples/walk.gif'],{stdio:['pipe','ignore','inherit']})
const end=once(ff,'close')
let peaks
for(let i=0;i<82;i++){
  const f=await page.evaluate(n=>window.frame(n),i)
  if(!ff.stdin.write(Buffer.from(f.data,'base64')))await once(ff.stdin,'drain')
  peaks=f.peaks
}
ff.stdin.end()
assert.equal((await end)[0],0)
console.log('Peak occlusion',peaks,fs.statSync('samples/walk.gif').size)
assert(peaks[0]===0 && peaks[2]>peaks[1] && peaks[1]>0)
} finally {await browser.close()}
