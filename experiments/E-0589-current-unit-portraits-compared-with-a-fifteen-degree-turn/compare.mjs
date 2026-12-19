// Compare the original portrait exports and the trial without retouching either.
import fs from 'node:fs'
import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import {execFileSync} from 'node:child_process'
const out = 'raw/boards'
const old = '../'+fs.readdirSync('..').find(f=>f.startsWith('E-0585-'))+'/raw/cuts'
const names = ['Blidger Rowanpelt','Nordic axe smith','Dragonkin monk']
const actors = ['01','04','05']
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try {
  const page=await browser.newPage()
  await page.exposeFunction('webp',f=>'data:image/webp;base64,'+fs.readFileSync(f,'base64'))
  await page.evaluate(async ({old,names,actors})=>{
    const paths = (unit,i)=>i===0?old+'/'+unit+'N':'raw/cuts/'+unit+'T'
    const load=async src=>{const im=new Image();im.src=await webp(src);await im.decode();return im}
    const faces=await Promise.all(actors.map(id=>Promise.all([0,1].map(side=>
      Promise.all(['','-happy','-serious','-shocked'].map(suffix=>load(paths(id,side)+'/u-face'+suffix+'.webp')))))))
    const col=['#c6d7ed','#ffd287']
    const lab=['Current','15° turn requested']
    const expressions=['Neutral','Happy','Angry','Shocked']
    window.draw=(actor,expression)=>{
      const loop=actor<0
      const canvas=document.createElement('canvas')
      canvas.width=loop?1076:1480
      canvas.height=loop?808:860
      const ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
      ctx.fillStyle='#111a28'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      const text=(s,x,y,size,color)=>{
        ctx.textAlign='center'
        ctx.font='bold '+size+'px "Liberation Sans", sans-serif'
        ctx.fillStyle=color
        ctx.fillText(s,x,y)
      }
      function place(im,x,y,size){
        const grad=ctx.createLinearGradient(0,y,0,y+size)
        grad.addColorStop(0,'#41556b')
        grad.addColorStop(1,'#2a3548')
        ctx.fillStyle=grad
        ctx.fillRect(x,y,size,size)
        const k=Math.min(size/im.width,size/im.height)
        ctx.drawImage(im,x+(size-k*im.width)/2,y+size-k*im.height,im.width*k,im.height*k)
      }
      if(loop){
        text(expressions[expression],538,36,28,'#fff4dc')
        for(let i=0;i<3;i++){
          const y=54+i*250
          text(names[i],168,y+112,24,'#f7efd8')
          for(let j=0;j<2;j++) {
            const x=350+366*j
            place(faces[i][j][expression],x+65,y,202)
            text(lab[j],x+166,y+230,21,col[j])
          }
        }
      } else {
        for(let j=0;j<2;j++){
          const left=22+732*j
          text(lab[j],left+352,51,38,col[j])
          for(let i=0;i<4;i++){
            const x=left+(i%2)*356,y=76+Math.floor(i/2)*391
            place(faces[actor][j][i],x,y,346)
            text(expressions[i],x+173,y+378,26,'#faf3e4')
          }
        }
      }
      return canvas.toDataURL('image/png').split(',')[1]
    }
  },{old,names,actors})
  for(let i=0;i<3;i++)fs.writeFileSync(out+'/'+actors[i]+'.png',Buffer.from(await page.evaluate(i=>draw(i,-1),i),'base64'))
  for(let i=0;i<4;i++)fs.writeFileSync(out+'/frame'+i+'.png',Buffer.from(await page.evaluate(i=>draw(-1,i),i),'base64'))
} finally {await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','1','-i','frame%d.png','-filter_complex','split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1:dither=bayer:bayer_scale=4','-loop','0','faces.gif'],{cwd:out})
