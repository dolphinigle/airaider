// Side-by-side previews only. Leave all source art unchanged.
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || '/usr/bin/google-chrome'})
try {
  const page = await browser.newPage()
  const paths = fs.readFileSync('sources.sha256','utf8').trim().split('\n').map(s=>s.split('  ')[1])
  const images = paths.map(f=>'data:image/'+f.split('.').pop()+';base64,'+fs.readFileSync(f,'base64'))
  const {sizes, previews} = await page.evaluate(async sources=>{
    const [sheet,...old] = await Promise.all(sources.map(async src=>{
      const i=new Image(); i.src=src; await i.decode(); return i
    }))
    const context = (w,h)=>{
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const g=canvas.getContext('2d',{willReadFrequently:true})
      g.imageSmoothingQuality='high'
      return g
    }
    const {width:w,height:h}=sheet, source=context(w,h)
    source.drawImage(sheet,0,0)
    const px=source.getImageData(0,0,w,h).data
    // Centres of the clear strips at alpha <=48 in this draw.
    const X=[0,413,830,w], Y=[0,413,781,h], sizes=[]
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){
      let x0=w,y0=h,x1=0,y1=0
      for(let y=Y[row];y<Y[row+1];y++)for(let x=X[col];x<X[col+1];x++){
        if(px[4*(x+y*w)+3]<=48) continue
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
      }
      if(x0<=X[col]||x1>=X[col+1]-1||y0<=Y[row]||y1>=Y[row+1]-1||x1<=x0||y1<=y0) throw Error('Check cut '+[row,col])
      sizes.push([x0,y0,x1-x0+1,y1-y0+1])
    }
    const previews=[52,200].map(side=>{
      const small=side===52, dx=small?74:218, split=small?30:52, group=dx*3
      const step=side+(small?38:58), top=small?74:116, left=small?116:182
      const g=context(left+group*2+split+18,top+3*step+6)
      const panel=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
      const text=(str,x,y,pt,color='#f7f0df',align='center')=>{
        g.fillStyle=color;g.font='bold '+pt+'px "Liberation Sans",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y)
      }
      panel(0,0,g.canvas.width,g.canvas.height,'#101b28')
      const scale=side*.92/Math.max(...sizes.flatMap(b=>b.slice(2)))
      for(const [row,title] of ['Smithy','Farm','Watchtower'].entries()){
        const y=top+step*row+step/2
        text(title,small?14:24,y,small?16:25,'#e0e6ee','left')
        if(row>0)panel(16,y-step/2,g.canvas.width-32,1,'#364453')
        for(const k of [0,1]){
          const l=left+(group+split)*k, color=k?'#8de0cb':'#eeca8d'
          if(row===0)text(k?'Short Shaded Mini':'v5 chibis',l+group/2,small?25:40,small?18:33,color)
          for(let c=0;c<3;c++){
            const id=3*row+c,x=l+(c+.5)*dx
            if(row===0)text('Tier '+[1,2,6][c],x,small?59:91,small?14:23,'#c2cedb')
            const a=x-side/2,b=y-side/2
            panel(a,b,side,side,'#364758',small?5:12)
            if(k===0)g.drawImage(old[id],a,b,side,side)
            else{
              const [sx,sy,sw,sh]=sizes[id]
              g.drawImage(sheet,sx,sy,sw,sh,x-sw*scale/2,y-sh*scale/2,sw*scale,sh*scale)
            }
          }
        }
      }
      return [side,g.canvas.toDataURL().split(',')[1]]
    })
    return {sizes,previews}
  },images)
  console.log(sizes)
  fs.mkdirSync('samples',{recursive:true})
  for(const [side,data] of previews)fs.writeFileSync('samples/compare-'+side+'.png',Buffer.from(data,'base64'))
} finally {await browser.close()}
