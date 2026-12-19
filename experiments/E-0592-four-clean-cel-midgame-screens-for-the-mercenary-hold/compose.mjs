import {chromium} from '../../v5/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const game='../../v5/public/',cuts='../'+fs.readdirSync('..').find(s=>s.startsWith('E-0589-'))+'/raw/cuts/'
const art={
 A:['messhall','Mess Hall','Upgrade available','04T','happy'],
 B:['warroom','War Room','Choose a quest','01T','happy'],
 C:['mine','Mine','Assign a miner','05T','shocked'],
 D:['trainingground','Training Ground','Choose a trainee','01T','serious']
}
const file=(path,type='image/webp')=>'data:'+type+';base64,'+fs.readFileSync(path).toString('base64')
const font=(name,family)=>'@font-face{font-family:'+name+';font-weight:100 900;src:url('+file(game+'fonts/'+family+'-latin-700-normal.woff2','font/woff2')+')}'
const css=font('Source','source-sans-3')+font('Spectral','spectral-sc')+fs.readFileSync('hud.css','utf8')
const shield=`<svg class="crest" viewBox="0 0 110 120">
<defs><linearGradient id="r" x2="1" y2="1"><stop stop-color="#d3443b"/><stop offset=".58" stop-color="#951a33"/><stop offset="1" stop-color="#570c2b"/></linearGradient>
<path id="blade" d="M27 30l10 4 39 40-5 5-40-39zM61 81l18-18 4 4-18 18zM75 82l4-4 9 9-4 4z" fill="#fff2ca" stroke="#512438" stroke-width="1.5"/></defs>
<path d="M5 17Q35 17 55 5Q75 17 105 17L98 72Q95 94 55 115Q15 94 12 72Z" fill="#281923" stroke="#2c1b26" stroke-width="5"/>
<path d="M5 17Q35 17 55 5Q75 17 105 17L98 72Q95 94 55 115Q15 94 12 72Z" fill="url(#r)" stroke="#f5c674" stroke-width="4"/>
<path d="M14 24Q39 24 55 14Q71 24 96 24L90 70Q87 89 55 105Q23 89 20 70Z" fill="none" stroke="#ec9656" stroke-width="1.8"/>
<use href="#blade"/><use href="#blade" transform="translate(110) scale(-1 1)"/><path d="M55 22l5 9-5 9-5-9z" fill="#f4c470"/></svg>`
const icons={
 Rooms:'M3 12L16 2l13 10M6 10v18h20V10M13 28V17h6v11',
 Jobs:'M3 11h26v16H3zM11 11V6h10v5M3 16l10 3h6l10-3M14 18v4h4v-4',
 Build:'M4 27l14-14 3 3L7 30zM13 5l4-3 11 11-4 4zM12 5L6 9l8-1',
 Quests:'M5 4l6 1 13 15-4 4L6 10zM28 4l-6 1-6 7m-4 4-5 5 4 4 5-5M16 25l9-9M21 21l7 7M16 25l9-9M5 18l9 9M5 28l5-5',
 end:'M4 6l10 10L4 26M16 6l10 10-10 10',
 chevron:'M10 6l10 10-10 10',
 crown:'M3 9l7 5 6-9 6 9 7-5-4 15H7zM8 28h16'
}
function icon(key,color='currentColor'){
 return '<svg viewBox="0 0 32 32" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[key]+'"/></svg>'
}
const coin='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#bc6a27" stroke="#ffd574" stroke-width="3"/><circle cx="19" cy="18" r="12" fill="#edab37" stroke="#8b471e" stroke-width="2"/><path d="M20 8l7 10-7 10-7-10z" fill="#fff7a6"/></svg>'
const stat=(img,value,label)=>'<div class="stat">'+img+'<div>'+value+(label?'<small>'+label+'</small>':'')+'</div></div>'
const stats=[stat(coin,'1,248','Gold'),stat(icon('crown','#ffd26a'),'184','Prestige'),...['bread','wood','iron'].map((s,i)=>stat('<img src="'+file(game+'img/goods/'+s+'.png','image/png')+'">',[86,142,38][i]))].join('<em></em>')
function screen(id){
 const [building,title,action,unit,expression]=art[id]
 const faces=[unit,...['01T','04T','05T'].filter(n=>n!==unit)].map((u,i)=>'<div class="bust"><img src="'+file(cuts+u+'/u-face'+(i===0?'-'+expression:'')+'.webp')+'"></div>').join('')
 const tabs=['Rooms','Jobs','Build','Quests'].map((k,i)=>'<section>'+icon(k)+k+(i===3?'<b>3</b>':'')+'</section>').join('')
 return `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}</style><main>
 <img id="art" src="${file('raw/pics/'+id+'.png','image/png')}">
 <div class="hud"><div class="shade"></div>
 <div class="panel company">${shield}<div><h1>Red Company</h1><div class="season">Week 23 <i></i> Summer</div></div></div>
 <div class="panel stats">${stats}</div>
 <div class="crew">${faces}<div class="panel">Roster ${icon('chevron')}</div></div>
 <div class="panel focus"><img src="${file(game+'img/hold/chibi/'+building+'-t2.webp')}"><div><span class="eyebrow">Tier II</span><h2>${title}</h2><div class="action">${action} ›</div></div></div>
 <nav class="panel">${tabs}</nav>
 <div class="panel advance">End Week ${icon('end')}</div></div></main></html>`
}
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 const hashes=new Set()
 for(const key of process.argv.slice(2).length?process.argv.slice(2):Object.keys(art)){
   const src='raw/pics/'+key+'.png'
   const hash=createHash('sha256').update(fs.readFileSync(src)).digest('hex')
   assert(!hashes.has(hash));hashes.add(hash)
   await page.setContent(screen(key))
   const report=await page.evaluate(async()=>{
    await Promise.all([...document.images].map(im=>im.decode()))
    await document.fonts.ready
    const q=s=>[...document.querySelectorAll(s)]
    const boxes=q('.hud > :not(.shade)').map(e=>e.getBoundingClientRect())
    for(const [i,b] of boxes.entries()){
      if(b.left<0||b.right>1920||b.top<0||b.bottom>1080)throw Error('edge '+i)
      for(const a of boxes.slice(0,i))if(b.left<a.right&&a.left<b.right&&b.top<a.bottom&&a.top<b.bottom)throw Error('collision '+i)
    }
    for(const el of q('h1,h2,nav section,.stat,.season,.action'))if(el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().height>90)throw Error('overflow '+el.innerText)
    const picture=document.querySelector('#art')
    const g=document.createElement('canvas').getContext('2d')
    g.canvas.width=picture.naturalWidth;g.canvas.height=picture.naturalHeight
    g.drawImage(picture,0,0)
    const px=g.getImageData(0,0,g.canvas.width,g.canvas.height).data
    let clear=0;for(let i=3;i<px.length;i+=4)if(px[i]<255)clear++
    return [picture.naturalWidth,picture.naturalHeight,clear,document.images.length,document.fonts.check('700 30px Spectral'),document.fonts.check('700 28px Source')]
   })
   console.log(key,report)
   assert(report[0]>report[1]&&report[2]===0&&report[3]===8&&report.slice(4).every(Boolean))
   await page.screenshot({path:'samples/'+key+'.jpg',quality:94})
 }
} finally {await browser.close()}
