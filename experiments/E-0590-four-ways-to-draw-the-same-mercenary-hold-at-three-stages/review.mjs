// Lay out the complete concept frames at a common size, without cropping.
import { chromium } from '../../v5/node_modules/playwright/index.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const names = ['Open grid','Layered grid','Open irregular rooms','Layered irregular rooms']
const letters = [...'ABCD']
const stages = ['Early game','Mid game','Late game']
const digest = new Set()
const inputs = letters.flatMap(k=>[1,2,3].map(n=>k+n))
const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try {
  const page = await browser.newPage()
  await page.exposeFunction('getPNG', id=>{
    const bytes=readFileSync('raw/pics/'+id+'.png')
    assert.ok(bytes.length<10*1024*1024 && bytes.toString('ascii',1,4)==='PNG',id)
    digest.add(createHash('sha256').update(bytes).digest('hex'))
    return 'data:image/png;base64,'+bytes.toString('base64')
  })
  const {jpeg,small,report} = await page.evaluate(async ({names,letters,stages,inputs})=>{
    const canvas=document.createElement('canvas')
    const W=864,H=486,gap=14,margin=26,heading=72,row=H+88
    canvas.width=2*margin+3*W+2*gap
    canvas.height=heading+row*4+margin
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#101820'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.imageSmoothingQuality='high'
    ctx.textAlign='center'
    ctx.font='bold 46px "Liberation Sans",sans-serif'
    ctx.fillStyle='#f5e9d3'
    stages.forEach((s,i)=>ctx.fillText(s,margin+i*(W+gap)+W/2,54))
    const source=document.createElement('canvas'), c=source.getContext('2d',{willReadFrequently:true})
    const report=[]
    for (const id of inputs) {
      const img=new Image()
      img.src=await getPNG(id)
      await img.decode()
      const {width:w,height:h}=img
      if(!(w>h && w>=1024))throw Error('Unexpected size '+id+' '+w+'x'+h)
      source.width=w
      source.height=h
      c.drawImage(img,0,0)
      const data=c.getImageData(0,0,w,h).data
      let alpha=0
      for(let j=3;j<data.length;j+=4)if(data[j]<255)alpha++
      report.push([id,w,h,alpha])
      const i=letters.indexOf(id[0]), j=Number(id[1])-1
      const x=margin+j*(W+gap), y=heading+row*i
      if(!j){
        ctx.textAlign='left'
        ctx.font='bold 45px "Liberation Sans",sans-serif'
        ctx.fillStyle='#efc581'
        ctx.fillText(id[0]+'   '+names[i],margin,y+61)
      }
      const scale=Math.min(W/w,H/h)
      ctx.drawImage(img,x+(W-w*scale)/2,y+88+(H-h*scale)/2,w*scale,h*scale)
    }
    const preview=document.createElement('canvas')
    preview.width=canvas.width/2
    preview.height=canvas.height/2
    const p=preview.getContext('2d')
    p.imageSmoothingQuality='high'
    p.drawImage(canvas,0,0,preview.width,preview.height)
    return {jpeg:canvas.toDataURL('image/jpeg',.96).split(',')[1],small:preview.toDataURL('image/jpeg',.92).split(',')[1],report}
  },{names,letters,stages,inputs})
  console.log(report)
  assert.equal(digest.size,12)
  assert.ok(report.every(r=>r[3]===0))
  mkdirSync('raw/boards',{recursive:true})
  mkdirSync('samples',{recursive:true})
  writeFileSync('raw/boards/overview.jpg',Buffer.from(jpeg,'base64'))
  writeFileSync('samples/overview.jpg',Buffer.from(small,'base64'))
} finally {
  await browser.close()
}
